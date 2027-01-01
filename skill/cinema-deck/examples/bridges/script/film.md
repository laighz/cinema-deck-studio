# film

**Claim:** The crack was on film for two years and nobody knew: less than one second in five hours showed it.
**Style:** Painted, not a photograph: soft shapes, a little blocky, warm sun against blue shade, haze that takes the far end of the hall. The film glows like stained glass in few colours (cream, honey, rust, turquoise, sky blue). The iron is darker than the air behind it, the leaves are real leaves.
**Place:** An old drying house in a garden, all iron ribs and glass, on a bright morning. Five hours of film hang from its rails like washing: strip behind strip, 470 of them, 18,000 pictures in all, with an aisle in the middle. Everything stands there from the first second. A cloud lies over the hall at first, with one gap that lets sun on the boards; it goes in beat 2 and a second one comes in beat 3.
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
| sun | 265, 423, -867 | 18 | direction only: 17° to the right of the aisle, 25° high |
| magnifier | -1, 2.41, -15.93 | 0.36 × 0.72 × 0.05 | its last place, 7 cm in front of the film, its handle upwards on a red cord from the rail; the middle of its glass is at -1, 2.583, the radius of the glass 0.17. In beats 1 and 2 it lies on the light desk at -3, 1.1, 2 with its glass over a piece of film |
| light on the steel | 1.05, 2.13, 0.004 | 0.182 × 0.102 × 0.01 | on the 29th picture of the first strip, as wide as it |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| film strips | flat, real film | bent bands, one shader for all (`kit.shader`): it draws picture number n of the film on the spot, the holes, the brown base, and how much sun comes through; far ones read a sheet with all pictures | 470 strips: 50 of 30 pictures, 190 of 36 and 230 of 42, 18,000 in all, one for every second. Picture 18.2 × 12.3 cm, one every 13.4; four holes for every picture along both edges. Every strip takes its own turn, one in eight is turned by up to 80°; it swings from the clip like washing, 12 cm at its foot, once in 4 to 6 s, in gusts that run down the hall; the group 11 m in front of us swings by itself in the draught, 17 cm. In every picture thin white corner marks and in the upper left a red dot: marks of a camera that records | The hero. Five hours of film as a wood of light: only this way one feels how much there was to look through | one strip in front of us, the others in shade |
| first strip | flat, real film | the same shader, with more in it: shade under the flanges of the steel, a low sun in the sky, scratches, dust, a bright line on both edges | 1; evening sky, a steel beam with rivets and rust, a brace, a river below. Pulled down are its pictures and its holes, a shift in the shader | One strip at reading distance explains all the others: these are pictures, one after the other | stays behind when the lens flies on |
| picture with the crack | flat, real film | the same shader, one picture of its own | 1; a light grey beam, half as high as the picture, across a khaki river seen from above; right of its middle broken from the upper edge almost to the lower one: a black gap with rust on both sides. Its neighbours on the strip are grey beams over the same river | What everybody looks for. It hangs there from the first second, one of 18,000 | in the magnifier, the only picture in the sun |
| coloured light | light | the strips seen from the floor along the rays of the sun, drawn into a small picture of the floor every frame (`tint`), soft by the way the light has gone; every board reads it a little elsewhere | wide soft patches of honey, coral, turquoise and blue on the boards, broken at the joints | Says that sun goes through the film, and turns an empty floor into the second picture of the scene | gone in beat 3 with the sun, but for the far end |
| ribs | solid | plain iron of the kit (`living.bars`) along a computed arch | 13 arches with two flanges and lattice, 7 long bars; blue-grey paint #93a7b0, 20 cm deep. The sun stands behind them, so they read darker than the sky, but for the words of beat 2 | The bones of the hall. They give the depth its rhythm, each one paler than the one before | stay |
| glass | solid | one shader on the inside of the vault: thin bars, panes with a tone of their own, moss in the corners, streaks | 48 m; every pane up to 8 % lighter or darker than the next, a tenth of them milky | Holds the blue sky above the words and keeps it calm | stays |
| roof flap | solid | the same bars, one pane with a frame, a rod | 1 | Explains the draught that moves the film | stays open |
| rails | solid | plain bars and clips of the kit | 25, one over every rank, and the runner's bar over the aisle; dark iron #4a5a66, 5 cm, hung from the vault by thin rods; a clip on every strip | Film has to hang on something | stay |
| floor | solid | one shader: boards with their own tones, joints, nails, wear along the aisle, a soft mirror | 94 boards side by side, each 3 to 5 m long | Carries the coloured light; it leads down the aisle | leaves by camera |
| ladder | solid | `ladder` of the library (CC0), on a cart of kit planks with four wheels | 1; 2.7 m high with its cart, dark wood, the planks with a grain | Somebody hangs up all this. The known size in the hall | leaves by camera |
| light table | solid | `table` of the library (CC0), on it five planks of the kit with a grain, a slanted light desk of the kit with a glowing glass, three pieces of film, three tins `can` (two behind the mug, one behind the desk), a stool with three blue boards, 60 cm high, at -1.62, 0, 0.9 | 1 | The place where somebody works, and it is still switched on. The magnifier comes from here | leaves by camera |
| mug | solid | `mug` of the library, yellow enamel (CC BY), steam from `living.smoke` | 1; the steam rises 50 cm | Whoever works here has left a minute ago | leaves by camera |
| baskets | solid | `basket` of the library (CC0) with rolled film from the kit | 3, three loose rolls in each, 25 to 35 cm across, seen from the side with all their windings; the end of one or two hangs out over the rim, with its pictures | Like washing: the next strips to hang up | leave by camera |
| plants | solid | `planter` and `potplant` of the library (CC0), leaves from `living.foliage` and `living.tuft`, a watering can | 43 along both walls, 40 cm to 1.6 m high, three kinds, in groups of two to five; 11 shrubs stand in a row before the end wall, z = -37.3 | Life along the glass, green against the blue shade | stay, out of the picture in beat 3 |
| creeper | solid | leaves of the kit on three ribs, grown along the arch, and along the eave | 5,000 leaves of 9 cm | The garden comes in. It frames the picture at the left | stays |
| garden | solid | `living.foliage` with real leaves, `living.lump` for the hills, a lawn | 60 trees 5 to 9 m high, 2 rows of hills | The world outside, bright and awake; what one sees through old glass | stays |
| haze | air | the air of the kit (`living.air`), one for all things | blue-grey away from the sun, warm towards it: a tenth after 5 m, a third after 18 m, two thirds after 45 m | Layers: every rank is paler than the one before | stays |
| sun | light | the painted sky of the kit (`living.dome`) and its glow | a disc of 1°, round it a glow: white at 2° from its middle, cream #f7eee0 at 6°, gone at 16° | Stands behind the film and makes it shine | behind a cloud in beat 3 |
| magnifier | solid | `magnifier` of the library (CC0, a scan) with a round glass of its own that draws the same film 1.9 times as large, bent a little at the rim, on a red cord to a runner on the rail | 1; black ring with a cream face, 36 cm across; over the black rod of the scan a turned handle of the kit: reddish wood with a grain, a brass collar at the ring and a brass cap where the cord begins, a warm line of light on its right edge | The one tool the job needed. Without it the crack is half a per cent of the screen wide, and nobody in the last row sees it | hangs in front of the picture |
| shafts | light | three soft bands along the rays of the sun, always turned to the lens (`shaft`), dust in them | 3, each from the glass of the roof down to the boards (19 to 24 m along the ray): 1.2 m wide from -3.1, 0, -4.6; 1.7 m from -0.9, 0, -10.4; 0.8 m from 0.9, 0, -5.2. The iron between the panes lays fine dark lines into them, sharp near the roof and soft further down | One sees that the sun comes through the glass roof and through gaps in the film | gone in beat 3 with the sun |
| light spots | light | three soft discs just behind the magnifier, low in the picture (`spotK`), melted by the blur of the lens | 3, a fifth to a third of the height of the screen, honey | The sun of the far end through an open lens: a warm rest instead of stripes | in beat 3 from 4.3 s on |
| light on the steel | light | the last frame of the scene before, still alive, on a small plane (`kit.portal`); nothing to build | 1, as large as one picture of the first strip | What was a flashlight on a bridge is now only one picture in a long film | faded into the film at 3.2 s |

