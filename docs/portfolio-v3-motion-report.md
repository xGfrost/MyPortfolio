# Portfolio V3 motion report

Date: 2026-11-29. Existing V2 implementation refined in `D:\MyPortfolio`. No push or deployment.

## Implemented

- About: opposing masked heading lines, restrained scroll entry displacement, progressive reading with matching final paragraph brightness, and bounded full-color photograph movement.
- Work: horizontal focus reveal followed by a vertical WORK. reveal, coordinated supporting text, first-image entrance, and refined reversible project poses.
- Technologies: four staggered heading words, twelve real documentation links, separate touch-friendly Preview controls, and coordinated logo/caption/index/lighting transitions.
- Contact: three-line cascade, email underline entrance, copy feedback transition and footer divider/identity reveal.
- Shared timing/easing, quieter grain, native smooth navigation, correct ReUI listener cleanup, responsive menu focus recovery and project focus transfer.
- Removed the public template attribution sentence as explicitly requested. Updated both public LinkedIn links to `https://www.linkedin.com/in/muh-fadel-akbar`.

## Audit and diagnosis

The second biography paragraph was darker because `globals.css` assigned the generic paragraph color to `--foreground-secondary`, then gave `p:first-of-type` the brighter foreground. Browser baseline: first paragraph `rgb(244,241,234)`, second `rgb(164,168,176)`, both opacity 1. This was intentional CSS styling, not incomplete animation progress or a hydration error. The baseline also confirmed zero technology documentation anchors; all twelve items were selection buttons. Evidence: `docs/screenshots/v3/before-diagnosis.json`.

Both paragraph containers now use `#e8e8e8`, opacity 1. `ScrollReadingText` groups the unchanged text into six-word phrases, preserving original spaces. Each semantic paragraph owns one `useScroll` value; phrase colors derive through `useTransform`, without React state changes per scroll frame. Initial `#9299a3` remains readable against the dark surface, selected phrases pass through a restrained pale-blue tone, and **every phrase finishes at #e8e8e8**. The range starts with the paragraph at 95% viewport height and completes when its bottom reaches 80%; it does not require scrolling the text offscreen. Reverse scrolling remains readable. Reduced motion and no-JavaScript CSS show final color immediately. Inline spans preserve wrapping, selection, copying and continuous paragraph semantics without duplicated screen-reader text.

A stale local production server initially lacked its generated CSS/build artifacts; it was stopped and V2 was rebuilt before collecting the valid baseline above. No application diagnosis relies on that invalid first load.

## References actually inspected

