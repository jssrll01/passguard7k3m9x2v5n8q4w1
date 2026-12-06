import { useReducedMotion } from 'framer-motion'
import { usePrefs } from '../store/prefs'
export const useMotionPreference = () => { const sys = !!useReducedMotion(), m = usePrefs(s => s.motion); return { reduced: m === 'reduce' ? true : m === 'full' ? false : sys } }
