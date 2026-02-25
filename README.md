# SM90 Epilogue Builder + EVT Visualizer (React)

Interactive React visualization for CUTLASS SM90 epilogues.

## What it covers

- Builder dispatch and tile-shape math from `sm90_builder.inl`
- Callback lifecycle sequencing from `sm90_epilogue_tma_warpspecialized.hpp`
- Fusion trees/split trees and aliases from `sm90_callbacks_tma_warpspecialized.hpp`
- Fusion operation catalog from `operations.hpp`
- Custom topological DAG examples from `sm90_evt_operations.hpp`

## Run locally

1. Install dependencies:
   - `npm install`
2. Start dev server:
   - `npm run dev`
3. Build production bundle:
   - `npm run build`

## App structure

- `src/data.js`: SM90 operation catalog, presets, lifecycle, colors
- `src/model.js`: builder/dispatch calculations and graph layout logic
- `src/App.jsx`: React UI and interaction model
- `src/styles.css`: visual design, motion, and responsive layout
