# How selectall is built

Read in the code unless marked **measured** (frames, renders with a term switched off) or **suspected**.

**The trick:** three computed pictures (globe, sun, shells of sheets) are lit only by what they show; the rest stays black.

## Drawing order

| Step | What | Size | Hands on |
|---|---|---|---|
| at load | clouds, storms, relief in one map 4,096 × 2,048; table of the holes in the shells | own | read later |
| 1 | stars, sun disc, flames, corona | full | background |
| 2 | far half of the shells, then the near half, sorted, no depth | full | sheets |
| 3 | holes unfolded into a square map (384); haze marched through it, blurred twice | half | light in air |
| 4 | picture smeared towards the sun, 14 copies, then again | quarter | long rays |
| 5 | haze and rays added | full | |
| 6 | globe with its air, then trails | full | |
| 7 | glow, grade, words | six halvings | |

`scheme.md` gives computed planets 30 to 50 steps. Counted: 19 and 18 with the globe, 30 only with the shells.

## Surfaces

### Globe by night
Ray against sphere, no mesh.

| Layer | Size | Strength and what it follows |
|---|---|---|
| Sea, land | coast map, 4,096 px | sea blue-black, a third of the land |
| Tone of the land | 370 km | cold grey to brown, 1 : 2.5 |
| Relief | six octaves from 190 km | brightness × .3 to 1.55, normal stays smooth |
| Moonlight | whole | from the upper left behind the lens, 3 % floor |
| Air | rim | takes light away, adds a trace of blue |

**Clouds.** The ground of the noise is *twisted* round six centres before it is read (half a turn in the middle, nothing after 6 to 9°). Live on top: three finer noises (24, 10, 4 km) that work **only where cloud already is**, so edges fray and clear sky stays clear. Side light: the cloud is read again 60 km towards the moon; the difference is the lit and the dark flank.

**Towns.** A density map, orange to pale amber, plus a copy blurred over 50 km as haze above each town. A cloud hides 80 % and shines from below in the colour of that town. A pattern of points (2 km cells) takes over only when a pixel covers less than 1.4 km.

**Rim.** 9 to 15 steps through air that thins 2.7 times every 17 km (twice the real height, to be seen). The sun stands *behind* the globe (143° to 180° from the lens). That alone gives the row blue, white, orange, red.

### Cover of panes (two thirds of the disc in beat 2)
66 flat grids laid on the globe. Gaps after 32 panes (3 to 4 % of the block), after 8 (5 to 7 %), after each (26 to 31 %). Each block of 8 × 8 has its own brightness (.45 to 1.5) and shimmer; dim ones are blue, bright ones white. Gaps are **averaged over the pixel by formula**.

### Sun (30 to 60 % of the height)
One brightness is summed, then one ramp laid over it: dark red, orange, pale yellow.

| Layer | Cells per radius | Share |
|---|---|---|
| patches | 2.3 and 5 | .75 |
| net | 17 | .22 |
| threads, ground pushed by a broad warp | 40 | .20, plus .35 where patches are bright |
| grains | 62, 128 | .38, finest fades first |
| spots in two belts | seven groups | minus 88 %, frayed ring, bright field round it |

Edge: a tenth of the brightness, orange, last pixels a thin hem. Outside: five loops of flame, corona as noise over angle and distance with the distance squeezed 30 times, so patches become streamers.

### Shells round the sun
203,000 sheets at 1.62, 1.86 and 2.16 sun radii, blocks of 16 × 16, **three tenths of the blocks missing**. A sheet covers 97 % of its place; the lit shell behind shines through the rest as a fine net. (The script calls every sheet a mesh. Wrong: sheets are closed.) Sun side warm white; outer side dark red as if hot, innermost seven times the outermost. Shade: a ray from the centre keeps its direction, so one look into the table of holes is an exact shadow.

## Bodies and copies
- A sheet is one point, turned by the pixel program into a tilted rectangle with soft edges. Seen edge on it fades and never gets thinner than a sixth of a pixel.
- Blocks fly as blocks, in lanes, 3.4 s, equator first, rolling until they land.
- 40 thin trails with a bright head. Stars: many faint, few bright (chance to the tenth power).

## Light and air
- Haze between the shells is marched in steps even **in the angle seen from the sun**, so they crowd near the light. Farther out a coarser copy of the hole map is read: beams soften on their way.
- Slit: a plane through the sun, about 6° steep (**measured** 7), 2 % wide; sheets near it turn edge on.
- Grade: film curve, contrast 1.07, saturation 1.08, corners .22, grain .03. Glow .75 at the globe, .2 at the naked sun, .8 with the shells.

