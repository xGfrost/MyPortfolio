# Monolith V3 visual fidelity report

## Reference contract, established before source edits

The approved image is `references/monolith-target.png` (690 × 442). `references/monolith-current.png` (1080 × 682) shows the V2 state. Measurements below are approximate visible bounds, normalized to each image so that the different aspect ratios remain comparable. The approved image governs composition and appearance where an earlier written percentage differs.

| Property | Current image | Approved target | Correction |
| --- | --- | --- | --- |
| Horizon | Near 23% of image height | Near 70% | Lower the horizon markedly and give the sky the majority of the frame. |
| Monolith bounds | About 24% wide and 60% tall | About 26% wide and 67% tall | Make the front face taller in frame while keeping its narrow silhouette. |
| Visible side | Roughly 20–25 px at source resolution | Roughly 3–5 px | Thin the geometry and turn it closer to frontal. |
| Face | Broad charcoal/teal diffuse illumination | Nearly black, reflective center with restrained diagonal blue highlights | Reduce ambient and diffuse fill; shape highlights through the environment and key light. |
| Sky | Even blue-gray brightness with high, hazy horizon | Near-black top grading to deep navy, with a low cool glow behind the slab | Rebuild the sky gradient and localize the backlight. |
| Ocean | Bright, large wave bands covering most of frame | Calm, near-black plane in lower quarter with small horizontal glints | Reduce displacement and surface energy; retain a narrow readable reflection. |
| Typography | Welcome line small, second line heavier and larger, both white | Two compact lines of similar visual size; warm white first line, pale blue second | Reduce weight contrast, tune tracking, and add the short understated rule. |
| Grain | Noticeable across dark regions | Barely perceptible | Lower overlay opacity. |

The target has no corner labels or decorative HUD. Its slab remains physically present and centered. The V2 projected handoff to the live hero must continue to use the slab's actual back-face corners after geometry changes.

The first pass used a 1100 × 653 capture, which matched the early visual estimate but not the target's actual 690:442 aspect ratio. Its capture remains in the evidence folder; subsequent passes use a 1100 × 705 browser viewport and a 690 × 442 comparison frame.

## Impeccable doctor

`impeccable doctor --json --target C:\PORTO\MyPortfolio` found one `route` item: the design hook is not installed (`.codex/hooks.json`). The suggested repair is `impeccable update`, or `impeccable hooks off` to keep it disabled. This finding does not affect the cinematic render, so no configuration change was made.

## Refinement passes

| Pass | Before | After | Why |
| --- | --- | --- | --- |
| 1 — geometry and camera | V2 slab had a broad side and the horizon sat near 23% of the frame. | [Pass 1 comparison](screenshots/monolith-v3/pass1-comparison.png) brought the thin slab close to frontal and lowered the horizon. | Silhouette and composition must align before material tuning. This draft used a different viewport aspect ratio; the later passes correct it. |
| 2 — material, light, sky, water | The face was charcoal and the ocean contained large bright wave bands. | [Pass 2 comparison](screenshots/monolith-v3/pass2-comparison.png) established deep black, a low navy horizon and calmer water. [Pass 2b](screenshots/monolith-v3/pass2b-comparison.png) corrected the slab's height and vertical position. | The first dark material pass was too featureless, so a later surface pass restored controlled highlights. |
| 3 — type and surface | V2 welcome type was too small and uniformly white; the slab had no clear rim. | [Pass 3 comparison](screenshots/monolith-v3/pass3-comparison.png) matched the compact white/blue hierarchy, added the short line, restrained grain, and introduced a narrow 3D edge highlight. | The target's hierarchy relies on type nearly filling the front face. |
| Final grading and reflection | A crisp mirrored border left a visual gap under the slab. | [Final comparison](screenshots/monolith-v3/final-comparison.png) aligns the slab with the water and attenuates the border in the mirror pass. | The reflection now begins at the slab's base and remains subordinate to it. |

