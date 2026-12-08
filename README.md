# InmoCore

Plataforma web para la gestión inmobiliaria y administración de propiedades.

## Tecnologías

- Next.js con App Router
- React y TypeScript
- Payload CMS
- Tailwind CSS

## Requisitos

- Node.js según el rango indicado en `package.json`
- pnpm 9 o posterior

## Desarrollo local

```bash
pnpm install
pnpm dev
```

La aplicación inicia en `http://localhost:3000` salvo que se configure otro
`PORT`. La configuración de Payload requiere las variables de entorno
proporcionadas por el entorno de ejecución conectado. Mantén cualquier secreto
fuera del repositorio y no lo incluyas en archivos versionados.

## Comandos

```bash
pnpm build
pnpm start
pnpm format
pnpm generate:types
pnpm generate:importmap
```

El panel de administración está disponible en `/admin`.
