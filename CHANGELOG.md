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

## M2 Storyline, facts, questions, humanize
- Facts ledger (`facts` in the topic JSON, `facts.mjs`): beats link facts with `fact`/`facts`; every number in captions, figures, units, labels and bookend text must match a linked fact (rounded or hedged), derived facts need `derivedFrom` and `formula`, sourced facts need `url` and `checked`, illustrations must say so on screen. Empty source lines are filled from the ledger; option values `@fact-id` are replaced by ledger values. Errors stop the build unless `--draft`.
- Story block (`story.mjs`): thesis, audience, minutes, action, arc roles and callback; checks callback order and placement and the talk length estimate.
- `script.mjs export/import/check`: all titles, captions and notes in one Markdown file for `/humanize`; import refuses changed numbers, sources, figures and fact links and warns about dropped names.
- References: `storyline.md` (arc, story block, storyboard table), `research.md` (intake questions, research rules, ledger fields), "Sound like a person" in `writing.md`. SKILL.md rewritten as an 11-step workflow with the rubric.
- All examples carry a ledger and a story. Numbers re-checked against the opened sources: the hybrid example's visible range is now 380–700 nm (NASA), the qualitative example cites Rowe 1987.
- `scripts/test-tools.mjs` unit checks, part of `npm test`.
