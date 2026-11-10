import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: Variant
}) {
  const variantClass =
    variant === 'secondary'
      ? 'pn-btn-secondary'
      : variant === 'ghost'
        ? 'pn-btn-ghost'
        : ''

  return (
    <button className={`pn-btn ${variantClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  )
}
