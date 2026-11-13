# Plan de captación local de LambertWorks

Objetivo: que propietarios de Plymouth Meeting, Blue Bell y Skippack entiendan los servicios existentes y puedan solicitar un presupuesto. No se promete una posición en Google ni un volumen de clientes.

## Dirección y límites

Mantener la identidad visual, URLs, fotografías y servicios actuales. Inglés para la web; lenguaje directo, sin superlativos ni promesas nuevas. Priorizar claridad de servicio, cobertura y contacto sobre animaciones o rediseño. Antislop: `during`, elegido por el usuario para esta sesión. ENERGY 1 / RHYTHM 1 / MOTION 1 para esta intervención; no agregar efectos, activos ni estructura de navegación.

La skill `competitor-analysis-positioning` fue diseñada para comparar SaaS con software a medida. Aquí solo se reutiliza su método de comparación y sus preguntas sobre diferenciación; sus argumentos de precios, propiedad y soporte no aplican a servicios de reparación.

## Ejecución paso a paso

1. **Base de medición — `site-audit`**
   - [x] Conservar diagnóstico, ventanas y JSON de octubre/noviembre en `reports/`.
   - [x] Separar impresiones/clics, sesiones y solicitudes; no atribuir causalidad con muestras pequeñas.
   - [ ] Al publicar, comprobar recepción real en GA4 y registrar la fecha de despliegue.
   - Resultado: referencia reproducible; `2026-11-12-home.md`.
2. **Competencia y posicionamiento — `competitor-analysis-positioning`**
   - [x] Consultar páginas propias de competidores con cobertura coincidente.
   - [x] Comparar servicios, cobertura, propuesta y contacto; no usar la búsqueda como prueba de ranking local ni dar por ciertas sus promesas.
   - [x] Definir mensaje de LambertWorks a partir de su código y datos del negocio, sin afirmar exclusividad.
   - Resultado: `2026-11-12-local-positioning.md`.
3. **Mensaje y contacto — `antislop-copywriting`**
   - [x] Conservar H1 principal y aclarar drywall, pintura, carpintería y reparaciones domésticas.
   - [x] Hacer visible el núcleo de cobertura; otras localidades deben consultar disponibilidad.
   - [x] Alinear metadatos y explicación del formulario con el contacto real por correo.
   - [x] No publicar cifras o testimonios sin respaldo localizable; conservar testimonios en fuente y registrar las cifras originales para revisión del propietario.
   - Resultado: cambios acotados con pruebas de regresión, sin inventar servicios o garantías.
4. **Arquitectura de contenido y enlaces — `site-audit` + `antislop-copywriting`**
   - [x] Enlazar desde la home las guías ya existentes y relevantes para cada servicio.
   - [x] Mantener separación entre home de servicio y guía informativa honey-do.
   - [x] Evitar páginas duplicadas por localidad y no promocionar reparación estructural por aparecer en consultas.
   - Resultado: enlaces rastreables y comprensibles antes de crear más URLs.
5. **Contenido útil — `blog-post`**
   - [x] Preparar brief inicial en `2026-11-12-local-positioning.md`; no se publicó artículo ni se creó portada.
   - [x] Priorizar la mejora de la guía existente de drywall a partir de GSC y su contenido actual; las preguntas reales de clientes quedan pendientes de aportación del propietario.
   - [x] Investigación delegada completada y revisada: `research/2026-11-12-drywall-editorial-brief.md`, con tres fuentes primarias y límites de uso.
   - [x] Mejorar la guía existente en su URL actual, con checklist de fotos/detalles, límites de diagnóstico y referencias técnicas; sin crear una página ni afirmar historias del negocio.
   - [x] Mantener la imagen existente sin alterarla; su procedencia/autorización no quedó verificada y no se presenta como trabajo propio.
   - [x] Validar contenido, enlaces y metadatos; ver `2026-11-12-drywall-guide-validation.md`.
   - [ ] Confirmar con el propietario la procedencia de la imagen antes de atribuirla al negocio o reemplazarla por un caso real.
   - Estado: cambios comprobados en código local; no desplegados ni medidos en producción. La condición de portada de `blog-post` corresponde a crear un artículo nuevo, descartado aquí para no duplicar la guía.
6. **Validación — pruebas existentes + gate antislop**
   - [x] Tests primero: cambios esperados deben fallar antes de implementarlos.
   - [x] Ejecutar tests, lint y build.
   - [x] Navegador móvil/escritorio: hidratación, accesibilidad, texto, navegación y contacto. No enviar datos a analítica real desde pruebas.
   - [x] Registrar gate limitado a cambios de esta iteración y pendientes fuera del alcance; no certificar toda la landing por inferencia.
7. **Publicación y seguimiento — `site-audit`**
   - [ ] Despliegue únicamente con autorización; no incluido en esta ejecución.
   - [ ] Revisar Google Business Profile, categoría, servicios, cobertura y consistencia de contacto con acceso o información del propietario. No crear ubicación física ficticia.
   - [ ] Comprobar eventos después de publicar; comparar PSI en condiciones equivalentes.
   - [ ] Comparar 28 días completos posteriores al despliegue, más el desfase de GSC, con la referencia guardada.
   - Éxito: más visitas locales relevantes y solicitudes verificables; no solo más puntuación Lighthouse.

## Pendientes que requieren evidencia o acceso

Respaldo de cifras y testimonios; contexto de fotografías para casos de estudio; ficha de Google Business Profile; recepción en GA4; mecanismo de envío real del formulario. No se sustituirán con datos inventados ni se contratarán proveedores automáticamente.

## Ajuste surgido de la verificación visual

En el preview móvil de 390 × 844, la imagen aparecía antes del título y dejaba el CTA fuera del viewport inicial. Se añadió una prueba que reprodujo el fallo y se cambió solo la dirección de apilado del hero por debajo del breakpoint `lg`: texto y contacto antes que imagen. Escritorio mantiene el orden lateral existente. No es una afirmación de mejora de posicionamiento o LCP. Skills de apoyo: `antislop-layoutmobile` y `antislop-ui`.

Validación de la iteración inicial: `2026-11-12-local-growth-validation.md`. La continuación de la guía existente está documentada en `2026-11-12-drywall-guide-validation.md` (37 pruebas Node, 19 de navegador, lint y build aprobados). Despliegue y medición posterior siguen pendientes.
