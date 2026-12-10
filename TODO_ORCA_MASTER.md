# InmoCore — verificación de la migración

Revisión del 10 de diciembre de 2026 sobre la versión de producción servida en localhost. Las operaciones de prueba se hicieron con datos de un perfil aislado de Chromium.

## Instalación y compilación

- [x] Instalación desde un directorio sin `node_modules` con pnpm 10.34.3 y `install --offline --frozen-lockfile`. La caché proporcionó los 67 paquetes instalados.
- [x] `tsc --noEmit` desde la raíz antes del primer build. Se corrigió la carga de los tipos CSS de Next.js para que funcione también sin el archivo generado `next-env.d.ts`.
- [x] `npm run build` generó `/` y `/agencia` como rutas estáticas. Ambas respondieron HTTP 200 al servir producción, al igual que la imagen local de portada.
- [x] Manifiesto, lockfile de pnpm, scripts, configuración y código activo sin dependencias de Figma ni Payload. El manifiesto de producción contiene cero acciones de servidor. `/admin` y `/api/graphql` devolvieron 404. La regla `.figma/` de Git solo excluye archivos locales.

## Pruebas de aceptación en Chromium

| Flujo | Resultado observado |
| --- | --- |
| Filtros combinados y búsqueda | Con Tab se enfocaron Pet Friendly y Home Office. Enter y Espacio los activaron y el catálogo mostró Casa Jardines del Urubó y Residencia Los Tajibos. Buscar «Tajibos» dejó una sola propiedad. |
| Navegación | Al volver al portal se conservaron búsqueda y filtros. Al regresar al CRM siguió seleccionada Agenda y visitas. |
| Plano interactivo | En la ficha de Casa Jardines del Urubó, el teclado seleccionó Cocina (48 m² estimados) y giró el plano 90°. |
| Favoritos y comparador | Se guardó una favorita y se compararon Casa Jardines del Urubó y Skyline Equipetrol. La selección persistió tras recargar. |
| Visita del portal al CRM | Una solicitud nueva apareció en la agenda de una segunda pestaña abierta y siguió visible tras recargarla. |
| Publicación del CRM al portal | La propiedad creada desde inventario apareció en el catálogo de la otra pestaña y siguió visible tras recargar. |
| Ficha comercial | El botón invocó la impresión. Chromium generó un PDF de una página A4. El texto extraído contenía título, precio, operación, referencia, zona, superficie y asesor. La navegación del CRM quedó fuera del PDF. |

Durante estos flujos no se observaron excepciones de JavaScript, errores de consola ni respuestas HTTP locales de error. El portal y el CRM siguen usando `inmocore-demo-v1` en el almacenamiento local del navegador.

## Pendientes

Todos los criterios de esta revisión se verificaron. La cobertura de navegador corresponde a Chromium de escritorio y la comprobación de impresión se hizo sobre el PDF generado.
