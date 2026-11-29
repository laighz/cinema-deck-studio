# Handoff: cinema-deck-studio

## Goal

An agent that has only this skill must be able to take a topic and, on its own:

1. ask the user a few clarifying questions that change the result,
2. research the facts and data, each with a checked source,
3. write a storyline with a clear thesis, escalation and a closing callback,
4. design **new, bespoke scenes** for that storyline (not template fill-ins),
5. write captions and speaker notes, humanized with the `humanize` skill,
6. build one offline HTML deck whose scenes match the reference deck in visual and motion quality.

The reference is the deck in `skill/cinema-deck/assets/fidelity/source.html`; `reference/` holds frames of its screen recording. "Matches the reference" means: shown side by side with reference frames, a viewer cannot pick the new scenes out as cheaper (see the rubric below).

## Current state (v5)

What works:

- **Reference renderer.** `build.mjs` patches the reference HTML: binds new captions, notes, labels and page numbers to the 13 reference scenes, inserts custom scenes, scrubs every reference text (also in unused scenes), localizes month names/date/Edit menu, adds a caption shadow, a `?bench` mode and CSP. Output: one offline HTML.
- **Custom scenes.** A topic JSON can insert any number of new scenes (`module: "./scenes/x.js"`, a `(ctx, spec) => scene` factory). They get the reference's post-processing, text renderer, transitions (portal-in/out, fold, …) and sound.
- **Scene kit** (`kit.mjs`, available as `ctx.kit`): palettes (`night`, `dusk`, `dawn`, `studio`, `sunset`, `gold`), shared light model (`shade`, `fogged`, `skyBase`), `stage`, `material`, `shader`, `room`, `sky`, `clouds` (ceiling from below, cloud sea from above), `ocean` (sharp-crest waves, sky reflection, glitter path), `terrain` (valley with patchwork fields that can change colour and light up, lake, snowy peaks), `scatter` (forests), `rays` (light shafts), `field` (instancing), `dust`, `line`, `screen` and `card` (portal surfaces), `shots` (camera per beat), `captions` (incl. big-number `figure`/`unit` beats; labels avoid the caption box), `label`, `cues`, `tick`, `finish`.
- **Templates** via `new-scene.mjs <id> <folder> [exhibit|summit|valley]`: `exhibit` (object in a dark room), `summit` (columns from a sunset sea through the clouds), `valley` (fields in a mountain valley at golden hour).
- **Text quality.** `references/writing.md` (concrete captions, before/after), `lint.mjs` (vague phrases EN/DE, "not X but Y", ellipsis, long captions, numbers without source, missing notes, scenes without any fact); the build refuses to finish while a `<placeholder>` is left.
- **Review.** `review.mjs` saves the end frame of every beat, every cut midpoint and a contact sheet; `test.mjs` checks blank frames, console errors, network, navigation; `?bench` measures frame times on the presenting machine.
- **Examples.** `example-new.json` (only new scenes: food emissions and farmland, real numbers from Poore & Nemecek 2018 / Our World in Data), `example.json` (all 13 reference scenes bound to a fictional garden case, numbers marked as illustration), `example-hybrid.json`, `example-qualitative.json`. All build and pass `test.mjs`.

## Known gaps

1. **Visual quality is below the reference.** Compare `out/review-new/contact.png` with `reference/frames/`:
   - haze too strong and too beige (summit beat 2, valley mountains); value range too flat; no true blacks next to highlights,
   - clouds are a single textured plane: no volume, no lit edges, no shadows on the sea,
   - no shadow maps, no ambient occlusion, no depth of field, no underwater view, no caustics, no planar reflections; materials are one Lambert-like model (no paper translucency, glass, metal, wet surfaces),
   - fields read as stylized polygons, trees as cones, columns as plain boxes,
   - camera moves are linear blends between three keys; the reference uses spline paths with ease and holds, log-scale zooms and rides.
2. **Storyline and research are only described, not enforced.** There is no facts ledger in the topic JSON, no check that a caption number comes from a researched source, no intake step with questions, no storyline document the agent must fill.
3. **Humanize is not wired in.** The skill does not yet tell the agent to run `humanize`, and there is no export/import of all deck text to make that pass easy.
4. **Templates are few and fixed.** An agent tends to fill a template instead of designing a scene. The skill needs scene *recipes* (how to build a world for a given claim) more than more templates.
5. **Self-review depends on vision.** `review.mjs` only helps if the agent looks at the images. Add numeric checks too (luminance histogram, contrast, haze ratio, caption-box collisions, blank or clipped labels).
6. **Performance is unknown on real hardware.** The new kit shaders (ocean, clouds, terrain, rays) are heavy. Target: p95 frame time ≤ 33 ms at 1080p on a MacBook Air (Apple Silicon).
7. **Reference scenes with fixed imagery** (`office`, `tower`, `boat`, …) still carry their own pictures; reuse them only when their picture says exactly the claim.

