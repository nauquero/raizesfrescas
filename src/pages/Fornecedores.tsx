import { Calendar, Handshake, Pencil, Plus, Search, ShoppingCart, Trash2, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { StatCard } from '../components/ui/StatCard'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import { Badge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { DonutChart, DonutLegend } from '../components/ui/DonutChart'
import { PromoBanner } from '../components/ui/PromoBanner'
import { FornecedorModal } from '../components/suppliers/FornecedorModal'
import { useDb } from '../data/useDb'
import { db } from '../data/db'
import { formatCurrency, formatDate } from '../lib/format'
import type { Supplier } from '../types'

const PAGE_SIZE = 5

export function Fornecedores() {
  const state = useDb()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const entriesThisMonth = state.stockMovements.filter(
    (m) => m.type === 'entrada' && m.supplierId && new Date(m.date) >= monthStart,
  )
  const ordersThisMonth = new Set(entriesThisMonth.map((m) => `${m.supplierId}-${m.date.slice(0, 10)}`)).size
  const valueThisMonth = entriesThisMonth.reduce((sum, m) => {
    const product = state.products.find((p) => p.id === m.productId)
    return sum + (product ? product.purchasePrice * Math.abs(m.quantity) : 0)
  }, 0)
  const lastOrder = state.suppliers
    .map((s) => s.lastOrderAt)
    .filter((d): d is string => !!d)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0]

  const activeCount = state.suppliers.filter((s) => s.status === 'ativo').length
  const inactiveCount = state.suppliers.length - activeCount
  const total = state.suppliers.length || 1
  const summaryData = [
    { name: 'Ativos', value: activeCount, percent: (activeCount / total) * 100, color: '#A7A36A', displayValue: `${Math.round((activeCount / total) * 100)}%` },
    { name: 'Inativos', value: inactiveCount, percent: (inactiveCount / total) * 100, color: '#EFB994', displayValue: `${Math.round((inactiveCount / total) * 100)}%` },
  ]

  const filtered = useMemo(
    () => state.suppliers.filter((s) => s.name.toLowerCase().includes(search.toLowerCase())),
    [state.suppliers, search],
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(s: Supplier) {
    setEditing(s)
    setModalOpen(true)
  }
  function remove(s: Supplier) {
    if (confirm(`Eliminar fornecedor "${s.name}"?`)) db.removeSupplier(s.id)
  }

  return (
    <Layout title="Fornecedores" description="Gerir os teus fornecedores e encomendas.">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Handshake} label="Total de Fornecedores" value={String(state.suppliers.length)} trend={`${activeCount} ativos`} />
        <StatCard icon={ShoppingCart} label="Encomendas este mês" value={String(ordersThisMonth)} trend="entradas de stock" />
        <StatCard icon={Wallet} label="Valor em Encomendas" value={formatCurrency(valueThisMonth)} trend="este mês" />
        <StatCard icon={Calendar} label="Última Encomenda" value={lastOrder ? formatDate(lastOrder) : '—'} trend="mais recente" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-5">
        <Card className="p-6">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <h2 className="text-lg font-bold text-brown mr-auto">Lista de Fornecedores</h2>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brown/40" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Pesquisar fornecedor..."
                className="pl-9 w-56"
              />
            </div>
            <Button icon={<Plus size={16} />} onClick={openNew}>
              Adicionar Fornecedor
            </Button>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-brown/50">
                <th className="font-medium pb-2">Nome</th>
                <th className="font-medium pb-2">Categoria</th>
                <th className="font-medium pb-2">Contacto</th>
                <th className="font-medium pb-2">Última Encomenda</th>
                <th className="font-medium pb-2">Estado</th>
                <th className="font-medium pb-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((s) => (
                <tr key={s.id} className="border-t border-[#E8DCC2]">
                  <td className="py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage/20 text-sage-dark font-bold text-xs">
                        {s.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="font-medium text-brown">{s.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-brown/60">{s.category}</td>
                  <td className="py-2.5 text-brown/60">{s.email}</td>
                  <td className="py-2.5 text-brown/60">{s.lastOrderAt ? formatDate(s.lastOrderAt) : '—'}</td>
                  <td className="py-2.5">
                    <Badge tone={s.status === 'ativo' ? 'ativo' : 'inativo'}>
                      {s.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="py-2.5">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => openEdit(s)} className="text-brown/50 hover:text-terracotta">
                        <Pencil size={16} />
                      </button>
                      <button type="button" onClick={() => remove(s)} className="text-brown/50 hover:text-[#C0432A]">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-brown/50">
                    Nenhum fornecedor encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-brown/50">
              Mostrando {pageItems.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length} fornecedores
            </p>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <h2 className="text-lg font-bold text-brown mb-4">Resumo</h2>
          <DonutChart data={summaryData} centerValue={String(state.suppliers.length)} centerLabel="Fornecedores" />
          <div className="mt-4">
            <DonutLegend data={summaryData} />
          </div>
        </Card>
      </div>

      <PromoBanner title="Trabalhamos com parceiros locais ♡" cta="Saber mais" />

      <FornecedorModal supplier={editing} open={modalOpen} onClose={() => setModalOpen(false)} />
    </Layout>
  )
}
