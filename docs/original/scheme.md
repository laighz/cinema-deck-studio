# The scheme of the reference, measured

How all thirteen scenes are put together, taken from the running file by a machine (`xray.mjs`), not from memory and not by eye. The scripts beside this page say the same scene by scene, in words and numbers. Study material: scheme yes; code lines, texts, motifs and numbers of the reference never go into a deck.

Measured again any time: `node skill/cinema-deck/assets/fidelity/xray.mjs deck.html xray/ <scene>`.

## The pattern behind every scene

1. **One world per scene, made for this scene only.** The file has no engine with switches. Every scene brings its own picture formula for sky, ground, water or paper, fed by a handful of named values that run with time: how high the water, how far the sky has opened, how taut the chain. A beat moves these values. Nothing is exchanged.
2. **Bodies stand inside the formula.** Near things are real geometry with one or two depth passes, the wide rest is computed per pixel and meets them at the right depth. Nine of the thirteen scenes are bodies in space. The three sheets show things that are sheets.
3. **Everything is there at second 0.** `futures` keeps 34 of 35 parts from the first beat to the second. `boat` has its anchor, rocks, weed and fish from the first frame; the lens only gets to them in the second beat. Where the count drops, the lens or an action took the parts away. The exception is `dominoes`: surroundings come and go with the size of the hero, behind walls, haze or blur.
4. **One value makes the event.** Water level, height of the lens, position of a dividing line. All other values follow it or rest.
5. **The same order of steps, not the same values.** Glow in six halving steps and five growing ones, then one last pass: exposure, tone curve, contrast, saturation, dark corners, grain. Then the words. The values are set scene by scene: `loop`, `questions` and nearly all pictures of `office` skip the last pass and keep pure colours, `calendar` has no glow and no curve, `pile` no curve, corners or grain; a colour fringe is in `boat` only, a halo in five scenes ([how the finish is built](../../skill/cinema-deck/references/built/finish.md)). 18 to 24 drawing steps are the rule, `selectall` in its second beat too; `lamp`, `futures` and the end of `selectall` need 30 to 50.
6. **The lens changes its angle when the measure changes.** 30° for a calm look at one thing, up to 76° in a rush through heights. In scenes that stay with one thing it does not move by more than a step.
7. **Amount comes from copies, not from kinds.** 152,000 blades, stones and leaves in `futures`, 82,000 sheets in `swarm`, 7,900 pieces in `dominoes`: few kinds, many copies, each a little different in size, turn and colour.

## Scene by scene

Parts, copies and triangles count what is drawn in 3D at the end of the beat. What a formula computes per pixel (ground, water, sky, most of `lamp` and `selectall`) has no parts and shows up in the drawing steps only. Way of the lens in units of the scene.

| Scene | Made of | Beat | s | Parts in view | Copies | Triangles | Drawing steps | Lens | Way of the lens | Parts of the beat before still in view |
|---|---|---|---|---|---|---|---|---|---|---|
| office | sheets, drawn | 1 | 0.5 | – | – | – | 3 | – | – | – |
|  |  | 2 | 4.2 | – | – | – | 3 | – | – | – |
|  |  | 3 | 25.8 | – | – | – | 3 | – | – | – |
| tower | bodies in space | 1 | 4 | 1 | 26 | 23,486 | 21 | 30° | 23.9 | – |
|  |  | 2 | 5 | 1 | 31 | 28,158 | 21 | 31° → 66° | 36.8 | 1 of 1 |
|  |  | 3 | 7 | 2 | 34 | 36,144 | 20 | 66° → 45° | 290.7 | 1 of 1 |
|  |  | 4 | 9 | 3 | 50 | 61,712 | 20 | 45° → 76° | 1137.1 | 2 of 2 |
| boat | bodies in space | 1 | 4 | 3 | 7,909 | 50,736 | 24 | 32° | 0.1 | – |
|  |  | 2 | 6 | 16 | 8,669 | 52,256 | 24 | 32° → 55° | 2.9 | 3 of 3 |
|  |  | 3 | 6 | 3 | 8,809 | 52,536 | 23 | 55° → 44° | 13.4 | 2 of 16 |
| loop | sheets, drawn | 1 | 4 | – | – | – | 5 | – | – | – |
|  |  | 2 | 4 | – | – | – | 5 | – | – | – |
|  |  | 3 | 4 | – | – | – | 5 | – | – | – |
|  |  | 4 | 10 | – | – | – | 6 | – | – | – |
| swarm | bodies in space | 1 | 4 | 3 | 3 | 210,683 | 18 | 34° | 0.8 | – |
|  |  | 2 | 6 | 5 | 82,383 | 408,203 | 20 | 34° → 37° | 274.9 | 2 of 3 |
|  |  | 3 | 7 | 8 | 83,085 | 440,209 | 21 | 37° → 43° | 314.5 | 5 of 5 |
|  |  | 4 | 8 | 4 | 904 | 250,281 | 21 | 43° → 36° | 3058.2 | 2 of 8 |
| dominoes | bodies in space | 1 | 4 | 7 | 36 | 59,737 | 24 | 36° | 0.5 | – |
|  |  | 2 | 14 | 7 | 7,912 | 211,999 | 21 | 36° → 41° | 3.7 | 3 of 7 |
|  |  | 3 | 5 | 6 | 7,912 | 211,999 | 21 | 41° → 69° | 1.7 | 6 of 7 |
| calendar | bodies in space | 1 | 3.5 | 5 | 36 | 89,108 | 6 | 26° | 0.3 | – |
|  |  | 2 | 6 | 5 | 39 | 89,114 | 7 | 26° | 0.8 | 4 of 5 |
|  |  | 3 | 6 | 5 | 39 | 89,114 | 6 | 26° | 0.7 | 5 of 5 |
|  |  | 4 | 6 | 2 | 2 | 88,322 | 6 | 26° | 1.5 | 2 of 5 |
| lamp | beat 1 bodies, then computed per pixel | 1 | 4.5 | 13 | 76,040 | 843,218 | 19 | 36° | 4.5 | – |
|  |  | 2 | 7 | 1 | 4,631 | 61,260 | 46 | 36° → 62° | 1.6 | 0 of 13 |
|  |  | 3 | 11 | 2 | 4,761 | 61,520 | 50 | 62° → 66° | 340.0 | 1 of 1 |
| selectall | computed per pixel | 1 | 6 | – | – | – | 19 | – | – | – |
|  |  | 2 | 7 | – | – | – | 18 | – | – | – |
|  |  | 3 | 12 | – | – | – | 30 | – | – | – |
| aim | bodies in space | 1 | 5 | 30 | 52 | 11,150 | 21 | 31° → 33° | 2.2 | – |
|  |  | 2 | 5 | 18 | 53 | 11,039 | 21 | 33° → 31° | 9.5 | 13 of 30 |
|  |  | 3 | 14 | 5 | 527 | 12,161 | 20 | 31° → 40° | 7.4 | 3 of 18 |
|  |  | 4 | 5 | 5 | 527 | 12,161 | 19 | 40° | 0.0 | 5 of 5 |
| futures | bodies in space | 1 | 5 | 35 | 152,380 | 2,750,476 | 37 | 34° | 0.1 | – |
|  |  | 2 | 4 | 34 | 152,380 | 2,750,476 | 36 | 34° | 0.0 | 34 of 35 |
|  |  | 3 | 5 | 21 | 124,046 | 2,325,207 | 35 | 34° | 0.7 | 19 of 34 |
| pile | bodies in space | 1 | 12 | 9 | 302 | 6,600 | 18 | 38° | 90.0 | – |
|  |  | 2 | 7 | 12 | 302 | 6,600 | 18 | 38° → 50° | 12.7 | 3 of 9 |
| questions | sheet, drawn | 1 | 0.6 | – | – | – | 3 | – | – | – |
|  |  | 2 | 4 | – | – | – | 4 | – | – | – |
|  |  | 3 | 12 | – | – | – | 5 | – | – | – |