## Lens and time
- The lens never turns to the thing. The picture is shifted, so the globe stays a circle at x = 72 %.
- Distance runs evenly in its **logarithm**, a factor of 100 in 4 s, with a stop at the eclipse. Sun and globe have separate size curves and never share a space.
- Never still: globe and shells turn, the sun grows 4.5 % in 40 s.

## Sound
A glassy shimmer at every doubling, each louder, 9 % higher and from another side: the ear gets the curve first. Boom at eclipse and slit.

## What it costs, and how it stays cheap
Dear noise is baked, each world computed only in its beat. One table says which sheet exists, who shades whom, where a beam passes.

## Take away and look

| Switched off | What happened | Carries? |
|---|---|---|
| *Globe:* light through the air | blue and red band gone, a green line left; the globe is a sticker | yes |
| relief and tones of the land | brown void between the towns, a quarter darker | yes |
| fine live noise of the clouds | stirred cream, out of focus | yes |
| side light of the clouds | flat grey mash, the spiral closes up | yes |
| haze above towns; point pattern | hardly seen; nothing at this distance | no |
| *Panes:* averaging of the gaps | moiré waves over the whole globe | most |
| the two wide gaps | white tiles, size no longer readable | yes |
| tone per block | an even bathroom wall | yes |
| *Sun:* large patches | even orange peel | yes |
| net and threads | blurred cloud | yes |
| warp of the threads; dark edge; spots | honeycomb; flatter; two landmarks less | a little |
| corona streamers | a clean airbrushed glow | yes |
| *Shells:* missing blocks | **all** beams gone, a dark ball with one bar | most |
| haze | beams end near the ball, picture a third darker | yes |
| shade of inner shells | the outer shell shines like foil, the slit loses | yes |
| red heat | a grey ball, no temperature | yes |
| smeared rays; dust pattern; glow | white core shrinks; hardly seen | little |

## Techniques to take over

**1. A pattern that turns into tone.**
*When:* "The grid flickers and makes waves when it gets small."
*How:* 1. Write the pattern as gap widths, no picture. 2. Ask how much of the pattern one pixel covers, per direction. 3. Work out the covered share of the gap exactly. 4. Mix by it, no threshold. 5. Keep the wide gaps longest.
*Without it:* moiré, and an eighth of the light lost.
*Kit:* half: `seam()` keeps single lines clean, nothing averages a whole grid.

**2. Order in three steps.**
*When:* "Thousands of copies look like wallpaper."
*How:* 1. A gap after each, a clear one after 8, a wide one after 32. 2. One brightness per block of 8 × 8, 1 : 3. 3. Dim blocks bluer, bright ones whiter. 4. Blocks move and appear as blocks.
*Without it:* bathroom tiles.
*Kit:* `kit.prints` places copies; block tone and nested gaps are missing.

**3. The light stands behind.**
*When:* "My planet looks like a sticker."
*How:* 1. Sun 140° to 180° from the lens. 2. Let its light pass a thin shell of air, short waves lost first. 3. Shell twice too high. 4. Leave the body nearly black. 5. Stop the lens where the sun just hides.
*Without it:* a disc with an outline.
*Kit:* the world `planet` does it; missing for scenes with kit objects.

**4. Clouds that were stirred, then torn.**
*When:* "Clouds look like fog or like cotton."
*How:* 1. Twist the ground round a few centres. 2. Read broad noise there. 3. Add fine noise only where cloud is. 4. Read it a second time a step towards the light; the difference is the relief. 5. Light from below where something shines.
*Without it:* cream or mash.
*Kit:* half: `planet` has torn clouds and a slight swirl; storm centres and light from below are missing.

**5. Fire from one sum.**
*When:* "The sun is an orange ball."
*How:* 1. Big patches first, three quarters of the contrast. 2. Folded noise as net and threads, pushed by a warp. 3. Finest threads only in bright patches. 4. One ramp at the very end. 5. Few dark spots with a bright field. 6. Streamers outside: noise squeezed along the radius. 7. Glow *down*.
*Without it:* orange peel in an airbrushed halo.
*Kit:* missing.

**6. Holes make the light.**
*When:* "The rays look pasted on."
*How:* 1. Put the lamp inside a body with holes. 2. Leave out whole blocks, about 30 %, by a table. 3. Use the same table for sheets, shade and air. 4. March the air in equal angles seen from the lamp. 5. Soften with distance. 6. One long slit, slightly tilted, as the event.
*Without it:* a dark ball, or foil.
*Kit:* half: `kit.beams` and `pattern` share one question for sun from outside; a lamp inside a shell with holes is missing.

**7. Zoom by factors.**
*When:* "The ride out starts wild and ends in a crawl."
*How:* 1. Move the logarithm of the distance. 2. One stop where bodies cover each other. 3. Give each body its own size curve. 4. Shift the picture, do not turn the lens.
*Without it:* suspected: a jump, then nothing.
*Kit:* missing; `kit.track` moves in metres.
