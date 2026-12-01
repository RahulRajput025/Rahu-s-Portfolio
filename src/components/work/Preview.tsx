import type { CSSProperties } from 'react'
import { SHOTS } from '@/data/shots'
import type { Project } from '@/data/content'
import { asset } from '@/lib/asset'
import { Figure } from '@/components/three/Figure'

const vars = (v: Record<string, string | number>) => v as CSSProperties
const EDGES = [1, 2]
/** height ÷ width of the two windows a capture scrolls inside */
const VIEW = 0.625
const PHONE = 2.1

/**
 * One project on the stage: a thick 3D slab carrying the live site (which scrolls inside its
 * window), three phones, or a 3D figure. Decorative — the words are in the detail panel.
 */
export function Preview({ project: p, tint, eager }: { project: Project; tint: [string, string]; eager: boolean }) {
  const site = p.links.find((l) => l.kind === 'site')
  return (
    <div className="slab">
      {EDGES.map((n) => (
        <i key={n} style={vars({ '--n': n })} />
      ))}
      <div className="slab-face">
        <div className="slab-bar">
          <i />
          <i />
          <i />
          <span>{site?.label ?? p.name}</span>
        </div>
        <div className={`slab-view ${p.preview.kind === 'site' ? '' : 'slab-scene'}`}>
          {p.preview.kind === 'site' && <Capture id={p.id} shape="d" widths={[720, 1100]} sizes="(min-width: 1024px) 540px, 80vw" ratio={SHOTS[p.id]?.desktop ?? 1} view={VIEW} eager={eager} alt={`${p.name} website`} />}
          {p.preview.kind === 'figure' && <Figure kind={p.preview.figure} tint={tint} alt={p.preview.alt} eager={eager} />}
        </div>
      </div>
      {p.preview.kind === 'site' && (
        <div className="slab-phone">
          <div>
            <Capture id={p.id} shape="p" widths={[260, 420]} sizes="110px" ratio={SHOTS[p.id]?.phone ?? 1} view={PHONE} eager={eager} alt={`${p.name} on a phone`} />
          </div>
        </div>
      )}
      {p.preview.kind === 'phones' && (
        <div className="slab-phones">
          {['s2', 's1', 's3'].map((s) => (
            <div key={s} className="slab-phone">
              <div>
                <Capture id={p.id} shape={s} widths={[260, 420]} sizes="(min-width: 1024px) 150px, 24vw" ratio={2.164} view={PHONE} eager={eager} alt={`${p.name} on a phone`} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Capture({ id, shape, widths, sizes, ratio, view, eager, alt }: { id: string; shape: string; widths: [number, number]; sizes: string; ratio: number; view: number; eager: boolean; alt: string }) {
  const src = (w: number) => asset(`shots/${id}-${shape}-${w}.webp`)
  const travel = Math.max(0, 1 - view / ratio)
  return (
    <img
      className="pan"
      src={src(widths[0])}
      srcSet={widths.map((w) => `${src(w)} ${w}w`).join(', ')}
      sizes={sizes}
      alt={alt}
      width={widths[1]}
      height={Math.round(widths[1] * ratio)}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={vars({ '--pan': `${(-travel * 100).toFixed(2)}%`, '--pd': `${Math.max(6, travel * ratio * 7).toFixed(1)}s` })}
    />
  )
}
