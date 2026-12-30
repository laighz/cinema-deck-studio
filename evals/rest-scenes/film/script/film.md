# film

**Claim:** The crack was on film for two years and nobody knew: less than one second in five hours showed it.
**Style:** Painted, not a photograph: soft shapes, a little blocky, warm sun against blue shade, haze that takes the far end of the hall. The film glows like stained glass in few colours (cream, honey, rust, turquoise, sky blue). The iron is darker than the air behind it, the leaves are real leaves.
**Place:** An old drying house in a garden, all pale iron ribs and glass, on a bright morning. Five hours of film hang from its rails like washing: strip behind strip, 470 of them, 18,000 pictures in all, with an aisle in the middle. Everything stands there from the first second. A cloud lies over the hall at first, with one gap that lets sun on the boards; it goes in beat 2 and a second one comes in beat 3.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. The floor lies at y = 0. The film is larger than real film, 24 cm wide, so that one can see pictures from the last row. In this script "picture" is always one picture of the film; what the audience sees is "the screen".

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| film strips | -6.9 to 6.9, 0.3, -36.8 to 1.6 | 0.24 × 5.8 × 0.01 | 470 pieces, hung from y 6.1. To the right of the aisle up to 13 in a rank, 47.5 cm apart from x = 1.05 on, a rank every 1.6 m from z = 1.6 to z = -36.8; to the left the same from x = -1 on, but only from z = -16 on. In groups of three, so that there are three widths of gaps. Two and a half lanes are left free at the right down to z = -13.5, and seven places behind the picture with the crack |
| first strip | 1.05, 1.15, 0 | 0.24 × 5 × 0.01 | the nearest one, exactly in its place, flat, its face towards +z |
| picture with the crack | -1, 2.52, -16 | 0.182 × 0.123 × 0.01 | on the first strip left of the aisle, in the first rank there, the 26th picture from the top; its middle is at y 2.583. This strip hangs exactly in its place too, flat, not twisted |
| rails | 0, 6.15, -36.8 to 1.6 | 14 × 0.05 × 0.05 | one iron bar across the hall over every rank; every strip hangs on it from a clip. One more runs down the hall over x = -1, at y 6.3: the runner of the magnifier goes on it |
| ribs | 0, 0, -38 to 10 | 15 × 10.6 × 0.2 | thirteen arches, one every 4 m: 4.2 m of wall, then a round vault, its top at y 10.6. Seven long bars tie them together |
| glass | 0, 0.8, -38 to 10 | 15 × 9.8 × 48 | panes 1 m long and 0.8 m high between the ribs, thin bars between them; the far end is closed by a wall of glass with bars like a fan. Below it a low wall of pale stone, 0.8 high |
| roof flap | 3.5, 9.85, -31 | 1.6 × 0.3 × 1.6 | one pane of the roof, open, tilted by 35° |
| floor | 0, -0.1, -38 to 10 | 15 × 0.1 × 48 | boards 16 cm wide that run down the hall |
| ladder | -2.2, 0, -8.6 | 1.5 × 2.7 × 1.9 | step ladder on a low wooden cart with four wheels, turned by 25° |
| light table | -2.95, 0, 2 | 2.5 × 1.2 × 0.9 | long wooden table; on it a slanted light desk 1.16 m wide, its glass 0.6 m deep and tilted by 27° towards us, with three pieces of film on it |
| mug | -1.93, 0.86, 2 | 0.2 × 0.15 × 0.15 | yellow enamel, on the right end of the table |
| baskets | -5.2 to -0.1, 0, -8.6 to -3.1 | 0.7 × 0.4 × 0.5 | three with rolled film in them |
| plants | -7 to 7, 0, -37 to 2.5 | 0.7 × 1.4 × 0.7 | planters and pots along both walls, 24 at the left, 13 at the right, 6 pots, with gaps |
| creeper | -7.3, 0, -10 to -2 | 0.6 × 4.1 × 0.6 | on three ribs of the left side, from the floor to the eave, and along the eave between two of them |
| garden | -60 to 60, 0, -120 to 20 | 7 | outside the glass: lawn, 60 trees in groups, a hedge, two rows of wooded hills behind them |
| sun | 290, 422, -870 | 18 | direction only: 17° to the right of the aisle, 25° high |
| magnifier | -1, 2.41, -15.93 | 0.36 × 0.72 × 0.05 | its last place, 7 cm in front of the film, its handle upwards on a red cord from the rail; the middle of its glass is at -1, 2.583, the radius of the glass 0.17. In beats 1 and 2 it lies on the light desk at -3, 1.1, 2 with its glass over a piece of film |
| light on the steel | 1.05, 2.12, 0.004 | 0.182 × 0.123 × 0.01 | exactly on the 29th picture of the first strip |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| film strips | flat, real film | bent bands, one shader for all (`kit.shader`): it draws picture number n of the film on the spot, the holes, the brown base, and how much sun comes through; far ones read a sheet with all pictures | 470 strips: 50 of 30 pictures, 190 of 36 and 230 of 42, 18,000 in all, one for every second. Picture 18.2 × 12.3 cm, one every 13.4; four holes for every picture along both edges. Every strip takes its own turn, one in eight is turned by up to 80°; it swings from the clip like washing, 12 cm at its foot, once in 4 to 6 s, in gusts that run down the hall; the group 11 m in front of us swings by itself in the draught, 17 cm. In every picture thin white corner marks and in the upper left a red dot: marks of a camera that records | The hero. Five hours of film as a wood of light: only this way one feels how much there was to look through | one strip in front of us, the others in shade |
| first strip | flat, real film | the same shader, with more in it: shade under the flanges of the steel, a low sun in the sky, scratches, dust, a bright line on both edges | 1; evening sky, a steel beam with rivets and rust, a brace, a river below. Pulled down are its pictures and its holes, a shift in the shader | One strip at reading distance explains all the others: these are pictures, one after the other | stays behind when the lens flies on |
| picture with the crack | flat, real film | the same shader, one picture of its own | 1; a light grey beam, half as high as the picture, across a khaki river seen from above; right of its middle broken from the upper edge almost to the lower one: a black gap with rust on both sides. Its neighbours on the strip are grey beams over the same river | What everybody looks for. It hangs there from the first second, one of 18,000 | in the magnifier, the only picture in the sun |
| coloured light | light | the strips seen from the floor along the rays of the sun, drawn into a small picture of the floor every frame (`tint`), soft by the way the light has gone; every board reads it a little elsewhere | wide soft patches of honey, coral, turquoise and blue on the boards, broken at the joints | Says that sun goes through the film, and turns an empty floor into the second picture of the scene | gone in beat 3 with the sun, but for the far end |
| ribs | solid | plain iron of the kit (`living.bars`) along a computed arch | 13 arches with two flanges and lattice, 7 long bars; pale grey-green paint, 20 cm deep | The bones of the hall. They give the depth its rhythm, each one paler than the one before | stay |
| glass | solid | one shader on the inside of the vault: thin bars, panes with a tone of their own, moss in the corners, streaks | 48 m; every pane up to 8 % lighter or darker than the next, a tenth of them milky | Holds the blue sky above the words and keeps it calm | stays |
| roof flap | solid | the same bars, one pane with a frame, a rod | 1 | Explains the draught that moves the film, and lets the last ray in | stays open |
| rails | solid | plain bars and clips of the kit | 20, dark iron, 5 cm; a clip on every strip | Film has to hang on something | stay |
| floor | solid | one shader: boards with their own tones, joints, nails, wear along the aisle, a soft mirror | 94 boards side by side, each 3 to 5 m long | Carries the coloured light; it leads down the aisle | leaves by camera |
x
| light table | solid | `table` of the library (CC0), on it a slanted light desk of the kit with a glowing glass, three pieces of film, three tins `can`, a stool | 1 | The place where somebody works, and it is still switched on. The magnifier comes from here | leaves by camera |
| mug | solid | `mug` of the library, yellow enamel (CC BY), steam from `living.smoke` | 1; the steam rises 50 cm | Whoever works here has left a minute ago | leaves by camera |
| baskets | solid | `basket` of the library (CC0) with rolled film from the kit | 3 | Like washing: the next strips to hang up | leave by camera |
x
| creeper | solid | leaves of the kit on two ribs, grown along the arch | 5,000 leaves of 9 cm | The garden comes in. It frames the picture at the left | stays |
| garden | solid | `living.foliage` with real leaves, `living.lump` for the hills, a lawn | 60 trees 5 to 9 m high, 2 rows of hills | The world outside, bright and awake; what one sees through old glass | stays |
| haze | air | the air of the kit (`living.air`), one for all things | blue-grey away from the sun, warm towards it: a tenth after 5 m, a third after 18 m, two thirds after 45 m | Layers: every rank is paler than the one before | stays |
| sun | light | the painted sky of the kit (`living.dome`) and its glow | a disc of 1°, round it a glow: white at 2° from its middle, cream #f7eee0 at 6°, gone at 16° | Stands behind the film and makes it shine | behind a cloud in beat 3 |
| magnifier | solid | `magnifier` of the library (CC0, a scan) with a round glass of its own that draws the same film 1.9 times as large, bent a little at the rim, on a red cord to a runner on the rail | 1; black ring, 36 cm across, with a round handle | The one tool the job needed. Without it the crack is half a per cent of the screen wide, and nobody in the last row sees it | hangs in front of the picture |
| shafts | light | three soft bands along the rays of the sun, always turned to the lens (`shaft`), dust in them | 3, 0.8 to 1.7 m wide | One sees that the sun comes through gaps in the film | gone in beat 3 with the sun |
| light on the steel | light | the last frame of the scene before, still alive, on a small plane (`kit.portal`); nothing to build | 1, as large as one picture of the first strip | What was a flashlight on a bridge is now only one picture in a long film | faded into the film at 3.2 s |

