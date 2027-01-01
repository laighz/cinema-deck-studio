# aim

Script of a scene that exists, written from its film, its measurement and its code. For study and for the rebuild test, never for a deck. The words on screen are stand-ins with the length and the line breaks of the film.

**Claim:** An error of one degree is hardly seen close by, grows with every metre and cannot be taken back afterwards.
**Style:** Close to a photograph, in one single colour: old gold light on brown wood, soft shadows, much haze, fine grain, dark corners. Space is the same photograph at night. Only the two lines, the labels and the menu are drawn.
**Place:** An archery hall of wood and plaster, 20 m long, early morning, low sun from the right through arched windows. Behind its far paper wall lie, on the line of the shot and at their true distance: mountains at dawn, the Earth from outside, the Moon, four planets, a star.
**Units:** Beats 1 and 2: 1 unit is 1 m. The bow stands at x = 0, x runs along the shot, y is up from the height of the arrow (the floor lies at y = -1.45), z to the right. From second 1.3 of beat 3 on: 1 unit is the gap between the two lines at the place of the lens (17 cm at the target, 6,700 km at the Moon). In this unit the bow always lies 57.3 behind the lens, because 1 / tan 1° = 57.3: the lens stands still and the world shrinks.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| gold line | 0 to 10, 0, 0 to 0.175 | 0.004 | the real way, 1.0° to the right; behind the target it goes on without end |
| aimed line | 0 to 10, 0, 0 | 0.002 | the meant way, goes on to the goal star |
| bow | -0.12, -0.77, 0 | 0.31 × 1.54 × 0.04 | drawn; 1.72 m high when let go. The string runs from both tips to (-0.72, 0, 0) |
| arrow | -0.32, -0.02, 0 | 0.8 × 0.04 × 0.04 | its tip stands 8 cm in front of the bow |
| target | 10, -0.45, 0 | 0.02 × 0.9 × 1.6 | faces the bow; its easel reaches from the floor to y = 0.5 |
| hall | -6 to 14, -1.45, 0.15 | 0.05 × 3.5 × 4.5 | left wall at z = -2.1. In the right wall, z = 2.4, eight arched windows, 1.28 m wide, 2.2 m high, sill at 83 cm. Windows, posts and beams: one every 2.3 m |
| paper wall | 14, -1.45, 0.15 | 0.05 × 3.5 × 4.5 | end of the hall |
| arches of light | -1.7 to 12.1, -1.45, -2.08 | 1.28 × 1.4 × 0.02 | seven on the left wall, crowns at the height of the arrow |
| goal star | 58.4, 0, 0 | 0.03 | 4.0 × 10^16 m from the bow, end of the aimed line |
| mountains | from the paper wall to 100 km | 1.2 km high | the ground sinks away under the lines: 230 m below the lens at 2.2 s, 1.9 km at 3.5 s |
| Moon | on the aimed line, 384,400 km from the bow | 0.26 gaps in radius | the gold line passes 3.9 Moon radii beside its middle |
| planets | on the aimed line, 3 to 4.6 × 10^11 m from the bow | 0.3, 0.72, 0.42, 0.36 gaps in radius | red, banded with a red spot, ringed, blue; far larger than they are. The boxes under Seconds decide: change place or radius until they hold |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| gold line | light | a strip that always faces the lens (`kit.line` or own shader): core and two halos, added to the picture | 1; core 2 to 14 px of 1080, halo eight times as wide; pulses run away from the bow | The hero, one thing through four pictures: thread of the cut, glow in the shaft, trace of the flight, the only bright thing in space. Without it beat 3 is a ride with no subject. Its distance from the aimed line is the statement | stays |
| aimed line | light | the same strip, thin | 1; core 1.5 to 8 px, cool white | The way it was meant to go. The only cold colour in a golden picture, so nobody mixes up the two even at 3 px. It hits disc, Moon and star exactly in the middle: the aim was right, the shot was not | stays |
| light fan | light | one triangle between the lines, faint rays that start at the bow | 1; 6 to 16 % bright | Turns two wires into an angle. Without it nobody can tell in empty space whether one line lies beside or behind the other | stays |
| arrow | solid | turned shaft (`kit.material`), three thin feathers | 1; 80 cm long, 7 mm thick, dark with a glowing inlay, gold tip of 5 cm, feathers 14 × 2 cm | Does the deed of beat 2 and hands its glow to the gold line. Without it the line comes from nowhere | leaves by action in beat 3 |
| bow | solid | tube along a curve, the bend as a uniform (`kit.shader`) | 1; 4 cm wide at the grip, 1.4 cm at the tips; dark lacquer, light wood at the edges, wound grip of 20 cm, four gold rings | The pull before the event. Cut off above and below, so the lens is as close as an archer. No archer stands there: a person would take over the picture and answer the question who aims | leaves by camera in beat 2 |
| target | flat, a sheet of paper that can sway | `kit.print` on a grid of 64 × 36, waves in the vertex shader; easel of nine thin solid poles | 1; five rings 8 cm apart, drawn thin: 5 mm wide, grey #86837e on the cream, never black; gold disc of 5 cm; poles 2 cm thick | The harmless distance: the miss is as wide as a hand and still inside the third ring. Without rings nobody could judge it. White, so that disc, hole and black label can be read. The easel leaves air around it, so it can sway | leaves by camera in beat 3 |
| hall | solid | `kit.surface`: plaster over dark boards 83 cm high; floor boards 12.5 cm by 2.4 m with `mirror`; boxes as posts and beams | 20 × 4.5 × 3.5 m; 9 frames of posts, 13 × 9 cm, and beams, 13 × 20 cm | Nine frames that get smaller lead to the target. The left wall is the calm brown ground for the words. The floor mirrors the paper wall: light in the lower third without a lamp. Every board is tilted a little, so the mirror picture has a ragged edge; a clean mirror looks like glass | leaves by camera in beat 3 |
| paper wall | solid | own shader: fibres lit from behind, lattice of 92 × 115 cm with a finer one of 46 × 38 cm in it | 1; 50 cm of dark boards at its foot | The brightest large area, right behind the target: the eye goes there first. It is also the exit: thin and glowing, going through it is a white cut that is really there | leaves by camera in beat 3 |
| arches of light | light | the window pattern of the stage (`pattern: { kind: 'window' }`), `kit.beams` and `kit.dust` in the same pattern | 7, their feet on the floor; edges 5 cm soft, shadows of leaves in them; 1,500 motes of 3 mm | Rhythm and speed. In beat 1 their crowns touch the line of the arrow, so the brightest place lies at the arrow. In beat 2 they pass like street lamps. Without them the wall is empty and the flight has no speed | leave by camera in beat 3 |
| veil | air | full-frame layer of noise | twice: warm paper fibres for 0.7 s, beige cloud for 1 s | Two changes of world in one flight, each hidden in a thing, a wall and a cloud. Without them there are two hard cuts and the flight is broken | leaves by action in beat 3 |
| mountains | solid | `kit.terrain` with snow, fog in the valleys, sun against the lens | from rocks of 10 m to ridges of 1.2 km | The first answer to how far: a view of 100 km. Fog separates near rock, ridge and far range | leave by camera in beat 3 |
| Earth | solid | sphere per pixel, as in the world `planet` | 1; clouds, brown land, orange line of dawn | The look back. Both lines come out of one point on its edge: it is still the same shot | leaves by camera in beat 3 |
| Moon | solid | sphere with computed craters in seven sizes, dark plains | 1; grows from 9 to 40 % of the width | A target that everybody knows. Its night side faces the lens, because only in the dark the hit can glow | leaves by camera in beat 3 |
| planets | solid | four spheres per pixel, one with rings | 4, strung on the aimed line like beads | Milestones: one second, and it is clear that this is far behind the Moon. Without them the jump to the star is a blank | leave by camera in beat 3 |
| starry sky | light | points, a soft band, 520 streaks that grow with the speed, one cream double star | 11,000 points of 1 to 4 px, half of them in the band | Black enough for two thin lines. The band leads to the point where the gold line vanishes. The streaks are the only sign of speed in empty space | stays |
| goal star | light | glow of 22 px, orange | 1 | The last goal, small and dull red. The white line ends in it | stays |
| dimension line | light | `kit.measure`, tick at both ends, 2 px, typewriter label | twice: black on the sheet, cream beside the Moon | The same sign at two distances: same angle, other number. The only thing that measures | leaves by action in beat 3 |
| selection frame | light | thin frame with eight round handles and one on a stalk | 1; 1 to 6 % of the width | Hunts for the goal star and never takes hold of it: every 1.2 s it jumps to a new place and size. A smile after 14 s of flight | stays |
| menu | flat, an office menu | flat boxes and type (`kit.flat`) | 1; 620 × 558 px of 1080; title bar 84 px, five entries of 90 px, Arial 50 px | The plainest thing there is in front of the largest room. A sign in the language of space would be pathos | stays |

