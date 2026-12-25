# stopped

**Claim:** One sentence on the phone stops the lights on the road, and because of it the bridge is still standing the next morning.
**Style:** Close to a photograph and still a picture of its own: real steel, real water, but few colours, a soft glow round every lamp, thick air between the layers, clouds like broad brush strokes. Red and violet in the evening, deep blue in the night, gold in the morning.
**Place:** The road bridge over the wide river at Memphis: two steel arches side by side, together a wide M. Beat 1 is the last half hour of an evening, beat 2 is one night until sunrise. Bridge, river, both banks, the far shore, the city, the lamps and a red buoy are there from second 0, also behind the lens and outside the picture. Nothing is changed for the morning except light, lamps and cars.
**Units:** 1 unit is 1 m. x to the right along the bridge, y up, z towards the river side from which we see the bridge at the end. Water at y = 0, road at y = 32.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| bridge | -137 to 137, 32, 0 | 274 × 48 × 29 | two equal arches, their middles at x = -137 and 137, their feet at x = -274, 0 and 274. Between them at x = 0 the valley of the M |
| road | -640 to 760, 30, 0 | 28 × 2 × 28 | one level road from bank to bank, 28 m wide, 2 m thick, top at y = 32 |
| piers | -640 to 760, 0, 0 | 11 × 28 × 34 | three big ones in the river at x = -274, 0 and 274; under the approach on both sides one every 92 m, 55 % as wide |
| queue | -365 to -262, 32, 3.6 to 10.8 | 4.9 × 1.5 × 1.8 | 39 cars in 3 lanes at z = 3.6, 7.2 and 10.8, 13 rows, 8.6 m from row to row, up to 1.6 m out of line. The first row stands 12 m behind the foot of the first arch |
| other cars | -220 to 60, 32, -10.8 to 10.8 | 4.9 × 1.5 × 1.8 | 5 ahead of the queue, driving away; 5 on the lanes at z = -3.6 to -10.8, coming towards us |
| waiting lights | 262 to 322, 32.7, -10.8 to -3.6 | 1.4 | 21 pairs, 3 lanes, 7 rows, at the other end of the bridge |
| river | -640 to 600, 0, -2600 to 1500 | 1200 | flows towards us, out of -z |
| banks | -900 to 900, 0, -2600 to 1500 | 300 × 44 | the shore wanders between x = 530 and 600 on the east side, between -570 and -640 on the west side. 7 to 20 m high at the water, 22 to 44 m with their trees 100 m farther in |
| far shore | -3000 to 3000, 0, -2600 to 2600 | 6000 × 60 | trees on the water 2.6 km away, behind them hills, 5 to 8 km away. It closes the river upstream too |
| city | 2100, 10, -1200 to 1100 | 60 | 2.5 km away, straight on when one drives over the bridge |
| lamps | 300 to 760, 41 to 57, -102 to -12 | 1 | 11 street lamps on the approach behind the bridge, in a curve to the left; and small lamps along the whole far shore |
| buoy | 15.4, 0, 375 | 1.1 × 2.8 × 1.1 | 30 m in front of the last place of the lens, leans 8° towards us with the current |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| bridge | solid | `kit.world`, one distance formula for one arch, mirrored at x = 0 | 2 arches, 274 m wide. Upper chord 47 m over the road in the middle, lower chord 38 m, both meet at the feet: a sickle, not a half circle. 18 fields of 15.2 m; at every joint a hanger straight down to the road, in every field one slanting bar. Two such walls of steel 28 m apart, joined over the road by crossed beams. Chords 1.1 m thick, bars 0.6 m, hangers 0.3 m, never thinner in the picture than one pixel | The hero. The M is its face: recognised at one glance in the evening, at night and in the morning. The valley of the M is the gate for the sun | stays standing |
| road | solid | same formula; asphalt with lane marks | 6 lanes, dashed marks 3.4 m long every 12 m, a wall 0.9 m high in the middle and at both edges, girders 4 m deep below | Carries the lights. Its outer wall is the nearest body to the lens in the first frame. Without the empty road "closed" cannot be seen | stays, empty, then used again |
| piers | solid | same formula; rough pale concrete | each of the big ones: two shafts 6.8 m wide, 18 m apart, a beam across their heads, a foot of 11 × 34 m that stands 4 m out of the water | They bear it all. They tie the bridge to the water; without them it floats | stay |
| queue | solid | library `sedan` and `pickup` of this deck, some sedans blue | 39 cars, 4.7 and 5.2 m long, 5 pickups among them | People who were stopped in time. Near the lens they are real cars; from the river only their lights are left | led back in the night, out of the picture |
| brake lights | light | two flat lit lenses per car plus their glow on the road, computed in the world | 39 pairs, each lens 25 cm wide | The red of the word from the scene before. One pair after the other: that is the closing of the bridge | go with the cars, one pair after the other |
| headlights | light | two cones per car; only those of the first row light road and steel | 1 pool of light, 90 m long | Shows what the cars look at: an empty road and white steel. Without it the emptiness is only dark | go with the cars |
| other cars | solid | the same models | 5 and 5 | In the first two seconds the road still works. They make the stop visible | drive out of the picture |
| waiting lights | light | white points with a glow | 21 pairs | The other end is closed too, in both directions, as the speaker says | led back in the night |
| river | solid | plane with `kit.waves` (long waves 23 m, short ones 4 m) and small ripples in the world | 1.2 km wide, as far as one can see | The dark, calm half of the picture. It doubles every light: the evening glow, the lamps, the sun | stays, flows |
| banks | solid | in the same formula: earth and round tree crowns with noise | 2 | The river has edges and the road arrives somewhere. They must run on for 2.6 km, or they end in the air like a cut cake | stay |
| far shore | solid | drawn by direction in three layers, because at 2.6 km nothing shifts any more: hills, trees, water line | trees 0.8 % of the picture high, hills 2 to 3 % | Closes the world all round. Behind every opening of the bridge there is land, never nothing | stays |
| city | solid | drawn by direction: blocks with lit windows, each window at least 3 pixels wide with soft edges | about 40 blocks, up to 6 % of the picture high, in groups with gaps | People for whom the bridge matters. Gives the scale of the river | leaves by camera in beat 2, on the right |
| lamps | light | points with a glow and a stroke of light in the water | 11 on the approach, about 60 along the far shore | They carry the night after the city has gone. Without them the far side dies between 2 and 3 s | go out at dawn, one after the other |
| sky | air | computed: three skies, evening, night and morning, mixed by three weights that always add up to 1 | whole upper half | The clock of beat 2. Its glow never leaves the valley of the M | stays |
| clouds | air | the same soft streaks in all three skies, they only change their light | 40 % of the sky | They run while the night runs: the eye reads time. Red, then nearly black, then rose and gold | stay |
| stars | light | fine arcs round one point outside the picture, upper left | about 260, each 0.1 % of the picture thin, up to 2 % long | Say "night" at once, and that hours pass | fade in the dawn |
| sun | light | the sun of the sky and the light of the world | disc 0.6 % of the width, glow 30 % | The event of beat 2. It rises where the arches meet, because that is where one thinks the bridge would break | stands in the valley of the M |
| buoy | solid | in the same formula: a round can 1 m wide, 1.05 m high, on it a cone to 2.6 m, a rim between them, dark red paint | 1 | The near body of the last picture: gives the water depth and scale, leans in the current. The river pulls, the bridge stands. Last trace of the red | stays |
| running lights | light | pairs of points on the road, white in front, red behind, computed in the world | about 24 pairs, each 0.3 % of the picture | The bridge works again. Without them "standing" is only a monument | keep running |

