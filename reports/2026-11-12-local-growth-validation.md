# Primera iteración: validación de captación local

Fecha: 12 de noviembre de 2026. Estado: cambios locales, no desplegados. Este registro evalúa únicamente los cambios de esta iteración, no certifica todo el sitio ni resultados de SEO en producción.

## Evidencia técnica

- TDD: tres tests nuevos de contenido fallaron antes de los cambios y pasaron después del build.
- TDD móvil: CTA fuera del viewport inicial, reproducido por Playwright; tras invertir el apilado pasó. La separación entre botones dio 0 px frente a mínimo 8 px; tras usar `gap-2` pasó.
- `node --test --test-isolation=none tests/*.test.js`: 36/36, sin fallos. Se evitó el aislamiento de procesos por las restricciones del sandbox, no se omitieron suites.
- `pnpm lint`: correcto.
- `pnpm build`: correcto; home y seis artículos prerenderizados.
- Playwright: 18/18 con Chromium del sistema, usando la configuración temporal documentada en la auditoría anterior. Analítica real bloqueada.
- Navegador: hidratación, accesibilidad móvil/escritorio, dimensiones e imágenes, navegación y formulario válido/inválido con payload sin datos personales.
- Revisión de capturas locales: móvil 390 × 844 y escritorio 1440 × 1000. El servicio, área y CTA pasan a preceder la imagen en móvil. Escritorio mantiene texto e imagen lateralmente.
- `git diff --check`: correcto.
- Sin instalación de dependencias, cambios en cuentas, commit ni despliegue. Se conservaron los cambios ajenos de `.atl/` y los cambios previos de analítica.

## Gate antislop: alcance de la intervención

Dirección: extender la identidad existente, sin rediseño ni activos nuevos. Copy factual de servicios publicados; núcleo geográfico indicado por el propietario; contacto real por correo. ENERGY 1 / RHYTHM 1 / MOTION 1: prioridad de lectura, estructura existente, sin movimiento nuevo.

### Hard Gate

- PASS R-02: los nuevos textos públicos no contienen em dash.
- PASS R-03: tests de ausencia de overflow y capturas de móvil/escritorio; hero móvil muestra servicio y CTA antes que imagen.
- PASS R-17: se retiraron del hero 10+ años, 250+ listas y 100+ clientes, sin reemplazarlos por cifras inventadas. Originales registrados en el informe de posicionamiento.
- PASS R-18: no se renderizan los testimonios genéricos sin evidencia localizable; el componente sigue en fuente para revisión. No se afirma que sean falsos.
- PASS R-23: no se crearon logos, fotografías, estadísticas, testimonios ni navegación nueva; se reutilizaron recursos existentes.
- PASS R-24: CTA secundario apunta a `#services`, probado en navegador; enlaces añadidos apuntan a artículos existentes que pasan prerender/hidratación.
- PASS R-25: checks Axe existentes de home móvil y escritorio pasaron; no se cambiaron colores de texto o fondo.
- PASS R-26: clic en servicios, guía, contacto y formulario probado; el mailto se describe honestamente, no como entrega al servidor.
- PASS R-27: no se creó flujo remoto asíncrono; validación nativa y envío válido del formulario siguen cubiertos. Backend de envío no implementado ni anunciado.
- PASS R-28: FAQ editada responde cobertura y comienzo del contacto; no agrega preguntas genéricas.
- PASS R-32: enlaces nativos conservados, pruebas de accesibilidad y controles de teclado existentes pasaron; no se añadieron controles personalizados.
- PASS R-33: cambios funcionales escritos directamente en archivos fuente mediante parches; scripts temporales usados para tests y capturas, no para implementar el layout.
- PASS R-34: tema y controles de tema sin cambios; no se agregó modo alternativo.
- PASS R-35: build y recorridos locales ejecutados; no se usa inspección de código como sustituto de prueba de navegador.
- PASS R-36: no se añadieron garantías, precios, urgencias, credenciales ni promesas de posicionamiento o rendimiento.
- PASS R-37: dirección declarada antes de editar en el plan; identidad existente y prioridad de lectura local.
- PASS R-38: no se creó contenido de cliente/proyecto ficticio; artículos y fotografías existentes no recibieron ubicaciones o resultados inventados.

