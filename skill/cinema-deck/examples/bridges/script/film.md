# film

**Claim:** The crack was on film for two years and nobody knew: less than one second in five hours showed it.
**Style:** A picture of its own, not a photograph: glowing film in a black hall, few colours (cream, orange and brown in the pictures, a little sky blue, blue-black air). The pictures on the film are drawn on purpose: flat steel, rust, sky. Soft glow round everything that is lit, mist in the depth.
**Place:** A high dark hall where five hours of film hang like washing that dries: strip behind strip, 375 of them, with an aisle in the middle and one lamp at its far end. Somebody stands in the aisle. All of it is there from the first second, most of it without light.
**Units:** 1 unit is 1 cm. x to the right, y up, z towards the lens. The floor lies at y = 0. The film is larger than real film, 13 units wide, so that one can see pictures from the last row.

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| film strips | -910 to 434, 36, -1700 to 0 | 346 | 375 pieces, each 13 wide and 346 high, from y 36 to y 382. To the right of the aisle twelve in a rank, x = 60, 94, 128 and so on to 434, twenty ranks, one every 85 from z = 0 to z = -1615. To the left of it 26 in a rank, x = -60, -94 and so on to -910, but only from z = -1275 to z = -1615, and five more at z = -1700. Every strip up to 6 off its place in x, up to 15 in z, up to 7 in height |
| first strip | 60, 36, 0 | 13 × 346 × 0.1 | the nearest one, exactly in its place, its face towards +z |
| picture with the crack | -162, 151.9, -1275 | 9.8 × 6.6 × 0.1 | on the fourth strip left of the aisle, in the first rank there, the 32nd picture from the top |
| strip behind the words | -195, 36, -1262 | 13 × 346 × 0.1 | the fifth strip left of the aisle, turned by 21° to the right |
| rails | -930 to 450, 392, -1700 to 0 | 2 | one thin black bar over every rank, held by a wire every 200 units; every strip hangs on it from a clip. The ceiling is at y 900 and stays black |
| reels | -330 to -98, 0, -1040 to -560 | 60 | five, standing upright, a slanting row that leads to the person: x, z = -330, -560 · -255, -640 · -190, -745 · -138, -880 · -98, -1040 |
| person | -14, 0, -800 | 50 × 178 × 30 | in the aisle, seen from behind, looks to the lamp |
| lamp | -10, 160, -3000 | 30 | at the end of the aisle, its middle at y 175 |
| floor | -2000 to 2000, 0, -3200 to 400 | 0.1 | polished black slabs, 90 × 90 |
| magnifier | -159, 112, -1269 | 36 × 58 × 8 | its last place, 6 in front of the picture with the crack; the glass has its middle at -162, 155, radius 14 |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| film strips | flat, real film | bent bands, one shader for all (`kit.shader`): it draws picture number n of the film on the spot, the holes, the base, and how much light comes through | 375 strips of 48 pictures, 18,000 in all, one for every second. Picture 9.8 × 6.6, one every 7.2; brown see-through base, four small holes for every picture along both edges. Each strip bent a little, twisted and turned by up to 26°, the lower end curled; the top 10 units are black. Neighbouring pictures of one shot look alike and move on a little: a steel beam, a brace, cables, sky or brown river. White corners and a red dot in every picture, from the camera that records | The hero. Five hours of film as a wood of light: only this way one feels how much there was to look through | one strip in front of us, the others in the dark |
| first strip | flat, real film | the same shader | 1; cream sky, a grey beam with rivets and rust, a blue-grey brace | One strip at reading distance explains all the others: these are pictures, one after the other | stays behind when the lens flies on |
| picture with the crack | flat, real film | the same shader, one picture of its own | 1; a light grey beam across a brown river, broken from its upper edge almost to the lower one: a black gap with rust on both sides | What everybody looks for. It hangs there from the first second, one of 18,000 | in the magnifier, the only lit picture |
| rails | solid | plain bars and clips of the kit, black | 21, one over every rank, 2 thick; a clip 3 wide on every strip | Film has to hang on something. Without them the strips float | stay in the dark |
| reels | solid | film reel of the library if there is one, else two round discs and a core from the kit | 5, one for every hour; 60 across, 15 thick, dull steel, two thin discs with five round holes and a core between them, turned by 25 to 40°, no two alike | The empty reels of the film that hangs here. They stand on the floor, which is bare without them, say how large the hall is, and lead to the person | leave by camera in beat 3 |
| person | solid | `man` of this deck, from behind, nearly black | 178 high, short jacket, arms down, feet a little apart; stands still | Somebody has to look at all this. The only known size in the hall | leave by camera in beat 3, in the dark |
| lamp | light | glow computed in the air, a small white core | 1; core 30 wide, round it a glow, 5 m wide, and mist | Draws the outline of the person, gives the aisle its depth and the floor its shine | nearly out in beat 3 |
| mist | air | the air of the hall, computed on a large sphere behind everything and mixed into the far strips | thicker with the distance, half after 17 m; dark towards the ceiling | Layers: every rank is paler than the one before | stays, dark |
| floor | solid | one shader: mirror of the mist, noise, joints; the strips and the person once more upside down below it | 1; black, polished, a fine dark joint every 90 | Mirrors the light, so the hall gets twice as high | leaves by camera in beat 3 |
| magnifier | solid | `magnifier` of this deck (scan) with a round glass of its own that draws the same film 2.5 times as large, bent a little at the rim | 1; black ring, 30 across, with a round handle of 30 | The one tool the job needed. Without it the crack is half a per cent of the picture wide, and nobody in the last row sees it | stays over the picture |
| light on the steel | light | the last picture of the scene before, as a live picture on the film (`kit.portal`) | 1, as large as one picture of the first strip | The night with the flashlight is now only one picture in a long film | pulled down with the film, faded at 3.2 s |

