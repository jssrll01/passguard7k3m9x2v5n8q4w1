import { AnimatePresence, motion } from 'framer-motion'
import { create } from 'zustand'
interface T{id:number;msg:string}
export const useToast=create<{items:T[];push:(m:string)=>void}>((set)=>({items:[],push:(msg)=>{const id=Date.now();set(s=>({items:[...s.items,{id,msg}]}));setTimeout(()=>set(s=>({items:s.items.filter(i=>i.id!==id)})),4000)}}))
export function Toaster(){
  const items=useToast(s=>s.items)
  return <div role="status" aria-live="polite" className="fixed z-50 left-0 right-0 bottom-24 md:bottom-6 flex flex-col items-center gap-2 pointer-events-none">
    <AnimatePresence>{items.map(t=><motion.div key={t.id} initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} exit={{opacity:0}} className="glass px-4 py-3 pointer-events-auto">{t.msg}</motion.div>)}</AnimatePresence></div>
}
