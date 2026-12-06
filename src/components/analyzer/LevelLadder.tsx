import { useEffect, useRef } from 'react'
import { LEVELS } from '../../core/levels/levels'
import { Badge } from '../ui/Controls'
export function LevelLadder({ current }: { current: number }) {
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => { const t = setTimeout(() => ref.current?.scrollIntoView({ block: 'center' }), 350); return () => clearTimeout(t) }, [])
  return <ol className="space-y-2">{[...LEVELS].reverse().map(l => { const here = l.index === current
    return <li key={l.index} ref={here ? ref : undefined} aria-current={here ? 'true' : undefined} className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${here ? 'border-cyan bg-cyan/10' : 'border-line'}`}>
      <span className="w-3 h-8 rounded-sm shrink-0" style={{ background: l.color }} aria-hidden />
      <span className="flex-1 min-w-0"><span className="block text-sm font-medium">{l.index + 1}. {l.name}</span>{here && <span className="block text-xs text-muted">{l.meaning}</span>}</span>
      {here ? <Badge color={l.color}>You are here</Badge> : <span className="text-xs text-muted capitalize">{l.tier}</span>}</li> })}</ol>
}
