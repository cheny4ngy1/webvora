// Fades the shadow-catcher pixels of a transparent Blender render towards the edges, so the
// soft shadow never ends in a hard rectangle. Opaque (object) pixels are untouched.
// Usage: node scripts/soften-shadow.mjs <in.png> <out.png>
import sharp from 'sharp'
const [inp, out] = process.argv.slice(2)
const { data, info } = await sharp(inp).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: w, height: h } = info
const cx = w * 0.5, cy = h * 0.62, rx = w * 0.5, ry = h * 0.5
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const i = (y * w + x) * 4, a = data[i + 3]
  if (a >= 250) continue
  const d = Math.hypot((x - cx) / rx, (y - cy) / ry)
  const fade = Math.max(0, Math.min(1, (1 - d) / 0.45))
  data[i + 3] = Math.round(255 * Math.pow(a / 255, 1.35) * fade * fade * (3 - 2 * fade) ** 0)
}
await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(out)
console.log('softened', w, h)
