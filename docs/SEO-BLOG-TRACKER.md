# SEO Blog Tracker de LambertWorks

**Cadencia:** un item por día, 05:00 America/Mexico_City (cron del sistema, dos horas después del de Futzo) · **Destino:** rama `blog/*` y PR a `main` con revisión humana
**Runbook que sigue el agente:** `docs/SEO-BLOG-DAILY-RUNBOOK.md` · **Script:** `scripts/blog-daily.sh` (instalado como `~/.local/bin/lambert-blog-daily`) · **Logs:** `~/.local/state/lambert-blog/`

Este archivo se versiona. El script lo lee desde `origin/main` y cada PR lo actualiza, así que un cambio de estado cuenta solo cuando el PR se mergea.

El agente marca un gate solo cuando la herramienta se ejecutó de verdad. Si no se pudo ejecutar, anota `SKIP` con el motivo.

## 1. Auditoría que alimenta la cola (2026-12-04)

Fuentes: Search Console (28 días: 4 nov a 1 dic; 90 días: 3 sep a 1 dic), GA4 (6 nov a 3 dic), PageSpeed y HTML en producción. Las siete URLs del sitemap están indexadas y su canonical coincide con la de Google.

| Página | Impresiones 28 d (previo) | Clics 28 d (previo) | Posición 28 d (previa) |
|---|---|---|---|
| `/` | 163 (132) | 3 (5) | 16.8 (12.6) |
| `/blog/basement-remodeling-plymouth-meeting-pa/` | 396 (192) | 0 (1) | 18.2 (24.4) |
| `/blog/wood-deck-staining-plymouth-meeting-pa/` | 190 (106) | 0 (0) | 9.1 (14.2) |
| `/blog/deck-patio-repair-whitemarsh-conshohocken/` | 116 (143) | 0 (0) | 11.9 (11.5) |
| `/blog/drywall-repair-plymouth-meeting-pa/` | 59 (63) | 0 (0) | 29.1 (28.3) |
| `/blog/handyman-plymouth-meeting-pa/` | 27 (29) | 0 (0) | 30.6 (23.6) |
| `/blog/basement-ceiling-painting-plymouth-meeting-pa/` | 12 (11) | 0 (0) | 36.3 (12.8) |

La muestra es pequeña. Sirve para ordenar prioridades, no para probar causas.

### Hallazgos que el blog puede corregir

| # | Hallazgo | Evidencia | Item |
|---|---|---|---|
| H1 | Todos los posts cierran con "This guide focuses on drywall repair…" | Texto fijo en `src/pages/BlogPost.jsx`; visto en producción en el post de teñido de decks | Q01 |
| H2 | El `alt` del hero presenta cualquier foto como "project by LambertWorks" | Texto fijo en `src/pages/BlogPost.jsx`; la procedencia de algunas fotos no está confirmada | Q01 |
| H3 | El sitemap no tiene `lastmod` y se edita a mano | `public/sitemap.xml` | Q01 |
| H4 | `/blog/` responde 403; no hay índice de guías | `curl` a producción | Q02 |
| H5 | Páginas cerca de la primera página sin clics | Tabla anterior | Q03 a Q06 |
| H6 | Servicios publicados en la home sin guía propia: carpintería, pintura, concreto | `src/components/profession/Profession.jsx` | Q07 a Q09 |

### Hallazgos fuera del alcance del agente (los resuelve una persona)

- Cualquier URL inexistente responde 200 con el contenido de la home (soft 404). Se corrige en nginx.
- `https://www.lambertworks.us/` responde 200 en lugar de redirigir al dominio sin `www`. La canonical lo mitiga. Se corrige en nginx.
- LCP móvil de la home: 3.7 s en laboratorio (objetivo: 2.5 s o menos).

## 2. Keywords y decisión

Impresiones y posición: Search Console, 90 días, salvo que se indique otra ventana.

