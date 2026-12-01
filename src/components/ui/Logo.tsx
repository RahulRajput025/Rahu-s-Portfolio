import { useId } from 'react'

/** The mark: a solid R on a violet tile. */
export function Logo({ size = 36, className = '' }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="6" y1="4" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9a7bff" />
          <stop offset="0.55" stopColor="#6d42e8" />
          <stop offset="1" stopColor="#4a2fb8" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="19" fill={`url(#${id})`} />
      <path d="M23 48V17h11.5a9.75 9.75 0 0 1 0 19.5H23M34.5 36.5 45 48" stroke="#ffffff" strokeWidth="7.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
