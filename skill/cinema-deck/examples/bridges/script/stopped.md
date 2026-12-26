# stopped

**Claim:** One sentence on the phone stops the lights on the road, and because of it the bridge is still standing the next morning.
**Style:** Close to a photograph and still a picture of its own: real steel, real water, but few colours, a soft glow round every lamp, thick air between the layers, clouds like broad brush strokes. Red and violet in the evening, deep blue in the night, gold in the morning.
**Place:** The road bridge over the wide river at Memphis: two steel arches side by side, together a wide M. Beat 1 is the last half hour of an evening, beat 2 is one night until sunrise. Bridge, river, both banks, the far shore, the city and the lamps are there from second 0, also behind the lens and outside the picture. Nothing is changed for the morning except light, lamps and cars.
**Units:** 1 unit is 1 m. x to the right along the bridge, y up, z towards the river side from which we see the bridge at the end. Water at y = 0, road at y = 32. A bearing is a direction seen from above: 0° is -z, upstream; 90° is +x, along the road to the east bank.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| bridge | -137 to 137, 32, 0 | 274 × 48 × 29 | two equal arches, their middles at x = -137 and 137, their feet at x = -274, 0 and 274. Between them at x = 0 the valley of the M |
| road | -640 to 590, 30, 0 | 28 × 2 × 28 | one level, straight road, 28 m wide, 2 m thick, top at y = 32. At x = -640 and 590 it runs into the trees of the banks |
| piers | -550 to 550, 0, 0 | 11 × 27 × 34 | three big ones in the river at x = -274, 0 and 274, their heads at y = 27; under the approach on both sides three more, at x = ±366, ±458 and ±550, 55 % as wide |
| queue | -366 to -262, 32, 3.6 to 10.8 | 4.9 × 1.5 × 1.8 | 39 cars in 3 lanes at z = 3.6, 7.2 and 10.8, 13 rows. Row 1 stands at x = -263, 11 m past the foot of the first arch, already under its steel; every further row 8.6 m farther back, each car up to 1.6 m out of line |
| other cars | -228 to 58, 32, -10.8 to 10.8 | 4.9 × 1.5 × 1.8 | places at 0 s: 5 ahead of the queue, driving away; 5 on the lanes at z = -3.6 to -10.8, coming towards us |
| waiting lights | 262 to 322, 32.7, -10.8 to -3.6 | 1.4 | 21 single points, 3 lanes, 7 rows, 9.5 m from row to row, at the other end of the bridge; more than 650 m away a pair would be two pixels |
| river | -640 to 600, 0, -2600 to 1500 | 1200 | flows towards us, out of -z |
| banks | -900 to 900, 0, -2600 to 1500 | 300 × 44 | the shore wanders between x = 530 and 600 on the east side, between -570 and -640 on the west side. 7 to 20 m high at the water, 22 to 44 m with their trees 100 m farther in |
| far shore | -3000 to 3000, 0, -2600 to 2600 | 6000 × 60 | trees on the water 2.6 km away, behind them hills, 5 to 8 km away. It closes the river upstream too |
| city | 17500 to 20000, 0, -9700 to 7200 | 16900 × 1360 | not a place but a direction: drawn as if it stood 20 km away. It reaches from bearing 61° to 111°, the tallest blocks at 86°, nearly straight along the road. The blocks rise 0.9° to 3.9° over the horizon, their foot is behind the trees. It never gets nearer or larger; it only moves through the picture when the lens turns |
| lamps | 300 to 760, 41 to 57, -102 to -12 | 1 | 11 street lamps, one every 46 m, on an exit road. It leaves the bridge road at x = 300 and bends to the left: z = -12 at x 300, -27 at 484, -45 at 576, -102 at 760. Only its lamps are seen, the trees hide the rest. And about 60 small lamps along the whole far shore, 1° over the horizon, on the line of its trees |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| bridge | solid | `kit.world`, one distance formula for one arch, mirrored at x = 0 | 2 arches, 274 m wide. The chords are parabolas: the upper one 1 + 47 × (1 - u²) m over the road, the lower one 0.4 + 38.5 × (1 - u²), u = distance from the middle of the arch ÷ 137. They meet at the feet: a sickle, not a half circle. 18 fields of 15.2 m; at every joint a hanger straight down to the road, between the chords in every field one slanting bar. Two such walls of steel 28 m apart. Over the road they are joined where the upper chord is more than 12 m high: at each of these 15 joints one beam straight across, in each of the 14 fields between them an X of two bars. The first beam hangs 19 m over the road at x = -244: this is the gate. Chords 1.1 m thick, beams 0.8, bars 0.6, hangers 0.3 m, never thinner in the picture than one pixel | The hero. The M is its face: recognised at one glance in the evening, at night and in the morning. The valley of the M is the gate for the sun | stays standing |
| road | solid | same formula; asphalt with lane marks | 6 lanes, dashed marks 3.4 m long every 12 m, a wall 0.95 m high in the middle and at both edges, girders 4 m deep below | Carries the lights. Its outer wall is the nearest body to the lens in the first frame. Without the empty road "closed" cannot be seen | stays, empty, then used again |
| piers | solid | same formula; rough pale concrete | each of the big ones: two shafts 6.8 m wide, 18 m apart, a beam across their heads on which the girders lie, a foot of 11 × 34 m that stands 4 m out of the water | They bear it all. They tie the bridge to the water; without them it floats | stay |
| queue | solid | library `sedan` and `pickup` of this deck; two of five sedans blue #3b5a80, the others as they are, the pickups grey #7a8088 | 39 cars, 4.7 and 5.2 m long, 5 pickups among them | People who were stopped in time. Near the lens they are real cars; from the river only their lights are left | backed out at the start of the night, through the left edge |
| brake lights | light | two flat lit lenses per car plus their glow on the road, computed in the world | 39 pairs, each lens 48 × 17 cm. They burn from the first second on, all these cars are braking | The red of the word from the scene before. One pair after the other: that is the closing of the bridge | go with the cars, one pair after the other |
| headlights | light | two lit lenses per car, seen only from in front; dipped beams, those of the first row light road and steel | 1 pool of light, 90 m long, that reaches the lower ends of six hangers on each side and ends 9 m above the road | Shows what the cars look at: an empty road and white steel. Without it the emptiness is only dark | go with the cars |
| other cars | solid | the same models | 5 and 5 | In the first seconds the road still works. They make the stop visible; when the last of them has left, the bridge is empty | drive off the bridge, five at each end |
| waiting lights | light | white points with a glow | 21 | The other end is closed too, in both directions, as the speaker says | backed out too, behind the trees of the east bank |
| river | solid | plane with `kit.waves` (long waves 23 m, short ones 4 m) and small ripples in the world | 1.2 km wide, as far as one can see | The dark, calm half of the picture. It doubles every light: the evening glow, the lamps, the sun | stays, flows |
| banks | solid | in the same formula: earth and round tree crowns with noise; in the morning with a normal of their own | 2; at sunrise the flanks are dark, the crowns have a gold edge, brightest beside the sun, and mist lies on the first 10 m over the water | The river has edges and the road arrives somewhere. They must run on for 2.6 km, or they end in the air like a cut cake. Without edge and mist they are flat yellow cut-outs | stay |
| far shore | solid | drawn by direction in three layers, because at 2.6 km nothing shifts any more: hills, trees, water line | trees 0.5° to 1.1° over the horizon, 1 to 2 % of the picture; hills 1.4° to 2.3°, 3 to 4 % | Closes the world all round. Behind every opening of the bridge there is land, never nothing | stays |
| city | solid | drawn by direction: blocks with lit windows, each window at least 3 pixels wide with soft edges | about 40 blocks, 2 to 8 % of the picture high, in groups with gaps, lower to both sides | People for whom the bridge matters. Gives the scale of the river | leaves by camera in beat 2, on the right |
| lamps | light | points with a glow and a stroke of light in the water | 11 on the exit road, about 60 along the far shore | They carry the night after the city has gone. Without them the far side dies between 2 and 3 s | go out at dawn, one after the other |
| sky | air | computed: three skies, evening, night and morning, mixed by three weights that always add up to 1 | whole upper half | The clock of beat 2. Its glow never leaves the valley of the M | stays |
| clouds | air | the same soft streaks in all three skies, they only change their light | 40 % of the sky; in the night they run by 50° to the left, towards us | They run while the night runs: the eye reads time. Red, then dark with a rose lower edge from the lights of the towns, then rose and gold | stay |
| stars | light | points that turn round one place at bearing -33°, 51° high, far outside the picture at the upper left | about 30 clear ones, .15 to .3 % of the picture's height wide, far apart and of very different brightness, and about 300 faint ones that crowd in one band, from the right arch to the upper middle; no tails, never evenly spread; none closer than 4° to the horizon, so none stands between the hangers | Say "night" at once, and that hours pass | fade in the dawn |
| sun | light | the sun of the sky and the light of the world | disc 2.7° across, that is 3 % of the width and 5 % of the height, soft edge; round it a glow 30 % wide | The event of beat 2. It rises where the arches meet, because that is where one thinks the bridge would break | stands in the valley of the M |
| running lights | light | pairs of points on four lanes (z = ±3.6 and ±7.2), white in front, red behind, computed in the world | on each lane one car every 26 m, up to 7 m out of step, every third place empty. The wall would hide them from below; let their light through it, so 15 to 20 sparks of 0.2 % show at a time, faint, for the sun is up | The bridge works again. Without them "standing" is only a monument | keep running |

