# AS Express — courier & logistics website

Marketing and self-service site for a New Delhi courier and freight company:
a single, scroll-driven page where a visitor can track a shipment, get an
international price estimate and send an inquiry, each ending in a pre-filled
WhatsApp message to the dispatch desk.

The hard part was not the forms but the presentation: a WebGL aurora, a 3D
globe of trade corridors, a scroll-linked road → sea → air scene and a video
section, on a page that still has to scroll smoothly on mid-range phones.
Moving the globe into a Web Worker and loading the world atlas only there took
the home route's first-load JavaScript from about 489 kB to about 248 kB
(recorded in commit `042ec45`). The current `next build` reports **145 kB
route / 248 kB first load** for `/`, prerendered as static HTML.

## Stack

- **Next.js 15 (App Router)**, React 19, TypeScript (`strict`)
- Tailwind CSS 4, `next/font` (self-hosted Google fonts, `display: swap`)
- framer-motion, GSAP ScrollTrigger and Lenis for motion and smooth scroll
- d3-geo + topojson + world-atlas for the globe, drawn on an `OffscreenCanvas`
  inside a Web Worker
- Vitest + React Testing Library, ESLint (`next/core-web-vitals`), Prettier
- GitHub Actions CI

## Architecture

```mermaid
flowchart LR
  subgraph Page["app/page.tsx (static, prerendered)"]
    HC[HomeClient<br/>Lenis + GSAP ticker, scroll-spy]
    HC --> Hero[HeroHorizon<br/>AWB tracking form]
    HC --> Map[WorldTradeMap<br/>corridor globe]
    HC --> Scene[ScrollScene<br/>road / sea / air]
    HC --> Rates[RatesCalculator]
    HC --> Contact[ContactHub<br/>inquiry form]
    HC --> Drawer[TrackingDrawer]
    HC --> Modal[QuoteModal]
  end

  Map -- "OffscreenCanvas + messages" --> W[globe.worker.ts<br/>GlobeRenderer]
  Hero --> L[logisticsLogic.ts<br/>lookupShipment / calculateQuote /<br/>validateContactForm]
  Rates --> L
  Modal --> L
  Contact --> L
  L --> D[src/data<br/>rates, services, company]
  L --> WA[(wa.me link<br/>pre-filled message)]
```

All business rules (AWB validation, volumetric weight, half-kg rounding,
per-corridor pricing, contact validation, WhatsApp message building) live in
one pure module, `src/utils/logisticsLogic.ts`, so they are unit-tested without
a browser. Components only hold UI state.

## Performance work

- **Globe off the main thread.** `WorldTradeMap` transfers its canvas to a
  worker; static layers (sphere, graticule, land) are cached and only the
  overlay is redrawn per frame. Browsers without `OffscreenCanvas` fall back to
  a main-thread renderer that is imported on demand.
- **Nothing animates off-screen.** Aurora, particles, topography, the globe,
  the velocity marquee and the ocean video pause through one
  `IntersectionObserver` helper (`src/utils/observeVisibility.ts`).
- **One animation loop.** Lenis is driven from the GSAP ticker, and native CSS
  smooth scrolling is switched off while Lenis runs so the two don't fight.
- **Cheap updates.** The globe's coordinate readout is written straight to the
  DOM instead of re-rendering the section several times a second; scroll-spy
  measurements are coalesced to one per frame.
- **Static output.** The page is prerendered; fonts are self-hosted by
  `next/font`.

## Security and accessibility

- Security headers on every route (`next.config.ts`): nosniff, `DENY`
  framing, strict referrer policy, a Permissions-Policy that disables
  camera/microphone/geolocation/payment/USB, HSTS and COOP. `X-Powered-By`
  is off.
- A same-origin Content Security Policy ships as **Report-Only** first; switch
  `CSP_HEADER_NAME` to `Content-Security-Policy` once a preview deployment's
  console shows no violations.
- No secrets or API keys exist in the client or the repo; all inputs are
  validated in `logisticsLogic.ts` and the hand-off is a client-built `wa.me`
  link (there is no API route to rate-limit).
- Forms have associated labels, `aria-invalid` + `aria-describedby` error
  wiring, autocomplete hints and focus on the first invalid field; the quote
  modal and tracking drawer trap focus and restore it on close.

## Running it

Requires Node 22 (see `.nvmrc`) and npm.

```bash
npm ci
npm run dev          # http://localhost:3000
npm run build && npm start
```

| Command                           | What it does                                    |
| --------------------------------- | ----------------------------------------------- |
| `npm run lint`                    | ESLint with `next/core-web-vitals` rules        |
| `npm run typecheck`               | `tsc --noEmit` (strict)                         |
| `npm test`                        | Vitest: logic unit tests + form component tests |
| `npm run test:coverage`           | same, with a V8 coverage report in `coverage/`  |
| `npm run format` / `format:check` | Prettier                                        |

No environment variables or API keys are needed.

## Tests

`src/utils/logisticsLogic.test.ts` covers pricing (actual vs volumetric,
rounding, unknown corridors), AWB validation and lookup, region filtering and
WhatsApp URL building. `test/components/` drives the real components with React
Testing Library: contact form validation and hand-off, hero tracking, rates
calculator repricing, quote modal and tracking drawer.

CI (`.github/workflows/ci.yml`) runs a format check, lint, typecheck, tests with
coverage, a production build and `npm audit` on every push and pull request.

## Honest limits

- Shipment tracking is a front-end demo: `lookupShipment` validates the AWB
  format and returns deterministic sample milestones. It is not connected to a
  carrier or tracking API.
- The inquiry form does not post to a server. On success it builds a pre-filled
  WhatsApp message that the visitor sends themselves.
- Prices are base per-kg estimates from `src/data/rates.ts`.
- `npm audit` reports a PostCSS advisory in the copy bundled inside Next 15
  (used at build time). The fix ships with Next 16, a major upgrade not done
  here yet.
