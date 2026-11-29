# Portfolio V2 implementation plan

The user's detailed V2 brief is the approved design and execution scope. Preserve the existing Vante rail, fonts, portfolio data and ReUI Scrollspy. Implement directly in this checkout; do not push or deploy.

## Motion direction

The ribbon remains the focal sequence. A native vertical scroll track drives seven editorial project slides on desktop; mobile and reduced motion use the same articles in normal flow. Masked heading lines, selected scroll color, a restrained CSS steel-blue light, and an interactive logo matrix extend the technical identity. Avatar branding uses the supplied artwork without changing it.

## Tasks

- [x] Diagnose: baseline portrait failure reproduced; desktop repair superseded by user update. Regression coverage includes progress, reduced motion, context loss and resize; no new desktop diagnostic panel.
- [x] Hero: dedicated controls layer, skip navigation/focus, shorter svh mobile track and revised landing. Preserve existing renderer/loop/observers; refresh stage-relative progress on resize.
- [x] Branding: optimize existing avatar and portrait, replace header/menu/footer wordmarks, add favicon. Preserve source assets. Credit removal permission remains unresolved.
- [x] Sections: semantic heading system, CSS ambient light with hidden-document pause, full-color photo, email feedback and footer.
- [x] Projects: project data identical; accessible seven-project native-scroll storytelling with previous/next and list mode; reverse scroll and intermediate keyboard behavior verified.
- [x] Technologies: twelve licensed local SVGs; focus/pointer/tap selection; reproduced blank interval corrected with overlapping crossfades.
- [x] Verify: lint, typecheck, production build, original and expanded browser suites, viewport/DPR/zoom approximations, failure paths, screenshots/video and online audit. Physical-device and performance limitations documented.

## Review focus

Async reduced-motion changes cannot initialize an obsolete scene. Sticky calculations must survive svh versus innerHeight differences. Context loss must leave useful DOM content. Focus must never reach an invisible project slide. Artwork and template permissions must not be inferred from public availability.

## Steering and evidence

- User update: desktop ribbon works on the affected PC. Preserve desktop rail, shader, timing and renderer; regression-test only. No desktop bug claim or speculative renderer refactor.
- Baseline browser reproduction: `.about-portrait img` computes to `grayscale(1)` without any hover requirement in JavaScript. Focused test fails as expected.
- The working tree initially contained only the user's untracked `public/images/Chico bostezando.jpg`. Existing screenshot captures were refreshed by the baseline script.
- No ReUI MCP tools are exposed in this session. Retain the existing local ReUI Scrollspy.
- `improve-ui` and `improve-react` were inspected but are advisor-only workflows, so implementation uses frontend-design and Impeccable instead.
- Completed: mobile control portal, shorter svh track and composition, avatar branding/favicon, full-color original portrait, typography/ambient motion, seven-project cinematic/list modes, twelve local technology logos, Contact and footer. All protected content comparisons pass.
- Review fixes: generation token/guarded callbacks prevent pending scene races; keyboard focus aligns a project; Escape restores menu focus only when open. PUSH fits at 1100×650.
- Latest user scope overrides the planned desktop diagnostic panel/renderer work: no panel or speculative renderer refactor was added. Existing loop, rail, shader, observers and desktop grid values remain intact. Resize progress refresh suffices for the svh stage; no extra ResizeObserver was introduced.
- Verification: original and expanded browser suites pass, four engine families pass cross-browser tests, all five browser targets pass the corrected logo transition test. Production build, lint and typecheck pass. Device limits and security findings appear in the final report.
- Performance ruling: retain the working desktop ribbon as requested; disclose 200–344ms observed scripted-event maxima and target-hardware profiling rather than changing its frame loop speculatively.
- Capture ruling: official capture cannot settle continuous ambient motion; retain native normal/reduced videos and filmstrips without claiming formal motion clearance.
- Template-credit removal remains blocked by unverified permission. Production security clearance remains blocked by one critical and three high inherited package findings.
