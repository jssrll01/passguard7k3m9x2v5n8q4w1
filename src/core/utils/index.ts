// Pure TS, no React.
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
const LEET: Record<string, string> = { '@': 'a', '0': 'o', '1': 'l', '$': 's', '3': 'e', '5': 's', '7': 't' }
export const normalizeLeet = (s: string) => s.toLowerCase().replace(/[@01$357]/g, c => LEET[c])
/** All plausible readings (1 can be l or i). */
export const leetVariants = (s: string): string[] => {
  const a = normalizeLeet(s)
  return [...new Set([a, a.replace(/(?<=[a-z])l|l(?=[a-z])/g, 'i')].concat(s.toLowerCase()))]
}
export const hasLeet = (s: string) => /[@01$357]/.test(s)
export const estimateCharset = (s: string) =>
  (/[a-z]/.test(s) ? 26 : 0) + (/[A-Z]/.test(s) ? 26 : 0) + (/\d/.test(s) ? 10 : 0) + (/[ -/:-@[-`{-~]/.test(s) ? 33 : 0) + (/[^\x00-\x7f]/.test(s) ? 100 : 0)
/** Shannon entropy in bits PER SYMBOL of the string's own character distribution. */
export const shannonEntropy = (s: string) => {
  if (!s) return 0
  const f = new Map<string, number>(); for (const c of s) f.set(c, (f.get(c) ?? 0) + 1)
  let h = 0; for (const n of f.values()) { const p = n / s.length; h -= p * Math.log2(p) }
  return h
}
const Y = 365.25 * 86400
export function formatDuration(sec: number): string {
  if (!isFinite(sec) || sec / Y > 1.38e10) return "longer than the universe's age"
  if (sec < 1) return 'instantly'
  const u: [number, number, string][] = [[60, 1, 'second'], [3600, 60, 'minute'], [86400, 3600, 'hour'], [30.44 * 86400, 86400, 'day'], [Y, 30.44 * 86400, 'month'], [100 * Y, Y, 'year'], [Infinity, 100 * Y, 'century']]
  for (const [lim, div, name] of u) if (sec < lim) { const v = Math.floor(sec / div); return `${v} ${v === 1 ? name : name === 'century' ? 'centuries' : name + 's'}` }
  return 'instantly'
}
export type PatternSpan = { type: string; start: number; end: number }
/** Splits a password into plain and flagged segments (end is exclusive). */
export function highlightSegments(pw: string, patterns: PatternSpan[]) {
  const out: { text: string; type?: string }[] = []; let i = 0
  for (const p of [...patterns].sort((a, b) => a.start - b.start)) {
    if (p.start < i) continue
    if (p.start > i) out.push({ text: pw.slice(i, p.start) })
    out.push({ text: pw.slice(p.start, p.end), type: p.type }); i = p.end
  }
  if (i < pw.length) out.push({ text: pw.slice(i) })
  return out
}
/** Best-effort wipe of typed arrays. JS strings are immutable and cannot be wiped; the GC decides when they disappear. */
export const secureWipe = (...bufs: ArrayBufferView[]) => bufs.forEach(b => new Uint8Array(b.buffer, b.byteOffset, b.byteLength).fill(0))
