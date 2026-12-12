import { decodeAddress, geometry, validateConfig } from './address';
import type { AccessResult, CacheConfig, CacheLine, CacheSet, CacheStats, SimulatorState, TraceAccess } from './types';
export class CacheSimulator {
  private state: SimulatorState;
  constructor(config: CacheConfig) { this.state = this.empty(config); }
  private empty(config: CacheConfig): SimulatorState { const error = validateConfig(config); if (error) throw new Error(error); const { sets, ways } = geometry(config); const blank = (): CacheLine => ({ valid: false, dirty: false, tag: null, lastUsed: 0 }); return { config, sets: Array.from({ length: sets }, () => ({ lines: Array.from({ length: ways }, blank) })), stats: { accesses: 0, hits: 0, misses: 0, evictions: 0, memoryWrites: 0 }, nextLine: 1, last: null, log: [] }; }
  reset(config = this.state.config) { this.state = this.empty(config); return this.snapshot(); }
  getState() { return this.snapshot(); }
  private snapshot(): SimulatorState { return structuredClone(this.state); }
  step(access: TraceAccess): AccessResult { const s = this.state; const f = decodeAddress(access.address, s.config); const set = s.sets[f.index]; let way = set.lines.findIndex(l => l.valid && l.tag === f.tag); const hit = way >= 0; let evicted = false; let writeBack = false;
    const noAllocate = !hit && access.operation === 'W' && s.config.writePolicy === 'through';
    if (!hit) { if (!noAllocate) { way = set.lines.findIndex(l => !l.valid); if (way < 0) { way = set.lines.reduce((least, l, i) => l.lastUsed < set.lines[least].lastUsed ? i : least, 0); evicted = true; writeBack = s.config.writePolicy === 'back' && set.lines[way].dirty; if (writeBack) s.stats.memoryWrites++; } } s.stats.misses++; } else s.stats.hits++;
    const line = set.lines[way];
    if (access.operation === 'W' && s.config.writePolicy === 'through') s.stats.memoryWrites++;
    if (!noAllocate) { if (!hit) { line.valid = true; line.tag = f.tag; line.dirty = access.operation === 'W' && s.config.writePolicy === 'back'; } else if (access.operation === 'W') line.dirty = false; line.lastUsed = ++s.stats.accesses; } else s.stats.accesses++;
    if (evicted) s.stats.evictions++; const outcome = hit ? 'HIT' : writeBack ? 'MISS + WRITE-BACK' : evicted ? 'MISS + EVICT' : 'MISS'; const result: AccessResult = { access, fields: f, hit, evicted, writeBack, outcome, setIndex: f.index, wayIndex: way }; s.last = result; s.log.push(result); s.nextLine = access.line + 1; return structuredClone(result); }
  run(accesses: TraceAccess[]) { return accesses.map(a => this.step(a)); }
}
