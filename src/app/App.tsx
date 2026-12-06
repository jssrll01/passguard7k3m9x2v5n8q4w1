import { lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { Button } from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import { usePrefs } from '../store/prefs'
import { resolveTheme, useUI } from '../store/ui'
import { useRegisterSW } from 'virtual:pwa-register/react'
const Home = lazy(() => import('../pages/Home').then(m => ({ default: m.Home })))
const Analyzer = lazy(() => import('../pages/AnalyzerPage').then(m => ({ default: m.Analyzer })))
const Generator = lazy(() => import('../pages/GeneratorPage').then(m => ({ default: m.Generator })))
const Learn = lazy(() => import('../pages/LearnPage').then(m => ({ default: m.Learn })))
const About = lazy(() => import('../pages/AboutPage').then(m => ({ default: m.About })))
const Settings = lazy(() => import('../pages/SettingsPage').then(m => ({ default: m.Settings })))
const NotFound = lazy(() => import('../pages/Pages').then(m => ({ default: m.NotFound })))
export default function App() {
  const theme = useUI(s => s.theme), motionPref = usePrefs(s => s.motion), push = useToast(s => s.push)
  useEffect(() => {
    const apply = () => { document.documentElement.dataset.theme = resolveTheme(theme) }
    apply(); if (theme !== 'system') return
    const mq = matchMedia('(prefers-color-scheme: light)'); mq.addEventListener?.('change', apply); return () => mq.removeEventListener?.('change', apply)
  }, [theme])
  useEffect(() => { document.documentElement.dataset.motion = motionPref }, [motionPref])
  const { needRefresh: [need], updateServiceWorker } = useRegisterSW({ onOfflineReady() { push('Ready to work offline.') } })
  return <>
    {need && <div role="alert" className="fixed z-50 top-20 inset-x-4 md:left-auto md:right-6 md:w-96 glass p-4 flex items-center justify-between gap-3"><span className="text-sm">Update available.</span><Button onClick={() => updateServiceWorker(true)}>Reload</Button></div>}
    <Routes><Route element={<Layout />}>
      <Route path="/" element={<Home />} /><Route path="/analyzer" element={<Analyzer />} /><Route path="/generator" element={<Generator />} />
      <Route path="/learn" element={<Learn />} /><Route path="/about" element={<About />} /><Route path="/settings" element={<Settings />} /><Route path="*" element={<NotFound />} /></Route></Routes></>
}
