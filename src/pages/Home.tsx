import { motion, useInView } from 'framer-motion'
import { Lock, ScanSearch, ShieldAlert, KeyRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { StrengthMeter } from '../components/analyzer/StrengthMeter'
import { AnimatedNumber } from '../components/ui/Controls'
import { AnimatedShield } from '../components/ui/AnimatedShield'
import { Button } from '../components/ui/Button'
import { Tilt } from '../components/ui/Tilt'
import { analyzePassword } from '../core/analysis'
import { usePageFocus } from '../hooks/usePageFocus'
import { useMotionPreference } from '../hooks/useMotionPreference'
const SAMPLES = ['password123', 'Xq7#mP2$vL9@kR4!wZ8&']
function LiveDemo() {
  const { reduced } = useMotionPreference(), [i, setI] = useState(0), [n, setN] = useState(0)
  useEffect(() => {
    const full = SAMPLES[i].length
    if (reduced) { setN(full); const t = setTimeout(() => setI(x => (x + 1) % SAMPLES.length), 3000); return () => clearTimeout(t) }
    const t = setTimeout(() => n < full ? setN(n + 1) : (setN(0), setI(x => (x + 1) % SAMPLES.length)), n < full ? 80 : 2200)
    return () => clearTimeout(t)
  }, [i, n, reduced])
  const text = SAMPLES[i].slice(0, n), r = analyzePassword(text)
  return <div className="glass p-6 max-w-xl mx-auto text-left" aria-label="Live demo (decorative)"><p className="font-mono text-xl min-h-[2rem] break-all">{text}<span className="animate-pulse">|</span></p><div className="mt-4"><StrengthMeter result={r} compact /></div></div>
}
function Stat({ to, label, suffix = '' }: { to: number; label: string; suffix?: string }) {
  const ref = useRef(null), seen = useInView(ref, { once: true })
  return <div ref={ref} className="text-center"><div className="font-mono text-4xl text-cyan"><AnimatedNumber value={seen ? to : 0} />{suffix}</div><div className="text-sm text-muted">{label}</div></div>
}
const FEATS = [{ i: ScanSearch, t: 'Analyze', d: 'See a 30-level strength rating and how long guessing would take.' }, { i: ShieldAlert, t: 'Detect weaknesses', d: 'Find common words, keyboard runs, dates and repeats, then learn how to fix them.' }, { i: KeyRound, t: 'Generate strong passwords', d: 'Random passwords, passphrases, memorable ones and PINs.' }, { i: Lock, t: '100% local', d: 'Everything runs in your browser. Nothing is uploaded.' }]
export function Home() {
  const ref = usePageFocus(), words = 'Know how strong your password really is'.split(' ')
  return <div className="space-y-24">
    <section className="relative text-center pt-8 space-y-8">
      <div aria-hidden className="absolute -z-10 inset-0 overflow-hidden"><motion.div className="absolute w-80 h-80 rounded-full bg-cyan/20 blur-3xl left-1/4 top-0" animate={{ x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 14, repeat: Infinity }} /><motion.div className="absolute w-80 h-80 rounded-full bg-violet/20 blur-3xl right-1/4 top-10" animate={{ x: [0, -40, 0], y: [0, -20, 0] }} transition={{ duration: 16, repeat: Infinity }} /></div>
      <div className="flex justify-center"><AnimatedShield size={96} /></div>
      <h1 ref={ref} tabIndex={-1} className="text-4xl md:text-6xl font-semibold max-w-3xl mx-auto outline-none" aria-label={words.join(' ')}>{words.map((w, k) => <motion.span aria-hidden key={k} className="inline-block mr-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 + k * .08 }}>{w}</motion.span>)}</h1>
      <p className="text-muted max-w-xl mx-auto">Check a password’s strength, see how fast it could be cracked, and generate a better one. It all happens on your device.</p>
      <div className="flex justify-center gap-3 flex-wrap"><Link to="/analyzer"><Button>Analyze a password</Button></Link><Link to="/generator"><Button variant="secondary">Generate one</Button></Link></div>
      <LiveDemo /></section>
    <section aria-labelledby="f" className="space-y-6"><h2 id="f" className="sr-only">Features</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{FEATS.map((f, k) => <motion.div key={f.t} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * .1 }}>
        <Tilt className="glass p-5 h-full"><f.i className="text-cyan" size={26} aria-hidden /><h3 className="mt-3 font-semibold">{f.t}</h3><p className="text-sm text-muted mt-1">{f.d}</p></Tilt></motion.div>)}</div></section>
    <section className="space-y-6"><h2 className="text-2xl font-semibold text-center">How it works</h2>
      <ol className="grid md:grid-cols-3 gap-4">{['Type or paste a password.', 'See its level, crack times and the exact weak spots.', 'Fix it, or generate a stronger one and copy it.'].map((t, k) => <motion.li key={k} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * .1 }} className="glass p-5"><span className="font-mono text-cyan text-2xl">{k + 1}</span><p className="mt-2">{t}</p></motion.li>)}</ol>
      <div className="grid grid-cols-3 gap-4 pt-4"><Stat to={30} label="security levels" /><Stat to={0} label="bytes sent" /><Stat to={100} suffix="%" label="local" /></div></section>
    <section className="glass p-8 text-center space-y-3"><Lock className="mx-auto text-ok" aria-hidden /><h2 className="text-2xl font-semibold">Your password never leaves this device</h2>
      <p className="text-muted max-w-xl mx-auto">There is no server, no analytics and no storage of what you type. Once loaded, PassGuard works offline.</p><Link to="/about" className="text-cyan underline">How it works locally</Link></section>
    <section className="text-center space-y-4"><h2 className="text-3xl font-semibold">Check your password now</h2><Link to="/analyzer"><Button>Open the analyzer</Button></Link></section></div>
}
