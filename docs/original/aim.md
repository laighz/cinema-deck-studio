# aim

Script of a scene that exists, written from its film, its measurement and its code. For study and for the rebuild test, never for a deck. The words on screen are stand-ins with the length and the line breaks of the film.

**Claim:** An error of one degree is hardly seen close by, grows with every metre and cannot be taken back afterwards.
**Style:** Close to a photograph, in one single colour: old gold light on brown wood, soft shadows, much haze, fine grain, dark corners. Space is the same photograph at night. Only the two lines, the labels and the menu are drawn.
**Place:** An archery hall of wood and plaster, 20 m long, early morning, low sun from the right through a row of arched windows. Behind its far paper wall lie, all on the line of the shot and at their true distance: mountains at dawn, the Earth from outside, the Moon, four planets, a star.
**Units:** Beats 1 and 2: 1 unit is 1 m. The bow stands at x = 0, x runs along the shot to the target, y is up from the height of the arrow (the floor lies at y = -1.45), z to the right, towards the windows. From second 1.3 of beat 3 on: 1 unit is the gap between the two lines at the place of the lens (17 cm at the target, 6,700 km at the Moon). Then the bow always lies 57.3 units behind the lens, because 1 / tan 1° = 57.3.

## Plan

| Thing | x, y, z | Size | Note |
|---|---|---|---|
| gold line | 0 to 10, 0, 0 to 0.175 | 0.004 | the real way, turned 1.0° to the right; behind the target it goes on without end |
| aimed line | 0 to 10, 0, 0 | 0.002 | the meant way, goes on to the goal star |
| bow | -0.12, -0.77, 0 | 0.31 × 1.54 × 0.04 | drawn; 1.72 m high when it is let go. The string runs from both tips to (-0.72, 0, 0) |
| arrow | -0.32, -0.02, 0 | 0.8 × 0.04 × 0.04 | its tip stands 8 cm in front of the bow |
| target | 10, -0.45, 0 | 0.02 × 0.9 × 1.6 | faces the bow |
| easel | 10.12, -1.45, 0 | 0.75 × 2 × 1.6 | carries the target |
| paper wall | 14, -1.45, 0.15 | 0.05 × 3.5 × 4.5 | end of the hall |
| left wall | -6 to 14, -1.45, -2.1 | 0.05 × 3.5 × 0.05 | plaster, dark boards up to 83 cm |
| window wall | -6 to 14, -1.45, 2.4 | 0.05 × 3.5 × 0.05 | eight arched windows, 1.28 m wide, 2.2 m high, sill 83 cm above the floor, one every 2.3 m |
| floor | -6 to 14, -1.46, 0.15 | 0.05 × 0.01 × 4.5 | boards of 12.5 cm by 2.4 m along the shot |
| posts and beams | -4.95 to 13.45, -1.45, 0.15 | 0.13 × 3.5 × 4.5 | nine frames, one every 2.3 m |
| arches of light | -1.7 to 12.1, -1.45, -2.08 | 1.28 × 1.4 × 0.02 | seven on the left wall, their crowns at the height of the arrow |
| dust | -3 to 13, -1.3 to 1.8, -1.9 to 2.3 | 0.004 | 1,500 motes |
| goal star | 58.4, 0, 0 | 0.03 | 4.0 × 10^16 m from the bow, end of the aimed line |
| double star | 60, 0.68, -0.6 | 0.06 | behind the goal star |
| mountains | from the paper wall to 100 km | 1.2 km high | the ground sinks away under the lines: 230 m below the lens at 2.2 s, 1.9 km at 3.5 s |
| Earth | the bow stands on it | 6,371 km in radius | seen from second 4.2 to 6.2 of beat 3 |
| Moon | on the aimed line, 384,400 km from the bow | 0.26 gaps in radius | the gold line passes 3.9 Moon radii beside its middle |
| planets | on the aimed line, 3 to 4.6 × 10^11 m from the bow | 0.3, 0.72, 0.42 and 0.36 gaps in radius | red, banded with a red spot, ringed, blue; drawn far larger than they are |

