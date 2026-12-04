import {
  LayoutGrid,
  ShoppingCart,
  Package,
  Box,
  Truck,
  Wallet,
  LineChart,
  Settings,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/', label: 'Visão Geral', icon: LayoutGrid, end: true },
  { to: '/vendas', label: 'Vendas', icon: ShoppingCart },
  { to: '/produtos', label: 'Produtos', icon: Package },
  { to: '/stock', label: 'Stock', icon: Box },
  { to: '/fornecedores', label: 'Fornecedores', icon: Truck },
  { to: '/despesas', label: 'Despesas', icon: Wallet },
  { to: '/relatorios', label: 'Relatórios', icon: LineChart },
  { to: '/definicoes', label: 'Definições', icon: Settings },
]

export function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-gradient-to-b from-terracotta to-terracotta-dark px-5 py-6 relative overflow-hidden">
      <div className="mb-6">
        <h1 className="text-lg font-extrabold tracking-tight text-white leading-tight">
          RAÍZES FRESCAS
        </h1>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-white/70">DASHBOARD</p>
        <div className="mt-4 h-px w-10 bg-white/40" />
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/15 text-white shadow-inner'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
