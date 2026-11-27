# Muhammad Fadel Akbar — Backend Developer

A cinematic, single-page portfolio built with Next.js 14, React 18, TypeScript, Three.js 0.170, Framer Motion, Tailwind CSS, and ReUI Scrollspy.

## Run locally

```bash
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview, run `npm run build` and `npm run start`.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

The browser check in `tests/portfolio_check.py` uses Python Playwright and expects the production server at `http://127.0.0.1:3159`. Pass another base URL as its first argument to test another port.

The original content audit is in `docs/content-inventory.md`. Source project images remain in `public/images`; smaller WebP encodings for the ribbon and archive are in `public/previews`. The ribbon animation follows the [Video Ribbon — Vante Scroll Portfolio Hero reference](https://uidiscovery.com/motionsites/vante-ribbon-hero). The named `VANTE_REFERENCE.md` was absent from this repository.

The WebGL canvas is supplemental. Reduced-motion and WebGL failure modes display a static hero, and all projects remain linked in HTML below it.