## Things

| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| gold line | light | a strip that always faces the lens (`kit.line` or an own shader): bright core, two soft halos, added to the picture | 1; core 2 to 14 px at 1080, halo eight times as wide; pulses run along it away from the bow | The hero, one thing through four pictures: thread of the cut, glow in the shaft, trace of the flight, the only bright thing in space. Without it beat 3 is a ride through space with no subject. It works against the aimed line: the distance between the two is the statement | stays |
| aimed line | light | the same strip, thin | 1; core 1.5 to 8 px, cool white #ccd1db | The way it was meant to go. It is the only cold colour in a golden picture, so nobody mixes up the two even when both are 3 px wide. It hits the disc, the Moon and the star exactly in the middle: the aim was right, the shot was not | stays |
| light fan | light | one triangle between the two lines, faint rays that start at the bow | 1; 6 to 16 % bright, brighter along the gold line | Turns two wires into an angle. Without it nobody can tell in empty space whether one line lies beside or behind the other | stays |
| arrow | solid | turned shaft (`kit.material`), three feathers as thin shapes | 1; 80 cm long, 7 mm thick, dark with a glowing inlay, gold tip of 5 cm, feathers 14 cm long and 2 cm wide | It does the deed of beat 2 and hands its glow to the gold line. Without it the line would come from nowhere | leaves by action in beat 3: it goes through the sheet and the paper wall |
| bow | solid | tube along a curve (`kit.shader`, bend as a uniform) | 1; 1.54 m; 4 cm wide at the grip, 1.4 cm at the tips; dark lacquer, light wood on the edges, wound grip of 20 cm, four gold rings | The pull before the event. It is cut off above and below, so the lens stands as close as an archer. There is no archer: a person would take over the picture and the question who aims would be answered | leaves by camera in beat 2 |
| target | flat, a sheet of paper that can sway | `kit.print` on a grid of 64 × 36, waves in the vertex shader | 1; 1.6 × 0.9 m, the format of a slide; five thin black rings, 8 cm apart, gold disc of 5 cm | The harmless distance. The miss is as wide as a hand and still inside the third ring; without rings nobody could judge it. White, so that disc, hole and black dimension line can be read | leaves by camera in beat 3 |
| easel | solid | seven thin round poles, `kit.material` "wood" | 1; two pairs of legs, two cross bars, two pegs; poles 2 cm thick | Holds the sheet with air on all sides, so that it can sway. It says workshop, not arena | leaves by camera in beat 3 |
| arches of light | light | the window pattern of the stage (`pattern: { kind: 'window' }`), no lamps of their own | 7 on the wall and their feet on the floor; edges 1 cm soft near the window, 5 cm on the wall; shadows of leaves drift through them | Rhythm and speed. In beat 1 their crowns touch the line of the arrow, so the brightest place of the picture lies at the arrow. In beat 2 they pass the lens like street lamps. Without them the wall is empty and the flight has no speed | leave by camera in beat 3 |
| left wall | solid | `kit.surface` plaster over dark boards 1.15 m wide | 20 × 3.5 m | Calm brown ground, upper left in both hall pictures: the place of the words. It carries the arches of light | leaves by camera in beat 3 |
| window wall | solid | wall with eight arched openings, white sky behind them, a bar in the middle and one every 52 cm | 20 × 3.5 m | Shows where the light comes from. Without it the arches are decoration | leaves by camera in beat 2 |
| posts and beams | solid | boxes, `kit.material` "wood" | 9 frames; posts 13 × 9 cm, beams 13 × 20 cm | Nine frames that get smaller lead to the target and tell the length of the hall | leave by camera in beat 3 |
| floor | solid | `kit.surface` boards with `mirror` | 20 × 4.5 m | Mirrors the paper wall and the arches: light in the lower third without a lamp. Every board is tilted a little, so the edge of the mirror picture is ragged; a clean mirror would look like glass | leaves by camera in beat 3 |
| paper wall | solid | own shader: paper fibres lit from behind, lattice of 92 × 115 cm with a finer one of 46 × 38 cm in it, boards below y = -0.95 | 4.5 × 3.5 m | The brightest large area, right behind the target: the eye goes there first. It is also the exit. Because it is thin and glows, going through it is a white cut that is really there | leaves by camera in beat 3 |
| dust | light | `kit.dust`, lit by the window pattern, near motes blurred up to 26 px | 1,500 of 2 to 4 mm | Lights up only inside the beams and shows that there is air. Without it the hall is a drawing of a room | leaves by camera in beat 3 |
| veil | air | full-frame layer of noise, twice: warm paper fibres, then beige cloud | 0.7 s and 1 s long | Two changes of world inside one flight, each hidden in a thing: the wall, a cloud. Without them there are two hard cuts and the flight is broken | leaves by action in beat 3 |
| mountains | solid | `kit.terrain` with snow, fog in the valleys, sun against the lens | from 14 m to 100 km, rocks to ridges of 1.2 km | The first answer to how far: a view of 100 km. The fog separates near rock, ridge and far range | leave by camera in beat 3 |
| Earth | solid | sphere per pixel, as in the world `planet` | 1; clouds, brown land, orange line of dawn, thin bright air | The look back. Both lines come out of one point on its edge, so everybody sees that it is still the same shot | leaves by camera in beat 3 |
| starry sky | light | 11,000 points, half of them in a soft band, plus 520 streaks that grow with the speed | points 1 to 4 px, band 25 % of the picture wide | Black enough for two thin lines. The band runs to the point where the gold line vanishes. The streaks are the only sign of speed in empty space | stays |
| Moon | solid | sphere with computed craters in seven sizes, dark plains | 1; grows from 9 to 40 % of the width | A target that everybody knows. The white line ends in its middle, the gold one goes past. Its night side faces the lens, because only in the dark the hit can glow | leaves by camera in beat 3 |
| planets | solid | four small spheres per pixel, one with rings | 4, strung on the aimed line like beads | Milestones: one second, and everybody knows it is far behind the Moon. Without them the jump from Moon to star is a blank | leave by camera in beat 3 |
| goal star | light | glow of 22 px, orange | 1 | The last goal, small and dull red as it is in truth. The white line ends in it | stays |
| double star | light | two glows close together, cream | 1 | Fills the empty upper left and gives the last picture a third depth | stays |
| dimension line | light | `kit.measure` with a tick at both ends, 2 px, and a typewriter label | 2 times: black on the sheet, cream beside the Moon | The same sign at two distances: same angle, other number. It is the only thing that measures | leaves by action in beat 3 |
| selection frame | light | thin frame with eight round handles and one on a stalk, blue on white | 1; 1 to 6 % of the width | Hunts for the goal star and never takes hold of it: every 1.2 s it jumps to a new place and a new size. A smile after 14 s of flight | stays |
| menu | flat, an office menu | flat boxes and type (`kit.flat`) | 1; 620 × 558 px at 1080; title bar 84 px, five entries of 90 px, Arial 50 px | The plainest thing there is in front of the largest room. A sign in the language of space would be pathos | stays |

