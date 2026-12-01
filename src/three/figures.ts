/**
 * The 3D figures that stand in for work without a public preview.
 * One WebGL renderer draws every figure in turn and copies the pixels into that figure's own
 * 2D canvas, so a page full of them still uses a single GL context and stays glued to the
 * layout while scrolling. Only figures on screen are drawn, and only in a visible tab.
 * All geometry is procedural; nothing is downloaded but this chunk.
 */
import {
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  QuadraticBezierCurve3,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Object3D,
  type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { FigureKind } from '@/data/content'

export interface FigureHandle {
  setAnimate(on: boolean): void
  /** rebuild with the current theme's colours */
  refresh(): void
  dispose(): void
}

interface Palette {
  dark: boolean
  /** plinth */
  base: string
  /** paper, plastic white */
  paper: string
  /** dark plastic */
  slate: string
  accent: string
  accent2: string
  /** the company's two colours */
  a: string
  b: string
}

interface Figure {
  root: Group
  /** half-size to keep in frame */
  radius: number
  /** height the camera looks at */
  aim: number
  tick(t: number): void
}

/* ── small modelling kit ─────────────────────────────────────────────── */

/** one step quieter than the raw colour, so every figure belongs to the same set */
function calm(color: string, keep: number) {
  const c = new Color(color)
  const { h, s, l } = c.getHSL({ h: 0, s: 0, l: 0 })
  return c.setHSL(h, s * keep, l)
}
const plastic = (color: string, roughness = 0.5) => new MeshStandardMaterial({ color: calm(color, 0.7), roughness })
const metal = (color: string) => new MeshStandardMaterial({ color: calm(color, 0.6), metalness: 0.7, roughness: 0.35 })
const glowing = (color: string, emissiveIntensity = 0.9) => new MeshStandardMaterial({ color: calm(color, 0.8), emissive: calm(color, 0.8), emissiveIntensity, roughness: 0.4 })

function solid(geometry: BufferGeometry, material: Material | Material[], x = 0, y = 0, z = 0) {
  const m = new Mesh(geometry, material)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
const box = (w: number, h: number, d: number, material: Material, x = 0, y = 0, z = 0, r = 0.08) => solid(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w * 0.49, h * 0.49, d * 0.49)), material, x, y, z)
const tube = (top: number, bottom: number, h: number, material: Material, x = 0, y = 0, z = 0, seg = 40) => solid(new CylinderGeometry(top, bottom, h, seg), material, x, y, z)
const ball = (r: number, material: Material, x = 0, y = 0, z = 0) => solid(new SphereGeometry(r, 32, 24), material, x, y, z)

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void
function picture(w: number, h: number, draw: Draw) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const c = cv.getContext('2d')!
  draw(c, w, h)
  const t = new CanvasTexture(cv)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}
