# L1 Cache Simulator

An interactive client-side visualizer for 32-bit, byte-addressable L1 data caches. It demonstrates tag/index/offset decoding, spatial and temporal locality, hits and misses, associativity, LRU replacement, dirty write-back, and write-through memory traffic.

Live app: https://luna4453.github.io/l1-cache-simulator/  
Source: https://github.com/Luna4453/l1-cache-simulator

## Project structure and architecture

The pure TypeScript engine in `src/engine/` has no React or DOM imports. It provides configuration validation and address decoding, trace parsing, and a serializable cache simulator. The React layer in `src/components/` renders configuration, presets, controls, address breakdown, cache lines, statistics, and the access log. `src/presets/` contains the three educational traces.

Supported geometry is 64–1024-byte caches, 4–32-byte blocks, direct-mapped/2-way/4-way/fully associative layouts, LRU replacement, and write-through/no-write-allocate or write-back/write-allocate policies. The implementation intentionally excludes L2/L3, coherence, virtual memory, timing, step-back, miss classification, and export features.

## Prompt and development

Requirements are defined in [`prompts/spec.md`](prompts/spec.md). OpenAI Codex used that specification to guide the architecture, required behaviors, tests, UI scope, deployment workflow, and rubric-aligned documentation.

## Local development

Requires Node.js 18+ and npm.

```bash
npm ci
npm run dev
npm test
npm run build
```

Runtime dependencies are React and React DOM. Development/build dependencies are TypeScript, Vite, the Vite React plugin, Vitest, jsdom, and React type definitions. Vite uses `base: './'` for GitHub Pages; pushes to `main` run `.github/workflows/deploy.yml`, which installs with `npm ci`, builds, and publishes `dist/`.

## Design decisions and limitations

Addresses are validated as unsigned 32-bit values. Cache lines store valid, dirty, tag, and recency metadata; LRU ranks are derived from access timestamps. Configuration changes create a fresh simulator, and invalid combinations surface an inline UI error. The UI is educational rather than cycle-accurate: it models hit/miss outcomes and memory writes, not latency, buses, or concurrency.
