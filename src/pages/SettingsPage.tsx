import { useState } from 'react'
import { PageShell } from '../components/layout/PageShell'
import { Button } from '../components/ui/Button'
import { Slider, Switch } from '../components/ui/Controls'
import { useGeneratorStore } from '../store/generator'
import { usePrefs, type MotionPref } from '../store/prefs'
import { useUI } from '../store/ui'
const sel = 'glass min-h-[44px] px-3 bg-surface w-full mt-1'
export function Settings() {
  const { theme, setTheme } = useUI(), p = usePrefs(), { settings: g, update } = useGeneratorStore(), [confirm, setConfirm] = useState(false)
  const reset = () => { try { localStorage.clear() } catch { /* storage blocked */ } location.assign(import.meta.env.BASE_URL) }
  return <PageShell title="Settings" lead="Saved on this device only. Passwords are never saved.">
    <div className="glass p-5 grid md:grid-cols-2 gap-5">
      <label className="text-sm">Theme<select className={sel} value={theme} onChange={e => setTheme(e.target.value as typeof theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
      <label className="text-sm">Motion<select className={sel} value={p.motion} onChange={e => p.set({ motion: e.target.value as MotionPref })}><option value="system">Follow my device</option><option value="reduce">Reduce motion</option><option value="full">Always animate</option></select></label>
      <label className="text-sm">Clear clipboard after copying<select className={sel} value={p.clipboardSeconds} onChange={e => p.set({ clipboardSeconds: +e.target.value })}><option value={0}>Never</option><option value={15}>15 seconds</option><option value={30}>30 seconds</option><option value={60}>60 seconds</option></select></label>
      <Switch label="Clear the Analyzer when this tab is hidden" checked={p.clearOnHidden} onChange={v => p.set({ clearOnHidden: v })} /></div>
    <div className="glass p-5 grid md:grid-cols-2 gap-5"><h2 className="md:col-span-2 text-lg font-semibold">Generator defaults</h2>
      <label className="text-sm">Mode<select className={sel} value={g.mode} onChange={e => update({ mode: e.target.value as typeof g.mode })}><option value="random">Random</option><option value="passphrase">Passphrase</option><option value="memorable">Memorable</option><option value="pin">PIN</option></select></label>
      <Slider label="Random length" min={8} max={128} value={g.length} onChange={v => update({ length: v })} />
      <Slider label="Passphrase words" min={3} max={10} value={g.words} onChange={v => update({ words: v })} /></div>
    <div className="glass p-5 space-y-3"><h2 className="text-lg font-semibold">Reset everything</h2><p className="text-sm text-muted">Clears your theme, generator and tour settings on this device.</p>
      {!confirm ? <Button variant="danger" onClick={() => setConfirm(true)}>Reset everything</Button> : <div className="flex gap-2"><Button variant="danger" onClick={reset}>Yes, reset</Button><Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button></div>}</div>
  </PageShell>
}
