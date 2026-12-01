// Interaction smoke test against dist/: photo, companies and their products, the 3D stage
// and figures, links, form validation (nothing is ever sent), theme, motion switch, mobile
// menu and keyboard. Exit code 1 when a check fails.
//
//   pnpm build && node qa/smoke.mjs
//
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import os from 'node:os'

const PORT = 4174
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
let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}
// the page clips sideways overflow, so look at the boxes themselves
const spill = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll('.company, .company-head, .show-bar, .detail[data-on="true"], .vit, .plain, .xp, .contact, .cos, .hero-copy, .pf')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1) })
      .map((e) => `${e.className.split(' ')[0]} ${Math.round(e.getBoundingClientRect().left)}→${Math.round(e.getBoundingClientRect().right)}`),
  )
const scrollAll = async (p, step = 450) => {
  const h = await p.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < h; y += step) {
    await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
    await p.waitForTimeout(140)
  }
  await p.waitForTimeout(2400)
}

try {
  // ── desktop ──
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' })
  const page = await ctx.newPage()
  const errors = []
  const external = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('request', (r) => { if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()) })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2200)
  check('three.js is not loaded for the first screen', !(await page.evaluate(() => performance.getEntriesByType('resource').some((r) => /three-/.test(r.name)))))

  await page.keyboard.press('Tab')
  check('first Tab lands on the skip link', await page.evaluate(() => document.activeElement?.classList.contains('skip-link')))

  const photo = await page.locator('img[alt="Rahul Rajput"]').boundingBox()
  check('the photo is in the first screen', !!photo && photo.y >= 0 && photo.y + photo.height <= 900, photo ? `${Math.round(photo.width)}×${Math.round(photo.height)}` : 'missing')
  check('no rings, orbits or outline frames around the photo', await page.evaluate(() => !document.querySelector('.orbit, .portrait-back, .portrait-canvas')))
  check('one h1, the name', (await page.locator('h1').count()) === 1 && (await page.locator('h1').getAttribute('aria-label')) === 'Rahul Rajput')
  check('the hero fits one screen', await page.evaluate(() => document.getElementById('hero').offsetHeight <= innerHeight + 2))
  check('the hero lists companies, not products', (await page.locator('.cos-item').count()) === 4 && (await page.locator('#hero a[href*="vedic"], #hero a[href*="astro"], #hero a[href*="pandit"]').count()) === 1)
  check('every section is labelled by its heading', await page.evaluate(() => [...document.querySelectorAll('main section')].every((s) => document.getElementById(s.getAttribute('aria-labelledby') ?? '')?.textContent?.trim())))

  // companies
  const companies = await page.evaluate(() => [...document.querySelectorAll('.company')].map((c) => c.querySelector('h3').textContent.trim()))
  check('four companies, newest first', companies.join('|') === 'Rentdigi & GSK Properties|Vedic Vaibhav Dot Com Pvt Ltd|Mind2Web LLP|Impavid Technologies', companies.join(' · '))
  const owns = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.company')].map((c) => [c.querySelector('h3').textContent.trim(), [...c.querySelectorAll('[role=tab], .vit h4')].map((e) => e.textContent.trim())])))
  check('Rentdigi & GSK holds its four sites', owns['Rentdigi & GSK Properties']?.join() === 'Rentdigi,GSK Properties,Sunny Dihana,Rentdigicare')
  check('Vedic Vaibhav holds its five products', owns['Vedic Vaibhav Dot Com Pvt Ltd']?.length === 5)
  check('Mind2Web and Impavid hold two each', owns['Mind2Web LLP']?.length === 2 && owns['Impavid Technologies']?.length === 2)
  check('every company states who owns the work', (await page.locator('.company .company-owner').count()) === 4)
  check('GSK points at gskproperties.ca', (await page.locator('a[href="https://gskproperties.ca"]').count()) >= 1 && (await page.locator('a[href*="gskproperties.com"]').count()) === 0)
  check('no product link sits outside its company', await page.evaluate(() => [...document.querySelectorAll('#work a[href^="http"]')].every((a) => a.closest('.company') || a.href.includes('github.com'))))

  await page.locator('a.cos-item', { hasText: 'Vedic' }).click()
  // smooth scrolling takes as long as it takes: measure once it has stopped and the panel has risen
  for (let still = 0, last = -1, n = 0; still < 8 && n < 120; n++) {
    await page.waitForTimeout(120)
    const y = await page.evaluate(() => Math.round(scrollY))
    still = y === last ? still + 1 : 0
    last = y
  }
  await page.waitForTimeout(1200)
  const landed = await page.locator('#co-vedicvaibhav .logo-tile').boundingBox()
  check('a company link lands with its mark just under the header', !!landed && landed.y > 72 && landed.y < 176, landed ? `mark at y=${Math.round(landed.y)}` : '')

  // the stage
  const show = page.locator('#co-vedicvaibhav .show')
  await show.locator('[role=tab]', { hasText: 'Astro' }).click()
  await page.waitForTimeout(1300)
  check('a tab brings its product to the front', (await show.locator('.slide[data-on="true"] .slab-bar').innerText()).includes('astrovaibhav') && (await show.locator('.detail[data-on="true"] h4').innerText()).startsWith('Astro Vaibhav'))
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(1200)
  check('arrow keys move between products', (await show.locator('.detail[data-on="true"] h4').innerText()).startsWith('ChildcarePro') && (await page.evaluate(() => document.activeElement?.getAttribute('aria-selected'))) === 'true')
  await show.locator('.stage-next').click()
  await page.waitForTimeout(1200)
  check('the next button works', (await show.locator('.detail[data-on="true"] h4').innerText()).startsWith('Vedic Shop'))
  const box = await show.locator('.stage').boundingBox()
  await page.mouse.move(box.x + box.width * 0.6, box.y + 200)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.35, box.y + 200, { steps: 6 })
  await page.mouse.up()
  await page.waitForTimeout(1200)
  check('dragging the stage turns it', (await show.locator('.detail[data-on="true"] h4').innerText()).startsWith('Pandit'))
  await page.mouse.move(box.x + box.width * 0.86, box.y + 90)
  await page.mouse.click(box.x + box.width * 0.86, box.y + 90)
  await page.waitForTimeout(1200)
  check('clicking a side screen brings it forward', (await show.locator('.detail[data-on="true"] h4').innerText()).startsWith('Vedic Vaibhav'))
  check('hidden details are out of the tab order', await page.evaluate(() => [...document.querySelectorAll('.detail[data-on="false"]')].every((d) => d.inert)))
  // nothing turns by itself: a visitor reading a product is never interrupted
  await page.evaluate(() => document.activeElement?.blur())
  await page.mouse.move(5, 5)
  const first = await show.locator('.detail[data-on="true"] h4').innerText()
  await page.waitForTimeout(6500)
  check('the stage stays where the visitor left it', first === (await show.locator('.detail[data-on="true"] h4').innerText()))

  await scrollAll(page)
  check('every 3D figure is drawn', (await page.locator('.figure').count()) === 8 && (await page.locator('.figure[data-on="true"]').count()) === 8, `${await page.locator('.figure[data-on="true"]').count()} of 8`)
  check('the figures have pixels', await page.evaluate(() => [...document.querySelectorAll('.figure canvas')].every((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 40) n++; return n > 120 })))
  check('every image loads', await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)), await page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.split('/').pop()).slice(0, 4).join()))
  check('nothing stays hidden after its reveal', await page.evaluate(() => [...document.querySelectorAll('.company, .plain, .xp, .contact')].every((e) => +getComputedStyle(e).opacity > 0.99 && +getComputedStyle(e.parentElement).opacity > 0.99)))
  check('every external link opens in a new tab, safely', await page.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].every((a) => a.target === '_blank' && a.rel.includes('noopener'))))
  check('every in-page link has a target', await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].every((a) => document.getElementById(a.getAttribute('href').slice(1)))))

  await page.locator('#contact .choice', { hasText: 'Collaboration' }).click()
  check('a need can be chosen', await page.locator('input[name="need"][value="Collaboration"]').isChecked())
  await page.locator('#contact button[type="submit"]').click()
  await page.waitForTimeout(300)
  check('empty form shows three errors, focus on the first', (await page.locator('#contact .error').count()) === 3 && (await page.evaluate(() => document.activeElement?.id === 'c-name')))
  check('nothing was requested off the site', external.length === 0, external.join(', '))

  await page.locator('header button[aria-label="Dark theme"]').click()
  await page.waitForTimeout(1400)
  check('theme toggle flips the theme, figures survive it', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'light' && (await page.locator('.figure[data-on="true"]').count()) === 8)
  await page.locator('footer button[role="switch"]').click()
  await page.waitForTimeout(500)
  check('the motion switch stops every animation', await page.evaluate(() => document.documentElement.dataset.motion === 'reduced' && [...document.querySelectorAll('.live-dot, .pan, .fe-frame')].every((e) => getComputedStyle(e).animationName === 'none')))
  check('no console errors on desktop', errors.length === 0, errors.join(' | ').slice(0, 300))
  await ctx.close()

  // ── every width: nothing sticks out of the screen ──
  for (const [w, h] of [[320, 640], [360, 740], [390, 844], [768, 1024], [834, 1112], [1024, 768], [1280, 720], [1366, 657], [1920, 1080], [2560, 1440]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1100, isMobile: w < 600 })
    const p = await c.newPage()
    await p.goto(url, { waitUntil: 'domcontentloaded' })
    await p.waitForTimeout(1500)
    const out = await spill(p)
    check(`nothing sticks out at ${w}`, out.length === 0, out.slice(0, 4).join(', '))
    await c.close()
  }

  // ── phone ──
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'dark' })
  const m = await phone.newPage()
  const mErrors = []
  m.on('console', (msg) => { if (msg.type() === 'error') mErrors.push(msg.text()) })
  m.on('pageerror', (e) => mErrors.push(`pageerror: ${e.message}`))
  await m.goto(url, { waitUntil: 'networkidle' })
  await m.waitForTimeout(1500)
  const mPhoto = await m.locator('img[alt="Rahul Rajput"]').boundingBox()
  check('photo and name share the first phone screen', !!mPhoto && mPhoto.y + mPhoto.height < 600 && ((await m.locator('h1').boundingBox())?.y ?? 9999) < 700)
  const small = await m.evaluate(() =>
    [...document.querySelectorAll('#hero a, header a, header button, .company-head h3 a, .dock-tab, .stage-btn, .link-pill, .link-plain, footer a, footer button')]
      .filter((e) => e.offsetParent && !e.closest('[inert]'))
      .map((e) => ({ t: (e.getAttribute('aria-label') || e.innerText).slice(0, 24), w: Math.round(e.offsetWidth), h: Math.round(e.offsetHeight) }))
      .filter((r) => r.h < 44 || r.w < 44)
      .map((r) => `${r.t} ${r.w}×${r.h}`),
  )
  check('tap targets are at least 44 px', small.length === 0, small.slice(0, 4).join(', '))
  await m.locator('header button[aria-controls="mobile-menu"]').click()
  await m.waitForTimeout(600)
  check('mobile menu opens with 3 links', (await m.locator('#mobile-menu nav a').count()) === 3)
  await m.keyboard.press('Escape')
  await m.waitForTimeout(500)
  check('Escape closes the mobile menu', (await m.locator('#mobile-menu').count()) === 0)
  await m.locator('#co-rentdigi [role=tab]', { hasText: 'GSK' }).tap()
  await m.waitForTimeout(1300)
  check('tapping a tab works on a phone', (await m.locator('#co-rentdigi .detail[data-on="true"] h4').innerText()).startsWith('GSK'))
  // go to each figure the way a visitor would, and give it a moment to appear
  const missing = []
  for (let i = 0; i < (await m.locator('.figure').count()); i++) {
    await m.evaluate((n) => document.querySelectorAll('.figure')[n].scrollIntoView({ block: 'center', behavior: 'instant' }), i)
    const drawn = await m.waitForFunction((n) => document.querySelectorAll('.figure')[n].dataset.on === 'true', i, { timeout: 12000 }).then(() => true, () => false)
    if (!drawn) missing.push(await m.locator('.figure').nth(i).getAttribute('aria-label'))
  }
  check('every figure draws when a phone visitor reaches it', missing.length === 0 && (await m.locator('.figure').count()) === 8, missing.join(' | '))
  check('no console errors on phone', mErrors.length === 0, mErrors.join(' | ').slice(0, 300))
  await phone.close()
} finally {
  await browser.close()
  server.kill()
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks pass')
process.exit(failed ? 1 : 0)
