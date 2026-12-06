import { AnimatePresence, motion } from 'framer-motion'
import { WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
export function OfflineBadge() {
  const [on, setOn] = useState(navigator.onLine)
  useEffect(() => { const a = () => setOn(true), b = () => setOn(false); addEventListener('online', a); addEventListener('offline', b); return () => { removeEventListener('online', a); removeEventListener('offline', b) } }, [])
  return <AnimatePresence>{!on && <motion.div role="status" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
    className="fixed z-50 top-[calc(4rem+env(safe-area-inset-top)+8px)] left-1/2 -translate-x-1/2 glass !rounded-full px-4 py-1 text-xs flex items-center gap-2"><WifiOff size={14} aria-hidden />Offline. PassGuard still works.</motion.div>}</AnimatePresence>
}
