import { useEffect, useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { FormRow, Input, Select } from '../ui/Field'
import { db } from '../../data/db'
import { useDb } from '../../data/useDb'
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '../../types'

const EMOJI_OPTIONS = ['🍎', '🥕', '🥬', '🌾', '🥤', '🍯', '🍫', '🧺', '🥑', '🍊', '🍅', '🧃']

interface FormState {
  name: string
  category: ProductCategory
  image: string
  purchasePrice: string
  salePrice: string
  stock: string
  minStock: string
  organic: boolean
  supplierId: string
  status: 'ativo' | 'inativo'
}

function emptyForm(): FormState {
  return {
    name: '',
    category: 'Frutas',
    image: '🍎',
    purchasePrice: '',
    salePrice: '',
    stock: '0',
    minStock: '10',
    organic: false,
    supplierId: '',
    status: 'ativo',
  }
}

function toForm(p: Product): FormState {
  return {
    name: p.name,
    category: p.category,
    image: p.image,
    purchasePrice: String(p.purchasePrice),
    salePrice: String(p.salePrice),
    stock: String(p.stock),
    minStock: String(p.minStock),
    organic: p.organic,
    supplierId: p.supplierId ?? '',
    status: p.status,
  }
}

export function ProdutoModal({
  product,
  open,
  onClose,
}: {
  product: Product | null
  open: boolean
  onClose: () => void
}) {
  const state = useDb()
  const [form, setForm] = useState<FormState>(emptyForm())

  useEffect(() => {
    if (open) setForm(product ? toForm(product) : emptyForm())
  }, [open, product])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit() {
    if (!form.name.trim()) return
    const payload = {
      name: form.name.trim(),
      category: form.category,
      image: form.image,
      purchasePrice: Number(form.purchasePrice) || 0,
      salePrice: Number(form.salePrice) || 0,
      stock: Math.max(0, Number(form.stock) || 0),
      minStock: Math.max(0, Number(form.minStock) || 0),
      organic: form.organic,
      supplierId: form.supplierId || null,
      status: form.status,
    }
    if (product) {
      db.updateProduct(product.id, payload)
    } else {
      db.addProduct(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Editar Produto' : 'Adicionar Produto'}
      description="Preenche os dados do produto para o catálogo."
      width="max-w-xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormRow label="Nome do produto">
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex: Maçã Fuji" />
        </FormRow>
        <FormRow label="Categoria">
          <Select value={form.category} onChange={(e) => set('category', e.target.value as ProductCategory)}>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </FormRow>

        <FormRow label="Preço de compra (€)">
          <Input
            type="number"
            step="0.01"
            min={0}
            value={form.purchasePrice}
            onChange={(e) => set('purchasePrice', e.target.value)}
          />
        </FormRow>
        <FormRow label="Preço de venda (€)">
          <Input
            type="number"
            step="0.01"
            min={0}
            value={form.salePrice}
            onChange={(e) => set('salePrice', e.target.value)}
          />
        </FormRow>

        <FormRow label="Stock atual">
          <Input type="number" min={0} value={form.stock} onChange={(e) => set('stock', e.target.value)} />
        </FormRow>
        <FormRow label="Stock mínimo">
          <Input type="number" min={0} value={form.minStock} onChange={(e) => set('minStock', e.target.value)} />
        </FormRow>

        <FormRow label="Fornecedor">
          <Select value={form.supplierId} onChange={(e) => set('supplierId', e.target.value)}>
            <option value="">Sem fornecedor</option>
            {state.suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </FormRow>
        <FormRow label="Estado">
          <Select value={form.status} onChange={(e) => set('status', e.target.value as 'ativo' | 'inativo')}>
            <option value="ativo">Ativo</option>
            <option value="inativo">Inativo</option>
          </Select>
        </FormRow>

        <FormRow label="Imagem do produto">
          <div className="flex flex-wrap gap-1.5">
            {EMOJI_OPTIONS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => set('image', e)}
                className={`h-9 w-9 flex items-center justify-center rounded-lg border text-lg ${
                  form.image === e ? 'border-terracotta bg-peach/30' : 'border-[#E8DCC2] bg-white'
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </FormRow>

        <label className="flex items-center gap-2 mt-6 text-sm text-brown/80">
          <input
            type="checkbox"
            checked={form.organic}
            onChange={(e) => set('organic', e.target.checked)}
            className="h-4 w-4 accent-terracotta"
          />
          Produto biológico
        </label>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit}>{product ? 'Guardar Alterações' : 'Adicionar Produto'}</Button>
      </div>
    </Modal>
  )
}
