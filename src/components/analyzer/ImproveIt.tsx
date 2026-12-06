import { motion } from 'framer-motion'
import { ArrowRight, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { analyzePassword, type AnalysisResult } from '../../core/analysis'
import { DEFAULT_SETTINGS as D, generate } from '../../core/generator'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Controls'
import { CopyButton } from '../ui/CopyButton'
type V = { label: string; value: string; r: AnalysisResult }
const make = (label: string, value: string): V => ({ label, value, r: analyzePassword(value) })
export function ImproveIt({ password, current }: { password: string; current: AnalysisResult }) {
  const [vs, setVs] = useState<V[]>([])
  const run = () => {
    const word = (password.match(/[a-z]{3,}/gi) ?? []).sort((a, b) => b.length - a.length)[0]
    const out = [make('Strong random', generate({ ...D, length: 20 }).value), make('Passphrase', generate({ ...D, mode: 'passphrase', words: 5, addNumber: true }).value)]
    if (word) out.push(make('Your word, hardened', word[0].toUpperCase() + word.slice(1).toLowerCase() + '-' + generate({ ...D, length: 12, symbols: false }).value))
    setVs(out)
  }
  return <div className="glass p-5"><div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="text-lg font-semibold">Improve it</h2>
    <Button onClick={run}><Wand2 size={18} />Suggest stronger versions</Button></div>
  <p className="text-xs text-muted mt-2">Made on this device. Nothing is sent anywhere.</p>
  <div className="mt-4 grid md:grid-cols-3 gap-3">{vs.map((v, i) => <motion.div key={v.value} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .08 }} className="rounded-xl border border-line p-4">
    <div className="text-xs text-muted">{v.label}</div>
    <div className="flex items-center gap-1"><code className="font-mono text-sm break-all flex-1 my-2">{v.value}</code><CopyButton value={v.value} label={`Copy ${v.label}`} /></div>
    <div className="flex items-center gap-2 flex-wrap text-xs"><Badge color={current.level.color}>{current.level.name}</Badge><ArrowRight size={14} aria-label="becomes" /><Badge color={v.r.level.color}>{v.r.level.name}</Badge></div></motion.div>)}</div></div>
}
