interface Props {
  total: number
  pendientes: number
  emitidas: number
  montoTotal: number
  montoEmitido: number
}

const ars = (n: number) => `$${n.toLocaleString('es-AR', { minimumFractionDigits: 0 })}`

export default function Resumen({ total, pendientes, emitidas, montoTotal, montoEmitido }: Props) {
  const pct = total > 0 ? Math.round((emitidas / total) * 100) : 0

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 fade-in">
      <div className="card p-4">
        <p className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-1">Total ventas</p>
        <p className="text-3xl font-bold text-[#1A1A2E]">{total}</p>
      </div>
      <div className="card p-4 border-l-4 border-orange-400">
        <p className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-1">Pendientes</p>
        <p className="text-3xl font-bold text-orange-500">{pendientes}</p>
        <p className="text-xs text-gray-400 mt-1">{ars(montoTotal - montoEmitido)}</p>
      </div>
      <div className="card p-4 border-l-4 border-green-400">
        <p className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-1">Emitidas</p>
        <p className="text-3xl font-bold text-green-600">{emitidas}</p>
        <p className="text-xs text-gray-400 mt-1">{ars(montoEmitido)}</p>
      </div>
      <div className="card p-4">
        <p className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-1">Progreso</p>
        <p className="text-3xl font-bold text-[#3483FA]">{pct}%</p>
        <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
          <div
            className="bg-[#3483FA] h-1.5 rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  )
}
