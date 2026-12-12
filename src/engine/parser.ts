import type { TraceAccess } from './types';
export function parseTrace(text: string): TraceAccess[] {
  const result: TraceAccess[] = [];
  text.split(/\r?\n/).forEach((raw, i) => { const line = raw.trim(); if (!line || line.startsWith('#')) return; const match = /^(R|W)\s+(0x[0-9a-f]+|[0-9a-f]+)$/i.exec(line); if (!match) throw new Error(`Invalid trace line ${i + 1}: expected R/W and a hexadecimal address.`); const address = Number.parseInt(match[2], 16); if (!Number.isSafeInteger(address) || address > 0xffffffff) throw new Error(`Invalid address on trace line ${i + 1}.`); result.push({ operation: match[1].toUpperCase() as 'R' | 'W', address, line: i + 1 }); }); return result;
}