### Purpose-Gate

- PASS R-01/R-07/R-08: sin colores, fuentes o recursos decorativos nuevos; se conserva el sistema existente para no convertir una mejora de contenido en un rediseño.
- PASS R-04/R-06/R-09: sin iconos o badges nuevos; el tamaño del H1 mantiene la jerarquía del servicio y no duplica texto como etiqueta nueva.
- PASS R-10/R-12/R-13: sin efectos, sombras o glow nuevos; la intervención no los usa para fabricar confianza.
- PASS R-14/R-19/R-22: sin tarjetas, animaciones o ilustraciones nuevas; apilado móvil cambiado por evidencia de CTA fuera de pantalla.
- PASS C-3: no se agregaron secciones para llenar una plantilla; se retiró la publicación de testimonios sin evidencia.

### Liveliness

- PASS diales: ENERGY 1 / RHYTHM 1 / MOTION 1 explicitados; no hay efectos nuevos.
- PASS jerarquía: H1 local, descripción de servicios y CTA son el foco móvil; fotografía sigue como evidencia visual secundaria.
- PASS espacio: `gap-2` garantiza separación de 8 px entre botones apilados en el viewport probado.
- PASS acento: se conserva el naranja de marca para presupuesto y el resaltado existente de cobertura.
- PASS identidad: logo, tipografía y fotografías existentes preservados; copy específico de servicios y área, no una plantilla de SaaS.
- PASS Design Read: decisiones y motivos registrados antes de generación en el plan.

### Craftsmanship y Quality Locks

- PASS C-1/R-31: motivo de cada cambio registrado: claridad de servicio, cobertura, contacto real, enlaces útiles, confianza sustentable y prioridad móvil.
- PASS C-2: enlaces nuevos y acciones principales comprobados en Playwright.
- PASS C-3/R-05: no se agregó una secuencia de secciones genéricas; se mantuvo composición actual salvo evidencia de confianza no respaldada.
- PASS C-4: home/artículos hidratan sin errores, imágenes cargan y pruebas móviles/escritorio pasan; no se afirma cobertura de todos los dispositivos.
- PASS C-5: ningún dato nuevo de cliente o trabajo se inventó; evidencia comercial pendiente queda explícita.
- PASS R-11/R-29: sin radios ni colores nuevos.
- PASS R-15/R-16: CTA secundario “See Repair Services”; descripción de servicios concretos, sin buzzwords.
- PASS R-20/R-30: no se clonó estética o mensaje de competidores; comparación usada para evitar falsas diferencias.
- PASS R-21: tema existente sin cambios; no se emprendió rediseño de temas en esta iteración.

## Límites y continuación

El gate es de la intervención descrita, no una auditoría exhaustiva de los componentes ajenos al cambio. Los proyectos existentes aún requieren contrastar títulos/categorías con fotografías y alcance real. No se diagnosticaron sus trabajos mediante nombres de archivo. Revisar respaldo de testimonios/cifras con el propietario antes de restaurarlos.

No se volvió a ejecutar PageSpeed sobre esta versión ni se verificó recepción en GA4. No se publica aún un artículo nuevo: el brief editorial y su investigación no equivalen a redacción, portada ni aprobación comercial. La ficha de Google Business Profile requiere enlace o acceso inequívoco; la búsqueda por marca no permite afirmar que exista o que falte.

## Investigación editorial completada

Investigación delegada y revisada en `research/2026-11-12-drywall-editorial-brief.md`, con fuentes primarias de USG, Sherwin-Williams y Gypsum Association. La guía actual ya cubre buena parte de la preparación del presupuesto: se prioriza enriquecerla, no duplicarla. La posible checklist fotográfica es una inferencia editorial, no un estándar del fabricante ni un servicio nuevo de LambertWorks.
