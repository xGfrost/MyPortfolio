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

V2 adds avatar branding, mobile hero controls, cinematic project navigation with a list alternative, an interactive twelve-logo toolkit, and section motion. Implementation evidence and remaining security/device limitations are in [the V2 report](docs/portfolio-v2-report.md). No deployment is part of this change.

Additional checks: `python tests/content_check.py`, `python tests/portfolio_v2_check.py`, `python tests/cross_browser_check.py`, `python tests/logo_transition_check.py`, and `python tests/lifecycle_check.py`. Browser checks expect the production server on port 3159 and installed Python Playwright browsers. `node tests/audit-production.cjs` performs an online production audit even when npm defaults to offline mode. The current dependency findings require remediation before production clearance.

V3 refines section-specific kinetic typography, progressive biography reading, reversible project motion and official technology documentation links. The working Three.js ribbon remains unchanged. See [the V3 motion report](docs/portfolio-v3-motion-report.md) for evidence and limitations. Run `python tests/portfolio_v3_check.py`, `python tests/v3_focus_check.py`, and `python tests/v3_interaction_check.py` against the production preview; V3 screenshots and live recordings are in `docs/screenshots/v3`.

V4 adds automatic phrase rotation to four existing headings, a shared motion pause control, and a layered interactive composition using the original About photograph. See [the V4 kinetic report](docs/portfolio-v4-kinetic-report.md) for implementation details, verified results and device/security limitations. Run `python tests/portfolio_v4_check.py` and `python tests/v4_cross_browser.py` against the production server; time-based assertions, portrait captures and compressed motion recordings are in `docs/screenshots/v4`. Run performance checks separately from recording or other browser suites.
