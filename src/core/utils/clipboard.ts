let t: ReturnType<typeof setTimeout> | undefined
/** Overwrites the clipboard with an empty string after `seconds` (0 = never). Best effort: browsers may refuse when the tab is unfocused. */
export function scheduleClipboardClear(seconds: number, done?: () => void) {
  clearTimeout(t)
  if (seconds <= 0) return
  t = setTimeout(() => { navigator.clipboard?.writeText('').then(done).catch(() => {}) }, seconds * 1000)
}
