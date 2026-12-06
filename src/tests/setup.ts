Object.defineProperty(window, 'matchMedia', { writable: true, value: (q: string) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) })
class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
;(globalThis as any).IntersectionObserver = IO
window.scrollTo = () => {}
