# fog

**Claim:** The bridge we trust because it stands still was built to move. Its road may swing 27.7 feet to the side, and nothing is wrong.
**Style:** A picture of its own, not a photograph: low light in fog, a soft glow round every lamp, few colours (orange-red steel, grey-brown fog, cream light, deep teal water). Proportions are true, shapes are simple: towers of stepped blocks, a railing of straight bars. Rust and stains only near the lens. No hard black.
**Place:** The Golden Gate Bridge early in the morning. The whole bridge stands there from the first second: two towers, the road between them, the water 75 m below. Fog lies on the water like a second sea and covers both shores, so there is no land and no town in the picture. No cars, no people, the walkway is ours. The lens begins inside the fog, on the left walkway, 135 m in front of the near tower.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. Water at y = 0, top of the road at y = 75. The bridge runs straight along z: near tower at z = 640, far tower at z = -640, middle of the bridge at z = 0. The whole scene is one computed world (`kit.world`, a picture worked out per pixel); all sizes are the true ones, the swing too.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| road | 0, 74.1, 0 | 20.7 × 0.9 × 1966 | the lanes between the two barriers, top at y 75; runs past the lens to z = 983 and on the other side to z = -983 |
| walkway | -13.4 to -10.4, 75, -983 to 983 | 0.26 | the left one, the lens begins on it; the same on the right, x 10.4 to 13.4; its top lies 26 cm above the road |
| barrier | -10.45, 75, 0 | 0.24 × 0.75 × 1966 | low steel wall between walkway and road; the same at x = 10.45 |
| railing | -13.2, 75, 0 | 0.2 × 1.5 × 1966 | at the outer edge of the walkway; the same at x = 13.2. Its posts stand at every multiple of 3.81: z = 773.4, 769.6, 765.8, 762 and so on; the slabs of the walkway have their joints at every multiple of 3 |
| truss | -13.7 to 13.7, 67.5, -983 to 983 | 8.1 | carries the road, from y 67.5 up to y 75.6: along its outer edges it stands 60 cm higher than the lanes |
| near tower | 0, 75, 640 | 37.6 × 155.5 × 16 | the part above the road, top at y 230.5; below the road the same two legs go on for 75 m, down into the water. The legs stand on the edges of the road: barrier, walkway and railing run into them and come out behind. In beat 1 fog hides the place, later it is never seen |
| far tower | 0, 75, -640 | 37.6 × 155.5 × 16 | the same tower again |
| cables | -13.7 to 13.7, 75 to 227, -983 to 983 | 0.94 | two, at x = -13.7 and 13.7. Between the towers y = 79 + 148 × (z ÷ 640)², so 4 m above the road in the middle and 227 m at the towers; outside the towers down to the road at z = 983 and -983, sagging 10 m |
| hangers | -13.7 to 13.7, 75 to 227, -960 to 960 | 0.08 | upright pairs from every cable to the road, one pair every 15.24 m: z = 777.2, 762, 746.8, 731.5, 716.3 and so forth to the far end |
| road lamps | -10.6 to 10.6, 75, -960 to 960 | 9.3 | on both sides of the road, their feet in the barrier, one every 45.72 m: z = 777.2, 731.5, 685.8, 640.1 and on in the same step |
| water | -3000 to 3000, 0, -3000 to 3000 | 0.3 | one sheet under everything |
| fog | -3000 to 3000, 0, -3000 to 3000 | 128 | from the water up to y 128 on average, tops up to 170 m, hollows down to 95 m; around the near tower only up to 100 m. In beat 3 there is none below the lens any more |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| road | solid | computed world (`kit.world`), skin `asphalt` | 1, 90 cm thick. Six lanes of 3.05 m, on both sides a shoulder of 1.2 m without a line. White dashes 18 cm wide and 3.6 m long, one every 12 m, on the lines at x = 3.05, 6.1, -3.05 and -6.1. A double yellow line in the middle, each stripe 24 cm wide, 8 cm apart. A dark joint, 10 cm wide, straight across every 15.24 m. Paint worn, two darker wheel tracks in every lane | The hero. In beat 1 it is what we trust, in beat 3 it is what moves. Its lanes are the scale for the swing. Without them the number stays a number | has swung 8.44 m to the side and stays there |
| walkway | solid | computed world, skin `concrete` | 2, each 3 m wide; slabs with a dark joint every 3 m, stained | Where we stand. Without it the lens floats | swings with the road |
| barrier | solid | computed world, skin `flaked`, red paint | 2, 24 cm wide, 75 cm high, a plain box | Leads the eye to the tower; from above the clear edge of the road | swings with the road |
| railing | solid | computed world, skin `flaked`: the scan gives stains and blisters, the paint the colour; rust at the edges | 2. Top rail 20 cm wide, 14 cm high, its upper side 1.43 m above the road. Lower rail at 36 cm. Square pickets, 4.4 cm thick, one every 19 cm. Posts 18 × 18 cm, 1.5 m high, one every 3.81 m, their heads stand out 7 cm above the rail. Outside of it, seen through the pickets, the edge beam of the road, 84 cm wide | The nearest steel, at hand height: we could hold on to it. It leads into the fog. Without it the left half has no ground | swings with the road |
| truss | solid | computed world, red paint | 1, along both edges: upper chord 84 cm wide and 1.1 m high at the road, lower chord 7 m below it, a post every 7.62 m, one diagonal in every field, a cross beam under the road at every post | Seen from outside in beat 2 it says how high the road hangs. Without it the road is a strip of paper | swings with the road, hidden under it |
| near tower | solid | computed world, red paint | 2 legs, their middles at x = -13.7 and 13.7. Each one 10.2 m wide and 16 m deep at the road; at 38, 76 and 114 m above the road it steps in on all four sides alike: 9 × 13.9, 7.7 × 11.8, 6.5 × 9.7 m; on top a block 4 × 6 m, 3.5 m high, up to y 230.5. Upright grooves in every face, 1.1 m wide, one every 3.1 m, 45 cm deep. Four cross walls between the legs: y 102 to 116, 141 to 153, 178 to 189, 215 to 224; 9.2, 7.8, 6.4 and 5 m deep; their underside bends down at the legs by up to 3.6 m, so every window has round shoulders; upright grooves every 2.6 m. So there are three windows, 25 m high, and one gate over the road, 27 m high | Beat 1: the reason why the eye goes in. Beat 2: the only body in the white sea. It does not move, so it is the measure for what does | stays; behind the lens in beat 3 |
| far tower | solid | the same | 1 | Says how long the road is: 1,280 m from tower to tower | stays; outside the picture in beat 3 |
| cables | solid | computed world; from far away they are thinner than a pixel, so cut them exactly as curves in their plane instead of marching to them | 2, 94 cm thick; at every pair of hangers a band 1.24 m thick and 1 m long | The road hangs on them, that is why it can swing. In beat 2 they are the only lines that go down into the white | swing with the road |
| hangers | solid | as the cables | wire ropes 8 cm thick, two and two, 44 cm apart | Beat 1: upright lines that get closer and paler, they measure the fog. The first pair passes the lens | swing with the road |
| road lamps | solid, the head a light | computed world, a halo in the fog | pole 24 cm thick, 9.3 m high; arm 2.4 m long over the road; square head 48 × 64 × 40 cm at a height of 8.95 m, warm | Two rows of warm points say how the road runs on. From above their long shadows say how high they are | go out in beat 2 under the fog, then swing with the road |
| fog | air | the world itself: a volume with a surface of its own; in beat 3 the inside of it is drawn over the whole picture | from shore to shore. Its top: waves 240 m long and 60 m high, on them waves 80 m long and 32 m high; into that, clumps of 30, 12 and 5 m eat hollows up to 15 m deep. The edge is soft, 16 m wide, so near billows look like cauliflower and far ones like level rows. It drifts to the right and towards us, 1.8 m in a second. Inside it a third of a thing is gone after 55 m, half after 85 m, two thirds after 135 m, nine tenths after 210 m | Beat 1: hides the bridge, so that we trust what we do not see. Beat 2: the sea on which the towers stand. Beat 3: the white in which we turn from looking ahead to looking down | leaves by camera in beat 3, the lens sinks out of its lower side |
| water | solid | `kit.waves` in the world, foam on top | swell with a dark and a bright flank every 40 m, small steep waves, streaks of foam 3 to 10 m long | The height. In beat 3 the calm dark half for the words | stays |
| sky | air | computed: cream at the horizon, pale blue on top, a veil of thin cloud | whole width | Quiet ground for dark words in beat 2 | stays; outside the picture in beat 3 |
| sun | light | the sun of the world | 1 | Low from the left it models the fog and draws the edges of the tower | stays |
| dashed line | flat, a mark like type | drawn in the world at the height of the road, x = 13.7, right below the cable that lies nearer to the words | 1; white, 32 cm wide, dashes of 2.6 m, gaps of 80 cm | Says where the outer edge of the bridge was. Without it nobody sees that the road has moved | stays |
| hatched strip | flat, a mark like type | drawn in the world at the height of the road | between the dashed line and the cable that has moved away from it; pale, see-through, slanting stripes 45 cm wide every 1.7 m | The way the road has gone, as a surface. The water shines through | stays, 8.44 m wide |
| measure arrow | flat, a mark like type | `kit.measure`, white, a head at each end | 1, from the dashed line to the cable | Ties the number to the gap | stays |

