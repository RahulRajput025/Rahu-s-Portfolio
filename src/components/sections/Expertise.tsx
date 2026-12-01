import { motion, useInView } from 'motion/react'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { EXPERTISE, TOOLS, type Area, type AreaId } from '@/data/content'
import { Settle, SettleGroup } from '@/components/motion/Settle'
import { useTilt } from '@/components/motion/useTilt'
import { Chip } from '@/components/ui/Chip'
import { SectionHead } from '@/components/ui/SectionHead'
import { AppleIcon, PlayStoreIcon } from '@/components/ui/Icons'

const vars = (v: Record<string, string | number>) => v as CSSProperties
const TONE: Record<AreaId, string> = { frontend: 'var(--accent-2)', mobile: 'var(--accent)', backend: 'var(--accent-2)', motion: 'var(--accent)' }

export default function Expertise() {
  return (
    <section id="expertise" className="section pt-0" aria-labelledby="expertise-title">
      <div className="shell">
        <SectionHead id="expertise-title" eyebrow="Expertise" title="What I *build.*" lead="One engineer from the first screen to the store listing, with the backend in between." />
        <SettleGroup as="ul" className="mt-9 grid gap-5 sm:grid-cols-2 md:mt-11 xl:grid-cols-4" stagger={0.08}>
          {EXPERTISE.map((a) => (
            <AreaCard key={a.id} area={a} />
          ))}
        </SettleGroup>
        <Settle as="p" className="mx-auto mt-7 max-w-[52rem] text-center text-[length:var(--step--1)] text-ink-soft" delay={0.1}>
          <span className="font-semibold text-ink">Also:</span> {TOOLS.join(' · ')}
        </Settle>
      </div>
    </section>
  )
}

function AreaCard({ area: a }: { area: Area }) {
  const ref = useRef<HTMLElement>(null)
  const tilt = useTilt(ref, 3)
  const live = useInView(ref, { margin: '80px 0px' })
  return (
    <Settle as="li" inherit className="h-full" style={{ perspective: 1100 }}>
      <motion.article ref={ref} className="card card-lift xp" style={{ ...tilt, ...vars({ '--c': TONE[a.id], '--tint': TONE[a.id] }) }}>
        <div className="demo" data-live={live} role="img" aria-label={a.demo}>
          <div className="demo-stage" aria-hidden="true">
            {DEMOS[a.id]}
          </div>
        </div>
        <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
          <h3 className="h-card">{a.title}</h3>
          <p className="mt-1.5 text-[length:var(--step--1)] leading-relaxed text-ink-soft">{a.text}</p>
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-4" aria-label={`${a.title} — technologies`}>
            {a.chips.map((c) => (
              <li key={c}>
                <Chip>{c}</Chip>
              </li>
            ))}
          </ul>
        </div>
      </motion.article>
    </Settle>
  )
}

/* ───────────────── live miniatures (decorative; described by the figure label) ───────────────── */

const bars = [46, 72, 58, 88, 64, 94, 70]
const faces = ['var(--c)', 'var(--c)', 'var(--accent-2)', 'var(--accent-2)', 'var(--accent)', 'var(--accent)']

const DEMOS: Record<AreaId, ReactNode> = {
  frontend: (
    <div className="demo-stage fe-stage">
      <div className="fe-frame">
        <div className="fe-app">
          <div className="fe-side">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="fe-main">
            <div className="fe-top">
              <b />
              <i />
            </div>
            <div className="fe-cards">
              <i />
              <i />
              <i />
            </div>
            <div className="fe-chart">
              {bars.map((h, i) => (
                <i key={i} style={vars({ '--h': `${h}%`, '--t': `${i * -0.45}s` })} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  ),
  mobile: (
    <div className="demo-stage mb-stage">
      <span className="mb-store">
        <PlayStoreIcon />
      </span>
      <div className="mb-phone">
        <div className="mb-view">
          <div className="mb-screens">
            <div className="mb-screen">
              <b />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="mb-screen">
              <em />
              <b />
              <i />
              <u />
            </div>
            <div className="mb-screen mb-done">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="24" cy="24" r="21" strokeWidth="3" opacity="0.3" />
                <path d="M14 25l7 7 13-15" strokeWidth="3.5" />
              </svg>
              <b />
            </div>
          </div>
        </div>
      </div>
      <span className="mb-store">
        <AppleIcon />
      </span>
    </div>
  ),
  backend: (
    <div className="demo-stage be-stage">
      <svg viewBox="0 0 240 124" preserveAspectRatio="xMidYMid meet">
        <path className="flow" d="M72 62H92" />
        <path className="flow" d="M148 62C164 62 160 18 178 18" />
        <path className="flow flow-back" d="M148 62H178" />
        <path className="flow" d="M148 62C164 62 160 106 178 106" />
        {[
          { x: 6, y: 46, w: 66, h: 32, t: 'client' },
          { x: 178, y: 4, w: 56, h: 28, t: 'db' },
          { x: 178, y: 48, w: 56, h: 28, t: 'redis' },
          { x: 178, y: 92, w: 56, h: 28, t: 'ws' },
        ].map((n) => (
          <g key={n.t}>
            <rect className="node" x={n.x} y={n.y} width={n.w} height={n.h} rx="8" />
            <text className="node-text" x={n.x + n.w / 2} y={n.y + n.h / 2}>
              {n.t}
            </text>
          </g>
        ))}
        <rect className="node node-hot" x="92" y="40" width="56" height="44" rx="11" />
        <text className="node-text" x="120" y="62">
          API
        </text>
      </svg>
      <div className="be-log">
        <p>
          <b>POST</b>/bookings<em>201</em>
        </p>
        <p>
          <b>WS</b>chat:room<em>sent</em>
        </p>
        <p>
          <b>GET</b>/wallet<em>200</em>
        </p>
      </div>
    </div>
  ),
  motion: (
    <div className="demo-stage mo-stage">
      <div className="mo-graph">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className="ease-path" d="M0,100 C16,0 30,0 100,0" />
        </svg>
        <span className="ease-x">
          <span className="ease-y">
            <i className="ease-dot" />
          </span>
        </span>
      </div>
      <div className="mo-scene">
        <div className="mo-cube">
          {faces.map((f, i) => (
            <i key={i} style={vars({ '--f': f })} />
          ))}
        </div>
      </div>
    </div>
  ),
}
