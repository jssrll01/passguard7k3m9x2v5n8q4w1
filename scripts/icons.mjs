import sharp from 'sharp'; import fs from 'node:fs'
const svg = fs.readFileSync('public/icon.svg')
const out = (n,s)=>sharp(svg,{density:384}).resize(s,s).png().toFile(`public/${n}`)
await Promise.all([out('icon-192.png',192),out('icon-512.png',512),out('apple-touch-icon.png',180),out('favicon-32.png',32)])
// maskable: icon inside 80% safe zone on full-bleed navy
const inner = await sharp(svg,{density:384}).resize(410,410).png().toBuffer()
await sharp({create:{width:512,height:512,channels:4,background:'#070B14'}}).composite([{input:inner,gravity:'center'}]).png().toFile('public/icon-maskable-512.png')
console.log('icons done')
