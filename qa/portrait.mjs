// The layered portrait: cuts the person out of source-assets/rahul.png with a matte, and
// rebuilds the office behind them, so the page can move the two at different depths.
//   node qa/portrait.mjs <matte.png>
// The matte (white = person) was made locally with MODNet (Apache-2.0); the photo was not uploaded.
// Writes public/rahul-cut-{560,900}.webp (transparent) and public/rahul-back-900.webp.
import sharp from 'sharp'

const SRC = 'source-assets/rahul.png'
const matte = process.argv[2] ?? 'source-assets/rahul-matte.png'
const { width: W, height: H } = await sharp(SRC).metadata()
const N = W * H
const rgb = new Float32Array(await sharp(SRC).removeAlpha().raw().toBuffer())
const m = await sharp(matte).resize(W, H, { fit: 'fill' }).extractChannel(0).raw().toBuffer()
const clamp01 = (x) => Math.max(0, Math.min(1, x))
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** push–pull: spread the colours of the pixels with weight > 0 over the rest */
function fill(color, weight) {
  const levels = [{ w: W, h: H, c: Float32Array.from(color, (v, i) => v * weight[(i / 3) | 0]), a: Float32Array.from(weight) }]
  while (levels[levels.length - 1].w > 2 && levels[levels.length - 1].h > 2) {
    const p = levels[levels.length - 1]
    const w = (p.w + 1) >> 1
    const h = (p.h + 1) >> 1
    const c = new Float32Array(w * h * 3)
    const a = new Float32Array(w * h)
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const s = y * p.w + x
        const d = (y >> 1) * w + (x >> 1)
        a[d] += p.a[s]
        for (let k = 0; k < 3; k++) c[d * 3 + k] += p.c[s * 3 + k]
      }
    for (let i = 0; i < w * h; i++) {
      const s = Math.min(1, a[i])
      if (a[i] > 0) for (let k = 0; k < 3; k++) c[i * 3 + k] *= s / a[i]
      a[i] = s
    }
    levels.push({ w, h, c, a })
  }
  for (let l = levels.length - 2; l >= 0; l--) {
    const f = levels[l]
    const q = levels[l + 1]
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++) {
        const i = y * f.w + x
        const r = 1 - f.a[i]
        if (r <= 0) continue
        const gx = Math.min(q.w - 1, Math.max(0, x / 2 - 0.25))
        const gy = Math.min(q.h - 1, Math.max(0, y / 2 - 0.25))
        const x0 = Math.floor(gx), y0 = Math.floor(gy)
        const x1 = Math.min(q.w - 1, x0 + 1), y1 = Math.min(q.h - 1, y0 + 1)
        const fx = gx - x0, fy = gy - y0
        let wa = 0
        const acc = [0, 0, 0]
        for (const [xx, yy, ww] of [[x0, y0, (1 - fx) * (1 - fy)], [x1, y0, fx * (1 - fy)], [x0, y1, (1 - fx) * fy], [x1, y1, fx * fy]]) {
          const j = yy * q.w + xx
          wa += q.a[j] * ww
          for (let k = 0; k < 3; k++) acc[k] += q.c[j * 3 + k] * ww
        }
        if (wa > 0) {
          for (let k = 0; k < 3; k++) f.c[i * 3 + k] += r * (acc[k] / wa)
          f.a[i] = 1
        }
      }
  }
  return levels[0].c
}

// ── the person: tighten the matte, then replace the office light that bled into the edge pixels
const core = new Float32Array(N)
for (let i = 0; i < N; i++) core[i] = m[i] > 250 ? 1 : 0
const inside = fill(rgb, core)
const cut = Buffer.alloc(N * 4)
for (let i = 0; i < N; i++) {
  const a = m[i] / 255
  const keep = smooth(0.86, 1, a)
  for (let k = 0; k < 3; k++) cut[i * 4 + k] = Math.round(Math.max(0, Math.min(255, inside[i * 3 + k] * (1 - keep) + rgb[i * 3 + k] * keep)))
  cut[i * 4 + 3] = Math.round(255 * smooth(0.3, 0.97, a))
}
const person = () => sharp(cut, { raw: { width: W, height: H, channels: 4 } })
for (const w of [900, 560]) await person().resize(w).webp({ quality: 88, alphaQuality: 95 }).toFile(`public/rahul-cut-${w}.webp`)

// ── the office: forget everything near the person, spread what is left, soften
const grown = await sharp(await sharp(m, { raw: { width: W, height: H, channels: 1 } }).blur(14).png().toBuffer()).extractChannel(0).raw().toBuffer()
const free = new Float32Array(N)
for (let i = 0; i < N; i++) free[i] = grown[i] < 6 ? 1 : 0
const room = fill(rgb, free)
const back = Buffer.alloc(N * 3)
for (let i = 0; i < N * 3; i++) back[i] = Math.round(Math.max(0, Math.min(255, room[i])))
await sharp(back, { raw: { width: W, height: H, channels: 3 } }).blur(9).resize(900).webp({ quality: 80 }).toFile('public/rahul-back-900.webp')
console.log(`portrait layers written from ${W}×${H}`)
