import type { Expense, Product, Sale, StockMovement } from '../types'

export type StockStatus = 'ativo' | 'stock-baixo' | 'sem-stock'

export function stockStatus(product: Product): StockStatus {
  if (product.stock <= 0) return 'sem-stock'
  if (product.stock <= product.minStock) return 'stock-baixo'
  return 'ativo'
}

export function isLowStock(product: Product): boolean {
  return stockStatus(product) !== 'ativo'
}

interface MonthBucket {
  key: string
  label: string
  start: Date
  end: Date
}

const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export function lastMonthBuckets(count: number): MonthBucket[] {
  const buckets: MonthBucket[] = []
  const now = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const start = new Date(d.getFullYear(), d.getMonth(), 1)
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1)
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: MONTH_LABELS[d.getMonth()],
      start,
      end,
    })
  }
  return buckets
}

export function sumInRange<T>(
  items: T[],
  getDate: (item: T) => string,
  start: Date,
  end: Date,
  getValue: (item: T) => number,
): number {
  return items.reduce((sum, item) => {
    const t = new Date(getDate(item)).getTime()
    if (t >= start.getTime() && t < end.getTime()) {
      return sum + getValue(item)
    }
    return sum
  }, 0)
}

export function salesInRange(sales: Sale[], start: Date, end: Date): Sale[] {
  return sales.filter((s) => {
    const t = new Date(s.date).getTime()
    return t >= start.getTime() && t < end.getTime()
  })
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24))
}

export function percentChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100
  return ((current - previous) / previous) * 100
}

const CHART_COLORS = ['#91401F', '#A7A36A', '#EFB994', '#38241C', '#C98A5E', '#6E6B45']

export function colorForIndex(i: number): string {
  return CHART_COLORS[i % CHART_COLORS.length]
}

export function categoryBreakdown<T>(
  items: T[],
  getCategory: (item: T) => string,
  getValue: (item: T) => number,
): Array<{ name: string; value: number; percent: number }> {
  const totals = new Map<string, number>()
  let grand = 0
  for (const item of items) {
    const cat = getCategory(item)
    const v = getValue(item)
    totals.set(cat, (totals.get(cat) ?? 0) + v)
    grand += v
  }
  return Array.from(totals.entries())
    .map(([name, value]) => ({ name, value, percent: grand > 0 ? (value / grand) * 100 : 0 }))
    .sort((a, b) => b.value - a.value)
}

export function stockBreakdown(products: Product[]) {
  let emStock = 0
  let stockBaixo = 0
  let semStock = 0
  for (const p of products) {
    const s = stockStatus(p)
    if (s === 'ativo') emStock++
    else if (s === 'stock-baixo') stockBaixo++
    else semStock++
  }
  const total = products.length || 1
  return [
    { name: 'Em Stock', value: emStock, percent: (emStock / total) * 100, color: '#A7A36A' },
    { name: 'Stock Baixo', value: stockBaixo, percent: (stockBaixo / total) * 100, color: '#EFB994' },
    { name: 'Sem Stock', value: semStock, percent: (semStock / total) * 100, color: '#91401F' },
  ]
}

export function topProducts(sales: Sale[], n = 5) {
  const totals = new Map<string, number>()
  for (const sale of sales) {
    for (const item of sale.items) {
      totals.set(item.productName, (totals.get(item.productName) ?? 0) + item.total)
    }
  }
  return Array.from(totals.entries())
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, n)
}

export function monthlyExpenseAverage(expenses: Expense[]): number {
  if (expenses.length === 0) return 0
  const buckets = new Map<string, number>()
  for (const e of expenses) {
    const d = new Date(e.date)
    const key = `${d.getFullYear()}-${d.getMonth()}`
    buckets.set(key, (buckets.get(key) ?? 0) + e.amount)
  }
  const values = Array.from(buckets.values())
  return values.reduce((a, b) => a + b, 0) / values.length
}

export function monthlyStockMovementCount(movements: StockMovement[], type: StockMovement['type']): number {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  return movements.filter((m) => m.type === type && new Date(m.date) >= start).length
}