The slab measures `2.75 × 4.4 × 0.105` world units, with a near-frontal opening yaw. The actual back-face dimensions also drive the existing `getFaceCorners()` projection and live DOM homography. The material combines a dark physical response with a subtle procedural front-face sheen. A one-pixel front perimeter supplies the reference's thin blue-white rim, and it moves with the 3D object. The sky shader concentrates a desaturated cool source near the right horizon. The water uses smaller displacement, fine normal ripples, a dark trail, and the existing planar mirror texture. Its geometry now has 25,921 vertices, down from 66,049.

## Captures

- [Before screenshot](screenshots/monolith-v3/before-reference.png) and [approved reference](screenshots/monolith-v3/approved-reference.png)
- [Final welcome frame](screenshots/monolith-v3/final-welcome.png), [identity frame](screenshots/monolith-v3/final-identity.png), and [after screenshot](screenshots/monolith-v3/final-arrival.png)
- [Side-by-side comparison](screenshots/monolith-v3/final-comparison.png)
- [Desktop full-speed recording](screenshots/monolith-v3/desktop-sequence.webm) and [mobile full-speed recording](screenshots/monolith-v3/mobile-sequence.webm)
- [WebGL fallback capture](screenshots/monolith-v3/webgl-fallback.png)

The desktop WebM includes the roughly 12-second introduction plus a few seconds after arrival. I reviewed extracted frames around 9.9, 10.15, and 10.4 seconds to check the live hero on the transforming face. The mobile recording includes the 6.5-second lightweight timeline. Frame images in the capture folder are inspection aids; the videos show motion continuity.

## Verification and remaining differences

| Check | Result |
| --- | --- |
| `npm run build` | Passed on Next.js 14.2.5. |
| `npm run lint` | Passed without warnings or errors. |
| `npx tsc --noEmit` | Passed. |
| `python tests/content_check.py` | Passed; original project data, biography, and social destinations preserved. |
| Production `tests/monolith_v2_check.py` on port 3278 | Passed; desktop completion, replay, skip, reduced motion, mobile menu, seven projects, twelve technologies, WebGL failure, and context loss. |
| Production `tests/monolith_v3_capture.py final` on port 3276 | Captured desktop and mobile WebM and comparable reference frames. |
| Production `tests/monolith_v3_fallback_check.py` on port 3282 | Passed; the revised poster displayed the complete welcome state and Skip Intro restored the live hero. |
| `tests/monolith_video_frames.py` | Extracted ten desktop inspection frames and mobile frames from the recordings. |
| Impeccable `detect --json` on changed UI files | `[]`, no detector findings. |
| `git diff --check` | Passed. |

The first pass-2 capture failed while Chromium requested a `/_next/static/chunks/webpack-…js` URL that returned HTTP 400 and left the hero in its pre-hydration `checking` state. A subsequent production run on a fresh port loaded the current asset manifest and captured normally. The capture script now waits for `domcontentloaded` so `networkidle` cannot consume the short intro before capture. Pillow is not installed and was unnecessary; Windows' image API confirmed the reference dimensions.

The final frame is substantially closer to the approved image in horizon, slab proportions, thin profile, darkness, color hierarchy, and typography. Visible differences remain: the target's face has more finely textured diagonal reflections, its horizon haze is softer, and its water reflection breaks into more irregular horizontal glints. The implementation uses lightweight shader and planar-reflection approximations rather than offline film rendering. The recorded Chromium renderer is SwiftShader; a separate default headless probe also reported SwiftShader, so no physical-GPU frame-rate claim is made. Hardware-accelerated performance remains unmeasured.

The browser regression run refreshed two V2 recording files in `docs/screenshots/monolith-v2` with V3 behavior because the older test originally had a fixed output path. The test now accepts `MONOLITH_OUTPUT_DIR` to keep later captures separate. The V3 captures above are the authoritative recordings for this task. No site deployment or hosted transitions-agent fix was run.

## Motion review

The recorded turn retains a continuous lift, yaw, landscape pivot, and camera approach. The live hero remains on the projected face through the 9.9–10.4-second handoff frames, then receives interaction after the opening disposes of its renderer. Skip remains interruptible and reduced-motion users bypass the shot. The V3 motion changes preserve the single GSAP clock; the review found no new feel-breaking transition in the captured desktop or mobile paths. The full-speed videos remain the primary evidence, since still frames cannot establish motion quality.
