import { generate, generateMany, generateUntil, randInt, DEFAULT_SETTINGS as D } from '../core/generator'
import { WORD_LIST } from '../core/data'
describe('generator', () => {
  it('length and classes', () => {
    for (let i = 0; i < 50; i++) { const g = generate({ ...D, length: 12 }).value; expect(g).toHaveLength(12); expect(/[a-z]/.test(g) && /[A-Z]/.test(g) && /\d/.test(g) && /[^a-zA-Z0-9]/.test(g)).toBe(true) }
    expect(generate({ ...D, length: 500 }).value).toHaveLength(128); expect(generate({ ...D, length: 1 }).value).toHaveLength(8)
  })
  it('respects toggles, ambiguity, no-repeat', () => {
    expect(/^[0-9]+$/.test(generate({ ...D, lower: false, upper: false, symbols: false }).value)).toBe(true)
    for (let i = 0; i < 50; i++) expect(/[O0Il1|]/.test(generate({ ...D, excludeAmbiguous: true, length: 40 }).value)).toBe(false)
    const v = generate({ ...D, noRepeat: true, length: 30 }).value; expect(new Set(v).size).toBe(v.length)
    expect(generate({ ...D, lower: false, upper: false, digits: false, symbols: true, customSymbols: '#' }).value).toBe('#'.repeat(20))
  })
  it('randInt has no visible modulo bias (chi-square, df=6)', () => {
    const n = 100000, k = 7, c = new Array(k).fill(0); for (let i = 0; i < n; i++) c[randInt(k)]++
    const e = n / k, chi = c.reduce((s, x) => s + (x - e) ** 2 / e, 0); expect(chi).toBeLessThan(22.46)
  })
  it('passphrase entropy math', () => {
    const g = generate({ ...D, mode: 'passphrase', words: 5, capitalize: 'none' }); expect(g.entropyBits).toBeCloseTo(5 * Math.log2(WORD_LIST.length), 6); expect(g.value.split('-')).toHaveLength(5)
    expect(generate({ ...D, mode: 'passphrase', words: 4, capitalize: 'random', addNumber: true }).entropyBits).toBeCloseTo(4 * Math.log2(WORD_LIST.length) + 4 + Math.log2(100), 6)
  })
  it('memorable and pin', () => {
    expect(generate({ ...D, mode: 'memorable', syllables: 6 }).entropyBits).toBeCloseTo(6 * Math.log2(17 * 5), 6)
    const p = generate({ ...D, mode: 'pin', pinLength: 6 }); expect(/^\d{6}$/.test(p.value)).toBe(true); expect(p.warning).toBeTruthy()
  })
  it('generateMany sorts by score; generateUntil reaches target', () => {
    const m = generateMany(10); expect(m).toHaveLength(10); for (let i = 1; i < m.length; i++) expect(m[i - 1].analysis.score).toBeGreaterThanOrEqual(m[i].analysis.score)
    const u = generateUntil(25); expect(u.reached).toBe(true); expect(u.candidate.analysis.levelIndex).toBeGreaterThanOrEqual(25)
    expect(generateUntil(29, { ...D, mode: 'pin' }, 5).reached).toBe(false)
  })
  it('throws with no classes', () => { expect(() => generate({ ...D, lower: false, upper: false, digits: false, symbols: false })).toThrow() })
})
