import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ReactNode } from 'react'
import { useMotionPreference } from '../../hooks/useMotionPreference'
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { reduced } = useMotionPreference(), x = useMotionValue(0), y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-.5, .5], [8, -8])), ry = useSpring(useTransform(x, [-.5, .5], [-8, 8]))
  return <motion.div className={className} style={reduced ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 800 }}
    onMouseMove={reduced ? undefined : e => { const b = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - b.left) / b.width - .5); y.set((e.clientY - b.top) / b.height - .5) }}
    onMouseLeave={() => { x.set(0); y.set(0) }}>{children}</motion.div>
}