## Life

**Here:** Nobody is seen in the hall: an archer's bow and arrow are drawn, the shot flies, and later an office menu drops down with nobody shown.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | arrow | trembles by 1 mm while the picture stands | 1 |
| middle | arches of light | dust in the beams and the leaf shadows move | 1 |
| front | gold line | pulses run along it, away from the bow | 2-4 |
| middle | selection frame | hunts for the goal star, every 1.2 s it jumps to a new place and size | 3, 4 |
| back | starry sky | the stars glimmer while the picture stands | 4 |

Empty, beat 1, back: the back is only the paper wall, thin and glowing at the end of the hall.

Empty, beat 2, middle and back: the left wall with its post and the paper wall only stand while the lens flies past.

Empty, beat 3, back: the back is black starry sky and the double star, only the speed of the lens moves it.

## Counts as a fault
- Beat 1, target: two rings have the same tone, or the hole is not to be told from the paper.
- Beat 2, arrow: it lies beside the gold line from the start, so that nobody sees it leave.
- Beat 3, planets: one of them is a grey disc without a lit and a dark side.
- Beat 3, aimed line: it runs exactly through the goal star, so that the miss is not to be seen.

## Beat 1 · 5 s · "Two rotas, / one start."
### Says
A drawn bow, a glowing arrow, a target far away. First seen from the side, so that the pull is felt, then along the shaft, so that the goal is seen. The sentence waits until the goal stands in the picture.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| gold line, first | 0–100 | 51–53 | #fff3dc #816c51 | from edge to edge at half the height: the thread of the cut |
| arrow, first | 30–77 | 50–54 | #cfc8b8 #7d674b | points to the right; the string makes a triangle to (30, 52) |
| bow, first | 66–70 | 0–100 | #a98157 #56442e | between the two arches of light, x 0–29 and x 54–89, y 52–100 |
| gold line | 42–52 | 54–69 | #deceb3 #bfad91 | only the glow in the shaft; the aimed line runs on into the disc at (64, 38) |
| bow | 49–52 | 0–100 | #d6bc97 #7b6448 | beside the left edge of the paper wall |
| target | 58–71 | 31–44 | #e5dcce #c7bdae | its easel down to y 59 |
| paper wall | 53–81 | 14–53 | #ede5d6 #a1937e | the windows beside it, x 80–100, are paler: #aba59a |
| arches of light | 0–49 | 38–94 | #d7ccb8 #8a7355 | five, 12 % wide in front, 2 % at the end |
| hall | 0–100 | 0–100 | #c7b8a1 #2b261f | left wall x 0–50, dark plaster over boards that run to the back, darkest at the upper left; ceiling with beams x 40–88, y 0–14; floor from y 50 at the back to the whole lower edge, long boards with bars of light and shade across it; right wall x 81–100 with five pale arched windows and the shadow of a lattice at x 80–95, y 62–100 |
The eye goes from the bow along the arches to the target.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 1.4 to 4.3 m | 0–100 | bow, string and feathers, cut off above and below; one post, almost black |
| Middle | 4 to 11 m | 0–100 | posts and beams, arches of light, bright fields on the floor, dust in the beams |
| Hero | 11.5 to 12.4 m | 30–59 | target |
| Back | 15 to 16 m | 14–53 | paper wall |
### Ground
Boards run from the lens to the target, dark brown, with bright fields of sun. They mirror the paper wall as a pale field, x 53–80, y 57–97. The floor ends at the dark foot of the paper wall.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.33, 0.02, 1.74 | -0.26, 0.02, -2.1 | 31° |
| 1.5 | -1.44, 0.15, 1.36 | 1.55, -0.07, -2.1 | 32° |
| 3 | -2.02, 0.28, 0.38 | 10, -0.89, -1.99 | 33° |
| 5 | -2.02, 0.28, 0.35 | 10, -0.9, -1.87 | 33° |
One swing of 80° around the bow, slow at both ends. Then it breathes, 3 cm in 15 s. Everything is sharp.
### Light and air
One sun, low at the right and a little behind the lens, 18° high. It comes through the windows, crosses the hall and lands 1.6 m lower and 2.1 m farther on. Second light: the paper wall, broad and cream. Fill: brown from the wood. Beams of haze between windows and wall, a pale veil towards the end: it lifts the dark parts and lets the posts at the far end melt into the light. The hall is airy, not a dark barn: in the last frame of beat 1 only a twentieth of the picture is darker than #2b261f, a fifth darker than #493f31, half darker than #7a6c58. Lightest #fff6e2 (arches), darkest #100702 (nearest post), plaster in the shade #4c443a, floor #cdb99c to #504434. Every colour is a brown or a cream, only the aimed line is cool, #ccd1db.
### Seconds
| s | What happens |
|---|---|
| 0–1.1 | The cut ends: the last picture has shrunk to a glowing thread at half the height, the hall unfolds from it upwards and downwards. The thread stays as the gold line and fades to the shaft until 3.2 |
| 0–3.4 | Event: the lens swings from the side to behind the bow, and the hall opens up to the target. Meanwhile the string is pulled back by the last 8 cm |
| 1.6–3.4 | The caption rises word by word |
| from 3.6 | The picture stands; dust, leaf shadows, the glow and a tremble of 1 mm in the arrow move |
### Things
- gold line: stays, draws back into the shaft of the arrow
- arrow: moves back by 8 cm
- aimed line, bow, target, hall, paper wall, arches of light: stay
### Words and sound
Caption at x 6–44, y 12–33, 112 px of 1080, cream #f1e9da, on the brown plaster in the shade. 0 s: the bow creaks. A thin high tone rises with the pull and holds.
### Not like this
A bow as an icon in front of a gradient. An archer. A straw target with red and blue rings in a stadium. The view along the arrow from the first second: then nothing opens.
### Hand-over
Everything. The string is still drawn.

