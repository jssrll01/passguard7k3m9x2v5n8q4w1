import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { ReactNode, useEffect, useRef } from 'react'
/** Bottom-sheet dialog: Esc and backdrop close it, focus is trapped inside and restored on close. */
export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const btn = useRef<HTMLButtonElement>(null), box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null; btn.current?.focus()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return }
      if (e.key !== 'Tab') return
      const f = box.current?.querySelectorAll<HTMLElement>('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'); if (!f || !f.length) return
      const a = f[0], z = f[f.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); prev?.focus() }
  }, [open, onClose])
  return <AnimatePresence>{open && <div className="fixed inset-0 z-50">
    <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
    <motion.div ref={box} role="dialog" aria-modal="true" aria-label={title} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="absolute bottom-0 inset-x-0 mx-auto max-w-lg max-h-[80vh] flex flex-col glass !rounded-b-none pb-[env(safe-area-inset-bottom)] bg-surface">
      <div className="flex items-center justify-between p-4 border-b border-line"><h2 className="font-semibold">{title}</h2>
        <button ref={btn} aria-label="Close" onClick={onClose} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-xl hover:bg-line/40"><X size={20} aria-hidden /></button></div>
      <div className="overflow-y-auto p-4">{children}</div></motion.div></div>}</AnimatePresence>
}
