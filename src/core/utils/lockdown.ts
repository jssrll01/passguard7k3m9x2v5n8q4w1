export function installGuards() {
  const stop = (e: Event) => e.preventDefault()
  document.addEventListener('contextmenu', stop)
  document.addEventListener('keydown', e => {
    const c = e.ctrlKey || e.metaKey
    if (e.key === 'F12' || (c && (e.shiftKey || e.altKey) && ['KeyI', 'KeyJ', 'KeyC'].includes(e.code)) || (c && e.code === 'KeyU')) e.preventDefault()
  }, true)
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, stop))
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault() }, { passive: false })
  document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault() }, { passive: false })
  document.addEventListener('selectstart', e => { const t = e.target as HTMLElement | null; if (!t?.closest?.('input,textarea,[data-selectable]')) e.preventDefault() })
}
