# Security and threat model

## What PassGuard does
- Analyzes and generates passwords entirely in the browser. No server, analytics, or third-party scripts.
- Never persists a password: not in localStorage, sessionStorage, IndexedDB, cookies, URLs, or the service worker cache. Only theme, generator options, preferences and a tour flag are saved.
- Generator uses `crypto.getRandomValues` with rejection sampling (no modulo bias).
- The Analyzer clears when you leave the page or hide the tab (setting, default on). Copied passwords are cleared from the clipboard after a delay (setting, default 30 s, best effort).
- `src/tests/no-network.test.ts` and `scripts/scan-network.mjs` fail the build if source code uses fetch, XHR, WebSocket, sendBeacon, sessionStorage, IndexedDB, cookies, or console logging.
- CSP, `Referrer-Policy: no-referrer` and a minimal `Permissions-Policy` are provided for deployment (`public/_headers`, `vercel.json`, `netlify.toml`).

## What PassGuard does NOT protect against
- Keyloggers, screen recorders, or a compromised device or OS.
- Malicious or over-privileged browser extensions that can read page content.
- Shoulder surfing, or clipboard managers that keep history.
- Passwords that were already leaked or are reused elsewhere.
- JavaScript strings cannot be wiped from memory; the garbage collector decides when typed text disappears.
- A tampered deployment: serve over HTTPS from a host you trust.

## Estimates are heuristic
Scores and crack times are estimates built on bundled sample word lists (smaller than real attacker lists) and assumed guess rates. Treat them as guidance, not guarantees.

## Reporting
Open a private security advisory on the repository, or email the maintainer listed in the repo profile.