## Beat 1 · 6 s · "In May 2019 a drone filmed a bridge in Memphis."

### Says
The night with the flashlight shrinks into a small picture on a strip of film. A drone has filmed a bridge, very close, one picture for every second. Steel, rust, sky: nothing strange in it.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| light on the steel, first | 0–100 | 0–100 | #fff0c8 #4a4038 | the last picture of the scene before, still as large as the screen |
| first strip | 56–98 | 0–100 | #f7dfb7 #352620 | lit from behind. Its middle picture fills x 61.5 to 93.5, y 20 to 62; the one above is cut by the upper edge, the one below begins at y 65. In every picture: cream sky, a grey beam at y 38 to 51 that rises to the right, #cdd4d8 with rust #825037, a blue-grey brace #88888c, white corners, a red dot at 65.5, 27 and 66, 73, #f57955. Beside the pictures the brown base with dull holes |
| film strips, unlit | 31–56 | 0–100 | #44260f #0d1f35 | five strips of the next ranks, x 31, 34 to 43, 43 to 46, 46 to 51 and 51 to 56, brown-orange and blue, out of focus |
| film strips, far left | 0–25 | 43–92 | #2d2c2e #131112 | the front rank left of the aisle, 12 m away, just to be seen against the mist |
| person | 19–25 | 75–100 | #15171b #060709 | a dark soft shape in front of the far strips, from the head to the thighs, cut by the lower edge |
| glow of the lamp | 25–31 | 45–78 | #dfddd9 #363a40 | a small soft light, its core at 28, 71; a pale column of mist above it |
| floor | 24–31 | 73–100 | #222427 #020408 | a narrow piece of it with the shine of the lamp |
| caption | 5–49 | 10–39 | #fcf8f0 | on the black upper left; the last words over unlit strips |
First frame = last frame of the scene before. The eye goes to the lit strip and waits for what comes down.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 24 to 29 cm | 0–100 | The first strip, every grain of the film to be seen |
| Middle | 0.8 to 5 m | 0–100 | Five dark strips, soft, one behind the other |
| Back | 7.8 to 17 m | 43–100 | The person, behind them the far strips |
| End | 29 m | 45–78 | The lamp in its mist |

### Ground
We stand between hanging film; in front of us film from the upper to the lower edge. The floor can be seen only in the gap at x 24 to 31, black and shining, with the light of the lamp on it. The upper left is black air under the ceiling and keeps still for the words.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 46, 201, 25 | 51.4, 204, 0 | 34° |
| 5.1 | 46.6, 201, 24 | 51.8, 204, 0 | 34° |
| 6 | 46.6, 201, 24 | 51.8, 204, 0 | 34° |
Two hands from the strip, turned 12° to the right, so the strip stands in the right half. It creeps 1 cm nearer. Sharp: the first strip; everything behind it melts.

