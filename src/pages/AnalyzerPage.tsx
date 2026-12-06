import { useClearOnHidden } from '../hooks/useClearOnHidden'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ClipboardPaste, ListOrdered, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CrackTimes } from '../components/analyzer/CrackTimes'
import { Composition, Findings } from '../components/analyzer/Findings'
import { Highlighter } from '../components/analyzer/Highlighter'
import { ImproveIt } from '../components/analyzer/ImproveIt'
import { LevelLadder } from '../components/analyzer/LevelLadder'
import { StrengthMeter } from '../components/analyzer/StrengthMeter'
import { PageShell } from '../components/layout/PageShell'
import { AnimatedShield } from '../components/ui/AnimatedShield'
import { Button } from '../components/ui/Button'
import { Drawer } from '../components/ui/Drawer'
import { Switch, inputCls } from '../components/ui/Controls'
import { PasswordInput } from '../components/ui/PasswordInput'
import { useToast } from '../components/ui/Toast'
import { useAnalyzer } from '../hooks/useAnalyzer'
import { useAnalyzerStore } from '../store/analyzer'
export function Analyzer() {
  const [pw, setPw] = useState(''), [reveal, setReveal] = useState(false), [ladder, setLadder] = useState(false), [ctxOpen, setCtxOpen] = useState(false) // password lives in component state only
  const ctx = useAnalyzerStore(s => s.context), setCtx = useAnalyzerStore(s => s.setContext), push = useToast(s => s.push)
  useClearOnHidden(() => setPw('')); const { result, pending } = useAnalyzer(pw, [ctx.name, ctx.email, ctx.site].filter(Boolean))
  const paste = () => navigator.clipboard.readText().then(setPw).catch(() => push('Paste was blocked. Press Ctrl+V or long-press in the field.'))
  return <PageShell title="Password Analyzer" lead="Type a password to see how strong it is. It is analyzed on this device and never sent anywhere.">
    <div className="glass p-5 space-y-4">
      <PasswordInput value={pw} onChange={setPw} />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={paste}><ClipboardPaste size={16} />Paste</Button>
        <Button variant="secondary" onClick={() => setPw('')} disabled={!pw}><X size={16} />Clear</Button>
        <Link to="/generator"><Button variant="ghost"><Sparkles size={16} />Generate a stronger one</Button></Link>
        <Button variant="ghost" onClick={() => setLadder(true)}><ListOrdered size={16} />Level ladder</Button></div>
      <div><button aria-expanded={ctxOpen} onClick={() => setCtxOpen(o => !o)} className="flex items-center gap-2 text-sm text-muted min-h-[44px]">Personal context (optional)<motion.span animate={{ rotate: ctxOpen ? 180 : 0 }}><ChevronDown size={16} /></motion.span></button>
        <AnimatePresence initial={false}>{ctxOpen && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="grid md:grid-cols-3 gap-3 pt-1">
          {(['name', 'email', 'site'] as const).map(k => <input key={k} aria-label={k} className={inputCls} placeholder={k === 'site' ? 'Site or service' : k[0].toUpperCase() + k.slice(1)} autoComplete="off" spellCheck={false} value={ctx[k]} onChange={e => setCtx({ [k]: e.target.value })} />)}
          <p className="md:col-span-3 text-xs text-muted">Used only here, in memory, to flag passwords that contain these details.</p></div></motion.div>}</AnimatePresence></div>
    </div>
    {result.isEmpty ? <div className="glass p-8 text-center"><div className="flex justify-center"><AnimatedShield size={112} /></div>
      <h2 className="mt-4 text-xl font-semibold">Start typing to see your password’s strength</h2>
      <ul className="mt-4 text-sm text-muted space-y-1"><li>Longer beats trickier: 16 or more characters is a good target.</li><li>Four random words make a strong, memorable passphrase.</li><li>Use a different password for every account.</li></ul></div>
    : <>
      <div className="glass p-6"><StrengthMeter result={result} /></div>
      <CrackTimes result={result} pending={pending} />
      <div className="glass p-5 space-y-3"><div className="flex items-center justify-between gap-3 flex-wrap"><h2 className="text-lg font-semibold">What attackers would notice</h2><div className="w-56"><Switch checked={reveal} onChange={setReveal} label="Show password" /></div></div>
        <Highlighter password={pw} result={result} reveal={reveal} /></div>
      <Findings result={result} reveal={reveal} pending={pending} />
      <Composition result={result} />
      <ImproveIt password={pw} current={result} /></>}
    <Drawer open={ladder} onClose={() => setLadder(false)} title="Level ladder"><LevelLadder current={result.levelIndex} /></Drawer>
  </PageShell>
}
