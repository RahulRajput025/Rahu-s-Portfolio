// Tall captures of the live products, so the showcase can scroll them like the real pages.
//   node qa/capture-sites.mjs               all sites
//   node qa/capture-sites.mjs rentdigi gsk  only these
// Writes lossless-ish sources to qa/shots-src/<id>-{desktop,phone}.webp; qa/images.mjs
// turns those into what the page serves. Only public pages are opened, cookie banners are
// declined, and nothing is submitted.
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import os from 'node:os'

const SITES = [
  // asks which country to browse once the cookie banner is gone
  { id: 'rentdigi', url: 'https://rentdigi.com/', dismiss: ['button[aria-label="Dismiss"].absolute'] },
  { id: 'rentdigicare', url: 'https://rentdigicare.com/' },
  { id: 'gsk', url: 'https://gskproperties.ca/' },
  { id: 'sunny', url: 'https://sunnydihana.com/' },
  { id: 'vedicvaibhav', url: 'https://vedicvaibhav.com/' },
  { id: 'astrovaibhav', url: 'https://astrovaibhav.com/' },
  { id: 'vedicshop', url: 'https://vedicshop.store/' },
  // a phone-width column even on desktop, so it is shown as three phone screens
  { id: 'panditji', url: 'https://panditjiatrequest.com/', screens: 3 },
]
// ratio = the tallest capture worth keeping, as a multiple of the width
const SHAPES = [
  { name: 'desktop', width: 1536, height: 960, dpr: 1, ratio: 2.7, mobile: false },
  { name: 'phone', width: 390, height: 844, dpr: 2, ratio: 5, mobile: true },
]
const only = process.argv.slice(2)

const exe = process.env.CHROME_PATH ?? join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1243', 'chrome-win64', 'chrome.exe')
const out = join(process.cwd(), 'qa', 'shots-src')
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--disable-blink-features=AutomationControlled'] })
try {
  for (const site of SITES.filter((s) => !only.length || only.includes(s.id))) {
    await Promise.all(
      SHAPES.map(async (s) => {
        const ctx = await browser.newContext({
          viewport: { width: s.width, height: s.height },
          deviceScaleFactor: s.dpr,
          isMobile: s.mobile,
          hasTouch: s.mobile,
          userAgent: s.mobile
            ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
            : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
          locale: 'en-CA',
        })
        const page = await ctx.newPage()
        try {
          await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 60000 })
          await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
          await page.waitForTimeout(2500)
          for (const sel of ['button:has-text("Reject")', 'button:has-text("Decline")', 'button:has-text("Got it")', 'button:has-text("Close")', '[aria-label="Close"]', '.popup-close', ...(site.dismiss ?? [])]) {
            const b = page.locator(sel).first()
            if (site.dismiss?.includes(sel)) await b.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {})
            if (await b.isVisible().catch(() => false)) {
              await b.click({ timeout: 1500 }).catch(() => {})
              await page.waitForTimeout(700)
            }
          }
          const limit = Math.round(s.width * s.ratio)
          // walk down so lazy images load and scroll reveals fire, then return to the top
          for (let y = 0; y < limit + s.height; y += s.height * 0.45) {
            await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
            await page.waitForTimeout(420)
          }
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
          await page.waitForTimeout(1600)
          if (site.screens && s.mobile) {
            for (let k = 0; k < site.screens; k++) {
              await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), k * (s.height - 190))
              await page.waitForTimeout(900)
              await sharp(await page.screenshot({ type: 'png', animations: 'disabled' })).webp({ quality: 90 }).toFile(join(out, `${site.id}-screen${k + 1}.webp`))
            }
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
            await page.waitForTimeout(700)
          }
          const full = await page.evaluate(() => document.documentElement.scrollHeight)
          const height = Math.max(s.height, Math.min(full, limit))
          const png = await page.screenshot({ type: 'png', fullPage: true, clip: { x: 0, y: 0, width: s.width, height }, animations: 'disabled' })
          const tw = await page.evaluate(() => [...document.styleSheets].some((sh) => { try { return [...sh.cssRules].some((r) => r.cssText.includes('--tw-')) } catch { return false } }))
          const info = await sharp(png).webp({ quality: 90 }).toFile(join(out, `${site.id}-${s.name}.webp`))
          console.log(`${site.id} ${s.name}: ${info.width}×${info.height} (page ${full}px) ${Math.round(info.size / 1024)} KB${tw ? ' · tailwind' : ''}`)
        } catch (e) {
          console.error('FAILED', site.id, s.name, e.message.split('\n')[0])
        } finally {
          await ctx.close()
        }
      }),
    )
  }
} finally {
  await browser.close()
}
