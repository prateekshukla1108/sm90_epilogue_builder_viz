const NODE_CATALOG = [
  {
    family: "Visitor Wrappers",
    items: [
      "Sm90TreeVisitor<Node, ...>",
      "Sm90SplitTreeVisitor<Input, D, Aux...>",
      "Sm90TopologicalVisitor<ElementCompute, EdgeTuple, ...>"
    ]
  },
  {
    family: "Load / Fetch",
    items: [
      "Sm90AccFetch",
      "Sm90AccFetchGroupedWgrad",
      "Sm90SrcFetch<ElementC>",
      "Sm90AuxLoad<...>",
      "Sm90ScalarBroadcast",
      "Sm90ScalarBroadcastPtrArray",
      "Sm90RowBroadcast",
      "Sm90ColBroadcast",
      "Sm90MatrixBroadcast (alias)"
    ]
  },
  {
    family: "Compute",
    items: [
      "Sm90Compute<ComputeFn,...>",
      "Sm90Compute<dReLU,...> specialization",
      "Optimized multiply_add trees",
      "ReLU + uint1b_t aux specialization"
    ]
  },
  {
    family: "Store / Reduction",
    items: [
      "Sm90AuxStore<...>",
      "Sm90ScalarReduction",
      "Sm90RowReduction",
      "Sm90ColReduction",
      "Sm90TopKSoftmaxColReduction"
    ]
  }
];

