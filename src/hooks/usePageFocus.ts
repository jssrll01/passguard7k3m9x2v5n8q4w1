import { useEffect, useRef } from 'react'
/** Scrolls to top and moves focus to the page h1 on navigation (screen reader friendly). */
export function usePageFocus() {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => { window.scrollTo(0, 0); ref.current?.focus({ preventScroll: true }) }, [])
  return ref
}
