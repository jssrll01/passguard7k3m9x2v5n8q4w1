import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { usePrefs } from '../../store/prefs'
import { Button } from './Button'
const STEPS = [
  { t: 'Type to test', d: 'Open the Analyzer and type a password. It is checked on this device only.' },
  { t: 'See the weak spots', d: 'Underlined parts show what attackers would try first, with tips to fix them.' },
  { t: 'Generate a better one', d: 'The Generator makes strong passwords you can copy. The clipboard clears itself.' }]
export function Onboarding() {
  const done = usePrefs(s => s.onboarded), set = usePrefs(s => s.set), [i, setI] = useState(0)
  useEffect(() => { if (done) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') set({ onboarded: true }) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [done, set])
  const s = STEPS[i], last = i === STEPS.length - 1
  return <AnimatePresence>{!done && <motion.div role="dialog" aria-modal="false" aria-label="Welcome tour" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}
    className="fixed z-50 inset-x-4 bottom-24 md:bottom-6 md:left-auto md:right-6 md:w-80 glass p-4 space-y-3">
    <div className="flex gap-1" aria-hidden>{STEPS.map((_, k) => <motion.span key={k} className="h-1 flex-1 rounded-full bg-line" animate={{ backgroundColor: k <= i ? 'rgb(34 211 238)' : 'rgb(128 140 165 / .35)' }} />)}</div>
    <p className="text-xs text-muted">Step {i + 1} of {STEPS.length}</p><h2 className="font-semibold">{s.t}</h2><p className="text-sm text-muted">{s.d}</p>
    <div className="flex justify-between"><Button variant="ghost" onClick={() => set({ onboarded: true })}>Skip</Button><Button onClick={() => last ? set({ onboarded: true }) : setI(i + 1)}>{last ? 'Done' : 'Next'}</Button></div></motion.div>}</AnimatePresence>
}
