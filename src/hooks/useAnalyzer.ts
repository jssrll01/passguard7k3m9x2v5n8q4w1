import { useEffect, useRef, useState } from 'react'
import { analyzePassword, type AnalysisResult } from '../core/analysis'
import { useAnalyzerStore } from '../store/analyzer'
/** Debounced (120ms) analysis in a Web Worker, with a synchronous fallback. */
export function useAnalyzer(password: string, context: string[] = []) {
  const [result, setResult] = useState<AnalysisResult>(() => analyzePassword(''))
  const [pending, setPending] = useState(false)
  const worker = useRef<Worker | null>(null), seq = useRef(0), save = useAnalyzerStore((s) => s.setResult)
  const handle = useRef<(r: AnalysisResult, id: number) => void>(() => {})
  handle.current = (r, id) => { if (id === seq.current) { setResult(r); save(r); setPending(false) } }
  const ctxKey = context.join('|')
  useEffect(() => () => { worker.current?.terminate(); worker.current = null; useAnalyzerStore.getState().setResult(null) }, [])
  useEffect(() => {
    setPending(true)
    const t = setTimeout(() => {
      const id = ++seq.current, opts = { context: ctxKey ? ctxKey.split('|') : [] }
      const sync = () => handle.current(analyzePassword(password, opts), id)
      if (typeof Worker === 'undefined') return sync()
      try {
        if (!worker.current) {
          worker.current = new Worker(new URL('../core/analysis/analysis.worker.ts', import.meta.url), { type: 'module' })
          worker.current.onmessage = (e: MessageEvent<{ id: number; result: AnalysisResult }>) => handle.current(e.data.result, e.data.id)
          worker.current.onerror = () => { worker.current?.terminate(); worker.current = null; sync() }
        }
        worker.current.postMessage({ id, password, opts })
      } catch { sync() }
    }, 120)
    return () => clearTimeout(t)
  }, [password, ctxKey])
  return { result, pending }
}
