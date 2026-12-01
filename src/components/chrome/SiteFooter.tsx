import { PERSON } from '@/data/content'
import { asset } from '@/lib/asset'
import { useReducedMotionPref } from '@/lib/motionPrefs'
import { MotionSwitch } from '@/components/chrome/MotionSwitch'
import { Logo } from '@/components/ui/Logo'
import { ArrowUp, DocIcon, GitHubIcon, LinkedInIcon } from '@/components/ui/Icons'

export function Footer() {
  const reduced = useReducedMotionPref()
  const toTop = () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  return (
    <footer id="site-footer" className="border-t border-rule">
      <div className="shell grid items-center justify-items-center gap-5 py-7 text-[length:var(--step--1)] text-ink-soft md:grid-cols-[1fr_auto_1fr]">
        <a href="#hero" className="inline-flex min-h-11 items-center gap-2.5 md:justify-self-start" aria-label={`${PERSON.name} — back to the top`}>
          <Logo size={34} />
          <span>
            © {new Date().getFullYear()} {PERSON.name}
          </span>
        </a>
        <div className="flex items-center">
          <a href={PERSON.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="icon-btn">
            <LinkedInIcon width={18} height={18} />
          </a>
          <a href={PERSON.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="icon-btn">
            <GitHubIcon width={18} height={18} />
          </a>
          <a href={asset(PERSON.resume)} download aria-label="Download résumé (PDF)" className="icon-btn">
            <DocIcon width={18} height={18} />
          </a>
        </div>
        <div className="flex items-center gap-5 md:justify-self-end">
          <MotionSwitch />
          <button type="button" onClick={toTop} aria-label="Back to top" title="Back to top" className="icon-btn border border-rule-strong">
            <ArrowUp width={18} height={18} />
          </button>
        </div>
      </div>
    </footer>
  )
}