## Beat 1 · 5 s · "Two rotas, / one start."

### Says
A drawn bow, a glowing arrow, a target far away. First seen from the side, so that the pull is felt, then along the shaft, so that the goal is seen. The sentence comes only when the goal stands in the picture.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| gold line, first | 0–100 | 51–53 | #fff3dc #816c51 | from edge to edge at half the height: the thread of the cut |
| arrow, first | 30–77 | 50–54 | #cfc8b8 #7d674b | points to the right |
| bow, first | 66–70 | 0–100 | #a98157 #56442e | upright; the string makes a triangle to (30, 52) |
| arches of light, first | 0–89 | 52–100 | #fff6e2 #c1baac | two, x 0–29 and x 54–89, their crowns touch the line |
| gold line | 42–52 | 54–69 | #deceb3 #bfad91 | only the glow in the shaft is left |
| aimed line | 45–64 | 38–66 | #ccd1db | from the arrow into the gold disc |
| bow | 49–52 | 0–100 | #d6bc97 #7b6448 | stands in front of the left edge of the paper wall |
| target | 58–71 | 31–44 | #e5dcce #c7bdae | white sheet, 13 % wide |
| easel | 58–71 | 30–59 | #c8bfaf #a6977f | |
| paper wall | 53–81 | 14–53 | #ede5d6 #a1937e | |
| arches of light | 0–49 | 38–94 | #d7ccb8 #8a7355 | five, 12 % wide in front, 2 % at the end |
| window wall | 80–100 | 0–80 | #aba59a #504535 | four windows, narrow |
| floor | 15–100 | 51–100 | #cdb99c #504434 | |
| caption | 6–44 | 12–33 | #f1e9da | two lines |
The eye goes from the bow along the arches to the target.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 1.4 to 2.1 m | 0–100 | bow, string and feathers of the arrow, cut off above and below; one post of the left wall at 4.3 m, almost black |
| Middle | 4 to 11 m | 0–100 | posts and beams, arches of light, bright fields on the floor, dust in the beams |
| Hero | 11.5 to 12.4 m | 30–59 | target and easel |
| Back | 15 to 16 m | 14–53 | paper wall, its lower 50 cm dark boards |