## Beat 1 · 9 s · "They closed it the same day."

### Says
The word from the phone has arrived. Red lights stand, row after row, and behind the first row the road is empty: that is what "closed" looks like. From above one sees how much bridge there is and how few lights.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| bridge, first | 36–59 | 29–62 | #d3957c #21111e | the near arch from behind, like a gate: left leg slanting from 36, 61 to 46, 30, right leg upright at x 56 to 59; the crossed beams over the road pale in the light of the cars |
| road, first | 0–59 | 56–100 | #180f1b #020008 | runs from the lower left edge into the gate; its outer wall from 40–55 at the lower edge up to 58, 61, red on the inner side #9b4a3a |
| queue, first | 17–54 | 56–98 | #b01e07 #450000 | 11 cars on their way to the gate, the nearest a pickup at x 17–31, y 83–98 |
| brake lights, first | 17–54 | 57–95 | #e2b25a #bf1a00 | pairs, white-hot in the middle, red round it, 2 % wide on the pickup, points at the gate |
| river, first | 56–100 | 59–100 | #422b33 #271c27 | on the right, with one broad shadow of the bridge at x 56–60; on the left only a strip at y 58–72 |
| banks, first | 0–100 | 53–59 | #1a1419 #100e14 | a dark band of trees behind the bridge |
| far shore, first | 0–100 | 49–53 | #a77063 #0e0b16 | hills in the haze, in front of them black trees |
| city, first | 60–82 | 47–52 | #d8a993 #463547 | four small groups of blocks to the right of the gate |
| clouds, first | 0–100 | 0–45 | #9b6255 #3d2d43 | broad wine-red streaks that run up from both sides |
| sky, first | 0–100 | 0–50 | #d4a696 #202448 | blue at the top, peach at the horizon, brightest behind the gate |
| bridge | 20–67 | 39–72 | #895c5c #1c192c | near arch: feet at 20–28, 69–72 and at 60, 53, crown at 48, 39; second arch x 57–67, y 40–50 |
| road | 0–71 | 47–88 | #3a2a34 #0a0913 | from the lower left edge up to the far bank |
| piers | 18–68 | 50–96 | #483644 #0b102b | near one x 18–31, y 75–96; middle one x 54–60, y 55–63; third x 64–68, y 50–54 |
| queue | 0–28 | 68–87 | #b0220f #180811 | a red string, three pairs wide |
| headlights | 30–44 | 58–69 | #dfdbd0 #514a43 | the empty road and nine hangers behind the first row, pale as paper |
| river | 0–100 | 47–100 | #694a4c #040712 | dusky pink at the far edge, nearly black at the lower right |
| banks | 17–100 | 43–52 | #22171b #191115 | |
| far shore | 0–100 | 36–47 | #7c504d #060914 | |
| city | 52–97 | 33–39 | #ac9580 #282033 | on the horizon, right half |
| clouds | 0–100 | 0–33 | #a36a66 #402f41 | |
| caption | 6–38 | 10–25 | #fff6ec | |
The eye goes from the red string to the white empty piece of road, over the two arches to the city.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 15 to 60 m | 61–100 | First frame: the outer wall of the road with its thick rail, the pickup, lane marks. Last frame: the near pier and the red string, 110 to 180 m away |
| Hero | 100 to 370 m | 29–72 | The near arch with its hangers and crossed beams |
| Middle | 370 to 670 m | 40–63 | The second arch, the middle pier, the waiting lights |
| Back | 700 m to 1.5 km | 43–59 | The approach with its lamps, the east bank with round tree crowns |
| Horizon | 2.5 to 8 km | 33–53 | Black trees, the city, two rows of hills in the haze |
| Sky | far | 0–50 | Clouds in three sizes, always moving a little |

