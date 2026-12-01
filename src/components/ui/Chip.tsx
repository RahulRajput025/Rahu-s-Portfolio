import type { ReactNode } from 'react'

export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'accent' }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-lg border px-2.5 py-1 text-[length:var(--step--2)] font-medium ${
        tone === 'accent' ? 'border-[color-mix(in_oklab,var(--accent)_38%,transparent)] text-accent' : 'border-rule bg-panel text-ink-soft'
      }`}
    >
      {children}
    </span>
  )
}
