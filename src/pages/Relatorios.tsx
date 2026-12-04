import { Download, LineChart as LineChartIcon, ShoppingCart, Trophy, Wallet } from 'lucide-react'
import { useState } from 'react'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
} from 'recharts'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Field'
import { DonutChart, DonutLegend } from '../components/ui/DonutChart'
import { PromoBanner } from '../components/ui/PromoBanner'
import { useDb } from '../data/useDb'
import { formatCurrency } from '../lib/format'
import { categoryBreakdown, colorForIndex, lastMonthBuckets, sumInRange, topProducts } from '../lib/metrics'
import { downloadCsv } from '../lib/export'

export function Relatorios() {
  const state = useDb()
  const [period, setPeriod] = useState<'6' | '12'>('6')

  const buckets = lastMonthBuckets(Number(period))
  const financeData = buckets.map((b) => {
    const vendas = sumInRange(state.sales, (s) => s.date, b.start, b.end, (s) => s.total)
    const despesas = sumInRange(state.expenses, (e) => e.date, b.start, b.end, (e) => e.amount)
    return { label: b.label, vendas, despesas, lucro: Number((vendas - despesas).toFixed(2)) }
  })

  const totalSales = sumInRange(
    state.sales,
    (s) => s.date,
    buckets[0].start,
    new Date(),
    (s) => s.total,
  )
  const totalExpenses = sumInRange(
    state.expenses,
    (e) => e.date,
    buckets[0].start,
    new Date(),
    (e) => e.amount,
  )
  const profit = totalSales - totalExpenses
  const salesCount = state.sales.filter((s) => new Date(s.date) >= buckets[0].start).length
  const avgTicket = salesCount > 0 ? totalSales / salesCount : 0

  const byCategory = categoryBreakdown(
    state.sales.flatMap((s) => s.items),
    (item) => state.products.find((p) => p.id === item.productId)?.category ?? 'Outros',
    (item) => item.total,
  ).map((d, i) => ({ ...d, color: colorForIndex(i), displayValue: `${Math.round(d.percent)}%` }))

  const yearBuckets = lastMonthBuckets(6)
  const annualData = yearBuckets.map((b) => ({
    label: b.label,
    total: sumInRange(state.sales, (s) => s.date, b.start, b.end, (s) => s.total),
  }))

  const top5 = topProducts(state.sales, 5)

  function handleExport() {
    downloadCsv(
      `relatorio-raizes-frescas-${new Date().toISOString().slice(0, 10)}.csv`,
      financeData.map((d) => ({
        Mês: d.label,
        Vendas: d.vendas.toFixed(2),
        Despesas: d.despesas.toFixed(2),
        Lucro: d.lucro.toFixed(2),
      })),
    )
  }

  return (
    <Layout title="Relatórios" description="Analisa o desempenho do teu negócio.">
      <div className="flex justify-end gap-2 -mt-1">
        <Select value={period} onChange={(e) => setPeriod(e.target.value as '6' | '12')} className="!w-auto">
          <option value="6">Últimos 6 meses</option>
          <option value="12">Últimos 12 meses</option>
        </Select>
        <Button icon={<Download size={16} />} onClick={handleExport}>
          Exportar Relatório
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={ShoppingCart} label="Vendas Totais" value={formatCurrency(totalSales)} trend="período selecionado" />
        <StatCard icon={Wallet} label="Despesas Totais" value={formatCurrency(totalExpenses)} trend="período selecionado" />
        <StatCard icon={LineChartIcon} label="Lucro" value={formatCurrency(profit)} trendPositive={profit >= 0} trend={profit >= 0 ? 'resultado positivo' : 'resultado negativo'} />
        <StatCard icon={Trophy} label="Ticket Médio" value={formatCurrency(avgTicket)} trend="por venda" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-brown mb-4">Desempenho Financeiro</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={financeData}>
                <CartesianGrid vertical={false} stroke="#E8DCC2" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 12, border: '1px solid #E8DCC2' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="vendas" name="Vendas" fill="#91401F" radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey="despesas" name="Despesas" fill="#EFB994" radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Line type="monotone" dataKey="lucro" name="Lucro" stroke="#A7A36A" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h2 className="text-lg font-bold text-brown mb-4">Vendas por Categoria</h2>
          <DonutChart data={byCategory} centerValue={formatCurrency(totalSales)} centerLabel="Total" />
          <div className="mt-4">
            <DonutLegend data={byCategory} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-brown mb-4">Resumo (últimos 6 meses)</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={annualData}>
                <CartesianGrid vertical={false} stroke="#E8DCC2" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 12, border: '1px solid #E8DCC2' }} />
                <Bar dataKey="total" fill="#A7A36A" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-brown mb-4">Top 5 Produtos</h2>
          <div className="flex flex-col gap-3">
            {top5.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-peach/40 text-sm font-bold text-terracotta">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm font-medium text-brown truncate">{p.name}</span>
                <span className="text-sm font-semibold text-brown">{formatCurrency(p.total)}</span>
              </div>
            ))}
            {top5.length === 0 && <p className="text-sm text-brown/50">Sem vendas registadas.</p>}
          </div>
        </Card>
      </div>

      <PromoBanner
        title={`Crescimento nas vendas este período!`}
        cta="Ver detalhes"
      />
    </Layout>
  )
}
