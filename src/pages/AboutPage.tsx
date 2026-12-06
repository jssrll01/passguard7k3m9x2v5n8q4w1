import { motion } from 'framer-motion'
import { Cloud, Cpu, Keyboard, MonitorCheck } from 'lucide-react'
import { PageShell } from '../components/layout/PageShell'
import { Button } from '../components/ui/Button'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
const Node = ({ icon: I, t }: { icon: typeof Cpu; t: string }) => <div className="glass p-4 text-center w-32"><I className="mx-auto text-cyan" aria-hidden /><div className="text-xs mt-2">{t}</div></div>
const Arrow = () => <div aria-hidden className="relative w-12 h-0.5 bg-line hidden sm:block"><motion.span className="absolute -top-1 w-2 h-2 rounded-full bg-cyan" animate={{ x: [0, 40] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }} /></div>
export function About() {
  const inst = useInstallPrompt()
  return <PageShell title="About" lead="PassGuard helps you pick passwords that hold up. Here is exactly what it does with them.">
    <div className="glass p-6"><h2 className="text-xl font-semibold">Privacy promise</h2><ul className="mt-3 text-sm space-y-1 list-disc pl-5"><li>Your password is analyzed in your browser and never sent over the network.</li><li>It is never saved: not in storage, cookies, URLs or logs.</li><li>Only harmless settings, like your theme and generator options, are remembered.</li><li>No analytics, trackers, third-party scripts or remote fonts.</li></ul></div>
    <div className="glass p-6"><h2 className="text-xl font-semibold mb-4">How it works locally</h2>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4"><Node icon={Keyboard} t="Your keyboard" /><Arrow /><Node icon={MonitorCheck} t="Browser memory" /><Arrow /><Node icon={Cpu} t="Result on screen" />
        <div className="relative opacity-60 text-center sm:ml-6"><Cloud size={32} className="mx-auto" aria-hidden /><span aria-hidden className="absolute left-1/2 top-1/2 w-10 h-0.5 bg-bad -rotate-45 -translate-x-1/2" /><div className="text-xs mt-1">No server involved</div></div></div></div>
    <div className="glass p-6"><h2 className="text-xl font-semibold">Limitations</h2><p className="text-sm text-muted mt-2">Strength scores are estimates, not guarantees. They assume common attack methods and the lists bundled in this app, which are smaller than those real attackers use. A high score can’t protect a password that was already leaked or reused. Use unique passwords and two-factor authentication.</p></div>
    <div className="glass p-6"><h2 className="text-xl font-semibold">Built with</h2><p className="text-sm text-muted mt-2">React, TypeScript, Vite, Tailwind CSS, Framer Motion, Zustand, React Router and a service worker for offline use.</p></div>
    <div className="glass p-6 space-y-3"><h2 className="text-xl font-semibold">Install the app</h2>
      <ul className="text-sm list-disc pl-5 space-y-1"><li>Chrome, Edge or Android: use the Install button or the browser menu.</li><li>iPhone or iPad (Safari): tap Share, then Add to Home Screen.</li></ul>
      {inst.canInstall && <Button onClick={inst.install}>Install PassGuard</Button>}{inst.installed && <p className="text-sm text-ok">PassGuard is installed.</p>}</div></PageShell>
}
