import { AlertTriangle, Box, Leaf, Plus, ShoppingCart } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Line, LineChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { PromoBanner } from '../components/ui/PromoBanner'
import { MovimentoModal } from '../components/stock/MovimentoModal'
import { useDb } from '../data/useDb'
import { formatDate } from '../lib/format'
import { isLowStock, monthlyStockMovementCount, stockStatus } from '../lib/metrics'

type Period = '7d' | '30d' | '3m' | '1a'

function buildBuckets(period: Period) {
  const now = new Date()
  if (period === '7d' || period === '30d') {
    const days = period === '7d' ? 7 : 30
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(now)
      d.setDate(d.getDate() - (days - 1 - i))
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate())
      const end = new Date(start)
      end.setDate(end.getDate() + 1)
      return {
        label: `${String(start.getDate()).padStart(2, '0')}/${String(start.getMonth() + 1).padStart(2, '0')}`,
        start,
        end,
      }
    })
  }
  const months = period === '3m' ? 3 : 12
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1)
    const start = new Date(d.getFullYear(), d.getMonth(), 1)
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1)
    const labels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    return { label: labels[d.getMonth()], start, end }
  })
}

export function Stock() {
  const state = useDb()
  const [period, setPeriod] = useState<Period>('30d')
  const [modalOpen, setModalOpen] = useState(false)

  const lowStockProducts = state.products.filter(isLowStock)
  const outOfStock = state.products.filter((p) => p.stock <= 0)
  const organicPct = state.products.length
    ? Math.round((state.products.filter((p) => p.organic).length / state.products.length) * 100)
    : 0
  const entriesThisMonth = monthlyStockMovementCount(state.stockMovements, 'entrada')

  const buckets = useMemo(() => buildBuckets(period), [period])
  const chartData = buckets.map((b) => {
    let entradas = 0
    let saidas = 0
    for (const m of state.stockMovements) {
      const t = new Date(m.date).getTime()
      if (t >= b.start.getTime() && t < b.end.getTime()) {
        if (m.quantity > 0) entradas += m.quantity
        else saidas += Math.abs(m.quantity)
      }
    }
    return { label: b.label, entradas, saidas }
  })

  const alerts = [...lowStockProducts].sort((a, b) => a.stock - b.stock).slice(0, 5)
  const recentMovements = state.stockMovements.slice(0, 8)

  return (
    <Layout title="Stock" description="Controla o teu inventário de forma simples e eficiente.">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Box} label="Total de Produtos" value={String(state.products.length)} trend="no catálogo" />
        <StatCard
          icon={AlertTriangle}
          tone="warning"
          label="Produtos em Stock Baixo"
          value={String(lowStockProducts.length)}
          action={{ label: 'ver alertas', onClick: () => document.getElementById('alertas-stock')?.scrollIntoView({ behavior: 'smooth' }) }}
        />
        <StatCard icon={Leaf} label="Produtos Bio" value={`${organicPct}%`} trend="do catálogo" />
        <StatCard icon={ShoppingCart} label="Entradas este mês" value={String(entriesThisMonth)} trend="movimentos de entrada" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-brown">Movimentação de Stock</h2>
            <div className="flex gap-1 rounded-full bg-beige/40 p-1">
              {([
                ['7d', '7 dias'],
                ['30d', '30 dias'],
                ['3m', '3 meses'],
                ['1a', '1 ano'],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPeriod(value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    period === value ? 'bg-terracotta text-white' : 'text-brown/60'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid vertical={false} stroke="#E8DCC2" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 11 }} interval="preserveStartEnd" />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E8DCC2' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="entradas" name="Entradas" stroke="#A7A36A" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="saidas" name="Saídas" stroke="#91401F" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6" id="alertas-stock">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-brown">Alertas de Stock</h2>
          </div>
          <div className="flex flex-col gap-3">
            {alerts.length === 0 && <p className="text-sm text-brown/50">Sem alertas de stock.</p>}
            {alerts.map((p) => {
              const s = stockStatus(p)
              return (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="text-xl">{p.image}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-brown truncate">{p.name}</p>
                    <p className="text-xs text-brown/50">
                      {p.stock <= 0 ? 'Sem stock' : `Apenas ${p.stock} unidades`}
                    </p>
                  </div>
                  <Badge tone={s === 'sem-stock' ? 'sem-stock' : 'stock-baixo'}>
                    {s === 'sem-stock' ? 'Sem Stock' : 'Stock Baixo'}
                  </Badge>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-brown">Movimentos Recentes</h2>
          <Button icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
            Registar Movimento
          </Button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-brown/50">
              <th className="font-medium pb-2">Data</th>
              <th className="font-medium pb-2">Produto</th>
              <th className="font-medium pb-2">Tipo</th>
              <th className="font-medium pb-2">Quantidade</th>
              <th className="font-medium pb-2">Motivo</th>
            </tr>
          </thead>
          <tbody>
            {recentMovements.map((m) => (
              <tr key={m.id} className="border-t border-[#E8DCC2]">
                <td className="py-2.5 text-brown/70">{formatDate(m.date)}</td>
                <td className="py-2.5 font-medium text-brown">{m.productName}</td>
                <td className="py-2.5">
                  <Badge tone={m.quantity > 0 ? 'entrada' : 'saida'}>
                    {m.quantity > 0 ? 'Entrada' : 'Saída'}
                  </Badge>
                </td>
                <td className={`py-2.5 font-semibold ${m.quantity > 0 ? 'text-sage-dark' : 'text-[#C0432A]'}`}>
                  {m.quantity > 0 ? '+' : ''}
                  {m.quantity}
                </td>
                <td className="py-2.5 text-brown/60">{m.reason}</td>
              </tr>
            ))}
            {outOfStock.length === 0 && recentMovements.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-brown/50">
                  Sem movimentos registados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      <PromoBanner title="Mantém o teu stock sempre em dia! ♡" cta="Adicionar Produto" />

      <MovimentoModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </Layout>
  )
}