const OPERATIONS = [
  {
    tag: "ScaledAcc",
    expr: "D = alpha * acc",
    sm90: true,
    callbacks: "FusionCallbacks<..., fusion::ScaledAcc<...>>",
    preset: "scaled_acc"
  },
  {
    tag: "LinearCombination",
    expr: "D = alpha * acc + beta * C",
    sm90: true,
    callbacks: "Sm90LinearCombination + PtrArray variant",
    preset: "linear_comb"
  },
  {
    tag: "LinCombEltAct",
    expr: "D = activation(alpha * acc + beta * C)",
    sm90: true,
    callbacks: "Sm90LinCombEltAct + PtrArray variant",
    preset: "lincomb_eltact"
  },
  {
    tag: "LinCombTopKSoftmaxCol",
    expr: "D = softmax(top_k(alpha*acc + beta*C))",
    sm90: true,
    callbacks: "Sm90LinCombTopKSoftmaxCol",
    preset: "topk_softmax"
  },
  {
    tag: "LinCombPerRowBias",
    expr: "D = alpha * acc + beta * C + per-row bias",
    sm90: true,
    callbacks: "Sm90LinCombPerRowBias",
    preset: "lincomb_row_bias"
  },
  {
    tag: "LinCombPerColBias",
    expr: "D = alpha * acc + beta * C + per-col bias",
    sm90: true,
    callbacks: "Sm90LinCombPerColBias",
    preset: "lincomb_col_bias"
  },
  {
    tag: "LinCombPerRowBiasEltAct",
    expr: "D = activation(alpha*acc + beta*C + row bias)",
    sm90: true,
    callbacks: "Sm90LinCombPerRowBiasEltAct",
    preset: "lincomb_row_bias_act"
  },
  {
    tag: "LinearCombinationGroupedWgrad",
    expr: "Grouped Wgrad variant of LinearCombination",
    sm90: true,
    callbacks: "Sm90LinearCombinationGroupedWgrad",
    preset: "grouped_wgrad"
  },
  {
    tag: "LinCombPerColBiasEltAct",
    expr: "D = activation(alpha*acc + beta*C + col bias)",
    sm90: true,
    callbacks: "Sm90LinCombPerColBiasEltAct",
    preset: "lincomb_col_bias_act"
  },
  {
    tag: "LinCombPerRowBiasEltActAux",
    expr: "D=activation(...), Aux=pre-activation",
    sm90: true,
    callbacks: "Sm90LinCombPerRowBiasEltActAux",
    preset: "lincomb_row_bias_act_aux"
  },
  {
    tag: "LinCombPerColBiasEltActAux",
    expr: "D=activation(...), Aux=pre-activation",
    sm90: true,
    callbacks: "Sm90LinCombPerColBiasEltActAux",
    preset: "lincomb_col_bias_act_aux"
  },
  {
    tag: "PerRowLinCombPerRowBiasEltAct",
    expr: "Per-row alpha/beta + row bias + activation",
    sm90: true,
    callbacks: "Sm90PerRowLinCombPerRowBiasEltAct",
    preset: "per_row_scale_bias_act"
  },
  {
    tag: "PerColLinCombPerColBiasEltAct",
    expr: "Per-col alpha/beta + col bias + activation",
    sm90: true,
    callbacks: "Sm90PerColLinCombPerColBiasEltAct",
    preset: "per_col_scale_bias_act"
  },
  {
    tag: "PerColResAddPerColBiasEltAct",
    expr: "D = beta*C + activation(alpha*acc + col bias)",
    sm90: true,
    callbacks: "Sm90PerColResAddPerColBiasEltAct",
    preset: "per_col_residual"
  },
  {
    tag: "ScaledLinCombPerRowBiasEltAct",
    expr: "Scaled alpha/beta factors + row bias + activation",
    sm90: true,
    callbacks: "Sm90ScaledLinCombPerRowBiasEltAct",
    preset: "scaled_row_bias_act"
  },
  {
    tag: "ScaledLinCombPerColBiasEltAct",
    expr: "Scaled alpha/beta factors + col bias + activation",
    sm90: true,
    callbacks: "Sm90ScaledLinCombPerColBiasEltAct",
    preset: "scaled_col_bias_act"
  },
  {
    tag: "ScaledLinCombPerRowBiasEltActAmaxAux",
    expr: "Split tree: Z input, D path + Aux path + amax",
    sm90: true,
    callbacks: "Sm90SplitTreeVisitor (fp8 aux path), tree fallback",
    preset: "scaled_row_bias_act_amax_aux"
  },
  {
    tag: "ScaledLinCombPerColBiasEltActAmaxAux",
    expr: "Split tree: Z input, D path + Aux path + amax",
    sm90: true,
    callbacks: "Sm90SplitTreeVisitor (fp8 aux path), tree fallback",
    preset: "scaled_col_bias_act_amax_aux"
  },
  {
    tag: "LinCombDeEltAct",
    expr: "D = deactivation(alpha*acc + beta*C, aux-in)",
    sm90: true,
    callbacks: "Sm90LinCombDeEltAct",
    preset: "de_eltact"
  },
  {
    tag: "LinCombDeEltActDePerRowBias",
    expr: "LinCombDeEltAct + per-row reduction output",
    sm90: true,
    callbacks: "Sm90LinCombDeEltActDePerRowBias",
    preset: "de_eltact_rowreduce"
  },
  {
    tag: "LinCombBlockScaleFactor",
    expr: "Block-scale-factor fusion",
    sm90: false,
    callbacks: "Defined in operations.hpp, implemented in SM100 callbacks",
    preset: null
  },
  {
    tag: "LinCombEltActBlockScaleFactor",
    expr: "Block-scale-factor fusion + activation",
    sm90: false,
    callbacks: "SM100 specialization",
    preset: null
  },
  {
    tag: "LinCombPerRowBiasBlockScaleFactor",
    expr: "Block-scale-factor fusion + row bias",
    sm90: false,
    callbacks: "SM100 specialization",
    preset: null
  },
  {
    tag: "LinCombPerColBiasBlockScaleFactor",
    expr: "Block-scale-factor fusion + col bias",
    sm90: false,
    callbacks: "SM100 specialization",
    preset: null
  },
  {
    tag: "LinCombPerRowBiasEltActBlockScaleFactor",
    expr: "Block-scale-factor fusion + row bias + activation",
    sm90: false,
    callbacks: "SM100 specialization",
    preset: null
  },
  {
    tag: "LinCombPerColBiasEltActBlockScaleFactor",
    expr: "Block-scale-factor fusion + col bias + activation",
    sm90: false,
    callbacks: "SM100 specialization",
    preset: null
  }
];

