import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
export function PasswordInput({value,onChange,label='Password'}:{value:string;onChange:(v:string)=>void;label?:string}){
  const [show,setShow]=useState(false)
  return <div className="glass flex items-center px-4 focus-within:border-cyan">
    <input aria-label={label} type={show?'text':'password'} value={value} onChange={e=>onChange(e.target.value)} autoComplete="off" spellCheck={false} autoCapitalize="off"
      className="flex-1 min-h-[52px] bg-transparent outline-none font-mono" placeholder="Type a password to test"/>
    <button aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(s=>!s)} className="min-h-[44px] min-w-[44px] grid place-items-center">
      <AnimatePresence mode="wait" initial={false}><motion.span key={String(show)} initial={{rotate:-90,opacity:0}} animate={{rotate:0,opacity:1}} exit={{rotate:90,opacity:0}}>{show?<EyeOff size={20}/>:<Eye size={20}/>}</motion.span></AnimatePresence>
    </button></div>
}
