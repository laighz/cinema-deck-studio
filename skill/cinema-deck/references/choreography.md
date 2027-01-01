# Cuts and rhythm

What a cut does to the argument, and how long things take. How to set a cut in code: [custom scenes](custom-scenes.md).

## Beats

- A beat ends where the presenter would breathe. One idea, one action, then the picture stands.
- Use a second beat when the speaker needs control over the moment the next idea arrives. Long camera moves can happen inside a beat.
- Give a beat 5 to 9 seconds. The largest reveal may run 8 to 14 seconds by itself, without a click.
- **A light goes on last.** Let the day end first, then switch on the one window, screen or lamp the claim is about: from the last sun to the blue hour is one move and everybody knows what it means.
- **No cut inside a scene.** In the reference no step changes the place at the click: the camera flies, falls or turns there, and the first frame after the click is the last one before it. If a beat needs another place, move the camera to it, or make it a scene of its own and give it a cut that means something. Three ways to get somewhere else in one move, all with one moment that hides the change: fall into something (the camera drops into a cloud, everything goes white, the cloud opens over the next picture: [`fog.js`](../examples/bridges/scenes/fog.js), `uVeil`), let time pass while the lens is on its way (the red leaves the sky, stars come out, the sun rises where the lens arrives, and one and the same bridge stays in the picture all the time: [`stopped.js`](../examples/bridges/scenes/stopped.js), `uMix`), go through something (a door, a gap, a lens). Hide the change for half a second, no longer. `motion.mjs` says `the picture jumps at the click`. Only paper may hit: in a scene that is a sheet in reality ([flat scenes](flat.md)) a new sheet can land on the old one on the word, with a sound.
- To compare two states, hold camera and place still. Only the thing you talk about changes.
- After every beat the picture has to be readable without sound, and the caption without the picture moving behind it.

## One event per scene

A talk is remembered for what happened in it. Measured with `motion.mjs` (change of the whole picture per second, at the fastest moment of a beat):

| | Middle of the largest events | Scenes without an event (below .25) | First beat of a scene, middle |
|---|---:|---:|---:|
| Reference | .64 | 1 of 13, the dull slide at the end | .08 |
| The example deck (bridges) | .64 | none of 7 | .18 |
| Two decks by fresh authors | .21 and .39 | 4 of 5 and 1 of 6, there the peak itself | .03 and .14 |

So the reference is not busy. A scene opens almost still, and then **one** thing happens that nobody can miss: the anchor chain lets go, one lit desk becomes a city, an arrow leaves the hall for the stars. After about six seconds it is over, and the picture stands while the presenter talks.

- Write the event of every scene into the storyboard, as `change` of one beat, with a verb that has a before and an after: breaks, falls, opens, floods, lights up rank after rank, is pulled away, shrinks to a point. "The light gets warmer", "a second card appears", "the camera moves closer" are no events.
- Take it from the claim. In the example deck: a chain snaps, film goes on rank after rank, the camera falls into a crack and its walls part, 54 of 64 pages light up.
- Let the event use the whole frame. A number that counts up in a corner moves nothing for the back row.
- The peak of the talk has the largest event. `motion.mjs` says `tame peak` when more happens in half of the other scenes: the peak is in the wrong place, or its event is too small.
- **A camera move alone is no event.** The number above counts the whole picture, so a long flight past things that do nothing looks like an event. `motion.mjs` therefore stops the lens and measures again (column `lens stopped`) and names every beat in which almost nothing is left. Then the thing itself has to act, or the script says why the move is the message ([life](script.md#life)). After the event the picture stands; nothing has to keep moving.
- Do not repair a quiet scene with more small motion (drifting dust, a swaying camera). That raises what is left at the end, not the event.

## Which cut for which hand-over

A cut takes the whole picture away. So one question decides: **what of the last picture is still there afterwards?** Pick the cut from what the storyboard hands over (`link.carries`), never from its looks. What it carries stands in the last frame before the cut and in the first one after it; the build compares the words.

| Cut | Seconds | What the room sees | What lives on | It belongs there when |
|---|---:|---|---|---|
| `carry` | 3.2 | a thing stands still, the next world grows around it: the ground at its foot first, then the land out to the horizon, last the sky; in the middle the light on it changes | the thing itself, at its place | one thing is in both scenes. The first choice for a hand-over |
| `portal-in` | 3.2 | the last picture shrinks onto a surface of the next scene | the whole last picture, as a screen, a poster, a photo | the next scene has that surface in the picture anyway, and it goes on hanging there |
| `portal-out` | 2.8 | the next scene grows out of a surface of this one | the place behind the window, the page, the map | we enter something we were looking at |
| `fade` | 0.85 | the picture goes out of focus, the next one comes into it | nothing by itself. With the hero at the same place in both frames: its place | a quiet step; two thirds of all cuts |
| `daybreak` | 3.4 | bright places open into soft discs | the light | from dark to light |
| `line` | 2.4 | the picture closes to a glowing line and opens again | a line: horizon, wire, river, pulse | the last or the first frame has that line, at the height of the middle |
| `slam` | 1.9 | a blank sheet covers the picture and takes a blow, dust flies | the damage | something falls, hits or breaks right before or right after the cut |
| `tear` | 2.8 | the picture rips like a poster, the next one lies behind it | nothing: it says that the last picture was only paper | the last picture is a sheet, a poster, a screen. A real place that rips looks like a trick |
| `flaps` | 2.6 | white flaps with lines of text turn over, tile by tile | the board | a departure board, a calendar, pages that are updated stand in one of the two scenes |
| `wash` | 2.6 | a turquoise wave with foam takes the picture away, drops run down the lens | water | there is a sea or a flood in one of the two scenes |

The last four bring something of their own into the picture: a sheet, a rip, flaps, surf. In a scene that has none of it the room asks where it came from. A reader of an early deck saw a paper boat being folded in a talk without water; that cut (`fold`) is gone, `carry` took its place. The build warns when one of the four has nothing to hold on to, and it stops when `portal-in`, `portal-out` or `carry` find no surface or no thing in the scene files.

**`carry` in code.** Both scenes return `carry: kit.carry(S, thing)`: the model or mesh, or `{ at: [x, y, z], size: [w, h, d] }` in a computed world. Let the thing have the same place and the same size in the last frame of the one scene and the first frame of the other; the cut evens out small differences by moving both pictures, `review.mjs` reports large ones. It is the same thing, so it is the same model, turned the same way.

One strong cut per third of the talk is enough. The others stay quiet. The build warns when every cut is a `fade`: the storyboard says what is handed over, and nobody in the room sees it. Give a long cut time to finish before the next click.

## Coming back

- A recap uses the pictures of earlier scenes (`ctx.snapshots`), so the audience sees its own way, not a list.
- The last question works best when its frame or gesture is the one from the start, with one difference the audience now understands.