/** a flat printed picture, not affected by the lights */
function decal(w: number, h: number, draw: Draw, px = 256) {
  const map = picture(px, Math.round((px * h) / w), draw)
  const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  return m
}
const FONT = '"Manrope", system-ui, sans-serif'
const word = (text: string, color: string, weight = 800, scale = 0.56): Draw => (c, w, h) => {
  let size = h * scale
  c.font = `${weight} ${size}px ${FONT}`
  const tw = c.measureText(text).width
  if (tw > w * 0.92) size *= (w * 0.92) / tw
  c.font = `${weight} ${size}px ${FONT}`
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(text, w / 2, h / 2 + size * 0.04)
}
function pane(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
/** extrude a drawn outline, centred in depth */
function extrude(shape: Shape, depth: number, bevel: number, material: Material | Material[], seg = 5) {
  const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 24 })
  g.translate(0, 0, -depth / 2)
  return solid(g, material)
}
function roundedShape(w: number, h: number, r: number, tail?: -1 | 1) {
  const s = new Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  if (tail) {
    const tx = tail * w * 0.2
    s.lineTo(tx - 0.13, y)
    s.lineTo(tx + tail * 0.16, y - 0.24)
    s.lineTo(tx + 0.13, y)
  }
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}
const mix = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`

/* ── the figures ─────────────────────────────────────────────────────── */

type Builder = (p: Palette) => Figure

/** ChildcarePro: a little centre, toys, and the attendance dashboard that runs it */
const childcare: Builder = (p) => {
  const root = new Group()
  root.add(box(6.6, 0.3, 3.5, plastic(p.base), 0, 0.15, 0, 0.15))
  const set = new Group()
  set.position.y = 0.3
  root.add(set)

  // the house
  const house = new Group()
  house.position.set(-2.05, 0, -0.3)
  house.add(box(1.5, 1.05, 1.2, plastic('#fff1dd'), 0, 0.52, 0))
  const roof = solid(new ConeGeometry(1.28, 0.85, 4), plastic('#ff7a59'), 0, 1.44, 0)
  roof.rotation.y = Math.PI / 4
  house.add(roof, box(0.2, 0.5, 0.2, plastic('#e2603f'), 0.46, 1.5, -0.1, 0.03))
  house.add(box(0.36, 0.6, 0.08, plastic(p.accent2), 0, 0.3, 0.6, 0.04), box(0.28, 0.28, 0.08, glowing('#ffd873', 0.7), -0.48, 0.62, 0.6, 0.05), box(0.28, 0.28, 0.08, glowing('#ffd873', 0.7), 0.48, 0.62, 0.6, 0.05))
  set.add(house)

  // the dashboard
  const tablet = new Group()
  tablet.position.set(0.2, 1.24, -0.75)
  tablet.rotation.x = -0.14
  tablet.add(box(2.7, 1.85, 0.14, plastic(p.slate), 0, 0, 0, 0.07))
  const screen = decal(
    2.52,
    1.67,
    (c, w, h) => {
      pane(c, 0, 0, w, h, 18, '#ffffff')
      pane(c, 0, 0, w, h * 0.17, 18, '#4f7df0')
      c.fillStyle = '#4f7df0'
      c.fillRect(0, h * 0.09, w, h * 0.08)
      c.fillStyle = '#fff'
      c.font = `700 ${h * 0.085}px ${FONT}`
      c.fillText('Attendance', w * 0.05, h * 0.115)
      const rows = [0.82, 0.6, 0.92, 0.48, 0.7]
      const tones = ['#4f7df0', '#33c3a0', '#ffab3d', '#ff7a8a', '#8f6bf0']
      rows.forEach((v, i) => {
        const y = h * (0.25 + i * 0.145)
        pane(c, w * 0.05, y, w * 0.07, h * 0.085, 30, mix(tones[i]!, '#ffffff', 0.45))
        pane(c, w * 0.16, y, w * 0.5, h * 0.085, 30, '#eef1f8')
        pane(c, w * 0.16, y, w * 0.5 * v, h * 0.085, 30, tones[i]!)
      })
      pane(c, w * 0.71, h * 0.25, w * 0.24, h * 0.3, 14, '#e8faf3')
      c.fillStyle = '#0b8a5f'
      c.textAlign = 'center'
      c.font = `800 ${h * 0.1}px ${FONT}`
      c.fillText('CCS', w * 0.83, h * 0.385)
      c.font = `700 ${h * 0.095}px ${FONT}`
      c.fillText('✓', w * 0.83, h * 0.505)
      pane(c, w * 0.71, h * 0.6, w * 0.24, h * 0.27, 14, '#fff3df')
      ;[0.5, 0.8, 0.6, 1].forEach((v, i) => pane(c, w * (0.735 + i * 0.05), h * (0.84 - v * 0.17), w * 0.035, h * v * 0.17, 5, '#ffab3d'))
    },
    640,
  )
  screen.position.z = 0.075
  tablet.add(screen)
  set.add(tablet, box(1.1, 0.12, 0.6, plastic(p.slate), 0.2, 0.06, -0.8, 0.05), box(0.2, 0.5, 0.14, plastic(p.slate), 0.2, 0.3, -0.86, 0.04))

  // the parent's phone, with today's sign-in
  const phone = new Group()
  phone.position.set(2.2, 1.02, 0.35)
  phone.rotation.y = -0.38
  phone.add(box(0.98, 1.9, 0.11, plastic(p.slate, 0.35), 0, 0, 0, 0.09))
  const app = decal(
    0.86,
    1.74,
    (c, w, h) => {
      pane(c, 0, 0, w, h, 22, '#ffffff')
      pane(c, 0, 0, w, h * 0.2, 22, p.a)
      c.fillStyle = p.a
      c.fillRect(0, h * 0.12, w, h * 0.08)
      c.fillStyle = '#ffffff'
      c.font = `700 ${h * 0.062}px ${FONT}`
      c.fillText('Sign in', w * 0.1, h * 0.12)
      for (let i = 0; i < 3; i++) {
        const y = h * (0.27 + i * 0.16)
        pane(c, w * 0.1, y, w * 0.16, h * 0.1, 30, mix(p.a, '#ffffff', 0.55))
        pane(c, w * 0.34, y + h * 0.012, w * (0.5 - i * 0.07), h * 0.028, 10, '#d6d1e6')
        pane(c, w * 0.34, y + h * 0.058, w * 0.3, h * 0.022, 10, '#e9e5f3')
      }
      pane(c, w * 0.1, h * 0.82, w * 0.8, h * 0.1, 20, p.a)
    },
    320,
  )
  app.position.z = 0.062
  phone.add(app)
  set.add(phone)

  // the week's attendance, as bars
  const bars = [0.5, 0.82, 0.66, 1].map((v, i) => {
    const b = box(0.28, v, 0.28, plastic(i % 2 ? p.b : p.a), -0.95 + i * 0.42, v / 2, 1.05, 0.06)
    set.add(b)
    return b
  })

  // a coin with a tick
  const coin = new Group()
  coin.add(solid(new CylinderGeometry(0.34, 0.34, 0.1, 48).rotateX(Math.PI / 2), glowing('#2fd39b', 0.28)))
  for (const s of [1, -1]) {
    const d = decal(0.46, 0.46, word('✓', '#ffffff', 800, 0.95), 128)
    d.position.z = 0.056 * s
    if (s < 0) d.rotation.y = Math.PI
    coin.add(d)
  }
  coin.position.set(1.72, 2.02, -0.55)
  set.add(coin)

  return {
    root,
    radius: 3.35,
    aim: 1.0,
    tick(t) {
      coin.rotation.y = t * 1.3
      coin.position.y = 2.02 + Math.sin(t * 1.6) * 0.08
      phone.position.y = 1.02 + Math.sin(t * 1.1 + 1) * 0.04
      bars.forEach((b, i) => {
        const k = 1 + Math.sin(t * 1.2 - i * 0.7) * 0.08
        b.scale.y = k
        b.position.y = ([0.5, 0.82, 0.66, 1][i]! * k) / 2
      })
      tablet.position.y = 1.24 + Math.sin(t * 0.9) * 0.02
    },
  }
}

/** Service Points: parcels on a belt, and data leaving the old stack for the new one */
const migration: Builder = (p) => {
  const root = new Group()
  root.add(box(5.4, 0.3, 3.2, plastic(p.base), 0, 0.15, 0, 0.15))
  const set = new Group()
  set.position.y = 0.3
  root.add(set)

  const tower = (x: number, body: string, led: string, text: string, ink: string, live: boolean) => {
    const g = new Group()
    g.position.set(x, 0, -0.55)
    g.add(box(1.4, 2.25, 1.1, plastic(body, live ? 0.3 : 0.6), 0, 1.125, 0, 0.1))
    const leds = [0, 1, 2].map((i) => {
      g.add(box(1.1, 0.2, 0.04, plastic(live ? mix(body, '#04100d', 0.72) : '#4c5654'), 0, 1.42 - i * 0.29, 0.55, 0.02))
      const l = ball(0.045, glowing(led, live ? 1.4 : 0.15), 0.42, 1.42 - i * 0.29, 0.585)
      g.add(l)
      return l
    })
    // the name goes at the top, clear of everything standing in front
    const d = decal(1.3, 0.48, word(text, ink, 800, 0.86))
    d.position.set(0, 1.87, 0.557)
    g.add(d)
    set.add(g)
    return leds
  }
  const drum = (x: number, body: string, band: string, text: string, ink: string) => {
    const g = new Group()
    g.position.set(x, 0, 0.86)
    for (let i = 0; i < 3; i++) g.add(tube(0.5, 0.5, 0.2, plastic(body), 0, 0.12 + i * 0.24, 0), tube(0.46, 0.46, 0.05, plastic(band), 0, 0.24 + i * 0.24, 0))
    const d = decal(0.92, 0.26, word(text, ink, 800, 0.95))
    d.position.set(0, 0.37, 0.508)
    g.add(d)
    set.add(g)
  }
  tower(-1.85, p.dark ? '#7b8784' : '#b9c4c0', '#e0b15a', 'PHP', p.dark ? '#f2f5f4' : '#33413c', false)
  drum(-1.85, p.dark ? '#8b97a6' : '#c0cad6', '#5f6c7c', 'MySQL', '#1e2833')
  const leds = tower(1.85, '#2fbf86', '#d8ffe9', 'Node.js', '#04251a', true)
  drum(1.85, '#35cf8f', '#0f7a52', 'MongoDB', '#04251a')

  // the belt
  set.add(box(2.5, 0.16, 0.78, plastic(p.slate), 0, 0.62, -0.4, 0.07), box(0.16, 0.6, 0.6, plastic(p.slate), -0.8, 0.3, -0.4, 0.04), box(0.16, 0.6, 0.6, plastic(p.slate), 0.8, 0.3, -0.4, 0.04))
  const parcels = [0, 1, 2].map(() => {
    const g = new Group()
    g.add(box(0.46, 0.42, 0.46, plastic('#d79a5b', 0.7), 0, 0, 0, 0.03), box(0.1, 0.43, 0.47, plastic('#f2cf9c', 0.6), 0, 0, 0, 0.01))
    set.add(g)
    return g
  })

  // records flying over
  const curve = new QuadraticBezierCurve3(new Vector3(-1.85, 0.95, 0.82), new Vector3(0, 3.1, 0.9), new Vector3(1.85, 0.95, 0.82))
  const from = new Color(p.dark ? '#9aa6b5' : '#93a1b2')
  const to = new Color('#2fe39b')
  const bits = [0, 1, 2, 3, 4].map(() => {
    const mat = glowing('#ffffff', 0.35)
    const m = box(0.2, 0.2, 0.2, mat, 0, 0, 0, 0.04)
    set.add(m)
    return { m, mat }
  })

  return {
    root,
    radius: 3.0,
    aim: 1.15,
    tick(t) {
      parcels.forEach((g, i) => {
        const k = (t * 0.16 + i / 3) % 1
        g.position.set(MathUtils.lerp(-1.15, 1.15, k), 0.92, -0.4)
        const s = Math.min(1, Math.min(k, 1 - k) * 9)
        g.scale.setScalar(Math.max(0.001, s))
      })
      bits.forEach(({ m, mat }, i) => {
        const k = (t * 0.22 + i / 5) % 1
        curve.getPoint(k, m.position)
        m.rotation.set(t * 1.2 + i, t * 1.5, 0)
        m.scale.setScalar(Math.max(0.001, Math.min(1, Math.min(k, 1 - k) * 8)))
        mat.color.copy(from).lerp(to, MathUtils.smoothstep(k, 0.35, 0.65))
        mat.emissive.copy(mat.color)
      })
      leds.forEach((l, i) => l.scale.setScalar(1 + Math.max(0, Math.sin(t * 5 + i * 2)) * 0.5))
    },
  }
}

/** Real-time chat: one hub, messages fanning out to every bubble */
const chat: Builder = (p) => {
  const root = new Group()
  root.add(tube(2.1, 2.2, 0.3, plastic(p.base), 0, 0.15, 0, 72))
  const hub = new Group()
  hub.position.y = 0.3
  const layers = ['#b8312f', '#d8443c', '#f0604f'].map((c, i) => {
    const m = box(1.35, 0.3, 1.35, plastic(c), 0, 0.22 + i * 0.4, 0, 0.1)
    m.rotation.y = Math.PI / 4
    hub.add(m)
    return m
  })
  root.add(hub)

  const bubble = (color: string, dot: string, x: number, y: number, z: number, ry: number, tail: -1 | 1, s = 1) => {
    const g = new Group()
    g.position.set(x, y, z)
    g.rotation.y = ry
    g.scale.setScalar(s)
    g.add(extrude(roundedShape(1.35, 0.86, 0.32, tail), 0.2, 0.07, plastic(color)))
    const dots = [-0.34, 0, 0.34].map((dx) => {
      const d = ball(0.105, plastic(dot), dx, 0, 0.2)
      g.add(d)
      return d
    })
    root.add(g)
    return { g, dots, y }
  }
  const bubbles = [
    bubble(p.accent, '#04251a', -1.62, 1.72, 0.45, 0.35, 1),
    bubble('#ffffff', p.b, 1.62, 1.95, 0.35, -0.35, -1),
    bubble(p.accent2, '#04212b', 0.05, 3.0, -0.35, 0, 1, 1.05),
  ]
  const start = new Vector3(0, 1.5, 0)
  const sends = bubbles.flatMap(({ g }, b) =>
    [0, 1].map((n) => {
      const end = g.position.clone().add(new Vector3(0, -0.5, 0))
      const mid = start.clone().lerp(end, 0.5).add(new Vector3(0, 0.5, 0.3))
      const m = ball(0.085, glowing('#ffd98a', 1.1))
      root.add(m)
      return { m, curve: new QuadraticBezierCurve3(start, mid, end), at: n / 2 + b * 0.17 }
    }),
  )
  return {
    root,
    radius: 2.7,
    aim: 1.55,
    tick(t) {
      layers.forEach((m, i) => (m.position.y = 0.22 + i * 0.4 + Math.sin(t * 1.5 + i * 0.7) * 0.03))
      bubbles.forEach(({ g, dots, y }, i) => {
        g.position.y = y + Math.sin(t * 1.1 + i * 1.8) * 0.08
        dots.forEach((d, n) => (d.position.y = Math.max(0, Math.sin(t * 4 - n * 0.7 + i * 1.3)) * 0.13))
      })
      sends.forEach(({ m, curve, at }) => {
        const k = (t * 0.42 + at) % 1
        curve.getPoint(k, m.position)
        m.scale.setScalar(Math.max(0.001, Math.min(1, Math.min(k, 1 - k) * 7)))
      })
    },
  }
}

/** Four live websites: a campus, with its four sites around it */
const campus: Builder = (p) => {
  const root = new Group()
  const stone = plastic(p.dark ? '#e9efe9' : '#fbfaf4', 0.55)
  const shade = plastic(p.dark ? '#c9d6cf' : '#e6e7dc', 0.55)
  root.add(box(5.2, 0.3, 3.4, plastic(p.base), 0, 0.15, 0, 0.15))
  const hall = new Group()
  hall.position.set(0, 0.3, -0.25)
  hall.add(box(3.5, 0.14, 2.0, shade, 0, 0.07, 0.1, 0.03), box(3.2, 0.14, 1.75, stone, 0, 0.21, 0.05, 0.03))
  hall.add(box(2.7, 1.2, 1.2, shade, 0, 0.88, -0.15, 0.04), box(0.5, 0.82, 0.08, plastic('#4a34a0'), 0, 0.69, 0.46, 0.03))
  for (let i = 0; i < 6; i++) hall.add(tube(0.1, 0.12, 1.12, stone, -1.25 + i * 0.5, 0.84, 0.66, 24))
  hall.add(box(3.1, 0.18, 1.75, stone, 0, 1.49, 0.05, 0.03))
  const gable = new Shape()
  gable.moveTo(-1.6, 0)
  gable.lineTo(1.6, 0)
  gable.lineTo(0, 0.72)
  const pediment = extrude(gable, 1.6, 0.03, stone, 2)
  pediment.position.set(0, 1.6, 0.05)
  hall.add(pediment, tube(0.03, 0.03, 0.8, metal('#cfd8d3'), 0, 2.65, 0.05, 12))
  const flag = solid(new RoundedBoxGeometry(0.56, 0.32, 0.03, 2, 0.01).translate(0.28, 0, 0), plastic(p.accent), 0.02, 2.86, 0.05)
  hall.add(flag)
  for (const x of [-2.2, 2.2]) {
    const tree = new Group()
    tree.position.set(x, 0, 0.55)
    tree.add(tube(0.07, 0.09, 0.4, plastic('#8a6242'), 0, 0.2, 0, 12), ball(0.36, plastic('#2aa574', 0.7), 0, 0.66, 0), ball(0.24, plastic('#38bd86', 0.7), 0.14, 0.94, 0.06))
    hall.add(tree)
  }
  root.add(hall)

  const site = (c1: string, c2: string): Draw => (c, w, h) => {
    pane(c, 0, 0, w, h, 16, '#ffffff')
    pane(c, 0, 0, w, h * 0.16, 14, '#e8eef0')
    ;['#ff6b60', '#ffc043', '#39c27a'].forEach((d, i) => pane(c, w * (0.045 + i * 0.055), h * 0.055, h * 0.055, h * 0.055, 20, d))
    pane(c, w * 0.05, h * 0.23, w * 0.9, h * 0.34, 10, c1)
    pane(c, w * 0.1, h * 0.32, w * 0.4, h * 0.06, 8, '#ffffff')
    pane(c, w * 0.1, h * 0.42, w * 0.26, h * 0.06, 8, c2)
    ;[0, 1, 2].forEach((i) => pane(c, w * (0.05 + i * 0.31), h * 0.65, w * 0.28, h * 0.27, 9, i === 1 ? c2 : '#e4eaec'))
  }
  const windows = (
    [
      [-2.0, 1.25, 1.0, 0.5, '#1f6fe0', '#8fc0ff'],
      [-1.55, 2.95, 0.25, 0.3, '#0c8a5e', '#7fe0b8'],
      [1.55, 2.95, 0.25, -0.3, '#c8442e', '#ffb79f'],
      [2.0, 1.25, 1.0, -0.5, '#6a3fd0', '#c7adff'],
    ] as const
  ).map(([x, y, z, ry, c1, c2]) => {
    const g = new Group()
    g.position.set(x, y, z)
    g.rotation.y = ry
    g.add(box(1.36, 0.92, 0.07, plastic(p.slate), 0, 0, 0, 0.05))
    const d = decal(1.28, 0.84, site(c1, c2), 384)
    d.position.z = 0.04
    g.add(d)
    root.add(g)
    return { g, y }
  })
  return {
    root,
    radius: 3.0,
    aim: 1.5,
    tick(t) {
      flag.rotation.y = Math.sin(t * 2) * 0.35
      windows.forEach(({ g, y }, i) => {
        g.position.y = y + Math.sin(t * 1.1 + i * 1.4) * 0.09
      })
    },
  }
}

/** Angular applications: the shield between a blog and a CRUD table */
const angular: Builder = (p) => {
  const root = new Group()
  root.add(tube(2.1, 2.2, 0.3, plastic(p.base), 0, 0.15, 0, 72))
  const shield = new Group()
  shield.position.set(0, 1.85, 0.2)
  const half = (s: 1 | -1) => {
    const h = new Shape()
    h.moveTo(0, 1.42)
    h.lineTo(s * 1.28, 0.98)
    h.lineTo(s * 1.08, -0.72)
    h.lineTo(0, -1.38)
    return h
  }
  shield.add(extrude(half(-1), 0.34, 0.06, plastic('#e8213f')), extrude(half(1), 0.34, 0.06, plastic('#b90f36')))
  const a = new Shape()
  a.moveTo(0, 0.95)
  a.lineTo(0.7, -0.7)
  a.lineTo(0.42, -0.7)
  a.lineTo(0.27, -0.33)
  a.lineTo(-0.27, -0.33)
  a.lineTo(-0.42, -0.7)
  a.lineTo(-0.7, -0.7)
  const hole = new Shape()
  hole.moveTo(0, 0.42)
  hole.lineTo(0.17, -0.08)
  hole.lineTo(-0.17, -0.08)
  a.holes.push(hole)
  for (const s of [1, -1]) {
    const m = extrude(a, 0.1, 0.02, plastic('#ffffff'), 2)
    m.position.z = 0.27 * s
    shield.add(m)
  }
  root.add(shield)

  const card = (x: number, ry: number, draw: Draw) => {
    const g = new Group()
    g.position.set(x, 1.55, -0.1)
    g.rotation.y = ry
    g.add(box(1.5, 1.95, 0.09, plastic('#ffffff'), 0, 0, 0, 0.06))
    const d = decal(1.38, 1.83, draw, 320)
    d.position.z = 0.05
    g.add(d)
    root.add(g)
    return g
  }
  const blog = card(-2.0, 0.42, (c, w, h) => {
    pane(c, w * 0.06, h * 0.05, w * 0.88, h * 0.36, 14, '#ffe0e4')
    pane(c, w * 0.16, h * 0.12, w * 0.2, w * 0.2, 60, '#ff8a98')
    pane(c, w * 0.44, h * 0.2, w * 0.4, h * 0.14, 10, '#ff5a70')
    pane(c, w * 0.06, h * 0.47, w * 0.72, h * 0.06, 10, '#26303a')
    ;[0.88, 0.8, 0.86, 0.5].forEach((v, i) => pane(c, w * 0.06, h * (0.58 + i * 0.08), w * v, h * 0.04, 8, '#d7dee2'))
    pane(c, w * 0.06, h * 0.9, w * 0.34, h * 0.06, 20, '#e8213f')
  })
  const crud = card(2.0, -0.42, (c, w, h) => {
    pane(c, w * 0.06, h * 0.06, w * 0.5, h * 0.07, 10, '#26303a')
    pane(c, w * 0.74, h * 0.05, w * 0.2, h * 0.09, 14, '#16a06c')
    c.fillStyle = '#fff'
    c.font = `800 ${h * 0.09}px ${FONT}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('+', w * 0.84, h * 0.094)
    ;['#4f7df0', '#33c3a0', '#ffab3d', '#8f6bf0', '#ff7a8a'].forEach((t, i) => {
      const y = h * (0.2 + i * 0.155)
      pane(c, w * 0.06, y, w * 0.88, h * 0.12, 12, '#f2f5f7')
      pane(c, w * 0.1, y + h * 0.035, h * 0.05, h * 0.05, 30, t)
      pane(c, w * 0.22, y + h * 0.045, w * (0.3 + (i % 3) * 0.08), h * 0.03, 8, '#c3ccd2')
      pane(c, w * 0.78, y + h * 0.035, w * 0.11, h * 0.05, 12, mix(t, '#ffffff', 0.55))
    })
  })
  return {
    root,
    radius: 2.85,
    aim: 1.5,
    tick(t) {
      shield.rotation.y = 0.25 + Math.sin(t * 0.9) * 0.5
      shield.position.y = 1.85 + Math.sin(t * 1.3) * 0.06
      blog.position.y = 1.55 + Math.sin(t * 1.1 + 1) * 0.07
      crud.position.y = 1.55 + Math.sin(t * 1.1 + 2.6) * 0.07
    },
  }
}

