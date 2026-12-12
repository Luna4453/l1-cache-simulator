import { describe, expect, it } from 'vitest';
import { CacheSimulator, decodeAddress, geometry, parseTrace, validateConfig } from '../src/engine';
const cfg = (overrides = {}) => ({ cacheSize: 256, blockSize: 16, associativity: 2 as const, writePolicy: 'back' as const, ...overrides });
describe('address decoding and geometry', () => {
  it('decodes tag, index, and byte offset', () => { const f = decodeAddress(0x1234, cfg()); expect(f).toMatchObject({ tag: 0x24, index: 3, offset: 4, tagBits: 25, indexBits: 3, offsetBits: 4 }); expect(f.hex).toBe('0x00001234'); expect(f.binary).toHaveLength(32); });
  it('handles fully associative caches with zero index bits', () => { expect(geometry(cfg({ associativity: 'full' }))).toEqual({ sets: 1, ways: 16 }); expect(decodeAddress(0x20, cfg({ associativity: 'full' })).indexBits).toBe(0); });
  it('rejects invalid and out-of-range configurations/addresses', () => { expect(validateConfig(cfg({ cacheSize: 60 }))).toBeTruthy(); expect(validateConfig(cfg({ cacheSize: 64, blockSize: 32, associativity: 4 }))).toBeTruthy(); expect(() => decodeAddress(-1, cfg())).toThrow(); expect(() => decodeAddress(0x100000000, cfg())).toThrow(); });
});
describe('trace parser', () => {
  it('parses case-insensitive reads/writes, comments and blank lines', () => { expect(parseTrace('r 0x10\n\n# comment\nW 1a4')).toEqual([{ operation: 'R', address: 16, line: 1 }, { operation: 'W', address: 420, line: 4 }]); });
  it('reports malformed and oversized lines', () => { expect(() => parseTrace('X 0x10')).toThrow(/line 1/); expect(() => parseTrace('R 0x100000000')).toThrow(/address/); });
});
describe('cache simulator', () => {
  it('starts empty and records a miss followed by a hit', () => { const s = new CacheSimulator(cfg()); const [a,b] = s.run(parseTrace('R 0x00\nR 0x00')); expect(a.outcome).toBe('MISS'); expect(b.outcome).toBe('HIT'); expect(s.getState().stats).toMatchObject({ accesses: 2, hits: 1, misses: 1 }); });
  it('fills separate ways and evicts the least recently used line', () => { const s = new CacheSimulator(cfg({ cacheSize: 64, blockSize: 16, associativity: 2 })); s.run(parseTrace('R 0x00\nR 0x20\nR 0x40')); const state = s.getState(); expect(state.stats.evictions).toBe(1); expect(state.last?.outcome).toBe('MISS + EVICT'); expect(state.sets[0].lines.filter(x => x.valid)).toHaveLength(2); });
  it('writes back dirty evictions', () => { const s = new CacheSimulator(cfg({ cacheSize: 64, blockSize: 16, associativity: 1 })); s.run(parseTrace('W 0x00\nR 0x40')); expect(s.getState().stats.memoryWrites).toBe(1); expect(s.getState().last?.outcome).toBe('MISS + WRITE-BACK'); });
  it('uses write-through no-write-allocate on a write miss', () => { const s = new CacheSimulator(cfg({ writePolicy: 'through' })); const r = s.step(parseTrace('W 0x00')[0]); expect(r.hit).toBe(false); expect(s.getState().sets.every(x => x.lines.every(l => !l.valid))).toBe(true); expect(s.getState().stats.memoryWrites).toBe(1); });
  it('resets lines, log, stats, and pointer', () => { const s = new CacheSimulator(cfg()); s.step(parseTrace('R 0x00')[0]); const state = s.reset(); expect(state.nextLine).toBe(1); expect(state.log).toHaveLength(0); expect(state.stats.accesses).toBe(0); expect(state.sets[0].lines.every(l => !l.valid)).toBe(true); });
});
