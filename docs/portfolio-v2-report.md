# Portfolio V2 report

Date: 2026-11-29. Local repository: `D:\MyPortfolio`. Nothing was pushed or deployed.

## Scope and bug diagnosis

The user's follow-up confirms that the desktop PC ribbon now works. That update superseded the desktop repair request. V2 preserves the original CatmullRom rail, GLSL shader, camera baseline, desktop grid dimensions, scroll phase thresholds, frame smoothing, renderer and pause/disposal architecture. No GPU, extension, hardware acceleration or desktop root cause is asserted. Desktop testing is regression testing, not proof of a PC-specific repair.

### Mobile Skip Animation

The previous control occupied `top:42%` inside the sticky stage's `overflow:hidden` region, sharing the moving card composition. Its declared z-index was already higher than the canvas; source inspection did **not** establish that simply raising z-index would solve the reported device-specific covering. The confirmed structural problems were placement inside the card region and dependence on the stage's clipping/stacking context.

V2 portals a dedicated fixed controls layer to `document.body`. Header/menu use level 100; controls use 80, outside the main/stage contexts. The link reserves a position below navigation, has an opaque near-black surface, safe-area offset, 44px minimum height and focus outline. Decorative layers ignore pointer input. Hit testing checks the link's actual center against `elementFromPoint` at six progress points on each small viewport.

Skip performs an immediate native scroll to the real projects section, updates the hash and focuses its `tabIndex=-1` section. Native scroll updates the existing ribbon target; the stage exits view and pauses. No extra placeholder track is inserted, and returning upward retains the original reversible sequence. The control disappears at the track's completion or after skip.

### Mobile ribbon composition

The mobile track drops from 650vh to 400svh, with a vh fallback. The stage still uses svh. Progress now divides by the **rendered stage height**, avoiding the innerHeight/svh mismatch caused by mobile toolbars. Resize also refreshes progress. The two-column landing has slightly larger cards, increased gaps, a lower center, and a small overview caption. The mobile center caption leaves when the ribbon arrives, improving screenshot readability. Desktop three-column layout values remain unchanged. All seven cards traverse the original rail; six land, and all seven appear in the HTML showcase.

### About photograph

The source `public/images/Fadel.jpeg` contains original color. The previous stylesheet applied unconditional `filter:grayscale(1)`; there was no JavaScript color-reveal handler to repair. The focused test first failed with `grayscale(1)` and then passed with `none`. V2 uses a smaller WebP encoding, a masked entrance and restrained parallax; original colors remain visible without hover. Reduced motion displays full color immediately. Both biography paragraphs remain verbatim.

### Lifecycle guard

The working renderer is preserved. Keeping its canvas mounted but hidden for fallback allows runtime reduced-motion changes to resume reliably. A generation check prevents an obsolete pending dynamic import or failure callback from initializing/changing a newer scene. The independent review identified this race; no renderer rewrite was introduced.

## Design implementation and references

References actually inspected:

