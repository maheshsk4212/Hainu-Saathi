import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

const base =
  'inline-flex min-h-tap min-w-tap items-center justify-center gap-2 rounded-button px-4 py-2 text-body font-semibold transition-colors disabled:opacity-50'
const variants: Record<Variant, string> = {
  primary: 'bg-primary-dark text-on-primary active:bg-primary',
  secondary: 'border-2 border-primary bg-surface text-primary-text active:bg-background',
  danger: 'bg-danger text-on-danger active:opacity-90',
  ghost: 'text-text active:bg-border/40',
}

export const buttonClass = (variant: Variant = 'primary', extra = '') =>
  `${base} ${variants[variant]} ${extra}`

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: ReactNode }

export function Button({ variant = 'primary', icon, className = '', children, ...rest }: Props) {
  return (
    <button type="button" className={buttonClass(variant, className)} {...rest}>
      {icon}
      {children}
    </button>
  )
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; icon?: ReactNode }

export function ButtonLink({
  variant = 'primary',
  icon,
  className = '',
  children,
  ...rest
}: LinkProps) {
  return (
    <a className={buttonClass(variant, className)} {...rest}>
      {icon}
      {children}
    </a>
  )
}
