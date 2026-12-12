export type Associativity = 1 | 2 | 4 | 'full';
export type WritePolicy = 'through' | 'back';
export interface CacheConfig { cacheSize: number; blockSize: number; associativity: Associativity; writePolicy: WritePolicy; }
export interface TraceAccess { operation: 'R' | 'W'; address: number; line: number; }
export interface AddressFields { address: number; hex: string; binary: string; tag: number; index: number; offset: number; tagBits: number; indexBits: number; offsetBits: number; }
export interface CacheLine { valid: boolean; dirty: boolean; tag: number | null; lastUsed: number; }
export interface CacheSet { lines: CacheLine[]; }
export interface CacheStats { accesses: number; hits: number; misses: number; evictions: number; memoryWrites: number; }
export interface AccessResult { access: TraceAccess; fields: AddressFields; hit: boolean; evicted: boolean; writeBack: boolean; outcome: string; setIndex: number; wayIndex: number; }
export interface SimulatorState { config: CacheConfig; sets: CacheSet[]; stats: CacheStats; nextLine: number; last: AccessResult | null; log: AccessResult[]; }
