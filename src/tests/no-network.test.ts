// Scans application source (not tests) for network and persistence APIs.
const files = import.meta.glob(['../**/*.{ts,tsx}', '!../tests/**'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const entries = Object.entries(files)
describe('privacy audit', () => {
  it('scans the source tree', () => { expect(entries.length).toBeGreaterThan(20) })
  it('has no network APIs', () => { for (const [f, s] of entries) expect(s, f).not.toMatch(/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*[(.]|new\s+(WebSocket|EventSource|XMLHttpRequest)/) })
  it('has no session/IndexedDB/cookie storage and no logging', () => { for (const [f, s] of entries) expect(s, f).not.toMatch(/\b(sessionStorage|indexedDB)\b|document\.cookie|console\.(log|debug|info)/) })
  it('touches localStorage directly only in the reset action', () => { for (const [f, s] of entries) if (/\blocalStorage\b/.test(s)) expect(f).toMatch(/SettingsPage/) })
})
