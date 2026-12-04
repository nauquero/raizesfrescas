import type { ReactNode } from 'react'

type BadgeTone = 'ativo' | 'inativo' | 'stock-baixo' | 'sem-stock' | 'entrada' | 'saida' | 'neutral'

const TONES: Record<BadgeTone, string> = {
  ativo: 'bg-[#E3E6CB] text-[#5C5A2E]',
  inativo: 'bg-[#F3C3B0] text-[#8A3A22]',
  'stock-baixo': 'bg-[#F7DDB0] text-[#8A5A14]',
  'sem-stock': 'bg-[#F3C3B0] text-[#8A3A22]',
  entrada: 'bg-[#E3E6CB] text-[#5C5A2E]',
  saida: 'bg-[#F3C3B0] text-[#8A3A22]',
  neutral: 'bg-beige text-brown/70',
}

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${TONES[tone]}`}
    >
      {(tone === 'ativo' || tone === 'entrada') && <span className="h-1.5 w-1.5 rounded-full bg-[#6B7A2E]" />}
      {(tone === 'inativo' || tone === 'sem-stock' || tone === 'saida') && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#C0432A]" />
      )}
      {tone === 'stock-baixo' && <span className="h-1.5 w-1.5 rounded-full bg-[#C98A14]" />}
      {children}
    </span>
  )
}
