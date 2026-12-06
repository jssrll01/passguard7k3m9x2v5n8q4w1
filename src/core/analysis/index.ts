import { COMMON_MAP, WORD_MAP } from '../data'
import { EMPTY_LEVEL, LEVELS, levelIndexFromScore, type LevelInfo } from '../levels/levels'
import { clamp, estimateCharset, formatDuration, normalizeLeet, shannonEntropy } from '../utils'
import { charCard, findMatches, type Match, type PatternType } from './matchers'
export type Severity = 'low' | 'medium' | 'high' | 'critical'
export interface Weakness { id: string; severity: Severity; title: string; explanation: string; matchedText?: string; fixTip: string }
export interface CrackTime { seconds: number; humanReadable: string }
export interface AnalysisResult {
  score: number; levelIndex: number; level: LevelInfo; entropyBits: number; guessesLog10: number
  crackTimes: { onlineThrottled: CrackTime; onlineUnthrottled: CrackTime; offlineSlowHash: CrackTime; offlineFastGpu: CrackTime }
  breakdown: { length: number; hasLower: boolean; hasUpper: boolean; hasDigit: boolean; hasSymbol: boolean; hasUnicode: boolean; charsetSize: number; uniqueChars: number }
  weaknesses: Weakness[]; strengths: string[]; suggestions: string[]
  patternsFound: { type: PatternType; token: string; start: number; end: number }[]
  isCommon: boolean; isEmpty: boolean
}
export interface AnalyzeOptions { context?: string[] }
const RATES = { onlineThrottled: 100 / 3600, onlineUnthrottled: 10, offlineSlowHash: 1e4, offlineFastGpu: 1e10 }
const ct = (gl: number, rate: number): CrackTime => { const s = Math.pow(10, Math.min(gl, 300)) / 2 / rate; return { seconds: s, humanReadable: formatDuration(s) } }
const log10Fact = (n: number) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log10(i); return s }
const contextTokens = (ctx: string[] = []) => [...new Set(ctx.flatMap(c => c.toLowerCase().split(/[^a-z0-9]+/)).filter(t => t.length >= 3))]

function optimalPath(pw: string, matches: Match[]) {
  const n = pw.length, best = [0], from: { prev: number; m?: Match }[] = [{ prev: 0 }]
  const byEnd: Match[][] = Array.from({ length: n + 1 }, () => [])
  matches.forEach(m => byEnd[m.end].push(m))
  for (let k = 1; k <= n; k++) {
    best[k] = best[k - 1] + Math.log10(charCard(pw[k - 1])); from[k] = { prev: k - 1 }
    for (const m of byEnd[k]) { const c = best[m.start] + m.guessesLog10; if (c < best[k] - 1e-9) { best[k] = c; from[k] = { prev: m.start, m } } }
  }
  const path: Match[] = []; let groups = 0, k = n, inBrute = false
  while (k > 0) { const f = from[k]; if (f.m) { path.unshift(f.m); inBrute = false } else if (!inBrute) { groups++; inBrute = true }; k = f.prev }
  return { total: best[n] + log10Fact(path.length + groups), path }
}
const describe = (m: Match, whole: boolean): Weakness => {
  const t = m.token
  switch (m.type) {
    case 'common': return { id: 'common', severity: whole ? 'critical' : 'high', title: whole ? 'Common password' : 'Contains a common password', explanation: `“${t}” appears in lists of leaked or popular passwords${m.note === 'leet' ? ', and swapping letters for symbols (like @ for a) does not fool attackers' : ''}.`, matchedText: t, fixTip: 'Avoid popular passwords, even with small changes.' }
    case 'dictionary': return { id: 'dictionary', severity: whole ? 'high' : 'medium', title: 'Contains a dictionary word or name', explanation: `“${t}” is a real word or name that cracking tools try first.`, matchedText: t, fixTip: 'Use several unrelated words, or random characters.' }
    case 'context': return { id: 'context', severity: 'critical', title: 'Contains personal information', explanation: `“${t}” comes from your own details, so it is among the first things an attacker tries.`, matchedText: t, fixTip: 'Never base a password on your name, email or the site.' }
    case 'keyboard': return { id: 'keyboard', severity: whole ? 'high' : 'medium', title: 'Keyboard pattern', explanation: `“${t}” follows keys that sit next to each other.`, matchedText: t, fixTip: 'Avoid walking across the keyboard.' }
    case 'sequence': return { id: 'sequence', severity: 'medium', title: 'Sequence', explanation: `“${t}” counts up or down in order.`, matchedText: t, fixTip: 'Replace sequences with random characters.' }
    case 'repeat': return { id: 'repeat', severity: whole ? 'high' : 'medium', title: 'Repeated characters', explanation: `“${t}” repeats the same piece.`, matchedText: t, fixTip: 'Repeating adds length but almost no strength.' }
    case 'year': return { id: 'year', severity: 'low', title: 'Contains a year', explanation: `“${t}” is a year, which is easy to guess.`, matchedText: t, fixTip: 'Skip birth years and recent years.' }
    default: return { id: 'date', severity: 'medium', title: 'Contains a date', explanation: `“${t}” looks like a date, and there are only a few thousand to try.`, matchedText: t, fixTip: 'Avoid birthdays and anniversaries.' }
  }
}
const ORDER: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 }

