# Portfolio V4 implementation plan

> Execute inline using superpowers:executing-plans; review the complete change before completion.

Goal: add visible, automatic phrase changes and an interactive original portrait without changing the working portfolio architecture.

Architecture: extend AnimatedHeading with a reusable, visibility-gated RotatingText slot. A shared MotionPreferences provider coordinates pause, reduced motion, and document visibility. A separate InteractivePortrait keeps pointer MotionValues outside React rendering. Retain all V3 scroll and project behavior.

Spec: the user's Portfolio V4 brief in this session, including all four exact phrase collections, original photograph and biography preservation, native scrolling, no deployments.

## Execution ledger

- [x] Record protected source hashes and a failing browser assertion for automatic heading content.
- [x] Create motion preferences/control and fixed-size rotating slots; integrate four existing headings.
- [x] Compose the original photograph in atmospheric background, outline marquee, foreground photographic panel and technical frame; add bounded pointer springs and mobile scroll movement.
- [x] Verify real timed cycles, visibility/document lifecycle, pause/resume, reduced motion and no-JS defaults.
- [x] Test every phrase at nine responsive widths, inspect portrait screenshots, run existing functional/browser regressions.
- [x] Run lint, TypeScript, production build and live production audit; document measurements and actual limitations.

Review focus: stable slot sizing at 360px; no exit frame showing an empty heading; no timer multiplication after reentry; no pointer motion on touch/reduced motion; focus/menu/ribbon unaffected.

Ruling: preserve the current uncommitted V1–V3 work in the requested checkout; do not create a clean worktree that loses that implementation.
Ruling: AboutFadel.png and about.jpeg are screenshots, and profile.jpeg is another person's template portrait. Use Fadel.jpeg and its existing optimized derivative only. Without an accurate subject extraction, use the expressly permitted layered editorial photographic composition instead of an inaccurate mask.

Ruling: replace presence mount/unmount text swaps with two persistent layers sharing a Framer Motion clock after frame sampling exposed an empty state. Derive both opacity values in the same pre-render phase; preserve cleanup and native scrolling. Final two-cycle tests observed no empty opacity frames or heading size changes.
