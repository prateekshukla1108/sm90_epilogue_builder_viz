import React, { useEffect, useMemo, useRef, useState } from "react";
import { COLORS, NODE_CATALOG, OPERATIONS } from "./data";
import {
  BUILDER_SOURCE,
  DEFAULT_CONFIG,
  PRESET_OPTIONS,
  computeModel,
  dispatchEntries,
  dispatchFormula,
  lineBreak,
  layoutGraph,
  timelineRows
} from "./model";

const SCHEDULES = [
  { value: "ws", label: "TmaWarpSpecialized" },
  { value: "coop", label: "TmaWarpSpecializedCooperative" },
  { value: "ptr", label: "Sm90PtrArrayTmaWarpSpecialized" }
];

const SOURCE_TYPES = [
  { value: "16", label: "16-bit" },
  { value: "8", label: "8-bit" },
  { value: "32", label: "32-bit" },
  { value: "void", label: "void (sourceless)" }
];

const DEST_TYPES = [
  { value: "8", label: "8-bit" },
  { value: "16", label: "16-bit" },
  { value: "32", label: "32-bit" }
];

function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [graphWidth, setGraphWidth] = useState(980);
  const graphWrapRef = useRef(null);

  const model = useMemo(() => computeModel(config), [config]);
  const timeline = useMemo(() => timelineRows(model), [model]);
  const dispatch = useMemo(() => dispatchEntries(model), [model]);
  const formula = useMemo(() => dispatchFormula(model), [model]);

  useEffect(() => {
    if (!timeline.length) {
      return undefined;
    }

    setStep((current) => (current >= timeline.length ? 0 : current));
    return undefined;
  }, [timeline]);

  useEffect(() => {
    if (!isPlaying) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % timeline.length);
    }, 1100);

    return () => {
      window.clearInterval(timer);
    };
  }, [isPlaying, timeline.length]);

  useEffect(() => {
    if (!graphWrapRef.current) {
      return undefined;
    }

    const element = graphWrapRef.current;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry?.contentRect?.width) {
        setGraphWidth(Math.max(720, Math.floor(entry.contentRect.width)));
      }
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  const onFieldChange = (key) => (event) => {
    const { value } = event.target;
    setIsPlaying(false);
    setConfig((current) => ({ ...current, [key]: value }));
  };

  const goStep = (direction) => {
    setIsPlaying(false);
    setStep((current) => {
      const count = timeline.length || 1;
      return (current + direction + count) % count;
    });
  };

  const badges = [
    { label: `ReuseSmemC = ${model.reuseSmem}`, tone: model.reuseSmem ? "ok" : "neutral" },
    { label: `DelayTmaStore = ${model.delayTmaStore}`, tone: model.delayTmaStore ? "ok" : "neutral" },
    { label: `Schedule = ${model.schedule}`, tone: "neutral" },
    { label: `Visitor = ${model.preset ? model.preset.kind : "n/a"}`, tone: "neutral" }
  ];

  return (
    <div className="page-shell">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />

      <header className="hero">
        <h1>SM90 Epilogue Builder and EVT Visualizer</h1>
        <p>
          React-powered exploration of CUTLASS SM90 epilogue dispatch, callback lifecycle, and fusion topology.
          The visuals are more expressive, while the builder and runtime rules stay source-grounded.
        </p>
      </header>

      <main className="layout">
        <div className="column">
          <section className="panel reveal">
            <div className="panel-title">Builder Inputs</div>
            <div className="panel-body">
              <Field label="Operation / Preset">
                <select value={config.preset} onChange={onFieldChange("preset")}>
                  {PRESET_OPTIONS.map((option) => (
                    <option key={option.preset} value={option.preset}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="grid-two">
                <Field label="Schedule">
                  <select value={config.schedule} onChange={onFieldChange("schedule")}>
                    {SCHEDULES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="ElementC (source C)">
                  <select value={config.sourceType} onChange={onFieldChange("sourceType")}>
                    {SOURCE_TYPES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="grid-two">
                <Field label="CTA_M">
                  <input
                    type="number"
                    min="16"
                    step="16"
                    value={config.ctaM}
                    onChange={onFieldChange("ctaM")}
                  />
                </Field>

                <Field label="CTA_N">
                  <input
                    type="number"
                    min="16"
                    step="16"
                    value={config.ctaN}
                    onChange={onFieldChange("ctaN")}
                  />
                </Field>
              </div>

              <div className="grid-two">
                <Field label="ElementD width">
                  <select value={config.destType} onChange={onFieldChange("destType")}>
                    {DEST_TYPES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="EpilogueTile">
                  <select value={config.tileMode} onChange={onFieldChange("tileMode")}>
                    <option value="auto">EpilogueTileAuto</option>
                    <option value="manual">Manual override</option>
                  </select>
                </Field>
              </div>

              {config.tileMode === "manual" && (
                <div className="grid-two">
                  <Field label="EPI_TILE_M">
                    <input
                      type="number"
                      min="16"
                      step="16"
                      value={config.epiM}
                      onChange={onFieldChange("epiM")}
                    />
                  </Field>

                  <Field label="EPI_TILE_N">
                    <input
                      type="number"
                      min="16"
                      step="16"
                      value={config.epiN}
                      onChange={onFieldChange("epiN")}
                    />
                  </Field>
                </div>
              )}

              <div className="chip-row">
                {badges.map((badge) => (
                  <span key={badge.label} className={`chip ${badge.tone}`}>
                    {badge.label}
                  </span>
                ))}
              </div>

              {model.warnings.length > 0 && (
                <div className="warning-box">
                  {model.warnings.map((warning) => (
                    <p key={warning}>{warning}</p>
                  ))}
                </div>
              )}

              <pre className="source-box">{BUILDER_SOURCE}</pre>
            </div>
          </section>

          <section className="panel reveal">
            <div className="panel-title">Node Catalog</div>
            <div className="panel-body card-grid">
              {NODE_CATALOG.map((catalog) => (
                <article key={catalog.family} className="tiny-card">
                  <h3>{catalog.family}</h3>
                  <ul>
                    {catalog.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="panel reveal">
            <div className="panel-title">Callback Lifecycle</div>
            <div className="panel-body">
              <div className="timeline-controls">
                <button type="button" onClick={() => goStep(-1)}>
                  Prev
                </button>
                <button type="button" onClick={() => goStep(1)}>
                  Next
                </button>
                <button
                  type="button"
                  className="primary"
                  onClick={() => setIsPlaying((current) => !current)}
                >
                  {isPlaying ? "Pause" : "Play"}
                </button>
                <span className="step-label">
                  Step {step + 1} / {timeline.length}
                </span>
              </div>

              <div className="timeline-list">
                {timeline.map((row) => (
                  <article key={row.hook} className={`timeline-item ${row.idx === step ? "active" : ""}`}>
                    <div className="phase">{row.phase}</div>
                    <div className="hook">{row.hook}</div>
                    <div className="detail">{row.detail}</div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="column">
          <section className="panel reveal">
            <div className="panel-title">Dispatch and Runtime Model</div>
            <div className="panel-body">
              <div className="dispatch-grid">
                {dispatch.map(([key, value]) => (
                  <div className="kv-card" key={key}>
                    <div className="k">{key}</div>
                    <div className="v">{value}</div>
                  </div>
                ))}
              </div>

              <pre className="formula-box">{formula}</pre>
            </div>
          </section>

          <section className="panel reveal">
            <div className="panel-title">Visitor Graph</div>
            <div className="panel-body no-pad">
              <div className="graph-meta">
                <div className="meta-card">
                  <strong>{model.preset?.title || "No graph preset selected"}</strong>
                  <p>
                    Visitor kind: <span className="mono">{model.preset?.kind || "n/a"}</span>
                  </p>
                  <p>
                    Fusion tag: <span className="mono">{model.fusion ? model.fusion.tag : "custom"}</span>
                  </p>
                </div>

                <div className="meta-card">
                  <strong>Alias / Topology</strong>
                  <p className="mono small">{model.preset?.alias || "n/a"}</p>
                  <p className="small">{model.preset?.source || ""}</p>
                </div>
              </div>

              <div className="graph-wrap" ref={graphWrapRef}>
                <Graph model={model} width={graphWidth} />
              </div>

              <div className="legend">
                <LegendDot color={COLORS.load} label="Load / Fetch" />
                <LegendDot color={COLORS.compute} label="Compute" />
                <LegendDot color={COLORS.store} label="Store" />
                <LegendDot color={COLORS.reduce} label="Reduction" />
                <LegendDot color={COLORS.wrapper} label="Tree / DAG Wrapper" />
              </div>
            </div>
          </section>

          <section className="panel reveal">
            <div className="panel-title">Fusion Operation Catalog</div>
            <div className="panel-body table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Operation Tag</th>
                    <th>Expression</th>
                    <th>SM90</th>
                    <th>Callbacks / Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {OPERATIONS.map((operation) => (
                    <tr key={operation.tag}>
                      <td className="mono">{operation.tag}</td>
                      <td>{operation.expr}</td>
                      <td>
                        <span className={operation.sm90 ? "status-ok" : "status-no"}>
                          {operation.sm90 ? "Supported" : "Not in SM90 callbacks"}
                        </span>
                      </td>
                      <td>{operation.callbacks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function LegendDot({ color, label }) {
  return (
    <span>
      <i style={{ background: color }} />
      {label}
    </span>
  );
}

function Graph({ model, width }) {
  if (!model.preset) {
    return (
      <div className="graph-empty">
        <p>No graph preset selected.</p>
      </div>
    );
  }

  const safeWidth = Math.max(width, 720);
  const { positions, nodeW, nodeH, height } = layoutGraph(model.preset.nodes, model.preset.edges, safeWidth);

  return (
    <svg viewBox={`0 0 ${safeWidth} ${height}`} role="img" aria-label="Visitor graph">
      <defs>
        <marker
          id="arrow-head"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#718096" />
        </marker>
        <filter id="node-glow">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.2" />
        </filter>
      </defs>

      {model.preset.edges.map(([from, to]) => {
        const source = positions.get(from);
        const target = positions.get(to);
        if (!source || !target) {
          return null;
        }

        const x1 = source.x + nodeW / 2;
        const y1 = source.y + nodeH;
        const x2 = target.x + nodeW / 2;
        const y2 = target.y;
        const middle = (y1 + y2) / 2;

        return (
          <path
            key={`${from}-${to}`}
            d={`M ${x1} ${y1} C ${x1} ${middle}, ${x2} ${middle}, ${x2} ${y2}`}
            stroke="#9ca3af"
            strokeWidth="1.6"
            fill="none"
            markerEnd="url(#arrow-head)"
          />
        );
      })}

      {model.preset.nodes.map((node) => {
        const position = positions.get(node.id);
        if (!position) {
          return null;
        }

        const color = COLORS[node.type] || COLORS.wrapper;
        const lines = lineBreak(node.label);

        return (
          <g key={node.id} transform={`translate(${position.x}, ${position.y})`} className="graph-node">
            <rect
              width={nodeW}
              height={nodeH}
              rx="16"
              ry="16"
              fill={`${color}22`}
              stroke={color}
              strokeWidth="1.8"
              filter="url(#node-glow)"
            />

            <text x="14" y="24" fontSize="12" className="graph-text">
              {lines.map((line, index) => (
                <tspan key={`${node.id}-${index}`} x="14" dy={index === 0 ? 0 : 16}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default App;
