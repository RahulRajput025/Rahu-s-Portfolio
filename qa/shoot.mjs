// QA harness: serves dist/ (or uses a URL you pass), drives the site in headless
// Chromium across the whole breakpoint range and both themes, scrolls through
// every section so reveals and scroll-linked work run, screenshots each section,
// and reports console errors, failed requests and horizontal overflow.
// Exit code 1 when anything is wrong.
//
//   pnpm build && node qa/shoot.mjs            # serves dist on :4173 itself
//   node qa/shoot.mjs http://127.0.0.1:5173    # or point it at a dev server
//
//   ONLY=desktop-dark,phone-light   limit to some viewport-theme combinations
//   SECTIONS=hero,services          limit to some sections
//   REDUCED=1                       emulate prefers-reduced-motion
//   FAST=1                          no screenshots: only errors and overflow, in seconds
//
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import os from 'node:os'

const PORT = 4173
let url = process.argv[2]
let server = null

if (!url) {
  const bin = join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js')
  server = spawn(process.execPath, [bin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    stdio: 'ignore',
    windowsHide: true,
  })
  url = `http://127.0.0.1:${PORT}/`
  const deadline = Date.now() + 20000
  let up = false
  while (Date.now() < deadline) {
    try {
      const r = await fetch(url)
      if (r.ok) { up = true; break }
    } catch {}
    await new Promise((r) => setTimeout(r, 250))
  }
  if (!up) { server.kill(); console.error('preview server did not start'); process.exit(2) }
}

const outDir = join(process.cwd(), 'qa', 'screenshots')
mkdirSync(outDir, { recursive: true })

const exe =
  process.env.CHROME_PATH ??
  join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1243', 'chrome-win64', 'chrome.exe')
if (!existsSync(exe)) { console.error('Chromium not found at', exe); server?.kill(); process.exit(2) }

const VIEWPORTS = [
  { name: 'huge', width: 2560, height: 1440 },
  { name: 'wide', width: 1920, height: 1080 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'short', width: 1366, height: 657 },
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'tabletland', width: 1024, height: 768, touch: true },
  { name: 'tablet', width: 834, height: 1112, touch: true },
  { name: 'phone', width: 390, height: 844, touch: true, mobile: true },
  { name: 'phonesmall', width: 360, height: 740, touch: true, mobile: true },
  { name: 'phonemin', width: 320, height: 640, touch: true, mobile: true },
]
const THEMES = ['dark', 'light']
const SECTIONS = ['hero', 'work', 'expertise', 'contact', 'site-footer']
const only = process.env.ONLY?.split(',').map((s) => s.trim()).filter(Boolean)
const sections = process.env.SECTIONS?.split(',').map((s) => s.trim()).filter(Boolean) ?? SECTIONS
const reduced = !!process.env.REDUCED
const fast = !!process.env.FAST

const browser = await chromium.launch({
  executablePath: exe,
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const report = []
let failures = 0

try {
  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      const tag = `${vp.name}-${theme}`
      if (only && !only.includes(tag)) continue
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        isMobile: !!vp.mobile,
        hasTouch: !!vp.touch,
        colorScheme: theme,
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      })
      const page = await context.newPage()
      const errors = []
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
      page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} ${r.failure()?.errorText ?? ''}`))
      page.on('response', (r) => { if (r.status() >= 400) errors.push(`http ${r.status()}: ${r.url()}`) })

      await page.addInitScript((t) => { try { localStorage.setItem('rr-theme', t) } catch {} }, theme)
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 })
      await page.waitForTimeout(fast ? 1200 : 2600) // hero entrance + lazy WebGL

      let y = 0
      for (const id of sections) {
        const box = await page.evaluate((sid) => {
          const el = document.getElementById(sid)
          if (!el) return null
          const r = el.getBoundingClientRect()
          return { top: r.top + window.scrollY, height: r.height }
        }, id)
        if (!box) { errors.push(`section #${id} not found`); continue }
        // walk down to the section so every reveal on the way fires
        while (y < box.top - vp.height * 0.7) {
          y += vp.height * 0.7
          await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
          await page.waitForTimeout(fast ? 60 : 140)
        }
        if (fast) continue
        const start = id === 'hero' ? 0 : Math.max(0, box.top - 84)
        const pages = Math.min(4, Math.max(1, Math.ceil((box.height + 84) / (vp.height * 0.92))))
        for (let k = 0; k < pages; k++) {
          y = start + k * vp.height * 0.92
          await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
          await page.waitForTimeout(k === 0 ? 1300 : 1000)
          await page.screenshot({ path: join(outDir, `${tag}-${String(SECTIONS.indexOf(id)).padStart(2, '0')}-${id}-${k}.png`) })
        }
      }

      const overflow = await page.evaluate(() => {
        const w = document.documentElement.clientWidth
        const bad = []
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect()
          if (r.width > 0 && (r.right > w + 1 || r.left < -1)) {
            const cs = getComputedStyle(el)
            if (cs.position === 'fixed') continue
            const cls = typeof el.className === 'string' ? '.' + el.className.split(' ').filter(Boolean).slice(0, 2).join('.') : ''
            bad.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls} left=${Math.round(r.left)} right=${Math.round(r.right)}`)
          }
        }
        return { docWidth: document.documentElement.scrollWidth, clientWidth: w, total: document.documentElement.scrollHeight, offenders: bad.slice(0, 12) }
      })

      report.push({ tag, errors, overflow })
      const overflowing = overflow.docWidth > overflow.clientWidth
      if (errors.length || overflowing) failures++
      console.log(`== ${tag} == height ${overflow.total}px · errors ${errors.length} · docWidth ${overflow.docWidth}/${overflow.clientWidth}`)
      for (const e of errors) console.log('  ERROR:', e.slice(0, 300))
      if (overflowing) console.log('  OVERFLOW offenders:', overflow.offenders)
      await context.close()
    }
  }
} finally {
  await browser.close()
  server?.kill()
}

writeFileSync(join(process.cwd(), 'qa', 'report.json'), JSON.stringify(report, null, 2))
console.log(`Done. ${failures ? failures + ' viewport/theme combos with problems' : 'No console errors, no overflow'}. Screenshots in qa/screenshots`)
process.exit(failures ? 1 : 0)
