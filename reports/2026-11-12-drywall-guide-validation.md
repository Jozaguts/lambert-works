# Validación de la guía de drywall

**Fecha:** 2026-11-12  
**Alcance:** mejora local de la guía existente `drywall-repair-plymouth-meeting-pa`.

## Cambios

- Se amplió la preparación para solicitar un presupuesto con una lista de fotos y detalles útiles: vista cercana y amplia, iluminación normal, tamaño aproximado, historial conocido y pintura disponible.
- Se aclaró que fotos no diagnostican causas ocultas y que la coincidencia de pintura no se puede garantizar. Se incluyó una recomendación prudente de evaluación calificada ante posibles riesgos.
- Se limitaron las localidades principales a Plymouth Meeting, Blue Bell y Skippack, confirmadas por el propietario; localidades cercanas deben consultar disponibilidad.
- Se corrigió el CTA para explicar que el formulario prepara un correo que la persona revisa, adjunta fotos y envía.
- Se agregaron referencias técnicas de [USG](https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/finishing-decorating-gypsum-panels-white-paper-en-J2010.pdf), [Sherwin-Williams](https://www.sherwin-williams.com/homeowners/how-to/painting/interior-painting-how-tos/caring-for-your-painted-walls/sw-article-tips-for-touch-ups) y [Gypsum Association](https://gypsumpublications.com/product/assessing-water-damage-to-gypsum-board-ga-231-2025-pdf-download/). La investigación y sus límites constan en `reports/research/2026-11-12-drywall-editorial-brief.md`.

## Límites

Se conservó la URL, el artículo y su imagen existentes; no se creó otra página ni activo, ni se añadieron testimonios, credenciales, garantías, precios o datos de trabajos. La procedencia/autorización de la imagen existente no fue verificada y no se atribuye como trabajo propio. Cambios verificados localmente; no desplegados. No se confirmó recepción de correos ni métricas de producción.

## Verificación local

- `pnpm lint`: aprobado.
- `pnpm build`: aprobado; prerender incluyó las seis rutas existentes.
- `node --test --test-isolation=none tests/*.test.js`: 37/37 aprobados.
- Playwright en vista móvil/escritorio: 19/19 aprobados, incluido el artículo de drywall.
- `git diff --check`: aprobado.
- PageSpeed no se volvió a ejecutar.