## Plan

Work in milestones. Finish each with a commit, a short note in `CHANGELOG.md` and the acceptance checks.

### M0 Repo
- `git init`, `.gitignore` (out/, node_modules/, reference/recording.mp4), `package.json` scripts (`build:examples`, `test`, `review`), a script that rebuilds and tests every example.
- Acceptance: `npm run build:examples && npm test` green from a clean clone.

### M1 Reference study
- Cluster `reference/cuts.txt` into scene and beat boundaries; write `reference/timeline.json` (scene id, start, end, beats with times, transition type).
- Pick 3–4 frames per reference scene as look targets (`reference/targets/<scene>-<n>.jpg`) and write one paragraph per scene on what makes it look the way it does (value structure, palette, light, materials, camera, motion speed, type placement). Use `docs/reference-anatomy.md` and the shader code in `source.html`.
- Add `review.mjs --compare <scene>=<target-glob>` that places new frames next to target frames in one sheet.

### M2 Storyline, facts, questions, humanize
- `references/storyline.md`: how to build the argument arc, in generic terms learned from the reference (hook that breaks the expected format → one concrete scale shock → why intuition fails → escalation through 3–5 physical metaphors → the turn → what to do → callback to a detail planted early). Include a storyboard table template.
- Intake: the skill asks at most three questions when the answer changes the deck (audience and setting, duration, thesis or desired action, must-use material). Otherwise it states its assumptions and proceeds.
- Facts ledger in the topic JSON: `facts: [{ id, claim, value, unit, source, year, url }]`; beats reference facts with `fact: "id"`. Lint: every number in a caption, figure or label must match a ledger fact or be marked as an illustration; every fact needs `source` and `url`.
- `script.mjs export topic.json script.md` / `script.mjs import script.md topic.json`: all captions and notes in one file for the humanize pass and for human editing; the import keeps facts, numbers and sources unchanged and fails if they changed.
- SKILL.md workflow: intake → research (web search, open the sources, fill the ledger) → storyline → storyboard → scene design → build → humanize (export, `/humanize`, import) → lint → review → test → bench.

### M3 Visual parity
For each world family, raise the kit to reference quality, one at a time, always with side-by-side review:
- **Sky and clouds:** layered or raymarched cloud volume with lit edges and self-shadow, cloud shadows on ground and sea, sun disc with proper bloom, horizon haze in the right hue (blue-violet at distance, warm near the sun).
- **Water:** planar or screen-space reflection of objects, foam, underwater split view with caustics (see boat).
- **Land:** raymarched or high-detail terrain with erosion-like ridges, real tree and grass instancing with wind, fields with crop rows at close range.
- **Interiors and objects:** shadow maps with soft PCF, SSAO, depth of field with focus pulls, paper / glass / metal / plaster materials.
- **Camera:** spline paths with eased velocity, holds, log-distance rides, focus and fov keyed per beat.
- **Grade:** per-palette tone curve and contrast so blacks are black and highlights bloom only where they should.
Then turn the templates into recipes: each recipe states the claim type it serves, the world, the physical change per beat, the camera path and the sound cues, plus a worked example.

### M4 End-to-end evaluation
- Three test briefs: (a) a persuasive talk on veganism for first-semester students, 5–7 minutes; (b) a technical explainer (e.g. how a heat pump works); (c) a qualitative topic (e.g. how habits form).
- For each, run the skill in a fresh session with no other context. Save the transcript, the questions asked, the facts ledger, the deck, the review sheet and the bench result.
- Score with the rubric; change SKILL.md and the references, not the test output, until every brief passes.

### M5 Package
- `npm run package` → `dist/cinema-deck.zip` with only the skill folder, ready to install.

## Quality rubric (per scene, 0–2 each, pass ≥ 12 of 14 and no 0)

1. A world fills the frame (no void, no floor-of-boxes).
2. One hero object, readable at a glance, framed away from the caption.
3. Light has a direction; value structure has real darks and controlled highlights.
4. Palette is restrained; the accent arrives with the claim.
5. Materials look like something (paper, water, stone, glass), not flat colour.
6. Camera motion reveals something per beat, eased, with a composed end frame.
7. Caption names a sourced fact or a concrete action, humanized, under ~12 words, readable over the image.

Deck level: lint clean, trace check clean, `test.mjs` green, callback planted and returned, notes for every beat, bench p95 ≤ 33 ms on the target laptop.

## Open questions for the user

- Which machine presents the talk (for the bench target)?
- Should reference scenes stay available for reuse, or should new decks be fully new scenes only?
- Is the starter engine (`assets/starter/`) still needed?