### Ground
Boards run from the lens to the target, one in eight lies in the sun. They mirror the paper wall as a pale field, x 53–80, y 57–97, with a ragged edge. The floor ends at the dark boards of the paper wall.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.33, 0.02, 1.74 | -0.26, 0.02, -2.1 | 31° |
| 1 | -0.84, 0.08, 1.67 | 0.4, -0.01, -2.1 | 31.5° |
| 1.5 | -1.44, 0.15, 1.36 | 1.55, -0.07, -2.1 | 32° |
| 2 | -1.86, 0.23, 0.85 | 3.85, -0.26, -2.1 | 32.6° |
| 3 | -2.02, 0.28, 0.38 | 10, -0.89, -1.99 | 33° |
| 5 | -2.02, 0.28, 0.35 | 10, -0.9, -1.87 | 33° |
One swing of 80° around the bow, slow at both ends. Then it breathes: 3 cm to the side in 15 s. The arches on the wall and everything up to the paper wall are sharp.

### Light and air
One sun, low at the right and a little behind the lens, 18° high. It comes through the windows, crosses the hall and lands 1.6 m lower and 2.1 m farther on: seven arches on the left wall, bright fields on the floor. Second light: the paper wall, broad and cream. Fill: brown from the wood. Beams of haze between windows and wall, a pale veil towards the end of the hall. Lightest #fff6e2 (arches), darkest #100702 (nearest post). Every colour is a brown or a cream, only the aimed line is cool.

### Seconds
| s | What happens |
|---|---|
| 0–1.1 | The cut ends: the last picture has shrunk to a glowing thread at half the height, the hall unfolds from it upwards and downwards. The thread stays as the gold line |
| 0–3.4 | Event: the lens swings from the side to behind the bow, and the hall opens up to the target |
| 0–2.6 | The string is pulled back by the last 8 cm, the arrow trembles by 1 mm |
| 0–3.2 | The thread left and right of the arrow fades, the glow stays in the shaft |
| 1.6–3.4 | The caption rises word by word |
| from 3.6 | The picture stands; dust, leaf shadows in the arches and the glow of the arrow move |

### Things
- gold line: stays, draws back into the shaft of the arrow
- aimed line: stays
- bow, target, easel, left wall, window wall, posts and beams, floor, paper wall, arches of light, dust: stay
- arrow: moves back by 8 cm

### Words and sound
Caption at x 6–44, y 12–33, 112 px of 1080, cream, on the brown plaster in the shade. 0 s: the bow creaks. A thin high tone rises with the pull and holds.

### Not like this
A drawn bow as an icon in front of a gradient. An archer. A round target of straw with red and blue rings in a stadium. The view along the arrow from the first second: then nothing opens.

