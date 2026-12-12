# L1 Cache Simulator

An interactive, client-side visualizer for 32-bit, byte-addressable L1 data caches. It demonstrates Tag/Index/Offset address decoding, spatial and temporal locality, cache hits and misses, associativity, LRU replacement, dirty write-back evictions, and write-through memory traffic.

* **Live Web App:** https://luna4453.github.io/l1-cache-simulator/
* **Source Repository:** https://github.com/Luna4453/l1-cache-simulator (Public)

---

## How to Use the Simulator

1. Open the live app at **https://luna4453.github.io/l1-cache-simulator/** in any modern browser (no installation required).
2. Choose your **Cache Configuration** on the left (Cache Size, Block Size, Associativity, and Write Policy). Changing any parameter automatically resets the simulation.
3. Enter your own custom memory addresses in the **Trace Editor**—one access per line in `<R|W> <hex_address>` format (e.g., `R 0x0000`, `W 0x0040`; blank lines and `#` comments are ignored)—or choose one of the three built-in presets (**Spatial Locality**, **Temporal Locality**, or **Conflict Misses**) as quick-start options.
4. Click **Step Forward** to inspect each access one line at a time, **Run All** to execute the entire trace, or **Reset** to clear the cache and statistics.

---

## Agent Prompt Files Used

* **`prompts/spec.md`**: The approved project specification used to prompt OpenAI Codex. It defined the required cache geometry, 32-bit address math, trace format, edge cases, UI scope, decoupling of engine and UI, automated test requirements, and GitHub Pages deployment setup.

---

## Project Structure & Architecture

* **`src/engine/`**: Pure TypeScript simulation engine with zero React or DOM imports. Handles configuration validation, unsigned 32-bit address decoding, trace parsing/error reporting, and deterministic L1 cache simulation.
* **`src/components/`**: React UI components for the configuration panel, trace editor, execution controls, Tag/Index/Offset breakdown bar, cache state table, statistics dashboard, and access log.
* **`src/presets/`**: The three built-in educational memory access traces.
* **`tests/`**: Automated Vitest unit and edge-case test suite targeting `src/engine/`.
* **`.github/workflows/deploy.yml`**: GitHub Actions workflow that builds and deploys `dist/` to GitHub Pages on every push to `main`.

Supported geometry includes 64–1024-byte caches, 4–32-byte blocks, Direct-Mapped / 2-Way / 4-Way / Fully Associative layouts, LRU replacement, and Write-Back (Write-Allocate) or Write-Through (No-Write-Allocate) policies.

---

## Local Setup, Running, and Testing

**Prerequisites:** Node.js 18+ and npm. No environment variables or `.env` files are required.

```bash
# 1. Clone the repository
git clone [https://github.com/Luna4453/l1-cache-simulator.git](https://github.com/Luna4453/l1-cache-simulator.git)
cd l1-cache-simulator

# 2. Install dependencies
npm ci

# 3. Start the local development server
npm run dev

# 4. Run the automated test suite (Vitest)
npm test

# 5. Create a production build in dist/
npm run build