What is on the pictures. The strips are counted rank by rank from the front, in every rank from left to right.

| What | Rule | Values |
|---|---|---|
| Shot | 12 pictures that look alike, then a new one; from picture to picture the steel moves on in one direction | 1,500 shots of six kinds: beam across, node with plate, truss against the sky, pier from above, cables, deck from below |
| Steel | grey-blue with brown rust, lit from the upper left, rivets along the edges | #8f9ba8 #5c6a78, rust #a8623a |
| Sky | five skies, two or three strips in a row have the same one, one shot in three another | evening #f4c877 #fbe7b4, blue #6fb4dc #cfe6ee, turquoise #58b2b4 #cfe9dc, rose #e59a78 #f8dcb8, grey #b9c3c8 #e4e6e0 |
| River | short level strokes | #6f8f92, #8a7a5a in the evening |

## Life

**Here:** Somebody hangs up film in this house and has just gone out: the light table is on, the mug steams, the ladder stands where the next strip goes, the flap in the roof is open and lets the draught in.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | first strip | trembles on its spool, 1 cm, once in 3 s, dust glitters in its light | 1 |
| front | mug | its steam rises 50 cm and leans with the draught to the right, 5 s for a puff | 2 |
| front | magnifier | still turns a little on its cord, 2°, once in 5 s | 3 |
| middle | film strips | swing like washing, 12 cm at the foot, once in 4 to 6 s, in gusts that run down the hall | all |
| middle | coloured light | wanders over the boards with the strips, 20 cm to and fro, once in 4 to 6 s | 2 |
| back | garden | 60 crowns lean 10 cm in the same wind, once in 5 s, their leaves flicker through the glass | all |