## Beat 2 · 5 s · "Week 1: / still close."
### Says
The shot is nearly good. On the sheet one degree is 17 cm, still inside the third ring. This is the distance at which everybody looks at it, and here it looks harmless.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| gold line | 0–73 | 56–100 | #e6ddce #6a5b49 | comes in at the lower left corner, 4 % thick there, ends in the hole |
| aimed line | 0–66 | 56–93 | #ccd1db | comes in at the left edge, ends in the gold disc; the light fan between them #7b6145 |
| target | 39–100 | 23–93 | #d5cec2 #848079 | cut off at the right; disc at (66, 56), hole at (73, 57) |
| arrow | 63–73 | 57–64 | #e0d5c4 #38332b | stuck in the sheet, its tip behind it |
| dimension line | 66–73 | 64–66 | #17181b | label below it, x 65–83, y 68–71 |
| paper wall | 52–100 | 0–97 | #dfd8cb #888175 | seen above the sheet, y 0–24 |
| arches of light | 0–39 | 49–100 | #d7ccb8 #9b7954 | two; the second one stands at the edge of the target |
| hall | 0–100 | 0–100 | #d4b894 #39342c | left wall x 0–40 in grey-brown shade with two dark posts at x 26–29 and 48–51, the boards below y 70–100 lit by the arches; floor only at the lower edge, y 87–100 |
The eye runs along the gold line to the hole, sees the disc beside it, then the number.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.7 to 1.9 m | 60–100 | both lines and the light fan, thick at the lower left |
| Hero | 2.3 to 3 m | 20–100 | target, arrow |
| Middle and back | 3.3 to 7 m | 0–100 | left wall with one post and two arches of light, paper wall, its lattice in large squares |
### Ground
As beat 1.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -2.02, 0.28, 0.35 | 10, -0.9, -1.87 | 33° |
| 1 | 1.99, 0.13, 0.62 | 6.1, -0.31, -2.1 | 39° |
| 2 | 5, 0.1, 0.66 | 8.3, -0.21, -2.1 | 40° |
| 3 | 7.32, 0.21, 0.66 | 13.9, -0.19, -2.1 | 34° |
| 5 | 7.41, 0.23, 0.66 | 13.8, -0.12, -2.1 | 31° |
The lens flies with the arrow, 75 cm behind its tip and 65 cm to its right, turned to the wall, so that the arches rush past. From x = 7 on it lets the arrow go and comes to rest at 3.5 s.
### Light and air
As beat 1.
### Seconds
| s | What happens |
|---|---|
| 0–0.9 | The caption leaves upwards, word by word |
| 0.3–3.3 | Event: the string is let go, the arrow flies 10 m in slow motion, the gold line grows behind it, 1° beside the aimed line. The bow springs back and shakes for 1 s; five arches of light pass |
| 3.3 | Hit: a torn hole 2 cm wide, 17 cm to the right of the disc. One ring wave, 2 cm high, runs over the sheet in 1 s, the arrow shakes for 1.5 s, the hole glows |
| 3.5–4.9 | The caption rises word by word, the dimension line grows from the disc to below the hole, then its label |
| from 4.9 | The picture stands |
### Things
- gold line: changes from a glow in the arrow to a line of 10 m
- arrow: moves into the target
- light fan, dimension line: enter by action, the arrow opens the angle
- bow: leaves by camera
- aimed line, target, hall, paper wall, arches of light: stay
### Words and sound
Caption at x 6–37, y 12–31, 88 px, cream, on the same brown wall. Label "Day 1: 5 min off", typewriter type, 36 px, black on the paper. 0.3 s: snap of the string, short whoosh. 3.3 s: a dry thud. The high tone is gone with the string.
### Not like this
A real arrow speed: 10 m take 0.2 s and nobody sees the flight. A hit far outside the rings. Two arrows, one right and one wrong. A red cross on the hole.
### Hand-over
Hall, target, both lines. The arrow is already on its way through the sheet.

