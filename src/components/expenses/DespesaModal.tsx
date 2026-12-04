import { useEffect, useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { FormRow, Input, Select, Textarea } from '../ui/Field'
import { db } from '../../data/db'
import { useDb } from '../../data/useDb'
import { EXPENSE_CATEGORIES, type Expense, type ExpenseCategory } from '../../types'

interface FormState {
  date: string
  description: string
  category: ExpenseCategory
  amount: string
  supplierId: string
  notes: string
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function emptyForm(): FormState {
  return { date: todayIso(), description: '', category: 'Compras', amount: '', supplierId: '', notes: '' }
}

function toForm(e: Expense): FormState {
  return {
    date: e.date.slice(0, 10),
    description: e.description,
    category: e.category,
    amount: String(e.amount),
    supplierId: e.supplierId ?? '',
    notes: e.notes ?? '',
  }
}

export function DespesaModal({
  expense,
  open,
  onClose,
}: {
  expense: Expense | null
  open: boolean
  onClose: () => void
}) {
  const state = useDb()
  const [form, setForm] = useState<FormState>(emptyForm())

  useEffect(() => {
    if (open) setForm(expense ? toForm(expense) : emptyForm())
  }, [open, expense])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit() {
    if (!form.description.trim() || !form.amount) return
    const payload = {
      date: new Date(form.date).toISOString(),
      description: form.description.trim(),
      category: form.category,
      amount: Number(form.amount) || 0,
      supplierId: form.supplierId || null,
      notes: form.notes.trim() || null,
    }
    if (expense) {
      db.updateExpense(expense.id, payload)
    } else {
      db.addExpense(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={expense ? 'Editar Despesa' : 'Adicionar Despesa'}
      description="Regista uma despesa da loja."
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <FormRow label="Data">
            <Input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
          </FormRow>
          <FormRow label="Valor (€)">
            <Input type="number" step="0.01" min={0} value={form.amount} onChange={(e) => set('amount', e.target.value)} />
          </FormRow>
        </div>

        <FormRow label="Descrição">
          <Input value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Ex: Conta de eletricidade" />
        </FormRow>

        <div className="grid grid-cols-2 gap-3">
          <FormRow label="Categoria">
            <Select value={form.category} onChange={(e) => set('category', e.target.value as ExpenseCategory)}>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </FormRow>
          <FormRow label="Fornecedor (opcional)">
            <Select value={form.supplierId} onChange={(e) => set('supplierId', e.target.value)}>
              <option value="">Nenhum</option>
              {state.suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </FormRow>
        </div>

        <FormRow label="Notas (opcional)">
          <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Observações adicionais..." />
        </FormRow>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit}>{expense ? 'Guardar Alterações' : 'Adicionar Despesa'}</Button>
      </div>
    </Modal>
  )
}