## Life

**Here:** Nobody is on the bridge, no car and no walker: the lamps still burn for them, and the fog drifts on through the light.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| middle | fog | drifts through the light of the lamps, 1.8 m in a second | 1 |
| back | fog | drifts to the right and towards us, 1.8 m in a second | 1 |
| front | fog | the near billows roll on by 1.8 m in a second | 2 |
| middle | fog | row behind row rolls on by 1.8 m in a second | 2 |
| back | fog | the flat rows at the horizon drift by 1.8 m in a second | 2 |
| back | water | swell of 17 m runs on by 5 m in a second, small waves of 3.3 m by 2.3 m in a second, the streaks of foam ride on them | 3 |

Empty, beat 1, front: rail and walkway beside us stand as if nothing could ever move them; that is what the caption says and what beat 3 takes back.
Camera alone, beat 1: the bridge holds still, that is the sentence; only we walk, and the fog drifts a little. Beat 3 takes the stillness back.
Empty, beat 3, front and middle: lens and road stand still after the swing, so that the gap between the dashed line and the edge can be read like a ruler.

## Counts as a fault
- Beat 1, near tower: it has the same grey and the same sharp edge at its foot and at its top, so that the fog has no depth.
- Beat 1, road lamps: the last lamp is as large, as bright and as sharp as the first one.
- Beat 2, fog: it ends at a straight edge, or the same bank of fog is to be seen twice in one picture.
- Beat 3, road: cables, hangers and lamps stand still while the road swings sideways under them.
- Beat 3, water: the strait is one even blue area without waves, ships or light on it.