### Hand-over
Everything. The string is still drawn.

## Beat 2 · 5 s · "Week 1: / still close."

### Says
The shot is nearly good. On the sheet one degree is 17 cm, still inside the third ring. At this distance everybody looks at it, and here it looks harmless.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| gold line | 0–73 | 56–100 | #e6ddce #6a5b49 | comes in at x 7 to 14 on the lower edge, 4 % thick there, ends in the hole |
| aimed line | 0–66 | 56–93 | #ccd1db | comes in at the left edge, ends in the gold disc |
| light fan | 0–70 | 56–100 | #7b6145 | a faint veil between them |
| target | 39–100 | 23–93 | #d5cec2 #848079 | cut off at the right edge; gold disc at (66, 56), hole at (73, 57), rings up to 15 % from the disc |
| easel | 39–98 | 20–100 | #c5b9a1 #615540 | |
| arrow | 63–73 | 57–64 | #e0d5c4 #38332b | stuck in the sheet up to its feathers |
| dimension line | 66–73 | 64–66 | #17181b | label below it, x 65–83, y 68–71 |
| paper wall | 52–100 | 0–24 | #dfd8cb #888175 | |
| arches of light | 0–39 | 49–100 | #d7ccb8 #9b7954 | two; the second one stands behind the edge of the target |
| left wall | 0–52 | 0–100 | #494239 #443c31 | |
| caption | 6–37 | 12–31 | #f1e9da | two lines |
The eye runs along the gold line to the hole, sees the disc beside it, then the number.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.7 to 1.9 m | 60–100 | both lines and the fan, thick and blurred at the lower left edge |
| Hero | 2.3 to 3 m | 20–100 | target, easel, arrow |
| Middle | 3.3 to 6.4 m | 0–100 | left wall with one post and two arches of light |
| Back | 5.9 to 7 m | 0–24 | paper wall, its lattice in large squares |

### Ground
As beat 1.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -2.02, 0.28, 0.35 | 10, -0.9, -1.87 | 33° |
| 0.5 | -1.3, 0.26, 0.37 | 10, -0.85, -2.1 | 33.6° |
| 1 | 1.99, 0.13, 0.62 | 6.1, -0.31, -2.1 | 39° |
| 2 | 5, 0.1, 0.66 | 8.3, -0.21, -2.1 | 39.6° |
| 2.5 | 6.38, 0.13, 0.66 | 11.7, -0.25, -2.1 | 39° |
| 3 | 7.32, 0.21, 0.66 | 13.9, -0.19, -2.1 | 34° |
| 3.5 | 7.4, 0.24, 0.66 | 13.8, -0.12, -2.1 | 31° |
| 5 | 7.41, 0.23, 0.66 | 13.8, -0.12, -2.1 | 31° |
The lens flies with the arrow, 75 cm behind its tip and 65 cm to its right, and turns to the wall, so that the arches rush past. From 7 m on it lets the arrow go and comes to rest. The angle opens to 40° for the flight and closes to 31° at the target.

### Light and air
As beat 1.

### Seconds
| s | What happens |
|---|---|
| 0–0.9 | The caption leaves upwards, word by word |
| 0.3 | The string is let go. The bow springs back from 1.54 to 1.72 m and shakes for 1 s |
| 0.3–3.3 | Event: the arrow flies 10 m in slow motion, the gold line grows behind it, 1° beside the aimed line |
| 0.9–2.4 | Five arches of light and five posts pass on the left |
| 3.3 | Hit: a torn hole 2 cm wide, 17 cm to the right of the disc. One ring wave, 2 cm high, runs over the sheet in 1 s, the arrow shakes for 1.5 s, the hole glows |
| 3.5–4.9 | The caption rises word by word |
| 3.7–4.8 | The dimension line grows from the disc to below the hole; its label comes in from 4 s on |
| from 4.9 | The picture stands |

