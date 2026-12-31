# film: notes of the builder

Order: `docs/handoff/REST-SCENES.md`, scene 4. Glass drying house, bright morning. 1 unit = 1 m.

## Plan of the parts
- Sun straight ahead of the lens, 17° right, 25° high, behind the film. One light question for all: `hallSun(p)` = `freeSun(p)` (edge of a cloud on the floor along the rays, plus one ray that always gets through) × `filmLight(p)` (what the film lets through).
- `sheet`: all 18,000 pictures drawn once, small, in one texture. Far strips and the floor read it, near strips draw their pictures on the spot.
- `tint`: a picture of the floor (15 × 48 m), once per frame: for every spot the ray to the sun is followed through eight ranks of film. Coloured, blurred by the distance, moving with the strips. Floor, haze and things ask it.
- Models: ladder, table, mug (CC BY), baskets, tins, stool, planter, plant, watering can, magnifier. No library file for "rolling ladder", so the ladder stands on a cart of kit planks.

## Pass 1: places and light
- First render at once near the wanted picture: blue glass vault, white words on it, sun half behind the film. Weak: film too small to read (pictures 11 px high at 10 m), floor full of brown shadow lines instead of coloured light, ladder black and too near to the words, table bare, no plants, haze eats the colours.
- Film made larger: 500 strips of 36 pictures (18,000) instead of 375 × 48; strip 24 cm wide, picture 18 × 12 cm. The count of pictures is the fact, the count of strips is mine.

## Pass 2 and 3: things, colour, both other beats
- The hall stands in all three beats, only the edge of the cloud (`edge.pEdge`) and `hours()` for haze, sky and shade change.
- Coloured light: the product of all strips on the ray was brown shadow. Now the colour of the nearest strips counts (weight exp(-0.9 n)), more strips only darken a little. The boards lose their honey where coloured light lies, else blue turns grey.
- Beat 3: strips right beside the found picture made the words unreadable. Three places next to it are left empty, those strips hang in the last rank instead (count stays 500).
- Blur of the lens: 32 samples over thin bars gave a woven pattern. `softer(d)` widens the pixel of strips, bars and boards by the blur they will get, so the blur has nothing fine to alias. Reusable.
- In the shade of the cloud film loses half of its colour (`dull`), so the picture with the ray is the only strong colour.

## Round 2: after the coordinator's look (pass 3)
- Beat 1 was a blurred nothing: aperture .22 instead of 1, a gap in the cloud (`edge.pGap`, an ellipse on the floor along the rays) puts sun on the boards behind the ladder, ladder and basket moved where the lens of beat 1 sees them.
- Strips: 105 of 30, 290 of 36, 105 of 42 pictures (sum 18,000), three widths of gaps (offset of a third of the columns), one in twelve turned, the group around z = -5.4 swings by itself (`dr` in `swing`).
- Floor: `tint` now 320 × 768, two neighbours in every rank, blur grows with the way of the light, every board reads the light a little elsewhere: patches that break at the joints, no fan of stripes.
- Light desk (slanted, lit from within) with film and the magnifier on it, mug with steam, tins. In beat 3 a runner on the rail pulls the magnifier up by its cord and takes it down the hall (`RUN3`, `SWAY`, `LIE`): it comes by action.
- Beat 3: the cloud has a far end (`pFar`), so the last ranks and the boards behind stay in the sun. Its shade was raised.
- Three shafts (`shaft()`), camera-facing bands along the rays of the sun; `kit.beams` greyed the whole sky.
- Measured (beat 2): 0.94 M triangles, 44 draw calls in the picture before the desk came in.

## Round 3 (pass 4: light and type)
- Words of beat 2: figure 186 instead of 210 px and 8 px higher, so the source line stands on sky; bars of the glass close to the colour of the sky, iron darker than the air behind it, scrim .75.
- Lanes: `lane(x, z)` works in screen coordinates of beat 2 and leaves out strips in two and a half lanes up to z = -13.5, so one sees trees and depth. Behind the picture with the crack seven more places are empty (calm ground and warm depth in beat 3).
- Number of strips is whatever the places give; the lengths (30, 36, 42) are dealt out so that the sum is exactly 18,000. The scene throws an error if it is not.
- First strip: `body()` (web in shade, light upper flange), low sun and streaks in its sky, glitter, scratches, dust specks, a bright line on both edges.

## Pass 5: movement, cut, cost
**Events.** Beat 1: the film is pulled down by four pictures, a tick each. Beat 2: the sun runs down the hall while the lens steps back. Beat 3: the cloud comes back, the magnifier rises from the light desk, runs down the hall on its cord ahead of the lens, passes the crack once and stops over it.
**Cut.** Tried in a deck of two scenes with `chain` in front of it (state of 30 December): the last frame shrinks onto the middle picture of the strip and fades into it. Its plane is as wide as the picture (18.2 × 10.2 cm), with 12.3 cm height it lay over the holes of the film. The cut into the next scene is not tried.

**Triangles**, counted at the end of every beat, all passes of one running frame:

| Pass | before | now |
|---|---|---|
| picture | 0.93 to 0.94 M | 0.66 / 0.67 / 0.66 M (42 / 52 / 42 draw calls) |
| shadows | 0.87 M | 0.26 M |
| mirror of the floor | 0.91 M | 0.19 M |
| one of the six small pictures for metal and glass, while a beat moves | 0.93 M | 0.04 M |
| sum | 3.65 M | 1.15 / 1.16 / 1.15 M |

Five heaviest parts in the picture: garden trees 121,000 · planters 89,000 · hills 88,000 · half-far trees 59,000 · shrubs 53,000. Then pots 48,000, hedge 40,000, all the film 24,000.
What was done: `seen(x, z, wide)` / `kept(list, wide)` leave out copies that no row of the camera ever shows (tested every tenth of a second, up to 2 : 1); garden without shadow, mirror and probe; two pots 24 and 30 m away are plain clay pots with a shrub. Nothing of it is to be seen: the frames differ in single leaves (mean difference under 1 of 255), because copies vary by their number in the list. No tree in the picture is under 25 pixels high except the hills, which are `lump` already.
**Speed on a real graphics card is not measured.** Not in the triangle count: the shader of the strips draws the near pictures anew for every pixel, and `tint` (320 × 768, up to 16 lookups) runs every frame.

**Checks on the final build**: see the end of this file.

## Reusable
- `freeSun` / `pEdge`, `pFar`, `pGap`, `pRay`: a cloud as an edge on the floor along the rays, with a far end, a gap and one ray that stays; every material reads it through `pattern`.
- `shine` → `tint` → `filmLight`: light that has gone through hanging things, as a small picture of the floor.
- `softer(d)`: thin bars and small pictures read a coarser level by the blur the lens will give them, so the blur weaves no pattern.
- `sheet` / `small`: every picture once in one texture, far copies read it, near ones draw it exactly.
- `lane(x, z)`: gaps in a crowd that are gaps in the picture, not in the plan.
- `seen` / `kept`: leaves out what no camera row shows. Worth having in the kit.
- `shaft`: one visible band of light along the rays, without a volume pass.
- `eye`: glass of a magnifier that draws the thing behind it again, larger; clear while it flies.
- `rope`: a cord from two ends and one point between, slack to tight.

## Weak spots, worst first
1. The top of the table and the stool are almost white in the low sun, the wood is hard to see.
2. Rolled film in the baskets looks like plain cylinders, the wicker is noisy from afar.
3. The crack picture is pale and lies still behind the glass; in the blur of beat 3 a faint weave is left between the strips.
4. Colours on the floor are soft now, mostly honey and coral, little blue.
