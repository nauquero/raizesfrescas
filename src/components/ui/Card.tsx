import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`rounded-2xl bg-[#FBF6EE] border border-[#E8DCC2] shadow-[0_2px_10px_rgba(56,36,28,0.05)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
