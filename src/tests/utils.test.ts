import { formatDuration, normalizeLeet, shannonEntropy, estimateCharset, highlightSegments, secureWipe } from '../core/utils'
describe('utils', () => {
  it('normalizes leet', () => { expect(normalizeLeet('P@$$w0rd')).toBe('password'); expect(normalizeLeet('7r0ub13')).toBe('troubl3'.replace('3', 'e').replace('troubl', 'troubl')) })
  it('formats durations', () => {
    expect(formatDuration(0.2)).toBe('instantly'); expect(formatDuration(30)).toBe('30 seconds'); expect(formatDuration(120)).toBe('2 minutes')
    expect(formatDuration(7200)).toBe('2 hours'); expect(formatDuration(3 * 86400)).toBe('3 days'); expect(formatDuration(3 * 365.25 * 86400)).toBe('3 years')
    expect(formatDuration(300 * 365.25 * 86400)).toBe('3 centuries'); expect(formatDuration(1e30)).toBe("longer than the universe's age")
  })
  it('entropy and charset', () => { expect(shannonEntropy('aaaa')).toBe(0); expect(shannonEntropy('abcd')).toBe(2); expect(estimateCharset('abc')).toBe(26); expect(estimateCharset('aA1!')).toBe(95) })
  it('highlights', () => { expect(highlightSegments('abXYZcd', [{ type: 'x', start: 2, end: 5 }]).map(s => s.text)).toEqual(['ab', 'XYZ', 'cd']) })
  it('wipes', () => { const a = new Uint32Array([1, 2]); secureWipe(a); expect(a[0]).toBe(0) })
})