### Light and air
Light comes through the first strip from behind, warm white, and nowhere else: its pictures shine like a window at sunset, #f7dfb7 at the top and #d3c9b2 at the foot of each, and throw a soft glow on the brown base. All other strips keep a fifteenth of their light, brown and blue, not lighter than #44260f behind the words. Far back the lamp burns at a quarter of its strength. Lightest #fae3bc, darkest #000000 in the upper left.

### Seconds
| s | What happens |
|---|---|
| 0–2.6 | The cut (portal-in): the plate with the round light shrinks onto the middle picture of the first strip, round it the hall appears |
| 2–3.2 | It pales, and the picture of the drone comes up in its place |
| 2.5–5.3 | Event: the film is pulled down by four pictures, jerk by jerk: each one moves for .3 s and stands for .4 s, with a tick. The night with the flashlight goes down with the first pull, in its frame, while it pales |
| 2.7–4.9 | The caption rises, word by word |
| from 5.3 | The picture stands. Only the mist in front of the lamp drifts |

### Things
- film strips: stay, without light, all but the first
- first strip: moves, four pictures down
- picture with the crack: stays, one of the dark ones far left
- person, lamp, mist, floor, rails: stay
- reels: stay, below the lower edge
- light on the steel: leaves by the cut, faded into the film at 3.2 s

### Words and sound
Caption x 5, y 10–33, 76 px, three lines up to 44 % wide, "In May 2019 a", "drone filmed a", "bridge in Memphis."; under it the source line "Arkansas Department of Transportation, 2021", 28 px, y 36–39. White. Sound: a clockwork music, quiet, begins with the cut; one `tick` with every picture, at 2.7, 3.4, 4 and 4.7 s.

### Not like this
A drone in the sky. A projector with a beam. A strip of film that waves like a ribbon. White empty frames. The crack in one of the near pictures. Strips in the back as light as the first one. An old picture that stands still while the film moves under it.

### Hand-over
The first strip. The lens goes back from it, and it becomes one of 375.

## Beat 2 · 8 s · "5 hours of film, one picture per second"

### Says
We step back, and the light goes on behind one rank after the other. All of this is the film. One person stands in front of it. The speaker lets the audience look for the crack.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| film strips on the right | 54–100 | 0–100 | #f4e2a6 #30211a | a wall that runs away to the aisle. Near ones 4 to 6 % wide, cream and orange, higher than the picture; far ones .6 to 1 % wide, blue, green and orange. Their upper ends step down from 61, 0 to 54, 47, their lower ends up from 64, 100 to 54, 74 |
| first strip | 81–88 | 0–100 | #d6c7a2 #583927 | now one of them |
| film strips on the left | 3–49 | 42–76 | #bdb7a9 #343336 | 26 side by side, each .7 % wide, one every 1.8 %; the ranks behind fill the gaps. Light and warm at the aisle, greyer to the left, #7d8684 |
| person | 48–53.5 | 60–87 | #191714 #050504 | black against the lamp, a soft bright rim 1 to 2 px wide on hair, shoulders and arms, dull at the feet |
| glow of the lamp | 47–56 | 40–76 | #ffffff #636d7b | behind head and shoulders of the person, core at 51, 64; above it the mist fades until y 5, #181e27 |
| reels | 14–48 | 75–94 | #9a958a #14161a | five discs, from 14 to 20 at y 82 to 94 up to 44 to 47.5 at y 75 to 82; bright rims on the side of the lamp |
| rails | 4–100 | 10–46 | #11151c #06080b | thin level lines: over the left strips at y 42, on the right in the black gaps at y 11, 26 and 37; hardly lighter than the air |
| floor | 0–56 | 76–100 | #1f252d #010204 | black, with dim mirror images of the left strips, #472917 and #16233a, and of the person at x 48 to 53, y 87 to 100 |
| caption | 5–53 | 10–41 | #fcf8f0 | on the black air above the left strips |
First frame = last frame of beat 1. The eye goes from the person along the strips to the number.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 1.7 to 4 m | 0–100 | The first ranks on the right, taller than the picture, their pictures can be read |
| Hero | 4 to 18 m | 0–100 | The other ranks on the right, closer and closer |
| Middle | 7 to 12 m | 60–95 | The row of reels, the person |
| Left | 14 to 19 m | 42–76 | The left block, a wall of small light pieces |
| End | 32 m | 40–76 | The lamp, the mist, the floor runs into it |

