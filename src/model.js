import { LIFECYCLE, OPERATIONS, PRESETS } from "./data";

const CUSTOM_PRESETS = [
  { tag: "CustomTopologicalEVTDAG", preset: "custom_evt_dag" },
  { tag: "CustomTopologicalDAGEVT", preset: "custom_dag_evt" }
];

const SM90_OPS = OPERATIONS.filter((operation) => operation.sm90 && operation.preset);
const PRESET_OPTIONS = [
  ...SM90_OPS.map((operation) => ({ label: operation.tag, preset: operation.preset })),
  ...CUSTOM_PRESETS.map((item) => ({ label: item.tag, preset: item.preset }))
];

const DEFAULT_PRESET = PRESETS.scaled_row_bias_act_amax_aux
  ? "scaled_row_bias_act_amax_aux"
  : PRESET_OPTIONS[0]?.preset;

const DEFAULT_CONFIG = {
  preset: DEFAULT_PRESET,
  schedule: "ws",
  sourceType: "16",
  ctaM: 128,
  ctaN: 128,
  destType: "16",
  tileMode: "auto",
  epiM: 64,
  epiN: 32
};

const BUILDER_SOURCE = [
  "Builder logic mirror:",
  "- sm90_get_tma_dispatch_policy()",
  "- sm90_compute_tile_shape_or_override()",
  "- CallbacksBuilder pass-through (FusionOperation vs direct visitor)",
  "Runtime mirror:",
  "- load(): pld_callbacks begin/step/end",
  "- store(): begin -> previsit -> visit -> reduce -> postreduce -> tma_store -> end"
].join("\n");

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function clampPosInt(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    return fallback;
  }
  return Math.floor(number);
}

function computeModel(config) {
  const schedule = config.schedule;
  const isCoop = schedule === "coop";
  const isPtr = schedule === "ptr";

  const ctaM = clampPosInt(config.ctaM, 128);
  const ctaN = clampPosInt(config.ctaN, 128);
  const destBits = clampPosInt(config.destType, 16);

  const sourceRaw = config.sourceType;
  const sourceBits = sourceRaw === "void" ? null : clampPosInt(sourceRaw, 16);

  let epiM;
  let epiN;

  if (config.tileMode === "auto") {
    if (isCoop) {
      epiM = Math.min(128, ctaM);
      epiN = gcd(Math.min(32, ctaN), ctaN);
    } else {
      const nPerf = destBits === 8 && ctaN % 64 === 0 ? 64 : 32;
      epiM = Math.min(64, ctaM);
      epiN = gcd(Math.min(nPerf, ctaN), ctaN);
    }
  } else {
    epiM = clampPosInt(config.epiM, isCoop ? 128 : 64);
    epiN = clampPosInt(config.epiN, 32);
  }

  const validDiv = ctaM % epiM === 0 && ctaN % epiN === 0;
  const epiTiles = validDiv ? (ctaM / epiM) * (ctaN / epiN) : null;
  const stagesD = epiTiles === null ? null : Math.min(epiTiles, 2);

  const reuseSmem = sourceBits !== null && sourceBits === destBits && destBits > 8;
  const delayTmaStore = sourceBits === null && !isPtr;
  const stagesC =
    epiTiles === null
      ? null
      : reuseSmem
        ? Math.max(Math.min(epiTiles, 4), stagesD + 1)
        : Math.min(epiTiles, 4);

  const fragmentSize = Math.floor((epiM * epiN) / (isCoop ? 256 : 128));

  const manualMode = config.tileMode === "manual";
  const manualMRuleOk = !manualMode || (isCoop ? epiM === 128 : epiM === 64);
  const manualNRuleOk = !manualMode || epiN % 16 === 0;

  const warnings = [];
  if (!validDiv) {
    warnings.push("Epilogue tile must divide CTA tile in both M and N dimensions.");
  }
  if (!manualMRuleOk) {
    warnings.push(
      isCoop
        ? "Manual cooperative schedule requires EPI_TILE_M == 128."
        : "Manual warp-specialized schedule requires EPI_TILE_M == 64."
    );
  }
  if (!manualNRuleOk) {
    warnings.push("Manual EPI_TILE_N must be divisible by 16.");
  }

  const fusion = OPERATIONS.find((operation) => operation.preset === config.preset) || null;
  const preset = PRESETS[config.preset] || null;

  return {
    schedule,
    isCoop,
    isPtr,
    ctaM,
    ctaN,
    epiM,
    epiN,
    epiTiles,
    stagesC,
    stagesD,
    fragmentSize,
    reuseSmem,
    delayTmaStore,
    sourceBits,
    destBits,
    warnings,
    fusion,
    preset
  };
}

