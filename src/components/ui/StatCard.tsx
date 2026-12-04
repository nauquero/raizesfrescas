import type { LucideIcon } from 'lucide-react'
import { Card } from './Card'

interface StatCardProps {
  icon: LucideIcon
  iconBg?: string
  iconColor?: string
  label: string
  value: string
  trend?: string
  trendPositive?: boolean
  tone?: 'default' | 'warning'
  action?: { label: string; onClick: () => void }
}

export function StatCard({
  icon: Icon,
  iconBg = 'bg-peach/40',
  iconColor = 'text-terracotta',
  label,
  value,
  trend,
  trendPositive = true,
  tone = 'default',
  action,
}: StatCardProps) {
  const isWarning = tone === 'warning'
  return (
    <Card
      className={`p-5 flex flex-col gap-3 ${isWarning ? 'bg-[#FBEAE4] border-[#F3C3B0]' : ''}`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${
            isWarning ? 'bg-[#F3C3B0]' : iconBg
          }`}
        >
          <Icon size={20} className={isWarning ? 'text-[#C0432A]' : iconColor} />
        </span>
        <span className={`text-sm font-medium ${isWarning ? 'text-[#C0432A]' : 'text-brown/70'}`}>
          {label}
        </span>
      </div>
      <div className={`text-2xl font-bold ${isWarning ? 'text-[#C0432A]' : 'text-brown'}`}>
        {value}
      </div>
      {trend && !action && (
        <div className={`text-xs font-medium ${trendPositive ? 'text-sage-dark' : 'text-[#C0432A]'}`}>
          {trend}
        </div>
      )}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="text-xs font-medium text-[#C0432A] hover:underline text-left"
        >
          {action.label} →
        </button>
      )}
    </Card>
  )
}
