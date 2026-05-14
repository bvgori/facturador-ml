'use client'

import type { Venta } from '@/lib/parser'
import { CheckCircle, Clock, ExternalLink } from 'lucide-react'

interface Props {
  ventas: Venta[]
  onSeleccionar: (v: Venta) => void
}

const ars = (n: number) => `$${n.toLocaleString('es-AR', { minimumFractionDigits: 0 })}`

const TipoBadge = ({ tipo }: { tipo: string }) => {
  const colors: Record<string, string> = {
    A: 'bg-purple-100 text-purple-700',
    B: 'bg-blue-100 text-blue-700',
    C: 'bg-teal-100 text-teal-700',
  }
  return (
    <span className={`status-badge font-mono ${colors[tipo] ?? 'bg-gray-100 text-gray-600'}`}>
      Fact. {tipo}
    </span>
  )
}

export default function TablaFacturas({ ventas, onSeleccionar }: Props) {
  if (ventas.length === 0) {
    return (
      <div className="card p-12 text-center fade-in">
        <CheckCircle size={40} className="mx-auto text-green-400 mb-3" />
        <p className="text-gray-500 font-medium">¡Todo al día! No hay facturas en esta categoría.</p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden fade-in">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#1A1A2E] text-white">
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Venta</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Fecha</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Comprador</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">DNI/CUIT</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Producto</th>
              <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wide">Monto</th>
              <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide">Tipo</th>
              <th className="text-center px-4 py-3 font-semibold text-xs uppercase tracking-wide">Estado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {ventas.map((v, i) => (
              <tr
                key={v.nroVenta}
                className={`border-b border-gray-50 hover:bg-blue-50/40 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}
              >
                <td className="px-4 py-3 font-mono text-xs text-gray-400">{v.nroVenta.slice(-8)}</td>
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{v.fechaVenta}</td>
                <td className="px-4 py-3 font-medium text-[#1A1A2E] max-w-[180px] truncate">{v.nombreComprador}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{v.nroDocumento}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{v.titulo}</td>
                <td className="px-4 py-3 text-right font-semibold text-[#1A1A2E] whitespace-nowrap">{ars(v.montoFacturar)}</td>
                <td className="px-4 py-3 text-center"><TipoBadge tipo={v.tipoComprobante} /></td>
                <td className="px-4 py-3 text-center">
                  {v.emitida ? (
                    <span className="status-badge bg-green-100 text-green-700">
                      <CheckCircle size={11} className="mr-1" /> Emitida
                    </span>
                  ) : (
                    <span className="status-badge bg-orange-100 text-orange-600">
                      <Clock size={11} className="mr-1" /> Pendiente
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {!v.emitida && (
                    <button
                      onClick={() => onSeleccionar(v)}
                      className="flex items-center gap-1 text-[#3483FA] hover:text-blue-700 font-semibold text-xs whitespace-nowrap"
                    >
                      <ExternalLink size={12} />
                      Emitir en ARCA
                    </button>
                  )}
                  {v.emitida && v.nroFactura && (
                    <span className="text-xs text-gray-400 font-mono">{v.nroFactura}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400 font-mono">
        {ventas.length} comprobante{ventas.length !== 1 ? 's' : ''} ·{' '}
        Total: {ars(ventas.reduce((s, v) => s + v.montoFacturar, 0))}
      </div>
    </div>
  )
}
