// Builds PNG icons from public/favicon.svg (run: node scripts/icons.mjs).
import sharp from 'sharp'
const svg = 'public/favicon.svg'
await sharp(svg, { density: 600 }).resize(180, 180).png().toFile('public/apple-touch-icon.png')
await sharp(svg, { density: 900 }).resize(512, 512).png().toFile('public/icon-512.png')
console.log('icons written')