## Beat 1 · 6 s · "In May 2019 a drone filmed a bridge in Memphis."

### Says
The last frame of the scene before, a round light on dark steel, shrinks into a small picture on a strip of film. A drone has filmed a bridge, very close, one picture for every second. Steel, rust, water, sky: nothing strange in it.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| light on the steel, first | 0–100 | 0–100 | #fff0c8 #4a4038 | the last frame of the scene before: a warm round light on a steel plate, still as large as the screen |
| first strip | 55–98 | 0–100 | #fbe7b4 #4a2c1c | the sun shines through it. Its middle picture fills x 60 to 92, y 29 to 71; the ones above and below are cut by the edges. In every picture: cream sky, a grey beam that rises to the right, #8f9ba8 with rust #a8623a, a brace, a strip of river, white corners, a red dot. Beside the pictures the brown base with bright holes |
| glass | 0–55 | 0–56 | #6d95c4 #2f5688 | the vault of the hall, far out of focus: calm blue with the soft paler bands of the ribs, the ground for the words |
| garden | 0–24 | 40–60 | #8fa86a #3d5a4a | through the glass at the left: soft green balls of light |
| film strips | 0–55 | 17–66 | #b49a78 #46556a | the left block, 16 m away, in the shade of the cloud, dull and soft; at x 46 to 55 the ranks behind the first strip, warmer |
| floor | 0–55 | 62–100 | #7d7a7c #3a4050 | boards in blue shade, out of focus, a first warm patch at x 40 to 55 |
| ladder | 0–5 | 0–100 | #4d4a50 #23262f | the edge of it, dark and soft, cut by the left edge |
| caption | 5–49 | 10–39 | #fbf7ef | on the blue glass |
First frame = last frame of the scene before. The eye goes to the strip in the sun and waits for what comes down; the hall behind it is too soft to compete.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.4 m | 0–100 | The first strip, every grain of the film to be seen |
| Middle | 2 to 6 m | 0–100 | Edges of the next strips, the ladder, soft |
| Back | 16 to 40 m | 17–66 | The left block, the ribs, the far end in haze |
| Outside | 45 m and more | 0–60 | Garden and sky behind the glass |

