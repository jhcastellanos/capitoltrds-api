# Capitol Trades — PWA

App web instalable (PWA) para seguir en el móvil las operaciones bursátiles
divulgadas por los miembros del Congreso de EE.UU. (STOCK Act). Los datos se
obtienen del backend público de [capitoltrades.com](https://www.capitoltrades.com)
y, cuando esa fuente no está disponible, la app degrada automáticamente a un
conjunto de datos de demostración para seguir siendo utilizable.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **PWA**: `manifest.webmanifest` + service worker (`public/sw.js`) con caché
  offline (network-first para datos, cache-first para estáticos)
- Diseño **mobile-first** pensado para instalarse como app.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
```

> El service worker solo se registra en producción (`npm run build && npm start`)
> para no interferir con el hot-reload en desarrollo.

## Estructura

```
src/
  app/
    page.tsx            # Feed de trades (inicio)
    politicians/        # Ranking de políticos por volumen
    about/              # Estado de la fuente de datos + info
    api/
      trades/           # GET /api/trades
      politicians/      # GET /api/politicians
      health/           # GET /api/health
    manifest.ts         # Web App Manifest
  components/           # UI (TradeCard, TradesFeed, BottomNav, Avatar, …)
  lib/
    capitoltrades.ts    # Cliente de datos (fetch + normalización + fallback)
    fallback.ts         # Dataset offline de demostración
    types.ts            # Tipos del dominio
    format.ts           # Helpers de formato (USD, fechas, etc.)
```

## API

| Endpoint           | Descripción                                  |
| ------------------ | -------------------------------------------- |
| `GET /api/trades`  | Lista de trades con filtros y paginación     |
| `GET /api/politicians` | Ranking de políticos (muestra reciente)  |
| `GET /api/health`  | Estado de la fuente de datos (live/fallback) |

Parámetros de `/api/trades`: `page`, `pageSize`, `party`
(`democrat`/`republican`/`other`), `chamber` (`house`/`senate`), `txType`
(`buy`/`sell`/`exchange`/`receive`), `ticker`, `politician`, `search`.

## Variables de entorno

Copia `.env.example` a `.env.local`. Todas son opcionales; ver el archivo para
más detalle.

## Deploy

Optimizado para [Vercel](https://vercel.com). `npm run build` genera el bundle
de producción.

## Aviso

Datos de divulgación pública. Solo con fines informativos; no constituye
asesoramiento financiero.
