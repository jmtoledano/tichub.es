# TicHub Website

Landing corporativa de TicHub (https://tichub.es), construida con Astro y Tailwind CSS v4 y desplegada en Cloudflare.

## Stack

- Astro 7 (salida estática) con `@astrojs/sitemap`
- Tailwind CSS 4 (plugin para Vite)
- TypeScript (config strict de Astro)
- Cloudflare Pages + Pages Functions (formulario de demo)
- Cloudflare Worker `tichub-email-worker` (envío de correo, Wrangler 4)
- vanilla-cookieconsent + Umami Cloud (analítica, solo tras consentimiento)

## Requisitos

- Node.js 22.12+ (mínimo exigido desde Astro 6)
- pnpm 11+

El repositorio es un workspace de pnpm: la web está en la raíz y el worker en `worker-email/`. Un único `pnpm install` instala ambos.

> pnpm 11 aplica por defecto una antigüedad mínima de publicación (24 h). Si `pnpm install --frozen-lockfile` falla con `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`, el lockfile incluye versiones demasiado recientes: basta con reintentar pasado ese plazo.

## Desarrollo local

Instalar dependencias:

```bash
pnpm install
```

Arrancar el servidor de desarrollo en segundo plano:

```bash
astro dev --background
```

Gestión del servidor en segundo plano:

```bash
astro dev status
astro dev logs
astro dev stop
```

Alternativa con los scripts de package.json:

```bash
pnpm run dev
```

El formulario «Solicitar demo» (`/api/demo`) no funciona con `astro dev`, porque depende de la Pages Function y del Service Binding de Cloudflare (ver más abajo).

## Build de producción

```bash
pnpm run build
```

La salida se genera en la carpeta `dist`.

Preview local del build:

```bash
pnpm run preview
```

`astro.config.mjs` fija `compressHTML: true`. Astro 7 usa `'jsx'` por defecto, que elimina los espacios entre texto y etiquetas en línea separadas por saltos de línea (por ejemplo, `de⏎<strong>…`). No lo quites sin revisar el Hero y las páginas legales.

## Estructura principal

```text
.
|- .github/
|  |- dependabot.yml                 # actualizaciones de dependencias
|  |- workflows/
|     |- dependabot-automerge.yml    # build + fusión automática
|- functions/
|  |- api/
|     |- demo.ts                     # Pages Function del formulario de demo
|- public/
|  |- images/
|  |- videos/                        # vídeo de demo y subtítulos
|- src/
|  |- components/
|  |  |- mockups/
|  |- layouts/
|  |- pages/                         # portada y páginas legales
|  |- styles/
|  |- consts.ts                      # datos del sitio, empresa, Umami, navegación
|- worker-email/                     # Worker que envía los correos
|  |- src/index.ts
|  |- wrangler.toml
|- astro.config.mjs
|- package.json
|- pnpm-workspace.yaml
|- tsconfig.json
```

## Páginas

- `/`: portada
- `/aviso-legal`, `/politica-privacidad`, `/politica-cookies`: páginas legales (datos del titular en `src/consts.ts`)
- `sitemap-index.xml`: generado por `@astrojs/sitemap`

## Formulario de demo y envío de correo

1. El formulario hace `POST /api/demo`, que atiende la Pages Function `functions/api/demo.ts`.
2. La función reenvía la petición al Worker `tichub-email-worker` mediante el Service Binding `EMAIL_WORKER`, configurado en el proyecto de Cloudflare Pages.
3. El Worker (`worker-email/`) valida los datos y envía el correo con el binding `send_email` de Cloudflare Email Routing.

Existe un Worker aparte porque el binding `send_email` solo está disponible para Workers, no para Pages Functions. El Worker no tiene URL pública (`workers_dev = false`).

Comandos del Worker:

```bash
cd worker-email
pnpm run dev      # wrangler dev
pnpm run deploy   # wrangler deploy
```

## Despliegue

El despliegue es automático con cada push a `main`. Cada PR genera además una vista previa:

- **Cloudflare Pages** (web y Pages Functions):
  - Build command: `pnpm run build`
  - Build output directory: `dist`
  - Node version: 22.12 o superior
  - Framework preset: Astro
- **Cloudflare Workers Builds** (`tichub-email-worker`): construye y despliega `worker-email/`.

## Actualización de dependencias

Dependabot (`.github/dependabot.yml`) revisa:

- **npm**, semanalmente (lunes): agrupa los parches y versiones menores en una PR, y las actualizaciones de seguridad en otra.
- **GitHub Actions**, mensualmente.

El workflow `dependabot-automerge.yml` instala y compila cada PR de Dependabot y la fusiona automáticamente si no es una versión mayor. Las versiones mayores y las que no compilan quedan para revisión manual. El workflow no tiene en cuenta la gravedad de las alertas de seguridad.

## Scripts disponibles

- `pnpm run dev`
- `pnpm run build`
- `pnpm run preview`
- `pnpm run astro`

## Documentación

- Astro: https://docs.astro.build
- Cloudflare Pages Functions: https://developers.cloudflare.com/pages/functions/
- Cloudflare Email Routing (Workers): https://developers.cloudflare.com/email-routing/email-workers/send-email-workers/
