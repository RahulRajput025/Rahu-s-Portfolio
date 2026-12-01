import { motion, useTransform } from 'motion/react'
import { useRef, type RefObject } from 'react'
import { COMPANIES, HERO, PERSON, type TechIcon } from '@/data/content'
import { asset } from '@/lib/asset'
import { EASE } from '@/lib/ease'
import { useClock } from '@/lib/hooks'
import { useReducedMotionPref } from '@/lib/motionPrefs'
import { Counter } from '@/components/motion/Counter'
import { Rise } from '@/components/motion/Rise'
import { Settle } from '@/components/motion/Settle'
import { useTilt } from '@/components/motion/useTilt'
import { Button } from '@/components/ui/Button'
import { CompanyLogo } from '@/components/ui/CompanyLogo'
import { ArrowDown, DocIcon, GitHubIcon, LinkedInIcon, MobileIcon, NodeIcon, ReactIcon, TsIcon } from '@/components/ui/Icons'

const LEAN = { stiffness: 60, damping: 16 }
const TECH: Record<TechIcon, typeof ReactIcon> = { react: ReactIcon, node: NodeIcon, mobile: MobileIcon, ts: TsIcon }

export default function Hero() {
  const ref = useRef<HTMLElement>(null)

  return (
    <section ref={ref} id="hero" className="hero" aria-labelledby="hero-title">
      <div className="shell hero-body">
        <div className="hero-copy">
          <Settle as="p" className="pill" delay={0.05}>
            <span className="live-dot" aria-hidden="true" />
            {HERO.availability}
          </Settle>
          <Rise as="h1" id="hero-title" text={PERSON.name} className="h-hero mt-5" immediate delay={0.12} />
          <Settle as="p" className="hero-role" delay={0.3}>
            {PERSON.role}
          </Settle>
          <Settle as="p" className="lead mt-5 max-w-[34rem] text-ink-soft max-lg:text-balance" delay={0.46}>
            {HERO.lead}
          </Settle>
          <Settle className="hero-cta" delay={0.56}>
            <Button href="#work" icon={<ArrowDown />}>
              See the work
            </Button>
            <Button href="#contact" variant="secondary">
              Let’s talk
            </Button>
            <span className="flex items-center">
              <a href={PERSON.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="icon-btn">
                <LinkedInIcon />
              </a>
              <a href={PERSON.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="icon-btn">
                <GitHubIcon />
              </a>
              <a href={asset(PERSON.resume)} download aria-label="Download résumé (PDF)" title="Résumé (PDF)" className="icon-btn">
                <DocIcon />
              </a>
            </span>
          </Settle>
          <Settle as="dl" className="hero-stats" delay={0.66}>
            {HERO.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt>{s.label}</dt>
                <dd>
                  <Counter value={s.value} suffix={s.suffix} duration={1.2} />
                </dd>
              </div>
            ))}
          </Settle>
          <Settle as="ul" className="hero-stack" delay={0.7} aria-label="Core stack">
            {HERO.chips.map((c) => {
              const Icon = TECH[c.icon]
              return (
                <li key={c.label}>
                  <Icon />
                  {c.label}
                </li>
              )
            })}
          </Settle>
        </div>

        <div className="hero-art">
          <Portrait scope={ref} />
        </div>
      </div>

      <div className="shell">
        <Settle as="ul" className="cos" delay={0.2} amount={0.1} aria-label="Companies I have worked with">
          {COMPANIES.map((c) => (
            <li key={c.id}>
              <a className="cos-item" href={`#co-${c.id}`}>
                <CompanyLogo company={c} />
                <span className="min-w-0">
                  <strong>{c.short}</strong>
                  <small>
                    {c.periodShort === 'Now' && <span className="live-dot" aria-hidden="true" />}
                    {c.periodShort}
                  </small>
                </span>
              </a>
            </li>
          ))}
        </Settle>
      </div>
    </section>
  )
}

/** The photo in real depth: a studio backdrop behind, the person standing in front of it, head above the edge. */
function Portrait({ scope }: { scope: RefObject<HTMLElement | null> }) {
  const tilt = useTilt(scope, 6, LEAN)
  const clock = useClock(PERSON.timezone, PERSON.timezoneLabel)
  const reduced = useReducedMotionPref()
  const x = useTransform(tilt.rotateY, [-6, 6], [-6, 6])
  const y = useTransform(tilt.rotateX, [-6, 6], [4, -4])

  return (
    <div className="pf">
      <motion.div className="pf-tilt" style={tilt} initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE.outExpo, delay: 0.1 }}>
        <div className="pf-pane" aria-hidden="true" />
        <div className="pf-clip">
          <motion.img
            className="pf-person"
            src={asset('rahul-cut-900.webp')}
            srcSet={`${asset('rahul-cut-560.webp')} 560w, ${asset('rahul-cut-900.webp')} 900w`}
            sizes="(max-width: 639px) 300px, (max-width: 1023px) 350px, 440px"
            width={900}
            height={1125}
            alt="Rahul Rajput"
            fetchPriority="high"
            decoding="async"
            style={{ x, y }}
          />
        </div>
        <p className="pf-bar">
          <span className="live-dot" aria-hidden="true" />
          {PERSON.locationShort}
          {clock ? ` · ${clock}` : ''}
        </p>
      </motion.div>
    </div>
  )
}