## Beat 3 · 14 s
### Says
The same angle, only farther. The lines never bend, only the place changes. There is no headline: 14 s of flight are the sentence, two labels say the numbers.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| gold line | 71–90 | 45–100 | #fff3dc #493f30 | from the vanishing point to the lower edge, there 5 % thick |
| aimed line | 0–10 | 57–60 | #ccd1db | short: the star is close |
| light fan | 0–85 | 45–100 | #322b1e #17140e | rays from the vanishing point to the lower left |
| goal star | 9–11 | 56–59 | #ff9c5a #634c41 | the selection frame beside it, x 5–11, y 53–66, white and blue #2b5cff |
| starry sky | 0–100 | 0–100 | #413c38 #000000 | the band runs from the upper right to the lower left; double star at (28, 19) |
The first frame is the last one of beat 2. The places of the stations on the way are in Seconds. The eye holds on to the gold line and is led by it from station to station.
### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| At 3 s | 600 m to 100 km | 21–100 | dark rock below the lens, fog in two layers, ridge with snow, far range, sun |
| Front | 1 unit | 45–100 | gold line at the right, light fan at the feet; at 9.6 s the Moon, 0.6 units away |
| Middle | 1.4 units | 53–66 | goal star with the end of the white line, selection frame |
| Back | 3 units and without end | 0–100 | double star, vanishing point of the lines at (71, 45), starry sky |
### Ground
From 1.4 to 4 s rock and snow without a tree, sharp to about a metre, smeared by the speed; fog lies in the valleys and hides their floor. After 4.6 s there is no ground, the light fan takes its place in the lower half.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 7.41, 0.23, 0.66 | 13.8, -0.12, -2.1 | 31° |
| 1 | 11.3, 0.33, 0.7 | 21.2, 0.1, -0.17 | 48° |
| 2.5 | 57.3, 4.28, 1.82 | 67, 3.5, 4.32 | 53° |
| 4 | 57.3, 7.31, 2.56 | 67, 5.02, 3.16 | 54° |
| 4.6 | 57.3, 3.4, 5.2 | 60.9, -0.18, -3.43 | 52° |
| 5.7 | 57.3, 1.59, 4.18 | 47.9, -0.65, 1.49 | 44° |
| 7 | 57.3, 0.62, 0.8 | 67.2, -0.25, -0.24 | 34° |
| 8.6 | 57.3, 0.36, 0.78 | 67, -0.34, -1.46 | 37° |
| 9.6 | 57.3, 0.17, 0.57 | 65.3, -0.66, -5.36 | 54° |
| 14 | 57.3, 0.12, 0.93 | 67, -0.23, -1.49 | 40° |
From 2.5 s on in gaps (see Units). Distance from the bow: 14 m at 1.25 s, 1.2 km at 2.2 s, 4.6 km at 3.2 s, 120 km at 4 s, 9,000 km at 5.5 s, 350,000 km at 7 s, 382,000 km at 9.75 s, 2 × 10^11 m at 11 s, 3.9 × 10^16 m at 14 s. Fast, rest at the Moon, fast, rest at the star. It leans by up to 14° in the turn at the Earth. While it is fast, the picture is smeared outwards from the vanishing point.
### Light and air
One sun, always from another side. Mountains: ahead at the right, 9° high, so snow edges and fog glow and the slopes towards the lens are dark. Earth: from the left. Moon: from behind at the right. Haze only over the mountains. Glow only around lines, stars and the hit. Snow #cbc0b3, slopes #645f5a, fog #c8bcaa, clouds of the Earth #a29d94, Moon #b8b2a6 to #0e0e0f, bands of the planet #bbab98 and #9a7e65. Lightest #fff3dc (gold line), darkest #000000 (sky).
### Seconds
| s | What happens |
|---|---|
| 0–1.3 | Caption and dimension line leave. The lens passes the target at its right edge from 0.7 to 0.9 s, the sheet leaves the picture at the left (if the straight way cuts the sheet, 20 cm farther out); the lattice of the paper wall dissolves, its fibres fill the picture, cream from edge to edge |
| 1.3–3.6 | The veil opens: mountains at dawn. At 3 s the ridge stands at y 36–47, fog below it, dark rock at the lower left, the sun at (88, 21); both lines run from the lower left to (30, 37) |
| 3.6–4.6 | A cloud closes the picture and opens again: black sky, curved horizon with an orange line of air |
| 4.6–7 | The lens turns round once and looks back. At 5.3 s the Earth fills y 31–100, day at the left, orange dawn at x 40, night at the right; both lines leave its edge in one point, (27, 35). Then it turns to the front, the Moon comes in |
| 7–8.6 | Event: the white line hits the middle of the Moon, the place glows and sends out rings; the gold line passes beside it. The dimension line grows between them, then its label. At 8.6 s the Moon fills x 18–44, y 47–92, the hit lies at (25, 73), the dimension line runs from (32, 69) to (83, 75), the label at (60, 77) |
| 9–10.3 | Label and line leave, the lens flies between Moon and gold line, the Moon slides out at the lower left |
| 10.3–12.2 | Stars become streaks, the four planets pass on the left, one after the other. At 11.2 s the red one is 5 % of the width wide at (45, 42). At 11.6 s the banded one fills x 4–43, y 21–88, the ringed one hangs at (51, 40), the blue one behind it. At 11.9 s the blue one, 7 % wide, at (43, 44) |
| 12.2–14 | The longest jump, then the goal star stands at the end of the white line. Its label comes from 13.1 on, at 13.5 the selection frame begins its hunt |
| from 14 | The picture stands; the lens creeps on, slower and slower |
### Things
- gold line, aimed line, light fan: stay
- arrow: leaves by action, it flies through the sheet and the paper wall ahead of the lens
- target, hall, paper wall, arches of light: leave by camera
- dimension line: moves from the sheet to the Moon, leaves by action at 9.4 s
- veil: enters by camera twice, leaves by action
- mountains, Earth, Moon, planets: enter by camera, each leaves by camera
- starry sky, goal star: enter by camera
- selection frame: enters by action
### Words and sound
No headline. Label at the Moon "Week 4: 2 h apart", 38 px, along the dimension line. Label at the star, 53 letters in one line, 34 px, x 22–78, y 82–85: "Week 12: the two rotas have nothing in common any more". Typewriter type, cream, on black. 0.9 s: paper tears, whoosh. 3.7 s: soft whoosh. 7.2 s: a deep low tone. 10 s: a long low whoosh. 12.7 s: a last deep tone. Wind and rush follow the speed.
### Not like this
A zoom out from the Earth with the lines drawn on top. A cut to black between the stations. Lines that spread faster and faster in the picture: the gap keeps its size, the world gets small. Coloured nebulae. Planets in true size: nobody would see them.
### Hand-over
The last picture, unchanged: both lines, the star, the hunting frame. Only the label goes.

