# Reference renderer

Use the renderer derived from the local reference HTML for a deck with the reference's visual character. The asset contains the original Three.js and GLSL pipeline, timed scene machinery, physical transitions, and sound design. The authoring step binds the subject, captions, labels, sources and notes. Node.js builds a single file for offline playback in the browser.

## Author a topic

Start from [the example deck](example-deck.md): its [topic](../examples/bridges/topic.json) has facts, story, storyboard and seven own scenes, each with its [script](script.md). [The smallest topic that passes every check](../assets/fidelity/example-traced.json) has two scenes that are the templates themselves; `"gallery": true` says so and spares it the scripts. [The worlds gallery](../assets/fidelity/example-worlds.json) has every technique for traced scenes, without facts, and builds only with `--draft`. Set `title`, `locale`, and the ordered list `sequence`. Give each scene a `title`, a `module` and its `beats`. Each beat accepts a plain-text `caption`, `notes`, optional `source` and `fact`/`facts` links into the topic's [facts ledger](research.md); the topic also needs a [`story` block](storyline.md); new scenes also take `figure` and `unit` for a big-number beat. A scene may set one of the named `transition` values. The generated speaker notes and overview follow the chosen sequence. The recap has at least one preceding scene. [Author a new scene](custom-scenes.md) covers the scene kit and the factory contract.

The transition types are `fade`, `carry`, `portal-in`, `portal-out`, `daybreak`, `line`, `slam`, `tear`, `flaps` and `wash`. Set the transition on the scene being entered. A scene defaults to `fade`. A portal needs a surface, `carry` a thing that is in both scenes ([which cut](choreography.md#which-cut-for-which-hand-over)). Give the long transitions space to finish before the next advance.

## Own scenes only

The scenes of the reference talk are still inside the renderer, but they stay out of your deck: the build stops when `sequence` names one of `office`, `tower`, `boat`, `loop`, `swarm`, `dominoes`, `calendar`, `lamp`, `selectall`, `aim`, `futures`, `pile` or `questions`. Every scene is your own [module](custom-scenes.md), started from a [template](recipes.md). Two templates take over what people reached for the originals for: `recap` flies past the pictures of your own talk, `page` closes with a question on a sheet of paper.

## Deck-wide options

- `pages`: `"count"` (default) numbers the beats in order. Any beat can set its own `page` text.
- `locale` sets the document language and the number formats.
- Captions shrink to fit their slot. The build prints a warning when a line would end up too small to read (under about 40 px for captions, 22 px for small print on the 1920 × 1080 stage). Shorten the line or break it with `\n`, then build again. German and other long-word languages need this check most. Type has no shadow of its own: a dark rim round the letters looks like a default text effect, two strangers named it as the cheap thing in a frame. The kit darkens the picture behind the words instead, only as far as needed. `captionShadow` (0 to 1, default 0) brings the rim back for a scene that draws its own type.
- The build empties the texts of every reference scene in the renderer and renames the reference talk's chart data. No caption, note, label or source line of the reference talk stays in the file. If the build ever prints `reference text still in the file`, a new reference string slipped through: blank it in `localize.mjs` before you ship.

## Local verification

Run `node /path/to/assets/fidelity/build.mjs topic.json deck.html`. Chromium can seek the local browser to a moment such as `deck.html#kitchen-3`. The browser starts at the selected scene and prepares upcoming scenes as you go. Open `deck.html?prewarm` at the beginning to request a full warm-up before presenting. Play in a current WebGL 2 browser and use a click or key to start sound.

When the talk runs on an older or unknown machine, open `deck.html?bench` there before the talk (`?bench=fast` caps each beat at 3 s). It plays every beat and cut in real time on that GPU, mutes the sound, and lists median, 95th-percentile and worst frame time per beat plus the resolution step the deck fell back to. Rows marked `slow` (below 30 fps) need a lighter scene or `?prewarm`. Headless tests use software rendering and say nothing about real frame rates.

Use [review.mjs](../assets/fidelity/review.mjs) to save the end frame of every beat, every cut midpoint and a contact sheet for visual review. Use [test.mjs](../assets/fidelity/test.mjs) for deterministic offline Chromium checks. It fails on console errors, blank frames and network requests. It turns the Chromium sandbox off automatically when it runs as root (containers, CI); `CHROMIUM_SANDBOX=1` or `=0` forces a choice. Set `PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` if the local Playwright module and Chromium executable are outside their defaults. Set `SHOTS_DIR` for samples. To compare the same loop frames across builds, set `COMPARE_ORIGINAL` to the original HTML, optionally set `COMPARE_EARLIER` to the earlier build, and use `COMPARE_ONLY=yes`. The test runner can use software WebGL at small sizes via `CINEMA_TEST_WEBGL=software`.
