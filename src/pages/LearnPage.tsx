import { motion } from 'framer-motion'
import { useState } from 'react'
import { PageShell } from '../components/layout/PageShell'
import { Slider } from '../components/ui/Controls'
import { LEVELS, type Tier } from '../core/levels/levels'
import { formatDuration } from '../core/utils'
const TIERS: { t: Tier; title: string; blurb: string }[] = [
  { t: 'breached', title: 'Breached (1-4)', blurb: 'Guessed almost instantly, often because it appears in leaked lists.' }, { t: 'critical', title: 'Critical (5-10)', blurb: 'Short or predictable. Basic tools crack these quickly.' },
  { t: 'weak', title: 'Weak (11-15)', blurb: 'Resists casual guessing, not a determined attacker.' }, { t: 'fair', title: 'Fair (16-20)', blurb: 'Fine for low-risk accounts.' },
  { t: 'good', title: 'Good (21-25)', blurb: 'Hard to crack with today’s tools.' }, { t: 'excellent', title: 'Excellent (26-30)', blurb: 'Practically out of reach. Keep it unique.' }]
const CARDS = [['Length beats complexity', 'Each added character multiplies the work for an attacker. A long, random password usually beats a short one full of symbols.'], ['Passphrases', 'Several unrelated random words are easy to remember and long enough to be strong. Pick the words randomly, not from a favorite quote.'],
  ['Password managers', 'A manager creates and stores a unique password for every site, so you only need to remember one strong passphrase.'], ['2FA and passkeys', 'A second factor or a passkey protects you even if a password leaks. Passkeys can’t be reused or phished.'],
  ['Reuse is the real risk', 'When one site leaks passwords, attackers try them on other sites. Unique passwords limit the damage to one account.'], ['Common attacks', 'Dictionary attacks try likely words and patterns. Brute force tries every combination. Credential stuffing replays leaked passwords on other sites.']]
const SETS = [['Lowercase (26)', 26], ['Letters and digits (62)', 62], ['All keyboard characters (95)', 95]] as const
const MARKS = [[3.56, '1 hour'], [7.5, '1 year'], [9.5, '1 century'], [17.64, 'age of the universe']] as const
function CrackChart() {
  const [len, setLen] = useState(12), [set, setSet] = useState<number>(95), W = 320, H = 190, P = 30
  const y = (l: number, n: number) => H - P - ((Math.max(-2, Math.min(20, Math.log10(Math.pow(n, l) / 2 / 1e10))) + 2) / 22) * (H - 2 * P), x = (l: number) => P + ((l - 1) / 23) * (W - 2 * P)
  const d = 'M' + Array.from({ length: 24 }, (_, i) => `${x(i + 1)},${y(i + 1, set)}`).join(' L')
  return <div className="glass p-5 space-y-3"><h3 className="font-semibold">Crack time vs length</h3>
    <label className="text-sm block">Characters used<select className="glass min-h-[44px] px-3 bg-surface w-full mt-1" value={set} onChange={e => setSet(+e.target.value)}>{SETS.map(([l, n]) => <option key={n} value={n}>{l}</option>)}</select></label>
    <Slider label="Length" min={1} max={24} value={len} onChange={setLen} />
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`A ${len}-character password would take about ${formatDuration(Math.pow(set, len) / 2 / 1e10)} to crack`}>
      {MARKS.map(([v, l]) => { const yy = H - P - ((v + 2) / 22) * (H - 2 * P); return <g key={l}><line x1={P} x2={W - 8} y1={yy} y2={yy} stroke="rgb(var(--line))" strokeDasharray="3 3" /><text x={P + 2} y={yy - 3} fontSize="8" fill="rgb(var(--muted))">{l}</text></g> })}
      <motion.path initial={false} animate={{ d }} fill="none" stroke="rgb(var(--cyan))" strokeWidth="2.5" />
      <motion.circle initial={false} animate={{ cx: x(len), cy: y(len, set) }} r="5" fill="rgb(var(--violet))" />
      <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="9" fill="rgb(var(--muted))">length (characters)</text></svg>
    <p className="text-sm">At {len} characters: <b className="font-mono">{formatDuration(Math.pow(set, len) / 2 / 1e10)}</b></p>
    <p className="text-xs text-muted">Assumes 10 billion guesses per second against a fast hash and fully random characters. Real passwords with patterns fall sooner. Slow hashes and rate limits help a lot.</p></div>
}
export function Learn() {
  return <PageShell title="Learn" lead="How the 30-level scale works, and a few habits that matter most.">
    <h2 className="text-2xl font-semibold">The 30-level scale</h2>
    {TIERS.map(g => <motion.section key={g.t} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} className="glass p-5">
      <h3 className="font-semibold">{g.title}</h3><p className="text-sm text-muted mb-3">{g.blurb}</p>
      <ol className="space-y-1">{LEVELS.filter(l => l.tier === g.t).map(l => <li key={l.index} className="flex items-center gap-3 text-sm"><span className="w-2 h-6 rounded-sm" style={{ background: l.color }} aria-hidden /><span className="font-mono text-muted w-6">{l.index + 1}</span>{l.name}</li>)}</ol></motion.section>)}
    <p className="text-sm text-muted">Levels come from the estimated number of guesses, then caps apply (for example, a password on a common list is always level 1).</p>
    <div className="grid md:grid-cols-2 gap-4">{CARDS.map(([t, b], k) => <motion.article key={t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (k % 2) * .1 }} className="glass p-5"><h3 className="font-semibold">{t}</h3><p className="text-sm text-muted mt-1">{b}</p></motion.article>)}</div>
    <CrackChart /></PageShell>
}
