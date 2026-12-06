import { installGuards } from './core/utils/lockdown'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router-dom'
import App from './app/App'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { usePrefs } from './store/prefs'
import './styles/index.css'
function Root() {
  const m = usePrefs(s => s.motion)
  return <MotionConfig reducedMotion={m === 'reduce' ? 'always' : m === 'full' ? 'never' : 'user'}>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}><App /></BrowserRouter></MotionConfig>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><ErrorBoundary><Root /></ErrorBoundary></React.StrictMode>)
installGuards()
