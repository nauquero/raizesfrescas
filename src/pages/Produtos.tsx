import { AlertTriangle, Leaf, Package, Pencil, Plus, Search, ShoppingBasket, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Field'
import { Badge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { PromoBanner } from '../components/ui/PromoBanner'
import { ProdutoModal } from '../components/products/ProdutoModal'
import { useDb } from '../data/useDb'
import { db } from '../data/db'
import { formatCurrency } from '../lib/format'
import { isLowStock, stockStatus } from '../lib/metrics'
import { PRODUCT_CATEGORIES, type Product } from '../types'

const PAGE_SIZE = 6

export function Produtos() {
  const state = useDb()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  const activeProducts = state.products.filter((p) => p.status === 'ativo')
  const lowStockProducts = state.products.filter(isLowStock)
  const organicPct = state.products.length
    ? Math.round((state.products.filter((p) => p.organic).length / state.products.length) * 100)
    : 0

  const filtered = useMemo(() => {
    return state.products.filter((p) => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
      if (category && p.category !== category) return false
      if (statusFilter) {
        const s = stockStatus(p)
        if (statusFilter === 'ativo' && s !== 'ativo') return false
        if (statusFilter === 'stock-baixo' && s !== 'stock-baixo') return false
        if (statusFilter === 'sem-stock' && s !== 'sem-stock') return false
        if (statusFilter === 'inativo' && p.status !== 'inativo') return false
      }
      return true
    })
  }, [state.products, search, category, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(p: Product) {
    setEditing(p)
    setModalOpen(true)
  }
  function remove(p: Product) {
    if (confirm(`Eliminar "${p.name}" do catálogo?`)) db.removeProduct(p.id)
  }

  return (
    <Layout title="Produtos" description="Gerir o teu catálogo de produtos.">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Leaf} label="Total de Produtos" value={String(state.products.length)} trend="catálogo completo" />
        <StatCard icon={ShoppingBasket} label="Produtos Ativos" value={String(activeProducts.length)} trend={`${state.products.length - activeProducts.length} inativos`} />
        <StatCard
          icon={AlertTriangle}
          tone="warning"
          label="Stock Baixo"
          value={String(lowStockProducts.length)}
          action={{ label: 'ver alertas', onClick: () => setStatusFilter('stock-baixo') }}
        />
        <StatCard icon={Package} label="Produtos Bio" value={`${organicPct}%`} trend="do catálogo" />
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brown/40" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Pesquisar produto..."
              className="pl-9"
            />
          </div>
          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setPage(1)
            }}
            className="!w-auto"
          >
            <option value="">Todas as categorias</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className="!w-auto"
          >
            <option value="">Todos os estados</option>
            <option value="ativo">Ativo</option>
            <option value="stock-baixo">Stock Baixo</option>
            <option value="sem-stock">Sem Stock</option>
            <option value="inativo">Inativo</option>
          </Select>
          <Button icon={<Plus size={16} />} onClick={openNew} className="ml-auto">
            Adicionar Produto
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-brown/50">
                <th className="font-medium pb-2">Imagem</th>
                <th className="font-medium pb-2">Produto</th>
                <th className="font-medium pb-2">Categoria</th>
                <th className="font-medium pb-2">Preço de Venda</th>
                <th className="font-medium pb-2">Stock</th>
                <th className="font-medium pb-2">Estado</th>
                <th className="font-medium pb-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((p) => {
                const s = stockStatus(p)
                return (
                  <tr key={p.id} className="border-t border-[#E8DCC2]">
                    <td className="py-2.5 text-xl">{p.image}</td>
                    <td className="py-2.5 font-medium text-brown">{p.name}</td>
                    <td className="py-2.5">
                      <Badge tone="neutral">{p.category}</Badge>
                    </td>
                    <td className="py-2.5 text-brown/70">{formatCurrency(p.salePrice)}</td>
                    <td className="py-2.5 text-brown/70">{p.stock}</td>
                    <td className="py-2.5">
                      {p.status === 'inativo' ? (
                        <Badge tone="inativo">Inativo</Badge>
                      ) : s === 'ativo' ? (
                        <Badge tone="ativo">Ativo</Badge>
                      ) : s === 'stock-baixo' ? (
                        <Badge tone="stock-baixo">Stock Baixo</Badge>
                      ) : (
                        <Badge tone="sem-stock">Sem Stock</Badge>
                      )}
                    </td>
                    <td className="py-2.5">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openEdit(p)} className="text-brown/50 hover:text-terracotta">
                          <Pencil size={16} />
                        </button>
                        <button type="button" onClick={() => remove(p)} className="text-brown/50 hover:text-[#C0432A]">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-brown/50">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-brown/50">
            Mostrando {pageItems.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} produtos
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </Card>

      <PromoBanner title="Produtos frescos, para um futuro mais verde ♡" cta="Saber mais" />

      <ProdutoModal product={editing} open={modalOpen} onClose={() => setModalOpen(false)} />
    </Layout>
  )
}