### Ground
We stand between hanging film; in front of us film from the upper to the lower edge. The floor shows only at the left, y 62 to 100: boards in soft blue shade that run away to the far end.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.862, 2.17, 0.575 | 0.892, 2.18, 0 | 34° |
| 5.1 | 0.87, 2.17, 0.55 | 0.897, 2.18, 0 | 34° |
| 6 | 0.87, 2.17, 0.55 | 0.897, 2.18, 0 | 34° |
Two hands from the strip, which stands in the right half. It creeps 2 cm nearer. Sharp: the first strip; everything behind it melts.

### Light and air
A cloud lies over the hall, only its edge is already free: the sun stands behind the first strip and shines through it, warm white #fbe7b4, and through the upper pictures of the next ranks. The hall behind lies in soft blue shade, #6d95c4 in the glass, #46556a on the film. A glow lies round every bright picture. Lightest #fff6dc in the holes of the film, darkest #2a1a12 on the base of the film.

### Seconds
| s | What happens |
|---|---|
| 0–2.6 | The cut (portal-in): the last frame of the scene before shrinks onto the middle picture of the first strip, corner on corner, round it the hall appears |
| 2–3.2 | It pales, and the picture of the drone comes up in its place |
| 2.5–4.9 | Event: the film is pulled down by four pictures, jerk by jerk: each one moves for .3 s, then stands for .3 s, with a tick in the middle of the move |
| 2.7–4.9 | The caption rises, word by word |
| from 5.1 | Everything stands. The strip trembles, dust drifts, strips far behind swing softly |

### Things
- film strips: stay, in shade, all but the first
- first strip: moves, four pictures down
- picture with the crack: stays, one of the soft ones far left
- glass, ribs, rails, roof flap, floor, garden, haze, sun: stay
- ladder, light table, mug, baskets, plants, creeper: stay
- magnifier: stays, over the aisle at the first left rank, too small and soft to be seen
- coloured light: stays, a first patch on the boards
- light on the steel: leaves by the cut, faded into the film at 3.2 s

### Words and sound
Caption x 6, y 10–33, 76 px, three lines up to 42 % wide, "In May 2019 a", "drone filmed a", "bridge in Memphis."; under it the source line "Arkansas Department of Transportation, 2021", 28 px, y 36–39. White on the blue glass. Sound: a clockwork music, quiet, begins with the cut; one `tick` with every picture, at 2.7, 3.3, 3.9 and 4.5 s.

### Not like this
A drone in the sky. A projector with a beam. A black hall. A strip of film that waves like a ribbon. White empty frames. The crack in one of the near pictures. A sharp busy hall behind the words.

