import { Modal } from '../ui/Modal'
import { Badge } from '../ui/Badge'
import { formatCurrency, formatDateTime } from '../../lib/format'
import type { Sale } from '../../types'

export function SaleDetailModal({ sale, onClose }: { sale: Sale | null; onClose: () => void }) {
  return (
    <Modal open={!!sale} onClose={onClose} title={sale ? `Venda ${sale.number}` : ''} width="max-w-md">
      {sale && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-brown/60">{formatDateTime(sale.date)}</span>
            <Badge tone="ativo">{sale.paymentMethod}</Badge>
          </div>

          <div className="rounded-xl border border-[#E8DCC2] divide-y divide-[#E8DCC2]">
            {sale.items.map((it) => (
              <div key={it.productId} className="flex items-center justify-between px-3 py-2.5 text-sm">
                <div>
                  <p className="font-medium text-brown">{it.productName}</p>
                  <p className="text-xs text-brown/50">
                    {it.quantity} × {formatCurrency(it.unitPrice)}
                  </p>
                </div>
                <span className="font-semibold text-brown">{formatCurrency(it.total)}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-cream p-3 text-sm flex flex-col gap-1">
            <div className="flex justify-between text-brown/70">
              <span>Subtotal</span>
              <span>{formatCurrency(sale.subtotal)}</span>
            </div>
            <div className="flex justify-between text-brown/70">
              <span>Desconto</span>
              <span>-{formatCurrency(sale.discount)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-brown pt-1 border-t border-[#E8DCC2] mt-1">
              <span>Total</span>
              <span>{formatCurrency(sale.total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="text-sm font-medium text-terracotta hover:underline self-start"
          >
            Imprimir recibo
          </button>
        </div>
      )}
    </Modal>
  )
}
