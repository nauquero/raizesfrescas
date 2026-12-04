import { useEffect, useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { FormRow, Input } from '../ui/Field'
import { db } from '../../data/db'
import type { StoreSettings } from '../../types'

export function PerfilModal({
  settings,
  open,
  onClose,
}: {
  settings: StoreSettings
  open: boolean
  onClose: () => void
}) {
  const [form, setForm] = useState(settings)

  useEffect(() => {
    if (open) setForm(settings)
  }, [open, settings])

  function handleSubmit() {
    db.updateSettings(form)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Editar Perfil da Loja" description="Informações públicas da tua mercearia.">
      <div className="flex flex-col gap-4">
        <FormRow label="Nome da loja">
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </FormRow>
        <FormRow label="Descrição">
          <Input value={form.tagline} onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))} />
        </FormRow>
        <FormRow label="Morada">
          <Input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
        </FormRow>
        <div className="grid grid-cols-2 gap-3">
          <FormRow label="Email">
            <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </FormRow>
          <FormRow label="Telefone">
            <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </FormRow>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit}>Guardar Alterações</Button>
      </div>
    </Modal>
  )
}
