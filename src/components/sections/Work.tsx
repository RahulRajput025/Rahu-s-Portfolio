import { motion, useInView, type Variants } from 'motion/react'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { COMPANIES, EDUCATION, SIDE_PROJECTS, type Company, type FigureKind } from '@/data/content'
import { EASE } from '@/lib/ease'
import { Counter } from '@/components/motion/Counter'
import { Settle } from '@/components/motion/Settle'
import { Figure } from '@/components/three/Figure'
import { CompanyLogo } from '@/components/ui/CompanyLogo'
import { SectionHead } from '@/components/ui/SectionHead'
import { ArrowNE, GitHubIcon } from '@/components/ui/Icons'
import { Links } from '@/components/work/Links'
import { Showcase } from '@/components/work/Showcase'

const vars = (v: Record<string, string | number>) => v as CSSProperties
const VIOLET: [string, string] = ['#9c7bff', '#8fadff']

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE.outExpo } },
}

export default function Work() {
  const [now, lead, ...earlier] = COMPANIES as [Company, Company, ...Company[]]
  const [sideA, sideB] = SIDE_PROJECTS
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="shell">
        <SectionHead id="work-title" eyebrow="Experience & work" title="Where I’ve worked, and what I shipped there." lead="Four companies, newest first. Each product is shown inside the company it was built for." />

        <div className="companies">
          <CompanyPanel company={now}>
            <Showcase company={now} />
          </CompanyPanel>
          <CompanyPanel company={lead}>
            <Showcase company={lead} />
          </CompanyPanel>
          <div className="grid gap-[inherit] lg:grid-cols-2">
          {earlier.map((c) => (
            <CompanyPanel key={c.id} company={c} compact>
              <ul className="duo" aria-label={`Built at ${c.name}`}>
                {c.projects.map((p) => (
                  <li key={p.id} className="vit">
                    {p.preview.kind === 'figure' && (
                      <div className="vit-box">
                        <Figure kind={p.preview.figure} tint={c.tint} alt={p.preview.alt} />
                      </div>
                    )}
                    <div className="vit-body">
                      <h4 className="font-bold tracking-[-0.02em]">{p.name}</h4>
                      <p className="mt-1 text-[length:var(--step--1)] leading-snug text-ink-soft">
                        {p.what} {p.built}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-x-4 pt-2">
                        {p.links.length > 0 ? <Links project={p} plain /> : <span className="link-note mono">{p.stack.join(' · ')}</span>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </CompanyPanel>
          ))}
          </div>
        </div>

        <ul className="mt-[clamp(1.25rem,2vw,1.75rem)] grid gap-5 md:grid-cols-3 lg:gap-6">
          <Plain figure={sideA.figure} alt={sideA.alt} label="Side project" title={sideA.name} text={sideA.what} href={sideA.href} />
          <Plain figure={EDUCATION.figure} alt={EDUCATION.alt} label={`Education · ${EDUCATION.period}`} title={EDUCATION.degree} text={EDUCATION.school} delay={0.08}>
            <span className="h-card text-accent">
              <Counter value={EDUCATION.cgpa} decimals={2} duration={1.3} />
            </span>
            <span className="mono-label">CGPA</span>
          </Plain>
          <Plain figure={sideB.figure} alt={sideB.alt} label="Side project" title={sideB.name} text={sideB.what} href={sideB.href} delay={0.16} />
        </ul>
      </div>
    </section>
  )
}

/** Everything a company owns, inside one frame lit by that company's colours. */
function CompanyPanel({ company: c, compact = false, children }: { company: Company; compact?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.08 })
  return (
    // the anchor stays still while the panel rises into it, so links land in the right place
    <div id={`co-${c.id}`} className="company-anchor">
      <motion.article ref={ref} className="company" style={vars({ '--c1': c.tint[0], '--c2': c.tint[1] })} variants={rise} initial="hidden" animate={inView ? 'show' : 'hidden'} aria-labelledby={`co-${c.id}-name`}>
        <header className={`company-head ${compact ? 'is-compact' : ''}`}>
          <CompanyLogo company={c} />
          <div className="min-w-0">
            <h3 id={`co-${c.id}-name`} className={compact ? 'h-card' : 'h-sub'}>
              {c.url ? (
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="group transition-colors duration-200 hover:text-accent focus-visible:text-accent">
                  {c.name}
                  <ArrowNE width={15} height={15} className="ml-1.5 !inline-block text-ink-mute" />
                </a>
              ) : (
                c.name
              )}
            </h3>
            <p className="company-role">{c.role}</p>
          </div>
          <p className="company-meta">
            <b>
              {c.periodShort === 'Now' && <i className="live-dot" aria-hidden="true" />}
              {c.period}
            </b>
            <span>{c.place}</span>
          </p>
        </header>
        <p className={`company-summary ${compact ? 'text-[length:var(--step--1)]' : ''}`}>{c.summary}</p>
        {children}
        <p className="company-owner">{c.owner}</p>
      </motion.article>
    </div>
  )
}

function Plain({ figure, alt, label, title, text, href, delay = 0, children }: { figure: FigureKind; alt: string; label: string; title: string; text: string; href?: string; delay?: number; children?: ReactNode }) {
  const inner = (
    <>
      <div className="plain-box">
        <Figure kind={figure} tint={VIOLET} alt={alt} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[length:var(--step--1)] font-semibold text-accent">{label}</p>
        <h3 className="h-card mt-1 !text-[length:var(--step-1)]">{title}</h3>
        <p className="mt-1.5 text-[length:var(--step--1)] text-ink-soft">{text}</p>
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          {children}
          {href && (
            <span className="inline-flex items-center gap-2 text-[length:var(--step--1)] font-semibold transition-colors duration-200 group-hover:text-accent">
              <GitHubIcon width={15} height={15} />
              View on GitHub
            </span>
          )}
        </div>
      </div>
    </>
  )
  return (
    <Settle as="li" delay={delay}>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="card card-lift group plain">
          {inner}
        </a>
      ) : (
        <div className="card plain">{inner}</div>
      )}
    </Settle>
  )
}
