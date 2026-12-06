import { AnimatePresence, motion } from 'framer-motion'
import { Cpu, Gauge, Globe, Server } from 'lucide-react'
import type { AnalysisResult } from '../../core/analysis'
import { Skeleton, Tooltip } from '../ui/Controls'
const ITEMS = [
  { k: 'onlineThrottled', label: 'Online, rate-limited', icon: Globe, tip: 'Guessing through a login page that slows or blocks repeated attempts (about 100 guesses per hour).' },
  { k: 'onlineUnthrottled', label: 'Online, no limit', icon: Gauge, tip: 'A login page with no protection, at about 10 guesses per second.' },
  { k: 'offlineSlowHash', label: 'Stolen, slow hash', icon: Server, tip: 'Attacker has a leaked database protected by a slow hash such as bcrypt (about 10,000 guesses per second).' },
  { k: 'offlineFastGpu', label: 'Stolen, fast hash + GPUs', icon: Cpu, tip: 'Leaked database with a weak, fast hash cracked on many GPUs (about 10 billion guesses per second).' },
] as const
export function CrackTimes({ result, pending }: { result: AnalysisResult; pending: boolean }) {
  return <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{ITEMS.map(({ k, label, icon: Icon, tip }) => <div key={k} className="glass p-4">
    <Tooltip content={tip}><span className="flex items-center gap-2 text-xs text-muted"><Icon size={16} />{label}</span></Tooltip>
    <div className="mt-2 h-14 overflow-hidden">{pending ? <Skeleton className="h-8 mt-2" /> : <AnimatePresence mode="wait"><motion.div key={result.crackTimes[k].humanReadable} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="font-mono text-lg leading-tight">{result.crackTimes[k].humanReadable}</motion.div></AnimatePresence>}</div></div>)}</div>
}
