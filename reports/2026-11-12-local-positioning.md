# Posicionamiento local: primera investigación

Consulta: 12 de noviembre de 2026. Fuentes: páginas propias de negocios con cobertura coincidente. Se describen mensajes publicados, no se certifican sus credenciales, reseñas o resultados. La muestra no representa todos los competidores ni posiciones de Google Maps; la búsqueda no estuvo localizada físicamente en Pennsylvania.

## Comparación de propuestas

| Negocio | Mensaje publicado | Contacto/cobertura observados | Implicación para LambertWorks |
|---|---|---|---|
| [GLX Handyman](https://www.glxhandyman.com/) | Reparaciones, carpintería, drywall y pintura; presenta trabajos antes/después y afirma presupuestos gratuitos | Plymouth Meeting y Montgomery County; teléfono y solicitud de presupuesto | La localidad y la lista de servicios no bastan como diferenciación. Conviene explicar el trabajo y respaldarlo con proyectos identificables. |
| [Handyman Services by Blake](https://www.handymanservicesbyblake.com/) | Destaca atención por el propio Blake y servicios de plomería/urgencias sujetos a disponibilidad | Enumera Blue Bell y Plymouth Meeting; contacto telefónico/texto y reserva | No copiar promesas de urgencia, atención el mismo día, oficios regulados o disponibilidad que LambertWorks no haya confirmado. |
| [Blue Bee Handyman, cobertura](https://bluebeehandyman.com/service-area/) | Usa el concepto honey-do list y una cobertura amplia | Incluye Plymouth Meeting, Blue Bell y Skippack; invita a confirmar zonas no enumeradas | Honey-do no es una categoría exclusiva. Una cobertura principal concreta y consulta para zonas cercanas puede ser más comprensible que una lista extensa. |

## Propuesta a probar

“Drywall, painting, carpentry and home repairs for homeowners in Plymouth Meeting, Blue Bell and Skippack. Send your repair list and town to request a free estimate by email.”

Es una síntesis de servicios publicados y del área indicada por el propietario, no una superioridad demostrada. No se afirma que el negocio sea el más barato, el mejor, el más rápido o el único. El presupuesto gratuito ya aparece en el sitio; no se inventa una oferta nueva.

## Evidencia propia disponible y límites

- Servicios anunciados: `src/components/profession/Profession.jsx` y `src/components/portfolio/Portfolio.jsx`.
- Cobertura principal indicada por el propietario: Plymouth Meeting, Blue Bell, Skippack.
- Correo: `hello@lambertworks.us`.
- El formulario prepara un `mailto:`; no envía por backend ni confirma recepción.
- Existen fotografías en `src/data/images.json`, pero no bastan para afirmar ubicación, fecha, alcance o autorización de un caso de estudio.
- Las cifras 10+, 250+ y 100+ del hero y los testimonios genéricos no tienen respaldo localizable en las fuentes revisadas. Eso no demuestra que sean falsos; no se publicarán como evidencia hasta validarlos. Se conserva el componente de testimonios. Las cifras originales quedan registradas aquí y en el diff de Git; no se sustituyeron con otras cifras.
- Hay títulos/categorías de proyectos aparentemente desalineados (por ejemplo, categoría de concreto con título de framing). Se requiere revisar la fotografía y el alcance real antes de corregirlos; no se adivina el trabajo.

## Arquitectura de intención

| Intención | Destino preferente | Acción |
|---|---|---|
| Contratar handyman local | Home | Mantener H1 y title; aclarar servicios y cobertura principal |
| Organizar reparaciones pequeñas | Guía honey-do existente | Conservar intención informativa y enlace desde servicios |
| Entender reparación de drywall | Guía drywall existente | Enlace desde hero y servicio; evaluar mejora editorial antes de otra URL |
| Evaluar sótano o deck/patio | Guías existentes | Enlaces contextuales desde servicios; no garantizar alcance sin inspección |

No se crearán tres páginas casi idénticas para las tres localidades. No se incorporarán reparaciones de cimentación, estabilización estructural, plomería o electricidad a partir de consultas o mensajes de competidores.

## Brief editorial: fase inicial de `blog-post`

Primera prioridad propuesta: ampliar la utilidad de la guía existente de drywall, no publicar una URL competidora. Señal inicial GSC: la home recibió 7 impresiones para “drywall repair plymouth meeting pa”, posición media 2,14, sin clics, del 13 de octubre al 9 de noviembre. Muestra pequeña; no equivale a volumen de búsqueda de mercado ni demuestra canibalización.

- Pregunta del lector: qué información enviar para consultar un arreglo de pared o techo.
- Contenido a investigar: fotos de contexto/detalle, alcance visible, estado de pintura, distinción entre descripción del daño y diagnóstico profesional.
- Datos del negocio pendientes: ejemplos autorizados de trabajos, límites del servicio y proceso real de evaluación. No publicar precios ni tiempos sin confirmación.
- Acción útil: enviar la lista, localidad y fotos por correo; aclarar el funcionamiento del formulario.
- Portada: preferir material real autorizado. La skill exige portada para un artículo completo; cualquier generación requiere aprobación previa y no puede aparentar un trabajo realizado por LambertWorks.
- Estado: brief, no artículo redactado ni publicado. La investigación delegada exigida por la skill ya está completada y revisada en `research/2026-11-12-drywall-editorial-brief.md`; la redacción completa sigue pendiente de datos e imágenes aprobados. No se crea artículo solo para marcar una tarea como terminada.

## Criterio de evaluación

Tras desplegar: comprobar comprensión/recorrido de contacto y recepción real de eventos. Después de 28 días completos más desfase GSC, comparar consultas relevantes, clics y solicitudes. No atribuir una variación pequeña exclusivamente al copy ni confundir evento de intención con cliente adquirido.
