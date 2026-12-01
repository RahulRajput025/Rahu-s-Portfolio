// Social card: the hero at 1200 × 630, dark theme, written to public/og.jpg.
// Serves dist/ itself, so build first, then build again to copy the new image.
//
//   pnpm build && node qa/og.mjs && pnpm build
//
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import os from 'node:os'

const PORT = 4175
const bin = join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js')
const server = spawn(process.execPath, [bin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', windowsHide: true })
const url = `http://127.0.0.1:${PORT}/`
let up = false
for (const deadline = Date.now() + 20000; Date.now() < deadline; ) {
  try {
    if ((await fetch(url)).ok) { up = true; break }
  } catch {}
  await new Promise((r) => setTimeout(r, 250))
}
if (!up) { server.kill(); console.error('preview server did not start'); process.exit(2) }

const exe = process.env.CHROME_PATH ?? join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1243', 'chrome-win64', 'chrome.exe')
if (!existsSync(exe)) { console.error('Chromium not found at', exe); server.kill(); process.exit(2) }

const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  // a 1440 × 756 viewport has the card's 1.905 ratio and the desktop layout; it is scaled down to 1200 × 630
  const page = await browser.newPage({ viewport: { width: 1440, height: 756 }, colorScheme: 'dark', deviceScaleFactor: 1 })
  await page.addInitScript(() => { try { localStorage.setItem('rr-theme', 'dark') } catch {} })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(3200)
  // the card has no use for the site chrome
  await page.addStyleTag({ content: 'header, .skip-link { visibility: hidden !important } #hero { padding-top: 24px !important; min-height: 756px !important }' })
  await page.waitForTimeout(300)
  const png = await page.screenshot()
  await sharp(png).resize(1200, 630).jpeg({ quality: 86 }).toFile('public/og.jpg')
  console.log('public/og.jpg written')
} finally {
  await browser.close()
  server.kill()
}
