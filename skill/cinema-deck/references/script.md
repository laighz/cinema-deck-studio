# The script of a scene

The storyboard says what a scene claims. The script says what stands in the picture: where, how large, in which colour, why, and what happens to it second by second. It is written after the storyboard and before the first line of code, one file per scene: `script/<scene>.md` beside the topic JSON.

Why it exists: a builder who has to guess invents the ground, forgets the distance and lets things vanish when the next beat does not need them. Two scenes were rebuilt by agents who had never seen them and knew only such a script. Frame, order of events and light came back; what was wrong was wrong in the text, or not in it: a dark wall behind the hero that only one half sentence mentioned, and the pale tree stood before a bright sky.

```bash
node assets/fidelity/script.mjs new topic.json              # script/<scene>.md for every scene, filled with what the storyboard knows
node assets/fidelity/script.mjs check topic.json fog        # gaps, contradictions, things that vanish, bodies planned flat
node assets/fidelity/script.mjs fill topic.json fog         # x and y of the frame tables, worked out from plan and camera (--all after a change of the camera)
node assets/fidelity/script.mjs draw topic.json fog         # script/fog.png: every first and last frame drawn from the numbers alone
node assets/fidelity/script.mjs gaps topic.json fog         # the question for a stranger: what would you have to guess?
node assets/fidelity/script.mjs brief topic.json fog        # one page for the builder
node assets/fidelity/script.mjs faults topic.json fog       # the question for somebody who sees only the finished pictures
node assets/fidelity/script.mjs code topic.json fog         # scenes/fog.js: the script as a scene that runs, a grey box for every thing
node assets/fidelity/script.mjs compare topic.json deck.html fog   # the built scene, measured against its script
```

## Order of work

