# Portfolio V4 — kinetic typography and personal portrait

Date: 29 November 2026. Implemented in the existing `D:\MyPortfolio` checkout. No deployment, remote push, framework migration, or dependency installation.

## Scope and preservation

V4 extends the existing V3 headings and About composition. It preserves the working Three.js hero, ribbon/grid landing, seven cinematic project slides, twelve linked technologies and preview controls, avatar, biography, contact actions, mobile menu and ReUI Scrollspy. Existing V1–V3 changes were already uncommitted; they were retained. A Git diff against HEAD therefore includes earlier work, not just V4.

`tests/content_check.py` compares all project data and both biography paragraphs with the original Git revision. `docs/screenshots/v4/protected-baseline.json` additionally records the exact pre-V4 hero, renderer, project/technology data, original photograph and avatar hashes. The working Three.js implementation was not edited during V4.

## References actually inspected

These are the publicly accessible prompt pages requested by the user. Only the relevant principles were adapted; unrelated assets, identities, fonts and libraries were not copied.

| Reference | Inspected principle and application |
| --- | --- |
| [Portfolio Cosmic](https://uidiscovery.com/motionsites/portfolio-cosmic-hero) | Its loading words use presence-based vertical changes, and its role line changes automatically. Applied timed phrase replacement after the portfolio's existing entrance, with longer reading periods and visibility gating. No loader or unrelated role claims. |
| [Personal Showcase](https://uidiscovery.com/motionsites/personal-showcase) | Background, oversized repeated name, and foreground image occupy separate planes. Applied a 26-second seamless outline name/role marquee behind an original photographic panel. |
| [Living Portrait](https://uidiscovery.com/motionsites/living-portrait-hero) | Inspected its interactive portrait section. The published version uses generated expression images and WebGL, and explicitly removes an earlier magnet effect. This implementation instead uses restrained pointer springs on the real photograph; no generated face, expression swap, or extra renderer. |
| [Dot Portrait](https://uidiscovery.com/motionsites/dot-portrait) | Inspected its point-based scene and cursor light. Adapted only restrained lighting and technical detailing. Omitted the unrelated bust, point cloud, loader and optional halftone effect to preserve a recognizable full-color photograph. |
| [Portfolio About](https://uidiscovery.com/motionsites/portfolio-about) | Inspected its scroll reading treatment. Retained the existing efficient phrase-level reading system and corrected final biography colors rather than adding character-level controllers. |
| [Vante Ribbon](https://motionsites.ai/?prompt=vante-ribbon-hero) | Direct page presents the catalog shell. Retained the existing Vante-derived implementation and tested it rather than rebuilding it. |

Used frontend-design, impeccable, webapp-testing and relevant superpowers implementation/verification guidance. Relevant installed skills were inspected in this session; advisor-only improve-ui/improve-react workflows were not used to replace direct implementation. No ReUI MCP tool was exposed; the local ReUI Scrollspy remains integrated.

## Rotating typography

`AnimatedHeading` retains the existing focus, opposite-direction, word and cascading entrance treatments. Its final line can now contain `RotatingText`. The fixed lines remain still after entrance; only the final phrase changes while the heading is visible, including when the visitor is stationary.

| Heading | Initial phrase, followed by rotation | Treatment |
| --- | --- | --- |
| SELECTED | WORK. / PROJECTS. / SOLUTIONS. / SYSTEMS. | Vertical masked replacement; restrained scale from 0.97 |
| BEHIND | THE SYSTEMS. / THE CODE. / THE LOGIC. / THE PROCESS. | Small vertical displacement and short blur-to-focus |
| TOOLS OF | THE TRADE. / THE STACK. / THE CRAFT. / THE SYSTEM. | Horizontal 42px replacement and crossfade |
| LET'S BUILD / SOMETHING | RELIABLE. / SCALABLE. / SECURE. / MEANINGFUL. | Vertical outgoing/upward and incoming/from below |

Shared configuration: 3,200ms between changes, 650ms transition, 1,000ms resting delay after the final line's entrance; cubic-bezier `[0.22, 1, 0.36, 1]`. Each phrase therefore has approximately 2.55 seconds settled between subsequent swaps. The component also supports configurable direction/timing and optional word/character segmentation; those optional segment effects are not stacked onto the four default transitions.

All phrases occupy the same intrinsic CSS grid cell through invisible sizing copies. The longest phrase reserves both width and height before hydration. Font-relative mask padding protects punctuation; no per-word font shrinking, measuring loop, or fixed pixel mask height is used.

One cleaned-up timeout per active heading advances its local state. Heading intersection, document visibility, reduced-motion preference and shared pause state gate it. Remaining timeout duration and current phrase survive offscreen/pause transitions. Technology selection and project state do not own or reset this timer. No new global requestAnimationFrame loop was introduced.

### Frame continuity correction

Time-based sampling exposed a transient empty opacity state in the first presence-based version. The final implementation uses two persistent layers and one Framer Motion progress value. Both incoming opacity and its outgoing complement are derived in the same Framer pre-render phase. Mixing a direct progress style with a derived complement updated the layers at different times. The reset layout effect also follows the derived subscriptions, accounting for Framer Motion 11's subscription lifecycle. Completed outgoing text becomes visibility-hidden so it is not copied as invisible extra text at rest.

## Portrait

Inspected `Fadel.jpeg`, `AboutFadel.png`, `about.jpeg`, and `profile.jpeg` visually. `Fadel.jpeg` is the actual person and outdoor scene. `AboutFadel.png` is a screenshot; `about.jpeg` and `profile.jpeg` belong to the older template identity and were not used.

The new composition includes a darkened original landscape plane, low-contrast technical grid, cursor light, outline name/role marquee, offset full-color photographic foreground panel, corner brackets, developer index and existing Baubau location. It is a layered editorial photographic composition, **not a transparent person cutout**. No accurate existing extraction was available; the explicitly permitted photographic fallback avoids a visibly inaccurate silhouette. No face, clothing, location or body geometry was generated or changed.

Created `public/images/about-portrait.webp`: a 620×820 crop from `(200,780)` in the 1200×1600 original, encoded WebP quality 86, 86,080 bytes. The source and existing optimized full-scene preview remain untouched. No foreground extraction or halftone derivative was created.

Pointer interaction uses MotionValues and springs (stiffness 100, damping 25, mass 0.5): foreground ±8/6px, background counter-motion ±5/3px, perspective rotation bounded to ±2 degrees. Leaving/canceling the pointer returns the composition to rest. Fine-pointer capability, visibility and shared motion preferences gate interaction. Touch gets at most ±8px native scroll displacement instead of tilt. Reduced motion shows the full-color photo without entrance movement or parallax.

The marquee pauses when offscreen, document-hidden or globally paused. Ambient lighting uses the same shared preference; no additional WebGL scene, animated video, or per-pointer React rerender was added.

## Accessibility and selection

The header's compact pause/resume button has a 44px target, visible focus, accessible action name and pressed state. It pauses automatic text, portrait marquee and ambient drift; links, clipboard actions and native scroll remain available. Under reduced motion it explains that the system preference controls motion.

Each semantic h2 retains its original complete accessible name. Rotating visual content and sizing copies are aria-hidden, without aria-live announcements. The initial visible phrase is always the original. Reduced motion renders a single original phrase immediately, including after a live OS preference change; the old animated subtree is removed to avoid transient overlapping text. No-JavaScript HTML retains headings, portrait, all projects/technology links, and final readable biography colors.

The blue rectangle with dark selected text is the existing normal `::selection` rule. Resting heading backgrounds are transparent; no persistent animated highlight was found. Ordinary text selection remains enabled.

## Validation ledger

The following commands were executed against the local production server at `http://127.0.0.1:3159`:

| Check | Result |
| --- | --- |
| `npm run lint` | Passed, no ESLint errors/warnings |
| `npx tsc --noEmit` | Passed |
| `npm run build` | Passed; statically generated home route |
| `python tests/content_check.py` | Passed; original project data and both biography paragraphs verbatim; approved LinkedIn URL retained |
| `python tests/v4_baseline_check.py` | Failed on V3's missing rotating slot before implementation; passed on the final V4 production build |
| `python tests/portfolio_v4_check.py` | Passed; actual production timing, at least two full cycles per heading, no scroll input during observation |
| `python tests/v4_cross_browser.py` | Passed; stationary content changes, pause and live reduced motion in all five browser configurations below |
| `python tests/v4_regressions.py` | Existing V3, focus, interaction, four-engine ribbon/touch/no-JS, WebGL lifecycle and original portfolio suites passed. Following the text-clock correction, V3/focus/interaction suites were rerun and passed again. Outputs remain separate from historical V2/V3 evidence. |
| `python tests/v4_performance.py` | Completed three sequential comparable runs and a separate nine-second stationary frame sample |
| `git diff --check` | Passed; Git only notes existing LF/CRLF normalization behavior |
| Online production dependency audit | Executed successfully as an audit; nonzero vulnerability exit, detailed below |

### Actual rotation evidence

`motion-results.json` records **12 / 11 / 12 / 11 observed phrase states** respectively for Projects / About / Technologies / Contact over the stationary observation window. Every sequence follows its exact phrase order and completes more than two full cycles. All four headings had **zero width/height variation and zero observed CLS** during this run. Approximately 5,700–6,000 requestAnimationFrame samples per heading observed combined layer opacity ≥0.999999. This checks DOM state/frame continuity, not physical display frame completion.

Eight repeated section reentries retained at most one active heading timeout; pause and simulated document-hidden events left zero tracked rotation timeouts. Returning resumed the current sequence. Live reduced motion immediately produced one original phrase per heading. Header pause also stopped ambient drift and portrait marquee. Tests used real keyboard activation of pause, actual pointer movement/return-to-rest, and a touch context without pointer tilt. All protected source hashes remained identical.

### Browser and responsive results

| Browser | Version | Execution | Result |
| --- | --- | --- | --- |
| Installed Chrome | 158.0.8127.88 | Headless, default graphics | Passed |
| Installed Edge | 158.0.4370.45 | Headless, default graphics | Passed |
| Playwright Firefox | 159.0 | Headless | Passed |
| Playwright WebKit | 27.2 | Headless; engine approximation, not Safari hardware | Passed |
| Installed Edge | 158.0.4370.45 | Headed desktop window, DPR2 | Passed |

No page errors or console errors in these V4 browser runs. The headed viewport correctly has a 15px native scrollbar (`innerWidth=1366`, content/client width=1351); this is not horizontal overflow.

Every phrase's sizing slot was inspected at **360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080 and 2560×1440**. All had zero page overflow and slots within their heading bounds. DPR2 touch testing verified a recognizable full-color portrait without tilt. Existing engine regressions also exercised orientation/viewport-height changes, reverse ribbon scroll, project navigation and touch documentation tabs.

The existing regressions verified seven project titles and destinations, all twelve documentation URLs and real new-tab creation, hover/focus/rapid preview priority, View as List and reverse project navigation, mobile Skip hit-testing/focus, menu breakpoint focus recovery, readable biography end colors, real clipboard contents, and separate WebGL/reduced-motion fallbacks. Actual WebGL context-loss simulation and failed-texture fallback checks passed. No-JavaScript checks retained all meaningful content and links.

### Performance comparison

Conditions: installed Chrome with default graphics, localhost production, 1440×900 DPR1, three sequential fresh browser contexts, no CPU/network throttling and no recording during measurement. This intentionally reuses the V3 protocol. Browser/OS caches can warm between runs.

| Metric | V3 observations | V4 observations |
| --- | --- | --- |
| LCP, three runs | 768 / 132 / 136ms | **756 / 140 / 140ms** |
| CLS, three runs | 0 / 0.00663 / 0.00440 | **0 / 0.00690 / 0.00690** |
| Maximum scripted event duration | 64 / 16 / 16ms | **80 / 16 / 16ms** |
| Long tasks | First run 310ms and 52ms; then none | First run **300ms and 50ms**; then none |
| Home first-load JavaScript | 145 kB | **151 kB** |

The separate nine-second stationary Contact run recorded 2,158 rAF callbacks, median 4.2ms and p95 4.3ms callback intervals, zero intervals above 50ms and no observed long tasks. These are scheduling measurements on this machine, not GPU-completed frames or a physical high-refresh display certification.

The broader regression suite ran alongside video capture/other browsers and observed a 4.876s LCP candidate and a 120ms maximum scripted event. Its programmatic scroll/navigation workload and contention differ from the controlled initial-load protocol; these slower observations are retained in the evidence rather than presented as comparable load improvement. No field INP claim is made.

### Evidence and review

- `docs/screenshots/v4/motion-results.json`, `browser-results.json`, `performance-results.json`, `frame-samples.json` and `regressions/` contain executed results.
- `videos/projects-heading.mp4`, `about-heading.mp4`, `skills-heading.mp4`, and `contact-heading.mp4` contain actual timed browser cycles; `contact-reduced.mp4` contains the static reduced presentation. Recordings were compressed from generated intermediates; they are documentation assets, not shipped background videos.
- `filmstrips/contact-transition.png` shows a real swap in twelve 100ms-spaced frames; `contact-static-reduced.png` shows its static counterpart. Additional four-heading strips and default/hover/touch portrait screenshots are included.
- A fresh read-only source review identified the subscription-order concern, which was corrected before final testing. Review found no remaining source blockers. A separate fresh visual reviewer returned **ship within the supplied evidence**, with no material fix, after inspecting normal/reduced filmstrips and default/hover/touch portrait captures. This scoped evidence review does not establish physical display smoothness or official impeccable capture clearance.

| Deliverable | Status |
| --- | --- |
| Four rotating headings, slot stability, pause/lifecycle/reduced-motion behavior | **FIXED AND VERIFIED** in automated production browser tests |
| Layered original portrait, pointer return-to-rest and touch presentation | **FIXED AND VERIFIED** using the permitted photographic foreground fallback |
| Content preservation, navigation, projects, technologies, contact and ribbon regressions | **FIXED AND VERIFIED** within the documented test scope |
| Physical-device and in-app browser behavior | **IMPLEMENTED BUT DEVICE VERIFICATION REQUIRED** |
| Optional transparent subject extraction / halftone | Omitted; photographic fallback selected, no inaccurate cutout claimed |
| Dependency security remediation | Existing findings remain; separately validated remediation required |

## Files

New implementation: `src/components/motion/rotating-text.tsx`, `motion-preferences.tsx`, `src/components/portfolio/interactive-portrait.tsx`, `src/app/kinetic.css`, and the optimized photographic crop.

Integration changes: `animated-heading.tsx`, `motion-config.ts`, `portfolio-sections.tsx`, `project-showcase.tsx`, `technology-matrix.tsx`, `ambient-background.tsx`, `header.tsx`, `src/app/page.tsx` and `layout.tsx`. Project/technology changes only connect their existing heading to phrase data. Their showcase/preview transition architecture remains intact.

New test scripts and evidence live under `tests/*v4*` and `docs/screenshots/v4`. Two prior color assertions now explicitly target the meaningful photograph rather than its decorative background duplicate. The regression runner reuses existing assertions and redirects outputs so historical V2/V3 evidence is retained.

Dependencies added/removed: **none**. `package.json` and `package-lock.json` are unchanged.

## Dependency security

Executed the requested `npm audit --omit=dev`; this environment's inherited `NPM_CONFIG_OFFLINE=true` returns zero findings without a registry verification. Also executed the actual online production audit with `--offline=false`. It reports **1 critical and 3 high**, unchanged from V3:

| Package | Installed | Severity | Audit remediation information |
| --- | --- | --- | --- |
| next | 14.2.5 | Critical | npm suggests Next 14.2.35; validate against every advisory before treating it as sufficient |
| postcss (Next dependency) | 8.4.31 | High | Audit suggests updating its Next owner; root dev PostCSS alone does not replace this copy |
| nanoid | 3.3.11 | High | Fix available; reported affected range ≤3.3.17 |
| source-map-js | 1.2.1 | High | Fix available; reported affected range 1.0.0–1.2.1 |

Full registry evidence: `docs/production-dependency-audit.json`. The wrapper exits 1 because vulnerabilities remain. No force fix or unvalidated dependency migration occurred. This iteration does not clear production security readiness.

## Known limitations

- Automated Windows browser testing and touch/WebKit emulation do not establish physical iPhone Safari, Android Chrome, WhatsApp in-app browser, trackpad, mobile toolbar or high-refresh display behavior. Those require actual devices.
- Portrait foreground is a photographic panel, not subject extraction. Optional halftone is deliberately omitted.
- Impeccable's official normal and reduced motion-capture attempts both rejected playback as non-finite/longer than ten seconds. The continuous feature is intentional. Native Playwright recordings, frame sampling and behavioral assertions provide evidence instead; no official impeccable motion clearance is claimed.
- Local performance observations are laboratory measurements on a shared machine; they do not establish field INP or universal GPU smoothness.