What is on the pictures. The strips are counted rank by rank from the front, in every rank from left to right.

| What | Rule | Values |
|---|---|---|
| Shot | 12 pictures that look alike, then a new one; from picture to picture the steel moves on in one direction | 1,500 shots of six kinds: beam across, node with plate, truss against the sky, pier from above, cables, deck from below |
| Steel | grey-blue with brown rust, lit from the upper left, rivets along the edges | #8f9ba8 #5c6a78, rust #a8623a |
| Sky | five skies, two or three strips in a row have the same one, one shot in three another | evening #f4c877 #fbe7b4, blue #6fb4dc #cfe6ee, turquoise #58b2b4 #cfe9dc, rose #e59a78 #f8dcb8, grey #b9c3c8 #e4e6e0 |
| River | long level ripples that run one way, closer together towards the horizon, in two colours | #6f8f92 and a deeper blue-green, #8a7a5a and olive in the evening |

## Life

**Here:** Somebody hangs up film in this house and has just gone out: the light table is on, the mug steams, the ladder stands where the next strip goes, the flap in the roof is open and lets the draught in.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | first strip | trembles at its clip, 1 cm, once in 3 s, dust glitters in its light | 1 |
| front | mug | its steam rises 50 cm and leans with the draught to the right, 5 s for a puff | 2 |
| front | magnifier | still turns a little on its cord, 2°, once in 5 s | 3 |
| middle | film strips | swing like washing, 12 cm at the foot, once in 4 to 6 s, in gusts that run down the hall | all |
| middle | coloured light | wanders over the boards with the strips, 20 cm to and fro, once in 4 to 6 s | 2 |
| back | garden | 60 crowns lean 10 cm in the same wind, once in 5 s, their leaves flicker through the glass | all |

