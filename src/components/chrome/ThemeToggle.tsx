import { AnimatePresence, motion } from 'motion/react'
import { useRef } from 'react'
import { EASE } from '@/lib/ease'
import { useReducedMotionPref } from '@/lib/motionPrefs'
import { toggleTheme, useTheme } from '@/lib/theme'
import { MoonIcon, SunIcon } from '@/components/ui/Icons'

/** Sun / moon toggle; the new theme is revealed as a circle growing from the button's centre. */
export function ThemeToggle() {
  const theme = useTheme()
  const reduced = useReducedMotionPref()
  const ref = useRef<HTMLButtonElement>(null)
  const dark = theme === 'dark'

  const onClick = () => {
    const r = ref.current?.getBoundingClientRect()
    toggleTheme(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined, reduced)
  }

  return (
    <button ref={ref} type="button" onClick={onClick} aria-label="Dark theme" aria-pressed={dark} title={dark ? 'Switch to the light theme' : 'Switch to the dark theme'} className="icon-btn overflow-hidden active:scale-95">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          aria-hidden="true"
          className="inline-flex"
          initial={reduced ? false : { rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE.outQuart }}
        >
          {dark ? <MoonIcon /> : <SunIcon />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
