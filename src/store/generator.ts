import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_SETTINGS, type GeneratorSettings } from '../core/generator'
// Persists settings only. Generated passwords are never stored.
export const useGeneratorStore = create<{ settings: GeneratorSettings; update: (p: Partial<GeneratorSettings>) => void; reset: () => void }>()(
  persist((set) => ({ settings: DEFAULT_SETTINGS, update: (p) => set((s) => ({ settings: { ...s.settings, ...p } })), reset: () => set({ settings: DEFAULT_SETTINGS }) }), { name: 'passguard-generator' }))
