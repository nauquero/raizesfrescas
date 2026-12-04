// Local data layer for Raízes Frescas.
//
// This mimics the shape of a real backend service layer (Supabase in the
// original spec): each entity collection exposes list/get/create/update/
// remove, state is persisted to localStorage, and subscribers are notified
// on every change so React hooks can re-render. Swapping this module for
// real Supabase calls later should not require changing any page or hook.

import { uid } from '../lib/id'
import {
  buildDefaultSettings,
  buildExpenses,
  buildProducts,
  buildSales,
  buildStockEntries,
  buildSuppliers,
} from './seed'
import type {
  Expense,
  NotificationItem,
  Product,
  Sale,
  StockMovement,
  StoreSettings,
  Supplier,
} from '../types'

const STORAGE_KEY = 'raizes-frescas:db:v1'

interface DbState {
  products: Product[]
  suppliers: Supplier[]
  sales: Sale[]
  stockMovements: StockMovement[]
  expenses: Expense[]
  notifications: NotificationItem[]
  settings: StoreSettings
}

function seedState(): DbState {
  const suppliers = buildSuppliers()
  const products = buildProducts(suppliers)
  const { sales, movements: saleMovements } = buildSales(products)
  const entryMovements = buildStockEntries(products)
  const stockMovements = [...saleMovements, ...entryMovements].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
  const expenses = buildExpenses(suppliers)

  const notifications: NotificationItem[] = [
    {
      id: uid('notif'),
      type: 'stock-baixo',
      title: 'Stock baixo',
      description: 'Vários produtos estão com stock baixo ou esgotados.',
      date: new Date().toISOString(),
      read: false,
    },
    {
      id: uid('notif'),
      type: 'venda',
      title: 'Nova venda registada',
      description: `Venda ${sales[0]?.number ?? ''} registada com sucesso.`,
      date: sales[0]?.date ?? new Date().toISOString(),
      read: false,
    },
    {
      id: uid('notif'),
      type: 'encomenda',
      title: 'Encomenda enviada',
      description: 'Encomenda enviada a um fornecedor.',
      date: new Date(Date.now() - 86400000).toISOString(),
      read: true,
    },
  ]

  return {
    products,
    suppliers,
    sales,
    stockMovements,
    expenses,
    notifications,
    settings: buildDefaultSettings(),
  }
}

function load(): DbState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as DbState
  } catch {
    // fall through to reseed
  }
  const seeded = seedState()
  save(seeded)
  return seeded
}

function save(state: DbState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // storage full / unavailable — state stays in-memory for this session
  }
}

type Listener = () => void

class Database {
  private state: DbState
  private listeners = new Set<Listener>()

