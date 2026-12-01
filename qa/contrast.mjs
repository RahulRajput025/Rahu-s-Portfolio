// WCAG 2.x contrast check for the colour tokens in src/styles/globals.css, gradients included
// (every stop of a gradient must pass). Text pairs need 4.5:1, large text and UI parts 3:1.
// Reads the values straight from the stylesheet, so it cannot drift.
//
//   node qa/contrast.mjs
//
import { readFileSync } from 'node:fs'

const css = readFileSync('src/styles/globals.css', 'utf8')
const block = (re) => {
  const m = css.match(re)
  if (!m) throw new Error(`token block not found: ${re}`)
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((x) => [x[1], x[2].match(/#[0-9a-fA-F]{6}\b/g) ?? []]))
}
const THEMES = {
  dark: block(/:root,\s*\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/),
  light: block(/\n\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/),
}

const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.2126 * lin(((n >> 16) & 255) / 255) + 0.7152 * lin(((n >> 8) & 255) / 255) + 0.0722 * lin((n & 255) / 255)
}
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// [foreground, background, minimum, what it is used for]
const PAIRS = [
  ['ink', 'ground', 4.5, 'body text'],
  ['ink', 'raise', 4.5, 'text on cards'],
  ['ink-soft', 'ground', 4.5, 'secondary text'],
  ['ink-soft', 'raise', 4.5, 'secondary text on cards'],
  ['ink-soft', 'panel', 4.5, 'secondary text on panels'],
  ['ink-mute', 'ground', 4.5, 'labels'],
  ['ink-mute', 'raise', 4.5, 'labels on cards'],
  ['ink-mute', 'panel', 4.5, 'placeholders, labels on panels'],
  ['ink-mute', 'company-bg', 4.5, 'ownership line in a company panel'],
  ['ink-soft', 'company-bg', 4.5, 'text in a company panel'],
  ['accent', 'ground', 4.5, 'links and emphasis'],
  ['accent', 'raise', 4.5, 'emphasis on cards'],
  ['accent', 'panel', 4.5, 'emphasis on panels'],
  ['accent', 'company-bg', 4.5, 'role line in a company panel'],
  ['on-accent', 'fill', 4.5, 'primary button label, every stop'],
  ['on-accent', 'fill-hover', 4.5, 'primary button label on hover'],
  ['grad', 'ground', 3, 'gradient words (large text), every stop'],
  ['ink', 'dock-on', 4.5, 'selected tab'],
  ['live', 'raise', 3, 'live dot'],
  ['err', 'raise', 4.5, 'form errors'],
  ['accent-2', 'raise', 3, 'icons and diagrams'],
  ['field', 'panel', 3, 'input boundary'],
  ['field', 'raise', 3, 'input boundary against the card'],
]

let bad = 0
for (const [name, t] of Object.entries(THEMES)) {
  console.log(`\n${name}`)
  for (const [fg, bg, min, use] of PAIRS) {
    if (!t[fg]?.length || !t[bg]?.length) throw new Error(`missing token --${!t[fg]?.length ? fg : bg} in ${name}`)
    const r = Math.min(...t[fg].flatMap((f) => t[bg].map((b) => ratio(f, b))))
    const ok = r >= min
    if (!ok) bad++
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${r.toFixed(2).padStart(5)} (min ${min})  --${fg} on --${bg} · ${use}`)
  }
}
console.log(bad ? `\n${bad} pair(s) below the minimum` : '\nAll pairs pass')
process.exit(bad ? 1 : 0)
