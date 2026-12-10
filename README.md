# InmoCore

InmoCore es una demo inmobiliaria en español, construida con Next.js, React, TypeScript y Tailwind CSS.

- En `/`, el visitante puede filtrar propiedades, guardar favoritas, compararlas, explorar su plano y solicitar una visita.
- En `/agencia`, el equipo gestiona el inventario, los leads, la agenda y las comisiones, y puede imprimir una ficha comercial.

Al solicitar una visita, esta aparece en la agenda. Al publicar una propiedad, aparece en el catálogo. Las dos vistas guardan los datos en `localStorage` y sincronizan los cambios entre pestañas del mismo origen y perfil de navegador. Cada dispositivo conserva su propia demo. Las fotografías remotas requieren conexión y cuentan con una alternativa local.

## Desarrollo local

Las versiones de referencia son Node.js 24.22.3 y pnpm 10.34.3, indicadas en `.mise.toml`. Desde la raíz del repositorio ejecuta lo siguiente.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abre `http://localhost:3000` o `http://localhost:3000/agencia`. Puedes elegir otro puerto con la variable `PORT`.

## Verificar y servir la versión de producción

```sh
pnpm run build
pnpm exec tsc --noEmit
pnpm start
```

El build usa el App Router de `demo-standalone/app/` y genera el portal y el CRM como rutas estáticas. El registro de comprobaciones y el trabajo pendiente están en [TODO_ORCA_MASTER.md](TODO_ORCA_MASTER.md).

## Comprobaciones desde un checkout limpio

Usa pnpm 10.34.3 y una versión de Node admitida por el proyecto. Desde la raíz, este comando instala las dependencias y Chromium, ejecuta el lint y los dos chequeos de tipos, construye el standalone y lanza las pruebas unitarias y E2E contra esa compilación.

```sh
pnpm install --frozen-lockfile && pnpm exec playwright install chromium && pnpm run lint && pnpm run typecheck && pnpm run build && pnpm test
```

El script de pruebas requiere Bash, curl y las bibliotecas de sistema de Chromium. En un host Linux que las necesite, usa `pnpm exec playwright install --with-deps chromium` con permisos de instalación. Después de un build, `pnpm test` inicia su propio servidor de producción en un puerto libre de `127.0.0.1`, usa perfiles efímeros, bloquea las peticiones HTTP externas del navegador y cierra el servidor al terminar.
