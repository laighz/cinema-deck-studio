# Recipes: one for each way of rendering

The storyboard has decided for every scene how it is rendered (`render.how`, [storyboard](storyboard.md#7-decide-how-it-is-rendered-and-find-the-shot-nobody-could-film)). This guide says how to build each of the eight ways: what to start from, what the change per beat can be, where the effort goes, and what goes wrong. A recipe is a method. The world, the object and the camera come from your claim.

For all of them:

- **The hero is a library model or something the kit makes** (paper, land, water, sky, light, type). Never boxes, cylinders and glowing lines that stand for something.
- **One action per beat, then the picture stands.** Write it as a verb with a subject: the till prints, the chain goes taut, the hen takes the roll.
- **The number is built in.** A length, a count, a height, a level. Compute it from the ledger with `"@fact-id"` in `options`.
- **The accent comes with the claim.** Until then the hero is plain.
- **Sound at the contact.** Fire the cue in the frame where something lands, tears or switches.

Compare with the look targets in [targets/](targets/): `review.mjs deck.html review/ scene --compare 'scene=<skill>/references/targets/lamp-*.jpg'`.

## 1. `scanned`: a thing the audience knows

- **For:** everyday life, a comparison of two real things, the moment before a decision, the callback object.
- **Start from:** `new-scene.mjs <id> <folder> still`. Take its steps, not its table: the thing belongs where it is used.
- **Change per beat:** something lands beside it, is opened, filled, taken away; a printed tag names its number; the light moves on.
- **Effort goes into:** one light pattern from one window over everything; the right finish (`coat` for glaze, `soft` for food and skin, `thin` for paper bags and shades); feet that touch the ground.
- **Camera:** as a person standing or sitting there. 28–36° lens, shallow focus in close shots.
- **Goes wrong:** an object of the wrong period or scale; two files that do not match; a plain background. Dress the place with three or four more library objects, out of focus.
- **Look target:** `aim-1`, `dominoes-1`, `aim-2`.

## 2. `landscape`: a share of land, sea or sky

- **For:** area, distance, height, what a change does to a place.
- **Start from:** `place` for one thing in its surroundings (`kit.outside`), `valley` for shares of land, or `kit.terrain` / `kit.ocean` with a scanned ground.
- **Change per beat:** plots change what grows on them, water rises, a forest comes up in stages, snow covers a path.
- **Effort goes into:** low sun, long shadows, mist between the ridges (`beams` with `low`), real blades in the foreground (`kit.outside` plants them), a path that leads in, animals or a house that give the scale.
- **Camera:** from the height of a person to the height of a bird in one move (`log: true`), so that the plots can be counted at the end.
- **Goes wrong:** a landscape without a hero; colours that only a legend could explain; a horizon in the middle of the frame.
- **Under water:** `const sea = kit.ocean(S, { reflect: true, shallow: '#12957a', clear: 24 })`. For the shot half above and half below the line keep the camera a little above the water (`pos: [0, .5, 5]`), let the horizon stand at a third of the frame and call `sea.split(.2)` just below it (-1 bottom, 1 top): a strip of sea shows, then the wavy line. `sea.split(null)` before the camera goes down for good. `clear` is how many metres one can see. The kit does the rest: red fades first, the sun throws a moving net of light on everything that faces up, shafts hang in the water, far things melt into it. Give it a floor (`kit.surface(S, 'sand', …)` on a plane with low dunes) and three to six dark things at different distances, or there is nothing for the light to fall on. The whole move, above, half and half, below, is in the template `iceberg`. The colour of the water in the distance is `body` (darker than `shallow`, or the depth looks like milk), and the sun belongs into the frame: without it the sea has no path of light.
- **Look target:** `lamp-3`, `futures-3`, `boat-2`, `boat-3`.

## 3. `simulated`: it falls, hangs, pours, tears

- **For:** too much of something, a limit that gives way, time that covers things up.
- **Start from:** the template `fall`: [`kit.tumble`](custom-scenes.md#things-that-fall) lets hundreds of library objects fall, hit, roll and pile up. `kit.tape` for a strip that runs, `kit.prints` for sheets in a draught, `kit.flakes` for things that fall out of the sky, or your own motion.
- **Your own motion:** compute it in the factory for all times with a fixed step (gravity, contact, friction, a seed), store it, and read it out by `state.p`. Then the beat can be opened directly and stepped backward. Never integrate in `update`.
- **Change per beat:** one short, normal case first; then the same process does not stop.
- **Effort goes into:** weight. Things start slowly, hit, bounce once, settle. Nothing moves at constant speed.
- **Goes wrong:** objects that float or slide into each other; a motion that is still running when the presenter wants to speak.
- **Look target:** `boat-1`, `dominoes-2`, `pile-2`.

## 4. `crowd`: an amount of the same thing

- **For:** large counts, everyone doing the same thing, one of us against all of us.
- **Start from:** the template `crowd`: one, or ten, large enough to read, then `kit.models` or `kit.prints` for the rest.
- **Change per beat:** the first ones → the light or the camera shows how far the same thing goes on → some of them change (turn over, go out, are taken away) to show a share.
- **Effort goes into:** the reveal. The rest hung or stood there in the dark all the time; lamps come on row by row (`kit.lamps` with `repeat` and `wave`), a mist lifts, a door opens. Small differences in turn, size, shade and timing.
- **On screen:** what one of them stands for.
- **People:** a row of 3D figures reads as people only when they stand like people. `models.mjs get` takes a pose from the animation inside the file; fetch the same figure two or three times with other moments (`--pose .6`) and mix them. Never use one that holds its arms straight out (the tool and the build say so). Often stronger: what people leave behind, one per person (shoes, coats, tickets, empty chairs). And come back to one of them at the end: the last beat stands close to one that changed, at eye level.
- **Camera:** low, among them. The nearest one fills a quarter of the height of the frame at least and is sharp, the rest runs to a wall or a horizon that says how large the place is. From the ceiling the same amount is a pattern: critics called 700 goods "dots" and 18,000 pictures "a rug". It needs height, an end one can see and somebody in it: hanging film with a person in the aisle won against the same pictures on eighteen desks.
- **Goes wrong:** identical copies in a perfect grid; a camera so high that they become dots before anybody has seen one; the share marked with rings, discs or arrows stuck on the ground. The things themselves change: their colour, their light, they fall over, dry out, are gone (`field.apply(i => ({ tint, glow }))`), and the camera stays so low that each one keeps its shape and its shadow.
- **Look target:** `swarm-1`, `swarm-2`, `lamp-1`, `lamp-2`.

## 5. `paper`: written, promised, printed, signed

- **For:** contracts, bills, laws, letters, news, forms, maps, money.
- **Start from:** `kit.print` for one sheet, `kit.prints` for many, `kit.tape` for a strip. Draw the real layout of such a document, with your own words and numbers.
- **Change per beat:** a line is filled in, crossed out, torn off; the sheet turns over; light behind it shows what lies underneath.
- **Effort goes into:** light from behind and from the side, so that fibres, folds and curl show; a table that it lies on; a hand-size scale.
- **Goes wrong:** type too small to read from the last row (at least 1/30 of the frame height for anything that matters); logos or forms of real companies.
- **Look target:** `calendar-1`, `calendar-2`, `pile-1`.

## 6. `print`: a sheet that says it itself

- **For:** a map, a form, a poster, a chart that has left its page, a rule as it stands in a manual. Not for a machine, a bridge or a person: they have a body and get a scene with depth ([when flat](flat.md#when-flat)).
- **Start from:** `poster`, `breakout` or `sheet`; which one, and how sheets work: [flat scenes](flat.md#which-template).
- **Change per beat:** another sheet, or another part of a sheet that is larger than the frame. A line grows, a field takes over, a stamp comes down.
- **Effort goes into:** the logic and the print. One field colour, one shape that fills a third of the sheet, outlines, real type, paper that has a surface.
- **Goes wrong:** icons with arrows between them; a drawing of something that could have been filmed.
- **Look target:** `loop-*`, `office-3`.

## 7. `type`: a sentence that should hurt

- **For:** a quote, a question, a number that needs silence. At most twice in a deck.
- **Start from:** `montage` when one word is the claim, `kit.type` for a word that fills, circles or stands in a wall ([words as pictures](flat.md#words-as-pictures)), `ctx.text` on a plain ground, or words on a real thing: a wall, a till display, a departure board, a printed page.
- **Change per beat:** one word changes, is struck out, falls, or stays alone.
- **Effort goes into:** size, space, timing and sound. Nothing else is on screen.
- **Goes wrong:** a second effect.
- **Look target:** `questions-1`, `office-1`.

## 8. `traced`: older, deeper, larger than a life

- **For:** time, depth, age, growth, erosion, knowledge of which we see only a part, a border crossed in one move. Two or three in a deck at most.
- **Start from:** the row in [worlds](worlds.md#which-world-for-which-claim) that says the same as your claim: fourteen techniques, from an iceberg to a planet. Keep the technique, give it your topic's own thing. For rock, layers and mist: `traced` and [traced worlds](traced-worlds.md), worked example [example-traced.json](../assets/fidelity/example-traced.json).
- **Change per beat:** a small light shows a little → the sun or clearing mist shows that far more was there → the camera goes to the one place where the claim can be measured.
- **Effort goes into:** the clay first, then relief, layered colour, light, mist. Look at each alone.
- **Camera:** arm's length to horizon, or horizon to grain, in one move.
- **Goes wrong:** a shape without an origin. Say in one sentence what force made it.
- **Goes wrong too:** the template's motif left in place. The build compares your file with the template and warns; a talk about anything else than ice does not need an iceberg.
- **Look target:** `lamp-3`, `lamp-4`.

## Moves that work with every one of them

| Move | What it does | How |
|---|---|---|
| **It was there all along** | The audience feels fooled by its own eyes. The strongest way to show a quantity. | Build the whole thing at the start and leave it dark, foggy or out of frame. |
| **The same place, twice** | A choice, before and after. | Same camera, same objects, one thing changed. Two scenes with `tear` or `line`, or one scene that floods, dries or thaws. |
| **One, then all** | One person's part of a total. | Start on one object, end on the crowd, no cut. |
| **The ride** | Small steps that compound. | Every object pushes the next, each larger by the same ratio; `log: true` keeps the size on screen. |
| **The visitor** | Relief, and a running thing that carries meaning. | An animal, a person or a tool from an earlier scene walks in and does something to the picture. |
| **The sentence in the world** | The last line belongs to the audience, not to the slide. | Leave the caption empty and put the words where the scene has a place for them: handwriting on the empty line of a form, a sign, a label, the lit part of a wall. Short, large, one or two lines. |
| **Close, then far (or the other way)** | Two beats about one thing without the same picture twice. | Start among the parts and end on the whole, or fly from the whole down to one part, one factor of ten or more, `log: true`. |
| **Back to the start** | The callback. | The first frame again, exactly, with one difference the audience now understands. |

A finished deck with all eight reasons written down, scene by scene, is in [the example deck](example-deck.md).

## When no recipe fits

Ask what the claim would look like as an event in the world: what would rise, flood, split, tear, melt or go dark, and where would someone have to stand to see it? Build that place. Review it against the closest look target.