## Life

**Here:** Drivers sit in 39 cars with their feet on the brakes, others drive off the bridge, and later the running lights show traffic again.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | river | the flat waves move in rows | 1, 2 |
| middle | other cars | drive off the bridge, 5 ahead at 60 m/s and 5 towards us at 46 m/s | 1 |
| back | clouds | drift slowly over the hills | 1, 2 |
| middle | running lights | drive on four lanes, 24 m per second | 2 |
| back | stars | turn round their point by 15° per second | 2 |

## Beat 1 · 9 s · "They closed it the same day."

### Says
The word from the phone has arrived. Red lights stand, row after row, and behind the first row the road is empty: that is what "closed" looks like. From above one sees how much bridge there is and how few lights.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| bridge, first | 36–59 | 29–62 | #d3957c #21111e | the near arch from behind, like a gate: left leg slanting from 36, 61 to 46, 30, right leg upright at x 56 to 59; the crossed beams over the road and the left hangers pale in the light of the cars |
| road, first | 0–59 | 56–100 | #180f1b #020008 | runs from the lower left edge into the gate. Its outer wall from x 37–46 at the lower edge up to 58, 61: night-blue top #2b2352, pale rose side #653843. Below it a dark groove and the pale edge of the road plate, x 50–55 at the lower edge. No red on them, the lens looks at their outer side |
| queue, first | 17–54 | 56–98 | #b01e07 #450000 | 11 cars on their way to the gate, the nearest a pickup at x 17–31, y 83–98 |
| brake lights, first | 17–54 | 57–95 | #e2b25a #bf1a00 | pairs, white-hot in the middle, red round it and on the asphalt under them, 2 % wide on the pickup, points at the gate |
| river, first | 56–100 | 59–100 | #422b33 #271c27 | on the right, with one broad shadow of the bridge at x 56–60; on the left only a strip at y 58–72 |
| banks, first | 0–100 | 53–59 | #1a1419 #100e14 | a dark band of trees behind the bridge |
| far shore, first | 0–100 | 49–53 | #a77063 #0e0b16 | hills in the haze, in front of them black trees |
| city, first | 60–82 | 47–52 | #d8a993 #463547 | four small groups of blocks to the right of the gate; two low ones left of it at x 30–34, and lit windows between the hangers |
| clouds, first | 0–100 | 0–45 | #9b6255 #3d2d43 | broad wine-red streaks that run up from both sides |
| sky, first | 0–100 | 0–50 | #d4a696 #202448 | blue at the top, peach at the horizon, brightest behind the gate |
| bridge | 20–67 | 39–72 | #895c5c #1c192c | near arch: feet at 20–28, 69–72 and at 60, 53, crown at 48, 39; second arch x 57–67, y 40–50 |
| road | 0–71 | 47–88 | #3a2a34 #0a0913 | from the lower left edge up to the far bank |
| piers | 18–68 | 50–96 | #483644 #0b102b | near one x 18–31, y 75–96; middle one x 54–60, y 55–63; third x 64–68, y 50–54 |
| queue | 0–28 | 68–87 | #b0220f #180811 | a red string, three pairs wide |
| headlights | 30–44 | 58–69 | #dfdbd0 #514a43 | the empty road and the first six hangers on each side, pale as paper |
| river | 0–100 | 47–100 | #694a4c #040712 | dusky pink at the far edge, nearly black at the lower right |
| banks | 17–100 | 43–52 | #22171b #191115 | |
| far shore | 0–100 | 36–47 | #7c504d #060914 | |
| city | 52–97 | 33–39 | #ac9580 #282033 | on the horizon, right half |
| clouds | 0–100 | 0–33 | #a36a66 #402f41 | |
| sky | 0–100 | 0–39 | #ca876c #322538 | peach at the horizon, brightest at x 60–72, dark violet at the top edge |
| caption | 6–38 | 10–25 | #fff6ec | |
The eye goes from the red string to the white empty piece of road, over the two arches to the city.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 15 to 60 m | 61–100 | First frame: the outer wall of the road with its thick rail, the pickup, lane marks. Last frame: the near pier and the red string, 110 to 180 m away |
| Hero | 100 to 370 m | 29–72 | The near arch with its hangers and crossed beams |
| Middle | 370 to 670 m | 40–63 | The second arch, the middle pier, the waiting lights |
| Back | 700 m to 1.5 km | 43–59 | The approach, the street lamps, the east bank with round tree crowns |
| Horizon | from 2.6 km | 33–53 | Black trees, two rows of hills in the haze, the city |
| Sky | far | 0–50 | Clouds in three sizes, always moving a little |

