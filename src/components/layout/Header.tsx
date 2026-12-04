import { Bell, Search, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDb } from '../../data/useDb'
import { db } from '../../data/db'
import { daysAgo } from '../../lib/format'
import { useClickOutside } from '../../lib/useClickOutside'

export function Header({ title, description }: { title: string; description: string }) {
  const state = useDb()
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [query, setQuery] = useState('')

  const searchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  useClickOutside(searchRef, () => setSearchOpen(false))
  useClickOutside(notifRef, () => setNotifOpen(false))

  const unreadCount = state.notifications.filter((n) => !n.read).length

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { products: [], suppliers: [] }
    return {
      products: state.products.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5),
      suppliers: state.suppliers.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 5),
    }
  }, [query, state.products, state.suppliers])

  return (
    <header className="flex items-center justify-between gap-4 px-6 lg:px-10 py-6 bg-gradient-to-r from-terracotta to-[#B96B40]">
      <div>
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <p className="text-sm text-white/80 mt-0.5">{description}</p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="relative" ref={searchRef}>
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Pesquisar"
          >
            <Search size={18} />
          </button>
          {searchOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white shadow-xl border border-[#E8DCC2] p-3 z-20">
              <div className="flex items-center gap-2 rounded-xl border border-[#E8DCC2] px-3 py-2">
                <Search size={15} className="text-brown/40" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Pesquisar produtos, fornecedores..."
                  className="flex-1 text-sm outline-none text-brown placeholder:text-brown/40"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')}>
                    <X size={14} className="text-brown/40" />
                  </button>
                )}
              </div>
              {query && (
                <div className="mt-2 max-h-72 overflow-y-auto">
                  {results.products.length === 0 && results.suppliers.length === 0 && (
                    <p className="text-xs text-brown/50 px-2 py-3 text-center">Sem resultados.</p>
                  )}
                  {results.products.length > 0 && (
                    <div className="mb-2">
                      <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-brown/40">
                        Produtos
                      </p>
                      {results.products.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            navigate('/produtos')
                            setSearchOpen(false)
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-beige/40"
                        >
                          <span>{p.image}</span>
                          <span className="text-brown">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {results.suppliers.length > 0 && (
                    <div>
                      <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-brown/40">
                        Fornecedores
                      </p>
                      {results.suppliers.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            navigate('/fornecedores')
                            setSearchOpen(false)
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-beige/40"
                        >
                          <span className="text-brown">{s.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Notificações"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#E8574B] ring-2 ring-terracotta" />
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white shadow-xl border border-[#E8DCC2] p-3 z-20">
              <div className="flex items-center justify-between px-1 pb-2">
                <p className="text-sm font-semibold text-brown">Notificações</p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => db.markAllNotificationsRead()}
                    className="text-xs text-terracotta hover:underline"
                  >
                    Marcar todas como lidas
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto flex flex-col gap-1">
                {state.notifications.length === 0 && (
                  <p className="text-xs text-brown/50 px-2 py-3 text-center">Sem notificações.</p>
                )}
                {state.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl px-3 py-2.5 ${n.read ? '' : 'bg-cream'}`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-brown">{n.title}</p>
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-[#E8574B]" />}
                    </div>
                    <p className="text-xs text-brown/60 mt-0.5">{n.description}</p>
                    <p className="text-[11px] text-brown/40 mt-1">{daysAgo(n.date)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-sm font-bold text-terracotta">
          MR
        </div>
      </div>
    </header>
  )
}
