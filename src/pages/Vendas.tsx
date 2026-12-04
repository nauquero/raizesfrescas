import { Plus, Receipt, ShoppingBasket, ShoppingCart } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Field'
import { Badge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { DonutChart, DonutLegend } from '../components/ui/DonutChart'
import { PromoBanner } from '../components/ui/PromoBanner'
import { NovaVendaModal } from '../components/sales/NovaVendaModal'
import { SaleDetailModal } from '../components/sales/SaleDetailModal'
import { useDb } from '../data/useDb'
import { formatCurrency, formatDate } from '../lib/format'
import { categoryBreakdown, colorForIndex, lastMonthBuckets, percentChange, sumInRange } from '../lib/metrics'
import type { Sale } from '../types'

const PAGE_SIZE = 8

export function Vendas() {
  const state = useDb()
  const [period, setPeriod] = useState<'6' | '12' | 'ano'>('6')
  const [openNewSale, setOpenNewSale] = useState(false)
  const [detailSale, setDetailSale] = useState<Sale | null>(null)
  const [paymentFilter, setPaymentFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [page, setPage] = useState(1)

  const months = period === '12' ? 12 : 6
  const buckets =
    period === 'ano'
      ? lastMonthBuckets(new Date().getMonth() + 1)
      : lastMonthBuckets(months)

  const chartData = buckets.map((b) => ({
    label: b.label,
    vendas: sumInRange(state.sales, (s) => s.date, b.start, b.end, (s) => s.total),
  }))

  const now = new Date()
  const currMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const totalSales = state.sales.reduce((s, sale) => s + sale.total, 0)
  const salesThisMonth = sumInRange(state.sales, (s) => s.date, currMonthStart, now, (s) => s.total)
  const salesPrevMonth = sumInRange(state.sales, (s) => s.date, prevMonthStart, currMonthStart, (s) => s.total)
  const salesTrend = percentChange(salesThisMonth, salesPrevMonth)

  const countThisMonth = state.sales.filter((s) => new Date(s.date) >= currMonthStart).length
  const countPrevMonth = state.sales.filter(
    (s) => new Date(s.date) >= prevMonthStart && new Date(s.date) < currMonthStart,
  ).length
  const countTrend = percentChange(countThisMonth, countPrevMonth)

  const avgTicket = state.sales.length > 0 ? totalSales / state.sales.length : 0

  const categoryData = categoryBreakdown(
    state.sales.flatMap((s) => s.items),
    (item) => state.products.find((p) => p.id === item.productId)?.category ?? 'Outros',
    (item) => item.total,
  ).map((d, i) => ({ ...d, color: colorForIndex(i), displayValue: `${Math.round(d.percent)}%` }))

  const filtered = useMemo(() => {
    return state.sales.filter((s) => {
      if (paymentFilter && s.paymentMethod !== paymentFilter) return false
      if (dateFilter && !s.date.startsWith(dateFilter)) return false
      return true
    })
  }, [state.sales, paymentFilter, dateFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <Layout title="Vendas" description="Acompanha o desempenho das tuas vendas.">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={ShoppingCart}
          label="Vendas Totais"
          value={formatCurrency(totalSales)}
          trend={`${salesTrend >= 0 ? '+' : ''}${salesTrend.toFixed(0)}% vs. mês anterior`}
          trendPositive={salesTrend >= 0}
        />
        <StatCard
          icon={Receipt}
          label="Número de Vendas"
          value={String(state.sales.length)}
          trend={`${countTrend >= 0 ? '+' : ''}${countTrend.toFixed(0)}% vs. mês anterior`}
          trendPositive={countTrend >= 0}
        />
        <StatCard
          icon={ShoppingBasket}
          label="Ticket Médio"
          value={formatCurrency(avgTicket)}
          trend="média por venda"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-brown">Evolução das Vendas</h2>
            <div className="flex gap-1 rounded-full bg-beige/40 p-1">
              {(['6', '12', 'ano'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    period === p ? 'bg-terracotta text-white' : 'text-brown/60'
                  }`}
                >
                  {p === '6' ? '6 meses' : p === '12' ? '12 meses' : 'Ano atual'}
                </button>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} stroke="#E8DCC2" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#38241C99', fontSize: 12 }}
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 12, border: '1px solid #E8DCC2' }} />
                <Bar dataKey="vendas" fill="#91401F" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h2 className="text-lg font-bold text-brown mb-4">Por Categoria</h2>
          <DonutChart data={categoryData} centerValue={formatCurrency(totalSales)} centerLabel="Total" />
          <div className="mt-4">
            <DonutLegend data={categoryData} />
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-brown">Histórico de Vendas</h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="month"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value)
                setPage(1)
              }}
              className="rounded-xl border border-[#E8DCC2] bg-white px-3 py-2 text-sm text-brown"
            />
            <Select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value)
                setPage(1)
              }}
              className="!w-auto"
            >
              <option value="">Todos os pagamentos</option>
              <option>Dinheiro</option>
              <option>Multibanco</option>
              <option>Outro</option>
            </Select>
            <Button icon={<Plus size={16} />} onClick={() => setOpenNewSale(true)}>
              Nova Venda
            </Button>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-brown/50">
              <th className="font-medium pb-2">Número</th>
              <th className="font-medium pb-2">Data</th>
              <th className="font-medium pb-2">Itens</th>
              <th className="font-medium pb-2">Pagamento</th>
              <th className="font-medium pb-2 text-right">Total</th>
              <th className="font-medium pb-2 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((sale) => (
              <tr key={sale.id} className="border-t border-[#E8DCC2]">
                <td className="py-2.5 font-medium text-brown">{sale.number}</td>
                <td className="py-2.5 text-brown/70">{formatDate(sale.date)}</td>
                <td className="py-2.5 text-brown/60">{sale.items.length} produto(s)</td>
                <td className="py-2.5">
                  <Badge tone="neutral">{sale.paymentMethod}</Badge>
                </td>
                <td className="py-2.5 text-right font-semibold text-brown">{formatCurrency(sale.total)}</td>
                <td className="py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => setDetailSale(sale)}
                    className="text-terracotta text-xs font-medium hover:underline"
                  >
                    Ver detalhes
                  </button>
                </td>
              </tr>
            ))}
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-brown/50">
                  Nenhuma venda encontrada para este filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-brown/50">
            Mostrando {pageItems.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} vendas
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </Card>

      <PromoBanner title="Produtos biológicos, para um futuro mais verde ♡" cta="Saber mais" />

      <NovaVendaModal open={openNewSale} onClose={() => setOpenNewSale(false)} />
      <SaleDetailModal sale={detailSale} onClose={() => setDetailSale(null)} />
    </Layout>
  )
}