### Hand-over
The first strip. The lens goes back from it, and it becomes one of 470.

## Beat 2 · 8 s · "5 hours of film, one picture per second"

### Says
We step back, the cloud goes, and the sun runs through one rank after the other. All of this is the film. Somebody has hung it up and has just gone out. The speaker lets the audience look for the crack.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| glass | 0–62 | 0–60 | #7fabd8 #24508f | deep blue sky through the vault, the ground for the words; it gets pale and warm towards the sun |
| ribs | 0–60 | 0–66 | #b7c6d6 #5f7794 | thin pale arches, the nearest ones at the left edge and over the words only as quiet lines; behind x 35 they stand close and melt into the haze |
| sun | 61–64 | 8–13 | #fffaf0 #f7eee0 | half behind the upper end of the film, its glow over x 45 to 80, y 0 to 30 |
| film strips | 47–100 | 0–76 | #fbe0a4 #57412f | the right block, a wall of coloured light that runs away to the aisle. Near ones 4 % wide, cream, honey, turquoise and sky blue, taller than the screen; far ones under 1 % wide, pale. Their upper ends step down from 60, 10 to 47, 47, their lower ends up from 72, 76 to 47, 64 |
| first strip | 70–74 | 0–76 | #fbe7b4 #6b4a34 | now one of them |
| film strips, left block | 27–45 | 39–66 | #e8d3a8 #8a8f98 | 13 side by side in every rank, nine ranks, softer and paler, with the haze between them |
| picture with the crack | 44–45 | 57–59 | #c8c4b4 #8c8a80 | grey among the others; nobody is told |
| garden | 0–34 | 40–68 | #a9b86a #3f5f4c | through the left wall: crowns with real leaves, sunny side to the right, hills in the haze behind |
| creeper | 0–13 | 20–78 | #7f9a3c #2c4a2a | on the two nearest ribs of the left side, cut by the edge |
| plants | 0–34 | 62–84 | #7d9440 #34502f | the row along the wall, smaller and smaller |
| ladder | 29–39 | 36–86 | #6a5140 #2e2722 | dark against the bright far strips, a shadow runs from it towards the lens |
| light table | 0–32 | 82–100 | #fff3d8 #6e4e34 | cut by the left and the lower edge; its pane glows |
| mug | 26–28 | 79–84 | #f0b51e #8a5c0c | yellow, with steam up to y 68 |
| floor | 0–100 | 66–100 | #d8b98c #6b5a58 | warm boards; the coloured light lies on them in long bands |
| coloured light | 14–96 | 68–100 | #ffd98a #6fb0c0 | bands of soft pictures that run towards the lens and to the left |
| caption | 5–50 | 10–41 | #fbf7ef | on the blue glass |
First frame = last frame of beat 1. The eye goes from the sun along the wall of film into the depth and back to the number. What else could catch it: the ladder and the table; both are darker than the film and stay under the horizon of the words.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 4 to 6 m | 0–100 | Light table with the mug at the lower left, the first ranks at the right, taller than the screen |
| Hero | 5 to 34 m | 0–76 | The right block, closer and closer |
| Middle | 10 m | 36–86 | The ladder, plants and creeper along the wall |
| Left | 21 to 33 m | 39–66 | The left block, a wall of small light pieces |
| End | 43 m | 39–67 | The end wall, half gone in the haze |
| Outside | 50 to 900 m | 0–68 | Garden, hills, sky |

### Ground
Boards that run down the hall. They come into view 5 m in front of us, bright where the sun lies on them, with the coloured bands of the strips and thin shadow lines of the ribs; under the right block they lie in coloured shade. The stone foot of the wall closes them at the left, the haze at the far end.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.87, 2.17, 0.55 | 0.897, 2.18, 0 | 34° |
| 1 | 0.72, 2.15, 0.9 | 0.83, 2.26, -0.6 | 35° |
| 2 | 0.05, 2.06, 2 | 0.4, 2.6, -2.6 | 39° |
| 3 | -0.85, 1.80, 3.85 | 0, 2.72, -4.8 | 44.5° |
| 4 | -1.38, 1.66, 4.95 | -0.17, 2.82, -5.8 | 47.5° |
| 4.8 | -1.5, 1.64, 5.2 | -0.2, 2.80, -6 | 48° |
| 8 | -1.5, 1.64, 5.2 | -0.2, 2.80, -6 | 48° |
One step back out of the ranks, 5 m, and down to eye height, looking up by 6°, so the hall towers. Soft start, soft end. In the end everything is sharp.

