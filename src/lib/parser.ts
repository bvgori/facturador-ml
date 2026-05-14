import * as XLSX from 'xlsx'

export type CondicionIVA = 'Consumidor Final' | 'Responsable Inscripto' | 'Monotributista' | 'Exento' | 'No Gravado'
export type TipoDocumento = 'DNI' | 'CUIT' | 'CUIL' | 'Otro'
export type TipoComprobante = 'B' | 'A' | 'C'

export interface Venta {
  // Identificación
  nroVenta: string
  fechaVenta: string
  estado: string
  // Producto
  titulo: string
  sku: string
  nroPublicacion: string
  unidades: number
  precioUnitario: number
  // Financiero
  ingresosBrutos: number
  cargoVenta: number
  costoFijo: number
  costoCuotas: number
  ingresosEnvio: number
  costosEnvio: number
  total: number
  mesFacturacion: string
  // Comprador
  nombreComprador: string
  condicionIVA: CondicionIVA
  tipoDocumento: TipoDocumento
  nroDocumento: string
  domicilio: string
  ciudad: string
  provincia: string
  codigoPostal: string
  // Factura calculada
  tipoComprobante: TipoComprobante
  montoFacturar: number
  facturaAdjunta: string
  // Control
  emitida: boolean
  nroFactura?: string
}

function parseFecha(raw: string): string {
  if (!raw) return ''
  // "13 de mayo de 2026 21:49 hs." → "2026-05-13"
  const meses: Record<string, string> = {
    enero: '01', febrero: '02', marzo: '03', abril: '04',
    mayo: '05', junio: '06', julio: '07', agosto: '08',
    septiembre: '09', octubre: '10', noviembre: '11', diciembre: '12',
  }
  const m = raw.match(/(\d+) de (\w+) de (\d{4})/)
  if (m) {
    const [, dia, mes, anio] = m
    return `${anio}-${meses[mes.toLowerCase()] ?? '??'}-${dia.padStart(2, '0')}`
  }
  return raw
}

function parseDocumento(raw: string): { tipo: TipoDocumento; nro: string } {
  if (!raw) return { tipo: 'DNI', nro: '' }
  const m = raw.match(/(DNI|CUIT|CUIL)[:\s]+([0-9\-]+)/i)
  if (m) return { tipo: m[1].toUpperCase() as TipoDocumento, nro: m[2].replace(/-/g, '') }
  return { tipo: 'DNI', nro: raw }
}

function inferirTipoComprobante(condicion: CondicionIVA): TipoComprobante {
  if (condicion === 'Responsable Inscripto') return 'A'
  if (condicion === 'Monotributista') return 'C'
  return 'B'
}

function num(v: unknown): number {
  if (v === null || v === undefined || v === '') return 0
  const n = Number(v)
  return isNaN(n) ? 0 : n
}

function str(v: unknown): string {
  if (v === null || v === undefined) return ''
  return String(v).trim()
}

export function parsearExcelML(buffer: ArrayBuffer): Venta[] {
  const wb = XLSX.read(buffer, { type: 'array' })
  const ws = wb.Sheets[wb.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }) as unknown[][]

  // Buscar la fila de encabezados (contiene "# de venta")
  let headerRow = -1
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].some(c => str(c).includes('# de venta'))) {
      headerRow = i
      break
    }
  }
  if (headerRow === -1) throw new Error('No se encontró la fila de encabezados en el Excel')

  const headers = rows[headerRow].map(h => str(h))

  const col = (name: string) => headers.findIndex(h => h.includes(name))

  // Índices de columnas clave
  const idx = {
    nroVenta:       col('# de venta'),
    fechaVenta:     col('Fecha de venta'),
    estado:         col('Estado'),
    unidades:       col('Unidades'),
    ingresosBrutos: col('Ingresos por productos'),
    cargoVenta:     col('Cargo por venta'),
    costoFijo:      col('Costo fijo'),
    costoCuotas:    col('Costo por ofrecer cuotas'),
    ingresosEnvio:  col('Ingresos por envío'),
    costosEnvio:    col('Costos de envío'),
    total:          col('Total (ARS)'),
    mesFacturacion: col('Mes de facturación'),
    sku:            col('SKU'),
    nroPublicacion: col('# de publicación'),
    titulo:         col('Título de la publicación'),
    precioUnitario: col('Precio unitario de venta'),
    facturaAdjunta: col('Factura adjunta'),
    datosPersonales: col('Datos personales'),
    tipoDocumento:  col('Tipo y número de documento'),
    domicilio:      col('Domicilio'),
    ciudad:         col('Ciudad'),
    provincia:      col('Estado'),   // columna "Estado" en sección Compradores
    codigoPostal:   col('Código postal'),
    condicionIVA:   col('Condición fiscal'),
    nombreComprador: col('Comprador'),
  }

  const ventas: Venta[] = []

  for (let i = headerRow + 1; i < rows.length; i++) {
    const r = rows[i]
    const nroVenta = str(r[idx.nroVenta])
    if (!nroVenta || !nroVenta.match(/^\d+$/)) continue

    const docRaw = str(r[idx.tipoDocumento])
    const { tipo: tipoDoc, nro: nroDoc } = parseDocumento(docRaw)

    const condicion = (str(r[idx.condicionIVA]) || 'Consumidor Final') as CondicionIVA
    const total = num(r[idx.total])
    const ingresosBrutos = num(r[idx.ingresosBrutos])
    const ingresosEnvio = num(r[idx.ingresosEnvio])
    // Monto a facturar = ingresos por producto + ingresos por envío (lo que el comprador pagó)
    const montoFacturar = ingresosBrutos + (ingresosEnvio > 0 ? ingresosEnvio : 0)

    // Determinar provincia: buscar columna "Estado" que esté DESPUÉS de "Ciudad" y de "Compradores"
    // En el Excel, hay 2 columnas "Estado": la de la venta (col 2) y la provincial (col ~40)
    // Tomamos la que está después de "Ciudad"
    const ciudadIdx = idx.ciudad
    const provinciaIdx = headers.findIndex((h, i) => i > ciudadIdx && h === 'Estado')

    ventas.push({
      nroVenta,
      fechaVenta: parseFecha(str(r[idx.fechaVenta])),
      estado: str(r[idx.estado]),
      titulo: str(r[idx.titulo]),
      sku: str(r[idx.sku]),
      nroPublicacion: str(r[idx.nroPublicacion]),
      unidades: num(r[idx.unidades]),
      precioUnitario: num(r[idx.precioUnitario]),
      ingresosBrutos,
      cargoVenta: num(r[idx.cargoVenta]),
      costoFijo: num(r[idx.costoFijo]),
      costoCuotas: num(r[idx.costoCuotas]),
      ingresosEnvio,
      costosEnvio: num(r[idx.costosEnvio]),
      total,
      mesFacturacion: str(r[idx.mesFacturacion]),
      nombreComprador: str(r[idx.nombreComprador]),
      condicionIVA: condicion,
      tipoDocumento: tipoDoc,
      nroDocumento: nroDoc,
      domicilio: str(r[idx.domicilio]),
      ciudad: str(r[idx.ciudad]),
      provincia: provinciaIdx >= 0 ? str(r[provinciaIdx]) : '',
      codigoPostal: str(r[idx.codigoPostal]),
      tipoComprobante: inferirTipoComprobante(condicion),
      montoFacturar,
      facturaAdjunta: str(r[idx.facturaAdjunta]),
      emitida: false,
    })
  }

  return ventas
}
