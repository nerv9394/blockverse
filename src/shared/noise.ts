// Deterministic, seed-based randomness and 2D value noise.
// Pure functions only: the same seed must give the same world on every device and on the server.

/** Turn any text seed into a 32-bit integer. */
export function seedFromText(text: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** Hash (seed, x, y, salt) to a float in [0, 1). */
export function hash2(seed: number, x: number, y: number, salt = 0): number {
  let h = (seed ^ Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Value noise in [0, 1) on a grid of the given cell size. */
export function valueNoise(seed: number, x: number, y: number, cell: number, salt = 0): number {
  const gx = Math.floor(x / cell);
  const gy = Math.floor(y / cell);
  const tx = smooth(x / cell - gx);
  const ty = smooth(y / cell - gy);
  const a = hash2(seed, gx, gy, salt);
  const b = hash2(seed, gx + 1, gy, salt);
  const c = hash2(seed, gx, gy + 1, salt);
  const d = hash2(seed, gx + 1, gy + 1, salt);
  const top = a + (b - a) * tx;
  const bottom = c + (d - c) * tx;
  return top + (bottom - top) * ty;
}

/** Fractal noise: several octaves of value noise, result in [0, 1). */
export function fbm(seed: number, x: number, y: number, baseCell: number, octaves: number, salt = 0): number {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  let cell = baseCell;
  for (let o = 0; o < octaves; o++) {
    sum += valueNoise(seed, x, y, cell, salt + o * 101) * amp;
    norm += amp;
    amp *= 0.5;
    cell = Math.max(1, cell / 2);
  }
  return sum / norm;
}