### Things
- gold line: changes from a glow in the arrow to a line of 10 m
- arrow: moves into the target
- light fan: enters by action, it opens between the two lines
- dimension line: enters by action
- bow, window wall: leave by camera
- aimed line, target, easel, left wall, posts and beams, floor, paper wall, arches of light, dust: stay

### Words and sound
Caption at x 6–37, y 12–31, 88 px, cream, on the same brown wall as before. Label "Day 1: 5 min off", typewriter type, 36 px, black on the paper. 0.3 s: snap of the string and a short whoosh. 3.3 s: a dry thud. The high tone is gone with the string.

### Not like this
A real arrow speed: 10 m take 0.2 s and nobody sees the flight. A hit far outside the rings. Two arrows, one right and one wrong. A red cross on the hole.

### Hand-over
Hall, target, both lines. The arrow is already on its way through the sheet.

## Beat 3 · 14 s

### Says
The same angle, only farther. The lines never bend and never spread faster, only the place changes. There is no headline, 14 s of flight are the sentence, and two labels say the numbers.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| gold line, first | 0–73 | 56–100 | #e6ddce #6a5b49 | as at the end of beat 2 |
| gold line, at 3 s | 18–30 | 37–100 | #fff3dc | runs to the horizon; the aimed line beside it from x 8 |
| mountains, at 3 s | 0–100 | 36–100 | #cbc0b3 #645f5a | ridge at y 36 to 47, below it fog #c8bcaa, dark rock at the lower left; sun at (88, 21) |
| Earth, at 5.3 s | 0–100 | 31–100 | #a29d94 #000207 | day at the left, orange dawn at x 40, night at the right; both lines leave its edge at (27, 35) and run to the right edge |
| Moon, at 8.6 s | 18–44 | 47–92 | #b8b2a6 #0e0e0f | its right third is lit; the white line ends at (25, 73) |
| dimension line, at 8.6 s | 32–83 | 69–75 | #f1e9da | from the middle of the Moon to the gold line, label at (60, 77) |
| planets, at 11.6 s | 4–55 | 21–88 | #bbab98 #9a7e65 | the banded one 39 % wide, the ringed and the blue one small at the vanishing point |
| gold line | 71–90 | 45–100 | #fff3dc #493f30 | from the vanishing point to the lower edge, there 5 % thick |
| aimed line | 0–10 | 57–60 | #ccd1db | short: the lens stands right behind the star |
| light fan | 0–85 | 45–100 | #322b1e #17140e | rays from the vanishing point to the lower left |
| goal star | 9–11 | 56–59 | #ff9c5a #634c41 | |
| double star | 27–29 | 18–20 | #c8bfae | |
| selection frame | 5–11 | 53–66 | #ffffff #2f55d8 | never on the star |
| starry sky | 0–100 | 0–100 | #413c38 #000000 | the band runs from the upper right through the vanishing point to the lower left |
The eye holds on to the gold line and is led by it from station to station.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 1 unit | 45–100 | the gold line at the right, the light fan at the feet; at 9.6 s the Moon, 0.6 units away, 38 % of the picture wide |
| Middle | 1.4 units | 53–66 | goal star with the end of the white line, selection frame |
| Back | 3 units | 18–20 | double star |
| Horizon | without end | 0–100 | vanishing point of the lines at (71, 45), starry sky |
| At 3 s | 600 m to 100 km | 21–100 | dark rock below the lens, fog in two layers, ridge with snow, far range, sun |

