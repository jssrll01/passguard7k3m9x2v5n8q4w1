import { analyzePassword as A } from '../core/analysis'
import { getLevel } from '../core/levels/levels'
const RANDOM20 = 'Xq7#mP2$vL9@kR4!wZ8&'
describe('analysis', () => {
  it('empty is neutral', () => { const r = A(''); expect(r.isEmpty).toBe(true); expect(r.levelIndex).toBe(-1); expect(r.level.name).toBe('No password yet') })
  it('known passwords', () => {
    expect(A('password').levelIndex).toBe(0); expect(A('123456').levelIndex).toBe(0); expect(A('qwerty').levelIndex).toBe(0)
    expect(A('Password1!').levelIndex).toBeLessThanOrEqual(9)
    expect(A('correct horse battery staple').levelIndex).toBeGreaterThanOrEqual(16)
    expect(A(RANDOM20).levelIndex).toBeGreaterThanOrEqual(25)
  })
  it('hard caps', () => {
    expect(A('ab').levelIndex).toBeLessThanOrEqual(2); expect(A('Xq7#').levelIndex).toBeLessThanOrEqual(5)
    expect(A('Xq7#mP2').levelIndex).toBeLessThanOrEqual(9); expect(A('83920174').levelIndex).toBeLessThanOrEqual(7)
    expect(A('vxkqjzmbwp').levelIndex).toBeLessThanOrEqual(12); expect(A('dragon2024').levelIndex).toBeLessThanOrEqual(14)
    expect(A('MONKEY1').levelIndex).toBeLessThanOrEqual(9)
  })
  it('leet is caught as common', () => { const r = A('p@ssw0rd'); expect(r.isCommon).toBe(true); expect(r.levelIndex).toBe(0) })
  it('detects patterns', () => {
    const types = (p: string) => A(p).patternsFound.map(x => x.type)
    expect(types('Zk$rfvtgbHj')).toContain('keyboard'); expect(types('Hj#abcdef!')).toContain('sequence')
    expect(types('Zk$aaaa!Rt')).toContain('repeat'); expect(types('Zk$1999!Rt')).toContain('year')
    expect(types('Zk$12/05/1990')).toContain('date'); expect(types('9876')).toContain('sequence')
    expect(types('1qaz2wsx').length).toBeGreaterThan(0)
  })
  it('penalizes user context', () => {
    const base = A('Zk$alexandra!Rt'), ctx = A('Zk$alexandra!Rt', { context: ['alexandra'] })
    expect(ctx.score).toBeLessThan(base.score); expect(ctx.weaknesses[0].id).toBe('context')
  })
  it('levels never exceed uncapped mapping and are deterministic', () => {
    for (const p of ['password', 'abc', 'Xq7#mP2', RANDOM20, 'correct horse battery staple']) {
      const r = A(p); expect(r.levelIndex).toBeLessThanOrEqual(getLevel(r.score).index); expect(A(p).score).toBe(r.score)
    }
  })
  it('stronger length scores higher', () => { expect(A(RANDOM20).score).toBeGreaterThan(A('Xq7#mP2$vL').score); expect(A('Xq7#mP2$vL').score).toBeGreaterThan(A('Xq7#m').score) })
  it('unbreakable needs patternless 16+ with variety', () => { expect(A(RANDOM20).levelIndex).toBe(29); expect(A('Xq7#mP2$vL9@kR4!wZ8&qqqqqqqq').levelIndex).toBeLessThanOrEqual(28) })
  it('crack times are ordered', () => { const c = A('Zk$tree!Rt').crackTimes; expect(c.onlineThrottled.seconds).toBeGreaterThan(c.offlineFastGpu.seconds) })
  it('performance: 64 chars under 10ms', () => {
    const p = 'Xq7#mP2$vL9@kR4!wZ8&'.repeat(3) + 'Hj#k'; A(p)
    const t = performance.now(); for (let i = 0; i < 20; i++) A(p); expect((performance.now() - t) / 20).toBeLessThan(10)
  })
})
