# Portfolio redesign report

## What changed

The original Next.js 14 App Router, React 18, TypeScript, and Tailwind architecture remains. The only route is still `/`. The new layout uses Inter Tight, IBM Plex Mono, a near-black editorial palette, a fixed header, and sections for all original projects, biography, technologies, and contact details. The artificial 2.8-second loader and old star background are gone. The menu, contact and project links, anchor navigation, and footer destinations remain functional. Footer credits now say “Original portfolio” where they describe technology or a template no longer used by the redesigned page.

The hero adapts the [Video Ribbon — Vante Scroll Portfolio Hero](https://uidiscovery.com/motionsites/vante-ribbon-hero) prompt. The requested `VANTE_REFERENCE.md` was absent; the published full prompt supplied the original path, geometry, GLSL, timeline, and grid formulas. One isolated client-side Three.js renderer and loop drive seven real screenshot cards on a fixed centripetal CatmullRom rail. The rail uses 161 source points, 1201 arc-length samples, 2.1 × 1.32 cards with 28 × 3 vertex segments, a 35° camera baseline, and the rounded, double-sided cover-fit shader with reverse-facing UV correction. Scroll progress is relative to the hero and smoothed by `p += (target - p) * .09`. Six cards land progressively in the final WebGL grid; all seven projects appear as accessible HTML case studies below. The hero track is 900vh on desktop and 650vh on mobile. The canvas stops rendering outside the track and when the tab is hidden, and disposes resources on teardown. The media layer accepts optional project video URLs, starts and pauses them with card visibility, and restores the screenshot on video error; the video branch is unexercised because this repository has no project videos.

Framer Motion animates the mobile menu and restrained section entrances. The installed free [ReUI Scrollspy](https://reui.io/components/scrollspy?ref=mcp) provides desktop active-section navigation.

## Content and media

The original project data block was copied verbatim to `src/lib/project-data.ts`. An automated comparison against the original Git revision confirmed seven of seven project entries, twelve of twelve skills, and both biography paragraphs. All original project URLs, descriptions, images, social and contact links, and the 2024 copyright line remain. The two malformed original footer URLs were repaired to their intended GitHub and template destinations. There were no experience, education, CV, form, API, project detail route, or project video assets in the original repository, so none were invented.

| Project | Original image | Display preview |
| --- | --- | --- |
| Helvi | `/images/Helvi.jpg` | `/previews/Helvi.webp` |
| Annect | `/images/Annect.jpg` | `/previews/Annect.webp` |
| Flexica | `/images/diflex.png` | `/previews/diflex.webp` |
| SIAGA | `/images/siaga.png` | `/previews/siaga.webp` |
| Legal Text Analyzer | `/images/legal.png` | `/previews/legal.webp` |
| BPBD | `/images/BPBD.png` | `/previews/BPBD.webp` |
| PUSH | `/images/PUSH.png` | `/previews/PUSH.webp` |

These local WebP previews are resized to a maximum width of 1280 pixels. The seven files total 218,078 bytes versus 4,479,177 bytes for their untouched originals, a 95.1% transfer-size reduction if all seven are fetched. The portrait uses the original `/images/Fadel.jpeg`.

## Files and dependencies

- Created: `src/components/portfolio/{header,cinematic-hero,ribbon-scene,portfolio-sections}`, `src/components/reui/scrollspy.tsx`, `src/lib/project-data.ts`, seven `public/previews/*.webp`, `tests/portfolio_check.py`, audit and plan documents, and before/after screenshots in `docs/screenshots`.
- Modified: `src/app/{page,layout,globals.css}`, `README.md`, `components.json`, `next.config.mjs`, `tailwind.config.ts`, `.gitignore`, `package.json`, and `package-lock.json`.
- Removed: unused legacy `src/components/ui/*` components and `src/lib/utils.ts` after migrating their meaningful content.
- Added: `three@0.170.0` and `@types/three@0.170.0`. Framer Motion was already installed. Thirteen unused old UI and animation packages were removed. ReUI Scrollspy is an installed source component and added no runtime package.

## Verification

- `npm run lint`: passed, no warnings or errors.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed. The home route's reported first-load JavaScript is 135 kB, down from 232 kB in the original snapshot build.
- Headless Chromium against `npm run start` on Windows: tested 360, 390, 430, 768, 1024, 1440, and 1920 px widths. All had zero measured horizontal overflow. Forward and reverse scroll changed the headline position as expected; the ribbon and six-card landing grid were visually inspected.
- Browser checks confirmed seven real project titles and URLs, section navigation, mobile menu and Escape, skip-animation navigation, reduced-motion static hero, WebGL-disabled fallback, and readable project title/link after one preview request was deliberately blocked. No page errors, console errors, or failed requests occurred in the normal test run.
- Browser PerformanceObserver in the final local 1440 × 900 headless Chromium production-build run reported LCP 1.36 s and CLS 0. The largest observed scripted event duration was 80 ms. This is a local synthetic result, not field Core Web Vitals or a representative INP score. No separate Lighthouse run was performed.

## Known limitations

- The source portfolio supplied screenshots, not project videos, so the ribbon uses image textures.
- The original Next.js 14.2.5 version remains. `npm audit --omit=dev` reported four production dependency findings (one critical, three high), principally in inherited Next.js and its transitive dependencies. The redesign is ready for local review, but the framework dependency needs a separately validated security upgrade before production deployment.
- No experience, education, resume download, contact form, or project detail route existed to preserve.

## Local use

`npm ci`, then `npm run dev`. To test the production build, run `npm run build` and `npm run start`. The browser script expects the server at port 3159; pass another base URL as its first argument if using another port.
