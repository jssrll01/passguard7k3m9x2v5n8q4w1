import { secureWipe } from '../utils'
/** Unbiased integer in [0,max) using crypto.getRandomValues + rejection sampling. */
export function randInt(max: number): number {
  if (!(max > 0) || max > 2 ** 32) throw new RangeError('max out of range')
  const buf = new Uint32Array(1), limit = Math.floor(2 ** 32 / max) * max
  try { do { crypto.getRandomValues(buf) } while (buf[0] >= limit); return buf[0] % max } finally { secureWipe(buf) }
}
export const pick = <T,>(a: readonly T[]): T => a[randInt(a.length)]
export function shuffle<T>(a: T[]): T[] { for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