### Ground
A polished black floor. It comes into the picture 6 m in front of us and runs to the lamp. On its left half stand the five empty reels in a slanting row, each with its mirror image; behind them the mirror images of the strips, long and dim. Near the lens on the right the strips reach below the lower edge. The end of the floor is hidden by the mist.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 46.6, 201, 24 | 51.8, 204, 0 | 34° |
| 1 | 43.9, 198.8, 30.3 | 48.5, 205.8, -30.8 | 34.3° |
| 2 | 31.2, 188.4, 60.5 | 32.6, 214.3, -177.4 | 35.5° |
| 3 | 11.1, 172.1, 107.9 | 7.7, 227.8, -408.1 | 37.4° |
| 4 | -6.9, 157.4, 150.6 | -14.7, 239.9, -615.8 | 39.1° |
| 5.6 | -16, 150, 172 | -26, 246, -720 | 40° |
| 8 | -16, 150, 172 | -26, 246, -720 | 40° |
One step back into the aisle, 1.7 m, and down to 1.5 m above the floor, looking up by 6°, so the strips tower. Soft start, soft end. Sharp from 3 m to the end.

### Light and air
A light behind every rank goes on, warm white; every strip flickers twice for .2 s and stays. The nearest are cream and orange, #f4e2a6 and #c49054; with the distance they lose colour to the grey-blue mist, #bdb7a9 at 14 m. The lamp at the end grows from a quarter to its full light between 2.7 and 5.6 s: a white core, a glow as wide as the aisle, blue-grey mist above it. It stands behind the person, so their front is black and their edge bright. It gives the reels a rim on the right side and the floor a long shine. The upper left stays black, not lighter than #28303b behind the words. Lightest #ffffff, darkest #000000 under the ceiling.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old caption leaves upwards |
| 0–5.6 | The step back |
| 1–3 | The first strip gets smaller and slides to the right; person and lamp come to the middle; the floor comes up from below with the reels, dark |
| 1.6–5.6 | Event: the light runs into the depth, rank after rank, twenty of them, each with a flicker; from 4.6 s on the left block too, and at 5.6 s the hall is full of light |
| 4–6.5 | The number and its lines rise |
| from 6.5 | The picture stands. Only the mist drifts slowly |

### Things
- film strips: stay, their light goes on
- first strip: stays, now one of 375
- picture with the crack: stays, at 43, 64, lit like all the others; nobody is told
- person, lamp, mist, floor, reels, rails: stay, now lit

### Words and sound
Figure "5 hours" 210 px at x 6, y 10–27, up to 48 % wide; under it "of film, one picture per second", 38 px, y 31–35; then the source line "NC State University, Supply Chain Resource Cooperative, 2021 · Illustration", 26 px, one line up to x 52, y 37–40. White. It ends before the first strip at x 54 and stays above the rail at y 42. Sound: `whoosh` at .5 s; `switch` seven times, from 2.1 s on every .5 s, each one softer and lower, as the light goes away from us; the clockwork music goes on.

### Not like this
Bare black floor. Strips that hang from nothing. Strips like bar codes, without pictures. A person who only appears now. A jagged white line round the person. All lights at once. An arrow to the right picture. Rows as straight as in a warehouse.

### Hand-over
The picture at 43, 64. It is the only one that keeps its light.

## Beat 3 · 7 s · "< 1 second shows the crack. Nobody noticed."

### Says
All light goes out but one: this picture, on the screen for less than a second. We go there, and only with a magnifier it is plain: the beam is broken.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| magnifier | 54.5–96 | 10–100 | #5c5b57 #040201 | ring x 54.5 to 96, y 10 to 83, glass x 55.5 to 92.5, y 15.5 to 80.5; the handle goes from 82, 82 to the lower edge at 92, 100 |
| picture in the magnifier | 59–89 | 29–66 | #c6c9c9 #000000 | a light grey beam with two rows of rivets, y 38 to 59, brown water above and below it, #b19f7a; the crack at x 76 to 78, y 38 to 56, black, wide at the top, a hair at the bottom, rust on both sides, #a37451. White corners, red dot at 62, 36. Above and below it half of the next pictures, cream and orange |
| film strips | 0–100 | 0–100 | #3d200e #000000 | dark, the nearer ones 8 % wide, the farther ones 4 %, with black gaps; the strip of the lit picture goes on above and below the magnifier, x 65 to 80, a little lighter, #876138 |
| strip behind the words | 20.5–36.5 | 0–100 | #33220f #0c0503 | half as light as in the row beside it, its pictures only to be guessed |
| caption | 5–44 | 10–48 | #fcf8f0 | on the dark strips |
First frame = last frame of beat 2. The eye goes to the crack: the darkest thing in the lightest place.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 0.67 to 0.75 m | 0–100 | The magnifier on the right, the strip behind the words on the left |
| Hero | 0.8 m | 29–66 | The lit picture |
| Middle | 1.5 to 3.2 m | 0–100 | Twelve dark strips of the next ranks, soft |
| End | 4 m and more | 0–100 | Black, with a last grey shine of the lamp at 59, 76, just outside the ring |