### Ground
Under the lens lies the road: dark asphalt with dashed marks, red where the brakes shine on it. Its outer wall leads from the lower edge into the picture. Right of it the river, 38 m below, with flat waves in rows; each wave is a short level stroke, 2 to 4 % of the picture wide near the lens, a hair at the far bank. The river ends at the dark east bank, never in fog.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -371, 38.4, 16.5 | -240, 42.5, 1 | 44° |
| 3 | -371, 38.4, 16.5 | -240, 42.5, 1 | 44° |
| 4 | -372.2, 40.2, 25.1 | -233.1, 42.9, 0.6 | 44.1° |
| 5 | -378.3, 49.4, 66.1 | -198, 44.7, -1.6 | 44.9° |
| 6 | -387.3, 63, 109.7 | -145.9, 47.4, -4.9 | 46° |
| 7 | -394.2, 73.3, 128.1 | -106.5, 49.5, -7.3 | 46.8° |
| 8.1 | -396, 76, 132 | -96, 50, -8 | 47° |
| 9 | -396, 76, 132 | -96, 50, -8 | 47° |
For three seconds the lens hangs still beside the road, 6 m above it, just behind the last cars. Then it moves sideways out over the river, up and a little back, in one soft arc, and stops. Everything is sharp.

### Light and air
The sun has just gone down behind the hills, 9° left of the middle in the first frame, at x 60 in the last one. Its glow comes from behind the bridge: peach at the horizon, wine-red under the clouds, blue from above. Shadow side of the steel: cold blue. The cars bring their own light: red on asphalt and wall, warm white on the first 90 m behind the gate. Thin haze from 400 m on, corners darker. Lightest #dfdbd0 on the lit road, darkest #000513 in the near water.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | Traffic runs. Cars come in under the lens from the lower left and drive to the gate, five drive on ahead, five come towards us on the other side |
| .4–1.7 | The caption rises word by word |
| .7–4.2 | Event: the lights stop. The first row brakes at the gate, then row after row behind it, the next one every .4 s. The brake lights jump to double strength. The road behind the gate stays empty |
| 1–5 | At the other end the waiting lights come up, row by row |
| 3–8.1 | The lens goes out over the river and up |
| 4.2–6.5 | The last rows close up, small and far below |
| from 8.1 | The picture stands. Clouds drift, water moves, brake lights glow |

