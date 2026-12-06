import { analyzePassword, type AnalysisResult } from '../analysis'
import { WORD_LIST } from '../data'
import { pick, randInt, shuffle } from './random'
export { randInt } from './random'
export type Mode = 'random' | 'passphrase' | 'memorable' | 'pin'
export interface GeneratorSettings {
  mode: Mode; length: number; lower: boolean; upper: boolean; digits: boolean; symbols: boolean; customSymbols: string
  excludeAmbiguous: boolean; excludeSimilar: boolean; noRepeat: boolean; requireEach: boolean
  words: number; separator: string; capitalize: 'none' | 'first' | 'all' | 'random'; addNumber: boolean; addSymbol: boolean
  syllables: number; pinLength: number
}
export const DEFAULT_SETTINGS: GeneratorSettings = { mode: 'random', length: 20, lower: true, upper: true, digits: true, symbols: true, customSymbols: '', excludeAmbiguous: false, excludeSimilar: false, noRepeat: false, requireEach: true, words: 5, separator: '-', capitalize: 'first', addNumber: false, addSymbol: false, syllables: 6, pinLength: 6 }
export interface Generated { value: string; entropyBits: number; warning?: string }
const SYM = '!@#$%^&*()-_=+[]{};:,.<>/?'
const AMBIG = new Set('O0Il1|'), SIMILAR = new Set('{}[]()/\\\'"`~,;:.<>')
const log2 = Math.log2

function genRandom(s: GeneratorSettings): Generated {
  const keep = (c: string) => !(s.excludeAmbiguous && AMBIG.has(c)) && !(s.excludeSimilar && SIMILAR.has(c))
  const pools = ([[s.lower, 'abcdefghijklmnopqrstuvwxyz'], [s.upper, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], [s.digits, '0123456789'], [s.symbols, s.customSymbols || SYM]] as const)
    .filter(([on]) => on).map(([, chars]) => [...new Set(chars)].filter(keep)).filter(p => p.length)
  if (!pools.length) throw new Error('Select at least one character type')
  const all = [...new Set(pools.flat())]
  const len = Math.max(8, Math.min(128, Math.round(s.length)))
  const L = s.noRepeat ? Math.min(len, all.length) : len
  const out: string[] = []
  const free = (): string => { let c: string; do { c = pick(all) } while (s.noRepeat && out.includes(c)); return c }
  if (s.requireEach) for (const p of pools) { if (out.length >= L) break; let c: string; do { c = pick(p) } while (s.noRepeat && out.includes(c)); out.push(c) }
  while (out.length < L) out.push(free())
  let bits = 0; for (let i = 0; i < L; i++) bits += log2(s.noRepeat ? all.length - i : all.length)
  return { value: shuffle(out).join(''), entropyBits: bits }
}
function genPassphrase(s: GeneratorSettings): Generated {
  const n = Math.max(3, Math.min(10, Math.round(s.words)))
  let bits = n * log2(WORD_LIST.length)
  const words = Array.from({ length: n }, () => pick(WORD_LIST)).map(w => {
    if (s.capitalize === 'all') return w.toUpperCase()
    if (s.capitalize === 'first') return w[0].toUpperCase() + w.slice(1)
    if (s.capitalize === 'random') { bits += 1; return randInt(2) ? w[0].toUpperCase() + w.slice(1) : w }
    return w
  })
  let v = words.join(s.separator)
  if (s.addNumber) { v += randInt(100); bits += log2(100) }
  if (s.addSymbol) { v += pick([...SYM]); bits += log2(SYM.length) }
  return { value: v, entropyBits: bits }
}
function genMemorable(s: GeneratorSettings): Generated {
  const C = [...'bdfghjklmnprstvwz'], V = [...'aeiou'], n = Math.max(3, Math.min(12, Math.round(s.syllables)))
  let v = ''; for (let i = 0; i < n; i++) v += pick(C) + pick(V) + (i % 2 === 1 && i < n - 1 ? '-' : '')
  return { value: v, entropyBits: n * log2(C.length * V.length) }
}
function genPin(s: GeneratorSettings): Generated {
  const n = Math.max(4, Math.min(12, Math.round(s.pinLength)))
  return { value: Array.from({ length: n }, () => randInt(10)).join(''), entropyBits: n * log2(10), warning: 'PINs are inherently weak: only 10 options per digit. Use them only where lockouts limit guessing.' }
}
export function generate(s: GeneratorSettings = DEFAULT_SETTINGS): Generated {
  return s.mode === 'passphrase' ? genPassphrase(s) : s.mode === 'memorable' ? genMemorable(s) : s.mode === 'pin' ? genPin(s) : genRandom(s)
}
export type Candidate = Generated & { analysis: AnalysisResult }
export function generateMany(n: number, s: GeneratorSettings = DEFAULT_SETTINGS): Candidate[] {
  return Array.from({ length: n }, () => { const g = generate(s); return { ...g, analysis: analyzePassword(g.value) } }).sort((a, b) => b.analysis.score - a.analysis.score)
}
export function generateUntil(minLevelIndex = 25, s: GeneratorSettings = DEFAULT_SETTINGS, maxIterations = 200) {
  let best!: Candidate, i = 0
  for (; i < maxIterations; i++) {
    const g = generate(s), analysis = analyzePassword(g.value), c = { ...g, analysis }
    if (!best || analysis.score > best.analysis.score) best = c
    if (analysis.levelIndex >= minLevelIndex) return { candidate: c, iterations: i + 1, reached: true }
  }
  return { candidate: best, iterations: i, reached: false }
}