### Ground
No floor any more: we stand at the height of the eyes between the strips. They run from the upper to the lower edge and close the picture on all sides, in the front sharp, behind it softer and darker until nothing is left.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -16, 150, 172 | -26, 246, -720 | 40° |
| 1.4 | -16, 150, 172 | -26, 246, -720 | 40° |
| 2 | -34.1, 145.5, 85.1 | -49.1, 293.5, -1274 | 39.8° |
| 2.5 | -92.1, 132.5, -216.3 | -102.7, 253.1, -1274.3 | 39.1° |
| 3 | -152.5, 123.2, -606.4 | -158, 205.6, -1274.6 | 37.9° |
| 3.5 | -181.8, 124.8, -907.2 | -184.1, 174.6, -1274.9 | 36.2° |
| 4 | -186.9, 131.5, -1076.3 | -187.6, 161, -1275 | 34.6° |
| 4.5 | -184.1, 137.3, -1155.5 | -184.3, 156.3, -1275 | 33.2° |
| 5.7 | -180.4, 141.4, -1196.6 | -180.4, 154.7, -1275 | 32° |
| 7 | -180.4, 141.4, -1196.6 | -180.4, 154.7, -1275 | 32° |
A flight of 14 m to the lit picture, equal time for every halving of the distance, over the reels and past the left side of the person. The lit picture never leaves the frame: 43, 64 at 1.4 s, 46, 63 at 2.5 s, 55, 58 at 3.5 s, 73, 49 from 5.7 s on. Sharp: the lit picture and what stands beside it.

### Light and air
Between .1 and .8 s the light goes out behind all pictures but one, and the lamp goes down to a last glimmer. It does not get black: every strip keeps a tenth of its light, so the ranks can still be counted, orange-brown #4e2a14 on the near ones. The one picture burns eight times as bright as before, #fcfcfb, so that one finds it from 14 m away, and throws a warm light on the strips beside it, as wide as four strips; while we come near it falls back to its normal light. In the end it is the lamp of the scene: it lights the ring of the magnifier from behind and from the left. In the glass a soft reflection along the upper left rim. Lightest #d3d8dd on the beam, darkest #000000 in the crack.

### Seconds
| s | What happens |
|---|---|
| 0–.7 | The old number leaves upwards |
| .1–.8 | One heavy switch: all light goes out, only one picture keeps it |
| 1.4–5.7 | The flight. The reels go by below us and leave through the lower edge until 3 s; the person, a dark shape, grows, passes 1.5 m to our right and leaves through the right edge at 2.9 s |
| 4.4–6.4 | Event: the magnifier comes in from the lower right, slides over the lit picture and stands still. The next picture runs through its glass, then the beam, then the crack |
| 5–7 | The number and its lines rise |
| from 7 | The picture stands, as long as the speaker wants |

### Things
- film strips: stay, dark
- picture with the crack: stays, the only one with light
- first strip, person, reels, lamp, floor, rails: leave by camera until 3.2 s
- mist: stays, dark
- magnifier: enters by action, in a hand below the lower edge

### Words and sound
Figure "< 1" 210 px at x 6, y 10–27; "second", 47 px, y 29–33; "shows the crack. Nobody noticed.", 38 px, y 36–40; then the source line "NC State University, Supply Chain Resource Cooperative, 2021 · Arkansas Department of Transportation, 2021", 28 px, two lines, y 41–48. White, up to 39 % wide. Sound: one loud `switch` at .1 s; the music goes on, quiet; `tap` at 6.3 s, the ring touches the film.

### Not like this
A black picture between the hall and the strip. A cut to the lit picture. A crack with a red circle. A magnifier that lies flat like a symbol, or a zoom without a tool. A photo of the real crack. Light pictures behind the words. A person who is gone when the light is gone.

### Hand-over
One light in the dark that looks closely. In the next scene there is only this: a dark sheet, and one light that runs along the words that were said on the phone.