### Things
- bridge, road, piers, river, banks, far shore, city, lamps, sky: stay
- queue: moves, drives in and stops
- brake lights: change, get twice as bright row after row
- headlights: move with the first row, stop at the gate
- other cars: leave by action, they drive out of the picture
- waiting lights: enter by action, they drive up at the other end and stop
- clouds: move, slowly
- sun: stays, hidden behind the hills, only its glow is there
- buoy: stays, outside the picture

### Words and sound
Caption x 6, y 10–25, 78 px, two lines, up to 32 % wide, warm white, on dark violet cloud; under it the source line x 6, y 27–30, 28 px. The clouds behind it stay below middle grey. Sound: one car passes at .4 s from the right, one at 2 s from the left, quieter; then no engine any more, only crickets and far water. A deep soft tone at 7.2 s, when the picture comes to rest.

### Not like this
A traffic jam seen from the side. Police lights and barriers. A bridge that breaks. Cars that stop all at once. Cars that are only red dots from the start: near the lens they are bodies. A lit road that is empty because it was forgotten: the light must fall on it.

### Hand-over
The same bridge, the same river, the same red string of lights. The lens goes on from this place without a cut.

## Beat 2 · 8 s · "The bridge is still standing."

### Says
One night runs through in five seconds. The lights go, the stars go round, the bridge does nothing at all: it stands. Then the sun comes up exactly where its two arches meet.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| bridge | 8–92 | 39–54 | #57311e #381c0f | both arches from the side, the whole M, level. Crowns at 29, 39 and 71, 39; the valley at 50, 51. Every hanger to be seen against the sky |
| road | 0–100 | 52–54 | #583522 #3a2012 | one dark level band from edge to edge |
| piers | 6–94 | 54–61 | #ad7441 #402418 | at x 6–12, 49–51 and 88–94; the two outer ones show both shafts |
| running lights | 14–86 | 51–53 | #ffffff #b0301c | small sparks on the upper edge of the road |
| sun | 48–52 | 49–52 | #eaeaea | centre x 50, y 50.8, in the valley, cut below by the road |
| sky | 0–100 | 0–57 | #e5e2cd #323744 | white-gold round the sun, 30 % wide, then peach, brown-rose, grey-blue in the corners |
| clouds | 0–100 | 0–45 | #997a76 #575c6b | broad, soft, lit from below, a rose one at the top in the middle, a dark one behind the words |
| banks | 0–100 | 54–60 | #6c4b34 #402a1e | from both edges towards the middle, lower and paler on the way: the left one ends at x 36, the right one begins at x 63 |
| far shore | 36–63 | 55–60 | #d6b293 #a67e70 | trees, over them two pale rows of hills |
| river | 0–100 | 60–100 | #edd3ab #583c38 | gold under the sun, rose-brown at the sides, grey-blue in the waves of the foreground |
| mirror of the bridge | 14–86 | 67–85 | #b68a6b #775245 | broken into upright dark strokes, one for every hanger |
| buoy | 80–83 | 68–79 | #5a0f08 #1d0000 | nearly a dark shape, a thin gold edge on the left; its mirror image down to y 88 |
| caption | 6–66 | 10–17 | #fff6ec | |
First frame = last frame of beat 1. The eye goes to the sun, along the arches to both sides, then to the words.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 14 to 40 m | 68–100 | Water with waves as long as a hand is wide in the picture, bright on one side; the buoy at 30 m |
| Middle | 40 to 390 m | 60–68 | The path of the sun, the mirror of the bridge |
| Hero | 390 to 500 m | 39–61 | The bridge, 550 m wide |
| Back | 650 m to 2.6 km | 54–60 | Both banks, getting lower and paler towards the middle |
| Horizon | 2.6 to 8 km | 55–60 | Trees and hills in gold haze |
| Sky | far | 0–57 | Sun, glow, broad clouds |

