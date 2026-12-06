import { analyzePassword, type AnalyzeOptions } from './index'
self.onmessage = (e: MessageEvent<{ id: number; password: string; opts?: AnalyzeOptions }>) => {
  const { id, password, opts } = e.data
  ;(self as unknown as Worker).postMessage({ id, result: analyzePassword(password, opts) })
}
