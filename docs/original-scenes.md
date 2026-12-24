# The original scenes in the renderer

The renderer still contains the thirteen scenes it was built from. They are kept to test the patches (`example.json`, `example-qualitative.json`). **They do not go into a finished deck:** the build stops when `sequence` names one, unless the topic says `"rendererDemo": true`. This page is for people who work on the renderer.

## What each picture shows

The original scenes keep their imagery. Only the words, labels and some numbers change. 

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
