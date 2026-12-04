// Domain types for Raízes Frescas store management app.
// Mirrors the intended Supabase schema so the local data layer can be
// swapped for a real database later without touching the UI layer.

export type ProductCategory =
  | 'Frutas'
  | 'Legumes'
  | 'Hortícolas'
  | 'Cereais'
  | 'Bebidas'
  | 'Mercearia Biológica'
  | 'Snacks'
  | 'Outros'

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Frutas',
  'Legumes',
  'Hortícolas',
  'Cereais',
  'Bebidas',
  'Mercearia Biológica',
  'Snacks',
  'Outros',
]

export type ProductStatus = 'ativo' | 'inativo'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  image: string
  purchasePrice: number
  salePrice: number
  stock: number
  minStock: number
  organic: boolean
  supplierId: string | null
  status: ProductStatus
  createdAt: string
}

export interface Supplier {
  id: string
  name: string
  category: string
  email: string
  phone: string
  status: 'ativo' | 'inativo'
  lastOrderAt: string | null
  createdAt: string
}

export interface SupplierOrderItem {
  productId: string
  quantity: number
  unitCost: number
}

export interface SupplierOrder {
  id: string
  supplierId: string
  date: string
  items: SupplierOrderItem[]
  total: number
}

export type PaymentMethod = 'Dinheiro' | 'Multibanco' | 'Outro'

export interface SaleItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Sale {
  id: string
  number: string
  date: string
  items: SaleItem[]
  subtotal: number
  discount: number
  total: number
  paymentMethod: PaymentMethod
}

export type StockMovementType = 'entrada' | 'saida' | 'ajuste'
export type StockMovementReason =
  | 'Compra ao fornecedor'
  | 'Venda'
  | 'Ajuste de inventário'
  | 'Quebra/Perda'
  | 'Devolução'

export interface StockMovement {
  id: string
  date: string
  productId: string
  productName: string
  type: StockMovementType
  quantity: number
  reason: StockMovementReason
  supplierId: string | null
  saleId: string | null
}

export type ExpenseCategory =
  | 'Compras'
  | 'Renda'
  | 'Energia e Água'
  | 'Salários'
  | 'Transporte'
  | 'Manutenção'
  | 'Serviços'
  | 'Outras'

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Compras',
  'Renda',
  'Energia e Água',
  'Salários',
  'Transporte',
  'Manutenção',
  'Serviços',
  'Outras',
]

export interface Expense {
  id: string
  date: string
  description: string
  category: ExpenseCategory
  amount: number
  supplierId: string | null
  notes: string | null
}

export interface NotificationItem {
  id: string
  type: 'stock-baixo' | 'venda' | 'encomenda' | 'sistema'
  title: string
  description: string
  date: string
  read: boolean
}

export interface StoreSettings {
  name: string
  tagline: string
  address: string
  email: string
  phone: string
  language: 'Português'
  currency: 'EUR'
  timezone: 'Europe/Lisbon'
  notifications: {
    lowStock: boolean
    newSales: boolean
    newOrders: boolean
    monthlyEmail: boolean
  }
}
