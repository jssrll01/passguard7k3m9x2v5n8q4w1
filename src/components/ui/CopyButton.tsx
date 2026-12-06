import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { scheduleClipboardClear } from '../../core/utils/clipboard'
import { usePrefs } from '../../store/prefs'
import { useToast } from './Toast'
export function CopyButton({ value, label = 'Copy', onCopied }: { value: string; label?: string; onCopied?: () => void }) {
  const [ok, setOk] = useState(false), push = useToast(s => s.push)
  return <button aria-label={label} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl hover:bg-line/40 active:scale-95 transition"
    onClick={async () => {
      try {
        await navigator.clipboard.writeText(value); setOk(true); push('Copied to clipboard')
        if (onCopied) onCopied(); else scheduleClipboardClear(usePrefs.getState().clipboardSeconds)
        setTimeout(() => setOk(false), 1500)
      } catch { push('Clipboard is unavailable here. Select the text and copy it manually.') }
    }}>
    <AnimatePresence mode="wait" initial={false}><motion.span key={String(ok)} initial={{ scale: .5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .5, opacity: 0 }}>
      {ok ? <Check className="text-ok" size={18} aria-hidden /> : <Copy size={18} aria-hidden />}</motion.span></AnimatePresence></button>
}