### Ground
Water all the way. It is never a black plane: at every second a light lies on it. What fills the way:

| s | River | Banks and far shore | City and lamps |
|---|---|---|---|
| 1 | dusky pink behind the bridge, near water dark blue with rows of waves | far shore from x 0 to 45, black against pink water; east bank from there to the right edge | city x 62–100, all windows lit |
| 1.8 | pink fades to grey-violet, a soft patch of glow at x 50–75, y 55–65 | the same, two tones darker, the hills still pale behind it | city x 78–100, y 36–43; lamps in a curve at x 76–80, y 44–49 |
| 2.4 | dark blue, a cool shimmer under the first arch and right of the middle pier; the mirror image of the piers | trees black, hills blue-grey; through the hangers one sees water and shore | city x 87–100, y 42–47, leaves through the right edge until 2.8; lamps x 84–94, y 47–50 |
| 3 | rose-grey shimmer from x 0 to 75, y 57–68, the front blue-black with waves | far shore x 0–42, east bank x 42–100 | lamps x 0–22, y 51, each with a stroke of light in the water, and x 94–98, y 52 |
| 3.8 | rose, bright under the bridge, the mirror of the hangers appears at x 45–85, y 68–78 | west bank enters at the left edge; both banks brown-violet | the last lamps go out one after the other |
| 5 | gold round the middle pier, warm brown to the sides | both banks reach towards the middle, haze on the hills | none; the buoy comes in through the right edge at y 70–81 |

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -396, 76, 132 | -96, 50, -8 | 47° |
| 1 | -379, 73, 144 | -92, 49.6, -7.7 | 47.1° |
| 2 | -298, 58.6, 199 | -72, 47.8, -6 | 47.7° |
| 2.8 | -198, 40.6, 268 | -48, 45.5, -4 | 48.5° |
| 3.5 | -109, 24.7, 330 | -26, 43.5, -2.2 | 49.2° |
| 4.5 | -22, 9.1, 390 | -5, 41.5, -0.4 | 49.8° |
| 5.6 | 0, 5.2, 405 | 0, 41, 0 | 50° |
| 8 | 0, 5.2, 405 | 0, 41, 0 | 50° |
One long glide over the water, down and round to the side of the bridge, slow at both ends, fastest at 2.8 s. No stop, no cut. The valley of the M stays at x 58 to 62 until 3 s and then comes to the middle; the near arch leans out over the left edge by 14 % and comes back at 3.8 s. In the last picture the lens is 5 m above the water, a little below the road. Everything is sharp.

### Light and air
The glow in the sky never leaves the valley of the M. The sun goes on under the horizon in the same direction in which the lens sees the middle pier, and there it comes up again. This is a picture, not astronomy: one light, one path, from the red of the evening to the gold of the morning. Its bearing, measured from -z towards +x: 74° at 0 s, 58° at 2 s, 38° at 2.8 s, 19° at 3.5 s, 3° at 4.5 s, 0° from 5.6 s on. Its height: 1.2° at 0 s, -7° at 2.6 s, -1.2° at 4.6 s, 2.8° at 5.6 s, 4.6° from 6.6 s on.