## Beat 1 · 5 s · "We trust a bridge because it holds still."

### Says
We stand on a bridge in thick fog and do not think about it. The steel beside us is heavy and cold, nothing here can move. We see 100 m of it and trust the rest.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| road lamps, first | 75–81 | 0–100 | #7b2810 #3e1606 | the pole at z = 777.2, 1 m to our right, cut by both edges |
| hangers, first | 34–39 | 0–73 | #7b2810 #371203 | the pair at z = 777.2, 2 m to our left, behind the railing |
| road | 65–100 | 59–100 | #89755c #50402f | dull and wet; the yellow line runs from 71, 60 to 100, 69 |
| walkway | 43–88 | 60–100 | #a48d72 #886f52 | the lightest ground, a wedge that ends at 64, 60 |
| barrier | 64–88 | 60–100 | #ba4829 #2a1405 | from 88, 100 to 64, 60 |
| railing | 0–62 | 59–100 | #a02a0d #1d0a00 | top rail from 0, 95 to 62, 59; heads of posts at 19, 81 and 48, 66; pickets below it. The railing on the other side is a thin red-brown line from 78, 59 to 100, 60 |
| near tower | 61–77 | 0–60 | #b09c88 #806b5b | a pale shadow without rust and grooves; gate x 65 to 73, y 41 to 60, first window y 14 to 30, second one cut by the upper edge |
| glow in the gate | 64–73 | 42–60 | #f5edda #d1c0a9 | the brightest place |
| road lamps | 65–92 | 41–57 | #fcfcf8 #d7c2a4 | heads at 67.5, 43.5 · 91.4, 42 · 76.4, 51 · 65.5, 51, the farther ones close together at x 67 to 72, y 54 to 57 |
| hangers | 54–100 | 0–60 | #a44824 #78665a | on the left at x 55 and 59.5, on the right at x 100, 89, 83 and 79; the farther, the more they take the colour of the fog |
| fog | 0–100 | 0–80 | #85786c #50443c | darkest in the upper left, warmer and lighter towards the gate |
| water | 0–30 | 80–100 | #625750 #52433b | under the railing and between the pickets; dull glints of waves, each 1 % wide. By the rules of the fog hardly anything could be seen so far down; it is lifted by hand, a shade lighter than the fog, because one has to feel the height |
| caption | 5–53 | 10–25 | #f6f2ea | two lines on the dark fog |
First frame: the lens is 6 m farther back, so a lamp pole and a pair of hangers stand close to it. Everything else is where it is in the last frame. Until 2.3 s the near hangers go through the place of the words, from x 37 to the left edge: they pass behind the caption, which lies on top of the picture in every beat. The eye runs along the railing into the glow, then up the tower.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 1.2 to 4 m | 60–100 | Railing on the left with paint, rust and wet edges; slabs of the walkway under us; the barrier on the right |
| Middle | 13 to 60 m | 0–66 | Hangers in pairs, lamps with halos, dashes on the road, each step paler than the one before |
| Back | 115 to 138 m | 0–60 | The near tower, only a shape |
| End of sight | 140 to 250 m | 0–62 | Fog alone. Lamps and road dissolve in it, brightest in the gate |
| Below | 77 m under us | 80–100 | Grey water, one sees that it is far down |