  constructor() {
    this.state = load()
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit() {
    save(this.state)
    for (const fn of this.listeners) fn()
  }

  getState(): DbState {
    return this.state
  }

  resetDemoData() {
    this.state = seedState()
    this.emit()
  }

  // --- Products -------------------------------------------------------

  addProduct(input: Omit<Product, 'id' | 'createdAt'>) {
    const product: Product = { ...input, id: uid('prod'), createdAt: new Date().toISOString() }
    this.state = { ...this.state, products: [product, ...this.state.products] }
    this.emit()
    return product
  }

  updateProduct(id: string, patch: Partial<Product>) {
    this.state = {
      ...this.state,
      products: this.state.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }
    this.emit()
  }

  removeProduct(id: string) {
    this.state = { ...this.state, products: this.state.products.filter((p) => p.id !== id) }
    this.emit()
  }

  // --- Suppliers --------------------------------------------------------

  addSupplier(input: Omit<Supplier, 'id' | 'createdAt'>) {
    const supplier: Supplier = { ...input, id: uid('sup'), createdAt: new Date().toISOString() }
    this.state = { ...this.state, suppliers: [supplier, ...this.state.suppliers] }
    this.emit()
    return supplier
  }

  updateSupplier(id: string, patch: Partial<Supplier>) {
    this.state = {
      ...this.state,
      suppliers: this.state.suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }
    this.emit()
  }

  removeSupplier(id: string) {
    this.state = {
      ...this.state,
      suppliers: this.state.suppliers.filter((s) => s.id !== id),
      products: this.state.products.map((p) =>
        p.supplierId === id ? { ...p, supplierId: null } : p,
      ),
    }
    this.emit()
  }

  // --- Sales (creating a sale deducts stock + records movements) --------

  createSale(input: {
    items: Sale['items']
    discount: number
    paymentMethod: Sale['paymentMethod']
  }) {
    // Guard: never let stock go negative implicitly.
    for (const item of input.items) {
      const product = this.state.products.find((p) => p.id === item.productId)
      if (!product) throw new Error('Produto não encontrado')
      if (product.stock < item.quantity) {
        throw new Error(
          `Stock insuficiente para ${product.name} (disponível: ${product.stock})`,
        )
      }
    }

    const date = new Date().toISOString()
    const subtotal = Number(input.items.reduce((sum, it) => sum + it.total, 0).toFixed(2))
    const total = Number((subtotal - input.discount).toFixed(2))
    const number = `V-${String(this.state.sales.length + 2301).padStart(5, '0')}`
    const sale: Sale = {
      id: uid('sale'),
      number,
      date,
      items: input.items,
      subtotal,
      discount: input.discount,
      total,
      paymentMethod: input.paymentMethod,
    }

    const movements: StockMovement[] = input.items.map((it) => ({
      id: uid('mov'),
      date,
      productId: it.productId,
      productName: it.productName,
      type: 'saida',
      quantity: -it.quantity,
      reason: 'Venda',
      supplierId: null,
      saleId: sale.id,
    }))

    const products = this.state.products.map((p) => {
      const sold = input.items.find((it) => it.productId === p.id)
      if (!sold) return p
      const newStock = p.stock - sold.quantity
      return {
        ...p,
        stock: newStock,
        status: p.status,
      }
    })

    const notification: NotificationItem = {
      id: uid('notif'),
      type: 'venda',
      title: 'Nova venda registada',
      description: `Venda ${number} no valor de ${total.toFixed(2)}€.`,
      date,
      read: false,
    }

    this.state = {
      ...this.state,
      sales: [sale, ...this.state.sales],
      stockMovements: [...movements, ...this.state.stockMovements],
      products,
      notifications: [notification, ...this.state.notifications],
    }
    this.emit()
    return sale
  }

  // --- Stock movements (manual entries / exits / adjustments) -----------

  addStockMovement(input: {
    productId: string
    type: StockMovement['type']
    quantity: number
    reason: StockMovement['reason']
    supplierId?: string | null
    allowNegative?: boolean
  }) {
    const product = this.state.products.find((p) => p.id === input.productId)
    if (!product) throw new Error('Produto não encontrado')

    const signedQuantity =
      input.type === 'entrada' ? Math.abs(input.quantity) : -Math.abs(input.quantity)

    const resultingStock = product.stock + signedQuantity
    if (resultingStock < 0 && !input.allowNegative) {
      throw new Error('Esta operação deixaria o stock negativo. Confirma um ajuste autorizado.')
    }

    const movement: StockMovement = {
      id: uid('mov'),
      date: new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      type: input.type,
      quantity: signedQuantity,
      reason: input.reason,
      supplierId: input.supplierId ?? null,
      saleId: null,
    }

    this.state = {
      ...this.state,
      stockMovements: [movement, ...this.state.stockMovements],
      products: this.state.products.map((p) =>
        p.id === product.id ? { ...p, stock: Math.max(0, resultingStock) } : p,
      ),
    }
    this.emit()
    return movement
  }

  // --- Expenses -----------------------------------------------------------

  addExpense(input: Omit<Expense, 'id'>) {
    const expense: Expense = { ...input, id: uid('exp') }
    this.state = { ...this.state, expenses: [expense, ...this.state.expenses] }
    this.emit()
    return expense
  }

  updateExpense(id: string, patch: Partial<Expense>) {
    this.state = {
      ...this.state,
      expenses: this.state.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }
    this.emit()
  }

  removeExpense(id: string) {
    this.state = { ...this.state, expenses: this.state.expenses.filter((e) => e.id !== id) }
    this.emit()
  }

  // --- Settings -------------------------------------------------------

  updateSettings(patch: Partial<StoreSettings>) {
    this.state = { ...this.state, settings: { ...this.state.settings, ...patch } }
    this.emit()
  }

  updateNotificationSettings(patch: Partial<StoreSettings['notifications']>) {
    this.state = {
      ...this.state,
      settings: {
        ...this.state.settings,
        notifications: { ...this.state.settings.notifications, ...patch },
      },
    }
    this.emit()
  }

  // --- Notifications ----------------------------------------------------

  markAllNotificationsRead() {
    this.state = {
      ...this.state,
      notifications: this.state.notifications.map((n) => ({ ...n, read: true })),
    }
    this.emit()
  }
}

export const db = new Database()
export type { DbState }
