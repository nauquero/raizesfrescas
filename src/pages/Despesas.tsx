import { Pencil, Plus, Receipt, ShoppingBasket, Trash2, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Line, LineChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Field'
import { Pagination } from '../components/ui/Pagination'
import { DonutChart, DonutLegend } from '../components/ui/DonutChart'
import { PromoBanner } from '../components/ui/PromoBanner'
import { DespesaModal } from '../components/expenses/DespesaModal'
import { useDb } from '../data/useDb'
import { db } from '../data/db'
import { formatCurrency, formatDate } from '../lib/format'
import { categoryBreakdown, colorForIndex, lastMonthBuckets, monthlyExpenseAverage, percentChange, sumInRange } from '../lib/metrics'
import { EXPENSE_CATEGORIES, type Expense } from '../types'

const PAGE_SIZE = 6

export function Despesas() {
  const state = useDb()
  const [categoryFilter, setCategoryFilter] = useState('')
  const [monthFilter, setMonthFilter] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)

  const buckets = lastMonthBuckets(6)
  const chartData = buckets.map((b) => {
    const thisYear = sumInRange(state.expenses, (e) => e.date, b.start, b.end, (e) => e.amount)
    const lastYearStart = new Date(b.start.getFullYear() - 1, b.start.getMonth(), 1)
    const lastYearEnd = new Date(b.end.getFullYear() - 1, b.end.getMonth(), 1)
    const lastYear = sumInRange(state.expenses, (e) => e.date, lastYearStart, lastYearEnd, (e) => e.amount)
    return { label: b.label, esteAno: thisYear, anoAnterior: lastYear }
  })

  const now = new Date()
  const currMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const total = state.expenses.reduce((s, e) => s + e.amount, 0)
  const thisMonth = sumInRange(state.expenses, (e) => e.date, currMonthStart, now, (e) => e.amount)
  const prevMonth = sumInRange(state.expenses, (e) => e.date, prevMonthStart, currMonthStart, (e) => e.amount)
  const trend = percentChange(thisMonth, prevMonth)

  const byCategory = categoryBreakdown(state.expenses, (e) => e.category, (e) => e.amount).map((d, i) => ({
    ...d,
    color: colorForIndex(i),
    displayValue: `${Math.round(d.percent)}%`,
  }))
  const topCategory = byCategory[0]
  const avgMonthly = monthlyExpenseAverage(state.expenses)

  const filtered = useMemo(() => {
    return state.expenses.filter((e) => {
      if (categoryFilter && e.category !== categoryFilter) return false
      if (monthFilter && !e.date.startsWith(monthFilter)) return false
      return true
    })
  }, [state.expenses, categoryFilter, monthFilter])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(e: Expense) {
    setEditing(e)
    setModalOpen(true)
  }
  function remove(e: Expense) {
    if (confirm(`Eliminar a despesa "${e.description}"?`)) db.removeExpense(e.id)
  }

  return (
    <Layout title="Despesas" description="Acompanha e gere todas as tuas despesas.">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Wallet} label="Total de Despesas" value={formatCurrency(total)} trend="acumulado" />
        <StatCard
          icon={Wallet}
          label="Despesas deste Mês"
          value={formatCurrency(thisMonth)}
          trend={`${trend >= 0 ? '+' : ''}${trend.toFixed(0)}% vs. mês anterior`}
          trendPositive={trend <= 0}
        />
        <StatCard icon={ShoppingBasket} label="Categoria Principal" value={topCategory?.name ?? '—'} trend={topCategory ? `${Math.round(topCategory.percent)}% do total` : ''} />
        <StatCard icon={Receipt} label="Média Mensal" value={formatCurrency(avgMonthly)} trend="últimos meses" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-brown mb-4">Evolução das Despesas</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid vertical={false} stroke="#E8DCC2" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#38241C99', fontSize: 12 }} tickFormatter={(v) => `${v}€`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 12, border: '1px solid #E8DCC2' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="esteAno" name="Este ano" stroke="#91401F" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="anoAnterior" name="Ano anterior" stroke="#A7A36A" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h2 className="text-lg font-bold text-brown mb-4">Despesas por Categoria</h2>
          <DonutChart data={byCategory} centerValue={formatCurrency(total)} centerLabel="Total" />
          <div className="mt-4">
            <DonutLegend data={byCategory} />
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-brown">Últimas Despesas</h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value)
                setPage(1)
              }}
              className="rounded-xl border border-[#E8DCC2] bg-white px-3 py-2 text-sm text-brown"
            />
            <Select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="!w-auto"
            >
              <option value="">Todas as categorias</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Button icon={<Plus size={16} />} onClick={openNew}>
              Adicionar Despesa
            </Button>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-brown/50">
              <th className="font-medium pb-2">Data</th>
              <th className="font-medium pb-2">Descrição</th>
              <th className="font-medium pb-2">Categoria</th>
              <th className="font-medium pb-2 text-right">Valor</th>
              <th className="font-medium pb-2 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((e) => (
              <tr key={e.id} className="border-t border-[#E8DCC2]">
                <td className="py-2.5 text-brown/70">{formatDate(e.date)}</td>
                <td className="py-2.5 font-medium text-brown">{e.description}</td>
                <td className="py-2.5">
                  <Badge tone="neutral">{e.category}</Badge>
                </td>
                <td className="py-2.5 text-right font-semibold text-brown">{formatCurrency(e.amount)}</td>
                <td className="py-2.5">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => openEdit(e)} className="text-brown/50 hover:text-terracotta">
                      <Pencil size={16} />
                    </button>
                    <button type="button" onClick={() => remove(e)} className="text-brown/50 hover:text-[#C0432A]">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-brown/50">
                  Nenhuma despesa encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-brown/50">
            Mostrando {pageItems.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} despesas
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </Card>

      <PromoBanner title="Controla os teus custos e faz a tua loja crescer!" cta="Adicionar Despesa" onClick={openNew} />

      <DespesaModal expense={editing} open={modalOpen} onClose={() => setModalOpen(false)} />
    </Layout>
  )
}