### Ground
Under the lens lies the walkway: concrete slabs, 3 m long, with dark joints, wet stains, a paler track in the middle where people walk. Left of it the railing stands up to our waist, right of it the barrier. Behind the barrier six lanes of dull asphalt. No edge to be seen: road, railing and barrier run into the fog and are gone after 200 m.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -11.6, 76.95, 781 | -37, 86.5, 680 | 58° |
| 2 | -11.6, 76.95, 779.1 | -37, 86.5, 680 | 58° |
| 3 | -11.6, 76.95, 776.9 | -37, 86.5, 680 | 58° |
| 5 | -11.6, 76.95, 775 | -37, 86.5, 680 | 58° |
Eye height, 1.7 m above the walkway. We walk 6 m towards the tower and look a little to the left, so that the dark fog for the words fills the left half. Soft start, soft end. Everything is sharp, only the fog takes the distance away.

### Light and air
No sun yet and no shadows. The fog itself shines: warm and brightest straight ahead over the road, 3° above it, behind the gate of the tower, #f5edda; dark grey-brown to the left and in the upper corners, #50443c. The three nearest pairs of lamps throw a warm light #ffa857 from above on the railing, the barrier and the wet road. Every head has a soft halo, 4 % of the width for the near ones, 1 % for the far ones. The fog takes a third of the contrast after 55 m, half after 85 m, two thirds at the tower, nine tenths after 210 m. Darkest are the gaps between the pickets, #120500.

