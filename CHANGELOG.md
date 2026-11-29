# Changelog

## v5 (handoff)
- Open-world kit blocks: sky, clouds, ocean, terrain with fields, scatter, light shafts, card portals; palettes sunset and gold.
- Templates exhibit, summit, valley; the box-grid template was removed.
- Caption lint, placeholder stop, writing guide, review contact sheets, all-new example with sourced numbers.
- Every example rewritten with concrete captions.

## M0 Repo
- Git repository, `package-lock.json`, scripts `build:examples`, `test`, `check` (rebuild and test every example) and `review`; `postinstall` fetches Playwright's Chromium.

## M1 Reference study
- `reference/timeline.json`: clustered cuts, 13 scenes with start, end, entry transition and beats (recording times plus nominal timing from source.html).
- `reference/targets/`: 47 look-target frames, 2–4 per scene, cropped to the deck area. `docs/look-targets.md`: one paragraph per scene on value structure, palette, light, materials, camera and type, plus their metrics.
- `metrics.mjs`: per-frame value range, dark anchor, highlights, haze, saturation; look rules calibrated on the targets (45 of 47 pass).
- `review.mjs --compare scene=glob`: side-by-side sheets against look targets; `metrics.json` and look warnings for every reviewed frame.