### Ground
Under the lens lies the road: dark asphalt with dashed marks, red where the brakes shine on it. Its outer wall leads from the lower edge into the picture. Right of it the river, 38 m below, with flat waves in rows; each wave is a short level stroke, 2 to 4 % of the picture wide near the lens, a hair at the far bank. The river ends at the dark east bank, never in fog.

Where the cars are:

| Row of the queue | Stands at x | At rest at s, lanes z = 3.6, 7.2, 10.8 | Place at 0 s |
|---|---|---|---|
| 1 | -263 | 0.9, 1.1, 1.3 | -279, -283, -291 |
| 2 | -272 | 1.3, 1.6, 1.8 | -301, -311, -316 |
| 3 | -280 | 1.5, 2.0, 2.2 | -317, -334, -343 |
| 4 | -289 | 2.0, 2.3, 2.6 | -344, -354 (the pickup), -368 (behind the lens) |
| 5 to 13 | -297 to -366 | every row 0.42 s later, the last car at 6.2 | behind the lens, -381 to -612 |

They come at 46 m/s and brake softly. The way still to go is 46 × (r - 0.9 × (1 - e^(-r ÷ 0.9))) m, r = seconds until the car stands. The five ahead start at x = -49, -99, -146, -186 and -228 and keep 60 m/s: the last one leaves the first arch at 3.8 s and the bridge at 8.4 s. Then they are points of 0.1 % on the approach, until the trees hide them. The five oncoming ones start at 58, -5, -67, -118 and -179 with 46 m/s and leave the picture through the left edge, the last one at 8.4 s. The waiting lights stand between x = 280 and 489 at 0 s, already on the bridge or right behind it, and come in with the same speed and the same brake.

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
The sun has just gone down behind the hills. It stands at bearing 74°, 1.2° over the horizon, but the hills there are 1.4° to 2.3° high: no disc, no direct sunlight and no shadows until the morning, only its glow, 9° left of the middle in the first frame, at x 60 in the last one. The glow comes from behind the bridge: peach at the horizon, wine-red under the clouds, blue from above. On its side the steel is a little warmer, on the shadow side cold blue. The cars bring their own light: red on the asphalt, warm white on the first 90 m behind the gate. Thin haze from 400 m on, corners darker. Lightest #dfdbd0 on the lit road, darkest #000513 in the near water.

