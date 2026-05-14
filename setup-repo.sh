#!/bin/bash
# setup-repo.sh — inicializa el repo git y lo conecta a GitHub

set -e

echo "🚀 Inicializando repo git..."
git init
git add .
git commit -m "feat: init facturador ML → ARCA

- Parser de Excel de Mercado Libre (ventas AR)
- Inferencia automática de tipo de comprobante A/B/C
- Modal de factura pre-completada con todos los campos
- Integración con ARCA (copia al portapapeles + abre URL)
- Export de historial a Excel propio
- UI estilo ML con Tailwind CSS + Next.js 14"

echo ""
echo "✅ Repo inicializado con el commit inicial."
echo ""
echo "👉 Próximos pasos:"
echo "   1. Creá un repo en GitHub: https://github.com/new"
echo "   2. Ejecutá:"
echo "      git remote add origin https://github.com/TU_USUARIO/facturador-ml.git"
echo "      git branch -M main"
echo "      git push -u origin main"
echo ""
echo "   3. En Vercel: https://vercel.com/new"
echo "      → Import Git Repository → elegís el repo → Deploy"
echo ""
echo "🎉 ¡Listo! La app queda deployada automáticamente."
