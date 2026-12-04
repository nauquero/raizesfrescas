import { uid } from '../lib/id'
import type {
  Expense,
  ExpenseCategory,
  Product,
  ProductCategory,
  Sale,
  SaleItem,
  StockMovement,
  StoreSettings,
  Supplier,
} from '../types'

function daysAgoIso(days: number, hour = 10, minute = 0): string {
  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// ---------------------------------------------------------------------------
// Suppliers
// ---------------------------------------------------------------------------

interface SupplierSeed {
  name: string
  category: string
  email: string
  phone: string
  status: 'ativo' | 'inativo'
  daysSinceOrder: number
}

const SUPPLIER_SEEDS: SupplierSeed[] = [
  { name: 'BioVerde', category: 'Produtos Bio', email: 'geral@bioverde.pt', phone: '+351 912 000 001', status: 'ativo', daysSinceOrder: 6 },
  { name: 'Frutália', category: 'Frutas e Legumes', email: 'geral@frutalia.pt', phone: '+351 912 000 002', status: 'ativo', daysSinceOrder: 19 },
  { name: 'Horta & Vida', category: 'Hortícolas', email: 'geral@hortavida.pt', phone: '+351 912 000 003', status: 'ativo', daysSinceOrder: 24 },
  { name: 'Grão Natural', category: 'Cereais e Grãos', email: 'geral@graonatural.pt', phone: '+351 912 000 004', status: 'ativo', daysSinceOrder: 31 },
  { name: 'EcoFoods', category: 'Produtos Bio', email: 'geral@ecofoods.pt', phone: '+351 912 000 005', status: 'inativo', daysSinceOrder: 45 },
  { name: 'Apícola Serra', category: 'Mel e Apicultura', email: 'geral@apicolaserra.pt', phone: '+351 912 000 006', status: 'ativo', daysSinceOrder: 12 },
  { name: 'Padaria do Vale', category: 'Padaria e Snacks', email: 'geral@padariadovale.pt', phone: '+351 912 000 007', status: 'ativo', daysSinceOrder: 9 },
  { name: 'Mar & Terra Bio', category: 'Mercearia Biológica', email: 'geral@marterrabio.pt', phone: '+351 912 000 008', status: 'ativo', daysSinceOrder: 16 },
]

export function buildSuppliers(): Supplier[] {
  return SUPPLIER_SEEDS.map((s) => ({
    id: uid('sup'),
    name: s.name,
    category: s.category,
    email: s.email,
    phone: s.phone,
    status: s.status,
    lastOrderAt: daysAgoIso(s.daysSinceOrder),
    createdAt: daysAgoIso(300 + randInt(0, 60)),
  }))
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

interface ProductSeed {
  name: string
  category: ProductCategory
  image: string
  purchasePrice: number
  salePrice: number
  stock: number
  minStock: number
  organic: boolean
}

const EMOJI: Record<ProductCategory, string> = {
  Frutas: '🍎',
  Legumes: '🥕',
  Hortícolas: '🥬',
  Cereais: '🌾',
  Bebidas: '🥤',
  'Mercearia Biológica': '🍯',
  Snacks: '🍫',
  Outros: '🧺',
}

const PRODUCT_SEEDS: ProductSeed[] = [
  // Frutas
  { name: 'Maçã Fuji', category: 'Frutas', image: '🍎', purchasePrice: 1.1, salePrice: 1.99, stock: 52, minStock: 15, organic: false },
  { name: 'Banana Bio', category: 'Frutas', image: '🍌', purchasePrice: 0.9, salePrice: 1.69, stock: 40, minStock: 15, organic: true },
  { name: 'Laranja do Algarve', category: 'Frutas', image: '🍊', purchasePrice: 0.95, salePrice: 1.79, stock: 35, minStock: 15, organic: true },
  { name: 'Morango Bio', category: 'Frutas', image: '🍓', purchasePrice: 1.8, salePrice: 2.99, stock: 14, minStock: 10, organic: true },
  { name: 'Pêra Rocha', category: 'Frutas', image: '🍐', purchasePrice: 1.0, salePrice: 1.89, stock: 28, minStock: 12, organic: false },
  { name: 'Abacate Bio', category: 'Frutas', image: '🥑', purchasePrice: 1.6, salePrice: 2.99, stock: 5, minStock: 10, organic: true },
  // Legumes
  { name: 'Cenoura Bio', category: 'Legumes', image: '🥕', purchasePrice: 0.6, salePrice: 1.29, stock: 44, minStock: 15, organic: true },
  { name: 'Batata Doce', category: 'Legumes', image: '🍠', purchasePrice: 0.7, salePrice: 1.49, stock: 38, minStock: 15, organic: false },
  { name: 'Courgette Bio', category: 'Legumes', image: '🥒', purchasePrice: 0.75, salePrice: 1.59, stock: 22, minStock: 12, organic: true },
  { name: 'Pimento Vermelho', category: 'Legumes', image: '🫑', purchasePrice: 1.1, salePrice: 2.1, stock: 19, minStock: 10, organic: false },
  { name: 'Cebola Roxa', category: 'Legumes', image: '🧅', purchasePrice: 0.5, salePrice: 1.09, stock: 50, minStock: 15, organic: false },
  // Hortícolas
  { name: 'Espinafres Frescos', category: 'Hortícolas', image: '🥬', purchasePrice: 0.85, salePrice: 1.5, stock: 18, minStock: 12, organic: true },
  { name: 'Alface Bio', category: 'Hortícolas', image: '🥗', purchasePrice: 0.6, salePrice: 1.19, stock: 26, minStock: 12, organic: true },
  { name: 'Tomate Cherry', category: 'Hortícolas', image: '🍅', purchasePrice: 1.3, salePrice: 2.39, stock: 8, minStock: 10, organic: true },
  { name: 'Brócolos Bio', category: 'Hortícolas', image: '🥦', purchasePrice: 1.0, salePrice: 1.89, stock: 21, minStock: 12, organic: true },
  { name: 'Rúcula Bio', category: 'Hortícolas', image: '🌿', purchasePrice: 0.7, salePrice: 1.39, stock: 15, minStock: 10, organic: true },
  // Cereais
  { name: 'Quinoa Real', category: 'Cereais', image: '🌾', purchasePrice: 2.4, salePrice: 3.9, stock: 0, minStock: 8, organic: true },
  { name: 'Aveia em Flocos', category: 'Cereais', image: '🥣', purchasePrice: 1.6, salePrice: 2.99, stock: 30, minStock: 10, organic: true },
  { name: 'Granola Artesanal', category: 'Cereais', image: '🫙', purchasePrice: 2.5, salePrice: 4.5, stock: 6, minStock: 10, organic: false },
  { name: 'Arroz Integral Bio', category: 'Cereais', image: '🍚', purchasePrice: 1.3, salePrice: 2.49, stock: 34, minStock: 12, organic: true },
  { name: 'Trigo Sarraceno', category: 'Cereais', image: '🌾', purchasePrice: 1.9, salePrice: 3.3, stock: 16, minStock: 8, organic: true },
  // Bebidas
  { name: 'Kombucha Bio', category: 'Bebidas', image: '🧋', purchasePrice: 1.9, salePrice: 3.5, stock: 24, minStock: 12, organic: true },
  { name: 'Chá Verde Bio', category: 'Bebidas', image: '🍵', purchasePrice: 1.8, salePrice: 3.5, stock: 20, minStock: 10, organic: true },
  { name: 'Sumo de Maçã Bio', category: 'Bebidas', image: '🧃', purchasePrice: 1.5, salePrice: 2.89, stock: 27, minStock: 10, organic: true },
  { name: 'Água de Coco', category: 'Bebidas', image: '🥥', purchasePrice: 1.2, salePrice: 2.29, stock: 31, minStock: 12, organic: false },
  { name: 'Leite de Aveia', category: 'Bebidas', image: '🥛', purchasePrice: 1.3, salePrice: 2.49, stock: 18, minStock: 10, organic: true },
  // Mercearia Biológica
  { name: 'Azeite Virgem Extra', category: 'Mercearia Biológica', image: '🫒', purchasePrice: 4.5, salePrice: 7.9, stock: 17, minStock: 8, organic: true },
  { name: 'Mel Puro', category: 'Mercearia Biológica', image: '🍯', purchasePrice: 3.2, salePrice: 5.5, stock: 23, minStock: 8, organic: true },
  { name: 'Compota de Frutos Vermelhos', category: 'Mercearia Biológica', image: '🫙', purchasePrice: 1.8, salePrice: 3.4, stock: 12, minStock: 8, organic: false },
  { name: 'Manteiga de Amendoim', category: 'Mercearia Biológica', image: '🥜', purchasePrice: 2.1, salePrice: 3.9, stock: 14, minStock: 8, organic: false },
  { name: 'Tahini Bio', category: 'Mercearia Biológica', image: '🫘', purchasePrice: 2.6, salePrice: 4.6, stock: 9, minStock: 8, organic: true },
  // Snacks
  { name: 'Barrita de Cereais Bio', category: 'Snacks', image: '🍫', purchasePrice: 0.6, salePrice: 1.29, stock: 42, minStock: 15, organic: true },
  { name: 'Frutos Secos Mistos', category: 'Snacks', image: '🥜', purchasePrice: 2.2, salePrice: 3.9, stock: 25, minStock: 10, organic: false },
  { name: 'Chips de Vegetais', category: 'Snacks', image: '🥔', purchasePrice: 1.4, salePrice: 2.59, stock: 20, minStock: 10, organic: false },
  { name: 'Chocolate 70% Bio', category: 'Snacks', image: '🍫', purchasePrice: 1.7, salePrice: 2.99, stock: 11, minStock: 10, organic: true },
  // Outros
  { name: 'Sabonete Natural', category: 'Outros', image: '🧼', purchasePrice: 1.1, salePrice: 2.2, stock: 16, minStock: 8, organic: false },
  { name: 'Saco Reutilizável', category: 'Outros', image: '🛍️', purchasePrice: 1.5, salePrice: 2.9, stock: 29, minStock: 10, organic: false },
  { name: 'Vela de Soja', category: 'Outros', image: '🕯️', purchasePrice: 2.8, salePrice: 4.9, stock: 10, minStock: 8, organic: false },
]

export function buildProducts(suppliers: Supplier[]): Product[] {
  return PRODUCT_SEEDS.map((p, i) => {
    const supplier = suppliers[i % suppliers.length]
    return {
      id: uid('prod'),
      name: p.name,
      category: p.category,
      image: p.image || EMOJI[p.category],
      purchasePrice: p.purchasePrice,
      salePrice: p.salePrice,
      stock: p.stock,
      minStock: p.minStock,
      organic: p.organic,
      supplierId: supplier.id,
      status: 'ativo',
      createdAt: daysAgoIso(200 + randInt(0, 100)),
    }
  })
}

// ---------------------------------------------------------------------------
// Sales (also generates matching stock movements for "saida")
// ---------------------------------------------------------------------------

const PAYMENT_METHODS: Array<Sale['paymentMethod']> = ['Dinheiro', 'Multibanco', 'Multibanco', 'Outro']

export function buildSales(
  products: Product[],
): { sales: Sale[]; movements: StockMovement[] } {
  const sales: Sale[] = []
  const movements: StockMovement[] = []
  const count = 1650

  for (let i = 0; i < count; i++) {
    const daysBack = randInt(0, 364)
    const date = daysAgoIso(daysBack, randInt(9, 19), randInt(0, 59))
    const itemCount = randInt(1, 4)
    const chosen = new Set<Product>()
    while (chosen.size < itemCount) {
      chosen.add(pick(products))
    }

    const items: SaleItem[] = Array.from(chosen).map((p) => {
      const quantity = randInt(1, 3)
      return {
        productId: p.id,
        productName: p.name,
        quantity,
        unitPrice: p.salePrice,
        total: Number((quantity * p.salePrice).toFixed(2)),
      }
    })

    const subtotal = Number(items.reduce((sum, it) => sum + it.total, 0).toFixed(2))
    const discount = Math.random() < 0.12 ? Number((subtotal * 0.05).toFixed(2)) : 0
    const total = Number((subtotal - discount).toFixed(2))
    const saleId = uid('sale')

    sales.push({
      id: saleId,
      number: `V-${String(2300 + i).padStart(5, '0')}`,
      date,
      items,
      subtotal,
      discount,
      total,
      paymentMethod: pick(PAYMENT_METHODS),
    })

    for (const it of items) {
      movements.push({
        id: uid('mov'),
        date,
        productId: it.productId,
        productName: it.productName,
        type: 'saida',
        quantity: -it.quantity,
        reason: 'Venda',
        supplierId: null,
        saleId,
      })
    }
  }

  sales.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  movements.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  return { sales, movements }
}

export function buildStockEntries(products: Product[]): StockMovement[] {
  const movements: StockMovement[] = []
  const count = 140
  for (let i = 0; i < count; i++) {
    const p = pick(products)
    const daysBack = randInt(0, 364)
    const quantity = randInt(10, 40)
    movements.push({
      id: uid('mov'),
      date: daysAgoIso(daysBack, randInt(8, 17)),
      productId: p.id,
      productName: p.name,
      type: 'entrada',
      quantity,
      reason: 'Compra ao fornecedor',
      supplierId: p.supplierId,
      saleId: null,
    })
  }
  movements.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  return movements
}

// ---------------------------------------------------------------------------
// Expenses
// ---------------------------------------------------------------------------

const VARIABLE_EXPENSE_SEEDS: Array<{ description: string; category: ExpenseCategory; min: number; max: number }> = [
  { description: 'Material de embalagem', category: 'Outras', min: 25, max: 55 },
  { description: 'Serviço de contabilidade', category: 'Serviços', min: 90, max: 130 },
  { description: 'Manutenção de equipamentos', category: 'Manutenção', min: 40, max: 100 },
  { description: 'Combustível entregas', category: 'Transporte', min: 30, max: 65 },
  { description: 'Renovação de licenças', category: 'Outras', min: 40, max: 90 },
  { description: 'Serviços de limpeza', category: 'Serviços', min: 40, max: 60 },
]

export function buildExpenses(suppliers: Supplier[]): Expense[] {
  const expenses: Expense[] = []

  for (let monthsAgo = 11; monthsAgo >= 0; monthsAgo--) {
    const base = new Date()
    base.setDate(1)
    base.setMonth(base.getMonth() - monthsAgo)
    const daysInMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()
    const dayOffset = (daysBack: number) => {
      const d = new Date(base)
      d.setDate(Math.min(daysInMonth, daysBack))
      return d.toISOString()
    }

    expenses.push({
      id: uid('exp'),
      date: dayOffset(3),
      description: 'Renda da loja',
      category: 'Renda',
      amount: 380,
      supplierId: null,
      notes: null,
    })
    expenses.push({
      id: uid('exp'),
      date: dayOffset(28),
      description: 'Salários da equipa',
      category: 'Salários',
      amount: 540 + randInt(-20, 20),
      supplierId: null,
      notes: null,
    })
    expenses.push({
      id: uid('exp'),
      date: dayOffset(12),
      description: 'Conta de eletricidade e água',
      category: 'Energia e Água',
      amount: Number((55 + Math.random() * 25).toFixed(2)),
      supplierId: null,
      notes: null,
    })

    const supplier = pick(suppliers)
    expenses.push({
      id: uid('exp'),
      date: dayOffset(randInt(5, 20)),
      description: `Compras a fornecedor ${supplier.name}`,
      category: 'Compras',
      amount: Number((110 + Math.random() * 110).toFixed(2)),
      supplierId: supplier.id,
      notes: null,
    })

    if (Math.random() < 0.7) {
      const extra = pick(VARIABLE_EXPENSE_SEEDS)
      expenses.push({
        id: uid('exp'),
        date: dayOffset(randInt(1, daysInMonth)),
        description: extra.description,
        category: extra.category,
        amount: Number((extra.min + Math.random() * (extra.max - extra.min)).toFixed(2)),
        supplierId: null,
        notes: null,
      })
    }
  }

  return expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function buildDefaultSettings(): StoreSettings {
  return {
    name: 'Raízes Frescas',
    tagline: 'Mercearia Biológica de Proximidade',
    address: 'Vila do Conde, Portugal',
    email: 'geral@raizesfrescas.pt',
    phone: '+351 912 345 678',
    language: 'Português',
    currency: 'EUR',
    timezone: 'Europe/Lisbon',
    notifications: {
      lowStock: true,
      newSales: true,
      newOrders: true,
      monthlyEmail: false,
    },
  }
}
