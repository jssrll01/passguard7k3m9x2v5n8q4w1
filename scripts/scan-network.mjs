// Fails if src/ (excluding tests) uses any network or persistence API other than the allowed ones.
import fs from 'node:fs'; import path from 'node:path'
const BAN = /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*[(.]|new\s+(WebSocket|EventSource|XMLHttpRequest)|\b(sessionStorage|indexedDB)\b|document\.cookie|console\.(log|debug|info)/
const bad = []
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== 'tests') walk(p) } else if (/\.(ts|tsx)$/.test(f.name)) { const m = fs.readFileSync(p, 'utf8').match(BAN); if (m) bad.push(`${p}: ${m[0]}`) } } }
walk('src'); if (bad.length) { console.error('Forbidden APIs:\n' + bad.join('\n')); process.exit(1) } console.log('scan-network: clean')
