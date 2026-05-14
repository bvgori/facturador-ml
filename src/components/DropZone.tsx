'use client'

import { useRef, useState } from 'react'
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react'

interface Props {
  onFile: (file: File) => void
  loading: boolean
  error: string | null
}

export default function DropZone({ onFile, loading, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) onFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFile(file)
  }

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          card p-12 flex flex-col items-center justify-center cursor-pointer
          border-2 border-dashed transition-all select-none
          ${dragging ? 'border-[#3483FA] bg-blue-50' : 'border-gray-200 hover:border-[#FFE600] hover:bg-yellow-50/30'}
          ${loading ? 'opacity-60 pointer-events-none' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={handleChange}
        />

        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-[#FFE600] border-t-[#3483FA] rounded-full animate-spin" />
            <p className="text-gray-500 font-medium">Procesando ventas…</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-[#FFE600] rounded-2xl flex items-center justify-center mb-4 shadow-sm">
              <FileSpreadsheet size={32} className="text-[#1A1A2E]" />
            </div>
            <h2 className="text-xl font-bold text-[#1A1A2E] mb-1">Subí el Excel de Mercado Libre</h2>
            <p className="text-gray-400 text-sm text-center mb-4">
              Arrastrá el archivo acá o hacé click para seleccionarlo
            </p>
            <div className="flex items-center gap-2 px-4 py-2 bg-[#FFE600] rounded-lg">
              <Upload size={14} className="text-[#1A1A2E]" />
              <span className="text-[#1A1A2E] font-bold text-sm">Seleccionar archivo .xlsx</span>
            </div>
            <p className="text-xs text-gray-300 mt-4 font-mono">
              Reporte: Ventas AR · Mercado Libre y Mercado Shops
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Instrucciones */}
      <div className="mt-6 card p-5">
        <h3 className="font-semibold text-sm text-gray-700 mb-3">¿Cómo exportar el reporte desde Mercado Libre?</h3>
        <ol className="space-y-1.5">
          {[
            'Andá a tu cuenta de Mercado Libre → Ventas',
            'Hacé click en "Descargar reporte de ventas"',
            'Seleccioná el período y el tipo: Ventas AR',
            'Descargá el archivo .xlsx y subilo acá',
          ].map((paso, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-500">
              <span className="w-5 h-5 bg-[#FFE600] rounded-full flex-shrink-0 flex items-center justify-center text-[#1A1A2E] font-bold text-xs">
                {i + 1}
              </span>
              {paso}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
