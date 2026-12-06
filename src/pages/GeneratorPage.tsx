import { usePrefs } from '../store/prefs'
import { motion } from 'framer-motion'
import { Dices, Hash, KeyRound, Keyboard, Sparkles, Trash2, Type } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { StrengthMeter } from '../components/analyzer/StrengthMeter'
import { PageShell } from '../components/layout/PageShell'
import { Button } from '../components/ui/Button'
import { Badge, Slider, Switch, Tabs, Tooltip, inputCls } from '../components/ui/Controls'
import { CopyButton } from '../components/ui/CopyButton'
import { useToast } from '../components/ui/Toast'
import { generateMany, generateUntil, type Candidate, type Mode } from '../core/generator'
import { LEVELS } from '../core/levels/levels'
import { useGeneratorStore } from '../store/generator'
const charCls = (c: string) => /[a-z]/i.test(c) ? '' : /\d/.test(c) ? 'text-cyan font-bold' : 'text-violet underline decoration-dotted'
const TARGETS = [20, 23, 25, 27]
function Ring({ left }: { left: number }) {
  const r = 10, c = 2 * Math.PI * r
  return <span className="inline-flex items-center gap-2 text-xs text-muted" role="timer" aria-label={`Clipboard clears in ${left} seconds`}>
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden><circle cx="13" cy="13" r={r} fill="none" stroke="rgb(var(--line))" strokeWidth="3" /><circle cx="13" cy="13" r={r} fill="none" stroke="rgb(var(--cyan))" strokeWidth="3" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, left / 30))} transform="rotate(-90 13 13)" style={{ transition: 'stroke-dashoffset 1s linear' }} /></svg>
    Clipboard clears in {left}s</span>
}
export function Generator() {
  const { settings: s, update, reset } = useGeneratorStore(), push = useToast(st => st.push)
  const [cur, setCur] = useState<Candidate | null>(null), [err, setErr] = useState(''), [note, setNote] = useState(''), [spin, setSpin] = useState(0)
  const [target, setTarget] = useState(25), [autoClear, setAutoClear] = useState(usePrefs.getState().clipboardSeconds > 0), [left, setLeft] = useState(0)
  const [opts, setOpts] = useState<Candidate[]>([]), [hist, setHist] = useState<{ v: string; l: string }[]>([]) // memory only
  const timer = useRef<ReturnType<typeof setInterval>>()
  const run = useCallback((explicit: boolean) => {
    try { const r = generateUntil(s.mode === 'pin' ? 0 : target, s), c = r.candidate; setCur(c); setErr(''); setNote(r.reached || s.mode === 'pin' ? '' : 'This mode could not reach the target level. Showing the best attempt.')
      if (explicit) { setSpin(n => n + 1); setHist(h => [{ v: c.value, l: c.analysis.level.name }, ...h].slice(0, 20)) } }
    catch (e) { setErr((e as Error).message); setCur(null) }
  }, [s, target])
  useEffect(() => { const t = setTimeout(() => run(false), 250); return () => clearTimeout(t) }, [run])
  useEffect(() => () => clearInterval(timer.current), [])
  const startClear = () => {
    if (!autoClear) return; clearInterval(timer.current); setLeft(usePrefs.getState().clipboardSeconds || 30)
    timer.current = setInterval(() => setLeft(n => { if (n <= 1) { clearInterval(timer.current); navigator.clipboard.writeText('').then(() => push('Clipboard cleared')).catch(() => {}); return 0 } return n - 1 }), 1000)
  }
  const copyNow = useCallback(() => { if (!cur) return; navigator.clipboard.writeText(cur.value).then(() => { push('Copied to clipboard'); startClear() }).catch(() => push('Could not copy.')) }, [cur, autoClear]) // eslint-disable-line
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName) || e.ctrlKey || e.metaKey) return
      if (e.code === 'Space') { e.preventDefault(); run(true) } else if (e.key.toLowerCase() === 'c') copyNow() }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [run, copyNow])
  const sel = 'glass min-h-[44px] px-3 bg-surface w-full'
  const tog = (k: 'lower' | 'upper' | 'digits' | 'symbols' | 'excludeAmbiguous' | 'excludeSimilar' | 'noRepeat' | 'requireEach' | 'addNumber' | 'addSymbol', label: string) => <Switch key={k} label={label} checked={s[k]} onChange={v => update({ [k]: v })} />
  return <PageShell title="Password Generator" lead="Passwords are made on this device with the browser’s secure random generator.">
    <Tabs<Mode> label="Generator mode" value={s.mode} onChange={m => update({ mode: m })} tabs={[{ id: 'random', label: 'Random', icon: <KeyRound size={16} /> }, { id: 'passphrase', label: 'Passphrase', icon: <Type size={16} /> }, { id: 'memorable', label: 'Memorable', icon: <Sparkles size={16} /> }, { id: 'pin', label: 'PIN', icon: <Hash size={16} /> }]} />
    <div className="glass p-6 space-y-4">
      {err ? <p role="alert" className="text-bad">{err}</p> : <>
        <div className="flex items-start gap-2"><motion.p key={cur?.value} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex-1 font-mono text-2xl md:text-3xl break-all leading-snug" aria-label="Generated password" data-selectable>
          {cur ? [...cur.value].map((c, i) => <span key={i} className={charCls(c)}>{c}</span>) : '…'}</motion.p>
          {cur && <CopyButton value={cur.value} label="Copy password" onCopied={startClear} />}</div>
        <p className="text-xs text-muted">Letters plain, <span className="text-cyan font-bold">digits bold</span>, <span className="text-violet underline decoration-dotted">symbols underlined</span> · {cur?.entropyBits.toFixed(0)} bits of entropy</p>
        {cur?.warning && <p role="note" className="text-sm text-warn">{cur.warning}</p>}{note && <p role="status" className="text-sm text-warn">{note}</p>}
        <div className="hidden md:flex items-center gap-3 flex-wrap"><Button onClick={() => run(true)}><motion.span key={spin} animate={{ rotate: spin ? 360 : 0 }} transition={{ duration: .5 }} className="inline-flex"><Dices size={18} /></motion.span>Regenerate</Button>
          <Tooltip content="Space: new password. C: copy."><span className="inline-flex items-center gap-1 text-xs text-muted"><Keyboard size={16} />Shortcuts</span></Tooltip>{left > 0 && <Ring left={left} />}</div>
        {cur && <StrengthMeter result={cur.analysis} />}</>}
    </div>
    <div className="glass p-5 grid md:grid-cols-2 gap-x-8 gap-y-2">
      {s.mode === 'random' && <><Slider label="Length" min={8} max={128} value={s.length} onChange={v => update({ length: v })} />
        <div>{tog('lower', 'Lowercase (a-z)')}{tog('upper', 'Uppercase (A-Z)')}{tog('digits', 'Digits (0-9)')}{tog('symbols', 'Symbols')}</div>
        <div>{tog('excludeAmbiguous', 'Exclude ambiguous (O 0 I l 1 |)')}{tog('excludeSimilar', 'Exclude similar symbols')}{tog('noRepeat', 'No repeating characters')}{tog('requireEach', 'Include every selected type')}</div>
        <label className="text-sm">Custom symbols<input className={`${inputCls} mt-1 font-mono`} value={s.customSymbols} maxLength={40} spellCheck={false} placeholder="Default: !@#$%^&*…" onChange={e => update({ customSymbols: e.target.value })} /></label></>}
      {s.mode === 'passphrase' && <><Slider label="Words" min={3} max={10} value={s.words} onChange={v => update({ words: v })} />
        <label className="text-sm">Separator<select className={`${sel} mt-1`} value={s.separator} onChange={e => update({ separator: e.target.value })}>{[['-', 'Hyphen'], ['.', 'Dot'], ['_', 'Underscore'], [' ', 'Space'], ['', 'None']].map(([v, l]) => <option key={l} value={v}>{l}</option>)}</select></label>
        <label className="text-sm">Capitalization<select className={`${sel} mt-1`} value={s.capitalize} onChange={e => update({ capitalize: e.target.value as typeof s.capitalize })}>{['none', 'first', 'all', 'random'].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
        <div>{tog('addNumber', 'Add a number')}{tog('addSymbol', 'Add a symbol')}</div></>}
      {s.mode === 'memorable' && <Slider label="Syllables" min={3} max={12} value={s.syllables} onChange={v => update({ syllables: v })} />}
      {s.mode === 'pin' && <Slider label="Digits" min={4} max={12} value={s.pinLength} onChange={v => update({ pinLength: v })} />}
      {s.mode !== 'pin' && <label className="text-sm">Target level (at least)<select className={`${sel} mt-1`} value={target} onChange={e => setTarget(+e.target.value)}>{TARGETS.map(i => <option key={i} value={i}>{LEVELS[i].name}</option>)}</select></label>}
      <Switch label="Clear clipboard 30 seconds after copying" checked={autoClear} onChange={setAutoClear} />
      <div><Button variant="ghost" onClick={reset}>Reset settings</Button></div>
    </div>
    <div className="glass p-5"><div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="text-lg font-semibold">Generate 5 options</h2><Button variant="secondary" onClick={() => { try { setOpts(generateMany(5, s)) } catch (e) { setErr((e as Error).message) } }}>Show 5 options</Button></div>
      <ul className="mt-3 divide-y divide-line">{opts.map(o => <li key={o.value} className="flex items-center gap-2 py-2"><code className="flex-1 font-mono text-sm break-all">{o.value}</code>
        <Badge color={o.analysis.level.color}>{o.analysis.level.name} · {o.analysis.score}</Badge><CopyButton value={o.value} label="Copy option" onCopied={startClear} /></li>)}</ul></div>
    <div className="glass p-5"><div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="text-lg font-semibold">This session’s history</h2><Button variant="ghost" onClick={() => setHist([])} disabled={!hist.length}><Trash2 size={16} />Clear</Button></div>
      <p className="text-xs text-warn mt-1">Kept in memory only and gone when you close or reload this tab. Clear it before sharing your screen.</p>
      <ul className="mt-3 space-y-1">{hist.map((h, i) => <li key={i} className="flex justify-between gap-3 text-sm"><code className="font-mono break-all">{h.v}</code><span className="text-muted shrink-0">{h.l}</span></li>)}</ul></div>
    <div className="md:hidden fixed inset-x-0 z-30 px-4 py-2 flex gap-2 glass !rounded-none border-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))]">
      <Button className="flex-1" onClick={() => run(true)}><Dices size={18} />Regenerate</Button><Button className="flex-1" variant="secondary" onClick={copyNow}>Copy</Button>{left > 0 && <Ring left={left} />}</div>
    <div className="h-16 md:hidden" />
  </PageShell>
}
