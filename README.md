# Facturador ML → ARCA

Procesá tus ventas de **Mercado Libre** y emití facturas en **ARCA (ex-AFIP)** en un click.

## ¿Qué hace?

1. **Subís** el Excel de ventas que exportás desde Mercado Libre
2. La app **parsea automáticamente** todos los campos: comprador, DNI/CUIT, condición IVA, monto, producto
3. **Inferís el tipo de comprobante**: Factura A / B / C según la condición fiscal del comprador
4. Hacés click en **"Abrir ARCA"** → se copian los datos al portapapeles → pegás directamente en el formulario de ARCA
5. Marcás la factura como emitida con el número de comprobante
6. **Exportás el historial** a Excel con todo el detalle

## Setup local

```bash
# Clonar el repo
git clone https://github.com/TU_USUARIO/facturador-ml.git
cd facturador-ml

# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000)

## Deploy en Vercel (1 click)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/TU_USUARIO/facturador-ml)

O manualmente:

```bash
npm i -g vercel
vercel
```

## Estructura del proyecto

```
src/
├── app/
│   ├── page.tsx          # Página principal
│   ├── layout.tsx        # Layout raíz
│   └── globals.css       # Estilos globales
├── components/
│   ├── DropZone.tsx      # Upload del Excel
│   ├── TablaFacturas.tsx # Listado de facturas
│   ├── ModalFactura.tsx  # Vista detallada + botón ARCA
│   └── Resumen.tsx       # Stats / KPIs
└── lib/
    ├── parser.ts         # Parser del Excel de ML
    ├── arca.ts           # Integración con ARCA
    └── exportar.ts       # Export a Excel propio
```

## Columnas que usa del Excel de ML

| Campo app         | Columna ML                              |
|-------------------|-----------------------------------------|
| Comprador         | Comprador                               |
| DNI/CUIT          | Tipo y número de documento              |
| Condición IVA     | Condición fiscal (IVA)                  |
| Monto a facturar  | Ingresos por productos + Ingresos envío |
| Tipo comprobante  | Inferido desde condición IVA            |
| Domicilio         | Domicilio, Ciudad, Estado, CP           |
| Producto          | Título de la publicación                |

## Notas importantes

- **ARCA no tiene API pública de pre-llenado**, así que la app copia los datos al portapapeles para que los pegués en el formulario web de ARCA.
- Los datos nunca salen de tu navegador: todo el procesamiento es **100% local** (no hay backend).
- El Excel de historial se guarda en tu computadora con `Exportar historial`.

## Configuración

Para cambiar el **punto de venta** por defecto, editá `src/lib/arca.ts`:

```ts
puntoVenta: '00001', // ← cambiá este valor
```

## Stack

- [Next.js 14](https://nextjs.org) · App Router
- [Tailwind CSS](https://tailwindcss.com)
- [SheetJS (xlsx)](https://sheetjs.com) · parse y export de Excel
- [Lucide React](https://lucide.dev) · íconos
- Deploy: [Vercel](https://vercel.com)