### Seconds
| s | What happens |
|---|---|
| 0–.9 | The picture comes up out of the dark (cut: fade) |
| 0–1.8 | The caption rises, word by word |
| 0–5 | We walk |
| .5–2.5 | Event: a lamp pole and a pair of hangers come past us, the pole 1 m to our right, the hangers 2 m to our left. The pole leaves through the right edge at 2.0 s, the hangers through the left edge at 2.3 s. After that the view to the tower is open |
| from 5 | The picture stands. Fog drifts through the light of the lamps, the lens sways by 15 cm |

### Things
- road, barrier, railing, near tower: stay
- walkway, truss: stay, the truss under the road where we do not see it
- cables, hangers, road lamps: stay; one pole and one pair of hangers go past the lens at 2 s
- far tower, sky, sun: stay, hidden by the fog
- fog, water: stay

### Words and sound
Caption x 5, y 10–25, 76 px, two lines up to 48 % wide, "We trust a bridge" and "because it holds still.", white, on the dark fog left of the hangers. Sound: a low wind over water from the first second, waves far below, nothing else.

### Not like this
A picture postcard of the bridge in the sun. A grey wall with a red railing. Fog as one even veil, so that the tower is as clear as the lamp. Lamps as white dots without a glow. A sun disc in the fog. A crowd, a car, a bird.

### Hand-over
The same steel and the same fog. The lens climbs over the railing beside us, without a cut.

## Beat 2 · 8 s · "This one is built to move."

### Says
Seen from above, the bridge is a different thing: two towers stand in a sea of fog, and between them the road hangs on two lines. What hangs gives way.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| near tower | 64–73.5 | 38–100 | #febd83 #712e1c | caps at y 38.5, just under the horizon; the left side of every leg is lit, the side towards us is dark red-brown; its foot dissolves in fog from y 88 on |
| far tower | 36–38 | 35–45 | #f9e7d4 #d8b596 | a pale stump, only the upper windows are out of the fog |
| cables | 52–100 | 39–100 | #e84c29 #cd938e | towards us from 73, 41 to 100, 89 and from 67.5, 41 to 97, 100; away from us from 65, 42 to 55, 58 and from 65, 48 to 52, 58, where they sink into the fog, paler and paler over the last 5 % |
| hangers | 74–98 | 55–100 | #ccbfbe #a294a0 | thin upright threads under the near cables |
| road in the fog | 57–66 | 84–100 | #bdb7c3 #a4a5b5 | the only piece of the road that shows: a violet shadow with its truss, running to the foot of the tower. The rest is under the fog |
| fog | 0–100 | 40–100 | #fef9f3 #b3b1ba | bright billows, hollows in blue-grey; flat rows at the horizon, clouds as wide as a quarter of the picture in front |
| horizon | 0–100 | 39–41 | #f7e6d2 #dfcfbd | fog against sky, uneven, no line |
| sky | 0–100 | 0–40 | #c1cbd6 #f7e6d2 | pale blue-grey on top, cream at the horizon, a thin veil of cloud in the upper right |
| caption | 5–61 | 10–17 | #17191e | dark ink on the pale sky |
First frame = last frame of beat 1. The eye goes to the near tower, along the cable to the far one, and back over the white in between, where the road must be.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 200 to 330 m | 80–100 | Large soft billows, blue in their hollows; the two cables of the side span come down to the lower right |
| Hero | 330 to 345 m | 38–100 | The near tower with its three windows |
| Middle | 330 to 1500 m | 42–80 | Row behind row of fog, each one flatter and paler; the middle of the bridge lies at 43, 50, hidden |
| Back | 1550 m | 35–45 | The far tower |
| Horizon | 2400 m and more | 39–41 | Fog and sky melt into one cream strip |

