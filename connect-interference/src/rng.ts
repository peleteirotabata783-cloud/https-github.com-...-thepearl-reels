// Deterministic pseudo-random helpers. Every visual and every sound in the
// film is derived from these, so any frame renders identically on any worker.

export const hash = (...n: number[]): number => {
  let h = 0x811c9dc5 ^ n.length;
  for (const v of n) {
    let x = Math.floor(v) | 0;
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x ^= x >>> 16;
    h = Math.imul(h ^ x, 0x01000193);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return h >>> 0;
};

/** Uniform float in [0,1) keyed by integers. */
export const rnd = (...n: number[]): number => hash(...n) / 4294967296;

export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = hash(seed) || 1;
  }
  next(): number {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(a: number, b: number): number {
    return a + Math.floor(this.next() * (b - a + 1));
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
}

const HEX = "0123456789ABCDEF";
export const hex = (r: Rng, len: number, lower = false): string => {
  let s = "";
  for (let i = 0; i < len; i++) s += HEX[r.int(0, 15)];
  return lower ? s.toLowerCase() : s;
};

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export const b64 = (r: Rng, len: number): string => {
  let s = "";
  for (let i = 0; i < len; i++) s += B64[r.int(0, 63)];
  return s;
};

export const bits = (r: Rng, len: number): string => {
  let s = "";
  for (let i = 0; i < len; i++) s += r.next() < 0.5 ? "0" : "1";
  return s;
};

/** Characters used for unresolved / corrupted glyphs (no percent sign by design). */
export const NOISE = "#$&*+=?@<>/\\|~^:;!{}[]0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const noiseChar = (...k: number[]): string =>
  NOISE[Math.floor(rnd(...k) * NOISE.length)];