/** Heart Disease Predictor */
const heart: Builder = (p) => {
  const root = new Group()
  root.add(tube(1.7, 1.8, 0.26, plastic(p.base), 0, 0.13, 0, 72))
  const s = new Shape()
  s.moveTo(0, -1.15)
  s.bezierCurveTo(-0.5, -0.65, -1.4, -0.15, -1.4, 0.55)
  s.bezierCurveTo(-1.4, 1.1, -1.0, 1.4, -0.62, 1.4)
  s.bezierCurveTo(-0.32, 1.4, -0.1, 1.22, 0, 0.98)
  s.bezierCurveTo(0.1, 1.22, 0.32, 1.4, 0.62, 1.4)
  s.bezierCurveTo(1.0, 1.4, 1.4, 1.1, 1.4, 0.55)
  s.bezierCurveTo(1.4, -0.15, 0.5, -0.65, 0, -1.15)
  const h = extrude(s, 0.35, 0.28, plastic('#ff4d6a', 0.25), 8)
  h.scale.setScalar(0.82)
  h.position.y = 1.55
  root.add(h)
  const pts = [[-1.9, 0], [-1.0, 0], [-0.75, 0.2], [-0.55, -0.16], [-0.25, 0.78], [0.05, -0.55], [0.3, 0.22], [0.5, 0], [1.9, 0]]
  const pulse = solid(new TubeGeometry(new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y, 0)), false, 'catmullrom', 0.08), 160, 0.055, 10), glowing('#eafff6', 0.75), 0, 1.5, 0.62)
  root.add(pulse)
  const bead = ball(0.12, glowing(p.accent, 1.3))
  root.add(bead)
  const path = new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y! + 1.5, 0.62)), false, 'catmullrom', 0.08)
  return {
    root,
    radius: 2.45,
    aim: 1.25,
    tick(t) {
      const beat = (t * 1.1) % 1
      const k = Math.exp(-beat * 9) * 0.09 + Math.exp(-Math.abs(beat - 0.22) * 22) * 0.04
      h.scale.setScalar(0.82 * (1 + k))
      path.getPoint((t * 0.4) % 1, bead.position)
    },
  }
}

