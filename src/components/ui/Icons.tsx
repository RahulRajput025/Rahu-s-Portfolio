import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const line = (p: P): P => ({ width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, ...p })

export const LinkedInIcon = (p: P) => (
  <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path
      fill="currentColor"
      d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
    />
  </svg>
)
export const GitHubIcon = (p: P) => (
  <svg width={20} height={20} viewBox="0 0 16 16" aria-hidden="true" {...p}>
    <path
      fill="currentColor"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
    />
  </svg>
)
export const PlayStoreIcon = (p: P) => (
  <svg width={16} height={16} viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path fill="currentColor" d="M3.6 2.2 13.4 12l-9.8 9.8c-.4-.2-.6-.7-.6-1.2V3.4c0-.5.2-1 .6-1.2Zm11.3 8.3L5.3 1l11.4 6.6-1.8 2.9Zm0 3 1.8 2.9L5.3 23l9.6-9.5Zm1.4-1.5 2.4-1.4c1-.6 1-1.6 0-2.2l-2.4-1.4L14 12l2.3 0Z" />
  </svg>
)
export const AppleIcon = (p: P) => (
  <svg width={16} height={16} viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.2 1-4.1 2.5-1.8 3.1-.5 7.6 1.3 10.1.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.3.8 1.4 0 2.3-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.9-1.1-2.9-4.4ZM13.9 5.2c.7-.8 1.2-2 1-3.2-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.9-1.4Z" />
  </svg>
)

export const GlobeIcon = (p: P) => (
  <svg {...line({ width: 16, height: 16, ...p })}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </svg>
)
export const ArrowNE = (p: P) => (
  <svg {...line(p)}>
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
)
export const ArrowDown = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 4v16M6 14l6 6 6-6" />
  </svg>
)
export const ArrowUp = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 20V4M6 10l6-6 6 6" />
  </svg>
)
export const ArrowRight = (p: P) => (
  <svg {...line(p)}>
    <path d="M4 12h16M14 6l6 6-6 6" />
  </svg>
)
export const SendIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" />
  </svg>
)
export const DocIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M7 3h7l5 5v13H7z" />
    <path d="M14 3v5h5M10 13h6M10 17h6" />
  </svg>
)
export const CheckIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M4 12.5 9.5 18 20 6" />
  </svg>
)
export const MenuIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)
export const CloseIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
export const SunIcon = (p: P) => (
  <svg {...line(p)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
  </svg>
)
export const MoonIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z" />
  </svg>
)

export const PauseIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M9 6v12M15 6v12" />
  </svg>
)
export const PlayIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M8 5.5v13l10-6.5Z" />
  </svg>
)
export const ShieldIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="M12 3 5 5.6v5.2c0 4.5 2.9 8.3 7 10.2 4.1-1.9 7-5.7 7-10.2V5.6Z" />
    <path d="m9 11.8 2.2 2.2 3.9-4" />
  </svg>
)

/* the four technologies floating around the portrait */
export const ReactIcon = (p: P) => (
  <svg {...line({ strokeWidth: 1.4, ...p })}>
    <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
    <ellipse cx="12" cy="12" rx="10" ry="4" />
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
  </svg>
)
export const NodeIcon = (p: P) => (
  <svg {...line(p)}>
    <path d="m12 2.6 8.2 4.7v9.4L12 21.4l-8.2-4.7V7.3Z" />
    <path d="M9.6 10v4.6c0 1-.6 1.5-1.6 1.5M15.6 10.6c-2.6-1.1-3.9 1.4-1.6 1.9 2.4.5 1.8 3.3-1.2 2.2" />
  </svg>
)
export const TsIcon = (p: P) => (
  <svg {...line(p)}>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="M6.5 11h5M9 11v6M17 11.6c-2.9-1.3-4.2 1.6-1.7 2.2 2.6.6 1.9 3.9-1.5 2.6" />
  </svg>
)
export const MobileIcon = (p: P) => (
  <svg {...line(p)}>
    <rect x="7" y="2.5" width="10" height="19" rx="2.8" />
    <path d="M10.6 5.4h2.8M11 18.4h2" />
  </svg>
)
