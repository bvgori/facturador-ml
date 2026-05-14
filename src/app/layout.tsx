import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Facturador ML → ARCA',
  description: 'Procesá tus ventas de Mercado Libre y emití facturas en ARCA automáticamente',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