/** Education */
const cap: Builder = (p) => {
  const root = new Group()
  root.add(tube(1.7, 1.8, 0.26, plastic(p.base), 0, 0.13, 0, 72))
  const g = new Group()
  g.position.y = 1.5
  const cloth = plastic(p.dark ? '#4b34a0' : '#4a2fb0', 0.5)
  g.add(tube(0.92, 0.84, 0.62, cloth, 0, -0.2, 0, 56))
  const board = box(2.5, 0.12, 2.5, cloth, 0, 0.2, 0, 0.05)
  board.rotation.y = Math.PI / 4
  g.add(board, ball(0.1, plastic('#ffd277'), 0, 0.3, 0))
  const cord = solid(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0.29, 0), new Vector3(0.7, 0.31, 0.45), new Vector3(1.22, 0.24, 0.8), new Vector3(1.3, -0.25, 0.86)]), 48, 0.035, 8), plastic('#ffd277'))
  const tassel = new Group()
  tassel.position.set(1.3, -0.25, 0.86)
  tassel.add(ball(0.1, plastic('#ffc24d')), tube(0.07, 0.15, 0.5, plastic('#ffd277'), 0, -0.3, 0, 20))
  g.add(cord, tassel)
  g.rotation.set(0.16, 0, -0.08)
  root.add(g)
  const roll = new Group()
  roll.position.set(-0.75, 0.46, 0.95)
  roll.rotation.set(0, 0.5, 0)
  roll.add(solid(new CylinderGeometry(0.19, 0.19, 1.25, 32).rotateZ(Math.PI / 2), plastic('#fff6e2', 0.6)), solid(new TorusGeometry(0.2, 0.05, 12, 32).rotateY(Math.PI / 2), plastic('#e8485c')))
  root.add(roll)
  return {
    root,
    radius: 2.3,
    aim: 1.12,
    tick(t) {
      g.position.y = 1.55 + Math.sin(t * 1.2) * 0.09
      g.rotation.y = Math.sin(t * 0.6) * 0.3
      tassel.rotation.z = Math.sin(t * 1.8) * 0.2
    },
  }
}

