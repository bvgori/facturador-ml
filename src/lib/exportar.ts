import * as XLSX from 'xlsx'
import type { Venta } from './parser'

export function exportarHistorialExcel(ventas: Venta[]): void {
  const filas = ventas.map(v => ({
    'Fecha de Venta': v.fechaVenta,
    '# de Venta ML': v.nroVenta,
    'Comprador': v.nombreComprador,
    'DNI/CUIT': v.nroDocumento,
    'Condición IVA': v.condicionIVA,
    'Ciudad': v.ciudad,
    'Provincia': v.provincia,
    'Tipo Comprobante': v.tipoComprobante,
    'Monto a Facturar (ARS)': v.montoFacturar,
    'Producto': v.titulo,
    'Unidades': v.unidades,
    'SKU': v.sku,
    '# Publicación ML': v.nroPublicacion,
    'Mes Facturación ML': v.mesFacturacion,
    'Estado Venta': v.estado,
    'Emitida': v.emitida ? 'Sí' : 'No',
    'Nro. Factura ARCA': v.nroFactura ?? '',
    'Total Neto ML (ARS)': v.total,
  }))

  const ws = XLSX.utils.json_to_sheet(filas)

  // Anchos de columna
  const cols = [
    { wch: 14 }, { wch: 20 }, { wch: 30 }, { wch: 14 },
    { wch: 22 }, { wch: 20 }, { wch: 20 }, { wch: 14 },
    { wch: 20 }, { wch: 40 }, { wch: 10 }, { wch: 14 },
    { wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 10 },
    { wch: 20 }, { wch: 18 },
  ]
  ws['!cols'] = cols

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Facturas Emitidas')

  const fecha = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `Facturas_ARCA_${fecha}.xlsx`)
}

export function exportarResumenExcel(ventas: Venta[]): void {
  const emitidas = ventas.filter(v => v.emitida)
  const pendientes = ventas.filter(v => !v.emitida)

  const resumen = [
    { 'Concepto': 'Total ventas procesadas', 'Valor': ventas.length },
    { 'Concepto': 'Facturas emitidas', 'Valor': emitidas.length },
    { 'Concepto': 'Facturas pendientes', 'Valor': pendientes.length },
    { 'Concepto': 'Total facturado (ARS)', 'Valor': emitidas.reduce((s, v) => s + v.montoFacturar, 0) },
    { 'Concepto': 'Pendiente a facturar (ARS)', 'Valor': pendientes.reduce((s, v) => s + v.montoFacturar, 0) },
  ]

  const wsRes = XLSX.utils.json_to_sheet(resumen)
  const wsDetalle = XLSX.utils.json_to_sheet(ventas.map(v => ({
    'Fecha': v.fechaVenta,
    '# Venta': v.nroVenta,
    'Comprador': v.nombreComprador,
    'Tipo': v.tipoComprobante,
    'Monto (ARS)': v.montoFacturar,
    'Estado': v.emitida ? 'Emitida' : 'Pendiente',
    'Nro. Factura': v.nroFactura ?? '',
  })))

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, wsRes, 'Resumen')
  XLSX.utils.book_append_sheet(wb, wsDetalle, 'Detalle')

  const fecha = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, `Resumen_Facturas_ML_${fecha}.xlsx`)
}
