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

## Deploy to GitHub Pages

1. Push to `main` (or run the `Deploy to GitHub Pages` workflow manually).
2. In GitHub: `Settings` -> `Pages` -> `Source`, choose `GitHub Actions`.
3. After the workflow succeeds, the app is published at:
   - `https://<your-user>.github.io/sm90_epilogue_builder_viz/`

## App structure

- `src/data.js`: SM90 operation catalog, presets, lifecycle, colors
- `src/model.js`: builder/dispatch calculations and graph layout logic
- `src/App.jsx`: React UI and interaction model
- `src/styles.css`: visual design, motion, and responsive layout
