import type { Venta } from './parser'

/**
 * ARCA (ex-AFIP) no tiene una API pública de pre-llenado,
 * pero podemos copiar los datos al portapapeles en el formato
 * correcto para pegar en el comprobante web.
 * 
 * URL de ARCA para emitir comprobante:
 * https://comprobantes.afip.gob.ar/individual/index.aspx
 */
export const ARCA_URL = 'https://comprobantes.afip.gob.ar/individual/index.aspx'

export interface DatosARCA {
  tipoComprobante: string // "Factura B", "Factura A", "Factura C"
  puntoVenta: string
  fecha: string
  condicionVenta: string // "Contado"
  receptor: {
    nombre: string
    cuit: string
    tipoDoc: string
    nroDoc: string
    domicilio: string
    condicionIVA: string
  }
  concepto: string
  precioUnitario: number
  cantidad: number
  importeTotal: number
}

export function buildDatosARCA(venta: Venta): DatosARCA {
  const tiposComprobante: Record<string, string> = {
    A: 'Factura A',
    B: 'Factura B',
    C: 'Factura C',
  }

  return {
    tipoComprobante: tiposComprobante[venta.tipoComprobante] ?? 'Factura B',
    puntoVenta: '00001', // configurar según tu punto de venta
    fecha: venta.fechaVenta || new Date().toISOString().slice(0, 10),
    condicionVenta: 'Contado',
    receptor: {
      nombre: venta.nombreComprador,
      cuit: venta.nroDocumento,
      tipoDoc: venta.tipoDocumento,
      nroDoc: venta.nroDocumento,
      domicilio: [venta.domicilio, venta.ciudad, venta.provincia].filter(Boolean).join(', '),
      condicionIVA: venta.condicionIVA,
    },
    concepto: venta.titulo,
    precioUnitario: venta.precioUnitario,
    cantidad: venta.unidades,
    importeTotal: venta.montoFacturar,
  }
}

export function copiarDatosARCA(venta: Venta): string {
  const d = buildDatosARCA(venta)
  return `TIPO: ${d.tipoComprobante}
FECHA: ${d.fecha}
PUNTO DE VENTA: ${d.puntoVenta}
CONDICIÓN DE VENTA: ${d.condicionVenta}

RECEPTOR:
  Nombre / Razón Social: ${d.receptor.nombre}
  ${d.receptor.tipoDoc}: ${d.receptor.nroDoc}
  Domicilio: ${d.receptor.domicilio}
  Condición IVA: ${d.receptor.condicionIVA}

DETALLE:
  Concepto: ${d.concepto}
  Cantidad: ${d.cantidad}
  Precio Unitario: $${d.precioUnitario.toLocaleString('es-AR')}
  TOTAL: $${d.importeTotal.toLocaleString('es-AR')}

# Venta ML: ${venta.nroVenta}`
}