### Ground
At 1.4 to 4 s: rock and snow without a tree, sharp to about a metre close to the lens, smeared by the speed; fog lies in the valleys and hides their floor. The ground sinks away from the lines. After 4.6 s there is no ground; the light fan takes its place in the lower half.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 7.41, 0.23, 0.66 | 13.8, -0.12, -2.1 | 31° |
| 1 | 11.3, 0.33, 0.7 | 21.2, 0.1, -0.17 | 48° |
From here on in gaps (see Units). The lens stands still beside the gap, the world shrinks:
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 1.5 | 57.3, 2.1, 1.69 | 67.3, 2, 2.19 | 52° |
| 2.5 | 57.3, 4.28, 1.82 | 67, 3.5, 4.32 | 53° |
| 3.2 | 57.3, 4.8, 2.5 | 66.8, 3.84, 5.57 | 46° |
| 4 | 57.3, 7.31, 2.56 | 67, 5.02, 3.16 | 54° |
| 4.6 | 57.3, 3.4, 5.2 | 60.9, -0.18, -3.43 | 52° |
| 5.7 | 57.3, 1.59, 4.18 | 47.9, -0.65, 1.49 | 44° |
| 6.4 | 57.3, 1.24, 2.64 | 62.2, -1.09, -5.78 | 46° |
| 7 | 57.3, 0.62, 0.8 | 67.2, -0.25, -0.24 | 34° |
| 8.6 | 57.3, 0.36, 0.78 | 67, -0.34, -1.46 | 37° |
| 9.6 | 57.3, 0.17, 0.57 | 65.3, -0.66, -5.36 | 54° |
| 11 | 57.3, 0.42, 1.3 | 67.2, -0.8, 0.26 | 46° |
| 13.25 | 57.3, 0.21, 1.02 | 67.1, -0.41, -0.88 | 43° |
| 14 | 57.3, 0.12, 0.93 | 67, -0.23, -1.49 | 40° |
Distance from the bow: 14 m at 1.25 s, 1.2 km at 2.2 s, 4.6 km at 3.2 s, 120 km at 4 s, 9,000 km at 5.5 s, 350,000 km at 7 s, 382,000 km at 9.75 s, 2 × 10^11 m at 11 s, 3.9 × 10^16 m at 14 s. Fast, rest at the Moon, fast, rest at the star. It leans by up to 14° in the turn at the Earth. While it is fast, the picture is smeared outwards from the vanishing point.

### Light and air
Always one sun, always from another side. Mountains: ahead at the right, 9° high, against the lens; snow edges and fog glow, slopes towards the lens are dark. Earth: from the left, night at the right. Moon: from behind at the right, the shadow side faces the lens. Haze only over the mountains. Glow only around lines, stars and the hit. Lightest #fff3dc (gold line), darkest #000000 (sky).

### Seconds
| s | What happens |
|---|---|
| 0–0.9 | Caption and dimension line leave, the lens passes the target on its right |
| 0.5–1.3 | The lattice of the paper wall dissolves, its fibres fill the picture, cream from edge to edge |
| 1.3–2 | The veil opens: mountains at dawn, both lines run over them to the horizon |
| 3.6–4.6 | A cloud closes the picture and opens again: black sky, curved horizon with an orange line of air |
| 4.6–6.3 | The lens turns round once and looks back at the Earth: both lines start in one point |
| 6.4–7 | Turn to the front, the Moon comes in |
| 7–8.6 | Event: the white line hits the middle of the Moon, the place glows and sends out rings; the gold line passes beside it, the dimension line grows between them (7.2–8.2), its label comes (7.5–8.6) |
| 9–10.3 | Label and line leave, the lens flies between Moon and gold line, the Moon grows and slides out at the lower left |
| 10.3–12.2 | Stars become streaks, the four planets pass on the left, one after the other, the banded one 39 % wide |
| 12.2–13.2 | The longest jump: streaks from the vanishing point |
| 13.1–14 | The goal star stands at the end of the white line, the label comes word by word, the selection frame begins its hunt (13.5) |
| from 14 | The picture stands; the lens creeps on, slower and slower |

### Things
- gold line, aimed line, light fan: stay
- arrow: leaves by action, it flies through the sheet and the paper wall ahead of the lens
- target, easel, left wall, posts and beams, floor, paper wall, arches of light, dust: leave by camera
- dimension line: moves from the sheet to the Moon, leaves by action at 9.4 s
- veil: enters by camera twice, leaves by action
- mountains, Earth, Moon, planets: enter by camera, each leaves by camera
- starry sky, goal star, double star: enter by camera
- selection frame: enters by action

