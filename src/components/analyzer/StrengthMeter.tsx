import { AnimatePresence, motion } from 'framer-motion'
import { Shield, ShieldAlert, ShieldCheck, ShieldQuestion, ShieldX, Sparkles } from 'lucide-react'
import type { AnalysisResult } from '../../core/analysis'
import { LEVELS, type Tier } from '../../core/levels/levels'
import { useMotionPreference } from '../../hooks/useMotionPreference'
import { AnimatedNumber, Badge } from '../ui/Controls'
const ICON: Record<Tier, typeof Shield> = { none: Shield, breached: ShieldX, critical: ShieldAlert, weak: ShieldQuestion, fair: Shield, good: ShieldCheck, excellent: Sparkles }
function Burst({ colors }: { colors: string[] }) {
  return <div aria-hidden className="pointer-events-none absolute left-1/2 top-10">{Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = 70 + (i % 3) * 30
    return <motion.span key={i} className="absolute w-2 h-2 rounded-full" style={{ background: colors[i % colors.length] }} initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, scale: 0 }} transition={{ duration: .9, ease: 'easeOut' }} /> })}</div>
}
export function StrengthMeter({ result, compact = false }: { result: AnalysisResult; compact?: boolean }) {
  const { reduced } = useMotionPreference(), { level, levelIndex, score, isEmpty } = result
  const low = !isEmpty && levelIndex <= 3, high = levelIndex >= 28, Icon = ICON[level.tier]
  return <div className="relative" style={low ? { boxShadow: '0 0 40px hsl(0 85% 55% / .3)', borderRadius: 16 } : undefined}>
    <div className="sr-only" aria-live="polite">{isEmpty ? 'No password entered' : `Strength: ${level.name}, score ${score} out of 100`}</div>
    {high && !reduced && <Burst key={levelIndex} colors={[LEVELS[25].color, LEVELS[29].color, LEVELS[27].color]} />}
    <motion.div key={low ? `s${levelIndex}` : 'n'} animate={low && !reduced ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }} transition={{ duration: .4 }} className="flex items-end justify-between gap-3 flex-wrap">
      <div className="h-12 md:h-16 overflow-hidden"><AnimatePresence mode="wait"><motion.div key={level.name} initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: .22 }}
        className="text-3xl md:text-5xl font-semibold leading-[1.2]" style={{ color: `color-mix(in srgb, ${level.color} 65%, rgb(var(--fg)))` }}>{level.name}</motion.div></AnimatePresence></div>
      {!isEmpty && <div className="flex items-center gap-3"><Badge color={level.color} icon={<Icon size={14} />}>{level.tier}</Badge>
        <span className="font-mono text-2xl"><AnimatedNumber value={score} /><span className="text-muted text-base">/100</span></span></div>}
    </motion.div>
    <div className="mt-4 flex gap-[2px] md:gap-1" role="img" aria-label={isEmpty ? 'Empty strength meter' : `Level ${levelIndex + 1} of 30`}>
      {LEVELS.map(l => { const on = !isEmpty && l.index <= levelIndex, cur = on && l.index === levelIndex
        return <motion.span key={l.index} className="flex-1 h-3 md:h-4 rounded-sm bg-line" initial={false} style={on ? { background: l.color, boxShadow: cur ? `0 0 12px ${l.color}` : undefined } : undefined}
          animate={{ opacity: on ? 1 : .35, scaleY: cur ? 1.5 : 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20, delay: on && !reduced ? l.index * .012 : 0 }} /> })}</div>
    {!compact && <p className="mt-4 text-sm text-muted">{level.meaning} <span className="text-fg">{!isEmpty && level.action}</span></p>}
  </div>
}
