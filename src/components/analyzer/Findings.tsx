import { AnimatePresence, motion } from 'framer-motion'
import { AlertOctagon, AlertTriangle, Check, ChevronDown, Info, Square, CheckSquare } from 'lucide-react'
import { useState } from 'react'
import type { AnalysisResult, Severity } from '../../core/analysis'
import { Skeleton } from '../ui/Controls'
import { mask } from './Highlighter'
const SEV: Record<Severity, { icon: typeof Info; color: string }> = { critical: { icon: AlertOctagon, color: 'rgb(var(--bad))' }, high: { icon: AlertTriangle, color: 'rgb(var(--orange))' }, medium: { icon: AlertTriangle, color: 'rgb(var(--warn))' }, low: { icon: Info, color: 'rgb(var(--muted))' } }
const H = ({ children }: { children: string }) => <h2 className="text-lg font-semibold mb-3">{children}</h2>
export function Findings({ result, reveal, pending }: { result: AnalysisResult; reveal: boolean; pending: boolean }) {
  const [open, setOpen] = useState<number | null>(0), [done, setDone] = useState<Record<number, boolean>>({})
  if (pending) return <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
  return <div className="grid lg:grid-cols-2 gap-6">
    <div className="glass p-5"><H>Weaknesses</H>
      {!result.weaknesses.length && <p className="text-sm text-muted">No weaknesses found.</p>}
      <ul className="space-y-2">{result.weaknesses.map((w, i) => { const { icon: Icon, color } = SEV[w.severity], o = open === i
        return <li key={i} className="rounded-xl border border-line">
          <button aria-expanded={o} onClick={() => setOpen(o ? null : i)} className="w-full min-h-[44px] flex items-center gap-3 px-3 text-left">
            <Icon size={18} style={{ color }} aria-hidden /><span className="flex-1 text-sm font-medium">{w.title}</span>
            <span className="text-xs capitalize" style={{ color }}>{w.severity}</span><motion.span animate={{ rotate: o ? 180 : 0 }}><ChevronDown size={16} /></motion.span></button>
          <AnimatePresence initial={false}>{o && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-3 pb-3 text-sm space-y-2"><p>{mask(w.explanation, w.matchedText, reveal)}</p><p className="text-cyan"><b>How to fix:</b> {w.fixTip}</p></div></motion.div>}</AnimatePresence></li> })}</ul></div>
    <div className="space-y-6">
      <div className="glass p-5"><H>Strengths</H>{!result.strengths.length && <p className="text-sm text-muted">None yet.</p>}
        <ul className="space-y-2">{result.strengths.map(s => <li key={s} className="flex gap-2 text-sm"><Check size={18} className="text-ok shrink-0" aria-hidden />{s}</li>)}</ul></div>
      <div className="glass p-5"><H>Suggestions</H>
        <ul className="space-y-1">{result.suggestions.map((s, i) => <li key={s}><button role="checkbox" aria-checked={!!done[i]} onClick={() => setDone(d => ({ ...d, [i]: !d[i] }))} className="flex gap-2 text-sm text-left min-h-[44px] items-center w-full">
          {done[i] ? <CheckSquare size={18} className="text-ok shrink-0" /> : <Square size={18} className="shrink-0" />}<span className={done[i] ? 'line-through text-muted' : ''}>{s}</span></button></li>)}</ul></div></div></div>
}
export function Composition({ result }: { result: AnalysisResult }) {
  const b = result.breakdown, chips: [string, boolean][] = [['Lowercase', b.hasLower], ['Uppercase', b.hasUpper], ['Digits', b.hasDigit], ['Symbols', b.hasSymbol], ['Unicode', b.hasUnicode]]
  return <div className="glass p-5"><H>Composition</H>
    <div className="flex flex-wrap gap-2">{chips.map(([n, on]) => <motion.span key={n} animate={{ scale: on ? [1, 1.12, 1] : 1 }} className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs ${on ? 'border-ok text-ok bg-ok/10' : 'border-line text-muted'}`}>{on ? <Check size={12} aria-label="present" /> : <span aria-label="missing">–</span>}{n}</motion.span>)}</div>
    <dl className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">{([['Length', b.length], ['Character pool', b.charsetSize], ['Unique characters', b.uniqueChars], ['Entropy (bits)', result.entropyBits.toFixed(1)]] as const).map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="font-mono text-lg">{v}</dd></div>)}</dl></div>
}
