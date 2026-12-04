import { ArrowRight, Leaf } from 'lucide-react'

export function PromoBanner({
  title,
  cta,
  onClick,
}: {
  title: string
  cta: string
  onClick?: () => void
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#EFE9CE] to-[#DCDFB8] p-6 flex flex-col justify-between min-h-[180px]">
      <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/30" />
      <div className="absolute right-10 bottom-4 h-16 w-16 rounded-full bg-white/20" />
      <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white/70">
        <Leaf size={20} className="text-sage-dark" />
      </span>
      <div className="relative">
        <p className="text-lg font-bold text-[#3F4A1E] leading-snug mb-4">{title}</p>
        <button
          type="button"
          onClick={onClick}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-brown hover:bg-white/90"
        >
          {cta} <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}
