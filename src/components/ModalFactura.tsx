'use client'

import { useState } from 'react'
import type { Venta } from '@/lib/parser'
import { copiarDatosARCA, ARCA_URL } from '@/lib/arca'
import { X, Copy, Check, ExternalLink, FileText, User, Package, MapPin } from 'lucide-react'

interface Props {
  venta: Venta
  onCerrar: () => void
  onEmitida: (nroVenta: string, nroFactura?: string) => void
}

const ars = (n: number) => `$${n.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`

const Campo = ({ label, value, mono = false }: { label: string; value: string | number; mono?: boolean }) => (
  <div>
    <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-0.5">{label}</p>
    <p className={`text-sm text-[#1A1A2E] font-medium ${mono ? 'font-mono' : ''}`}>
      {value || <span className="text-gray-300 italic">—</span>}
    </p>
  </div>
)

export default function ModalFactura({ venta, onCerrar, onEmitida }: Props) {
  const [copiado, setCopiado] = useState(false)
  const [nroFactura, setNroFactura] = useState('')
  const [confirmar, setConfirmar] = useState(false)

  const handleCopiar = async () => {
    await navigator.clipboard.writeText(copiarDatosARCA(venta))
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  const handleIrARCA = () => {
    handleCopiar()
    window.open(ARCA_URL, '_blank')
  }

  const handleMarcarEmitida = () => {
    onEmitida(venta.nroVenta, nroFactura || undefined)
  }

  const tipoColor: Record<string, string> = {
    A: 'bg-purple-100 text-purple-700 border-purple-200',
    B: 'bg-blue-100 text-blue-700 border-blue-200',
    C: 'bg-teal-100 text-teal-700 border-teal-200',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#1A1A2E]/60 backdrop-blur-sm"
        onClick={onCerrar}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto fade-in">
        {/* Header */}
        <div className="bg-[#1A1A2E] rounded-t-2xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded-full text-sm font-bold border ${tipoColor[venta.tipoComprobante]}`}>
              Factura {venta.tipoComprobante}
            </div>
            <div>
              <p className="text-white font-semibold text-sm">{venta.nombreComprador}</p>
              <p className="text-gray-400 font-mono text-xs"># {venta.nroVenta}</p>
            </div>
          </div>
          <button onClick={onCerrar} className="text-gray-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Monto destacado */}
        <div className="bg-[#FFE600] px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[#1A1A2E]/60 text-xs font-mono uppercase tracking-wide">Total a facturar</p>
            <p className="text-[#1A1A2E] text-3xl font-bold">{ars(venta.montoFacturar)}</p>
          </div>
          <div className="text-right">
            <p className="text-[#1A1A2E]/60 text-xs font-mono uppercase">Fecha</p>
            <p className="text-[#1A1A2E] font-semibold">{venta.fechaVenta}</p>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Datos del receptor */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <User size={14} className="text-[#3483FA]" />
              <h3 className="font-bold text-[#1A1A2E] text-sm uppercase tracking-wide">Receptor</h3>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <Campo label="Nombre / Razón Social" value={venta.nombreComprador} />
              <Campo label={`${venta.tipoDocumento}`} value={venta.nroDocumento} mono />
              <Campo label="Condición IVA" value={venta.condicionIVA} />
              <Campo label="Tipo comprobante" value={`Factura ${venta.tipoComprobante}`} />
            </div>
          </section>

          {/* Domicilio */}
          {venta.domicilio && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={14} className="text-[#3483FA]" />
                <h3 className="font-bold text-[#1A1A2E] text-sm uppercase tracking-wide">Domicilio</h3>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                <div className="col-span-2">
                  <Campo label="Dirección" value={venta.domicilio} />
                </div>
                <Campo label="Ciudad" value={venta.ciudad} />
                <Campo label="Provincia" value={venta.provincia} />
                <Campo label="Código Postal" value={venta.codigoPostal} mono />
              </div>
            </section>
          )}

          {/* Producto */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Package size={14} className="text-[#3483FA]" />
              <h3 className="font-bold text-[#1A1A2E] text-sm uppercase tracking-wide">Producto / Servicio</h3>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <Campo label="Descripción" value={venta.titulo} />
              <div className="grid grid-cols-3 gap-4">
                <Campo label="Cantidad" value={venta.unidades} />
                <Campo label="Precio unitario" value={ars(venta.precioUnitario)} mono />
                <Campo label="SKU" value={venta.sku || '—'} mono />
              </div>
            </div>
          </section>

          {/* Desglose financiero */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <FileText size={14} className="text-[#3483FA]" />
              <h3 className="font-bold text-[#1A1A2E] text-sm uppercase tracking-wide">Desglose ML</h3>
            </div>
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              {[
                { label: 'Ingresos por producto', value: venta.ingresosBrutos, highlight: false },
                { label: 'Ingresos por envío', value: venta.ingresosEnvio, highlight: false },
                { label: 'Cargo por venta', value: venta.cargoVenta, highlight: false },
                { label: 'Costo fijo', value: venta.costoFijo, highlight: false },
                { label: 'Costos de envío', value: venta.costosEnvio, highlight: false },
                { label: 'Neto ML (lo que cobrarás)', value: venta.total, highlight: true },
              ].map(({ label, value, highlight }) => (
                value !== 0 && (
                  <div key={label} className={`flex justify-between px-4 py-2 text-sm ${highlight ? 'bg-[#1A1A2E] text-white font-bold' : 'border-b border-gray-50'}`}>
                    <span className={highlight ? 'text-gray-300' : 'text-gray-500'}>{label}</span>
                    <span className={`font-mono ${highlight ? 'text-[#FFE600]' : value < 0 ? 'text-red-500' : 'text-[#1A1A2E]'}`}>
                      {ars(value)}
                    </span>
                  </div>
                )
              ))}
            </div>
          </section>

          {/* Nro de factura (para registrar después de emitir) */}
          {!confirmar ? (
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex gap-3">
                <button onClick={handleCopiar} className="btn-ghost flex-1 justify-center">
                  {copiado ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                  {copiado ? '¡Copiado!' : 'Copiar datos'}
                </button>
                <button onClick={handleIrARCA} className="btn-primary flex-1 justify-center">
                  <ExternalLink size={14} />
                  Abrir ARCA
                </button>
              </div>
              <button
                onClick={() => setConfirmar(true)}
                className="btn-yellow justify-center"
              >
                <Check size={14} />
                Marcar como emitida en ARCA
              </button>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-3">
              <p className="text-sm font-semibold text-green-800">¿Confirmás que ya emitiste esta factura en ARCA?</p>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Nro. de comprobante ARCA (opcional)</label>
                <input
                  type="text"
                  value={nroFactura}
                  onChange={e => setNroFactura(e.target.value)}
                  placeholder="Ej: 00001-00000123"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#3483FA]"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setConfirmar(false)} className="btn-ghost flex-1 justify-center text-xs">
                  Cancelar
                </button>
                <button onClick={handleMarcarEmitida} className="btn-primary flex-1 justify-center">
                  <Check size={14} />
                  Confirmar emitida
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
