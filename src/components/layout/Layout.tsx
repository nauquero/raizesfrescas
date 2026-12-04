import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

export function Layout({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="flex h-screen w-full bg-cream">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header title={title} description={description} />
        <main className="flex-1 px-6 lg:px-10 py-6 flex flex-col gap-5">{children}</main>
      </div>
    </div>
  )
}