## Counts as a fault
- Beat 1, first strip: its pictures are white or empty frames.
- Beat 2, film strips: they hang like a fence at one height and one distance, without a gap to walk through.
- Beat 2, glass: the bars of the roof run through the words, so that a letter cannot be read at once.
- Beat 2, picture with the crack: nothing tells it from the other pictures, and the eye does not find it within two seconds.
- Beat 3, magnifier: the part of the film inside it is no larger than the part beside it.

## Beat 1 · 6 s · "In May 2019 a drone filmed a bridge in Memphis."

### Says
The last frame of the scene before, a round light on a steel plate, shrinks into a small picture on a strip of film. A drone has filmed a bridge, very close, one picture for every second. Steel, rust, water, sky: nothing strange in it.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| light on the steel, first | 0–100 | 0–100 | #fff0c8 #4a4038 | the last frame of the scene before: a warm round light on a steel plate, still as large as the screen |
| first strip | 56–96 | 0–100 | #fbdf90 #6a4028 | the sun shines through it. Its middle picture fills x 61 to 91, y 31 to 68; the ones above and below are cut by the edges. In every picture an evening sky with streaks, a grey beam that rises to the right, its web in shade, rust #a8623a on it, a brace, a strip of glittering river, white corners, a red dot. Beside the pictures the brown base with bright holes, a bright line on both edges, two hair scratches, specks of dust |
| glass | 0–48 | 0–40 | #2c65a4 #1d4376 | the vault of the hall in the deep shade of the cloud, a little out of focus; its ribs and rails have almost the blue of the sky, so that nothing bright crosses the words |
| garden | 0–48 | 32–68 | #8fa86a #3d5a4a | through the glass and at the end of the aisle: green |
| film strips | 0–55 | 4–68 | #8a86a0 #3c4c68 | the left block, 16 m away, in the shade of the cloud, dull and soft, the ground for the words |
| film strips, right block | 47–56 | 0–100 | #3d8f86 #5a3a26 | the next strip of the right block, 2 m away, turquoise, a little soft, its upper part in the sun; it runs down to the lower edge |
| floor | 0–48 | 62–100 | #d8bc94 #4a5a74 | boards in blue shade, on them a wide warm patch where the sun comes through a gap in the cloud, x 12 to 48, y 74 to 95 |
| ladder | 7–23 | 43–96 | #6f6358 #1c1a1e | below the words, on its cart, all in shade |
| garden, right | 96–100 | 0–100 | #7d8a70 #4a5a78 | beside the first strip: strips of the right block, soft, and green behind them |
| caption | 6–45 | 10–36 | #fbf7ef | on the shaded film and the blue glass |
First frame = last frame of the scene before. The eye goes to the strip in the sun and waits for what comes down; the hall behind it is soft and in shade, but one sees that it is a hall.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.4 m | 0–100 | The first strip, every grain of the film to be seen |
| Middle | 2 to 10 m | 0–100 | The next strips, the ladder on its cart, a basket with rolled film in a patch of sun |
| Back | 16 to 40 m | 17–66 | The left block, the ribs, the far end in haze |
| Outside | 45 m and more | 0–60 | Garden and sky behind the glass |

