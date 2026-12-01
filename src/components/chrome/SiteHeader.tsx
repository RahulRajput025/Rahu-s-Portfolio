import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'
import { NAV, PERSON } from '@/data/content'
import { asset } from '@/lib/asset'
import { EASE } from '@/lib/ease'
import { useMediaQuery, useScrollLock } from '@/lib/hooks'
import { ThemeToggle } from '@/components/chrome/ThemeToggle'
import { MotionSwitch } from '@/components/chrome/MotionSwitch'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { CloseIcon, DocIcon, GitHubIcon, LinkedInIcon, MenuIcon } from '@/components/ui/Icons'

/** Which section crosses the middle band of the viewport (one observer, no scroll work). */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    const top = () => {
      if (window.scrollY < 120) setActive('')
    }
    window.addEventListener('scroll', top, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', top)
    }
  }, [ids])
  return active
}

const IDS = NAV.map((n) => n.id)

export function Header() {
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24))
  const active = useActiveSection(IDS)
  const wide = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const menu = open && !wide
  useScrollLock(menu)

  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  return (
    <header className={`site-header ${scrolled || menu ? 'is-solid' : ''}`}>
      <motion.span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] origin-left" style={{ scaleX: progress, background: 'var(--grad)' }} />
      <div className="shell">
        <motion.div
          className="relative grid h-[68px] grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE.outExpo }}
        >
          <a href="#hero" className="flex min-h-11 items-center gap-2.5 justify-self-start" aria-label={`${PERSON.name} — back to the top`}>
            <Logo size={34} />
            <span className="whitespace-nowrap text-[length:var(--step-0)] font-bold tracking-[-0.03em]">{PERSON.name}</span>
          </a>

          <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
            {NAV.map((n) => {
              const on = active === n.id
              return (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  aria-current={on ? 'true' : undefined}
                  className={`relative inline-flex min-h-11 items-center px-4 text-[length:var(--step--1)] font-semibold transition-colors duration-200 ${on ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
                >
                  {on && <motion.span layoutId="nav-mark" className="absolute inset-x-4 bottom-1 h-[2px] rounded-full bg-accent" transition={{ duration: 0.35, ease: EASE.outExpo }} />}
                  <span className="relative">{n.label}</span>
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-1 justify-self-end">
            <ThemeToggle />
            <span className="hidden sm:block">
              <Button href="#contact" size="sm">
                Let’s talk
              </Button>
            </span>
            <button type="button" className="icon-btn text-ink md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
              {menu ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {menu && (
            <motion.div
              id="mobile-menu"
              className="card glass mb-3 p-3 md:hidden"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE.outExpo }}
            >
              <nav aria-label="Primary (mobile)" className="grid">
                {NAV.map((n, i) => (
                  <motion.a
                    key={n.id}
                    href={`#${n.id}`}
                    onClick={() => setOpen(false)}
                    className="h-card flex min-h-14 items-center rounded-2xl px-4 hover:bg-panel"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, ease: EASE.outExpo, delay: 0.05 + i * 0.04 }}
                  >
                    {n.label}
                  </motion.a>
                ))}
              </nav>
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-rule px-1 pt-3">
                <div className="flex items-center">
                  <a href={PERSON.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="icon-btn">
                    <LinkedInIcon />
                  </a>
                  <a href={PERSON.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="icon-btn">
                    <GitHubIcon />
                  </a>
                  <a href={asset(PERSON.resume)} download aria-label="Download résumé (PDF)" className="icon-btn">
                    <DocIcon />
                  </a>
                </div>
                <MotionSwitch />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