### Seconds
| s | What happens |
|---|---|
| 0–.9 | Traffic runs. Cars come in under the lens from the lower left and drive to the gate, five drive on ahead, five come towards us on the other side |
| .4–1.7 | The caption rises word by word |
| .9–4.3 | Event: the lights stop. The first row comes to rest at the gate, then row after row behind it, the next one every .42 s, each with a soft brake. The road behind the gate stays empty |
| 1–4.8 | At the other end the waiting lights stop too, the first row at 1 s, then one row every .6 s |
| 3–8.1 | The lens goes out over the river and up |
| 4.3–6.2 | The last rows close up, small and far below |
| from 8.4 | The last car has left the bridge: 520 empty metres between the two queues. The picture stands. Clouds drift, water moves, brake lights glow |

### Things
- bridge, road, piers, river, banks, far shore, city, lamps, sky: stay
- queue: moves, drives in and stops
- brake lights: move with their cars, always at the same strength
- headlights: move with the first row, stop at the gate
- other cars: leave by action, they drive out: five through the left edge, five over the far end of the bridge
- waiting lights: enter by action, they come out of the trees at the other end and stop
- clouds: move, slowly
- sun: stays, hidden behind the hills, only its glow is there

### Words and sound
Caption x 6, y 10–25, in the heading type of the deck (`kit.captions`, a light and wide sans), 78 px, two lines, "They closed it" and "the same day.", up to 32 % wide, warm white, on dark violet cloud; under it the source line "NPR / Associated Press, 2021", x 6, y 27–30, 28 px. The clouds behind it stay below middle grey. Sound: one car passes at .4 s from the right, one at 2 s from the left, quieter; then no engine any more, only crickets and far water. A deep soft tone at 7.2 s, when the picture comes to rest.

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
| running lights | 8–92 | 51–53 | #ffffff #b0301c | small sparks on the upper edge of the road |
| sun | 48–52 | 48–52 | #eaeaea | centre x 50, y 50.8, in the valley; the upper two thirds of the disc, the road cuts off the rest at y 52 |
| sky | 0–100 | 0–57 | #e5e2cd #323744 | white-gold round the sun, 30 % wide, then peach, brown-rose, grey-blue in the corners |
| clouds | 0–100 | 0–45 | #997a76 #575c6b | broad, soft, lit from below, a rose one at the top in the middle, a dark one behind the words |
| banks | 0–100 | 54–60 | #b08a5a #6c4b34 | from both edges towards the middle, lower and paler on the way: the left one ends at x 36, the right one begins at x 63 |
| far shore | 36–63 | 55–60 | #d6b293 #a67e70 | trees, over them two pale rows of hills |
| river | 0–100 | 60–100 | #edd3ab #583c38 | gold under the sun, rose-brown at the sides, grey-blue in the waves of the foreground |
| mirror of the bridge | 14–86 | 70–84 | #b68a6b #775245 | broken into upright dark strokes, one for every hanger; the piers mirror from y 61 to 70 |
| caption | 6–66 | 10–17 | #fff6ec | |
First frame = last frame of beat 1. The eye goes to the sun, along the arches to both sides, then to the words.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 14 to 40 m | 68–100 | Water with waves as long as a hand is wide in the picture, bright on one side, and nothing else |
| Middle | 20 to 390 m | 60–84 | The path of the sun, the mirror of the bridge |
| Hero | 390 to 500 m | 39–61 | The bridge, 550 m wide |
| Back | 650 m to 2.6 km | 54–60 | Both banks, getting lower and paler towards the middle |
| Horizon | 2.6 to 8 km | 55–60 | Trees and hills in gold haze |
| Sky | far | 0–57 | Sun, glow, broad clouds |

