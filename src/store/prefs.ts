import { create } from 'zustand'
import { persist } from 'zustand/middleware'
export type MotionPref = 'system' | 'reduce' | 'full'
interface P { motion: MotionPref; clipboardSeconds: number; clearOnHidden: boolean; onboarded: boolean; set: (p: Partial<Omit<P, 'set'>>) => void }
// Non-sensitive preferences only. Never store passwords.
export const usePrefs = create<P>()(persist((set) => ({ motion: 'system', clipboardSeconds: 30, clearOnHidden: true, onboarded: false, set: (p) => set(p) }),
  { name: 'passguard-prefs', partialize: (s) => ({ motion: s.motion, clipboardSeconds: s.clipboardSeconds, clearOnHidden: s.clearOnHidden, onboarded: s.onboarded }) }))
