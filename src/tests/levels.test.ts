import { LEVELS, LEVEL_NAMES, getLevel, getLevelColor } from '../core/levels/levels'
describe('levels', () => {
  it('has 30 unique entries in order', () => {
    expect(LEVELS).toHaveLength(30)
    expect(new Set(LEVELS.map(l => l.name)).size).toBe(30)
    expect(LEVEL_NAMES[0]).toBe('Compromised'); expect(LEVEL_NAMES[15]).toBe('Borderline'); expect(LEVEL_NAMES[29]).toBe('Unbreakable')
    LEVELS.forEach((l, i) => expect(l.index).toBe(i))
  })
  it('tiers match ranges', () => {
    expect(LEVELS[3].tier).toBe('breached'); expect(LEVELS[4].tier).toBe('critical'); expect(LEVELS[10].tier).toBe('weak')
    expect(LEVELS[15].tier).toBe('fair'); expect(LEVELS[20].tier).toBe('good'); expect(LEVELS[25].tier).toBe('excellent')
  })
  it('getLevel is monotonic in score', () => {
    let prev = -1; for (let s = 0; s <= 100; s++) { const i = getLevel(s).index; expect(i).toBeGreaterThanOrEqual(prev); prev = i }
    expect(getLevel(100).index).toBe(29); expect(getLevel(0).index).toBe(0)
  })
  it('colors are distinct', () => { expect(new Set(LEVELS.map(l => getLevelColor(l.index))).size).toBe(30) })
})