## Beat 4 · 5 s · "Check on day one."
### Says
The miss is final. A grey office menu drops down in front of the stars. Its first entry, the one that takes back, is grey, and it shakes its head when it is chosen.
### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| menu | 34–66 | 13–65 | #f2f2f2 #959595 | title bar #dedede, chosen entry #cccccc at y 22–31, soft dark shadow around it |
| gold line | 71–90 | 45–100 | #fff3dc #493f30 | begins beside the right edge of the menu |
| goal star | 9–11 | 56–59 | #ff9c5a #634c41 | everything else as at the end of beat 3 |
| starry sky | 0–100 | 0–100 | #413c38 #000000 | as in beat 3: black, the band from the upper right to the lower left |
The eye goes to the menu, climbs with the grey bar to the first entry, then down to the sentence.
### Depth
As beat 3.
### Ground
As beat 3.
### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 57.3, 0.12, 0.93 | 67, -0.23, -1.49 | 40° |
| 5 | 57.3, 0.12, 0.93 | 67, -0.23, -1.49 | 40° |
Stands still. All movement belongs to the menu, which lies on the glass, without perspective.
### Light and air
As beat 3.
### Seconds
| s | What happens |
|---|---|
| 0–1.3 | The label leaves; the title bar appears at 0.2, then the menu drops out of it to its full height, entry by entry |
| 1.4–2.4 | Event: the grey bar climbs from the last entry to the first in five steps of 0.25 s and stops on the grey one |
| 2.8–4.6 | The caption rises word by word. From 2.9 on the grey entry shakes left and right by 7 px, twice, every 4 s again |
| from 4.6 | The picture stands; stars glimmer, pulses run along the gold line, the selection frame goes on hunting |
### Things
- menu: enters by action, it drops down from its title bar
- selection frame: moves, a new place every 1.2 s
- gold line, aimed line, light fan, starry sky, goal star: stay
### Words and sound
Menu: the one that every program has for changing things, with its name in the title bar and its five commands: take back, in grey, then cut, copy, insert, a thin line, mark everything, in black. Caption at x 26–74, y 74–83, one line, 86 px, cream, centred, on the calm dark of the light fan. 0.2 s: a mouse click. 1.4 to 2.4 s: five ticks. 3 s and 3.7 s: two low ticks with the shaking.
### Not like this
A red warning sign. A transparent glass menu with rounded corners that fits the stars: it has to be ugly, grey and out of place. A new background for the menu.
### Hand-over
The gold line is the last bright thing. The picture tears like paper from top to bottom along a slightly bent line at x 47–54, both halves curl outwards with a white torn edge, in 2.8 s; behind the tear stands the next scene with its dividing line at the same place.
