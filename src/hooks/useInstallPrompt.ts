import { useEffect, useState } from 'react'
export function useInstallPrompt(){
  const [ev,setEv]=useState<any>(null)
  const [installed,setInstalled]=useState(matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true)
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)
  useEffect(()=>{
    const a=(e:Event)=>{e.preventDefault();setEv(e)}, b=()=>{setInstalled(true);setEv(null)}
    addEventListener('beforeinstallprompt',a);addEventListener('appinstalled',b)
    return()=>{removeEventListener('beforeinstallprompt',a);removeEventListener('appinstalled',b)}
  },[])
  return{canInstall:!!ev&&!installed,showIOSTip:isIOS&&!installed,installed,install:async()=>{await ev?.prompt();setEv(null)}}
}
