import type { AddressFields, CacheConfig } from './types';

const log2 = (n: number) => Math.log2(n);
export function validateConfig(config: CacheConfig): string | null {
  if (![64, 128, 256, 512, 1024].includes(config.cacheSize)) return 'Cache size must be 64–1024 bytes and a supported power of two.';
  if (![4, 8, 16, 32].includes(config.blockSize)) return 'Block size must be 4, 8, 16, or 32 bytes.';
  const ways = config.associativity === 'full' ? config.cacheSize / config.blockSize : config.associativity;
  if (config.cacheSize % config.blockSize !== 0 || ways < 1 || config.cacheSize / config.blockSize / ways < 1) return 'This combination produces fewer than one cache set.';
  return null;
}
export function geometry(config: CacheConfig) { const blocks = config.cacheSize / config.blockSize; const ways = config.associativity === 'full' ? blocks : config.associativity; return { sets: blocks / ways, ways }; }
export function decodeAddress(address: number, config: CacheConfig): AddressFields {
  if (!Number.isInteger(address) || address < 0 || address > 0xffffffff) throw new Error('Address must be an unsigned 32-bit integer.');
  const { sets } = geometry(config); const offsetBits = log2(config.blockSize); const indexBits = sets === 1 ? 0 : log2(sets); const offsetMask = config.blockSize - 1; const indexMask = sets - 1;
  return { address, hex: `0x${address.toString(16).padStart(8, '0').toUpperCase()}`, binary: address.toString(2).padStart(32, '0'), offset: address & offsetMask, index: (address >>> offsetBits) & indexMask, tag: address >>> (offsetBits + indexBits), tagBits: 32 - indexBits - offsetBits, indexBits, offsetBits };
}