### Ground
We stand between hanging film; in front of us film from the upper to the lower edge. The floor shows only at the left, y 62 to 100: boards that run away to the far end, in blue shade with one patch of sun.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.862, 2.17, 0.575 | 0.892, 2.18, 0 | 34° |
| 5.1 | 0.87, 2.17, 0.55 | 0.897, 2.18, 0 | 34° |
| 6 | 0.87, 2.17, 0.55 | 0.897, 2.18, 0 | 34° |
Two hands from the strip, which stands in the right half. It creeps 2 cm nearer. Sharp: the first strip; the hall behind it is soft by 6 pixels, one still sees what stands there.

### Light and air
A cloud lies over the hall, only its edge is already free: the sun stands behind the first strip and shines through it, warm white #fbe7b4, and through the upper pictures of the next ranks. A gap in the cloud lets a second patch of sun on the boards 12 m away. The rest of the hall lies in deep blue shade, #2c65a4 in the glass, #35435f on the film, with little haze. A glow lies round every bright picture. Lightest #fff6dc in the holes of the film, darkest #2a1a12 on the base of the film.

### Seconds
| s | What happens |
|---|---|
| 0–2.6 | The cut (portal-in): the last frame of the scene before shrinks onto the middle picture of the first strip, corner on corner, round it the hall appears |
| 2–3.2 | It pales, and the picture of the drone comes up in its place. The pale frame stays where it is while the film begins to run behind it; the hall behind the strip, sharp until now, gets soft within .7 s |
| 2.5–4.9 | Event: the film is pulled down by four pictures, jerk by jerk: each one moves for .3 s, then stands for .3 s, with a tick in the middle of the move |
| 2.7–4.9 | The caption rises, word by word |
| from 5.1 | Everything stands. The strip trembles, dust drifts, strips far behind swing softly |

### Things
- film strips: stay, in shade, all but the first
- first strip: moves, four pictures down
- picture with the crack: stays, one of the soft ones far left
- glass, ribs, rails, roof flap, floor, garden, haze, sun: stay
- ladder, light table, mug, baskets, plants, creeper: stay
- magnifier: stays, on the light desk at our left, outside the picture
- coloured light: stays, a first patch on the boards
- shafts: stay, not yet to be seen
- light spots: stay, not yet to be seen
- light on the steel: leaves by the cut, faded into the film at 3.2 s

### Words and sound
Caption x 6, y 10–31, 69 px, three lines up to 39 % wide, 4 % of the width clear of the next strip, "In May 2019 a", "drone filmed a", "bridge in Memphis."; under it the source line "Arkansas Department of Transportation, 2021", 28 px, y 33–36. White on the blue glass. Sound: a clockwork music, quiet, begins with the cut; one `tick` with every picture, at 2.7, 3.3, 3.9 and 4.5 s.

### Not like this
A drone in the sky. A projector with a beam. A black hall. A strip of film that waves like a ribbon. White empty frames. The crack in one of the near pictures. A sharp busy hall behind the words. A blurred nothing behind the words.

### Hand-over
The first strip. The lens goes back from it, and it becomes one of 470.

## Beat 2 · 8 s · "5 hours of film, one picture per second"