const PRESETS = {
  scaled_acc: {
    title: "Sm90::ScaledAcc",
    kind: "Tree",
    alias: "Sm90EVT<Sm90Compute<multiplies>, Sm90ScalarBroadcast, Sm90AccFetch>",
    source: "sm90_callbacks_tma_warpspecialized.hpp (ScaledAcc specialization)",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<multiplies>\nalpha * acc" },
      { id: "n1", type: "load", label: "Sm90ScalarBroadcast\nalpha" },
      { id: "n2", type: "load", label: "Sm90AccFetch" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"]]
  },
  linear_comb: {
    title: "Sm90::LinearCombination",
    kind: "Tree",
    alias: "Sm90LinearCombination",
    source: "Sm90EVT<Compute<multiply_add>, beta, C, Sm90EVT<Compute<multiplies>, alpha, acc>>",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nbeta*C + alpha*acc" },
      { id: "n1", type: "load", label: "Sm90ScalarBroadcast\nbeta" },
      { id: "n2", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n3", type: "compute", label: "Sm90Compute<multiplies>\nalpha * acc" },
      { id: "n4", type: "load", label: "Sm90ScalarBroadcast\nalpha" },
      { id: "n5", type: "load", label: "Sm90AccFetch" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n3"], ["n3", "n4"], ["n3", "n5"]]
  },
  lincomb_eltact: {
    title: "Sm90::LinCombEltAct",
    kind: "Tree",
    alias: "Sm90EVT<Sm90Compute<ActivationFn>, Sm90LinearCombination>",
    source: "sm90_callbacks_tma_warpspecialized.hpp (Sm90LinCombEltAct)",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>\nactivation(...)" },
      { id: "n1", type: "wrapper", label: "Sm90LinearCombination" },
      { id: "n2", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n3", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n4", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n5", type: "compute", label: "Sm90Compute<multiplies>" },
      { id: "n6", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n7", type: "load", label: "Sm90AccFetch" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n2", "n4"], ["n2", "n5"], ["n5", "n6"], ["n5", "n7"]]
  },
  lincomb_row_bias: {
    title: "Sm90::LinCombPerRowBias",
    kind: "Tree",
    alias: "Sm90LinCombPerRowBias<CtaTileShapeMNK,...>",
    source: "Bias leaf = Sm90ColBroadcast<...Stride<_1,_0,...>>",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nbeta*C + (alpha*acc + bias)" },
      { id: "n1", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n2", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n3", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nalpha*acc + bias" },
      { id: "n4", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n5", type: "load", label: "Sm90AccFetch" },
      { id: "n6", type: "load", label: "Sm90ColBroadcast\nper-row bias" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n3"], ["n3", "n4"], ["n3", "n5"], ["n3", "n6"]]
  },
  lincomb_col_bias: {
    title: "Sm90::LinCombPerColBias",
    kind: "Tree",
    alias: "Sm90LinCombPerColBias<StagesC,...>",
    source: "Bias leaf = Sm90RowBroadcast<...Stride<_0,_1,...>>",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nbeta*C + (alpha*acc + bias)" },
      { id: "n1", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n2", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n3", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nalpha*acc + bias" },
      { id: "n4", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n5", type: "load", label: "Sm90AccFetch" },
      { id: "n6", type: "load", label: "Sm90RowBroadcast\nper-col bias" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n3"], ["n3", "n4"], ["n3", "n5"], ["n3", "n6"]]
  },
  lincomb_row_bias_act: {
    title: "Sm90::LinCombPerRowBiasEltAct",
    kind: "Tree",
    alias: "Sm90EVT<Sm90Compute<ActivationFn>, Sm90LinCombPerRowBias<...>>",
    source: "Activation wraps the row-bias linear combination tree.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n1", type: "wrapper", label: "Sm90LinCombPerRowBias" },
      { id: "n2", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n3", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n4", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n5", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n6", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n7", type: "load", label: "Sm90AccFetch" },
      { id: "n8", type: "load", label: "Sm90ColBroadcast(row bias)" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n2", "n4"], ["n2", "n5"], ["n5", "n6"], ["n5", "n7"], ["n5", "n8"]]
  },
  lincomb_col_bias_act: {
    title: "Sm90::LinCombPerColBiasEltAct",
    kind: "Tree",
    alias: "Sm90EVT<Sm90Compute<ActivationFn>, Sm90LinCombPerColBias<...>>",
    source: "Activation wraps the col-bias linear combination tree.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n1", type: "wrapper", label: "Sm90LinCombPerColBias" },
      { id: "n2", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n3", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n4", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n5", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n6", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n7", type: "load", label: "Sm90AccFetch" },
      { id: "n8", type: "load", label: "Sm90RowBroadcast(col bias)" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n2", "n4"], ["n2", "n5"], ["n5", "n6"], ["n5", "n7"], ["n5", "n8"]]
  },
  lincomb_row_bias_act_aux: {
    title: "Sm90::LinCombPerRowBiasEltActAux",
    kind: "Tree",
    alias: "Sm90EVT<Compute<Act>, Sm90EVT<Sm90AuxStore, Sm90LinCombPerRowBias>>",
    source: "Aux store keeps pre-activation value, activation returns D.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n1", type: "store", label: "Sm90AuxStore<StagesD,...>\nAux output" },
      { id: "n2", type: "wrapper", label: "Sm90LinCombPerRowBias" },
      { id: "n3", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n4", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n5", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n6", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n7", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n8", type: "load", label: "Sm90AccFetch" },
      { id: "n9", type: "load", label: "Sm90ColBroadcast(row bias)" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n3", "n4"], ["n3", "n5"], ["n3", "n6"], ["n6", "n7"], ["n6", "n8"], ["n6", "n9"]]
  },
  lincomb_col_bias_act_aux: {
    title: "Sm90::LinCombPerColBiasEltActAux",
    kind: "Tree",
    alias: "Sm90EVT<Compute<Act>, Sm90EVT<Sm90AuxStore, Sm90LinCombPerColBias>>",
    source: "Aux store keeps pre-activation value, activation returns D.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n1", type: "store", label: "Sm90AuxStore<StagesD,...>\nAux output" },
      { id: "n2", type: "wrapper", label: "Sm90LinCombPerColBias" },
      { id: "n3", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n4", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n5", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n6", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n7", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n8", type: "load", label: "Sm90AccFetch" },
      { id: "n9", type: "load", label: "Sm90RowBroadcast(col bias)" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n3", "n4"], ["n3", "n5"], ["n3", "n6"], ["n6", "n7"], ["n6", "n8"], ["n6", "n9"]]
  },
  per_row_scale_bias_act: {
    title: "Sm90::PerRowLinCombPerRowBiasEltAct",
    kind: "Tree",
    alias: "Sm90PerRowLinCombPerRowBiasEltAct",
    source: "Dynamic scalar/vector row broadcasts via Stride<bool,_0,...>.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n1", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nper-row beta*C + (...)" },
      { id: "n2", type: "load", label: "Sm90ColBroadcast\nper-row beta" },
      { id: "n3", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n4", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nper-row alpha*acc + row bias" },
      { id: "n5", type: "load", label: "Sm90ColBroadcast\nper-row alpha" },
      { id: "n6", type: "load", label: "Sm90AccFetch" },
      { id: "n7", type: "load", label: "Sm90ColBroadcast\nrow bias" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n1", "n3"], ["n1", "n4"], ["n4", "n5"], ["n4", "n6"], ["n4", "n7"]]
  },
  per_col_scale_bias_act: {
    title: "Sm90::PerColLinCombPerColBiasEltAct",
    kind: "Tree",
    alias: "Sm90PerColLinCombPerColBiasEltAct",
    source: "Dynamic scalar/vector col broadcasts via Stride<_0,bool,...>.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n1", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nper-col beta*C + (...)" },
      { id: "n2", type: "load", label: "Sm90RowBroadcast\nper-col beta" },
      { id: "n3", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n4", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nper-col alpha*acc + col bias" },
      { id: "n5", type: "load", label: "Sm90RowBroadcast\nper-col alpha" },
      { id: "n6", type: "load", label: "Sm90AccFetch" },
      { id: "n7", type: "load", label: "Sm90RowBroadcast\ncol bias" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n1", "n3"], ["n1", "n4"], ["n4", "n5"], ["n4", "n6"], ["n4", "n7"]]
  },
  per_col_residual: {
    title: "Sm90::PerColResAddPerColBiasEltAct",
    kind: "Tree",
    alias: "beta*C + activation(alpha*acc + col bias)",
    source: "Activation is on residual branch before final beta*C accumulation.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nbeta*C + activation(...)" },
      { id: "n1", type: "load", label: "Sm90RowBroadcast\nper-col beta" },
      { id: "n2", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n3", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n4", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nalpha*acc + col bias" },
      { id: "n5", type: "load", label: "Sm90RowBroadcast\nper-col alpha" },
      { id: "n6", type: "load", label: "Sm90AccFetch" },
      { id: "n7", type: "load", label: "Sm90RowBroadcast\ncol bias" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n3"], ["n3", "n4"], ["n4", "n5"], ["n4", "n6"], ["n4", "n7"]]
  },
  scaled_row_bias_act: {
    title: "Sm90::ScaledLinCombPerRowBiasEltAct",
    kind: "Tree",
    alias: "D = ScaleOutOp(activation(Z), scale_d), Z from scaled row-bias lincomb",
    source: "Scale factors: scale_a, scale_b, scale_c, scale_d.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ScaleOutOp>\nactivation(Z) * scale_d" },
      { id: "n1", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n2", type: "compute", label: "Sm90ScaledLinCombPerRowBias\n(scale terms in alpha/beta leaves)" },
      { id: "n3", type: "load", label: "Sm90ScalarBroadcast\nscale_d" }
    ],
    edges: [["n0", "n1"], ["n0", "n3"], ["n1", "n2"]]
  },
  scaled_col_bias_act: {
    title: "Sm90::ScaledLinCombPerColBiasEltAct",
    kind: "Tree",
    alias: "D = ScaleOutOp(activation(Z), scale_d), Z from scaled col-bias lincomb",
    source: "Scale factors: scale_a, scale_b, scale_c, scale_d.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ScaleOutOp>\nactivation(Z) * scale_d" },
      { id: "n1", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n2", type: "compute", label: "Sm90ScaledLinCombPerColBias\n(scale terms in alpha/beta leaves)" },
      { id: "n3", type: "load", label: "Sm90ScalarBroadcast\nscale_d" }
    ],
    edges: [["n0", "n1"], ["n0", "n3"], ["n1", "n2"]]
  },
  scaled_row_bias_act_amax_aux: {
    title: "Sm90::ScaledLinCombPerRowBiasEltActAmaxAux",
    kind: "SplitTree / DAG",
    alias: "Sm90SplitTreeVisitor<InputTree=Z, OutputTree=D branch, AuxOutTree=Aux branch>",
    source: "fp8 aux path uses SplitTree with shared Z via Sm90SplitTreeFetch.",
    nodes: [
      { id: "n0", type: "wrapper", label: "Sm90SplitTreeVisitor\nInput Z shared" },
      { id: "n1", type: "compute", label: "InputTree: Sm90ScaledLinCombPerRowBias\nZ" },
      { id: "n2", type: "compute", label: "D branch: Sm90Compute<ScaleOutOp>" },
      { id: "n3", type: "reduce", label: "Sm90ScalarReduction<amax_d>" },
      { id: "n4", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n5", type: "load", label: "Sm90SplitTreeFetch\nZ" },
      { id: "n6", type: "load", label: "Sm90ScalarBroadcast\nscale_d" },
      { id: "n7", type: "store", label: "Aux branch: Sm90AuxStore" },
      { id: "n8", type: "compute", label: "Sm90Compute<multiplies>\nZ * scale_aux" },
      { id: "n9", type: "reduce", label: "Sm90ScalarReduction<amax_aux>" },
      { id: "n10", type: "load", label: "Sm90ScalarBroadcast\nscale_aux" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n7"], ["n2", "n3"], ["n2", "n6"], ["n3", "n4"], ["n4", "n5"], ["n7", "n8"], ["n8", "n9"], ["n8", "n10"], ["n9", "n5"]]
  },
  scaled_col_bias_act_amax_aux: {
    title: "Sm90::ScaledLinCombPerColBiasEltActAmaxAux",
    kind: "SplitTree / DAG",
    alias: "Sm90SplitTreeVisitor<InputTree=Z, OutputTree=D branch, AuxOutTree=Aux branch>",
    source: "Same split topology as row-bias version, with col-bias input tree.",
    nodes: [
      { id: "n0", type: "wrapper", label: "Sm90SplitTreeVisitor\nInput Z shared" },
      { id: "n1", type: "compute", label: "InputTree: Sm90ScaledLinCombPerColBias\nZ" },
      { id: "n2", type: "compute", label: "D branch: Sm90Compute<ScaleOutOp>" },
      { id: "n3", type: "reduce", label: "Sm90ScalarReduction<amax_d>" },
      { id: "n4", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n5", type: "load", label: "Sm90SplitTreeFetch\nZ" },
      { id: "n6", type: "load", label: "Sm90ScalarBroadcast\nscale_d" },
      { id: "n7", type: "store", label: "Aux branch: Sm90AuxStore" },
      { id: "n8", type: "compute", label: "Sm90Compute<multiplies>\nZ * scale_aux" },
      { id: "n9", type: "reduce", label: "Sm90ScalarReduction<amax_aux>" },
      { id: "n10", type: "load", label: "Sm90ScalarBroadcast\nscale_aux" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n7"], ["n2", "n3"], ["n2", "n6"], ["n3", "n4"], ["n4", "n5"], ["n7", "n8"], ["n8", "n9"], ["n8", "n10"], ["n9", "n5"]]
  },
  de_eltact: {
    title: "Sm90::LinCombDeEltAct",
    kind: "Tree",
    alias: "Sm90EVT<Sm90Compute<ActivationFn>, Sm90LinearCombination, Sm90AuxLoad>",
    source: "Binary activation uses linear-combination output + aux-in tensor.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<ActivationFn>\n(..., aux_in)" },
      { id: "n1", type: "wrapper", label: "Sm90LinearCombination" },
      { id: "n2", type: "load", label: "Sm90AuxLoad\naux input" },
      { id: "n3", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n4", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n5", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n6", type: "compute", label: "Sm90Compute<multiplies>" },
      { id: "n7", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n8", type: "load", label: "Sm90AccFetch" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n1", "n3"], ["n3", "n4"], ["n3", "n5"], ["n3", "n6"], ["n6", "n7"], ["n6", "n8"]]
  },
  de_eltact_rowreduce: {
    title: "Sm90::LinCombDeEltActDePerRowBias",
    kind: "Tree",
    alias: "Sm90EVT<Sm90Compute<Identity>, Sm90EVT<Sm90ColReduction, Sm90LinCombDeEltAct>>",
    source: "Adds per-row reduction output node (dbias).",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<Identity>\nfinal convert" },
      { id: "n1", type: "reduce", label: "Sm90ColReduction<plus,...>\nper-row dbias" },
      { id: "n2", type: "wrapper", label: "Sm90LinCombDeEltAct" },
      { id: "n3", type: "compute", label: "Sm90Compute<ActivationFn>" },
      { id: "n4", type: "wrapper", label: "Sm90LinearCombination" },
      { id: "n5", type: "load", label: "Sm90AuxLoad\naux input" }
    ],
    edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n3", "n4"], ["n3", "n5"]]
  },
  topk_softmax: {
    title: "Sm90::LinCombTopKSoftmaxCol",
    kind: "Tree",
    alias: "Sm90EVT<Sm90TopKSoftmaxColReduction<TopK,...>, Sm90LinearCombination>",
    source: "TopK constrained (2 or 4) with reduced-N tile assumptions.",
    nodes: [
      { id: "n0", type: "reduce", label: "Sm90TopKSoftmaxColReduction<TopK>" },
      { id: "n1", type: "wrapper", label: "Sm90LinearCombination\nalpha*acc + beta*C" }
    ],
    edges: [["n0", "n1"]]
  },
  grouped_wgrad: {
    title: "Sm90::LinearCombinationGroupedWgrad",
    kind: "Tree",
    alias: "LinearCombination but with Sm90AccFetchGroupedWgrad<GroupsPerTile>",
    source: "Grouped conv wgrad: special accumulator fetch reshapes valid diagonal tiles.",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>" },
      { id: "n1", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n2", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n3", type: "compute", label: "Sm90Compute<multiplies>" },
      { id: "n4", type: "load", label: "Sm90ScalarBroadcast(alpha)" },
      { id: "n5", type: "load", label: "Sm90AccFetchGroupedWgrad" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n3"], ["n3", "n4"], ["n3", "n5"]]
  },
  custom_evt_dag: {
    title: "Custom Example: Sm90LinCombEVTDAG",
    kind: "TopologicalVisitor",
    alias: "Sm90TopologicalVisitor<ElementCompute, EdgeTuple, ...>",
    source: "test/unit/gemm/device/sm90_evt_operations.hpp (Example DAG)",
    nodes: [
      { id: "n0", type: "compute", label: "Sm90Compute<homogeneous_multiply_add>\nFinal: beta*C + DAG" },
      { id: "n1", type: "load", label: "Sm90ScalarBroadcast(beta)" },
      { id: "n2", type: "load", label: "Sm90SrcFetch<C>" },
      { id: "n3", type: "wrapper", label: "Sm90TopologicalVisitor" },
      { id: "n4", type: "load", label: "Node0: Sm90ScalarBroadcast(alpha)" },
      { id: "n5", type: "load", label: "Node1: Sm90AccFetch" },
      { id: "n6", type: "load", label: "Node2: Sm90AuxLoad" },
      { id: "n7", type: "compute", label: "Node3: Sm90Compute<multiply_add>\nalpha*acc + aux" },
      { id: "n8", type: "compute", label: "Node4: Sm90Compute<ReLu>" },
      { id: "n9", type: "compute", label: "Node5: Sm90Compute<plus>\nrelu(...) + aux" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n3"], ["n3", "n4"], ["n3", "n5"], ["n3", "n6"], ["n3", "n7"], ["n3", "n8"], ["n3", "n9"], ["n7", "n4"], ["n7", "n5"], ["n7", "n6"], ["n8", "n7"], ["n9", "n8"], ["n9", "n6"]]
  },
  custom_dag_evt: {
    title: "Custom Example: Sm90LinCombDAGEVT",
    kind: "TopologicalVisitor (EVT node inside DAG)",
    alias: "D = maximum(EVT + bias, EVT)",
    source: "test/unit/gemm/device/sm90_evt_operations.hpp (DAG-EVT example)",
    nodes: [
      { id: "n0", type: "wrapper", label: "Sm90TopologicalVisitor" },
      { id: "n1", type: "wrapper", label: "Node0: Sm90EVT<Sm90AuxStore, lincomb>" },
      { id: "n2", type: "load", label: "Node1: Sm90ColBroadcast\nper-row bias" },
      { id: "n3", type: "compute", label: "Node2: Sm90Compute<plus>" },
      { id: "n4", type: "compute", label: "Node3: Sm90Compute<maximum_with_default_nan_propagation>" }
    ],
    edges: [["n0", "n1"], ["n0", "n2"], ["n0", "n3"], ["n0", "n4"], ["n3", "n1"], ["n3", "n2"], ["n4", "n1"], ["n4", "n3"]]
  }
};

const LIFECYCLE = [
  { phase: "producer", hook: "pld_callbacks.begin()", detail: "Pre-loop producer setup for TMA loads/broadcast loads." },
  { phase: "producer", hook: "pld_callbacks.step(...)", detail: "Per subtile producer load issue + expect_tx barrier." },
  { phase: "producer", hook: "pld_callbacks.end()", detail: "Producer load loop complete." },
  { phase: "consumer", hook: "cst_callbacks.begin()", detail: "Consumer setup; optional begin_sync_needed() barrier." },
  { phase: "consumer", hook: "cst_callbacks.begin_loop(epi_m,epi_n)", detail: "Subtile loop entry." },
  { phase: "consumer", hook: "cst_callbacks.previsit(...)", detail: "After source loads are visible, before compute." },
  { phase: "consumer", hook: "cst_callbacks.visit(...)", detail: "Fused register-resident expression evaluation." },
  { phase: "consumer", hook: "cst_callbacks.reduce(...)", detail: "Reduction callbacks (row/col/scalar/amax paths)." },
  { phase: "consumer", hook: "cst_callbacks.postreduce(...)", detail: "R2S complete; callbacks can issue smem-side work." },
  { phase: "consumer", hook: "cst_callbacks.tma_store(...)", detail: "TMA store stage callback (may be delayed by one iteration)." },
  { phase: "consumer", hook: "cst_callbacks.end_loop(epi_m,epi_n)", detail: "Subtile loop exit." },
  { phase: "consumer", hook: "cst_callbacks.end()", detail: "Post-loop callback, finalize reductions/stores." }
];

const COLORS = {
  load: "#0284c7",
  compute: "#b45309",
  store: "#15803d",
  reduce: "#0f766e",
  wrapper: "#475569"
};


export { NODE_CATALOG, OPERATIONS, PRESETS, LIFECYCLE, COLORS };