1. **See it first.** Close the tools and look at the last frame of every beat in your head, or at photos of the real place. What is at your feet? What is at the horizon? What is moving although nobody asked it to?
2. **Plan of the ground.** Put everything on the ground in metres, the lens too. Everything that any later beat needs gets its place now.
3. **Frames.** `draw` and look at the picture. Is the hero the first thing you see? Is a third of the frame empty? Do the words stand on something calm? Move numbers until it holds, that costs seconds here and hours in the code.
4. **Life.** Who is here, what do they do, what moves in every layer? Or why is nobody here?
5. **Faults.** What will most likely go wrong here? Three to five points that a stranger can check in the finished picture.
6. **Seconds and fates.** One event per beat. Follow every thing from the first to the last beat.
7. **Colours.** Take them from a photo or from a target frame with a colour picker, as they look in the picture, the light side and the dark side.
8. **`check`** until it is clean, then the [gap test](#the-gap-test).

The script fixes the picture and names the technique for every thing. How the code does it is up to the builder.

## The script runs

Nobody types numbers off a script. `script.mjs code topic.json <scene>` writes a scene that runs at once: the lens follows the camera tables, the words stand in their places, and every thing of the plan is a grey box of the right size, at the right place, in the colour of the frame table. Its line says with what to replace it. The events of every beat stand with their seconds where `update` needs them.

The scene reads `spec.script`, and the build fills that from `script/<scene>.md`. As soon as the words `spec.script` stand in a scene file, its script has to exist, also for `--draft`:

```js
const D = spec.script, tower = D.places['near tower'];   // { at, from, to, size, body, light, shade }, in units of the plan
kit.track(S, spec.beats, D.beats.map(b => b.camera));     // the camera tables, row for row
kit.captions(S, spec.beats.map((b, i) => ({ ...b, ink: D.beats[i].ink })), { places: D.beats.map(b => b.words) });
D.beats[1].frame['near tower'];                           // { x, y, light, shade } in the last frame, percent of the picture
```

- Move a tower in the script, build, and it has moved in the picture. A number that has to change is changed in the script, never beside it in the code.
- Look at the boxes before you build anything: is the hero where the eye goes, does the lens run into a wall, does a caption cover something? This costs a minute here and an hour later.
- Replace box after box and keep the names: `T['near tower'] = kit.name('near tower', kit.model(S, …))`. After each one the scene still runs.
- A box is no design. A scene with boxes left in it is not finished, and `light` and `air` never get one.
- A scene planned in percent gets one sheet with a coloured field for every row of the frame table. Several sheets that lie in each other are built as in the template `poster`, with the places from `at(beat, 'red block')`.

## The gap test

Whoever wrote the script sees the picture in their head and does not notice what the text leaves out. So somebody has to read it who has nothing else.

1. `script.mjs gaps topic.json <scene>` prints a question with the script below it. Give exactly this text to an agent that knows neither the skill nor the topic. It answers with a table: what would it have to guess, what would it take, how much does that change the picture (large, medium, small)?
2. Save the table as `script/<scene>.gaps.md` and add a column `Closed by`.
3. Every large and medium gap is a missing sentence. Write it into the script, then name the place in `Closed by`. The build stops while one of them is open. Small ones may stay open.
4. After larger changes ask a new stranger. The script is done when no gap is left that changes the picture.

Without other agents: put the script away for an hour, then draw every frame on paper from the text alone, literally, and note where the pencil stops.

## Do the sums

A stranger finds a wrong number faster than a missing word. The first reader of the [example below](#a-complete-example) found 22 gaps, 8 of them large, and most came from sums nobody had done. Do them while you write:

| Question | Sum |
|---|---|
| How high is a thing in the picture? | its height ÷ (2 × distance × tan(half the angle)). At 46° a torch of 34 cm is 13 % of the picture high at 3 m and 40 % at 1 m |
| How wide is the picture there? | 16 ÷ 9 × the height of the picture there |
| Can two things be told apart? | gap ÷ width of the picture there. Below 1 % they are one thing for the last row |
| How long does it fall? | √(metres ÷ 4.9) seconds. 21 m take 2.1 s |
| Does it fit into the beat? | last start + its length + a second of rest, at most the seconds of the beat |
| Is it in the picture at all, and how large? | `check` compares every resting thing of the plan with the lens and the frame table, `draw` shows all of them |

## A complete example

[`chain.md`](../examples/bridges/script/chain.md) is the script of one scene of the example deck, three beats: a chain bridge at dusk, one bar tears, the road falls, the lens flies to the bridge of today. Read it before you write your first one, it is the measure for how exact is exact enough. Beside it lie [its gaps](../examples/bridges/script/chain.gaps.md), what two strangers still found in it. Three of them, before and after:

| Written first | What the reader said | What stands there now |
|---|---|---|
| flashlight, 34 cm, 70 cm from the plate, fills y 52–100 | at that distance it fills 13 % | it is beside our eye, 0.5 to 0.8 m from the lens, only its front half is in the picture |
| both chains hang at the tower | the legs stand at the same place and hide them | the legs stand 1.5 m farther out, a gap of sky between leg and chain |
| the road falls from 2.0 s on, first splash at 3.3 s | falling alone takes 2.1 s, the last splash comes after the end of the beat | every piece with its start, its turn and its fall; first splash 4.2 s, last 5.5 s |

## The head

```markdown
# fog

**Claim:** one sentence, what the audience knows afterwards.
**Style:** how it is painted: close to a photograph, painted, printed; how soft or blocky the shapes are, how saturated the colours, how much haze and glow.
**Place:** where we are, at what time, in what weather. What is there from the first second although the lens does not see it yet.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. The ground lies at y = 0.
```

## Plan

```markdown
## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| house | 6, 0, -12 | 7 × 6 × 9 | gable to the lens, turned 15° |
| pines | -40 to 45, 0, -60 to -25 | 9 | 60, in loose groups, never in a row |
```

`x, y, z` is the middle of the foot of a thing. `Size` is width × height × depth, or one number for something as wide as it is high. A field of many things gets ranges (`-40 to 45`). A thing the library does not have, or that must have a certain outline, gets its shape in the table of things: the four to eight numbers a carpenter would ask for.

## Things

```markdown
## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| house | solid | library "farm house", tinted | 1; white boards, dark roof, one door in the middle of the gable | The hero, the only straight lines in the picture. The path leads to its door, the low sun stands behind it | stays |
```

- The first row is the hero.
- The tools read the first table of a field. A second one below it is yours: what stands on the six drawings of a chart, which sign hangs on which door. A builder who has to invent such lists gives you `Lorem` or twenty equal ones.
- **Body** is `solid`, `flat`, `light` or `air`. Flat is only what is flat in reality: paper, a map, a poster, type, a chart, a photo. A house, a tool, a machine or a person is solid. The build stops on a drawn body.
- **The style stands in every row, not only in the head.** "An architect's model of white card" stood once at the top; the builder made stained concrete, men in red suits and trees like broccoli, each with more detail than asked, and the picture had no hand any more. Write "5 people, the same white card as the houses, no faces".
- **Type on a thing** has a face, a weight and a colour: "digits in the display face, light, #5e514b". Without it the thin number on a domino came out like the number of a parking space.
- **Made with** names the technique: a model of the 3D library, a function of the kit ([custom scenes](custom-scenes.md)), a world computed per pixel ([worlds](worlds.md)).
- **Why** answers three questions. A thing without an answer goes out of the scene.
- **Many of one kind** need four things: the size of one, how they group, what stands between them, how much stays free. And where in the picture it is thick, where thin. "390 houses on the slope" was built as a carpet of equal houses.
- **Say how far the detail goes.** A thing that is 1 % of the picture high shows a roof, a light and a dark side, and nothing smaller than two pixels. Write down what it has and what it does not have; otherwise three builders draw three different towns.
- **When two numbers disagree, the box in the frame table wins.** The picture is what the viewer sees; plan and size are the way to it. A builder found twelve such places in a script that had passed the check, most of them 5 to 9 % of the picture wide.
- **A crest is a line.** Give four to six points of it, in percent of the picture or in metres. "Snow mountains, 7 to 24 m" was built as a row of cones.
- **Light in the air is a curve.** A glow, a halo or a mist needs two or three distances and what is seen there: `#69370a at 20 cm, #291101 at 60 cm, black at 2 m`; for mist `half after 14 m, two thirds after 18 m`. "A soft ball, to be seen for 60 cm" was built as a small ball in a black room, where the picture was meant to be brown up to its edge.
- **A good reason in the table does not save a thing in the picture.** Empty film reels on the floor of an archive, a buoy in a sunrise, a stethoscope beside the number: each had its line here, and strangers chose the older frame without it. Ask what the eye does with the thing.
- **Equal steps read as a pattern.** Forty hangers and their mirror image were "a barcode", one star per cell was "sprinkled dust". Say what breaks the row: two sizes, a crowded band, a gap.
- **A hill in the haze has two sides:** a dark flank, a light edge towards the sun, mist at its foot. In one pale tone it is a paper cut-out.
- **Use the same word everywhere.** The checker follows a thing by its name.

## Life

```markdown
## Life
**Here:** a ferryman lives in the hut and has gone out with the first boat; his stove burns, his washing hangs, his lamp is still lit.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | washing on the line | swings in the wind, once in 3 s | 2 |
| middle | four sails | glide to the right with a wake, 3 m/s | 1, 2 |
| back | chimney smoke | rises 20 m and leans with the wind | all |

Empty, beat 3: the road has been closed since noon and nobody may be here; the wind only moves the tape across it.
```

Required for every scene. A picture can be complete and still look left behind; the scenes of this skill's own example deck did, until each of them had to answer three questions:

- **Who is here, and what do they do right now?** If no person is to be seen: whose traces are these, and what have they left that still works?
- **What moves by itself in every layer,** front, middle and back, and how fast? The event of the beat and the camera do not count. The names are those from the table of things.
- **Is the place empty on purpose?** Then the line `Empty, beat 3:` gives the reason, and the audience has to see it in the picture. One layer alone can be empty, too: `Empty, beat 2, back: the lens looks straight down, nothing lies behind the table.`

**Does only the camera move?** `motion.mjs` stops the lens and measures each beat again. If almost nothing is left, the beat has no event: let the thing itself do something. Only when the move is what the beat says, write the reason under Life: `Camera alone, beat 1: the bridge holds still, that is the sentence; only we walk.`

The build stops when a beat has fewer than three layers with life and no reason. Counted on the scripts: in the example deck this was so in 12 of 19 beats, in thirteen scenes that work in 16 of 43, most of them views from very near or from above. A sheet of paper needs one: the hand that wrote on it, a light that wanders, an edge that lifts. Life belongs to the place and never stands there as a single prop: one gull is decoration, gulls behind a boat are a morning. How it is built: [pass 4](passes.md).

## Counts as a fault

```markdown
## Counts as a fault
- Beat 1, near tower: it has the same grey and the same sharp edge at its foot and at its top, so that the fog has no depth.
- Beat 2, road: it goes down in one piece, or a piece of it is gone without having fallen.
- Beat 2, cars: one of them stands still in the air while the road under it falls.
```

Required for every scene, three to five points, written before the scene is built. They say what a viewer would see if it has gone wrong: the beat, the thing under its name from the table, what is to be seen. `Not like this` in every beat forbids a cheap idea; a fault is the good idea badly done.

- **Yes or no, from the picture alone.** "Looks unrealistic" is a verdict and the build stops on it. An edge, a gap, a repetition, a direction of light, a wrong order can be answered by somebody who knows nothing of the plan.
- **What this scene is likely to get wrong,** not what every scene gets wrong. The hero first, then the largest area, then the event.
- **Twice used.** The builder answers the points at full size before handing over. Then `script.mjs faults topic.json <scene>` gives the question for a stranger with the pictures of every beat. Each yes is repaired, or the hand-over says why it stays.

## A beat

Every beat starts with `## Beat 1 · 5 s · "caption"` and has these eleven fields. A ` / ` in the caption is a wanted line break; the topic then has `\n` in the same place. Depth, Ground, Camera and Light may say `As beat 1.` when nothing changes.

| Field | What it holds |
|---|---|
| Says | What is said, and why the picture shows exactly this |
| First and last frame | Table `Thing \| x \| y \| Colour \| Note`, in percent of the picture from the left and from the top. Leave x and y empty and let `script.mjs fill` work them out, then correct what is partly hidden; it also names what stands in the picture and not in the table. The box is the part of the thing that is seen; if something hides the rest or an edge cuts it off, the note says so. Rows speak of the last frame, `house, first` of the first one. `Colour` holds the light side and the dark side as they look in the picture. Together the rows name the whole picture, also what is plain: the sky, the floor, the wall behind the hero. The build stops at a hole of 8 % of the picture, and `check` warns when the hero hardly stands out from what lies behind it. Then two sentences: where does the eye go, and what else could catch it? A small, bright or strange thing beside the hero gets darker or goes |
| Depth | Table `Layer \| From the lens \| y in the picture \| What stands there`: front, hero, middle, back, horizon, sky. Every layer has things in it |
| Ground | What stands up from it at the feet of the lens, how it goes over into the distance, what hides its edge |
| Camera | Table `s \| Lens at \| Looks at \| Angle`, first and last second and every turning point between; the angle is measured from the lower to the upper edge of the picture. Then how it moves and what is sharp |
| Light and air | Where the light comes from, where the shadows fall, what fills them, haze, glow; the lightest and the darkest colour |
| Seconds | Table `s \| What happens`. Exactly one row starts with `Event:`. One row says from when the picture stands |
| Things | One line per thing: `- house: stays`. The verb is stays, enters, moves, changes or leaves. Entering and leaving happens `by camera`, `by action`, `by light` or `by the cut`; nothing just disappears |
| Words and sound | Place of the words (x, y), size in px of 1920 × 1080, number of lines, width, the calm ground behind them; every sound with its second. The checker knows the width of every letter of the caption font and stops when a line does not fit into its box |
| Not like this | The obvious cheap solution, so that nobody builds it by accident |
| Hand-over | What the next beat takes over. In the last beat: what stands in the first frame of the next scene too |

## What the pictures of good scenes have in common

Measured on thirteen scenes that work, part by part ([xray.mjs](../assets/fidelity/xray.mjs) takes any running scene apart):

- **The world is complete at second 0.** What a later beat needs already stands there, small, in shade or under water. Beats change light, camera and state, not the inventory.
- **One event per beat, two to four seconds long**, then the picture stands and only wind, water and light move.
- **Number beats detail.** A house of 20 triangles is enough at 200 m. The richness comes from hundreds of simple copies in three sizes, in groups with gaps, all in the same light.
- **Every layer is populated and set apart by air:** front, hero, middle, back, horizon, each one paler than the one before.
- **Something small and known gives the scale:** a person, a door, a boat, a blade of grass.
- **The sun you see and the light that models need not be the same.** A low sun behind the scene gives glow and rims, a second soft light from the side gives the shapes.
- **The words have their own calm, dark place** in the picture from the first second on.
