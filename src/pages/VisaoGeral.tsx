import { AlertTriangle, Leaf, ShoppingCart, Wallet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { DonutChart, DonutLegend } from '../components/ui/DonutChart'
import { PromoBanner } from '../components/ui/PromoBanner'
import { useDb } from '../data/useDb'
import { formatCurrency, formatDate, formatPercent } from '../lib/format'
import {
  isLowStock,
  lastMonthBuckets,
  percentChange,
  stockBreakdown,
  sumInRange,
} from '../lib/metrics'
import { useNavigate } from 'react-router-dom'

export function VisaoGeral() {
  const state = useDb()
  const navigate = useNavigate()
  const buckets = lastMonthBuckets(6)

  const chartData = buckets.map((b) => ({
    label: b.label,
    vendas: sumInRange(state.sales, (s) => s.date, b.start, b.end, (s) => s.total),
  }))

  const now = new Date()
  const currMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const totalSales = state.sales.reduce((s, sale) => s + sale.total, 0)
  const salesThisMonth = sumInRange(state.sales, (s) => s.date, currMonthStart, now, (s) => s.total)
  const salesPrevMonth = sumInRange(
    state.sales,
    (s) => s.date,
    prevMonthStart,
    currMonthStart,
    (s) => s.total,
  )
  const salesTrend = percentChange(salesThisMonth, salesPrevMonth)

  const totalExpenses = state.expenses.reduce((s, e) => s + e.amount, 0)
  const expensesThisMonth = sumInRange(state.expenses, (e) => e.date, currMonthStart, now, (e) => e.amount)
  const expensesPrevMonth = sumInRange(
    state.expenses,
    (e) => e.date,
    prevMonthStart,
    currMonthStart,
    (e) => e.amount,
  )
  const expensesTrend = percentChange(expensesThisMonth, expensesPrevMonth)

  const activeProducts = state.products.filter((p) => p.status === 'ativo')
  const lowStockProducts = state.products.filter(isLowStock)

  const stockData = stockBreakdown(state.products).map((d) => ({
    ...d,
    displayValue: `${Math.round(d.percent)}%`,
  }))

  const recentItems = state.sales
    .slice(0, 8)
    .flatMap((sale) => sale.items.map((item) => ({ sale, item })))
    .slice(0, 6)
    .map(({ sale, item }) => {
      const product = state.products.find((p) => p.id === item.productId)
      return { ...item, date: sale.date, category: product?.category ?? '—' }
    })

  return (
    <Layout title="Dashboard da minha mercearia" description="Bem-vinda de volta! Aqui está o resumo da tua loja.">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={ShoppingCart}
          label="Vendas Totais"
          value={formatCurrency(totalSales)}
          trend={`${formatPercent(salesTrend)} vs. mês anterior`}
          trendPositive={salesTrend >= 0}
        />
        <StatCard
          icon={Wallet}
          label="Despesas Totais"
          value={formatCurrency(totalExpenses)}
          trend={`${formatPercent(expensesTrend)} vs. mês anterior`}
          trendPositive={expensesTrend <= 0}
        />
        <StatCard
          icon={Leaf}
          label="Produtos Ativos"
          value={String(activeProducts.length)}
          trend={`${state.products.length} produtos no total`}
        />
        <StatCard
          icon={AlertTriangle}
          tone="warning"
          label="Stock Baixo"
          value={String(lowStockProducts.length)}
          action={{ label: 'ver produtos', onClick: () => navigate('/produtos') }}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-brown">Vendas nos Últimos 6 Meses</h2>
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
                <Tooltip
                  formatter={(v) => formatCurrency(Number(v))}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E8DCC2' }}
                />
                <Bar dataKey="vendas" fill="#91401F" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h2 className="text-lg font-bold text-brown mb-4">Inventário</h2>
          <DonutChart
            data={stockData}
            centerValue={String(state.products.length)}
            centerLabel="Produtos"
          />
          <div className="mt-4">
            <DonutLegend data={stockData} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-brown">Vendas Recentes</h2>
            <button
              type="button"
              onClick={() => navigate('/vendas')}
              className="text-sm font-medium text-terracotta hover:underline"
            >
              Ver todas →
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-brown/50">
                <th className="font-medium pb-2">Data</th>
                <th className="font-medium pb-2">Produto</th>
                <th className="font-medium pb-2">Categoria</th>
                <th className="font-medium pb-2 text-right">Quantidade</th>
                <th className="font-medium pb-2 text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {recentItems.map((it, i) => (
                <tr key={i} className="border-t border-[#E8DCC2]">
                  <td className="py-2.5 text-brown/70">{formatDate(it.date)}</td>
                  <td className="py-2.5 text-brown font-medium">{it.productName}</td>
                  <td className="py-2.5 text-brown/60">{it.category}</td>
                  <td className="py-2.5 text-right text-brown/70">{it.quantity}</td>
                  <td className="py-2.5 text-right font-semibold text-brown">{formatCurrency(it.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <PromoBanner
          title="Juntos por um futuro mais verde 🌱"
          cta="Saber mais"
          onClick={() => navigate('/definicoes')}
        />
      </div>
    </Layout>
  )
}