export function analyzePassword(pw: string, opts: AnalyzeOptions = {}): AnalysisResult {
  const len = pw.length
  const bd = { length: len, hasLower: /[a-z]/.test(pw), hasUpper: /[A-Z]/.test(pw), hasDigit: /\d/.test(pw), hasSymbol: /[ -/:-@[-`{-~]/.test(pw), hasUnicode: /[^\x00-\x7f]/.test(pw), charsetSize: estimateCharset(pw), uniqueChars: new Set(pw).size }
  if (!len) return { score: 0, levelIndex: -1, level: EMPTY_LEVEL, entropyBits: 0, guessesLog10: 0, crackTimes: { onlineThrottled: ct(0, RATES.onlineThrottled), onlineUnthrottled: ct(0, RATES.onlineUnthrottled), offlineSlowHash: ct(0, RATES.offlineSlowHash), offlineFastGpu: ct(0, RATES.offlineFastGpu) }, breakdown: bd, weaknesses: [], strengths: [], suggestions: ['Type a password to analyze it.'], patternsFound: [], isCommon: false, isEmpty: true }

  const { total, path } = optimalPath(pw, findMatches(pw, contextTokens(opts.context)))
  const gl = Math.max(0, total)
  const score = clamp(Math.round((gl / 24) * 100), 0, 100)
  const isCommon = COMMON_MAP.has(pw.toLowerCase()) || COMMON_MAP.has(normalizeLeet(pw))
  const letters = pw.replace(/[^a-z]/gi, '').toLowerCase()
  const singleWordPlus = letters.length > 0 && letters.length < len && /^[a-z]+$/.test(letters) && (WORD_MAP.has(letters) || COMMON_MAP.has(letters)) && pw.replace(/[a-z]/gi, '').length > 0 && !/[a-z]/i.test(pw.replace(new RegExp(letters.split('').join('.?'), 'i'), ''))
  const wordTokens = path.filter(m => m.type === 'dictionary' && m.token.length >= 3).length

  let idx = levelIndexFromScore(score)
  const cap = (n: number) => { idx = Math.min(idx, n) }
  if (isCommon) cap(0)
  if (len <= 3) cap(2); else if (len <= 5) cap(5)
  if (len < 8) cap(9)
  if (/^\d+$/.test(pw)) cap(7)
  if (/^[a-z]+$/.test(pw) && len < 12) cap(12)
  if (singleWordPlus) cap(14)
  const classes = [bd.hasLower, bd.hasUpper, bd.hasDigit, bd.hasSymbol || bd.hasUnicode].filter(Boolean).length
  const passphrase = wordTokens >= 5 && len >= 25
  if (idx === 29 && !(len >= 16 && path.length === 0 && score >= 97 && (classes >= 3 || passphrase)) && !(passphrase && score >= 97)) idx = 28

  const weaknesses: Weakness[] = path.map(m => describe(m, m.end - m.start >= len * 0.8))
  if (len < 8) weaknesses.push({ id: 'short', severity: 'critical', title: 'Too short', explanation: `Only ${len} characters. Short passwords fall quickly to brute force.`, fixTip: 'Use at least 12 characters, ideally 16 or more.' })
  else if (len < 12) weaknesses.push({ id: 'short', severity: 'high', title: 'Short length', explanation: `${len} characters is within reach of fast cracking hardware.`, fixTip: 'Aim for 16 or more characters.' })
  if (/^\d+$/.test(pw)) weaknesses.push({ id: 'digits-only', severity: 'high', title: 'Only digits', explanation: 'Digits alone give just 10 options per character.', fixTip: 'Mix in letters and symbols, or use a passphrase.' })
  if (/^[a-z]+$/.test(pw)) weaknesses.push({ id: 'lower-only', severity: 'medium', title: 'Only lowercase letters', explanation: 'A single character type limits the search space.', fixTip: 'Add length, capitals, digits or symbols.' })
  if (len >= 6 && bd.uniqueChars / len < 0.5) weaknesses.push({ id: 'low-diversity', severity: 'high', title: 'Many repeated characters', explanation: 'A small set of characters is reused over and over.', fixTip: 'Use more distinct characters.' })
  if (singleWordPlus || path.some(m => (m.type === 'dictionary' || m.type === 'common') && m.end < len && /^[\d\W_]{1,4}$/.test(pw.slice(m.end))))
    weaknesses.push({ id: 'common-suffix', severity: 'medium', title: 'Predictable ending', explanation: 'Adding digits or a symbol to a word is the first trick attackers try.', fixTip: 'Put randomness in the middle, not just at the end.' })
  weaknesses.sort((a, b) => ORDER[a.severity] - ORDER[b.severity])

  const strengths: string[] = []
  if (len >= 16) strengths.push('Long enough to resist brute force')
  if (classes >= 3) strengths.push('Mixes several character types')
  if (!path.length) strengths.push('No common patterns found')
  if (gl >= 14) strengths.push('Very large number of guesses needed')
  const suggestions = [...new Set([...weaknesses.map(w => w.fixTip), ...(len < 16 ? ['Make it 16 characters or longer.'] : []), 'Use a unique password for every account.', 'Turn on two-factor authentication.'])]

  return {
    score, levelIndex: idx, level: LEVELS[idx], entropyBits: shannonEntropy(pw) * len, guessesLog10: gl,
    crackTimes: { onlineThrottled: ct(gl, RATES.onlineThrottled), onlineUnthrottled: ct(gl, RATES.onlineUnthrottled), offlineSlowHash: ct(gl, RATES.offlineSlowHash), offlineFastGpu: ct(gl, RATES.offlineFastGpu) },
    breakdown: bd, weaknesses, strengths, suggestions,
    patternsFound: path.map(m => ({ type: m.type, token: m.token, start: m.start, end: m.end })), isCommon, isEmpty: false,
  }
}
