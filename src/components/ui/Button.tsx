import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { SwapLabel } from '@/components/motion/Swap'

interface BaseProps {
  variant?: 'primary' | 'secondary'
  size?: 'md' | 'sm'
  icon?: ReactNode
  className?: string
  children: string
  /** masked label swap on hover */
  swap?: boolean
}
type AnchorProps = BaseProps & { href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'children' | 'href'>
type NativeProps = BaseProps & { href?: undefined } & Omit<ComponentPropsWithoutRef<'button'>, 'children'>
export type ButtonProps = AnchorProps | NativeProps

const base =
  'group btn-press inline-flex items-center justify-center gap-2.5 rounded-[12px] font-semibold select-none whitespace-nowrap transition-[background-color,color,border-color] duration-200 ease-[var(--ease-out-quart)]'
const sizes = {
  md: 'min-h-12 px-6 text-[length:var(--step-0)]',
  sm: 'min-h-11 px-5 text-[length:var(--step--1)]',
}
const variants = {
  primary: 'btn-primary',
  secondary: 'border border-rule-strong bg-raise text-ink hover:border-accent hover:text-accent',
}

/** Pill button: <a> when `href` is given, otherwise <button>. Labels are strings so they can swap. */
export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', icon, className = '', children, swap = false, ...rest } = props
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`
  const inner = (
    <>
      {swap ? <SwapLabel>{children}</SwapLabel> : <span>{children}</span>}
      {icon && <span className="inline-flex shrink-0 transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 [&>svg]:h-[18px] [&>svg]:w-[18px]">{icon}</span>}
    </>
  )
  if (rest.href !== undefined) {
    return (
      <a className={cls} {...(rest as ComponentPropsWithoutRef<'a'>)}>
        {inner}
      </a>
    )
  }
  const { type, ...native } = rest as ComponentPropsWithoutRef<'button'>
  return (
    <button type={type ?? 'button'} className={cls} {...native}>
      {inner}
    </button>
  )
}
