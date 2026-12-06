import { useCallback, useState } from 'react'
import { generate, type Generated } from '../core/generator'
import { analyzePassword } from '../core/analysis'
import { useGeneratorStore } from '../store/generator'
export function useGenerator() {
  const { settings, update, reset } = useGeneratorStore()
  const [current, setCurrent] = useState<(Generated & { analysis: ReturnType<typeof analyzePassword> }) | null>(null) // memory only
  const [error, setError] = useState('')
  const regenerate = useCallback(() => {
    try { const g = generate(settings); setCurrent({ ...g, analysis: analyzePassword(g.value) }); setError('') } catch (e) { setError((e as Error).message) }
  }, [settings])
  return { settings, update, reset, current, regenerate, error }
}
