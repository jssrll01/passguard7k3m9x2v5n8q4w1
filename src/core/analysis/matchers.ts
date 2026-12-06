import { COMMON_MAP, WORD_MAP } from '../data'
import { hasLeet, leetVariants, estimateCharset } from '../utils'
export type PatternType = 'common' | 'dictionary' | 'context' | 'keyboard' | 'sequence' | 'repeat' | 'year' | 'date'
/** end is exclusive */
export interface Match { type: PatternType; token: string; start: number; end: number; guessesLog10: number; note?: string }
/** The bundled word list is a sample of a ~30k-word vocabulary, so ranks are scaled up to mimic real frequency ranks. */
const DICT_SCALE = 100
export const charCard = (c: string) => /[a-z]/.test(c) ? 26 : /[A-Z]/.test(c) ? 26 : /\d/.test(c) ? 10 : /[^\x00-\x7f]/.test(c) ? 100 : 33
const caseLog = (t: string) => {
  const u = (t.match(/[A-Z]/g) ?? []).length, l = (t.match(/[a-z]/g) ?? []).length
  if (!u) return 0
  if (!l || (u === 1 && /^[A-Z]/.test(t))) return Math.log10(2)
  let s = 0, c = 1; const n = u + l, m = Math.min(u, l)
  for (let k = 1; k <= m; k++) { c = (c * (n - k + 1)) / k; s += c }
  return Math.log10(s)
}
function dictMatches(pw: string, ctx: string[]): Match[] {
  const out: Match[] = []
  for (let i = 0; i < pw.length; i++) for (let j = i + 3; j <= Math.min(pw.length, i + 24); j++) {
    const sub = pw.slice(i, j), low = sub.toLowerCase()
    const extra = caseLog(sub) + (hasLeet(low) ? 0.3 * (low.match(/[@01$357]/g)?.length ?? 0) : 0)
    for (const v of leetVariants(sub)) {
      if (ctx.includes(v)) { out.push({ type: 'context', token: sub, start: i, end: j, guessesLog10: 1 + extra }); break }
      const cr = COMMON_MAP.get(v)
      if (cr !== undefined) { out.push({ type: 'common', token: sub, start: i, end: j, guessesLog10: Math.log10(cr + 1) + extra, note: v !== low ? 'leet' : undefined }); break }
      const wr = WORD_MAP.get(v)
      if (wr !== undefined) { out.push({ type: 'dictionary', token: sub, start: i, end: j, guessesLog10: Math.log10((wr + 1) * DICT_SCALE) + extra, note: v !== low ? 'leet' : undefined }); break }
    }
  }
  return out
}
const ROWS: Record<string, string[]> = {
  qwerty: ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
  azerty: ['1234567890', 'azertyuiop', 'qsdfghjklm', 'wxcvbn'],
  dvorak: ['1234567890', 'pyfgcrl', 'aoeuidhtns', 'qjkxbmwvz'],
}
const OFF = [0, 0.5, 0.75, 1.25]
const SHIFT = '!@#$%^&*()'
const graphs = Object.entries(ROWS).map(([name, rows]) => {
  const pos = new Map<string, [number, number]>()
  rows.forEach((r, ri) => [...r].forEach((c, ci) => pos.set(c, [ri, ci + OFF[ri]])))
  return { name, pos }
})
const norm = (c: string) => { const k = SHIFT.indexOf(c); return k >= 0 ? '1234567890'[k] : c.toLowerCase() }
function keyboardMatches(pw: string): Match[] {
  const out: Match[] = []
  for (const g of graphs) {
    let i = 0
    while (i < pw.length - 3) {
      let j = i + 1, turns = 0, lastDir = ''
      for (; j < pw.length; j++) {
        const a = g.pos.get(norm(pw[j - 1])), b = g.pos.get(norm(pw[j]))
        if (!a || !b) break
        const dy = b[0] - a[0], dx = b[1] - a[1]
        const adj = (dy === 0 && Math.abs(dx) === 1) || (Math.abs(dy) === 1 && Math.abs(dx) <= 0.76)
        if (!adj) break
        const dir = `${dy}${Math.sign(dx)}`; if (dir !== lastDir) turns++; lastDir = dir
      }
      if (j - i >= 4) { out.push({ type: 'keyboard', token: pw.slice(i, j), start: i, end: j, guessesLog10: Math.log10(47) + (j - i - 1) * 0.6 + turns * 0.3, note: g.name }); i = j - 1 } else i++
    }
  }
  return out
}
function sequenceMatches(pw: string): Match[] {
  const out: Match[] = [], lw = pw.toLowerCase(); let i = 0
  while (i < pw.length - 2) {
    const d = lw.charCodeAt(i + 1) - lw.charCodeAt(i)
    if (Math.abs(d) !== 1) { i++; continue }
    let j = i + 1
    while (j + 1 < pw.length && lw.charCodeAt(j + 1) - lw.charCodeAt(j) === d) j++
    const t = pw.slice(i, j + 1)
    if (t.length >= 3 && /^[a-z]+$|^\d+$/i.test(t)) { out.push({ type: 'sequence', token: t, start: i, end: j + 1, guessesLog10: Math.log10(/^[a-z]/i.test(t) ? 26 : 10) + Math.log10(t.length) + (d < 0 ? 0.3 : 0) }); i = j } else i++
  }
  return out
}
function repeatMatches(pw: string): Match[] {
  const out: Match[] = []
  for (const m of pw.matchAll(/(.+?)\1+/g)) {
    if (m[0].length < 3) continue
    const base = m[1], times = m[0].length / base.length
    out.push({ type: 'repeat', token: m[0], start: m.index!, end: m.index! + m[0].length, guessesLog10: base.length * Math.log10(estimateCharset(base) || 10) + Math.log10(times) })
  }
  return out
}
function dateMatches(pw: string): Match[] {
  const out: Match[] = []
  for (const m of pw.matchAll(/(?:19|20)\d{2}/g)) out.push({ type: 'year', token: m[0], start: m.index!, end: m.index! + 4, guessesLog10: Math.log10(200) })
  for (const m of pw.matchAll(/\d{1,2}[/.-]\d{1,2}[/.-](?:\d{4}|\d{2})/g)) out.push({ type: 'date', token: m[0], start: m.index!, end: m.index! + m[0].length, guessesLog10: Math.log10(365 * 100) })
  for (const m of pw.matchAll(/\d{8}/g)) {
    const t = m[0], ok = (y: string, mo: string, d: string) => +mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31 && +y >= 1900 && +y <= 2099
    if (ok(t.slice(4), t.slice(2, 4), t.slice(0, 2)) || ok(t.slice(4), t.slice(0, 2), t.slice(2, 4)) || ok(t.slice(0, 4), t.slice(4, 6), t.slice(6)))
      out.push({ type: 'date', token: t, start: m.index!, end: m.index! + 8, guessesLog10: Math.log10(365 * 100) })
  }
  return out
}
export const findMatches = (pw: string, ctx: string[] = []): Match[] => [...dictMatches(pw, ctx), ...keyboardMatches(pw), ...sequenceMatches(pw), ...repeatMatches(pw), ...dateMatches(pw)]
