import { useEffect, useRef } from 'react'
import { usePrefs } from '../store/prefs'
/** Runs `clear` when the tab becomes hidden (if the setting is on). */
export function useClearOnHidden(clear: () => void) {
  const on = usePrefs(s => s.clearOnHidden), ref = useRef(clear); ref.current = clear
  useEffect(() => {
    if (!on) return
    const h = () => { if (document.hidden) ref.current() }
    document.addEventListener('visibilitychange', h); return () => document.removeEventListener('visibilitychange', h)
  }, [on])
}