### Says
We step back, the cloud goes, and the sun runs through one rank after the other. All of this is the film. Somebody has hung it up and has just gone out. The speaker lets the audience look for the crack.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| glass | 0–66 | 0–60 | #5a90cc #1c4a88 | deep blue sky through the vault, the ground for the words; it gets pale and warm towards the sun. Its bars at the upper left have almost the colour of the sky |
| ribs | 0–66 | 0–66 | #3f73ae #4a5c6e | thin arches. Behind the words (x 5–48, y 8–37) every side of the iron has the blue of the sky it stands before, never darker than .34 of white, from the first word to the last; over the next 200 px it turns back to dark iron; behind x 35 they stand close and melt into the haze |
| sun | 59–63 | 7–13 | #fffaf0 #f7eee0 | half behind the upper end of the film, its glow over x 45 to 80, y 0 to 30 |
| film strips | 46–100 | 0–100 | #fbdc90 #57412f | the right block, coloured light that runs away to the aisle. Near ones 4 % wide, honey, turquoise, sky blue, coral, taller than the screen, no two feet at the same height; far ones under 1 % wide, pale. At x 67 to 71 and 81 to 85 lanes through which one sees the glass wall and the garden; two strips there show their edge |
| first strip | 70–74 | 0–73 | #fbdc90 #6b4a34 | now one of them, honey |
| film strips, left block | 26–45 | 37–69 | #e8c890 #8a8f98 | 13 side by side in every rank, softer and paler, with the haze between them |
| picture with the crack | 43–45 | 56–59 | #c8c4b4 #8c8a80 | grey among the others; nobody is told |
| garden | 0–34 | 40–68 | #a9b86a #3f5f4c | through the left wall: crowns with real leaves, sunny side to the right, hills in the haze behind |
| creeper | 0–13 | 20–78 | #7f9a3c #2c4a2a | on the two nearest ribs of the left side, cut by the edge |
| plants | 0–34 | 62–84 | #7d9440 #34502f | the row along the wall, smaller and smaller |
| ladder | 36–44 | 53–76 | #b09060 #2e2722 | dark against the bright far strips |
| light table | 0–39 | 78–100 | #fff3d8 #3a2a1e | the best worked thing in front: the slanted glass glows, x 0 to 29, y 78 to 96, three pieces of film lie on it, and the magnifier, x 6 to 20, y 79 to 92, which makes a blue picture larger; its red cord goes over the edge of the table; cut by the left and the lower edge |
| shafts | 33–62 | 10–85 | #fff0c8 #e8d0a8 | the clearest one from the sun over the end of the aisle down to the boards |
| mug | 32–36 | 88–95 | #f0c030 #6a5410 | yellow, with steam up to y 65 |
| floor | 14–100 | 66–100 | #cfa67c #7a6058 | warm boards with a grain; the coloured light lies on them in soft patches |
| coloured light | 14–100 | 68–100 | #f0b080 #a0c8b8 | wide patches, honey and coral, one in five turquoise or blue, broken at the joints of the boards |
| caption | 5–48 | 9–37 | #fbf7ef | on the blue glass, above the trees |
First frame = last frame of beat 1. The eye goes from the sun along the wall of film into the depth and back to the number. What else could catch it: the ladder and the table; both stay under the horizon of the words.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 3 to 6 m | 0–100 | Light desk with the magnifier and the mug at the lower left, the first ranks at the right, taller than the screen |
| Hero | 5 to 34 m | 0–76 | The right block, closer and closer |
| Middle | 14 m | 53–76 | The ladder, plants and creeper along the wall |
| Left | 21 to 33 m | 39–66 | The left block, a wall of small light pieces |
| End | 43 m | 39–67 | The end wall, half gone in the haze |
| Outside | 50 to 900 m | 0–68 | Garden, hills, sky |

### Ground
Boards that run down the hall. They come into view 5 m in front of us, bright where the sun lies on them, with soft patches of colour and thin shadow lines of the ribs; under the right block they lie in coloured shade. The stone foot of the wall closes them at the left, the haze at the far end.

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
One step back out of the ranks, 5 m, and down to the height of the light desk, looking up by 6°, so the hall towers. Soft start, soft end. In the end everything is sharp.

### Light and air
The edge of the cloud runs from the lens to the far end: where it has passed, the sun goes through the film and the colours fall on the boards. The sun stands 17° right of the aisle and 25° high, behind the film; so every strip shines and its base stays dark, and shadows and colours come towards the lens. Blue sky light fills the shade, #6b7f9c on the iron. Haze: every rank a little paler, warm #f3e2c4 towards the sun, #a9bdd6 at the left. Lightest #fffaf0 at the sun, darkest #2e2722 under the ladder and on the base of the near film.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards |
| 0–4.8 | The step back; the hall gets sharp |
| 1.2–5.4 | Event: the sun comes out. The light runs down the hall, rank after rank from the front to the far end; every strip lights up from its top to its foot, and its colours fall on the boards: the first ranks at 1.6 s, the table and the ladder at 2.6 s, the left block at 3.8 s, the far end at 5.2 s |
| 2.2–5 | A gust comes with it and swings the strips, first the near ones, then the far ones |
| 2.8–4.2 | The iron behind the place of the words takes the blue of the sky, before the first word stands there |
| 4–6.5 | The number and its lines rise |
| from 6.5 | Everything stands. The strips swing softly, their light wanders on the floor, the mug steams, leaves move outside |

