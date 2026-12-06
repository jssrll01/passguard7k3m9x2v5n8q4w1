import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { ButtonHTMLAttributes, useState } from 'react'
type V='primary'|'secondary'|'ghost'|'danger'
const styles:Record<V,string>={primary:'bg-gradient-to-r from-cyan to-violet text-[#070B14] font-semibold hover:shadow-[0_0_24px_rgb(var(--cyan)/.45)]',secondary:'glass hover:border-cyan/60',ghost:'hover:bg-line/40',danger:'bg-bad text-white hover:shadow-[0_0_24px_#F43F5E88]'}
export function Button({variant='primary',loading,children,className='',onClick,...p}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:V;loading?:boolean}){
  const [r,setR]=useState<{x:number;y:number;k:number}|null>(null)
  return <motion.button whileHover={{y:-2}} whileTap={{scale:.96}} disabled={loading||p.disabled} aria-busy={loading}
    onClick={(e)=>{const b=e.currentTarget.getBoundingClientRect();setR({x:e.clientX-b.left,y:e.clientY-b.top,k:Date.now()});onClick?.(e)}}
    className={`relative overflow-hidden min-h-[44px] px-5 rounded-xl inline-flex items-center justify-center gap-2 transition-shadow disabled:opacity-60 ${styles[variant]} ${className}`} {...(p as any)}>
    {r&&<motion.span key={r.k} initial={{scale:0,opacity:.4}} animate={{scale:12,opacity:0}} transition={{duration:.6}} style={{left:r.x,top:r.y}} className="absolute w-8 h-8 -ml-4 -mt-4 rounded-full bg-white pointer-events-none"/>}
    {loading&&<Loader2 className="animate-spin" size={18}/>}{children}
  </motion.button>
}