### Ground
Water all the way. It is never a black plane: at every second a light lies on it, and in the darkest moment the near water is still blue, #081128 with crests #142243, so that rows of waves can be seen down to the lower edge. What fills the way:

| s | River | Banks and far shore | City and lamps |
|---|---|---|---|
| 1 | dusky pink behind the bridge, x 0–30, y 47–62, and right of it, x 70–100, y 52–65; near water dark blue with pink strokes | black trees along the whole horizon, y 40–43, pale hills over them; under them the brown east bank, y 43–51, thin at the left edge | city x 55–100, y 34–40, all windows lit; street lamps x 66–69, y 43–47 |
| 1.8 | grey-violet behind the first arch, x 0–18, y 47–60; a soft patch of glow at x 75–100, y 57–70 | the same, two tones darker, the hills still pale; east bank from x 12 to the right edge, y 46–55 | city x 77–100, y 36–43; street lamps in a curve at x 74–79, y 45–49 |
| 2.4 | blue; a cool shimmer under the first arch, x 0–33, y 50–57, and right of the middle pier, x 62–80, y 57–66; the dark mirror image of the piers | trees black, x 0–27, hills blue-grey; through the hangers one sees water and shore; east bank from x 27 on | city x 84–100, y 41–47; street lamps x 83–91, y 48–51 |
| 3 | rose-grey shimmer from x 0 to 80, y 57–70, in front blue with waves | far shore x 0–52, y 50–54, east bank x 40–100 | the last low blocks leave through the right edge; lamps of the far shore between the hangers, x 1–22, y 50, and at x 94–98, y 52 |
| 3.8 | rose, bright under the bridge; the arches lie as soft dark patches at x 45–85, y 68–78, without a single hanger | the west bank has come in at the left edge, x 0–27, y 55–61; east bank x 55–100 | a string of lamps under the road, x 16–38, y 55; they go out from the right |
| 5 | gold round the middle pier, warm brown to the sides | both banks reach towards the middle, haze on the hills | none |

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -396, 76, 132 | -96, 50, -8 | 47° |
| 0.5 | -393.5, 75.6, 133.7 | -95.4, 49.9, -8 | 47° |
| 1 | -379.1, 73, 143.7 | -91.9, 49.6, -7.7 | 47.1° |
| 1.5 | -347.2, 67.3, 165.6 | -84.2, 48.9, -7 | 47.4° |
| 2 | -298.4, 58.6, 199.3 | -72.3, 47.8, -6 | 47.7° |
| 2.4 | -250.3, 50, 232.4 | -60.7, 46.7, -5.1 | 48.1° |
| 2.8 | -198, 40.6, 268.5 | -48, 45.5, -4 | 48.5° |
| 3.2 | -145.7, 31.2, 304.6 | -35.3, 44.3, -2.9 | 48.9° |
| 3.6 | -97.6, 22.6, 337.7 | -23.7, 43.2, -2 | 49.3° |
| 4 | -57.3, 15.4, 365.5 | -13.9, 42.3, -1.2 | 49.6° |
| 4.5 | -21.9, 9.1, 389.9 | -5.3, 41.5, -0.4 | 49.8° |
| 5 | -4.1, 5.9, 402.2 | -1, 41.1, -0.1 | 50° |
| 5.6 | 0, 5.2, 405 | 0, 41, 0 | 50° |
| 8 | 0, 5.2, 405 | 0, 41, 0 | 50° |
One long glide on a straight line over the water, down and round to the side of the bridge. The share of the way at second t is q³ × (6q² - 15q + 10), q = t ÷ 5.6: slow at both ends, fastest at 2.8 s. No stop, no cut. The valley of the M stays at x 57 to 59 until 3 s and then comes to the middle; the near arch leans out over the left edge by 14 % at 1.9 s and comes back at 3.8 s. In the last picture the lens is 5 m above the water and 27 m below the road. Everything is sharp.

