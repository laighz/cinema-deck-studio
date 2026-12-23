# Reference renderer

Use the renderer derived from the local reference HTML for a deck with the reference's visual character. The asset contains the original Three.js and GLSL pipeline, timed scene machinery, physical transitions, and sound design. The authoring step binds the subject, captions, labels, sources and notes. Node.js builds a single file for offline playback in the browser.

## Author a topic

Start from [the worked example](../assets/fidelity/example-traced.json): an own scene with facts, story and storyboard, then a close. [The worlds gallery](../assets/fidelity/example-worlds.json) has every technique for traced scenes, without facts, and builds only with `--draft`. [The full example](../assets/fidelity/example.json) and [the short chart-free example](../assets/fidelity/example-qualitative.json) show how original scenes are bound when one fits. Set `title`, `locale`, and the ordered list `sequence`. Give each scene a `title` and its `beats`; an original scene needs its prescribed number of beats. Each beat accepts a plain-text `caption`, `notes`, optional `source` and `fact`/`facts` links into the topic's [facts ledger](research.md); the topic also needs a [`story` block](storyline.md); new scenes also take `figure` and `unit` for a big-number beat. A scene may set one of the named `transition` values. The generated speaker notes and overview follow the chosen sequence. The recap has at least one preceding scene. [Author a new scene](custom-scenes.md) covers the scene kit and the factory contract.

Use the recording's timing as a cue for making the caption fit the motion. Put brief headings in narrow parts of the picture, such as the two labels in the split world. A beat's internal lengths follow the choreography of that scene.

The reference's ten visual transition types are `fade`, `portal-in`, `portal-out`, `fold`, `wash`, `flaps`, `slam`, `daybreak`, `line`, and `tear`. Set the transition on the scene being entered. A reference scene defaults to its original entry transition, and a new scene defaults to `fade`. Use a compatible neighboring scene when a portal draws into a specific physical surface. Give the physical transitions space to finish before the next advance.

## Pick scenes by what the picture says

The original scenes keep their imagery. Only the words, labels and some numbers change. So reuse one only when its fixed picture says exactly your claim, and write in the notes why it fits and that it is a metaphor. Otherwise build a new scene: a forced metaphor makes even a good caption feel generic.

| Scene | Fixed picture | Carries a claim about |
|---|---|---|
| `office` | A dull default slide that edits itself, a word montage, a chart card | The hook for any talk: "the usual way of presenting this is not enough" |
| `tower` | A paper wall rising into the clouds, the chart card on the ground | One real curve, or a scale that leaves everyday intuition behind |
| `boat` | A paper boat on a rising sea, held down by an anchor chain, then released | A fixed belief, habit or assumption that drags you under, and letting go of it |
| `loop` | Nested Bauhaus posters in an accelerating zoom, a fan, 2:1 gears, a version tag | Feedback, self-reinforcement, iteration |
| `swarm` | One lit desk at night, then a city of lights, a stream of text, a live counter | One person versus many, adoption, collective effect |
| `dominoes` | 30 numbered dominoes, each 1.5 times the last, from desk to landscape scale | Small repeated ratios that compound |
| `calendar` | A wall calendar whose days are resized, then one day opens into the next scene | Uneven time, a decisive date, "one day holds more than it seems" |
| `lamp` | A lantern's pool of light in the dark, a second lantern, then sunrise over a vast terrain | Knowledge, perspective, how much more there is than we see |
| `selectall` | Earth at night with spreading lights, a selection box that grows to the Sun | Scaling up to planetary size, resources, limits |
| `aim` | An archery hall, an arrow flying to the stars, two lines diverging, an Edit menu with a greyed-out Undo | Small deviations, precision, irreversibility |
| `futures` | One landscape split by a draggable divider: built-up and still on the left, green and alive on the right | Two outcomes from the same starting point, a choice |
| `pile` | Every earlier slide as a tile on one exponential curve, a ride down to today | The recap |
| `questions` | The dull template again, a typed question, a one-degree tilt | The closing question and callback |

If no picture fits a claim exactly, write a [new scene](custom-scenes.md) instead of forcing a caption onto the wrong image. That is the normal case.

## Deck-wide options