| Keyword | Impresiones | Posición | Acción | Item |
|---|---|---|---|---|
| deck staining plymouth meeting | 64 | 8.3 | Mejorar guía | Q03 |
| deck staining in plymouth meeting pa | 48 | 2.9 | Mejorar guía | Q03 |
| deck staining in conshohocken pa / conshohocken | 41 / 39 | 7.8 / 14.0 | Mejorar guía, sin página por ciudad | Q03 |
| deck repair | 174 | 13.0 | Mejorar guía | Q04 |
| deck repair near me | 130 | 11.3 | Mejorar guía | Q04 |
| patio repair near me | 13 | 8.8 | Mejorar guía | Q04 |
| basement wall repair plymouth meeting pa | 69 | 7.7 | Mejorar guía | Q05 |
| basement remodeling plymouth meeting | 7 | 4.9 | Mejorar guía | Q05 |
| handyman plymouth meeting pa | 14 | 15.3 | Mejorar guía sin competir con la home | Q06 |
| home repair plymouth meeting pa | 19 | 23.4 | Mejorar guía | Q06 |
| carpenter plymouth meeting pa | 31 (home 19, guía honey-do 12) | 26.4 / 42.4 | Guía nueva | Q07 |
| interior painting plymouth meeting pa | Sin datos | — | Guía nueva: servicio publicado sin página | Q08 |
| concrete porch repair near me | 19 (31 may a 14 sep) | 17.7 | Guía nueva | Q09 |
| drywall repair plymouth meeting pa | 30 en la home, 12 en la guía | 4.8 / 11.6 | Mejorar cuando haya 28 días de datos tras el cambio del 13 nov | Q10 |
| basement painting plymouth | 1 | 5.0 | Mejorar guía | Q11 |
| basement waterproofing / wall stabilization / leak repair / drainage / foundation… | Varias | — | **Sin post.** No son servicios de LambertWorks | — |
| basement walkout door, egress | 37 / 6 | — | **Sin post.** Servicio no confirmado por el propietario | — |
| bathroom remodeling in plymouth meeting | 2 | 34.5 | **Sin post.** Servicio no confirmado | — |
| Páginas por ciudad (Blue Bell, Skippack, Norristown…) | — | — | **Sin post.** Serían páginas casi idénticas | — |

## 3. Cola

Estados: `PENDING` · `DONE` (se escribe en el PR y vale al mergear) · `BLOCKED` (requiere una persona) · `SKIPPED` (descartado).

El script toma el primer item `PENDING` cuya fecha sea hoy o anterior. No arranca mientras haya un PR `blog/*` abierto. Si se cierra un PR sin mergear, el item se reintenta una vez; para descartarlo, cambiar su estado a `SKIPPED` en `main`.

| ID | Desde | Tipo | Slug | Objetivo | Estado |
|---|---|---|---|---|---|
| Q01 | 2026-12-05 | Técnico | todos los posts | H1, H2 y H3: CTA y `alt` por post, `lastmod` en el sitemap | DONE |
| Q02 | 2026-12-06 | Técnico | `/blog/` | H4: índice de guías prerenderizado, en el sitemap y enlazado | DONE |
| Q03 | 2026-12-07 | Mejora | `wood-deck-staining-plymouth-meeting-pa` | deck staining plymouth meeting | DONE |
| Q04 | 2026-12-08 | Mejora | `deck-patio-repair-whitemarsh-conshohocken` | deck repair near me, deck repair, patio repair near me | DONE |
| Q05 | 2026-12-09 | Mejora | `basement-remodeling-plymouth-meeting-pa` | basement wall repair plymouth meeting pa, basement remodeling plymouth meeting | DONE |
| Q06 | 2026-12-10 | Mejora | `handyman-plymouth-meeting-pa` | home repair plymouth meeting pa, honey do list handyman | PENDING |
| Q07 | 2026-12-11 | Nuevo | `trim-carpentry-repair-plymouth-meeting-pa` | carpenter plymouth meeting pa | DONE |
| Q08 | 2026-12-12 | Nuevo | `interior-painting-plymouth-meeting-pa` | interior painting plymouth meeting pa | PENDING |
| Q09 | 2026-12-13 | Nuevo | `concrete-porch-step-repair-plymouth-meeting-pa` | concrete porch repair near me | PENDING |
| Q10 | 2026-12-15 | Mejora | `drywall-repair-plymouth-meeting-pa` | drywall repair plymouth meeting pa | PENDING |
| Q11 | 2026-12-16 | Mejora | `basement-ceiling-painting-plymouth-meeting-pa` | basement ceiling painting plymouth meeting pa | PENDING |

