import type { AnalysisResult } from '../../core/analysis'
import { highlightSegments } from '../../core/utils'
import { Tooltip } from '../ui/Controls'
const SEV: Record<string, 'critical' | 'high' | 'medium' | 'low'> = { common: 'critical', context: 'critical', keyboard: 'high', dictionary: 'medium', repeat: 'medium', sequence: 'medium', date: 'medium', year: 'low' }
const STYLE = { critical: 'underline decoration-wavy decoration-bad', high: 'underline decoration-wavy decoration-warn', medium: 'underline decoration-dotted decoration-warn', low: 'underline decoration-dotted decoration-muted' }
export const mask = (text: string, token: string | undefined, reveal: boolean) => reveal || !token ? text : text.split(token).join('•••')
export function Highlighter({ password, result, reveal }: { password: string; result: AnalysisResult; reveal: boolean }) {
  const segs = highlightSegments(password, result.patternsFound)
  return <p className="font-mono text-xl md:text-2xl break-all leading-relaxed" aria-label={reveal ? password : 'Hidden password with highlighted weak parts'}>
    {segs.map((s, i) => { const text = reveal ? s.text : '•'.repeat(s.text.length)
      if (!s.type) return <span key={i}>{text}</span>
      const w = result.weaknesses.find(x => x.matchedText === s.text), sev = SEV[s.type]
      return <Tooltip key={i} content={<><b>{w?.title ?? s.type} ({sev})</b><br />{w ? mask(w.explanation, w.matchedText, reveal) : ''} {w?.fixTip}</>}><span className={`${STYLE[sev]} underline-offset-4`}>{text}</span></Tooltip> })}</p>
}