### Things
- film strips: stay, the sun comes to them
- first strip: stays, now one of 470
- picture with the crack: stays, at 44, 58, lit like all the others; nobody is told
- coloured light: changes, from one first patch to the whole floor
- shafts: change, from nothing to clear bands, as the sun gets through, 2 to 5 s
- glass, ribs, rails, roof flap, floor, garden, haze, sun: stay
- light spots: stay, not yet to be seen
- ladder, light table, mug, baskets, plants, creeper: stay
- magnifier: stays, on the light desk; it comes into the picture with the step back

### Words and sound
Figure "5 hours" 186 px at x 6, y 9–24, up to 48 % wide; under it "of film, one picture per second", 38 px, y 28–31; then the source line "NC State University, 2021 · Illustration", 28 px, y 34–37, above the trees. White, on the blue glass. Sound: `whoosh` at .4 s with the step back; `swell` at 1.4 s with the sun; `gust` at 2.3 s; `paper` three times, 2.6, 3.4 and 4.3 s, softer and farther, the rustle of the strips; the clockwork music goes on.

### Not like this
A dark hall. A person in the aisle. Bare floor. Strips that hang from nothing. Strips like bar codes, without pictures, all at the same height. A fence without a gap. A floor with stripes like a fan. A greenhouse full of palms in which the film is lost. An arrow to the right picture.

### Hand-over
The picture at 44, 58. It is the only one that keeps the sun. And the magnifier, which now has work.

## Beat 3 · 7 s · "< 1 second shows the crack. Nobody noticed."

### Says
A cloud goes before the sun. One ray still falls through the glass roof on one picture, in the film for less than a second. We go there, and only with a magnifier it is plain: the beam is broken.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| magnifier | 57–98 | 0–91 | #d8c8b0 #14100c | ring x 57 to 98, y 20 to 91, glass x 59 to 95, y 22 to 88; the brass collar at x 72 to 81, y 6 to 19, above it the wood of the handle up to the upper edge |
| picture in the magnifier | 60–94 | 34–75 | #d5d6cf #0a0705 | a light grey beam with two rows of rivets that rises a little; above and below it khaki water with long ripples, #948358; the crack at x 78 to 82, black, wide at the top, a hair at the bottom, rust on both sides, #a8623a. White corners, red dot. Above and below it half of the next pictures |
| film strips | 0–100 | 0–100 | #4d6488 #26344c | in deep blue shade, melted into wide soft bands without pictures; the strip of the lit picture goes on above and below the magnifier, x 63 to 87; between the near ones far ones that still have sun, #c88850 |
| glass | 0–100 | 0–60 | #5f88bc #45617f | between the strips: the sky under the cloud, soft |
| light spots | 8–56 | 76–100 | #ffdf8e #b09060 | three soft discs at x 18, 35 and 47, y 95, 86 and 100, 34, 20 and 30 % of the screen high, thin: they only warm what stands there |
| floor | 0–100 | 74–100 | #e0c498 #5a6478 | between the feet of the strips the boards of the far end, still in the sun: the warm rest |
| caption | 5–54 | 10–44 | #fbf7ef | on the shaded film |
First frame = last frame of beat 2. The eye goes to the crack: the darkest thing in the lightest place.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.90 m | 0–91 | The magnifier on its cord |
| Hero | 0.97 m | 37–73 | The lit picture |
| Middle | 1 to 8 m | 0–100 | The neighbours of the strip and the next ranks, soft, in shade |
| End | 10 to 25 m | 0–80 | The end of the hall, glass, green and pale sky, out of focus |

