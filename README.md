# PassGuard

Local-first password strength analyzer and generator. React, TypeScript, Vite, installable PWA. Your password never leaves your device.

## Features
- 30-level strength scale with score, crack-time estimates (4 attack scenarios), highlighted weak parts, fixes and strengths
- Generator: random, passphrase, memorable, PIN; target level; 5 options; session history (memory only)
- Offline PWA, update prompt, install button, iOS instructions, offline badge
- Dark/light/system theme, reduced-motion override, settings page, first-run tour, accessible keyboard and screen reader flow

## The 30 levels
| Tier | Levels |
|---|---|
| Breached (1-4) | 1 Compromised, 2 Exposed, 3 Defenseless, 4 Negligible |
| Critical (5-10) | 5 Critically Weak, 6 Dangerously Weak, 7 Severely Weak, 8 Extremely Weak, 9 Very Weak, 10 Quite Weak |
| Weak (11-15) | 11 Weak, 12 Moderately Weak, 13 Fairly Weak, 14 Slightly Weak, 15 Marginally Weak |
| Fair (16-20) | 16 Borderline, 17 Adequate, 18 Moderate, 19 Fair, 20 Acceptable |
| Good (21-25) | 21 Slightly Strong, 22 Fairly Strong, 23 Moderately Strong, 24 Strong, 25 Quite Strong |
| Excellent (26-30) | 26 Very Strong, 27 Extremely Strong, 28 Highly Secure, 29 Fortified, 30 Unbreakable |

## How scoring works
1. Matchers find common passwords (with leetspeak), dictionary words and names, personal context, keyboard walks, sequences, repeats, years and dates.
2. A shortest-path search picks the cheapest way to "explain" the password; its cost is `log10(guesses)`.
3. `score = guesses_log10 / 24 * 100` (0-100); level = score mapped to 30 buckets, then hard caps apply (e.g. a common password is always level 1; under 8 characters tops out at level 10).
4. Crack times assume 100/hour, 10/s, 10^4/s and 10^10/s guess rates.

Limits: bundled word lists are samples, rates are assumptions, and a good score cannot save a leaked or reused password. See SECURITY.md.

## Privacy model
No runtime network calls, no analytics, no password persistence. Enforced by tests (`npm test`) and `npm run audit:net`.

## Stack and structure
React 18, TypeScript, Vite, Tailwind, Framer Motion, Zustand, React Router, vite-plugin-pwa, Vitest, Playwright.
```
src/app (routes) · src/pages · src/components/{analyzer,layout,ui} · src/core/{analysis,generator,levels,data,utils}
src/hooks · src/store · src/tests · e2e · scripts · public
```

## Commands
```
npm install
npm run icons        # build PNG icons from public/icon.svg
npm run dev
npm run typecheck && npm run lint && npm test
npm run audit:net    # forbidden-API scan
npm run build && npm run preview
npm run e2e          # needs: npx playwright install chromium
```

## Install as an app
Chrome/Edge/Android: Install button or browser menu. iPhone/iPad (Safari): Share, then Add to Home Screen.

## Deploy
- **Vercel:** import the repo; `vercel.json` provides SPA fallback and headers.
- **Netlify:** build `npm run build`, publish `dist`; `netlify.toml` and `public/_headers` are included.
- **GitHub Pages:** `VITE_BASE=/repo-name/ npm run build && cp dist/index.html dist/404.html`, then publish `dist`. Pages cannot set headers, so the build embeds the CSP as a meta tag.

## Roadmap
Passkey education, browser extension, i18n, offline HIBP-style hash-prefix import, full 10k common list and EFF 7,776 word list loaded as lazy chunks.

MIT licensed.
