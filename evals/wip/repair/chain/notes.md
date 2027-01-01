# chain: repairs

The topic needs three more files among the assets of `chain`: `flaked`, `rust`, `scaled` (`models/flaked.jpg`, `models/rust.jpg`, `models/scaled.jpg`, as `crack` has them, in this order, so both scenes share one texture stack). Without them the scene stops.

## 1. Joint (beat 1): solved
- Cause: not the colour of the paint. At this grazing view the rim light, the mirror light of the sky and the line of sun of the scene itself laid a film over the steel that does not depend on its colour: paint, rust and dark lines drowned in it, and that is what reads as plastic. Second cause: the narrow side of the bar heads was wound the wrong way and thrown away, so the bars were hollow shells.
- Change: near the lens the rim light and the mirror light are turned down and the sheen takes the colour of what it lies on; the paint is made from the scans `scaled`, `flaked` and `rust` of the library: two coats, washed down by snow, chipped from the edges, rust under the blisters and below the pin, a turned ring round the eye, a dark line where nut, strap or head touches. Nut in the paint of the bars, six flat faces with their own tone and chipped edges. Warm evening light from the sun's side kept, now multiplied with the paint.
- Weak: the narrow outer side of the two heads is mostly rust; in the far chain the joints read a little browner than before.

## 2. Foot of the tower (beat 1): solved
- Cause: it is the concrete top of the pier. It was the only thing in the winter without snow, and the streaks of its sides ran over its top, so it read as a board.
- Change: snow on the top, uneven at the edge and darker round the leg, and a foot plate of dark steel under each leg. Only on this bridge and only in winter.

## 3. The fallen road (beat 2): solved
- Cause: three of the seven pieces were let sink to 6 m below the surface, the others stood out only 2 m; the piece at the tower hung at 81 degrees with its dark top to us and no light; the crusts of snow were 98 thick blocks and read as pebbles.
- Change: the fall is the same, with the same seconds. The five pieces that come loose now lean on the bed (the river is 5 m deep, a piece is 8.6 m wide) and stand 4 to 6 m out of the water, in a line from the tower to the lower right. Four of them are in the last frame, the fifth lies below its lower edge. The piece at the tower hangs from the road end, the next one from it by its edge beams and stringers, and from that the bare steel of the third down into the river. Torn ends show a step of pale concrete, the dark break and the reinforcement; cracks run across the slabs as breaks, no longer as curls. Foam at every waterline and where things went in, rings in the streaks of the water itself, 35 flat crusts of snow in place of 98 blocks. The wreck alone gets light from two sides, lilac from the open sky and warm from the town, and it comes with the lamps.
- Changed against the script: J5 hangs, it does not fall; its car slides off and goes in at the old second of its splash (5.2 s), so sound and splash still fit. J0 to J2 stay above the water. Hangers of the hanging pieces swing down and hang, they no longer sink in the air.
- Weak: the masts of two lamps stand out of the water as black stumps; the deck is seen from its top, so its real thickness shows only at the torn ends.

## 4. The riveted plate (beat 3): solved
- Cause: the geometry was nearly right (front of the chord and back of the plate 6 mm apart), but the packing behind the plate was 7 percent smaller and left a light gap at the right, the plate hung 15 cm below the chord, was almost white from rim light and torch, and nothing was behind the members.
- Change: the plate ends just below the chord, its packing reaches its edge and touches the members; chord, post and diagonals get a dark line along the outline of the plate; a second plate lies on the back of the same members, riveted, seen above the chord; the next nodes have the pair as well. Same blue paint as the truss, matt, chipped from the edge, thin runs under the rivets, worn steel at the rim. Near the lens the members carry the same paint with worn edges; farther away the truss is as it was.
- Weak: the rivet heads near the torch stay bright.

## Numbers
Load, triangles of all passes, old and new: 1:6 2,234,336 and 2,244,352 (+0.4 %); 2:7 2,345,266 and 2,340,036 (-0.2 %); 3:8 1,201,666 and 1,209,138 (+0.6 %). Motion, peak of beats 1, 2, 3: old 0.458, 0.645, 0.817, new 0.484, 0.666, 0.814; main action over after 2.5, 4.3, 3.8 s as before; no flash, every beat with its main action, 30 effects fit the picture. Load was measured before the last two changes, which touch only colours in the shaders.

## Rule for the skill
Steel near the lens reads as toy plastic when most of its brightness does not depend on its colour. At a grazing view rim light, sky mirror and any line of light a scene adds itself lie over the surface as a film: every chip, rust run and dark seam disappears in it, and a better texture changes nothing. So first turn `rimK` down to about .15 and `dull` up to about .65 within 10 m of the lens, let added light be multiplied by `base`, then give the paint back the brightness it lost. Only then work on rust. Let the change fade out with the distance (`smoothstep(9., 30., dist)`), otherwise the far copies of the same part turn black.

Second, for everything that falls: what came down has to add up at the end. Count the pieces in the last frame; if most of them are missing, the picture says "gone" and not "fallen".
