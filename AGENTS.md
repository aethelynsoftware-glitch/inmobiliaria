# InmoCore

## Estructura del proyecto

Los scripts de `package.json` ejecutan Next.js desde `demo-standalone/`. Sus entradas en `demo-standalone/app/` montan el portal (`/`) y el CRM (`/agencia`). Ambas rutas comparten el proveedor `DemoProvider` del layout.

- `src/app/(frontend)/portal.tsx` implementa el catálogo y las operaciones del visitante.
- `src/app/(frontend)/agencia/` contiene el espacio de agencia y sus formularios.
- `src/app/(frontend)/styles.css` reúne los estilos compartidos y de impresión. La hoja de entrada en `demo-standalone/app/` declara las fuentes que Tailwind debe escanear.
- `src/demo/` contiene el modelo, los datos iniciales y las operaciones compartidas. `demo-standalone/public` enlaza al directorio `public/` de la raíz.

## Datos y navegación

Las operaciones de la demo se ejecutan en el navegador. Conserva la compatibilidad con los datos guardados bajo `inmocore-demo-v1` en `localStorage`. Las pestañas del mismo origen reciben cambios mediante el evento `storage`. El portal conserva los filtros y la vista en `sessionStorage`, y el CRM guarda ahí la sección seleccionada.

## Verificación

Instala las dependencias con `pnpm install --frozen-lockfile` y ejecuta desde la raíz los comandos de producción del README. En los cambios que afecten a ambas vistas, comprueba una visita desde el portal en la agenda del CRM y una propiedad publicada desde el inventario en el catálogo. Registra las comprobaciones ejecutadas y sus limitaciones en `TODO_ORCA_MASTER.md`.
