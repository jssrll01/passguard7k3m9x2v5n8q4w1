import { motion, HTMLMotionProps } from 'framer-motion'
export const Card=({className='',...p}:HTMLMotionProps<'div'>)=><motion.div className={`glass p-6 ${className}`} {...p}/>
