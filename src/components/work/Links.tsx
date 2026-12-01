import type { ReactNode } from 'react'
import type { LinkKind, Project } from '@/data/content'
import { AppleIcon, ArrowNE, GitHubIcon, GlobeIcon, PlayStoreIcon } from '@/components/ui/Icons'

const ICON: Record<LinkKind, (p: { width: number; height: number }) => ReactNode> = { site: GlobeIcon, play: PlayStoreIcon, appstore: AppleIcon, github: GitHubIcon }

/** Where the product lives: its site and its store listings, or a note when it is private. */
export function Links({ project: p, plain = false }: { project: Project; plain?: boolean }) {
  return (
    <>
      {p.links.map(({ label, href, kind }) => {
        const Icon = ICON[kind]
        return (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={plain ? 'link-plain' : 'link-pill'} aria-label={`${p.name} — ${label}`}>
            {!plain && <Icon width={16} height={16} />}
            {label}
            {plain && <ArrowNE width={13} height={13} />}
          </a>
        )
      })}
      {p.note && <span className="link-note">{p.note}</span>}
    </>
  )
}