- `pages`: `"count"` (default) numbers the beats in order. The opener's montage still counts 1 to 12, and the closing slide shows 1 again, so the talk visibly returns to the start. `"reference"` keeps the original labels (Fibonacci, powers of ten, ∞); use that only when the talk itself is about runaway growth. Any beat can set its own `page` text in both modes.
- `locale` sets the document language, number formats, the calendar's month names, the recap's live date and the Edit menu in `aim` (built-in words for `de`, `en`, `es`, `fr`, `it`). `ui` overrides single words: `edit`, `undo`, `cut`, `copy`, `paste`, `selectAll`.
- Captions shrink to fit their slot. The build prints a warning when a line would end up too small to read (under about 40 px for captions, 22 px for small print on the 1920 × 1080 stage). Shorten the line or break it with `\n`, then build again. German and other long-word languages need this check most. Light captions get a soft dark shadow so they stay readable over bright parts of a picture (the tower's paper wall, the sun over the sea); `captionShadow` sets its strength from 0 (off) to 1, default 0.8. Dark text is unchanged.
- The build rebinds every reference scene, also the ones the deck does not use, and renames the reference talk's chart data. No caption, note, label or source line of the reference talk stays in the file. If the build ever prints `reference text still in the file`, a new reference string slipped through: blank it in `localize.mjs` before you ship.

## Scene fields

| Scene | Beats | Subject controls |
|---|---:|---|
| `office` | 3 | `opening.subtitle`, `agendaTitle`, `agenda`, `critique`, `repair`, a short `montageWord`, `thesis`, `chartTitle`, `sketchLabel`. An optional `chart` uses `title`, `source`, and `points` with numeric `x`, `y`, and optional `label`. Leave the chart out for a thesis card. |
| `tower` | 4 | The grounded panel uses the authored chart or thesis. The original wall, camera path, and ascending trace are illustrative and labeled with `ascentLabel`. Keep an explicit illustration label when using the ascent with empirical data. |
| `boat` | 3 | Three captions and notes. The original paper, water and anchor can illustrate a different fixed constraint. |
| `loop` | 4 | Four captions. Optional top-level `loop` settings include `beforeValue`, `beforeLabel`, `afterValue`, `afterLabel`, `beforeShare`, `afterShare`, `gearRatio`, `versionPrefix`. Leave data labels blank for an abstract cycle. Specify shares separately as fractions from 0 to 1 when the size of the fan carries a claim. |
| `swarm` | 4 | `words` for the text texture. Beat 3 can use `secondary` and `secondarySource` for its second cut. Supply `counter: {rate,label,unit}` only for an intentional rate illustration. |
| `dominoes` | 3 | The physical sequence uses the reference's fixed proportions. Use the optional four `measurementLabels` or leave the original physical sizes as an illustration. |
| `calendar` | 4 | `header` and a `secondary` label on beat 3. Treat the original fixed warping and date grid as an illustration. |
| `lamp` | 3 | Two `labels` for the nearby points of light. The camera reveals the same procedural terrain and sunrise. |
| `selectall` | 3 | `secondary` captions on beats 1–3. The Earth and Sun remain the stage for the change in scale. |
| `aim` | 4 | Three `labels` for the near, middle and far stages of the flight. Use beat 3 for speaker notes or a caption while the scale changes. |
| `futures` | 3 | Use beat 1's `caption` and `secondary` for the left and right sides. As the divider moves, the stereo balance follows it. |
| `pile` | 2 | Uses the topic deck's actual preceding scenes. `showDate: false` hides the live date. |
| `questions` | 3 | `closing.title`, `fake`, `ask` and an optional `tilt` in degrees. The final question can use the last beat's `caption`. |

## Local verification

Run `node /path/to/assets/fidelity/build.mjs topic.json deck.html`. Chromium can seek the local browser to a moment such as `deck.html#loop-4`. The browser starts at the selected scene and prepares upcoming scenes as you go. Open `deck.html?prewarm` at the beginning to request a full warm-up before presenting. Play in a current WebGL 2 browser and use a click or key to start sound.

When the talk runs on an older or unknown machine, open `deck.html?bench` there before the talk (`?bench=fast` caps each beat at 3 s). It plays every beat and cut in real time on that GPU, mutes the sound, and lists median, 95th-percentile and worst frame time per beat plus the resolution step the deck fell back to. Rows marked `slow` (below 30 fps) need a lighter scene or `?prewarm`. Headless tests use software rendering and say nothing about real frame rates.

Use [review.mjs](../assets/fidelity/review.mjs) to save the end frame of every beat, every cut midpoint and a contact sheet for visual review. Use [test.mjs](../assets/fidelity/test.mjs) for deterministic offline Chromium checks. It fails on console errors, blank frames and network requests. It turns the Chromium sandbox off automatically when it runs as root (containers, CI); `CHROMIUM_SANDBOX=1` or `=0` forces a choice. Set `PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` if the local Playwright module and Chromium executable are outside their defaults. Set `SHOTS_DIR` for samples. To compare the same loop frames across builds, set `COMPARE_ORIGINAL` to the original HTML, optionally set `COMPARE_EARLIER` to the earlier build, and use `COMPARE_ONLY=yes`. The test runner can use software WebGL at small sizes via `CINEMA_TEST_WEBGL=software`.