### Words and sound
No headline. Label at the Moon "Week 4: 2 h apart", 38 px, along the dimension line. Label at the star, one line of 53 letters, 34 px, x 22–78, y 82–85: "Week 12: the two rotas have nothing in common any more". Typewriter type, cream, on black. 0.9 s: paper tears, whoosh. 3.7 s: soft whoosh. 7.2 s: a deep low tone. 10 s: a long low whoosh. 12.7 s: a last deep tone. Wind and rush follow the speed all the time.

### Not like this
A zoom out from the Earth with the lines drawn on top. A cut to black between the stations. Lines that spread faster and faster in the picture: the gap keeps its size, the world gets small. Coloured nebulae. A planet row in true size: nobody would see it.

### Hand-over
The last picture, unchanged: both lines, the star, the hunting frame. The label is the only thing that goes.

## Beat 4 · 5 s · "Check on day one."

### Says
The miss is final. A grey office menu drops down in front of the stars. Its first entry, the one that takes back, is grey, and it shakes its head when it is chosen.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| menu | 34–66 | 13–65 | #f2f2f2 #959595 | title bar #dedede, chosen entry #cccccc at y 22–31, soft dark shadow around it |
| gold line | 71–90 | 45–100 | #fff3dc #493f30 | begins at the right edge of the menu |
| aimed line | 0–10 | 57–60 | #ccd1db | |
| light fan | 0–85 | 45–100 | #322b1e #17140e | behind the words |
| goal star | 9–11 | 56–59 | #ff9c5a #634c41 | |
| double star | 27–29 | 18–20 | #c8bfae | |
| selection frame | 5–11 | 53–66 | #ffffff #2f55d8 | |
| starry sky | 0–100 | 0–100 | #413c38 #000000 | |
| caption | 26–74 | 74–83 | #f1e9da | one line, centred below the menu |
The eye goes to the menu, climbs with the grey bar to the first entry, then down to the sentence.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Glass | on the picture | 13–83 | menu and caption, without perspective |
| Front | 1 unit | 45–100 | gold line, light fan |
| Middle | 1.4 units | 53–66 | goal star, aimed line, selection frame |
| Back | 3 units and more | 0–100 | double star, starry sky |

### Ground
None. The light fan fills the lower half and gives the caption a calm dark brown behind it.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 57.3, 0.12, 0.93 | 67, -0.23, -1.49 | 40° |
| 5 | 57.3, 0.12, 0.93 | 67, -0.23, -1.49 | 40° |
Stands still. All movement belongs to the menu.

### Light and air
As beat 3.

### Seconds
| s | What happens |
|---|---|
| 0–0.7 | The label leaves |
| 0.2–1.3 | The title bar of the menu appears, then the menu drops out of it to its full height, entry by entry |
| 1.4–2.4 | Event: the grey bar climbs from the last entry to the first in five steps of 0.25 s and stops on the grey one |
| 2.9–4.3 | The grey entry shakes left and right by 7 px, twice; every 4 s again |
| 2.8–4.6 | The caption rises word by word |
| from 4.6 | The picture stands; stars glimmer, pulses run along the gold line, the selection frame goes on hunting |

### Things
- menu: enters by action, it drops down from its title bar
- selection frame: moves, a new place every 1.2 s
- gold line, aimed line, light fan, starry sky, goal star, double star: stay

### Words and sound
Menu: "Edit" in the title bar, below it "Undo" in grey, "Cut", "Copy", "Paste", a thin line, "Select All" in black. Caption at x 26–74, y 74–83, 96 px, cream, centred. 0.2 s: a mouse click. 1.4 to 2.4 s: five ticks. 3 s and 3.7 s: two low ticks with the shaking.

### Not like this
A red warning sign. A transparent glass menu with rounded corners that fits the stars: it has to be ugly, grey and out of place. A new background for the menu.

### Hand-over
The gold line is the last bright thing. The picture tears like paper from top to bottom along a slightly bent line at x 47–54, both halves curl outwards with a white torn edge, in 2.8 s; behind the tear stands the next scene with its dividing line at the same place.