### Ground
There is no ground, there is a second sea: the top of the fog, 110 m below the lens. Near the lower edge billows of 20 to 60 m with clear bright tops and blue hollows, towards the horizon long flat rows. At the foot of the near tower the fog is thin enough to let the road shine through.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -11.6, 76.95, 775 | -37, 86.5, 680 | 58° |
| .5 | -12.6, 77.4, 775.4 | -37, 86.5, 680 | 58° |
| 1 | -18.7, 80.2, 778.1 | -36.9, 86.8, 679.1 | 57.7° |
| 2 | -56, 97.8, 794.8 | -35.2, 95.8, 650.9 | 56° |
| 3 | -117.7, 130.9, 826.3 | -31.8, 113.8, 594.7 | 52.7° |
| 4 | -165.2, 171.7, 865.1 | -27.7, 135.7, 526 | 48.7° |
| 5 | -178.5, 208.8, 900.3 | -23.7, 156.7, 460.5 | 45.1° |
| 6 | -177.1, 232.4, 922.7 | -20.8, 171.7, 413.6 | 42.8° |
| 7.4 | -176, 240, 930 | -20, 176, 400 | 42° |
| 8 | -176, 240, 930 | -20, 176, 400 | 42° |
One flight in one breath: up and back over the railing between two pairs of hangers, 1.2 m above the rail, out over the water, then in a wide curve to the left and up through the fog. Soft start, soft end. Everything is sharp.

### Light and air
Inside the fog the brightest place stays straight ahead along the bridge: at 1 s it stands at 55, 52, at 2 s at 42, 51, and everything turns from brown to a light grey, #75706f at 2 s, #bcb7b4 at 3 s. Above the fog the sun is out: from the left, 34° left of the axis of the bridge and 8.5° high, outside the picture, warm #ffd6a7. It lights the left flanks of the billows and the left sides of the legs and goes a little way into the fog, so that its tops glow. The hollows are filled by the blue of the sky. The tower throws a long blue-grey shadow over the fog, #b0adb9: a soft wedge from its foot to the lower right corner, across the near cables. Things farther than 300 m take on the cream of the horizon. Lightest #fffaf2 on the tops of the fog, darkest #5a2212 in the windows of the tower.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards |
| 0–7.4 | The flight |
| .5–.9 | Railing and hangers go past below and beside us, the walkway sinks away |
| 1–2.4 | Beside the bridge: at the right the truss and the road with its lamps, in the lower left dull water with glints, everything else fog |
| 2.4–3 | It gets lighter from all sides. The tower is only a shadow at x 57 to 68 |
| 2.8–5 | Event: the lens comes up through the top of the fog. First the billows get an edge, then the sky opens above them, then the near tower stands there in the sun, red, and the far one behind it |
| 3.7–5.6 | The caption rises, word by word |
| from 7.4 | The picture stands. The fog rolls on by 1.8 m in a second, nothing else moves |

### Things
- near tower, far tower: stay, now out of the fog
- cables, hangers: stay
- road, walkway, barrier, railing, truss: stay, under the fog
- road lamps: change, they go out at 2.8 s while the fog hides them
- fog: stays, now seen from above
- water: stays, under the fog
- sky, sun: stay, now seen

### Words and sound
Caption x 6, y 10–17, 76 px, one line up to 56 % wide, dark #17191e, on the pale sky; nothing of the bridge comes near it. Sound: a rising tone at .8 s, the wind gets twice as loud with the height.

### Not like this
A cut to a view from a helicopter. White cotton with a red model in it. A sea of fog that ends at an edge or at a hill. The tower in the middle of the picture. A sun in front of us that eats the words. Fog that lies still.

### Hand-over
The white sea and what it hides. The next beat falls into it, down to the middle of the bridge.

## Beat 3 · 9 s · "27.7 ft sideways in the middle, and nothing is wrong"

