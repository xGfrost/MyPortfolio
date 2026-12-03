# The Monolith V2 — cinematic report

## Result

The portfolio now opens with an original, procedural Three.js scene: a thick obsidian slab rises from a dark moving ocean, turns to reveal its back face, and carries the **actual hero DOM** into the viewport. The sequence uses one GSAP clock, lasts about 12 seconds on desktop, and ends by restoring the existing navigation and Vante ribbon hero. It plays once per browser session. Mobile or low core count devices use a 6.5 second version. No audio plays and no deployment was made.

The opening contains only the environment, the two requested typography states, and an accessible Skip Intro button. The prior decorative corner and hero HUD elements are hidden. The seven projects, twelve linked technologies, biography, portrait, avatar, contact section, mobile menu, ReUI styling, Framer Motion, and remaining responsive layout were left intact.

## Scene and transition

- `monolith-scene.ts` renders displaced wave geometry with multiple spatial frequencies, analytic normals, Fresnel response, specular light, distance attenuation, fog, a mirrored render-target reflection, and contact darkening around the slab. The slab uses a physical material, procedural surface imperfections, an environment map, and moving cool key and rim lights. ACES tone mapping and low-opacity grain control the final contrast.
- `cinematic-hero.tsx` drives the awakening, masked welcome, masked identity, lift, yaw, landscape pivot, light sweep, and arrival from one normalized GSAP timeline. It projects the moving back-face corners through the Three.js camera and maps the live hero element to that quadrilateral with a CSS `matrix3d` homography. The hero then expands from those same corners to the viewport. Its content stays live throughout the handoff; there is no screenshot swap.
- The cinematic WebGL scene is disposed before the existing ribbon WebGL scene mounts. Rendering resolution adapts to measured frame time and is capped at 1.8 DPR. The reflection target is resized separately. Geometry, materials, textures, render targets, listeners, and the animation frame are released on completion and on context loss.
- A CSS poster preserves the opening identity when WebGL cannot initialize or is lost. Skip Intro resolves the current timeline to the hero in about 0.5 seconds. Reduced-motion users reach the hero immediately.

## Visual review and refinement

Two review passes used the **recorded production sequence**, including quarter-second frames around the handoff, rather than still captures alone. The first pass adjusted the back-face projection and removed peripheral HUD elements that competed with the slab. The second pass refined reflection attenuation, scene exposure, and overlap between the projected live hero and the dissolving ocean. The reviewed desktop capture is 12.44 seconds. Mobile welcome and arrival, context-loss recovery, and the fallback poster were also inspected.

Recordings: [desktop sequence](screenshots/monolith-v2/desktop-sequence.webm) · [mobile sequence](screenshots/monolith-v2/mobile-sequence.webm). Representative inspection frames are in [the capture folder](screenshots/monolith-v2/).

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed, Next.js production build |
| `python tests/content_check.py` | Passed; original portfolio content inventory |
| `python tests/monolith_v2_check.py` against `npm run start -- -p 3239` | Passed; full sequence, session replay, skip, reduced motion, mobile menu, seven projects, twelve technologies, WebGL failure, and context loss |
| `python tests/monolith_video_frames.py` | Extracted and reviewed ten frames from the full-speed desktop recording |
| `git diff --check` | Passed |

The browser tests used headless Chromium with SwiftShader software WebGL. The context-loss extension was available and its fallback path passed. These recordings establish continuity and functional behavior, but they do not measure frame rate or color on a physical GPU. Water, haze, reflections, and lighting are physically inspired approximations; photorealism is an artistic target, not a measured guarantee. Bloom is controlled through lighting and material response rather than a separate postprocessing pass.

## Motion scan

The read-only `transitions-agent` **v0.11.2** scan scored **72/100**. It recognized eight items as hand-rolled or recipe-available Matrix dot loaders, largely from the existing technology matrix selectors. Its findings were: one layout animation (`src/app/globals.css:116`), two hover transitions (`src/app/refinements.css:20,30`), six recipe-available matches in `technology-matrix.tsx`, fourteen hardcoded durations, and one inconsistent duration. Several long durations are intentional cinematic or ambient loops. No hosted motion fix was run because the repository instructions require the user's choice first.

The two available hosted actions are:

1. **Polish fix** — move values to the transitions.dev motion scale, cover hover changes, and add reduced-motion guards: `npx transitions-agent@latest fix --yes`.
2. **Revamp fix** — polish plus transitions.dev component recipes, including state hooks and enter/exit behavior; requires Business: `npx transitions-agent@latest fix --mode revamp --yes`.

## References

Visual research included [Art of the Title's *2001: A Space Odyssey* study](https://www.artofthetitle.com/title/2001-a-space-odyssey/) and [MotionSites](https://www.motionsites.ai/). Technical reference points included the [Three.js ocean example](https://threejs.org/examples/webgl_shaders_ocean.html), [WebGLRenderer documentation](https://threejs.org/docs/pages/WebGLRenderer.html), [Three.js color management](https://threejs.org/manual/en/color-management.html), and [Shadertoy](https://www.shadertoy.com/). The scene shaders and visual assets were authored for this portfolio; no film footage or soundtrack was reused.
