import { AnimatePresence, animate, motion } from 'framer-motion'
import { ReactNode, useEffect, useId, useRef, useState } from 'react'
import { useMotionPreference } from '../../hooks/useMotionPreference'
export const inputCls = 'glass min-h-[44px] w-full px-4 bg-transparent outline-none focus:border-cyan'
export const Skeleton = ({ className = '' }: { className?: string }) => <div aria-hidden className={`relative overflow-hidden rounded-xl bg-line/50 ${className}`}>
  <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-fg/10 to-transparent" animate={{ x: ['-100%', '100%'] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} /></div>
export const Badge = ({ children, color = 'currentColor', icon }: { children: ReactNode; color?: string; icon?: ReactNode }) =>
  <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold" style={{ color: `color-mix(in srgb, ${color} 65%, rgb(var(--fg)))`, borderColor: color, background: `color-mix(in srgb, ${color} 14%, transparent)` }}>{icon}{children}</span>
export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  const [o, setO] = useState(false), id = useId()
  return <span className="relative inline-block" onMouseEnter={() => setO(true)} onMouseLeave={() => setO(false)} onFocus={() => setO(true)} onBlur={() => setO(false)} onKeyDown={e => e.key === 'Escape' && setO(false)}>
    <span tabIndex={0} aria-describedby={o ? id : undefined} onClick={() => setO(v => !v)} className="cursor-help">{children}</span>
    <AnimatePresence>{o && <motion.span id={id} role="tooltip" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 glass !rounded-xl px-3 py-2 text-xs text-fg pointer-events-none">{content}</motion.span>}</AnimatePresence></span>
}
export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string; icon?: ReactNode }[]; value: T; onChange: (v: T) => void; label: string }) {
  const uid = useId()
  return <div role="tablist" aria-label={label} className="glass p-1 flex gap-1 overflow-x-auto"
    onKeyDown={e => { const i = tabs.findIndex(t => t.id === value); if (e.key === 'ArrowRight') onChange(tabs[(i + 1) % tabs.length].id); if (e.key === 'ArrowLeft') onChange(tabs[(i + tabs.length - 1) % tabs.length].id) }}>
    {tabs.map(t => { const a = t.id === value; return <button key={t.id} role="tab" aria-selected={a} tabIndex={a ? 0 : -1} onClick={() => onChange(t.id)} className="relative flex-1 min-h-[44px] px-4 rounded-xl text-sm font-medium whitespace-nowrap">
      {a && <motion.span layoutId={uid} className="absolute inset-0 rounded-xl bg-cyan/15 border border-cyan/40" />}
      <span className="relative inline-flex items-center gap-2">{t.icon}{t.label}</span></button> })}</div>
}
export const Switch = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) =>
  <div className="flex items-center justify-between gap-4 min-h-[44px]"><span className="text-sm">{label}</span>
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${checked ? 'bg-cyan' : 'bg-line'}`}>
      <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 30 }} className="absolute top-1 w-5 h-5 rounded-full bg-white" style={{ left: checked ? 'calc(100% - 1.5rem)' : '0.25rem' }} /></button></div>
export function Slider({ value, min, max, onChange, label, suffix = '' }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string; suffix?: string }) {
  const id = useId()
  return <div><div className="flex justify-between text-sm"><label htmlFor={id}>{label}</label><span className="font-mono text-cyan">{value}{suffix}</span></div>
    <input id={id} type="range" min={min} max={max} value={value} onChange={e => onChange(+e.target.value)} className="w-full h-11 accent-[rgb(var(--cyan))]" /></div>
}
export function AnimatedNumber({ value, decimals = 0, className }: { value: number; decimals?: number; className?: string }) {
  const { reduced } = useMotionPreference(), [v, setV] = useState(value), cur = useRef(value)
  useEffect(() => {
    if (reduced) { cur.current = value; setV(value); return }
    const c = animate(cur.current, value, { duration: .6, ease: 'easeOut', onUpdate: x => { cur.current = x; setV(x) } })
    return () => c.stop()
  }, [value, reduced])
  return <span className={className}>{v.toFixed(decimals)}</span>
}
