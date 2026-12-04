import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const BASE =
  'w-full rounded-xl border border-[#E8DCC2] bg-white px-3.5 py-2.5 text-sm text-brown placeholder:text-brown/40 focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta'

export function Label({ children }: { children: ReactNode }) {
  return <label className="mb-1.5 block text-sm font-medium text-brown/80">{children}</label>
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={BASE} {...props} />
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${BASE} resize-none`} rows={3} {...props} />
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${BASE} appearance-none bg-no-repeat`} {...props}>
      {props.children}
    </select>
  )
}

export function FormRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
    </div>
  )
}