## What the observers took from it

Each line: what works, and the rule that follows. They are candidates. A rule goes into the skill only after it has helped in a scene it was not taken from.

| Scene | Because | So |
|---|---|---|
| tower | Evening turns into day while the lens is inside the cloud, and nobody notices | Hide a change of light, scale or place behind something that stands in the picture |
| tower | Every step adds an equal sheet at one scale | Let things grow by equal units, never by scaling |
| tower | The lens hangs on the tip of the only strongly coloured line, .2 s late | Tie the lens to the one moving thing |
| swarm | The audience stands before one page before it sees all of them | Show one at full size first, then the amount |
| swarm | Something moves at every distance | Give a scene that changes scale one moving thing per scale |
| swarm | The peak is the only dark thing in a sea of lights | Give the peak the opposite brightness |
| dominoes | The piece that is hit keeps its size, familiar things shrink past it | Keep the hero's size and let known things pass behind it |
| dominoes | Blur falls and haze grows with the true size | Set blur and haze from the true size |
| dominoes | The last piece stops in the air, the cut is the crash | Stop the event just before its end and let the cut finish it |
| calendar | Equal days are seen before one bends | Show the normal state before you break it |
| calendar | Words are printed on the thing or on paper strips | Put type on a surface of the scene |
| calendar | The lens moves half a unit, the sheet does the rest | Move the lens or the thing, not both |
| selectall | The new measure and the old one stand in one frame | Show old and new measure together before you leave the old one |
| selectall | The ball is dark first, a slit of light is an event | Make the opposite of the event first |
| aim | The two lines keep their width from 10 m to a star | Keep one thing constant on screen in a ride through scales |
| aim | Only the aimed line is cold | Give the second actor the only other hue |
| pile | The shape of the place is hidden during the move and shown at the end | Reveal the place last |
| pile | The earlier end frames return in order on one object | Build the last scene from what the audience has already seen |
| office | The dull slide stands for a long time before it breaks | Give the thing that will be broken time to be believed |
| office | One small frame touches each thing before it changes | Carry one small thing through every change |
| loop | The next sheet lies small in the present one from the start | Show the next picture before you enter it, then no cut is needed |
| questions | The decisive line waits for a second | Give the decisive line a visible wait |

## Our old bridges deck beside it

| | Reference | Bridges deck before the scripts |
|---|---|---|
| Scenes with bodies in space | 9 of 13 | 3 of 7 (`film`, `stopped`, `charts`), and `chain` without a single body |
| Parts that stay from beat to beat | up to 34 of 35 | `stopped` 0 of 8, `crack` 0 of 2, `charts` 2 of 5 |
| Copies in the richest scene | 152,380 | 369 |
| Drawing steps | 18 to 24, 50 at most | 48 to 99 in the computed worlds, 4 in the flat scenes |

The last row matters for speed: our computed worlds draw two to four times as many steps as the reference.
