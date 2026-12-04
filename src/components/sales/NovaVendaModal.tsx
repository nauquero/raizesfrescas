import { Minus, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input, Label, Select } from '../ui/Field'
import { db } from '../../data/db'
import { useDb } from '../../data/useDb'
import { formatCurrency } from '../../lib/format'
import type { PaymentMethod, SaleItem } from '../../types'

interface CartLine {
  productId: string
  quantity: number
}

export function NovaVendaModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useDb()
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [discountPct, setDiscountPct] = useState(0)
  const [payment, setPayment] = useState<PaymentMethod>('Dinheiro')
  const [error, setError] = useState<string | null>(null)

  const sellable = useMemo(
    () =>
      state.products.filter(
        (p) => p.status === 'ativo' && p.stock > 0 && p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [state.products, search],
  )

  const items: SaleItem[] = cart.map((line) => {
    const product = state.products.find((p) => p.id === line.productId)!
    return {
      productId: product.id,
      productName: product.name,
      quantity: line.quantity,
      unitPrice: product.salePrice,
      total: Number((product.salePrice * line.quantity).toFixed(2)),
    }
  })

  const subtotal = Number(items.reduce((s, it) => s + it.total, 0).toFixed(2))
  const discount = Number(((subtotal * discountPct) / 100).toFixed(2))
  const total = Number((subtotal - discount).toFixed(2))

  function addProduct(id: string) {
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === id)
      if (existing) {
        return prev.map((l) => (l.productId === id ? { ...l, quantity: l.quantity + 1 } : l))
      }
      return [...prev, { productId: id, quantity: 1 }]
    })
  }

  function changeQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((l) => (l.productId === id ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0),
    )
  }

  function reset() {
    setCart([])
    setDiscountPct(0)
    setPayment('Dinheiro')
    setSearch('')
    setError(null)
  }

  function handleClose() {
    reset()
    onClose()
  }

  function handleSubmit() {
    if (items.length === 0) {
      setError('Adiciona pelo menos um produto à venda.')
      return
    }
    try {
      db.createSale({ items, discount, paymentMethod: payment })
      handleClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao registar venda.')
    }
  }

  return (
    <Modal open={open} onClose={handleClose} title="Nova Venda" description="Regista uma venda realizada na loja." width="max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <Label>Pesquisar produto</Label>
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ex: Maçã Fuji" />
          <div className="mt-2 max-h-56 overflow-y-auto flex flex-col gap-1 rounded-xl border border-[#E8DCC2] p-1.5">
            {sellable.length === 0 && <p className="text-xs text-brown/50 px-2 py-3 text-center">Sem produtos disponíveis.</p>}
            {sellable.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addProduct(p.id)}
                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-beige/40"
              >
                <span className="flex items-center gap-2 text-brown">
                  <span>{p.image}</span>
                  {p.name}
                </span>
                <span className="text-brown/50 text-xs">{formatCurrency(p.salePrice)} · {p.stock} disp.</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <Label>Carrinho</Label>
          <div className="flex-1 max-h-56 overflow-y-auto flex flex-col gap-2 rounded-xl border border-[#E8DCC2] p-2">
            {items.length === 0 && <p className="text-xs text-brown/50 px-2 py-6 text-center">O carrinho está vazio.</p>}
            {items.map((it) => (
              <div key={it.productId} className="flex items-center justify-between gap-2 rounded-lg bg-cream px-2.5 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-brown truncate">{it.productName}</p>
                  <p className="text-xs text-brown/50">{formatCurrency(it.unitPrice)} / un.</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button type="button" onClick={() => changeQty(it.productId, -1)} className="h-6 w-6 flex items-center justify-center rounded-full bg-white border border-[#E8DCC2] text-brown/70">
                    <Minus size={12} />
                  </button>
                  <span className="w-5 text-center text-sm font-medium">{it.quantity}</span>
                  <button type="button" onClick={() => changeQty(it.productId, 1)} className="h-6 w-6 flex items-center justify-center rounded-full bg-white border border-[#E8DCC2] text-brown/70">
                    <Plus size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCart((prev) => prev.filter((l) => l.productId !== it.productId))}
                    className="h-6 w-6 flex items-center justify-center rounded-full text-[#C0432A]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <Label>Desconto (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={discountPct}
                onChange={(e) => setDiscountPct(Math.max(0, Math.min(100, Number(e.target.value))))}
              />
            </div>
            <div>
              <Label>Pagamento</Label>
              <Select value={payment} onChange={(e) => setPayment(e.target.value as PaymentMethod)}>
                <option>Dinheiro</option>
                <option>Multibanco</option>
                <option>Outro</option>
              </Select>
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-cream p-3 text-sm flex flex-col gap-1">
            <div className="flex justify-between text-brown/70">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-brown/70">
              <span>Desconto</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-brown pt-1 border-t border-[#E8DCC2] mt-1">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-[#C0432A]">{error}</p>}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={handleClose}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit}>Concluir Venda</Button>
      </div>
    </Modal>
  )
}