/** E-commerce web app */
const shop: Builder = (p) => {
  const root = new Group()
  root.add(tube(1.8, 1.9, 0.26, plastic(p.base), 0, 0.13, 0, 72))
  const bag = new Group()
  bag.position.set(0, 1.35, 0)
  bag.add(box(1.75, 1.75, 0.95, plastic(p.accent2, 0.42), 0, 0, 0, 0.14), box(1.78, 0.16, 0.98, plastic(mix(p.accent2, '#04212b', 0.3)), 0, 0.78, 0, 0.06))
  for (const z of [0.3, -0.3]) {
    const m = solid(new TorusGeometry(0.42, 0.06, 14, 40, Math.PI), plastic('#ffffff'), 0, 0.84, z)
    bag.add(m)
  }
  const smile = solid(new TorusGeometry(0.36, 0.055, 12, 36, Math.PI), plastic('#ffffff'), 0, -0.02, 0.48)
  smile.rotation.z = Math.PI
  bag.add(smile)
  root.add(bag)
  const parcel = (x: number, z: number, s: number, ry: number) => {
    const g = new Group()
    g.position.set(x, 0.26 + s / 2, z)
    g.rotation.y = ry
    g.add(box(s, s, s, plastic('#d79a5b', 0.7), 0, 0, 0, 0.03), box(s * 0.22, s + 0.01, s + 0.01, plastic('#f2cf9c', 0.6), 0, 0, 0, 0.01))
    root.add(g)
  }
  parcel(-1.15, 0.6, 0.66, 0.4)
  parcel(1.2, 0.5, 0.54, -0.3)
  const coins = [0, 1, 2].map((i) => {
    const c = new Group()
    c.add(solid(new CylinderGeometry(0.26, 0.26, 0.08, 40).rotateX(Math.PI / 2), plastic('#ffc64f', 0.25)))
    for (const sgn of [1, -1]) {
      const d = decal(0.3, 0.3, word('₹', '#8a5a08', 800, 0.95), 96)
      d.position.z = 0.046 * sgn
      if (sgn < 0) d.rotation.y = Math.PI
      c.add(d)
    }
    root.add(c)
    return { c, a: (i / 3) * Math.PI * 2 }
  })
  return {
    root,
    radius: 2.45,
    aim: 1.3,
    tick(t) {
      bag.position.y = 1.35 + Math.sin(t * 1.3) * 0.05
      bag.rotation.z = Math.sin(t * 1.1) * 0.03
      coins.forEach(({ c, a }, i) => {
        const k = a + t * 0.6
        c.position.set(Math.cos(k) * 1.55, 2.35 + Math.sin(t * 1.4 + i * 2) * 0.16, Math.sin(k) * 0.9)
        c.rotation.y = t * 1.8 + i
      })
    },
  }
}

