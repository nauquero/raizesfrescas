import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { FormRow, Input, Select } from '../ui/Field'
import { db } from '../../data/db'
import { useDb } from '../../data/useDb'
import type { StockMovementReason, StockMovementType } from '../../types'

const REASONS_BY_TYPE: Record<StockMovementType, StockMovementReason[]> = {
  entrada: ['Compra ao fornecedor', 'Devolução', 'Ajuste de inventário'],
  saida: ['Venda', 'Quebra/Perda', 'Ajuste de inventário'],
  ajuste: ['Ajuste de inventário'],
}

export function MovimentoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useDb()
  const [productId, setProductId] = useState('')
  const [type, setType] = useState<StockMovementType>('entrada')
  const [quantity, setQuantity] = useState('1')
  const [reason, setReason] = useState<StockMovementReason>('Compra ao fornecedor')
  const [supplierId, setSupplierId] = useState('')
  const [allowNegative, setAllowNegative] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const product = state.products.find((p) => p.id === productId)

  function reset() {
    setProductId('')
    setType('entrada')
    setQuantity('1')
    setReason('Compra ao fornecedor')
    setSupplierId('')
    setAllowNegative(false)
    setError(null)
  }

  function handleClose() {
    reset()
    onClose()
  }

  function handleSubmit() {
    if (!productId || Number(quantity) <= 0) {
      setError('Seleciona um produto e uma quantidade válida.')
      return
    }
    try {
      db.addStockMovement({
        productId,
        type,
        quantity: Number(quantity),
        reason,
        supplierId: supplierId || null,
        allowNegative,
      })
      handleClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao registar movimento.')
    }
  }

  return (
    <Modal open={open} onClose={handleClose} title="Registar Movimento de Stock" description="Entradas, saídas e ajustes de inventário.">
      <div className="flex flex-col gap-4">
        <FormRow label="Produto">
          <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Seleciona um produto</option>
            {state.products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (stock: {p.stock})
              </option>
            ))}
          </Select>
        </FormRow>

        <div className="grid grid-cols-2 gap-3">
          <FormRow label="Tipo de movimento">
            <Select
              value={type}
              onChange={(e) => {
                const t = e.target.value as StockMovementType
                setType(t)
                setReason(REASONS_BY_TYPE[t][0])
              }}
            >
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
              <option value="ajuste">Ajuste</option>
            </Select>
          </FormRow>
          <FormRow label="Quantidade">
            <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </FormRow>
        </div>

        <FormRow label="Motivo">
          <Select value={reason} onChange={(e) => setReason(e.target.value as StockMovementReason)}>
            {REASONS_BY_TYPE[type].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        </FormRow>

        {type === 'entrada' && (
          <FormRow label="Fornecedor (opcional)">
            <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">Sem fornecedor associado</option>
              {state.suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </FormRow>
        )}

        {product && type !== 'entrada' && Number(quantity) > product.stock && (
          <label className="flex items-center gap-2 text-sm text-[#C0432A]">
            <input
              type="checkbox"
              checked={allowNegative}
              onChange={(e) => setAllowNegative(e.target.checked)}
              className="h-4 w-4 accent-[#C0432A]"
            />
            Confirmo um ajuste autorizado (o stock disponível é {product.stock}).
          </label>
        )}

        {error && <p className="text-sm text-[#C0432A]">{error}</p>}

        <div className="flex justify-end gap-2 mt-1">
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit}>Registar Movimento</Button>
        </div>
      </div>
    </Modal>
  )
}
