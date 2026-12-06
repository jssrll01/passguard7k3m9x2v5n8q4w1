import { create } from 'zustand'
import type { AnalysisResult } from '../core/analysis'
// In-memory only. The password is never put in the store; the result is cleared on unmount.
interface S { result: AnalysisResult | null; context: { name: string; email: string; site: string }; setResult: (r: AnalysisResult | null) => void; setContext: (c: Partial<S['context']>) => void }
export const useAnalyzerStore = create<S>((set) => ({ result: null, context: { name: '', email: '', site: '' }, setResult: (result) => set({ result }), setContext: (c) => set((s) => ({ context: { ...s.context, ...c } })) }))