### Light and air
The edge of the cloud runs from the lens to the far end: where it has passed, the sun goes through the film and the colours fall on the boards. The sun stands 17° right of the aisle and 25° high, behind the film; so every strip shines and its base stays dark, and shadows and colours come towards the lens. Blue sky light fills the shade, #6b7f9c on the iron. Haze: every rank a little paler, warm #f3e2c4 towards the sun, #a9bdd6 at the left. Lightest #fffaf0 at the sun, darkest #2e2722 under the ladder and on the base of the near film.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards |
| 0–4.8 | The step back; the hall gets sharp |
| 1.2–5.4 | Event: the sun comes out. The light runs down the hall, rank after rank from the front to the far end; every strip lights up from its top to its foot, and its colours fall on the boards: the first ranks at 1.6 s, the table and the ladder at 2.6 s, the left block at 3.8 s, the far end at 5.2 s |
| 2.2–5 | A gust comes with it and swings the strips, first the near ones, then the far ones |
| 4–6.5 | The number and its lines rise |
| from 6.5 | Everything stands. The strips swing softly, their light wanders on the floor, the mug steams, leaves move outside |

### Things
- film strips: stay, the sun comes to them
- first strip: stays, now one of 470
- picture with the crack: stays, at 44, 58, lit like all the others; nobody is told
- coloured light: changes, from one first patch to the whole floor
- glass, ribs, rails, roof flap, floor, garden, haze, sun: stay
- ladder, light table, mug, baskets, plants, creeper: stay
- magnifier: stays, over the aisle at 46, 56, half a per cent of the screen wide

### Words and sound
Figure "5 hours" 210 px at x 6, y 10–27, up to 50 % wide; under it "of film, one picture per second", 38 px, y 31–35; then the source line "NC State University, 2021 · Illustration", 28 px, y 37–41. White, on the blue glass. Sound: `whoosh` at .4 s with the step back; `swell` at 1.4 s with the sun; `gust` at 2.3 s; `paper` three times, 2.6, 3.4 and 4.3 s, softer and farther, the rustle of the strips; the clockwork music goes on.

### Not like this
A dark hall. A person in the aisle. Bare floor. Strips that hang from nothing. Strips like bar codes, without pictures, all at the same height. A greenhouse full of palms in which the film is lost. An arrow to the right picture.

### Hand-over
The picture at 44, 58. It is the only one that keeps the sun.

## Beat 3 · 7 s · "< 1 second shows the crack. Nobody noticed."

### Says
A cloud goes before the sun. One ray still falls through the open flap on one picture, in the film for less than a second. We go there, and only with a magnifier it is plain: the beam is broken.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| magnifier | 54–96 | 0–86 | #6a675f #14100c | ring x 54 to 96, y 15 to 86, glass x 57 to 93, y 18 to 82; the handle goes up from the ring to the upper edge at x 75 |
| picture in the magnifier | 60–90 | 32–68 | #d5d6cf #0a0705 | a light grey beam with two rows of rivets that rises a little; above and below it khaki water, #a99a72; the crack at x 76 to 79, black, wide at the top, a hair at the bottom, rust on both sides, #a8623a. White corners, red dot, bright holes at both sides. Above and below it half of the next pictures |
| film strips | 0–100 | 0–100 | #8a8478 #2f3c50 | in soft blue shade, their pictures dull, out of focus; the strip of the lit picture goes on above and below the magnifier, x 66 to 84 |
| glass | 0–100 | 0–60 | #7d97b8 #45617f | between the strips: the far end of the hall and the sky under the cloud, soft |
| floor | 0–100 | 74–100 | #6f7686 #39424f | between the feet of the far strips, soft |
| caption | 5–44 | 10–48 | #fbf7ef | on the shaded film |
First frame = last frame of beat 2. The eye goes to the crack: the darkest thing in the lightest place.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.96 m | 0–86 | The magnifier on its cord |
| Hero | 1.03 m | 32–68 | The lit picture |
| Middle | 1.1 to 8 m | 0–100 | The neighbours of the strip and the next ranks, soft, in shade |
| End | 10 to 25 m | 0–80 | The end of the hall, glass, green and pale sky, out of focus |

