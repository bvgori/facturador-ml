'use client'

import { useState, useCallback } from 'react'
import { parsearExcelML, type Venta } from '@/lib/parser'
import { exportarHistorialExcel } from '@/lib/exportar'
import DropZone from '@/components/DropZone'
import TablaFacturas from '@/components/TablaFacturas'
import ModalFactura from '@/components/ModalFactura'
import Resumen from '@/components/Resumen'
import { Download, RefreshCw } from 'lucide-react'

export default function Home() {
  const [ventas, setVentas] = useState<Venta[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ventaSeleccionada, setVentaSeleccionada] = useState<Venta | null>(null)
  const [filtro, setFiltro] = useState<'todas' | 'pendientes' | 'emitidas'>('pendientes')

  const handleFile = useCallback(async (file: File) => {
    setLoading(true)
    setError(null)
    try {
      const buffer = await file.arrayBuffer()
      const resultado = parsearExcelML(buffer)
      setVentas(resultado)
      setFiltro('pendientes')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al procesar el archivo')
    } finally {
      setLoading(false)
    }
  }, [])

  const marcarEmitida = useCallback((nroVenta: string, nroFactura?: string) => {
    setVentas(prev =>
      prev.map(v =>
        v.nroVenta === nroVenta ? { ...v, emitida: true, nroFactura } : v
      )
    )
    setVentaSeleccionada(null)
  }, [])

  const resetear = () => {
    setVentas([])
    setError(null)
  }

  const ventasFiltradas = ventas.filter(v => {
    if (filtro === 'pendientes') return !v.emitida
    if (filtro === 'emitidas') return v.emitida
    return true
  })

  const emitidas = ventas.filter(v => v.emitida)
  const pendientes = ventas.filter(v => !v.emitida)

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Header */}
      <header className="bg-[#FFE600] border-b-4 border-[#1A1A2E]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#1A1A2E] rounded-lg flex items-center justify-center">
              <span className="text-[#FFE600] font-mono font-bold text-sm">ML</span>
            </div>
            <div>
              <h1 className="font-bold text-[#1A1A2E] text-lg leading-tight">Facturador ML → ARCA</h1>
              <p className="text-[#1A1A2E]/60 text-xs font-mono">Mercado Libre · Facturación automática</p>
            </div>
          </div>
          {ventas.length > 0 && (
            <div className="flex gap-2">
              <button onClick={resetear} className="btn-ghost">
                <RefreshCw size={14} />
                Nuevo Excel
              </button>
              <button onClick={() => exportarHistorialExcel(ventas)} className="btn-primary">
                <Download size={14} />
                Exportar historial
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Upload zone */}
        {ventas.length === 0 && (
          <DropZone onFile={handleFile} loading={loading} error={error} />
        )}

        {/* Dashboard */}
        {ventas.length > 0 && (
          <>
            <Resumen total={ventas.length} pendientes={pendientes.length} emitidas={emitidas.length}
              montoTotal={ventas.reduce((s, v) => s + v.montoFacturar, 0)}
              montoEmitido={emitidas.reduce((s, v) => s + v.montoFacturar, 0)}
            />

            {/* Filtros */}
            <div className="flex gap-2">
              {(['todas', 'pendientes', 'emitidas'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFiltro(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    filtro === f
                      ? 'bg-[#1A1A2E] text-white'
                      : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {f === 'todas' ? `Todas (${ventas.length})`
                    : f === 'pendientes' ? `Pendientes (${pendientes.length})`
                    : `Emitidas (${emitidas.length})`}
                </button>
              ))}
            </div>

            <TablaFacturas
              ventas={ventasFiltradas}
              onSeleccionar={setVentaSeleccionada}
            />
          </>
        )}
      </main>

      {/* Modal */}
      {ventaSeleccionada && (
        <ModalFactura
          venta={ventaSeleccionada}
          onCerrar={() => setVentaSeleccionada(null)}
          onEmitida={marcarEmitida}
        />
      )}
    </div>
  )
}
