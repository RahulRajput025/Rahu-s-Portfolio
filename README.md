# Rahul Rajput — Portfolio

Personal portfolio of Rahul Rajput, full-stack and mobile engineer.

**Live:** https://rahulrajput025.github.io/Rahu-s-Portfolio/

Built with React 19, TypeScript, Vite, Tailwind CSS v4, Motion and three.js.

- [src/data/content.ts](src/data/content.ts) — every word and fact on the page
- [DESIGN.md](DESIGN.md) — rules, company panels, tokens, breakpoints, motion

## Run locally

Requires Node 20.19+ and pnpm.

```bash
pnpm install
pnpm dev        # http://127.0.0.1:5173
pnpm build      # type-check and build to dist/
pnpm preview    # serve dist/ at http://127.0.0.1:4173
```

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages through
`.github/workflows/deploy.yml`. A deploy can also be started by hand from the
Actions tab with "Run workflow".

## Images

```bash
node qa/capture-sites.mjs [id…]   # fresh captures of the live sites
node qa/images.mjs                # captures → public/shots + src/data/shots.ts
node qa/portrait.mjs              # photo + matte → the layered portrait
node qa/icons.mjs                 # favicon.svg → PNG icons
node qa/og.mjs                    # social card (build first, then build again)
```

## QA

Run `pnpm build` first; the checks work on `dist/`.

```bash
node qa/smoke.mjs      # companies, stage, figures, links, form, theme, menu, every width
node qa/shoot.mjs      # screenshots of every section at 10 sizes × 2 themes
node qa/contrast.mjs   # WCAG contrast of the colour tokens
```