### Ground
The lens is 2.5 m above the floor, between the strips, and looks almost level. The boards show only far behind and soft, y 74 to 100, in blue shade.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -1.5, 1.64, 5.2 | -0.2, 2.80, -6 | 48° |
| 1 | -1.49, 1.66, 4.95 | -0.26, 2.80, -6.6 | 47.6° |
| 2 | -1.2, 1.9, 1.6 | -0.6, 2.86, -10.5 | 44.5° |
| 3 | -0.8, 2.22, -5.6 | -0.95, 2.67, -15 | 40° |
| 4 | -0.95, 2.44, -12.3 | -1.14, 2.59, -16 | 35° |
| 4.8 | -1.20, 2.53, -14.82 | -1.23, 2.585, -16 | 32.4° |
| 5.4 | -1.245, 2.54, -15.035 | -1.245, 2.585, -16 | 32° |
| 7 | -1.245, 2.54, -15.035 | -1.245, 2.585, -16 | 32° |
A flight of 20 m down the aisle, past the ladder at our left. Soft start, soft end. The lit picture never leaves the screen. Sharp: the lit picture and the magnifier; what stands behind them melts.

### Light and air
From .2 to 1.8 s the shade of the cloud comes from the far end towards us: the colours go from the boards, the film falls back to a third of its light, blue and soft, #8a8478. It does not get dark: the sky still stands over the glass, #7d97b8. One ray is left; it comes through the open flap, a thin bright band in the haze, and ends on one picture, #fff0cc from afar. In the end this picture is the lamp of the scene: it lights the ring of the magnifier from behind. Lightest #fff6dc in the holes beside the picture, darkest #0a0705 in the crack.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old number leaves upwards |
| .2–1.8 | The shade of a cloud runs up the hall, only one picture keeps the sun |
| .8–5.4 | The flight down the aisle. The ladder passes on our left at 2.7 s |
| 3.9–6.7 | Event: the gust pushes the magnifier along its rail. It swings in from the right, passes the picture, the crack slides through the glass at 5 s and is gone again; it swings back and stops exactly over it at 6.6 s |
| 5–7 | The number and its lines rise |
| from 7 | Everything stands, 4 s and longer (`hold` in the deck) |

### Things
- film strips: stay, in shade
- picture with the crack: stays, the only one in the sun
- magnifier: moves, along its rail to the picture
- first strip, ladder, light table, mug, baskets, floor: leave by camera until 4 s
- plants, creeper, ribs, rails, roof flap: leave by camera until 4.8 s
- coloured light: leaves by light, with the sun
- glass, garden, haze: stay, in shade
- sun: leaves by light, behind the cloud; one ray stays

### Words and sound
Figure "< 1" 210 px at x 6, y 10–27; "second", 47 px, y 29–33; "shows the crack. Nobody noticed.", 38 px, y 36–40; then the source line "NC State University, 2021 · Arkansas Department of Transportation, 2021", 28 px, two lines, y 41–48. White, up to 39 % wide. Sound: `gust` at .2 s, the wind that comes with the cloud, and `paper` at .7 s; `whoosh` at 1.6 s with the flight; `creak` at 4 s, the runner of the magnifier on its rail; `clink` at 6.5 s, as it comes to rest; the music goes on, quiet.

### Not like this
A black hall. A cut to the lit picture. A crack with a red circle. A hand. A magnifier that lies flat like a symbol, or a zoom without a tool. A photo of the real crack. Bright pictures behind the words.

### Hand-over
One light that looks closely. In the next scene there is only this: a dark sheet, and one light that runs along the words that were said on the phone.
