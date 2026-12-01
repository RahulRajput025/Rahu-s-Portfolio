# Handoff spec: Rahul Rajput portfolio

Stack: Vite 7, React 19, TypeScript, Tailwind CSS v4, Motion 12 (`motion/react`), three.js (lazy). Static build for GitHub Pages. Native scroll only.

This describes the site as built. Tokens and layout are in [src/styles/globals.css](src/styles/globals.css); every word and fact is in [src/data/content.ts](src/data/content.ts).

## Rules

1. **Products live inside their company.** No product appears outside the company panel that owns it. The hero lists companies, never products. Every panel ends with a line saying who owns the work.
2. **Order:** photo hero → experience (newest company first) → expertise → contact.
3. **The photo is in the first screen at every size**, with no rings or outline frames around it.
4. **One violet family.** Solid fills, no gradient text, 12–24 px radii, no decoration without a job.
5. **Nothing moves on its own except small loops**, and nothing heavy runs while the page scrolls.

## The company panel

One card per company: its own logo, name and role on the left, dates on the right, then a summary, the work, and the ownership line. Logos are in `public/logos/<id>.webp`, taken from the companies' own site icons.

| Company | Inside |
|---|---|
| Rentdigi & GSK Properties | Stage with four sites |
| Vedic Vaibhav | Stage with five products |
| Mind2Web | Two display cases with 3D figures |
| Impavid | Two display cases with 3D figures |

### The stage (`src/components/work/Showcase.tsx`)

A 3D carousel: the product in front is a thick slab whose screenshot scrolls like the live site, with a phone standing off it; one neighbour waits at each side, turned in. Products without a preview show a 3D figure on their slab.

| Input | Result |
|---|---|
| Tab, or arrow keys / Home / End on the tabs | That product comes forward |
| Previous / next buttons, drag, swipe, click on a side screen | Turns the stage |
| Click on the front screen | Opens the live site |

It never turns by itself.

### 3D figures (`src/three/figures.ts`)

ChildcarePro, the migration, the chat, the campus, Angular, the heart, the graduation cap and the shopping bag, all built from code. One WebGL renderer draws each figure and copies it into that figure's own canvas, so eight figures use one GL context. Shaders compile off the main thread and at most one figure makes its first draw per frame. Visible figures run at up to 30 frames a second and hold still while the page scrolls. The chunk loads when a figure comes near; before that, and without WebGL or with Save-Data, a CSS 3D cube stands in.

### The portrait

The cut-out person in front of a plain violet studio backdrop, head above its top edge; the two move apart slightly as it leans. The matte was made locally by `qa/portrait.mjs`; the photo was not uploaded anywhere.

## Design tokens

Checked by `node qa/contrast.mjs`. The full set is at the top of `globals.css`; these carry the look.

| Token | Dark | Light | Usage |
|---|---|---|---|
| `--ground` | #0c0a15 | #f9f8fd | Page |
| `--accent` | #b79dff | #5a2fd0 | Emphasis, links, roles |
| `--fill` | #6d42e8 | #5a2fd0 | Primary button |
| `--accent-lit` / `--accent-2-lit` | #9c7bff / #8fadff | same | Figures and diagrams |

Type: Manrope, with Geist Mono for small labels, both self-hosted.

## Responsive behaviour

`qa/smoke.mjs` checks every width from 320 to 2560 px for overflow and spill.

| Width | What changes |
|---|---|
| Under 640 px | Photo first, companies 2 × 2, tabs scroll sideways, swipe instead of arrow buttons, display cases stack |
| 640 – 1023 px | Nav replaces the hamburger from 768 px |
| 1024 px and up | Two-column hero, companies in one row, earlier companies side by side |
| Any height | The stage is sized from the screen height, so it and its tabs fit |

## Motion and accessibility

- Screenshots scroll only in front and only while on screen. The header is the only blurred surface.
- **Reduced motion** (OS setting or the footer switch) stops every loop; figures hold a still pose.
- One H1; H2 per section, H3 per company, H4 per product. Tabs follow the ARIA tabs pattern; details that are not in front are `inert`.
- Tap targets are at least 44 px. Not yet verified: a screen-reader pass and real devices.

## Content still to confirm

The role title and dates for Rentdigi & GSK are not on the résumé, so the page says "Full-Stack & Mobile Engineer · Present". Its stacks are what the public sites show.