- [MotionSites Vante entry](https://motionsites.ai/?prompt=vante-ribbon-hero): the direct page exposed the catalog shell, not its prompt. The existing [public Vante mirror](https://uidiscovery.com/motionsites/vante-ribbon-hero) exposes the full rail, shader, timeline and grid prompt; it was inspected in full. Its single-progress, fixed-rail and reversible landing principles remain intact.
- [Build an animated website](https://www.motionsites.ai/lesson/build-animated-website-with-ai): inspected the lesson and embedded full prompt. Used editorial hierarchy and restrained layered depth as general principles; no stock property imagery or template branding was copied.
- [Build a scroll-animated website](https://motionsites.ai/lesson/build-scroll-animated-website-with-ai): inspected the embedded NovaAI prompt and lesson. Used scroll-linked continuity and visible HTML foreground content; no background video or frame-cache dependency was added.
- [Cursor-tracking lesson](https://motionsites.ai/lesson/cursor-tracking-website-with-motionsites): inspected its full Mainframe prompt. Used only the principle of bounded pointer response and functional copy feedback. V2 has no character video or video seeking.
- [Studio backgrounds](https://studio.motionsites.ai/backgrounds): accessible shell offers background selection/generation, but individual preset prompts were not exposed. No access restrictions were bypassed.

Searches for additional MotionSites typography/sticky-project references did not expose inspectable named prompts. Masked headings, native project slides, logo matrix, image reveal and footer therefore use custom implementations. No unavailable reference name is claimed.

### Background and motion system

- Existing near-black/warm-white palette gains graphite surfaces, readable muted text and steel-blue atmosphere.
- One fixed decorative DOM background uses two low-opacity radial fields on a 28-second CSS transform cycle and a tiny local noise PNG. No second WebGL renderer, particle system or video exists.
- Pointer movement feeds Framer Motion values/springs without React state updates; fine-pointer media queries disable it for touch. The document visibility listener pauses ambient CSS movement; reduced motion stops continuous movement and cursor response.
- The technology preview supplies bounded technical axes, circular reference lines and a low-opacity brand-colored field, rather than covering the page with a bright grid.
- `AnimatedHeading` provides semantic h2 elements with masked lines, 800ms easing `[.22,1, .36,1]`, 100ms line stagger, and selective scroll color. Server-rendered text starts visible. Section dividers and labels use the same easing.
- Contact preserves the coffee invitation, opportunity text and real mailto address. The email underline and arrow respond to hover/focus; clipboard success/failure produces real accessible feedback.

### Project architecture

`ProjectShowcase` renders the seven original articles once. On desktop at least 1100px wide and 650px high, native vertical scroll drives a sticky horizontal rail through stable reading intervals and short transitions. Each article keeps its screenshot, original title, description, technology labels and original destination; no unavailable live/GitHub fields were invented. Stage clipping supplies the image reveal.

Previous/next and seven index controls map to native scroll positions. Offscreen slides are inert; the current slide changes near the transition midpoint. Keyboard focus into a project aligns its slide before entering the action. A permanent mode control above the track exposes a normal list. Mobile, short desktop, reduced-motion and no-JavaScript presentations use normal document flow. No wheel handler or autoplay is present.

### Technologies

All twelve original technologies remain: HTML, CSS, JavaScript, Tailwind CSS, Node.js, React, Next.js, TypeScript, PHP, Laravel, MySQL and NestJS. Label spelling is normalized; no skill was added. The matrix uses local Devicon SVGs and factual type labels. Hover with a mouse, keyboard focus and tap/click select the featured logo and name. Short mask/crossfade transitions and subtle brand-color feedback keep actual logos recognizable. No proficiency score or experience claim was added.

### Identity and licensing

The exact supplied filename is `public/images/Chico bostezando.jpg`. The original remains unchanged. `avatar.webp` and `avatar-icon.png` are resized encodings, with no character alteration. Header, mobile menu, footer and favicon use the avatar. Header identity links home and keeps the Backend Developer label. Footer pairs a larger avatar with the real name, role, location, original social links, contact and back-to-top action. The About photograph is a separate asset.

The technology implementation sentence was removed from rendered source. Template credit remains because neither this checkout nor the inspected [upstream repository](https://github.com/rtrivaldo/portfoliov2) supplied a license or permission establishing that removal is optional. This is an unresolved permission question, not a claim that visible credit is legally mandatory. Existing developer/platform credits remain. Devicon's MIT license is included locally; see `THIRD_PARTY_NOTICES.md`. Artwork public-use rights cannot be verified from the supplied file alone.

## Files and dependencies

Modified:

- `src/app/{page.tsx,layout.tsx,globals.css}`: composition, metadata, palette and color-filter correction.
- `src/components/portfolio/{cinematic-hero.tsx,ribbon-scene.ts}`: controls, fallback mounting, mobile composition and mobile stage measurement. Core ribbon geometry/shader unchanged.
- `src/components/portfolio/{header.tsx,portfolio-sections.tsx}`: avatar/menu focus, About, Contact and footer.
- `tests/portfolio_check.py`: hidden mounted canvas assertion and separate V2 artifact directory.
- `README.md`: V2 report, verification commands and production-audit caveat.

Created:

- `src/app/refinements.css`.
- `src/components/motion/animated-heading.tsx`.
- `src/components/portfolio/{ambient-background.tsx,avatar.tsx,project-showcase.tsx,technology-matrix.tsx}`.
- Twelve `public/icons/*.svg` and `DEVICON-LICENSE.txt`.
- `public/images/{avatar.webp,avatar-icon.png,grain.png}`, `public/previews/Fadel.webp`.
- Focused portrait, content, V2, cross-browser, lifecycle, layout, recording and audit checks in `tests/`.
- This report, implementation ledger, online audit JSON, notices, screenshots and recordings.

No dependency was added, removed or upgraded. `package.json`, lockfile, Next.js configuration and `project-data.ts` remain unchanged. The local free ReUI Scrollspy remains integrated. No ReUI MCP tools were exposed in this session, so no new remote component installation was attempted. Framer Motion remains the DOM animation system; Three.js remains the ribbon system.

## Verification

The final results and artifacts are under `docs/screenshots/v2`. Automated tests run against `npm run start -- --port 3159`, not only the development server.

- Content comparison: project-data.ts identical to HEAD; both biography blocks match byte-for-byte as text; original social destinations retained.
- Lint and TypeScript: passed with no reported errors.
- Production build: passed. Home route 55.8 kB; reported first-load JavaScript 143 kB versus the prior report's 135 kB. Existing outdated Browserslist data warning remains.
- Cross-engine smoke checks: installed Chrome 158.0.8127.88, Edge 158.0.4370.45, Playwright Firefox 159.0 and WebKit 27.2 passed forward ribbon motion, native wheel/keyboard navigation, seven-project access, focus-based technology selection and logo loading. All four passed touch/DPR-2 selection, landscape/portrait/height changes and no-JavaScript content tests. These are automated browser-engine checks on Windows, not physical iOS/Android certification.
- Full Chromium matrix: 360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080 and 2560×1440. First production pass measured zero horizontal overflow at every size; six hero phases at each small viewport passed Skip hit testing.
- Short desktop: PUSH copy and final action fit within the sticky stage at 1100×650 (copy bottom 536px, stage bottom 634px). CSS zoom approximations 80%, 100% and 125% measured zero overflow; actual browser UI zoom remains a device check.
- Physical trackpad inertia, real dynamic URL bars, WhatsApp/in-app browsers and actual Safari/Android Chrome devices remain unverified. Native scroll listeners contain no wheel interception; synthetic wheel, keyboard and touch activation do not prove physical-device behavior.

### Final results and limits

- The full production V2 run passed all nine viewports, all seven project positions and links, previous navigation, an intermediate-transition keyboard case, list mode, portrait color, twelve logo loads, selected state, menu Escape restoration, reduced motion and WebGL-disabled fallback. It reported no page errors, console errors or failed requests. See `chromium/results.json`.
- The original `tests/portfolio_check.py` also passed against the final production build, including forward/reverse ribbon motion, navigation, all project links, reduced motion and failed-media fallback. Its screenshots now go to `v2/legacy-regression` so prior report evidence stays intact.
- Screenshot review exposed a blank interval in the first exit-before-entry logo implementation. A focused test first failed with minimum summed logo opacity 0. The corrected overlapping 250ms crossfades sampled approximately 1 in Chromium, Chrome, Edge, Firefox and WebKit; reduced-motion selection also passed. See `logo-transition-results.json`. Final build and lint/type checks passed after that correction.
- Runtime reduced-motion changes, simulated context loss through `WEBGL_lose_context`, and a deliberately blocked Helvi texture passed. The safe static/context-loss fallback and original project links survived. See `lifecycle-results.json`.
- Independent code review found an async scene-start race and premature slide focusability. The generation guard and focus alignment address them; the browser test covers an intermediate transition and keyboard alignment. A closed-menu Escape focus jump was corrected. The short-desktop PUSH check resolved the possible-clipping concern with measured bounds.
- Normal and reduced-motion browser videos are `motion/normal.webm` (about 10 seconds) and `motion/reduced.webm` (about 4 seconds). Matching filmstrips show the preserved ribbon/grid, project navigation and technology selection. These supplement runtime checks; they do not prove physical-device frame delivery.
- Impeccable's automated `motion-capture` declined capture because the continuously animated page did not reach its rest condition. Native Playwright recordings and filmstrips were used instead. No formal Impeccable temporal-continuity clearance is claimed. Stable screenshots disable CSS animations only while capturing; videos retain live motion.
- Full-run local observations at 1440×900, DPR 1, localhost production server, unthrottled headless Chromium with software WebGL: **LCP 448ms, CLS 0.00459, longest scripted event 344ms**. Other automated browsers ran during portions of this test. The event maximum exceeds the prior report's 80ms and needs target-hardware profiling; it is not a field INP score or an equivalent controlled comparison. The final original-suite run reported LCP 440ms, CLS 0.00355 and event maximum 200ms under its scripted interaction sequence. No field Core Web Vitals or Lighthouse certification is claimed.
- A default-graphics installed-Chrome recording sampled 907 requestAnimationFrame callbacks over about 5.003 seconds at 1366×768 DPR 1, median interval 4.2ms and 95th percentile 12.4ms. This high-refresh local callback sample does not measure GPU completion or actual displayed frames and does not generalize to mobile. See `motion/frame-sample.json`.

Real mobile toolbar/safe-area behavior, WhatsApp, physical trackpad gestures, actual browser UI zoom and target desktop GPU performance remain device-verification items. Automated viewport changes approximate toolbar/orientation changes; touch selection is tested, but a physical touch-scroll gesture is not claimed.

## Dependency audit

This environment sets `NPM_CONFIG_OFFLINE=true`. Plain `npm audit --omit=dev` returned an empty offline result; it is not treated as a valid clearance. The actual online command `npm audit --omit=dev --offline=false --json` returned **one critical and three high** production package findings. Full output: `docs/production-dependency-audit.json`.

| Package | Installed | Severity | Available correction / impact |
| --- | --- | --- | --- |
| next | 14.2.5 | Critical | npm proposes 14.2.35, but newer advisory ranges still include that version. A maintained release migration and a fresh complete audit require separate validation. |
| next's postcss | 8.4.31 | High | Current audit's affected range extends through 8.5.22; evaluate 8.5.23+ through supported framework dependencies. Directly overriding a framework-internal parser requires build validation. |
| nanoid | 3.3.11 | High | 3.3.18+ exits the reported 3.x affected ranges; validate transitive dependency resolution separately. |
| source-map-js | 1.2.1 | High | 1.2.2+ exits the reported range; verify source-map/build behavior separately. |

The [2025 Next.js update](https://nextjs.org/blog/security-update-2025-12-11) documents the older 14.2.35 security floor. A [November 2026 advisory](https://github.com/vercel/next.js/security/advisories/GHSA-pc58-hwjq-p385) lists 15.5.29 and 16.4.5 as fixes for that particular newer issue. Neither is claimed to clear every advisory without a fresh upgrade/audit. Exploitability depends on enabled features; this portfolio has no middleware authentication, server actions or custom route handlers and disables image optimization. That does not establish overall production safety. No forced audit fix was run. **Production security clearance remains blocked.**

## Status ledger

| Task | Status |
| --- | --- |
| Desktop ribbon | IMPLEMENTED BUT DEVICE VERIFICATION REQUIRED: working behavior preserved and regression-tested; user confirmed their PC now works. No PC repair claim. |
| Mobile controls and composition | IMPLEMENTED BUT DEVICE VERIFICATION REQUIRED: engine tests cover placement/hit targets; physical toolbars/in-app browsers still need verification. |
| About color | FIXED AND VERIFIED: reproduced CSS cause; focused test passes and screenshot shows original color. |
| Avatar/header/footer | FIXED AND VERIFIED in tested layouts; artwork rights remain unverified. |
| Technologies sentence | FIXED AND VERIFIED: absent from rendered source. |
| Optional template-credit removal | BLOCKED: optional removal permission not established; credit retained. |
| Typography, background, section composition | IMPLEMENTED BUT DEVICE VERIFICATION REQUIRED: implemented and rendered; motion capture/target-hardware limits documented. |
| Seven-project slides and twelve-logo interactions | FIXED AND VERIFIED within recorded automated-browser scope; physical device usability remains a review item. |
| Content preservation and existing stack | FIXED AND VERIFIED: direct content comparison; no dependency/stack replacement. |
| Production build | FIXED AND VERIFIED. |
| Security remediation / production clearance | BLOCKED: inherited critical/high dependencies require a separately validated upgrade. |
