import { AnimatePresence, motion } from 'framer-motion'
import { Suspense } from 'react'
import { Home, ScanSearch, KeyRound, BookOpen, Info, Sun, Moon, Download, ShieldCheck, Settings as Cog } from 'lucide-react'
import { NavLink, useLocation, useOutlet } from 'react-router-dom'
import { useInstallPrompt } from '../../hooks/useInstallPrompt'
import { useUI, resolveTheme } from '../../store/ui'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Controls'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import { OfflineBadge } from '../ui/OfflineBadge'
import { Onboarding } from '../ui/Onboarding'
import { Toaster } from '../ui/Toast'
const links = [{ to: '/', l: 'Home', i: Home }, { to: '/analyzer', l: 'Analyzer', i: ScanSearch }, { to: '/generator', l: 'Generator', i: KeyRound }, { to: '/learn', l: 'Learn', i: BookOpen }, { to: '/about', l: 'About', i: Info }]
export function Layout() {
  const loc = useLocation(), outlet = useOutlet(), { theme, setTheme } = useUI(), inst = useInstallPrompt(), dark = resolveTheme(theme) === 'dark'
  return <div className="min-h-screen flex flex-col">
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] glass px-4 py-2">Skip to content</a>
    <header className="sticky top-0 z-40 glass !rounded-none border-x-0 border-t-0 pt-[env(safe-area-inset-top)]">
      <nav aria-label="Main" className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        <NavLink to="/" className="flex items-center gap-2 font-semibold"><img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="w-8 h-8" />PassGuard</NavLink>
        <ul className="hidden md:flex gap-6">{links.map(({ to, l }) => <li key={to} className="relative"><NavLink to={to} end className="py-5 block">{l}</NavLink>
          {loc.pathname === to && <motion.span layoutId="nav-underline" className="absolute left-0 right-0 bottom-0 h-0.5 bg-gradient-to-r from-cyan to-violet" />}</li>)}</ul>
        <div className="flex items-center gap-1">
          {inst.canInstall && <Button variant="secondary" onClick={inst.install} className="hidden sm:inline-flex"><Download size={16} aria-hidden />Install PassGuard</Button>}
          <NavLink to="/settings" aria-label="Settings" className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl hover:bg-line/40"><Cog size={20} aria-hidden /></NavLink>
          <button aria-label="Toggle theme" className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl hover:bg-line/40" onClick={() => setTheme(dark ? 'light' : 'dark')}>{dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}</button>
        </div></nav></header>
    <main id="main" className="flex-1 max-w-6xl w-full mx-auto px-4 py-10 pb-32 md:pb-10">
      <AnimatePresence mode="wait"><motion.div key={loc.pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .25 }}>
        <ErrorBoundary resetKey={loc.pathname}><Suspense fallback={<div className="space-y-4" role="status" aria-label="Loading"><Skeleton className="h-12 w-2/3" /><Skeleton className="h-48" /></div>}>{outlet}</Suspense></ErrorBoundary></motion.div></AnimatePresence></main>
    {inst.showIOSTip && <p className="text-center text-sm text-muted px-4">On iPhone: tap Share, then Add to Home Screen.</p>}
    <footer className="text-center text-sm text-muted py-6 pb-28 md:pb-6"><span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-ok" aria-hidden />100% local. Your password never leaves this device.</span></footer>
    <nav aria-label="Primary" className="md:hidden fixed bottom-0 inset-x-0 z-40 glass !rounded-none border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-5">{links.map(({ to, l, i: Icon }) => { const a = loc.pathname === to; return <li key={to}><NavLink to={to} end className="relative min-h-[56px] flex flex-col items-center justify-center text-xs gap-1">
        {a && <motion.span layoutId="tab-pill" className="absolute inset-x-2 inset-y-1 rounded-xl bg-cyan/15" />}<Icon size={20} className="relative" aria-hidden /><span className="relative">{l}</span></NavLink></li> })}</ul></nav>
    <Toaster /><Onboarding /><OfflineBadge /></div>
}