### Says
Straight above the middle of the bridge the whole road slides to the side, almost three lanes far, and stays there. The dashed line shows where its outer edge was. A number moves a long way and all is well.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| road | 68–96 | 0–100 | #c7bcb0 #70737a | light grey in the sun; the yellow line at x 80 to 82.5, white dashes at x 72.5, 77, 85.5 and 90, a dark joint across at y 18, 53 and 91 |
| cables | 62–66 | 0–100 | #f69b63 #8e392d | the near one, seen from above it lies over the railing; bands at y 13 and 53 |
| walkway | 65–67 | 0–100 | #dfd2bf #626e7f | a narrow light strip between cable and barrier |
| barrier | 67–68 | 0–100 | #e99e6a #592a25 | the far one from 94, 0 to 98, 100 |
| walkway, far side | 95–100 | 0–100 | #b3a899 #555357 | light concrete between the far barrier and the far railing, with slanting blue shadows of the posts; cut by the right edge from y 60 on |
| railing, far side | 97–100 | 0–60 | #bd6f45 #402a26 | seen from above, a red band with posts, from 97, 0 to 100, 60; right of it, x 99 to 100, y 0 to 15, a last bit of teal water |
| road lamps | 67–77 | 51–54 | #da9766 #571e1a | arm and head, from the barrier over the first lanes |
| water | 0–62 | 0–100 | #1b717b #09434e | teal, broad dark and light flanks at a slant, streaks of foam, each leaning like a backslash, in a loose band from the middle down to the lower edge at x 35 to 50, and one more patch in the upper left corner; they cover a twentieth of the water |
| dashed line | 50.6–51.6 | 0–100 | #f4f6f8 | upright, 12 dashes |
| hatched strip | 51.6–62 | 0–100 | #a6b6ba #678088 | the water shines through |
| measure arrow | 51–63.5 | 51.5–54 | #ffffff | level, two heads |
| caption | 5–48 | 10–41 | #fbf7ef | on the dark water |
First frame = last frame of beat 2. At 4.1 s, before the swing, the near cable covers the dashed line completely: near cable x 50.5 to 52.5, barrier 55.5, yellow line 69, far barrier 84, far cable 91 to 94, and right of it a strip of glittering water. The eye goes from the number along the arrow to the edge of the road.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Near things | 30 to 35 m | 0–100 | Heads of the lamps, the cable with its bands. They stand out against the road by their shadows |
| Hero | 39 m | 0–100 | The road, and at the same height the dashed line, the hatched strip and the arrow |
| Water | 114 m | 0–100 | Swell, small waves, foam. Everything on it is a third as large as on the road, so one feels the depth |

### Ground
The picture shows 74 m of the road's level from left to right and 215 m of the water below it. The road lies in the right half, the left half is open water: a slow swell, a dark flank and a light one every 40 m, on it small steep waves and torn streaks of foam, most of them in the lower middle. No fog is left between lens and water.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -176, 240, 930 | -20, 176, 400 | 42° |
| .5 | -165.5, 230.1, 883.7 | -16.2, 156, 356.6 | 43.1° |
| 1 | -134, 200.5, 744.8 | -8.3, 114.2, 265.9 | 46.3° |
| 1.5 | -81.6, 151.1, 513.3 | -1.5, 77.9, 187 | 51.7° |
| 1.79 | -41.5, 113.4, 336.6 | 0, 70, 170 | 55.8° |
| 1.8 | 14.6, 179, -2 | 14.6, 75, 1.4 | 56° |
| 2 | 14.6, 165.6, -2 | 14.6, 75, 1.4 | 56° |
| 2.4 | 14.6, 144.6, -2 | 14.6, 75, 1.4 | 56° |
| 3 | 14.6, 125.1, -2 | 14.6, 75, 1.4 | 56° |
| 3.5 | 14.6, 117.3, -2 | 14.6, 75, 1.4 | 56° |
| 4.5 | 14.6, 114, -2 | 14.6, 75, 1.4 | 56° |
| 9 | 14.6, 114, -2 | 14.6, 75, 1.4 | 56° |
One fall for the eye, two ways for the lens. First it falls faster and faster towards the middle of the bridge, past the near tower, nose 14° down. At 1.8 s, while the picture has been nothing but white for a tenth of a second and stays so for another three, it is set above the middle of the bridge and looks down. From there it sinks, slower and slower, to 39 m above the road. Nobody sees the change, because the white hides it and because both ways go down at the same pace. The near end of the bridge now lies beyond the upper edge of the picture, so right in the picture is -x. That has a reason: the other way round the glitter of the sun would lie under the words. The lens leans 5° from straight down, so road and cables run a little slanted. Everything is sharp.

