import { useInView } from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { Company } from '@/data/content'
import { useReducedMotionPref } from '@/lib/motionPrefs'
import { Chip } from '@/components/ui/Chip'
import { ArrowRight } from '@/components/ui/Icons'
import { Links } from '@/components/work/Links'
import { Preview } from '@/components/work/Preview'

const vars = (v: Record<string, string | number>) => v as CSSProperties

/** Where slide i stands when `active` is in front: wraps around, mirrored left and right. */
function place(i: number, active: number, n: number) {
  let o = i - active
  if (o > n / 2) o -= n
  if (o < -n / 2) o += n
  const a = Math.abs(o)
  const s = Math.sign(o)
  // one neighbour each side is enough to show depth; the rest wait out of sight
  if (a > 1) return { x: s * 1.02, z: -0.95, ry: -s * 46, hidden: true }
  return { x: s * [0, 0.72][a]!, z: -[0, 0.42][a]!, ry: -s * [0, 36][a]!, hidden: false }
}

/**
 * The company's products on one 3D stage: choose with the tabs, the arrows, a drag or swipe,
 * or by clicking the screen at either side.
 */
export function Showcase({ company: c }: { company: Company }) {
  const list = c.projects
  const n = list.length
  const uid = useId()
  const root = useRef<HTMLDivElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; moved: boolean } | null>(null)
  const [active, setActive] = useState(0)
  const near = useInView(root, { margin: '60px 0px' })
  // once the stage is close, every screen on it loads, so turning to one never shows a blank
  const eager = useInView(root, { once: true, margin: '700px 0px' })
  const reduced = useReducedMotionPref()
  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n])

  // keep the chosen tab in sight where the tabs scroll sideways
  useEffect(() => {
    const d = dock.current
    const t = d?.children[active]
    if (!d || !(t instanceof HTMLElement) || d.scrollWidth <= d.clientWidth) return
    d.scrollTo({ left: t.offsetLeft - (d.clientWidth - t.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' })
  }, [active, reduced])

  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = ((to % n) + n) % n
    go(next)
    ;(dock.current?.children[next] as HTMLElement | undefined)?.focus()
  }
  const onUp = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 44) go(active - Math.sign(dx))
    window.setTimeout(() => (drag.current = null))
  }

  return (
    <div ref={root} className="show" role="group" aria-roledescription="carousel" aria-label={`Products built at ${c.name}`}>
      <div className="show-bar">
        <div ref={dock} className="dock-tabs" role="tablist" aria-label={`Products at ${c.name}`} onKeyDown={onKey}>
          {list.map((p, i) => {
            const on = i === active
            return (
              <button key={p.id} type="button" role="tab" id={`${uid}-t${i}`} aria-selected={on} aria-controls={`${uid}-p${i}`} tabIndex={on ? 0 : -1} className="dock-tab" onClick={() => go(i)}>
                {p.name}
              </button>
            )
          })}
        </div>
        <div className="stage-nav">
          <button type="button" className="stage-btn stage-prev" aria-label={`Previous product at ${c.short}`} onClick={() => go(active - 1)}>
            <ArrowRight width={18} height={18} />
          </button>
          <button type="button" className="stage-btn stage-next" aria-label={`Next product at ${c.short}`} onClick={() => go(active + 1)}>
            <ArrowRight width={18} height={18} />
          </button>
        </div>
      </div>

      <div
        className="stage"
        onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
        onPointerMove={(e) => {
          if (drag.current && Math.abs(e.clientX - drag.current.x) > 10) drag.current.moved = true
        }}
        onPointerUp={onUp}
        onPointerCancel={() => (drag.current = null)}
        onClickCapture={(e) => {
          if (!drag.current?.moved) return
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        <div className="track" aria-hidden="true">
          {list.map((p, i) => {
            const at = place(i, active, n)
            const site = p.links.find((l) => l.kind === 'site')
            const on = i === active
            return (
              <div key={p.id} className="slide" data-on={on} data-hidden={at.hidden} data-live={near && !reduced} style={vars({ '--x': at.x, '--z': at.z, '--ry': `${at.ry}deg` })} onClick={on ? undefined : () => go(i)}>
                <Preview project={p} tint={c.tint} eager={eager} />
                {on && site && <a className="slide-open" href={site.href} target="_blank" rel="noopener noreferrer" tabIndex={-1} draggable={false} title={`Open ${site.label}`} />}
              </div>
            )
          })}
        </div>
      </div>

      <div className="details">
        {list.map((p, i) => {
          const on = i === active
          return (
            <div key={p.id} className="detail" role="tabpanel" id={`${uid}-p${i}`} aria-labelledby={`${uid}-t${i}`} data-on={on} inert={!on}>
              <div>
                <h4 className="h-card">
                  {p.name} <span className="detail-surfaces">{p.surfaces.join(' · ')}</span>
                </h4>
                <p className="mt-1.5 font-medium">{p.what}</p>
                <p className="mt-1 text-[length:var(--step--1)] leading-relaxed text-ink-soft">{p.built}</p>
              </div>
              <div className="detail-foot">
                <ul className="detail-chips" aria-label="Built with">
                  {p.stack.map((t) => (
                    <li key={t}>
                      <Chip>{t}</Chip>
                    </li>
                  ))}
                </ul>
                <div className="detail-links">
                  <Links project={p} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