### Light and air
The glow in the sky never leaves the valley of the M. The sun goes on under the horizon in the same direction in which the lens sees the middle pier, and there it comes up again. This is a picture, not astronomy: one light, one path, from the red of the evening to the gold of the morning.

| s | Sun, bearing and height | Sky, middle of the top edge | At the horizon, by the valley | Steel, light and dark |
|---|---|---|---|---|
| 0 | 74°, 1.2° | #322538 | peach #ddac8d | blue edges, white where the headlights fall |
| 1 | 72°, -1.5° | #2a2339 | rose #d7a894 | #221a2b #0a0c1d, six hangers on each side still white |
| 1.8 | 62°, -5.1° | #151d3b | #b8969b, narrower | blue #15182f #040718, a last pale rest of the headlights on the nearest leg |
| 2.6 | 43°, -7° | #07112e | pale violet #b3a9be, as high as the arches | black lace #05060e before the pale strip: the bridge is a silhouette, never blue on blue |
| 3.4 | 21°, -5.8° | #262944 | rose #988b9b | #1d2039 #0a0a14 |
| 3.8 | 13°, -4.5° | #41405a | rose #c8adaa | grey-violet #312f45 #241f2d |
| 4.4 | 4°, -2.1° | #53526b | peach #dbbfaa | brown-violet #463b4b #342831 |
| 4.8 | 1.3°, 0.05° | #6f5862 | #ead6c6 | brown-violet, the first sliver beside the pier |
| 5 | 0.6°, 0.75° | #795d61 | #ecdac8 | brown #4c3a43 #3b292b |
| 5.6 | 0°, 2.8° | #846a6d | gold #efdfbf | #503531 #3e2520, gold edges near the sun |
| from 6.6 | 0°, 4.6° | #8d706e | #eee3bf | #512e21 #402216 |

Where the sun stands: always behind the land. The trees of the far shore, up to 1.1° high, hide it. The hills behind them, up to 2.3°, are only haze: its disc shines through them, nearly as bright as over them. So its first light is a sliver right over the trees, at y 57, and not over the hills.

How the three skies are mixed: the evening goes from .3 to 2.4 s. The morning comes with the square of the time: 0 at 2.7 s, 4 % at 3.4, 11 % at 3.8, 27 % at 4.4, 49 % at 5, 77 % at 5.6, all at 6 s. It is about fifteen times as bright as the night; mixed evenly in time it would jump. What is left over is night. So the picture gets brighter by the same step in every second.

