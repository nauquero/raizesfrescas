import {
  Bell,
  ChevronRight,
  Database,
  HeadphonesIcon,
  Key,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
} from 'lucide-react'
import { useState } from 'react'
import { Layout } from '../components/layout/Layout'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Field'
import { Toggle } from '../components/ui/Toggle'
import { PerfilModal } from '../components/settings/PerfilModal'
import { useDb } from '../data/useDb'
import { db } from '../data/db'
import { downloadJson } from '../lib/export'

export function Definicoes() {
  const state = useDb()
  const [profileOpen, setProfileOpen] = useState(false)
  const { settings } = state

  function exportData() {
    downloadJson(`raizes-frescas-dados-${new Date().toISOString().slice(0, 10)}.json`, state)
  }

  function eraseData() {
    if (confirm('Esta ação é irreversível. Repõe os dados de demonstração iniciais?')) {
      db.resetDemoData()
    }
  }

  return (
    <Layout title="Definições" description="Personaliza a tua loja e gere as tuas definições.">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-peach/40 text-terracotta">
                <Store size={17} />
              </span>
              <h2 className="text-lg font-bold text-brown">Perfil da Loja</h2>
            </div>
            <Button variant="secondary" icon={<Pencil size={14} />} onClick={() => setProfileOpen(true)}>
              Editar
            </Button>
          </div>
          <div className="flex gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-beige/60 text-xs font-bold text-sage-dark text-center leading-tight">
              RAÍZES
              <br />
              FRESCAS
            </div>
            <div className="flex-1">
              <p className="font-bold text-brown">{settings.name}</p>
              <p className="text-sm text-brown/60">{settings.tagline}</p>
              <div className="mt-2 flex flex-col gap-1 text-sm text-brown/70">
                <span>📍 {settings.address}</span>
                <span>✉️ {settings.email}</span>
                <span>📞 {settings.phone}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-peach/40 text-terracotta">
              🎨
            </span>
            <h2 className="text-lg font-bold text-brown">Preferências</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown/80">Idioma</label>
              <Select value={settings.language} disabled>
                <option>Português</option>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown/80">Moeda</label>
              <Select value={settings.currency} disabled>
                <option value="EUR">€ Euro</option>
              </Select>
            </div>
            <div className="col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-brown/80">Fuso Horário</label>
              <Select value={settings.timezone} disabled>
                <option value="Europe/Lisbon">Lisboa (GMT+0)</option>
              </Select>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-peach/40 text-terracotta">
              <Bell size={17} />
            </span>
            <h2 className="text-lg font-bold text-brown">Notificações</h2>
          </div>
          <p className="text-sm text-brown/50 mb-4 ml-11 -mt-1">Escolhe como queres ser notificado.</p>
          <div className="flex flex-col divide-y divide-[#E8DCC2]">
            <ToggleRow
              label="Alertas de stock baixo"
              checked={settings.notifications.lowStock}
              onChange={(v) => db.updateNotificationSettings({ lowStock: v })}
            />
            <ToggleRow
              label="Novas vendas"
              checked={settings.notifications.newSales}
              onChange={(v) => db.updateNotificationSettings({ newSales: v })}
            />
            <ToggleRow
              label="Novas encomendas"
              checked={settings.notifications.newOrders}
              onChange={(v) => db.updateNotificationSettings({ newOrders: v })}
            />
            <ToggleRow
              label="Resumo mensal por email"
              checked={settings.notifications.monthlyEmail}
              onChange={(v) => db.updateNotificationSettings({ monthlyEmail: v })}
            />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-peach/40 text-terracotta">
              <ShieldCheck size={17} />
            </span>
            <h2 className="text-lg font-bold text-brown">Segurança</h2>
          </div>
          <p className="text-sm text-brown/50 mb-4 ml-11 -mt-1">Mantém a tua conta segura.</p>
          <div className="flex flex-col divide-y divide-[#E8DCC2]">
            <SecurityRow icon={Lock} label="Alterar Palavra-passe" />
            <SecurityRow icon={Key} label="Autenticação de Dois Fatores" />
            <SecurityRow icon={LogOut} label="Terminar Sessão" danger />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-peach/40 text-terracotta">
              <Database size={17} />
            </span>
            <h2 className="text-lg font-bold text-brown">Dados da Loja</h2>
          </div>
          <p className="text-sm text-brown/50 mb-4 ml-11 -mt-1">Gere e exporta os teus dados.</p>
          <div className="flex flex-col divide-y divide-[#E8DCC2]">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Upload size={16} className="text-brown/50" />
                <div>
                  <p className="text-sm font-medium text-brown">Exportar Dados</p>
                  <p className="text-xs text-brown/50">Descarrega um backup dos teus dados.</p>
                </div>
              </div>
              <Button variant="secondary" onClick={exportData}>
                Exportar
              </Button>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Trash2 size={16} className="text-[#C0432A]" />
                <div>
                  <p className="text-sm font-medium text-brown">Repor Dados de Demonstração</p>
                  <p className="text-xs text-[#C0432A]">Esta ação é irreversível.</p>
                </div>
              </div>
              <Button variant="danger" onClick={eraseData}>
                Repor
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-peach/40 text-terracotta">
              <HeadphonesIcon size={17} />
            </span>
            <h2 className="text-lg font-bold text-brown">Suporte</h2>
          </div>
          <p className="text-sm text-brown/50 mb-4 ml-11 -mt-1">Precisas de ajuda? Estamos aqui para ti.</p>
          <div className="grid grid-cols-3 gap-3">
            <a href={`mailto:${settings.email}`} className="flex flex-col items-center gap-1.5 rounded-xl border border-[#E8DCC2] py-3 text-xs font-medium text-brown hover:bg-beige/30">
              <Mail size={16} />
              Email
            </a>
            <button type="button" className="flex flex-col items-center gap-1.5 rounded-xl border border-[#E8DCC2] py-3 text-xs font-medium text-brown hover:bg-beige/30">
              <MessageCircle size={16} />
              Perguntas Frequentes
            </button>
            <button type="button" className="flex flex-col items-center gap-1.5 rounded-xl border border-[#E8DCC2] py-3 text-xs font-medium text-brown hover:bg-beige/30">
              <MessageCircle size={16} />
              Chat
            </button>
          </div>
        </Card>
      </div>

      <PerfilModal settings={settings} open={profileOpen} onClose={() => setProfileOpen(false)} />
    </Layout>
  )
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm text-brown">{label}</span>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  )
}

function SecurityRow({
  icon: Icon,
  label,
  danger,
}: {
  icon: typeof Lock
  label: string
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={() => alert('Funcionalidade de demonstração — sem autenticação real ligada.')}
      className="flex w-full items-center justify-between py-3 text-left"
    >
      <span className={`flex items-center gap-2.5 text-sm ${danger ? 'text-[#C0432A]' : 'text-brown'}`}>
        <Icon size={15} />
        {label}
      </span>
      <ChevronRight size={15} className="text-brown/30" />
    </button>
  )
}
