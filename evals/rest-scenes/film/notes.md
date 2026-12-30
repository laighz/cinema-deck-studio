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