const BUILD: Record<FigureKind, Builder> = { childcare, migration, chat, campus, angular, heart, cap, shop }

/* ── one renderer for all of them ────────────────────────────────────── */

interface Shared {
  renderer: WebGLRenderer
  env: Texture
  w: number
  h: number
}
let shared: Shared | null = null
let dead = false
const views = new Set<View>()
let raf = 0
let last = 0
const clock = { start: 0 }

function getShared(): Shared | null {
  if (shared || dead) return shared
  try {
    const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(1)
    renderer.setSize(64, 64, false)
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = NeutralToneMapping
    renderer.toneMappingExposure = 0.94
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    renderer.setScissorTest(true)
    const pmrem = new PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      dead = true
      for (const v of [...views]) v.lost()
    })
    shared = { renderer, env, w: 64, h: 64 }
  } catch {
    dead = true
  }
  return shared
}

function frame(now: number) {
  raf = 0
  if (!shared || dead || document.hidden) return
  // 30 a second is plenty for these; while the page scrolls they hold still so scrolling stays smooth
  if (now - last < 32) return kick()
  const scrolling = now < scrollUntil
  last = now
  if (!clock.start) clock.start = now
  let again = false
  let first = false
  for (const v of views) {
    if (!v.ready || (!v.visible && v.drawn)) continue
    if (!v.drawn) {
      // one first draw per frame: several figures arriving together never make one long frame
      if (first) {
        again = true
        continue
      }
      first = true
    }
    if (scrolling && v.drawn) {
      again ||= v.animate
      continue
    }
    v.draw((now - clock.start) / 1000)
    again ||= v.animate && v.visible
  }
  if (again) kick()
}
function kick() {
  if (!raf) raf = requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange', kick)
let scrollUntil = 0
window.addEventListener('scroll', () => (scrollUntil = performance.now() + 140), { passive: true })

const token = (name: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
const FOV = 24

class View {
  visible = false
  ready = false
  drawn = false
  animate: boolean
  private ctx: CanvasRenderingContext2D
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 80)
  private figure!: Figure
  private spin = new Group()
  private w = 0
  private h = 0
  private px = 0
  private py = 0
  private tx = 0
  private ty = 0
  private io: IntersectionObserver
  private ro: ResizeObserver
  private area: HTMLElement

  constructor(
    private canvas: HTMLCanvasElement,
    private kind: FigureKind,
    private tint: [string, string],
    animate: boolean,
    private onLost: () => void,
  ) {
    this.animate = animate
    this.ctx = canvas.getContext('2d')!
    this.area = canvas.parentElement ?? canvas
    const key = new DirectionalLight('#fff4e4', 2.3)
    key.position.set(-2.6, 9, 5)
    key.castShadow = true
    key.shadow.mapSize.set(512, 512)
    key.shadow.radius = 5
    key.shadow.normalBias = 0.03
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 })
    const rim = new DirectionalLight('#bfe9ff', 1.1)
    rim.position.set(5, 4, -5)
    this.scene.add(new HemisphereLight('#ffffff', '#8fa39b', 0.55), key, rim, this.spin)
    this.scene.environment = shared!.env
    const floor = new Mesh(new PlaneGeometry(24, 24), new ShadowMaterial({ opacity: 0.3 }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    floor.name = 'floor'
    this.scene.add(floor)
    this.build()

    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(canvas)
    this.io = new IntersectionObserver(
      (e) => {
        this.visible = e[0]?.isIntersecting ?? false
        if (this.visible) kick()
      },
      { rootMargin: '80px' },
    )
    this.io.observe(canvas)
    shared!.renderer.compileAsync(this.scene, this.camera).catch(() => {}).then(() => {
      this.ready = true
      kick()
    })
    this.area.addEventListener('pointermove', this.onMove, { passive: true })
    this.area.addEventListener('pointerleave', this.onLeave)
    this.resize()
  }

  private onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const r = this.area.getBoundingClientRect()
    this.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
    this.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
    kick()
  }
  private onLeave = () => {
    this.tx = this.ty = 0
  }

  private build() {
    const dark = document.documentElement.getAttribute('data-theme') !== 'light'
    const [a, b] = this.tint
    this.figure = BUILD[this.kind]({
      dark,
      base: mix(dark ? '#2b2545' : '#e4ddf6', a, dark ? 0.14 : 0.1),
      paper: '#ffffff',
      slate: dark ? '#2a2440' : '#352d52',
      accent: token('--accent-lit', '#9c7bff'),
      accent2: token('--accent-2-lit', '#8fadff'),
      a,
      b,
    })
    this.spin.add(this.figure.root)
    this.scene.environmentIntensity = dark ? 0.6 : 0.85
    ;((this.scene.getObjectByName('floor') as Mesh).material as ShadowMaterial).opacity = dark ? 0.38 : 0.14
    this.frameUp()
  }

  private frameUp() {
    if (!this.h || !this.w) return
    const aspect = this.w / this.h
    const v = (FOV * Math.PI) / 360
    const hz = Math.atan(Math.tan(v) * aspect)
    const d = (this.figure.radius * 1.04) / Math.sin(Math.min(v * 1.12, hz))
    const elev = 0.33
    this.camera.aspect = aspect
    this.camera.position.set(0, this.figure.aim + Math.sin(elev) * d, Math.cos(elev) * d)
    this.camera.lookAt(0, this.figure.aim, 0)
    this.camera.updateProjectionMatrix()
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.round(this.canvas.clientWidth * dpr)
    const h = Math.round(this.canvas.clientHeight * dpr)
    if (!w || !h || (w === this.w && h === this.h)) return
    this.drawn = false
    this.w = this.canvas.width = w
    this.h = this.canvas.height = h
    this.frameUp()
    kick()
  }

  draw(t: number) {
    if (!shared || !this.w || !this.h) return
    const { renderer } = shared
    if (this.w > shared.w || this.h > shared.h) {
      shared.w = Math.max(shared.w, this.w)
      shared.h = Math.max(shared.h, this.h)
      renderer.setSize(shared.w, shared.h, false)
    }
    this.px += (this.tx - this.px) * 0.07
    this.py += (this.ty - this.py) * 0.07
    const time = this.animate ? t : 2.4
    this.figure.tick(time)
    this.spin.rotation.set(this.py * 0.1, -0.3 + (this.animate ? Math.sin(t * 0.45) * 0.18 : 0) + this.px * 0.4, 0)
    renderer.setViewport(0, 0, this.w, this.h)
    renderer.setScissor(0, 0, this.w, this.h)
    renderer.render(this.scene, this.camera)
    this.ctx.clearRect(0, 0, this.w, this.h)
    this.drawn = true
    this.ctx.drawImage(renderer.domElement, 0, shared.h - this.h, this.w, this.h, 0, 0, this.w, this.h)
  }

  refresh() {
    this.drawn = false
    this.clear()
    this.build()
    kick()
  }

  private clear() {
    this.spin.remove(this.figure.root)
    this.figure.root.traverse((o: Object3D) => {
      const m = o as Mesh
      if (!m.isMesh) return
      m.geometry.dispose()
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
        ;(mat as MeshBasicMaterial).map?.dispose()
        mat.dispose()
      }
    })
  }

  lost() {
    this.dispose()
    this.onLost()
  }

  dispose() {
    views.delete(this)
    this.io.disconnect()
    this.ro.disconnect()
    this.area.removeEventListener('pointermove', this.onMove)
    this.area.removeEventListener('pointerleave', this.onLeave)
    this.clear()
  }
}

export function mountFigure(canvas: HTMLCanvasElement, kind: FigureKind, tint: [string, string], opts: { animate: boolean; onLost: () => void }): FigureHandle | null {
  if (!getShared() || !canvas.getContext('2d')) return null
  const view = new View(canvas, kind, tint, opts.animate, opts.onLost)
  views.add(view)
  kick()
  return {
    setAnimate(on) {
      view.animate = on
      kick()
    },
    refresh: () => view.refresh(),
    dispose: () => view.dispose(),
  }
}