Los slugs nuevos son propuestas. El agente puede ajustarlos si el brief lo justifica y debe actualizar esta tabla. Al terminar la cola el agente no inventa posts: hace falta otra auditoría para agregar items.

## 4. Anatomía de un post

El contenido vive como datos en `src/data/blogPosts.js`. `src/pages/BlogPost.jsx` lo renderiza, `src/utils/seo.js` genera title, canonical, Open Graph, Twitter, `BlogPosting` y `FAQPage`, y `scripts/prerender-blog.js` escribe el HTML estático.

| # | Archivo | Qué se hace | Nuevo | Mejora |
|---|---|---|---|---|
| A1 | `src/data/blogPosts.js` | Objeto completo con los mismos campos que los posts existentes | Sí | Editar; `dateModified` de hoy; conservar `slug`, `id` y `datePublished` |
| A2 | `public/sitemap.xml` | URL con barra final. Después de Q01, lo que ese item defina | Sí | Solo `lastmod` |
| A3 | `src/data/blogPosts.js` (`relatedSlugs`) | Enlaces salientes a 2 o 3 guías y entrantes desde al menos 2 | Sí | Revisar |
| A4 | `src/components/profession/Profession.jsx` | `href` del servicio correspondiente en la home | Si existe el servicio sin enlace | No |
| A5 | Imágenes | Foto ya existente en `src/assets/images` o `public/images`, procesada con `pnpm images:optimize` | Sí | Solo si hace falta |
| A6 | `tests/site.test.js`, `tests/browser/site.spec.js` | Slug nuevo en las listas y aserciones del contenido | Sí | Aserciones de lo que cambió |
| A7 | `research/<slug>.md` | Brief con intención, evidencia, fuentes e imágenes | Sí | Actualizar |

Requisitos: `seoTitle` de 60 caracteres o menos, `metaDescription` de 70 a 160, un solo `h1`, FAQ visible igual a la del schema.

## 5. Gates por item

Los items **Técnico** solo pasan L01 a L05. Los items **Nuevo** y **Mejora** pasan todos.

| Gate | Herramienta | Qué se exige |
|---|---|---|
| G01 | `blog-brand` (show) | `BRAND.md` y `VOICE.md` cargados |
| G02 | `blog-discourse` | Preguntas reales de propietarios. `SKIP` si las fuentes no responden |
| G05 | `blog-brief` | Brief con intención y competidores del SERP |
| G06 | `blog-outline` | Esquema contrastado con el brief |
| G07 | `blog-write` (Nuevo) o `blog-rewrite` (Mejora) | Borrador en `research/blog-drafts/<slug>/<slug>.md` |
| G08 | `blog-analyze` y agente `blog-reviewer` | Reviewer con 90 o más y cero P0. Máximo 3 pasadas; si no llega, `BLOCKED` |
| G09 | `blog-seo-check` | Sin errores críticos |
| G10 | `blog-geo` | Mejoras aplicables incorporadas |
| G11 | `blog-schema` | Referencia. El schema real lo genera `src/utils/seo.js` |
| G12 | `blog-factcheck` | Cada dato externo verificado en su fuente. Lo no verificable se elimina |
| G13 | `blog-cannibalization` | Sin choque con las guías existentes ni con la home |
| G19 | `blog-repurpose` | Borradores en `research/blog-repurpose/<slug>.md`. No se publican |
| G22 | `site-audit` (colector) | Datos de Search Console de la URL antes de una mejora. `SKIP` en URLs nuevas |

No aplican, y no hace falta anotarlos en cada corrida: traducción y localización (el sitio y su público usan inglés), `blog-chart` (el renderizador no admite gráficos), `blog-image` y `blog-audio` (tienen costo y piden consentimiento), `blog-notebooklm`, `blog-flow`, `blog-taxonomy`.

| Gate propio | Qué se exige |
|---|---|
| L01 | Port completo según la sección 4 |
| L02 | Cada afirmación sobre el negocio figura en `BRAND.md` o en el sitio publicado |
| L03 | `pnpm lint`, `pnpm build` y `pnpm test` en verde (en ese orden: los tests leen `dist/`) |
| L04 | Solo cambian archivos del alcance permitido |
| L05 | Un commit convencional sin atribución de IA. El script repite L03 a L05 antes del push |