| s | Sky above | At the horizon | Steel |
|---|---|---|---|
| 0 | #382637 | red-orange | blue edges, white where the headlights fall |
| 1.2 | #2c253e | wine-red, narrower | blue |
| 1.8 | #181f3d | rose strip under the clouds | blue, the light of the cars still on nine hangers |
| 2.6 | #091534 | pale violet #a493a3, 8 % high | dark blue lace #0a0c1a to #313146 before the pale strip |
| 3.4 | #4f4961 | rose #9f7f82 | grey-violet #574e64 |
| 4.4 | #605768 | peach | brown-violet |
| 5.4 | #746169 | gold | brown, gold edges near the sun |

The darkest moment is 2.4 to 2.8 s. Even then the strip at the horizon is bright enough that every hanger can be counted, and the sky is blue, not black. The three skies are mixed softly, never switched. Shadows and the light of the sun on the steel begin only when the sun is above the horizon. The haze takes the colour of the sky without the disc of the sun, or the middle pier turns into a white block while the sun stands behind it. Last picture: lightest #eaeaea in the sun, darkest #1d0000 in the buoy, #381c0f in the steel.

### Seconds
| s | What happens |
|---|---|
| 0–.9 | The old caption and its source line leave upwards |
| .3–2.4 | The red goes out of the sky from the top down, the blue follows. The clouds run |
| .4–2.4 | The queue is led back. The last row goes first, the next one .1 s later. Each pair of brake lights draws a short red line to the left edge. The headlights go last and take the white from road and steel with them. The waiting lights go at the same time, row by row |
| .9–3.5 | Stars: they come out until 2.0 s, turn by 50° round their point, each with a tail that grows; from 2.7 s on they pale |
| 2.7–6 | Morning: the strip at the horizon gets higher, first rose, then peach, then gold. The clouds catch it from below |
| 3–4 | The lamps go out, one after the other from the right |
| 3.7–5.2 | The caption rises word by word |
| 4.8–6.6 | Event: the sun comes up. First light on both sides of the middle pier, just above the far trees (5.0 s, y 58). It climbs behind the pier, passes the road (5.7 to 6.1 s) and stands in the valley of the M. The gold runs over the river towards us |
| 5.6 | The lens comes to rest |
| 6–7.4 | Running lights come on, from the middle of the bridge to both ends, and drive in both directions, 4 % of the picture per second |
| from 7.4 | The picture stands. Water, buoy and running lights move, clouds drift slowly |

### Things
- bridge, piers, river, banks, far shore: stay
- road: stays, empty from 2.4 s to 6 s
- queue: leaves by action, it is led back to the left
- brake lights, headlights, waiting lights: leave by action, with their cars
- city: leaves by camera, through the right edge at 2.8 s
- lamps: change; they light the night and go out at dawn
- sky: changes from evening over night to morning
- clouds: move, run through the night and change their light
- stars: enter by light at .9 s, leave by light, they pale in the dawn
- sun: moves, goes round under the horizon and rises
- buoy: stays; from 4.9 s on it is in the picture, because the lens has come down to it. It slides in through the right edge and rocks
- running lights: enter by action at 6 s, the road is open again

### Words and sound
Caption x 6, y 10–17, 78 px, one line, up to 60 % wide, warm white, on the dark grey-blue cloud at the upper left; under it the source line x 6, y 20–22, 28 px. The sun stands 33 % lower, so its glow does not reach the words. Sound: at 1 s the cars roll away to the left, very soft; crickets alone until 2.4 s; then a tone that rises slowly and ends with the sun at 5.6 s; water gets nearer from 4 s on.

### Not like this
A fade to black. A second picture of the bridge after a cut. A sky that jumps from red to blue. Stars like rain: thick white strokes. A night in which half the picture is empty. The sun beside the bridge. A white block where the middle pier stands. Banks that end in the air. A buoy in fire-engine red that steals the look.

### Hand-over
The low sun in the middle of the picture. In the next scene the same warm light stands at the same place: it is the light of the flashlight on a page.
