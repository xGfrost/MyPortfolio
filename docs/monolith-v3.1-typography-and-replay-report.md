# Monolith V3.1: surface typography and replay

## Changes

- Projected a fixed 1000 × 1600 CSS text plane from the Three.js monolith's **front face** on every GSAP update. The plane shares the stone's camera position, rotation, scale, and perspective. Front-face orientation hides it after the stone turns away. The existing masked reveal and color hierarchy remain.
- Kept the text block at 80% of the face width, with 10% horizontal padding. Font sizes now belong to the face plane rather than the viewport. The welcome and identity strings fit without horizontal overflow in the tested desktop and mobile views.
- Removed the `mfa-monolith-v2-seen` session gate. A full document load now starts the intro again; a client-side remount within the same document does not. Reduced-motion users still reach the hero immediately. Ordinary anchor navigation does not restart the intro.
- Preserved the GSAP timing, scene lighting, ocean, monolith geometry/material, live hero projection, Skip Intro, and WebGL fallback. No dependency was added.

## Visual review

The approved V3 reference remains the visual source of truth. The [side-by-side comparison](screenshots/monolith-v3.1/final-comparison.png) shows the [target](screenshots/monolith-v3.1/approved-reference.png) and [desktop welcome frame](screenshots/monolith-v3.1/final-welcome.png) at the same viewport ratio. The new text is contained by the front face and occupies approximately four-fifths of its width. The approved scene's camera, water, and lighting were left as they were. Minor pre-existing differences in horizon glow, water texture, and stone screen size remain visible in the comparison; this targeted correction did not retune them.

The [desktop identity](screenshots/monolith-v3.1/final-identity.png), [mobile welcome](screenshots/monolith-v3.1/mobile-welcome.png), [mobile identity](screenshots/monolith-v3.1/mobile-identity.png), and [rotation frame](screenshots/monolith-v3.1/mobile-transform.png) were reviewed. The [desktop recording](screenshots/monolith-v3.1/desktop-sequence.webm) and [mobile recording](screenshots/monolith-v3.1/mobile-sequence.webm) cover the full opening and handoff. Extracted [desktop handoff](screenshots/monolith-v3.1/desktop-handoff-2.png) and [mobile handoff](screenshots/monolith-v3.1/mobile-handoff-2.png) frames show the existing live hero projection. The videos are Chromium/SwiftShader captures, not measurements on a physical GPU.

## Verification

| Check | Result |
| --- | --- |
| `npm run lint` | Passed, no warnings |
| `npx tsc --noEmit` | Passed after production build generated Next types |
| `npm run build` | Passed |
| `tests/monolith_v31_check.py` against production server | Passed: welcome/identity fit, projected `matrix3d` changes with camera/rotation, front text hidden after turn, full completion, three consecutive reloads, cache-disabled reload, Skip Intro, new tab, anchor navigation, reduced motion, no page errors |
| `tests/monolith_v2_check.py` against production server | Passed after updating its obsolete reload expectation: live hero, seven projects, twelve technology links, WebGL fallback, context loss, mobile navigation, Skip Intro |
| `git diff --check` | Passed (Git reports only a line-ending conversion notice) |

The first browser run on port 3290 did not attach the opening and timed out without a page error. A fresh production server on port 3291 passed the same focused test; the final rebuilt application passed again on port 3293. This matches the previously observed stale Next build/server port behavior, so each final run used a fresh port. Pillow was not required: Playwright produced screenshots and extracted review frames directly from WebM.

## Limits

- Browser `page.reload()` and cache-isolated full navigation exercise the same new-document initialization path as F5, Ctrl+R, and hard refresh. The three keyboard shortcuts were not individually injected into a physical browser.
- No physical GPU frame-rate or long-running heap profile was collected. The opening canvas unmounts after handoff, and the existing scene disposal path remains in use.
- No Replay Intro control exists in the current source tree; no new control was added. Full loads and Skip Intro were verified.
- No deployment or hosted transitions-agent fix was run.