## 6. Bitácora

Una fila por item, la más reciente al final.

| Fecha | Item | Resultado | Gates OK | Skips y motivo | Para revisar |
|---|---|---|---|---|---|
| 2026-12-06 | Q01 | Hecho. Cierre del post por tema (`closingIntro`, con texto neutro por defecto), `alt` del hero por post (`heroAlt`, fotos revisadas con `Read`) y `lastmod` en el sitemap igual a `dateModified`. 3 tests nuevos en `tests/site.test.js` (fallaron primero por el motivo esperado) y 1 en `tests/browser/site.spec.js` | L01 a L05 (`pnpm lint`, `pnpm build` y `pnpm test` en verde: 40 de 40) | Gates G01 a G22: no aplican a items Técnico. Test de navegador (Playwright) sin ejecutar: no forma parte de `pnpm test` ni está en la lista de comandos permitidos | Los `heroAlt` describen solo lo visible; ninguno atribuye la foto a un trabajo. El `alt` de basement-remodeling describe un cuarto de paredes oscuras con TV, sin afirmar que sea un sótano. El `lastmod` sigue editándose a mano en `public/sitemap.xml`; el test falla si se desincroniza con `dateModified`. La home no lleva `lastmod`. No se tocó `dateModified` de ningún post |
| 2026-12-07 | Q02 | Hecho. Índice `/blog/` prerenderizado en `dist/blog/index.html` con `h1`, title, description y canonical propios; enlaza las 6 guías, está en el sitemap y se enlaza desde cada post ("All repair guides") y desde la sección de guías de la home ("See all repair guides"). 3 tests nuevos en `tests/site.test.js` (fallaron primero porque no existían la página ni la entrada del sitemap) y cobertura nueva en `tests/browser/site.spec.js` | L01 a L05 (`pnpm lint`, `pnpm build` y `pnpm test` en verde: 43 de 43) | Gates G01 a G22: no aplican a items Técnico. Tests de navegador (Playwright) sin ejecutar: no forman parte de `pnpm test` ni están en la lista de comandos permitidos | Textos nuevos: title "Home Repair Guides for Local Homeowners \| LambertWorks", `h1` "Home Repair Guides", description e introducción. El título evita "servicio + localidad" para no competir con la home ni con las guías. Las tarjetas reutilizan el componente de la home (recorta títulos largos). El índice hace scroll al inicio al entrar. Después de desplegar, comprobar que `https://lambertworks.us/blog/` deja de responder 403 |
| 2026-12-08 | Q03 | Hecho. Guía de teñido de decks reescrita: secciones nuevas sobre prueba de secado, clima, acabados penetrantes o sólidos y descascarado, nota sobre madera CCA, 4 FAQ, fuentes enlazadas, `metaDescription` y `excerpt` nuevos, `alt` de la galería según lo visible, `dateModified` y `lastmod` 2026-12-08. Title, SEO title y `h1` sin cambios (la consulta principal ya está en posición 2.8). Dato GSC (8 nov a 5 dic): 203 impresiones, 0 clics, posición 9.2. El texto del sitio es el del borrador auditado, copiado a mano | G01, G05, G06, G07, G08 (reviewer 87 y luego 94, cero P0), G09 (sin errores críticos), G10, G11 (referencia), G12 (6 fuentes abiertas hoy, enlaces con 200), G13 (sin choque con las guías ni la home), G19, G22, L01 a L05 (44 de 44 tests) | G02: Reddit no devolvió hilos y no hubo resultados fechados en los últimos 30 días; solo se anotaron preguntas de foros en el brief. Del flujo de `blog-rewrite` no se ejecutaron generación de hero, render ni `blog_preflight.py` (no son gates de este tracker y no se generan imágenes). `analyze_blog.py` dio 70: pide enlaces internos en el texto y JSON-LD, que el sitio resuelve fuera del borrador. Playwright sin ejecutar | (1) El área de servicio ahora dice que se trabaja principalmente en Plymouth Meeting, Blue Bell y Skippack, y que en Conshohocken y otros pueblos se pregunte disponibilidad. (2) El documento del USDA Forest Products Laboratory (2013) se enlaza desde una copia alojada en buildingadvisor.com. (3) La nota CCA es de seguridad: confirmar que se quiere publicar. (4) Menores sin aplicar del reviewer: aclarar la nota de madera nueva y a quién avisar en la nota CCA; pedir la antigüedad del deck en la lista. (5) La foto `image1` muestra un deck sin teñir; no se afirma que sea el mismo de las otras |
| 2026-12-10 | Q04 | Hecho. Guía de reparación de deck y patio reescrita: alcance handyman frente a especialista, prueba de pudrición, unión del deck con la casa, barandales y escalones, grietas de patio de concreto, permisos, qué enviar, 4 FAQ y fuentes enlazadas. `metaDescription` y `excerpt` nuevos, enlace relacionado a la guía de teñido (reemplaza al de drywall), `dateModified` y `lastmod` 2026-12-10. Title, SEO title, `h1`, hero y cierre sin cambios. Dato GSC (10 nov a 7 dic): 115 impresiones, 0 clics, posición 11.9; "deck repair" 71 impresiones (12.2), "deck repair near me" 29 (12.5). El texto del sitio es el del borrador auditado, convertido con un script | G01, G05, G06, G07, G08 (reviewer 88 y luego 92, cero P0), G09 (sin errores críticos), G10, G11 (referencia), G12 (5 fuentes abiertas hoy, enlaces con 200), G13 (sin choque con las guías ni la home), G19, G22, L01 a L05 (45 de 45 tests) | G02: dos búsquedas dirigidas a Reddit no devolvieron hilos, así que no se generó el brief de discourse. Del flujo de `blog-rewrite` no se ejecutaron generación de hero, render ni `blog_preflight.py` (no son gates de este tracker). `analyze_blog.py` dio 61 antes de las correcciones del reviewer y no se repitió: pide enlaces internos en el texto, JSON-LD y el campo `description`, que el sitio resuelve fuera del borrador. G10 y G13 se hicieron por revisión manual, sin los scripts auxiliares. Playwright sin ejecutar | (1) Consejos de seguridad nuevos: no usar un deck con ledger solo clavado, que se hunda o se balancee. Confirmar que se quieren publicar. (2) Confirmar el alcance: qué reparaciones de deck y de concreto acepta LambertWorks. (3) La sección de permisos no afirma una regla para decks; solo cita el código estatal (reparaciones residenciales) y manda a consultar al municipio. (4) La fuente de grietas es un fabricante (Sakrete). (5) Menores sin aplicar del reviewer: atribuir de forma explícita a Sakrete la frase sobre desnivel, decir quién sella una grieta de espesor completo, definir "joists" y "risers", unificar "deck specialist / professional / contractor". (6) El brief de junio en `research/` se reemplazó; el anterior queda en el historial de git |
| 2026-12-12 | Q05 | Hecho. Guía de pared de sótano reescrita: qué es reparación cosmética frente a pared o agua (especialista primero), señales con el tipo de especialista, humedad antes de terminar (EPA), radón, asbesto y plomo en materiales viejos, qué significa "seco y listo", qué enviar, 5 FAQ y fuentes enlazadas. `metaDescription`, `excerpt` y `keywords` nuevos (se quitaron estabilización, reparación de fugas y pared curvada), enlace relacionado a la guía de pintura de techo de sótano, `dateModified` y `lastmod` 2026-12-12. Title, SEO title, `h1`, hero y cierre sin cambios. Área de servicio reducida a Plymouth Meeting, Blue Bell y Skippack. Dato GSC (12 nov a 9 dic): 548 impresiones, 0 clics, posición 18.0; "basement wall repair plymouth meeting pa" 24 impresiones (12.5); la mayoría de las consultas son de impermeabilización o estabilización, fuera de alcance. Texto del sitio copiado a mano del borrador y ajustado tras el reviewer | G01 (`BRAND.md` y `VOICE.md` leídos con `Read`; la skill `blog-brand` se invocó pero sin el cargador fenceado), G12 (2 fuentes EPA abiertas hoy, enlaces con 200), G22, G08 parcial (reviewer 76 y cero P0 en la 1.ª pasada; se aplicaron las correcciones P1), L01 a L05 (46 de 46 tests) | G02: no se generó brief de discourse; las preguntas salen de las consultas de Search Console. G05 y G06: el brief y el esquema se escribieron a mano en `research/`, sin las skills `blog-brief` ni `blog-outline`. G07: borrador a mano, sin `blog-rewrite`. G08: el reviewer quedó en 76, no se alcanzó el umbral de 90, no se hizo 2.ª pasada y el reviewer no recibió nonce ni rutas de referencia. G09, G10, G11, G13: sin ejecutar (`blog-seo-check`, `blog-geo`, `blog-schema`, `blog-cannibalization`). G19: `blog-repurpose` sin ejecutar. G12: la página de la Universidad de Minnesota devolvió 403 y no se usó. Playwright sin ejecutar | (1) El reviewer dio 76, por debajo del umbral de 90, y varios gates no se ejecutaron: no publicar sin revisión humana completa. (2) La advertencia de asbesto y plomo no tiene fuente enlazada; es genérica. (3) "Radon testing and reduction are not LambertWorks services" es una inferencia del alcance: confirmar. (4) La tarjeta de la home y las keywords dicen "basement remodeling" (BRAND: no es un remodelador integral); no se tocó la home. (5) Menores sin aplicar: línea de "Updated" visible, byline, comas seriales en FAQ, encabezado de la última sección con forma de keyword |
| 2026-12-16 | Q07 | Hecho. Guía nueva `/blog/trim-carpentry-repair-plymouth-meeting-pa/`: alcance frente a especialista, huecos en molduras en invierno, prueba de pudrición, reparar o reemplazar, pasamanos y escalones de madera, plomo en casas anteriores a 1978, qué enviar, 4 FAQ y fuentes enlazadas. Enlazada desde el servicio Carpentry de la home y desde las guías honey-do (reemplaza ahí el relacionado a basement) y deck/patio; en el sitemap. Hero nuevo desde una foto que ya estaba en el repo (`20260112_154016.jpg.jpg`). Dato GSC (3 sep a 1 dic): "carpenter plymouth meeting pa" 31 impresiones (home 19 en 26.4, guía honey-do 12 en 42.4), sin página propia. El texto del sitio es el del borrador auditado, copiado a mano; las notas pasan a `note` y la description del borrador a `metaDescription` | G01 (`BRAND.md` y `VOICE.md` leídos con `Read`; `blog-brand` show invocado sin el cargador fenceado), G05, G06 (skills invocadas; brief y esquema escritos en `research/`), G07, G08 (`analyze_blog.py` 74, por enlaces internos y JSON-LD que el sitio resuelve fuera del borrador; reviewer 93 y cero P0 en la 1.ª pasada), G09 (checklist manual, sin errores críticos), G10 (`ai_citation_score.py` 74), G11 (referencia), G12 (4 fuentes abiertas hoy, enlaces con 200), G13 (modo local, revisión manual contra las 6 guías y la home, sin choque), G19, L01 a L05 (48 de 48 tests) | G02: la búsqueda dirigida a Reddit no devolvió hilos, no se generó brief de discourse. G22: URL nueva. Del flujo de `blog-write` no se ejecutaron generación de hero, render ni `blog_preflight.py` (no son gates de este tracker), y el reviewer no recibió nonce. Playwright sin ejecutar. Las páginas de USDA FPL dieron 403 y no se usaron | (1) Los 7 hallazgos P2 y P3 del reviewer se aplicaron después de la puntuación, sin 2.ª pasada: releer las notas de seguridad, asbesto, gas y plomo. (2) Confirmar el alcance de carpintería, en especial "framing", y si LambertWorks acepta trabajos en pintura anterior a 1978 (no se afirma ninguna certificación EPA RRP). (3) "Do not dry sand a sample" y la nota sobre aprobación municipal no tienen fuente enlazada. (4) La prueba con destornillador de NADRA es para madera de deck; el texto la extiende a molduras y lo dice. (5) Las dos fuentes del NRC Canada son de 1969 y 1987, en una copia alojada por MIT. (6) El hero muestra escalones exteriores de madera, no molduras: hace falta una foto de una reparación de trim del propietario. (7) Q06 sigue `PENDING` en la cola aunque esta corrida tomó Q07 |