The darkest moment is 2.4 to 2.8 s. Even then the strip at the horizon is bright enough that every hanger can be counted, and the sky is blue, not black. Sunlight and shadows on the steel begin at 4.9 s and grow with the share of the morning. The haze takes the colour of the sky without the disc of the sun, or the middle pier turns into a white block while the sun stands behind it. Last picture: lightest #eaeaea in the sun, darkest #381c0f in the steel.

### Seconds
| s | What happens |
|---|---|
| 0–.9 | The old caption and its source line leave upwards |
| 0–2 | The queue is backed out, while the lens is still nearly at rest. Every car rolls backwards as it stands, red lights first, all its lights on. The last row starts at .05 s, every row before it .08 s later, row 1 at 1 s; each goes back by 130 × r² m, r = seconds since its start. So the red string is pulled out through the left edge like a thread, row 1 at 1.5 s. The headlights of row 1 go with it: the white leaves the hangers from right to left and is gone at 1.9 s. The waiting lights do the same to the other side, from .1 s on, and are behind the trees of the east bank at 2.3 s |
| .3–2.4 | The red goes out of the sky from the top down, the blue follows. The clouds run |
| .9–3.5 | Stars: they come out until 2.0 s, turn by 15° per second round their point; from 2.7 s on they pale |
| 2.7–6 | Morning: the strip at the horizon gets higher, first rose, then peach, then gold. The clouds catch it from below |
| 3–4.4 | The lamps go out, one after the other from the right |
| 4.2–5.2 | The caption rises word by word (`say` .46: the first letters show half a second after it) |
| 4.8–6.6 | Event: the sun comes up behind the middle pier. At 4.8 s a first sliver on both sides of the pier, right over the far trees. At 5.2 s half of the disc. At 5.6 s its upper edge comes over the road into the valley of the M. At 6.6 s it rests there. The gold runs over the river towards us |
| 5.6 | The lens comes to rest |
| 6–7.4 | Running lights come on like a wave, in the middle of the bridge at 6 s, at both ends of the picture at 7.4 s. Each one drives from the moment it is lit, on the near lanes to the right, on the far ones to the left, 24 m or 3.6 % of the picture per second |
| from 7.4 | The picture stands. Water and running lights move, clouds drift slowly |

### Things
- bridge, piers, river, banks, far shore: stay
- road: stays, empty from 2 s to 6 s
- queue: leaves by action, it is backed out through the left edge, all gone at 1.6 s
- brake lights, headlights: leave by action, with their cars
- waiting lights: leave by action, backed out behind the trees of the east bank
- city: leaves by camera, through the right edge, the tall blocks by 2.6 s, the last low ones at 3 s
- lamps: change; they light the night and go out at dawn
- sky: changes from evening over night to morning
- clouds: move, run through the night and change their light
- stars: enter by light at .9 s, leave by light, they pale in the dawn
- sun: moves, goes round under the horizon and rises
- running lights: enter by action at 6 s, the road is open again

### Words and sound
Caption x 6, y 10–17, in the same heading type, 78 px, one line, up to 60 % wide, warm white, on the dark grey-blue cloud at the upper left; under it the source line "Wikipedia, Hernando de Soto Bridge, 2026", x 6, y 20–22, 28 px. The sun stands 33 % lower, so its glow does not reach the words. Sound: at .3 s the cars roll away to the left, very soft; crickets alone until 2.4 s; then a tone that rises slowly and ends with the sun at 5.6 s; water gets nearer from 4 s on.

### Not like this
A fade to black. A second picture of the bridge after a cut. A sky that jumps from red to blue or from blue to rose. Cars that turn round one by one: that is a second story. Lights that go out while their cars still stand there. Stars with tails: short strokes looked like rain, long arcs like scratches, to four strangers out of four. A bridge that is blue on a blue sky. A night in which half the picture is empty. The sun beside the bridge. A white block where the middle pier stands. Banks that end in the air. Any single dark thing in the water, a buoy, a boat, a post: it is the darkest spot of the last picture and steals the look from the bridge. The hangers in the mirror image: a comb of stripes.

### Hand-over
The low sun in the middle of the picture. In the next scene the same warm light stands at the same place: it is the light of the flashlight on a page.
