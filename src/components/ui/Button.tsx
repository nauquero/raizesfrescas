import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  icon?: ReactNode
  children: ReactNode
}

const VARIANTS: Record<string, string> = {
  primary: 'bg-terracotta text-white hover:bg-terracotta-dark',
  secondary: 'bg-white border border-[#E8DCC2] text-brown hover:bg-beige/40',
  ghost: 'bg-transparent text-brown/70 hover:bg-beige/40',
  danger: 'bg-[#C0432A] text-white hover:bg-[#A4371F]',
}

export function Button({ variant = 'primary', icon, children, className = '', ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
