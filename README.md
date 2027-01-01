# CsLearner

CsLearner is a local web app for studying Python data structures, algorithms, and LeetCode patterns through step-by-step execution and active prediction.

## What it does

- **Step-by-step visualizers.** Five shared visualizers (array, graph, tree, linear, and 2D table) render state changes alongside Python code highlighting, live variables, and an input/output trace log.
- **Watch, Predict, and Implement modes.** Watch steps through execution, Predict pauses at decision points to test your next move with hints and explanations, and Implement gives you a per-algorithm Python scratchpad saved in `localStorage`.
- **57 modules across 5 tracks.** Covers Core Linear and Search, Stack/Queue/Heap/Intervals, Linked Lists/Trees/Graphs, Recursion/DP/Greedy, and Cache/Systems Design, including 8 LeetCode Hard problems.
- **Notion study plan sync.** Imports your 58-problem SWE roadmap and Python cheatsheet. With a local `NOTION_TOKEN` in `.env.local`, checking a box syncs two-way with Notion via Vite dev middleware.

## Architecture

Each algorithm is one module exporting `AlgorithmModule` in `src/algorithms/` and registered in `src/algorithms/index.ts`. Shared visualizers live in `src/visualizers/`, screens live in `src/views/`, and the local Notion sync middleware lives in `server/notionSync.ts`.

## Commands

```bash
npm install
npm run dev       # start Vite dev server with Notion sync middleware
npm run verify    # run deterministic checks across all 57 algorithms and unslop rules
npm run build     # type-check and build production bundle
```
