import { useInView } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { FigureKind } from '@/data/content'
import { isReducedMotion, useReducedMotionPref } from '@/lib/motionPrefs'
import { useTheme } from '@/lib/theme'
import type { FigureHandle } from '@/three/figures'

type NetNavigator = Navigator & { connection?: { saveData?: boolean } }

/**
 * A 3D figure. The three.js chunk is fetched only when a figure comes near the screen; until
 * then, and wherever WebGL or data is not available, a small CSS 3D cube stands in its place.
 */
export function Figure({ kind, tint, alt, eager = false }: { kind: FigureKind; tint: [string, string]; alt: string; eager?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const handle = useRef<FigureHandle | null>(null)
  // on the stage a figure may wait out of sight, so the stage says when it is close (`eager`)
  const seen = useInView(box, { once: true, margin: '600px 0px' })
  const near = seen || eager
  const reduced = useReducedMotionPref()
  const theme = useTheme()
  const [on, setOn] = useState(false)
  const [a, b] = tint

  useEffect(() => {
    const el = canvas.current
    if (!near || !el || (navigator as NetNavigator).connection?.saveData) return
    let gone = false
    import('@/three/figures')
      .then((m) => {
        if (gone) return
        handle.current = m.mountFigure(el, kind, [a, b], { animate: !isReducedMotion(), onLost: () => setOn(false) })
        setOn(!!handle.current)
      })
      .catch(() => {
        /* the cube stays */
      })
    return () => {
      gone = true
      handle.current?.dispose()
      handle.current = null
      setOn(false)
    }
  }, [near, kind, a, b])

  useEffect(() => {
    handle.current?.setAnimate(!reduced)
  }, [reduced])
  useEffect(() => {
    handle.current?.refresh()
  }, [theme])

  return (
    <div ref={box} className="figure" data-on={on} role="img" aria-label={alt} style={{ '--c1': a, '--c2': b } as CSSProperties}>
      <span className="figure-cube" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  )
}
