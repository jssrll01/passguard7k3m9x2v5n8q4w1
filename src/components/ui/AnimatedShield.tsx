import { motion } from 'framer-motion'
import { useId } from 'react'
export function AnimatedShield({ size = 96 }: { size?: number }) {
  const id = useId().replace(/:/g, ''), stroke = `url(#${id})`
  const t = (d: number): any => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.2, delay: d, ease: 'easeInOut' } })
  return <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#22D3EE" /><stop offset="1" stopColor="#8B5CF6" /></linearGradient></defs>
    <motion.path d="M32 4 56 13v17c0 16-10 26-24 30C18 56 8 46 8 30V13z" stroke={stroke} strokeWidth="3" strokeLinejoin="round" {...t(0)} />
    <motion.circle cx="32" cy="27" r="6" stroke={stroke} strokeWidth="3" {...t(.7)} />
    <motion.path d="M32 33v12m0-6h5" stroke={stroke} strokeWidth="3" strokeLinecap="round" {...t(1)} />
  </svg>
}