### Ground
The lens is 2.5 m above the floor, between the strips, and looks almost level. The boards show only far behind and soft, y 74 to 100, in the last sun of the hall.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -1.5, 1.64, 5.2 | -0.2, 2.80, -6 | 48° |
| 1 | -1.49, 1.66, 4.95 | -0.26, 2.80, -6.6 | 47.6° |
| 2 | -1.2, 1.9, 1.6 | -0.6, 2.86, -10.5 | 44.5° |
| 3 | -0.8, 2.22, -5.6 | -0.95, 2.67, -15 | 40° |
| 4 | -0.95, 2.44, -12.3 | -1.14, 2.59, -16 | 35° |
| 4.8 | -1.20, 2.55, -14.82 | -1.23, 2.605, -16 | 32.4° |
| 5.4 | -1.245, 2.568, -15.035 | -1.245, 2.613, -16 | 32° |
| 7 | -1.245, 2.568, -15.035 | -1.245, 2.613, -16 | 32° |
A flight of 20 m down the aisle, past the ladder at our left. Soft start, soft end. The lit picture never leaves the screen. Sharp: the lit picture and the magnifier; what stands behind them melts into bands, 37 pixels soft.

### Light and air
From .2 to 1.8 s the shade of the cloud comes from the far end towards us: the colours go from the boards, the film falls back to a third of its light, blue and soft, #8a8478. It does not get dark: the sky still stands over the glass, #7d97b8, and the last ranks and the boards at the far end keep their sun. One ray is left; it comes through the glass roof, a pale soft band, 76 cm wide, with the fine shadows of the iron between the panes in it, and ends on one picture, #fff0cc from afar. It stays weaker than the strips beside it: a bright one reads as a stick of light. In the end this picture is the lamp of the scene: it lights the ring of the magnifier from behind. Lightest #fff6dc in the holes beside the picture, darkest #0a0705 in the crack.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old number leaves upwards |
| .1–1.5 | A runner on the rail over the aisle pulls the red cord tight, the magnifier rises from the light desk and swings over the aisle |
| .2–1.8 | The shade of a cloud runs up the hall from z = -16.5 to us; what stands behind z = -16.5 keeps its sun, and so does one picture |
| .8–5.4 | The flight down the aisle, behind the magnifier. The ladder stands large at the left edge at 3 s and is behind us at 3.5 s. The runner is at z = 2.9 at .5 s, 1.7 at 1.1 s, -2.6 at 2 s, -9.4 at 3 s, -14.3 at 3.9 s, over the picture at 4.6 s; the magnifier hangs beside the line of the aisle: .72 m to the right at 1.9 s, .92 at 3 s, .62 at 3.9 s, 0 at 5 s, .15 to the left at 5.55 s, 0 at 6.6 s |
| 1.1–1.9 | The iron at the upper left goes back to its own dark tone, the words have gone by .7 s |
| 3.9–6.7 | Event: the runner stops over the picture. The magnifier swings in from the right, passes the picture, the crack slides through the glass at 5 s and is gone again; it swings back and stops exactly over it at 6.6 s |
| 5–7 | The number and its lines rise |
| from 7 | Everything stands, 4 s and longer (`hold` in the deck) |

### Things
- film strips: stay, in shade
- picture with the crack: stays, the only one in the sun
- magnifier: moves, from the light desk along the rail to the picture
- first strip, ladder, light table, mug, baskets, floor: leave by camera until 4 s
- plants, creeper, ribs, rails, roof flap: leave by camera until 4.8 s
- coloured light: leaves by light, with the sun, only at the far end a rest stays
- shafts: leave by light until 1.4 s
- light spots: change, from nothing to three soft lights, 4.3 to 5.6 s
- glass, garden, haze: stay, in shade
- sun: leaves by light, behind the cloud; one ray stays

### Words and sound
Figure "< 1" 210 px at x 6, y 10–27; "second", 47 px, y 29–33; "shows the crack. Nobody noticed.", 38 px, y 36–40; then the source line "NC State University, 2021 · Arkansas Department of Transportation, 2021", 28 px, one line, y 41–44. White, up to 54 % wide. Sound: `gust` at .2 s, the wind that comes with the cloud; `creak` at .45 s as the cord takes up the magnifier; `paper` at .7 s; `gear` at 1 and 2.5 s, quiet, the runner on its rail; `whoosh` at 1.6 s with the flight; `creak` at 4.5 s as the runner stops; `clink` at 6.5 s, as it comes to rest; the music goes on, quiet.

### Not like this
A black hall. A cut to the lit picture. A crack with a red circle. A hand. A magnifier that lies flat like a symbol, or a zoom without a tool. A photo of the real crack. Bright pictures behind the words.

### Hand-over
One light that looks closely. In the next scene there is only this: a dark sheet, and one light that runs along the words that were said on the phone.