function dispatchEntries(model) {
  return [
    ["Epilogue Tile", `${model.epiM} x ${model.epiN}`],
    ["EpiTiles", model.epiTiles === null ? "invalid" : String(model.epiTiles)],
    ["FragmentSize", String(model.fragmentSize)],
    ["StagesC", model.stagesC === null ? "invalid" : String(model.stagesC)],
    ["StagesD", model.stagesD === null ? "invalid" : String(model.stagesD)],
    ["ReuseSmemC", String(model.reuseSmem)],
    ["DelayTmaStore", String(model.delayTmaStore)],
    ["Source C", model.sourceBits === null ? "void" : `${model.sourceBits}-bit`],
    ["Destination D", `${model.destBits}-bit`],
    [
      "Schedule Class",
      model.isPtr
        ? "Sm90PtrArrayTmaWarpSpecialized"
        : model.isCoop
          ? "Sm90TmaWarpSpecialized (coop)"
          : "Sm90TmaWarpSpecialized"
    ]
  ];
}

function dispatchFormula(model) {
  return [
    "EpiTiles = (CTA_M / EPI_M) * (CTA_N / EPI_N)",
    `FragmentSize = (EPI_M * EPI_N) / ${model.isCoop ? 256 : 128}`,
    "StagesD = min(EpiTiles, 2)",
    "StagesC = ReuseSmem ? max(min(EpiTiles, 4), StagesD + 1) : min(EpiTiles, 4)",
    "ReuseSmem = (sizeof_bits(ElementC) == sizeof_bits(ElementD)) && (sizeof_bits(ElementD) > 8)",
    "DelayTmaStore = is_void_v<ElementC> && !sm90_is_ptr_array_tma_v<Schedule>",
    "Auto tile: coop => (min(128,CTA_M), gcd(min(32,CTA_N), CTA_N))",
    "Auto tile: ws   => (min(64,CTA_M), gcd(min(32 or 64, CTA_N), CTA_N))"
  ].join("\n");
}

function lineBreak(label) {
  return String(label).split("\\n");
}

function layoutGraph(nodes, edges, width) {
  const nodeSet = new Set(nodes.map((node) => node.id));
  const nodeIndexById = new Map(nodes.map((node, idx) => [node.id, idx]));
  const incoming = new Map(nodes.map((node) => [node.id, 0]));
  const children = new Map(nodes.map((node) => [node.id, []]));

  edges.forEach(([from, to]) => {
    if (!nodeSet.has(from) || !nodeSet.has(to)) {
      return;
    }
    incoming.set(to, (incoming.get(to) || 0) + 1);
    children.get(from).push(to);
  });

  const roots = nodes.filter((node) => (incoming.get(node.id) || 0) === 0).map((node) => node.id);
  const level = new Map(nodes.map((node) => [node.id, 0]));
  const queue = [...roots];

  while (queue.length) {
    const current = queue.shift();
    const currentLevel = level.get(current) || 0;

    (children.get(current) || []).forEach((child) => {
      if ((level.get(child) || 0) < currentLevel + 1) {
        level.set(child, currentLevel + 1);
      }
      queue.push(child);
    });
  }

  const maxLevel = Math.max(...Array.from(level.values()), 0);
  const groups = Array.from({ length: maxLevel + 1 }, () => []);
  nodes.forEach((node) => {
    groups[level.get(node.id) || 0].push(node);
  });

  const nodeW = 220;
  const nodeH = 82;
  const yGap = 74;
  const xGap = 30;
  const padX = 30;
  const padY = 30;
  const positions = new Map();

  groups.forEach((group, levelIndex) => {
    group.sort((a, b) => (nodeIndexById.get(a.id) || 0) - (nodeIndexById.get(b.id) || 0));
    const rowW = group.length * nodeW + Math.max(0, group.length - 1) * xGap;
    const startX = Math.max(padX, Math.floor((width - rowW) / 2));
    group.forEach((node, i) => {
      positions.set(node.id, {
        x: startX + i * (nodeW + xGap),
        y: padY + levelIndex * (nodeH + yGap)
      });
    });
  });

  const height = padY * 2 + (maxLevel + 1) * nodeH + maxLevel * yGap;
  return { positions, nodeW, nodeH, height };
}

function timelineRows(model) {
  return LIFECYCLE.map((step, idx) => {
    let detail = step.detail;
    if (step.hook.includes("tma_store") && model.delayTmaStore) {
      detail = "DelayTmaStore=true: commit may be shifted to the next subtile iteration.";
    }

    return {
      ...step,
      detail,
      idx
    };
  });
}

export {
  BUILDER_SOURCE,
  DEFAULT_CONFIG,
  PRESET_OPTIONS,
  computeModel,
  dispatchEntries,
  dispatchFormula,
  lineBreak,
  layoutGraph,
  timelineRows
};