| Reference | Inspected evidence and use |
| --- | --- |
| [Jitter text collection](https://jitter.video/templates/text/) | Collection and linked template descriptions; used to compare restrained reveal families. |
| [Sliding Text Reveal](https://jitter.video/template/sliding-text-reveal/) | Public description of words sliding behind a mask; translated into opposing About lines in actual HTML. |
| [Cascading Text](https://jitter.video/template/cascading-text/) | Public description of staggered line arrival; adapted for the Contact close. |
| [Sliding Title Reveal, Apple Event](https://jitter.video/template/sliding-title-reveal-apple-event/) | Public presentation/title direction; informed the Work entrance. |
| [Appear](https://jitter.video/template/appear/) | Antinomy's restrained reveal description; informed supporting motion. |
| [Blur: Text Scroller](https://jitter.video/template/blur-text-scroller/) | Blur/momentum description; used only as a restrained 3px Work focus transition. |
| [MotionSites scroll-animation lesson](https://motionsites.ai/lesson/build-scroll-animated-website-with-ai) | Inspected lesson and embedded prompt; retained native scroll-linked continuity and editable foreground content. |
| [MotionSites premium-animation lesson](https://www.motionsites.ai/lesson/build-animated-website-with-ai) | Inspected lesson and embedded prompt; retained editorial scale, layered depth and brief stagger. |

Jitter's public template pages supplied descriptions, not transferable implementation code or editable timing tracks. The supplied V3 specifications guided the custom React implementation. No Jitter videos, assets, GIFs or iframes were embedded, downloaded or substituted for text. No new template or animation framework was installed.

## Typography and motion configuration

The existing `AnimatedHeading` now accepts `opposite`, `focus`, `words` and `cascade`, rather than introducing four unrelated heading implementations. All remain semantic h2 elements. Text starts visible in server HTML; first viewport observation runs the entrance and never resets it around the threshold. Reduced motion displays the complete heading immediately.

- **About:** first line from -65%, second from +65%, 150ms stagger, 1.05s duration. CSS variables shorten mobile travel to 32%. A nested, bounded 10px scroll displacement settles early; it does not drift continuously while reading.
- **Work:** SELECTED moves from -40px with 3px blur to focus; WORK. rises behind a line mask. 900ms entrances with 130ms line stagger. Mobile removes animated blur. Supporting copy and divider use shorter related timings.
- **Technologies:** TOOLS, OF, THE and TRADE. each rise within a word mask, 80ms stagger and 800ms duration. Grid cells finish within a short stagger, with visible defaults and promptly accessible controls. Technical axes draw into place.
- **Contact:** first and third lines rise; SOMETHING includes a restrained horizontal offset. 130ms line stagger and 980ms line durations produce a roughly 1.24s close. Supporting text, email line and Copy Email retain immediate access.
- Final heading lines receive scroll-driven steel-blue emphasis. The existing Inter Tight/IBM Plex Mono pairing and oversized layouts remain.

`motion-config.ts` centralizes cinematic/smooth/enter/exit easing and durations from 120ms feedback to 1.05s cinematic entrances. Existing CSS interactions use the same cinematic curve and 280ms interaction timing. No new imperative production animation loop was added.

The photo keeps the original colors and image. Its mask and 1.04-to-1 scale settle on entrance; parallax spans -12px to +12px. Original photograph and avatar source hashes remain unchanged.

## Technology destinations and interaction

The existing twelve data records moved into `src/lib/technology-data.ts`, adding these destinations without changing their logos, categories or colors. All URLs were opened through web research before implementation; Node's root redirects to its official `/en` homepage.

| Technology | Destination |
| --- | --- |
| HTML | https://developer.mozilla.org/en-US/docs/Web/HTML |
| CSS | https://developer.mozilla.org/en-US/docs/Web/CSS |
| JavaScript | https://developer.mozilla.org/en-US/docs/Web/JavaScript |
| Tailwind CSS | https://tailwindcss.com/ |
| Node.js | https://nodejs.org/ |
| React | https://react.dev/ |
| Next.js | https://nextjs.org/ |
| TypeScript | https://www.typescriptlang.org/ |
| PHP | https://www.php.net/ |
| Laravel | https://laravel.com/ |
| MySQL | https://www.mysql.com/ |
| NestJS | https://nestjs.com/ |

Each matrix item is now an anchor with `_blank` and `noopener noreferrer`. Hover/focus updates the preview without navigation; click/tap opens the destination directly. A sibling 44px Preview button selects without opening a tab. There are no nested interactive elements or unexplained double taps. A drawn external arrow moves 3px diagonally; instructions explain preview versus documentation.

The featured logo uses immediate overlapping AnimatePresence transitions, 300ms duration, 0.94-to-1 incoming scale, 8px incoming travel and -6px outgoing travel. A persistent backplate and fixed dimensions prevent an empty slot or layout shift. Name, category and index update immediately with short keyed entrances; the latest choice does not wait in an exit queue. The bounded brand light animates its actual background color, rather than abruptly replacing a gradient string.

Popup tests intercept only the external document response with a local test page, then verify the real new tab's URL. This tests browser navigation semantics without downloading twelve third-party sites. URL availability was verified separately through the research tools.

## Project and section transitions

All seven original project articles remain, with unchanged screenshots, descriptions, technology labels and destinations. The V2 desktop rail and mobile/reduced list modes remain.

- Precomputed scroll stops retain reading intervals and allow a slightly wider transition interval.
- One elapsed-time Framer spring smooths the **DOM slide position**: stiffness 180, damping 32, mass 0.35. Screenshot recession/masking, two title phrases and description/metadata displacement all derive from that same position. Reverse scrolling updates the same poses; these are not one-time reveal effects.
- Only adjacent optimized previews are explicitly preloaded; original high-resolution assets are not eagerly fetched as a group.
- Keyboard focus aligns its project immediately. When scrolling makes a focused article inert, focus moves to a visible project pager.
- View as List, previous/next, index controls and native vertical scrolling remain functional. There is no wheel interception, full-page snapping or new scroll spacer.
- ReUI Scrollspy now uses native smooth scrolling while respecting reduced motion. Its cleanup removes the exact handler registered, avoiding stale click listeners after preference changes.
- Resizing an open mobile menu into desktop closes it, unlocks scrolling and moves focus to a visible corresponding desktop link. This review finding was reproduced in a failing test and verified after the fix.
- The global background keeps its 28-second alternating motion and hidden-document pause. Grain opacity drops from 0.025 to 0.014. The technology light fades spatially into the existing navy/black surface; no new fullscreen canvas or video exists.

**The Three.js scene and CinematicHero files are byte-identical to the V2 baseline captured at this task's start.** No extra smoothing, renderer work, timeline edits or shader changes were applied to the ribbon.

## Files and dependencies

Created:

- `src/components/motion/motion-config.ts`
- `src/components/motion/scroll-reading-text.tsx`
- `src/lib/technology-data.ts`
- `src/app/motion-polish.css`
- V3 baseline, focus, browser, recording and performance checks under `tests/`
- `docs/portfolio-v3-plan.md`, this report and `docs/screenshots/v3` artifacts

Modified:

- `animated-heading.tsx`: section-specific typography, shared supporting reveals.
- `portfolio-sections.tsx`: progressive biography, photo/Contact/footer polish, requested credit removal and LinkedIn correction.
- `technology-matrix.tsx`: semantic links, separate previews and coordinated selected state.
- `project-showcase.tsx`: reversible pose/spring refinement, adjacent preloading and focus alignment.
- `header.tsx`, `reui/scrollspy.tsx`: shared timing, native navigation and focus/listener fixes.
- `globals.css`, `refinements.css`, `layout.tsx`: matching biography foreground, quieter grain, V3 CSS and no-script reading color.
- `THIRD_PARTY_NOTICES.md`: retain template provenance while reflecting explicit public-credit removal.
- Existing browser tests: update selection-only button selectors to the distinct Preview controls and wait for native/spring navigation completion instead of assuming a fixed delay.

No dependency was added, removed or upgraded. Package manifests/lockfile, Next configuration, all original project data, original image files, ReUI integration and Framer Motion integration remain. No ReUI MCP tools were exposed in this session; the existing local source component remains the interaction foundation.

## Verification and performance

- Baseline test failed as expected for unequal biography colors and absent technology links.
- Content comparison passes: original `project-data.ts` and both biography strings remain identical, with the explicitly requested LinkedIn substitution as the social-link exception. Protected SHA-256 checks cover both hero/scene files, project data, original photo and supplied avatar.
- `npm run lint`, `npx tsc --noEmit` and `npm run build` passed. Home route: 58kB; reported first-load JS: 145kB, versus V2's 143kB. Existing Browserslist data warning remains.
- V3 production browser suite passed: actual in-flight and settled heading transforms, opposing About signs, final phrase colors, exact biography text, twelve URL/target/rel mappings, twelve real new tabs, independent previews, seven project positions, reverse transitions, list mode, direct navigation, reduced motion and mobile Skip.
- All requested sizes passed with zero measured horizontal overflow: 360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080 and 2560×1440.
- Chrome 158, Edge 158, Playwright Firefox 159 and WebKit 27.2 passed engine checks: ribbon advancement, project access, preview focus, local logos, touch preview, a direct mobile documentation tab, DPR 2, orientation/height changes and no-JavaScript content. Physical phones and real mobile browser toolbars remain outside this automation scope.
- At 1100×650 the longest PUSH project retained visible copy/actions within its stage. CSS zoom approximations of 80%, 100% and 125% measured no overflow; actual browser UI zoom remains a device check.
- Main V3 test reported zero page errors, console errors and bad HTTP responses. First busy-run observations: LCP 2872ms, CLS 0.00663, longest scripted event 152ms, long tasks 619/58ms. Multiple browser/capture jobs were active, so these are disclosed rather than treated as a controlled speed comparison.
- Three sequential Chrome default-graphics samples then ran without concurrent capture jobs, at 1440×900 DPR 1, localhost production, no CPU/network throttling. Results are in `performance-results.json`. These separate warm local observations from the busy run; they do not establish field Core Web Vitals or field INP.
- Sequential results: LCP **768 / 132 / 136ms**, CLS **0 / 0.00663 / 0.00440**, maximum scripted event **64 / 16 / 16ms**. The first run included 310ms and 52ms long tasks; the next two observed none. The original regression suite also passed and observed LCP 336ms, CLS 0.00458 and a 184ms maximum scripted event under its different scripted workload. These observations are not directly comparable to V2's software-rendered mixed test run and do not prove a universal performance improvement.
- Focused interaction checks passed semantic accessible names for all four headings, latest-selection priority after rapid hover, actual clipboard content/Copy Email feedback, no-JavaScript final biography colors and documentation links, and separation of WebGL failure from reduced-motion preferences. Logo crossfade checks across Chromium, Chrome, Edge, Firefox and WebKit observed no empty featured-logo interval (minimum summed opacity approximately 1).
- A real scroll-driven project recording sampled 299 rAF callbacks in 1.603 seconds: median interval 4.2ms, 95th percentile 8.8ms on the local high-refresh desktop. Callback timing does not measure GPU completion or actual displayed frames and is not a mobile guarantee.
- Normal/reduced-motion WebM recordings and filmstrips under `docs/screenshots/v3/motion` show runtime typography, progressive reading, project motion and preview changes. Static screenshots are supplemental evidence. The V2 automated motion-capture rest-condition limitation still applies to this continuously animated background; native browser captures supply evidence without claiming a formal Impeccable temporal-clearance result.

The initial software-WebGL screenshot run timed out after its interaction assertions; the complete V3 suite subsequently passed in installed Chrome with default graphics. Browser timing adapters now wait for actual native/spring completion. No application change was inferred solely from a screenshot timeout.

## Security and remaining limits

`npm audit --omit=dev` inherits `NPM_CONFIG_OFFLINE=true` in this environment. The explicit online audit, `npm audit --omit=dev --offline=false`, still reports **one critical and three high** inherited production findings: Next 14.2.5, its PostCSS 8.4.31, nanoid 3.3.11 and source-map-js 1.2.1. Full current JSON remains `docs/production-dependency-audit.json`; V2's report details compatibility implications. No force fix or unvalidated framework migration occurred. This motion pass does not clear production security readiness.

Actual Safari/iOS/Android devices, WhatsApp browser behavior, physical trackpads, true browser UI zoom, target GPU behavior and screen-reader speech require device/manual validation. Automated accessibility evidence covers semantic headings/paragraphs/links, consistent final colors, keyboard focus, separate touch controls, reduced motion and static content; it is not a screen-reader or WCAG certification.

The user expressly requested removing the visible Rivaldo template sentence. It is absent from the public footer; source provenance remains in `THIRD_PARTY_NOTICES.md`. No mandatory license file or third-party copyright notice was removed, and no new license permission is asserted. All original meaningful content remains except that requested public credit and the corrected LinkedIn URL.