### Light and air
The sun is higher now: inside the white, at 1.8 s, it changes from 8.5° to 24° and from 34° to 62° left of the axis of the bridge. With the low sun of beat 2 the railings would lay the whole road in shade. In the picture it stands outside the right edge, a little below the middle. So all shadows fall to the left and slightly upwards, a little more than twice as long as the things are high: that of the far lamp runs from its foot at 96, 53 to 68, 31, that of the far cable is a soft dark band at x 86.5 to 92. Shade is blue, #595e69, the sunny road light and warm, #dfd9d0. The water has its own colour from below, #1b717b, and is darkest in the troughs, #04333e. Paint glows orange on the sunny side, #fcc085.
The white, share of the picture it covers: nothing until .8 s, a tenth at 1 s, half at 1.3 s, nine tenths at 1.5 s, all from 1.7 to 2 s, two thirds at 2.4 s, a tenth at 3 s, then gone. It is never even: soft clouds a third of the picture wide and smaller ones a tenth of it, from #f1f0f1 in the middle to #b2b2b4 at the edges, stream upwards past us. They close and open in rags, not like a lamp that is turned up: at 2.4 s holes as wide as the road tear open, teal water in one, the pale red lines of the bridge in the other.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards |
| 0–1.8 | The fall towards the bridge. The near tower grows and leaves through the right edge at 1.2 s, both cables run down into the fog in front of us |
| .8–1.7 | The fog comes up around us, in rags; from 1.7 s on we are in it, and see nothing else |
| 2–3.1 | Out of the fog, on its lower side. Between the rags the road shines through, first as pale red lines with grey between them, then clear; at 3.1 s the last rag is gone |
| 3.2–4.1 | The dashed line is laid below the near cable, where nobody sees it yet. It comes to light at 4.7 s, when the cable moves off it |
| 3.8–5.8 | The number and its lines rise |
| 4.1–7.9 | Event: the road swings 8.44 m to the right in the picture (towards -x), away from the dashed line, with railing, walkway, lamps and cables, heavy and without a jerk, fastest at 6 s. The strip it leaves is hatched as it grows |
| 4.7–5.6 | The arrow appears in the gap and grows with it |
| from 7.9 | The picture stands. Only the water moves: swell, foam |

### Things
- road: moves, 8.44 m to the right in the middle of the bridge, less and less towards the towers: 8.44 × (1 - (z ÷ 640)²); beyond the towers it stands still
- walkway, barrier, railing, truss, cables, hangers, road lamps: move with the road, and their shadows too
- near tower, far tower, sky: leave by camera, which falls past them
- fog: leaves by camera, the lens falls through it and out of its lower side
- water: stays, now seen
- sun: changes, stands higher
- dashed line: enters by action, the cable uncovers it from 4.7 s on
- hatched strip: enters by action, the swing uncovers it
- measure arrow: enters by action at 4.7 s

### Words and sound
Figure "27.7 ft" 210 px at x 6, y 10–27; below it "sideways in the middle, and nothing is wrong", 38 px, y 31–35; then the source line "Golden Gate Bridge, Highway and Transportation District, 2026", 28 px, y 37–41. Up to 43 % wide, white, on the dark water; no foam behind the small lines. Sound: a gust at .3 s, a deep creak of steel at 4.2 s when the road begins to move, one soft thud at 7.7 s when it has come to rest; the wind goes on.

### Not like this
A white that comes up evenly like a lamp and shows that a cut hides in it. A fall that gets slower in the white. A drawing of the bridge from above with an arrow for the wind. A road that swings back and forth: it goes once and stays. A road that slides on its own while cables and lamps stay behind. A flat blue surface as water. A warning colour: nothing is wrong here.

### Hand-over
The height above the dark water. The sun goes out of the picture and the deep teal turns into the cold blue of a dusk: the next scene stands high above a dark river in the snow. The cut is quiet: the picture goes out of focus, and the river of the next scene lies where the strait was.
