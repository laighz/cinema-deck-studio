---
name: cinema-deck
description: Create or revise presenter-driven cinematic talks as single offline WebGL HTML files, from topic to finished deck - clarifying questions, sourced research, storyline with a callback, bespoke 3D scenes, humanized captions and speaker notes. Use for cinematic decks, animated visual metaphors, shader-based 3D scenes, and presentations in the style of The Last Boring Slide.
---

# Cinema Deck

A scene is one visual world. A beat is one presenter advance within that world. Cuts, camera moves and sound cues can run inside a beat. The deliverable is one offline HTML file with speaker notes. Decks are in English unless the user asks for another language.

All commands below run from this skill's folder (`assets/fidelity/…`) or by absolute path. Keep the deck's own files (topic JSON, `scenes/`, `storyboard.md`, `script.md`, `review/`) together in one task folder.

## Workflow

Work through these steps in order. Each has a check that must pass before the next.

1. **Intake.** Read any file the user attached first. Ask at most three questions that change the deck (audience and setting, length, thesis or desired action, must-use material), each with a default. If the request answers them, or nobody is there to answer (a one-line brief, an unattended run), do not wait: write your assumptions down in one short list and go on. [Intake and research](references/research.md).
2. **Research.** If the user attached a research file, it is the fact base: set `research` in the topic, import its facts (`research.mjs facts`, or transcribe with verbatim quotes and `from`), and use no other numbers without asking ([research file](references/research.md#when-the-user-attaches-a-research-file)). Otherwise search the web, open every source, and write each number into the topic's `facts` ledger with `url`, `checked` date and the `quote` that states it. Never cite a source you did not open. Derived numbers and illustrations get their own entries. Check: `node assets/fidelity/sources.mjs topic.json` opens every page and finds each quote on it, and the ledger has a fact for the shock, each escalation step and the turn.
3. **Storyline.** Write the `story` block: thesis, audience, minutes, action, the arc roles hook → shock → why → escalation → turn → act, and the callback (a topic-specific detail planted early that returns in the last beats with a new meaning). [Storyline](references/storyline.md).
4. **Storyboard.** Follow [storyboard](references/storyboard.md) and write the `board` block of the topic: the chain of questions, one object per claim, what each beat changes, what every cut carries. Then decide **how each scene is rendered** and find **the peak**: the one shot nobody could film, for the claim people nod at but do not feel. Do this yourself, without waiting for the user to ask for a certain look; the choice follows from the claim. Tell the user the storyline and the peak in a few sentences and go on. `build.mjs --board` writes `storyboard.md`. Look at the deck as one row of pictures: flat and deep take turns, at most a third of the scenes is a thing on a table, most scenes are bright, one scene leaves the range from hand to house ([storyboard, step 7](references/storyboard.md#7-decide-how-it-is-rendered-and-find-the-shot-nobody-could-film)). Check: reading only the end frames tells the argument, and `board.mjs` reports no error.
5. **Scene design.** Build the peak first and give it about a third of the time. Every scene starts with `node assets/fidelity/new-scene.mjs <id> <task folder> <template>`; which template belongs to which `render.how` is in [recipes](references/recipes.md).
   - Things come from the 3D library: `models.mjs search "<thing>" --sheet sheet.png`, look at the sheet, `models.mjs get`, then `closeup.mjs models/<hero>.glb --out look.png` for everything that will be seen large. Never boxes and cylinders that stand for something.
   - Worlds computed per pixel are sorted by claim in [worlds](references/worlds.md). Two or three per deck. Keep the technique, model your topic's own thing: the build compares every scene with its template and warns about copies.
   - Order of work: camera and silhouette, then one light, then material, then air, then motion. Look at a still after each step. Block the caption in from the first render: it owns the top left, the hero stands right or low. [Author a new scene](references/custom-scenes.md) has the kit; formulas are in [shaders](references/shaders.md).
   - Flat scenes (a mechanism, a ratio, a rule, a word) have their own templates, engine and rules: [flat scenes](references/flat.md). The same guide has the dimension lines, notes and crop marks for 3D scenes.
   - For a flat scene, or when you have no idea, open two or three real examples first and log the rules you take from them ([design research](references/inspiration.md)).
   - Every scene is your own. The scenes of the reference talk are not available; to close, take the template `page` or `still`, for a look back `recap`.
6. **Captions, notes, sound.** Write captions by the rules in [writing](references/writing.md): name the fact on screen, one fact per beat, under about 12 words, notes for every beat. Give every scene a place or a song from the [sound book](references/sound.md) and fire a cue where something lands, tears or switches.
7. **Build.** `node assets/fidelity/build.mjs topic.json deck.html`. The build stops on placeholders, on numbers that match no ledger fact, on missing story fields, and prints caption warnings. Use `--draft` only while iterating. Resolve every warning or decide consciously why it stays.
8. **Humanize.** `node assets/fidelity/script.mjs export topic.json script.md`, run the `humanize` skill (`/humanize script.md`) on the file, then `node assets/fidelity/script.mjs import <the file humanize wrote> topic.json` (it may edit `script.md` in place or write `script.humanized.md`). The import refuses changed numbers, sources, figures and fact links and warns about dropped names. After it, `topic.json` is the only source: change texts there, or export again. Without a humanize skill, apply the "Sound like a person" rules in [writing](references/writing.md#sound-like-a-person) to the script by hand. Rebuild.
9. **Review.** `node assets/fidelity/review.mjs deck.html review/ --compare 'all=<skill>/references/targets'` and look at `review/contact.png`, `review/squint.png` (blurred grey thumbnails: each frame needs one hero shape you can point at), every `compare-*.png` and the look warnings. With many targets, each scene is compared with four that were made the same way. Then have the contact sheet graded with the rubric below by somebody who did not build it: another agent, or yourself by the stricter rules, both in [the critic](references/critic.md). Write the grades into `review/scores.md`; fix the lowest first, rebuild, review again. Two or three rounds are normal. Then `review.mjs deck.html review/ --strips` and look at `strips.png`: four moments of every beat, so that you see what moves and whether something passes in front of the caption. A `caption` warning means the text is not readable: move the bright object or change the shot, do not ignore it. `small-step` means that the back row sees the picture of the beat before (go somewhere else with the camera or to a new sheet), `standing deck` that this is so in most of the talk, `same` that a beat only changed its words, `headline-cross` and `headline-busy` that something runs through or stands behind a line of the headline, `label` and `label-small` that a word in the picture cannot be read. `hero`, `hero-small` and `hero-caption` come from `kit.hero`: declare the one object each scene is about, and keep it on screen, big enough and clear of the caption.
10. **Test.** `node assets/fidelity/test.mjs deck.html`: blank frames, console errors, network requests, navigation. Must be green. While you repair, build and review single scenes (`review.mjs deck.html review/ <scene>`), and run the full review and the test once at the end. `review.mjs` and `test.mjs` take three to ten minutes for a deck of seven scenes in software: start them in the background and write their output to a file. If Playwright is installed somewhere else, give its folder in `PLAYWRIGHT_MODULE`; behind a proxy run `sources.mjs` and `models.mjs` with `NODE_USE_ENV_PROXY=1`. Both tools render in software unless `CINEMA_TEST_WEBGL=gpu` is set; on a slow machine `CINEMA_TEST_PATIENCE=900` gives a page more seconds to start.
11. **Bench (optional).** On an Apple M4 at 1080p most scenes and worlds hold 60 fps, the heaviest worlds 30 ([speed](references/worlds.md#speed)). Ask the user to open `deck.html?bench` once on the machine that will present and to send the table (`build.mjs … --bench` makes a file that starts by itself and has a copy button), or run `node assets/fidelity/bench-run.mjs deck.html` there; fix any beat marked slow. The deck also lowers its resolution by itself when frames get slow.

Hand over the deck with: the storyboard, the facts ledger as a source list, the review sheet, and any warning you chose to keep with the reason. Publish or upload only when the user asks.

## Quality rubric

Score each scene 0–2 per line. A scene passes with 12 of 14 and no 0. For flat 2D posters read line 3 as a clear value hierarchy (a dark or saturated hero on a calm field) and line 5 as print quality (paper, ink, outlines, real type).

1. A world fills the frame: no void, no floor of boxes.
2. One hero object, readable at a glance, framed away from the caption. With the caption covered, a stranger would still guess the claim.
3. Light has a direction; real darks next to controlled highlights (the look warnings `flat`, `veil`, `no-darks` say where not).
4. A restrained palette; the accent arrives with the claim.
5. Materials look like something (paper, water, stone, glass, metal), not flat colour, and are sharp where the eye rests (the warning `soft` says that nothing in the frame is).
6. Every beat is another picture, not another caption: seen from the back row, its end frame is composed differently from the one before (`small-step` says where not).
7. The caption names a sourced fact or a concrete action, humanized, under ~12 words, readable over the image.

Deck level: at least a third of the scenes bright, a cut that does something in every third of the talk, a last frame that shows its hero large; build clean without `--draft`, no reference-trace warning, `test.mjs` green, callback planted and returned, notes for every beat; on another presenting machine, bench p95 ≤ 33 ms there.

## Rules

- Nothing of the reference talk's text or subject in a deck, and no credit or attribution to it. Treat a "reference text still in the file" warning as a failure.
- Every real number on screen has a ledger fact and a source line; invented quantities say "illustration".
- One offline file: no network requests, all assets embedded. 3D models come only through `models.mjs` (usable licences, credit recorded); never embed models, images or fonts from elsewhere without checking their licence.
- Use the [standalone starter](assets/starter/) and [authoring guide](references/authoring.md) only when the user explicitly wants an engine without the reference renderer; say first that its visuals are much simpler.

## Presenter controls

→, Space or click to advance, ← to go back, N for inline notes, P for a notes window, O for the overview, A for autoplay, M for mute, F for fullscreen, and . for blackout. Clicking or pressing a key starts browser audio. Scene URLs use `#scene`, `#scene-2`, and so on. `?prewarm` prepares every scene before the talk.
