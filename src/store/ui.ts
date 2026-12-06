import { create } from 'zustand'
import { persist } from 'zustand/middleware'
type Theme='dark'|'light'|'system'
interface UI{theme:Theme;setTheme:(t:Theme)=>void}
// Only non-sensitive settings are persisted. Never store passwords.
export const useUI=create<UI>()(persist((set)=>({theme:'system',setTheme:(theme)=>set({theme})}),{name:'passguard-settings'}))
export const resolveTheme=(t:Theme)=>t==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t
