# The rebuild test

Question: does a script hold everything a picture needs? An observer writes down a scene of the reference. A builder who has never seen the reference, its source or our analyses gets only that text and the skill. Then both films are laid side by side. Whatever differs is either missing in the text, ignored by the builder, or impossible with the kit.

The builder is the smaller model on purpose. A stronger one fills gaps by itself and hides them. Every round starts with a new builder. The rebuilds are test material, they stay in `out/rebuild/` and never go into a deck.

## Rounds

| Round | Scene | Result |
|---|---|---|
| 1 | boat, futures | Right things in the right order. Hull brown instead of white, chain three times too thick, flat sea, the bare tree a stump with five arms, ceiling a white grid behind the words |
| 2 | boat, futures | Sizes and lens right. Tree lost before a bright background, mountains as cones, houses as a carpet, sea green like bottle glass |
| 3 | boat, futures | Composition, timing, both halves of the split world and the underwater picture stand. Left over: see below |

## Rules that came out of it

Every rule below was a visible fault in one round and is gone in a later one. The pictures show the original, the rebuild before the rule and the rebuild after it.

**1. Colours belong to a thing, one for the light side and one for the shade.** "White paper" was built as brown paper in the shade. Now every row of the frame table has two colours, and `script.mjs compare` measures them in the running scene.

![original, before, after](rebuild/colours.jpg)

**2. The numbers are checked against each other.** Lens, place, size and box in the picture were written by eye and did not fit together, so every builder believed another one of them. Now `script.mjs check` projects the plan through the lens and names every thing that would not stand where the frame table has it.

![original, before, after](rebuild/sums.jpg)

**3. Say what stands directly behind the hero, and in which colour.** The script described the tree and the glass case, not the dark wall behind them. The builder put the tree before bright haze and it was gone. Now the rows have to fill the whole picture, and the checker warns when the hero has the colour of its ground.

![original, before, after](rebuild/behind-the-hero.jpg)

**4. A crest is a line.** "Snow mountains, 7 to 24 m high" became a row of cones. Four to six points of the ridge became a mountain range.

![original, before, after](rebuild/crest.jpg)

**5. Many of one kind need four things:** the size of one, how they group, what stands between them, how much stays free. "390 houses on the slope" became a carpet. It is better now, not good: the groups are too regular and the wood between them too thin.

![original, before, after](rebuild/many.jpg)

**6. Name what a model must have, and look at it alone.** "A library tree without leaves" became a trunk with five fat arms. "It needs twigs; look at the wood alone in close-up" became a tree.

![original, before, after](rebuild/model.jpg)

**7. A wanted line break belongs to the caption.** Three builders out of three broke "Same beds, same / rain, half the water." The checker now knows the width of every letter, and ` / ` marks the break. Four sizes in our own scripts were wrong by a fifth to a half.

## What the kit could not do

| Missing | Now |
|---|---|
| The camera table could only be built with one key per beat, so every builder wrote a camera of their own | `kit.track` takes the table row for row |
| A sea with a long swell, a trough in front of the lens, haze over far water | `swell`, `trough`, `mist` |
| Looking into the water from above: the sea under dark clouds was a black sheet | `through: true` shows bed, rocks and chain bent by the waves, the water shines in its own colour |
| Glitter was always a narrow column | `glitter`, `sparks` |
| A crown against the sun turned black | `airy` |
| The sun was a disc in the sky and lit nothing around it | `kit.glare`, on by default in painted worlds |

![the sea: original, rebuild of round 3, the same scene with the new water](rebuild/water.jpg)

![the tree: original, rebuild of round 3 with glare and airy crown](rebuild/tree.jpg)

## Open deviations

- **Boat.** The great wave behind the boat at second 3 of the last beat; a fountain of spray around the hull instead of a sheet to one side; no calm water and no bright edge where the hull meets the sea.
- **Futures.** The leaves of the library tree are coarser than the crown of the reference; the houses stand too regularly; flowers in the lawn hardly show.
