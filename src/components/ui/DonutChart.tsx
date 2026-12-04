import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'

interface DonutDatum {
  name: string
  value: number
  color: string
  displayValue?: string
}

export function DonutChart({
  data,
  centerValue,
  centerLabel,
}: {
  data: DonutDatum[]
  centerValue: string
  centerLabel: string
}) {
  return (
    <div className="relative h-56 w-56 shrink-0 mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="68%"
            outerRadius="100%"
            paddingAngle={data.length > 1 ? 2 : 0}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            isAnimationActive={false}
          >
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-brown">{centerValue}</span>
        <span className="text-xs text-brown/60">{centerLabel}</span>
      </div>
    </div>
  )
}

export function DonutLegend({ data }: { data: DonutDatum[] }) {
  return (
    <div className="flex flex-col gap-3">
      {data.map((d) => (
        <div key={d.name} className="flex items-center gap-2 text-sm">
          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
          <span className="text-brown/80">{d.name}</span>
          <span className="ml-auto font-semibold text-brown">{d.displayValue ?? `${Math.round(d.value)}%`}</span>
        </div>
      ))}
    </div>
  )
}
