import { useEffect, useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { FormRow, Input, Select } from '../ui/Field'
import { db } from '../../data/db'
import type { Supplier } from '../../types'

interface FormState {
  name: string
  category: string
  email: string
  phone: string
  status: 'ativo' | 'inativo'
}

function emptyForm(): FormState {
  return { name: '', category: '', email: '', phone: '', status: 'ativo' }
}

function toForm(s: Supplier): FormState {
  return { name: s.name, category: s.category, email: s.email, phone: s.phone, status: s.status }
}

export function FornecedorModal({
  supplier,
  open,
  onClose,
}: {
  supplier: Supplier | null
  open: boolean
  onClose: () => void
}) {
  const [form, setForm] = useState<FormState>(emptyForm())

  useEffect(() => {
    if (open) setForm(supplier ? toForm(supplier) : emptyForm())
  }, [open, supplier])

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit() {
    if (!form.name.trim()) return
    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || 'Geral',
      email: form.email.trim(),
      phone: form.phone.trim(),
      status: form.status,
      lastOrderAt: supplier?.lastOrderAt ?? null,
    }
    if (supplier) {
      db.updateSupplier(supplier.id, payload)
    } else {
      db.addSupplier(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={supplier ? 'Editar Fornecedor' : 'Adicionar Fornecedor'}
      description="Dados de contacto do fornecedor."
    >
      <div className="flex flex-col gap-4">
        <FormRow label="Nome do fornecedor">
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex: BioVerde" />
        </FormRow>
        <FormRow label="Categoria">
          <Input value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="Ex: Produtos Bio" />
        </FormRow>
        <div className="grid grid-cols-2 gap-3">
          <FormRow label="Email">
            <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="geral@fornecedor.pt" />
          </FormRow>
          <FormRow label="Telefone">
            <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+351 912 000 000" />
          </FormRow>
        </div>
        <FormRow label="Estado">
          <Select value={form.status} onChange={(e) => set('status', e.target.value as 'ativo' | 'inativo')}>
            <option value="ativo">Ativo</option>
            <option value="inativo">Inativo</option>
          </Select>
        </FormRow>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit}>{supplier ? 'Guardar Alterações' : 'Adicionar Fornecedor'}</Button>
      </div>
    </Modal>
  )
}
