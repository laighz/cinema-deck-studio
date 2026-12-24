# futures

Script of a scene that exists, written from its film and its code. For study and for the rebuild test, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** The same place can end as two different worlds, and it is still open which one.
**Style:** A painted model, not a photograph. Every thing is one simple shape with one colour and a little hand-made noise: round crowns, box houses with rows of dots for windows, water in horizontal strokes. Soft low sun with a wide glow, blue shade, deep blue sky. The grey world has the same shapes without colour.
**Place:** One bay, built twice from the same plan. A hill in front with one tree on its edge, water behind it, slopes left and right, mountains, sky. Left of a vertical line the picture shows the grey world, right of it the green one.
**Units:** 1 unit is 1 m in the plan, but everything is built small: a person is 15 cm tall, the tree 3.8 m. The water of the green world lies at y = 0. x to the right, y up, z towards the lens.
**Frame:** x and y in percent of the picture, from the left and from the top. `x 20–58, y 34–81` is a box.

## Plan

| Thing | Where (x, z) | Size |
|---|---|---|
| Lens | (0, 34), 7.2 m up, 2.4 m above the grass | looks at (0, 12), 6.6 m up: almost level, 1.6° down; 34° lens |
| Front hill | from the lens to z = 17 | top 4.4 m at the tree, 4.8 m at the lens, 5.1 m at x = -10, 3.3 m at x = 5, 1.5 m at x = 10; behind z = 17 it drops 8 m within 9 m into the water |
| Tree | (-1.7, 19.6), 14.4 m from the lens | 3.8 m high, crown 5.9 m wide, trunk .5 m thick, first fork 1.1 m up |
| Path | (4.6, 28) (3.4, 25.6) (1.6, 23.6) (.1, 21.8) (-.5, 20.4) (.2, 19) (2.2, 18.2) (4.6, 17.6) (7, 16.4) (9, 14.8) | 30 cm wide, a hairpin round the foot of the tree, then along the crest and over it |
| Island | (9.3, -10) | 4 m across, 1.9 m high |
| Arched bridge | from the island to (22, -6) | five arches, deck .6 to 1.1 m above the water |
| Left slope | ridge from (-52, 16) over (-33, -32) to (-60, -95) | 9 to 18 m high; its foot reaches the water at x = -22 |
| Terraced fields | (-22, -16), 11 by 17 m | steps of 42 cm |
| Right headland with the town | ridge from (60, -22) over (27, -35) to (4, -42) | 15 m high at the right, 9.5 m, 2 m at its tip in the middle of the picture |
| Mountains | z from -72 to -118 | 7 to 24 m; a gap in the middle, 30 m wide, where the sun stands |
| Two paper towers | (7.4, -42) and (7.4, -166) | 66 m high, out of the frame; 1.5 m thick at the foot, .6 m at 10 m, 2.5 m at the top |

## Things

| Thing | Body | Made with | Number and size | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| tree | solid | one library tree with a broad crown (`kit.model`), the same file bare for the grey world | 1; 43 % of the picture high | The only thing both worlds share at the same spot in the same shape. Without it the line separates two unrelated pictures. Works with the sun behind it and with its own shadow | stays |
| dividing line | light | one plain quad over the picture | full height, 3 px at 1920, a round grip at 55 % of the height | Says that both pictures are one place, and which one is winning. Works with the captions, which keep their distance from it | leaves by action in beat 3: it reaches the left edge |
| lawn | solid | blades (`kit.grass`) on the front hill | up to 84,000 blades, 4 to 26 cm | The nearest thing to the lens. Without single blades the hill is a green plane and the whole model turns into a wallpaper. Works with the low sun, which makes the blades glow, and with the shadow of the tree | stays |
| path | flat on the ground | trodden earth on the hill | 30 cm wide | Leads the eye from the lower edge to the tree and on to the town. Without it the lower right is empty | stays |
| people | solid | small library figures, few polygons | 64 of 15 cm, 1.9 % of the picture each, in six clear colours | The scale: through them a tree becomes a giant and a hill a park. Without them the picture is a garden. They work with the path (half of them walk on it) and with the shadow, where their colours light up | stay |
| lake | solid | `kit.ocean`, small waves | from the foot of the hill to 75 m | A bright middle ground that sets the dark tree off. It carries the glitter of the sun straight to the trunk. Without it the tree stands before dark slopes and drowns | stays |
| boats | solid | library boats | 40 sailing boats, 18 paper boats, 8 three-masters | Depth: 6 % of the picture near the hill, 1 % at the far shore. Without them the water has no size | stay |
| island and arched bridge | solid | `kit.terrain`, 40 crowns, library bridge | 45 m away | A stepping stone for the eye between the hill and the town | stay |
| town | solid | library house in one simple shape (`kit.models`) | about 500 houses, 30 to 70 cm, ivory, sand, rose | The bright accent on the dark right slope. It says that people live well here | stays |
| woods | solid | round crowns (`kit.models`) | 4,300, 75 cm to 1.5 m, a tenth of them golden | They turn the slopes from ground into land | stay |
| waterfalls | light | white streaked strips | 4 | Movement in the distance; a white vertical against the horizontal shore | stay |
| mountains | solid | `kit.terrain` with snow | 100 to 150 m away | Close the picture. Their pale blue is the measure for all the haze | stay |
| towers | flat paper, twisted into a solid | strips of white paper | 2 | The one thing that does not exist yet: this is a future, not a holiday | stay |
| kites, gliders, birds | flat paper; birds as silhouettes | small quads | 2, 7 and 74 | Life in the air between tree and mountains | stay |
| grey floor | solid | slabs in the format 16:9 | some thousand, 40 cm near the lens to 6 m far away | The twin of the lawn | leaves by the line in beat 3 |
| standing slabs | solid | one box, many copies | .20 × .36 × .03 m, one every .92 m across and .80 m deep, about 150 in the picture | The twins of the people: same place, no faces | leave by the line in beat 3 |
| glass case | solid | glass with white edges | 6.8 × 3.8 × 3.8 m around the tree | The tree is an exhibit | leaves by the line in beat 3 |
| ceiling | solid | a grid of dark panels | from edge to edge | The twin of the sky | leaves by the line in beat 3 |

## Beat 1 · 5 s · "Old rota" / "Soil readings"

### Says
One place, two worlds. The line stands near the middle of the picture, so that neither world has won. The tree is cut in half by it: left bare, right in leaf.

### First and last frame
| Thing | x | y | Note |
|---|---|---|---|
| dividing line, first | 46 | 0–100 | |
| dividing line, last | 61 | 0–100 | it wanders slowly, see Seconds |
| tree | 20–58 | 34–81 | foot of the trunk at x 39, y 80 |
| glass case | 12–62 | 33–82 | |
| crest of the hill | 0–100 | 71 at the left edge, 76 in the middle, 95 at the right edge | one calm curve, no bumps |
| sun, and the lamp of the grey world at the same spot | 48 | 29 | disc 3.5 % of the width in the green world, 1.2 % in the grey one |
| far shore | 25–100 | 62 | |
| town | 61–89 | 37–61 | |
| caption left | 6–25 | 10–17 | |
| caption right | 67–94 | 10–17 | |
The eye goes to the tree, then along the line, then to the glitter behind the trunk.

### Depth
Green world, right of the line:

| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 6 to 12 m | 84–100 | Lawn. Every blade can be seen as one stroke, in tufts, all leaning to the left. One in thirty carries a flower: ochre, white, red, violet, more of them at the left. The path comes in at x 68 and leaves for the tree |
| Hero | 14 m | 34–81 | Tree and its shadow: a dark green field to the left and towards the lens, x 0–58, y 72–89. People stand in it as clear dots |
| Edge | 16 to 18 m | 71–95 | The crest, a row of people on the path along it, blades against the water |
| Middle | 25 to 45 m | 62–90 | Lake: teal, broken into thousands of short horizontal strokes, white glitter under the sun. Twelve boats in sight, the nearest 6 % high. Island and arched bridge at x 64–97, y 61–75 |
| Back | 50 to 80 m | 27–66 | Left the wooded slope, x 0–25, highest at the left; at its foot the terraced fields in yellow, green and violet with ten houses. Right the headland, x 61–100, with the town, dark woods and a waterfall at x 83–86. It falls from y 32 at the right edge to y 50 in the middle of the picture |
| Horizon | 100 to 150 m | 27–46 | Snow mountains, pale blue, with painted strata; the gap in the middle is filled with light. A bank of clouds behind them |
| Sky | | 0–30 | Deep blue above, light towards the sun, thin smeared clouds at the upper right; two white towers at x 53–61 that run out of the picture |

Grey world, left of the line: the same plan, every layer replaced by its twin.

| Layer | From the lens | What stands there |
|---|---|---|
| Front | 3 to 14 m | Floor of pale slabs, 40 to 90 cm, each at its own height in steps of 10 cm, dark joints. On it the standing slabs in straight rows towards the horizon, front sides dark because the lamp is behind them, edges bright |
| Hero | 14 m | The bare tree with one last white leaf at its right side, in the glass case; the floor under it in shadow |
| Middle and back | 20 to 90 m | The slopes left and right as steps of slabs up to 6 m wide, with thousands of small slabs on them, like full stands around a stage; behind the tree a dark wall of tilted panels |
| Top | | A ceiling of dark panels, its joints a fine bright grid that runs to one point behind the lamp; thin columns of stacked slats |

### Ground
Near the lens there is no surface without something standing on it. In the green world: blades up to 20 m, then the same green as a painted meadow without a visible change, then the crest; behind it the ground is not seen any more, the water begins. In the grey world: joints and height steps every 40 cm.

### Camera
2.4 m above the grass, level, 34° lens, on a tripod. It breathes: 10 cm to the side, 5 cm up and down, once a minute. Everything is sharp. The horizon of the lake lies at 48 % of the height.

### Light and air
The sun in the picture and the light on the things are two lights. The visible sun stands low behind the scene at x 48, y 29 and makes the glow, the glitter and the bright gap. The key comes from the right, a little from behind, 31° high: it lights the right side of the crown and throws the shadow of the tree to the left and towards the lens. Warm white key, strong; fill from a blue sky; yellow light through leaves and blades that stand against the sun. Haze begins at 12 m and gets thicker slowly: the island is clear, the town has lost a third of its contrast, the mountains two thirds. Glow around the sun over a fifth of the width.
Colours: sky #2b5e9b, sky beside the sun #ebe7e5, lake #367887, lawn in the sun #6d742d to #87832c, lawn in the shadow #10240c, crown #bbba5c in the light and #24290b in the shade, woods #42525a, houses #ddd8d0, mountains #8a99ad.
Grey world: one white lamp where the sun would be, no warm tone at all. Slabs #a1acb4, their front sides #202a35, ceiling #152232 to #45586a, tree #5a6a7a.

### Seconds
| s | What happens |
|---|---|
| 0 | Both worlds stand there complete. Nothing is built up |
| 0–7 | The line wanders from x 46 to 61, slowly, like breathing. It is the only thing that asks for attention |
| 1.3–2.3 | Left caption rises, letter by letter |
| 2.0–2.8 | Right caption rises |
| always | Gusts run over the lawn as lighter bands, boats glide, water glitters, people walk, crown and kites sway, waterfalls run. In the grey world only the last leaf moves, and a wave of light over the slabs |

### Things
- tree: stays, sways in the wind on the right, stands still on the left
- dividing line: enters with the first frame, moves
- lawn, path, people, lake, boats, island and arched bridge, town, woods, waterfalls, mountains, towers, kites, gliders, birds: stay and move a little
- grey floor, standing slabs, glass case, ceiling: stay

### Words and sound
"Old rota" at x 6, y 10–17, 76 px of 1080, white. "Soil readings" right of the line, 56 px away from it, never closer than 40 px to the right edge. Behind them calm sky and calm ceiling. Sound: wind for the green share, a low hum for the grey share; both follow the line.

### Not like this
Two photographs side by side. The same meadow with a grey filter. A tree on a bare green plane. A row of equal trees as the horizon. Houses as white specks without rows of windows. People larger than 3 % of the picture.

### Hand-over
Everything. Beat 2 is the same picture with the line in another place.

## Beat 2 · 4 s · "Same beds, same rain, half the water."

### Says
The grey world is winning. The line has moved to the right; three quarters of the picture are grey, and the sentence stands on the grey.

### First and last frame
| Thing | x | y | Note |
|---|---|---|---|
| dividing line, first | 61 | 0–100 | wherever beat 1 left it |
| dividing line, last | 71 | 0–100 | |
| tree, bare | 23–56 | 35–78 | now entirely in the grey world |
| glass case | 12–62 | 33–82 | seen whole for the first time |
| town, waterfall, bridge, two boats | 72–100 | 30–80 | the strip that is left of the green world still tells everything |
| caption | 6–50 | 7–19 | two lines |
| source line | 6–30 | 23–25 | |

### Depth
As beat 1. New in the picture: the right stands of the grey world, tilted panels in rows between the case and the line, x 62–71.

### Ground
As beat 1.

### Camera
As beat 1, no move.

### Light and air
As beat 1. The grey world turns a little bluer while the line moves.

### Seconds
| s | What happens |
|---|---|
| 0–.8 | Both captions leave upwards, the left one first |
| 0–3.4 | The line glides from 61 to 71, slow at both ends |
| .9–2.9 | The new caption rises word by word |
| 2.2–3.4 | The source line comes in out of a blur |
| from 3.4 | The picture stands |

### Things
- tree: stays; its green half is covered by the line
- dividing line: moves
- lawn, path, people, lake, boats, island and arched bridge, town, woods, waterfalls, mountains, towers, kites, gliders, birds: stay, partly covered by the line
- grey floor, standing slabs, glass case, ceiling: stay

### Words and sound
The caption stands on the ceiling of the grey world, 72 px, two lines. One soft low shimmer when the line starts.

### Not like this
A new picture for the new sentence. A cut. Anything that builds itself up.

### Hand-over
Everything. The line now takes the whole way back.

## Beat 3 · 5 s · "The tank lasted 9 days longer."

### Says
It can still turn out well. The line runs to the left edge, and the grey world is wiped away by the green one. The bare tree gets its leaves at the very moment the line passes over it.

### First and last frame
| Thing | x | y | Note |
|---|---|---|---|
| dividing line, first | 71 | 0–100 | |
| dividing line, last | 0 | 0–100 | only its grip is still seen at the edge |
| tree in full leaf | 20–58 | 34–81 | right half yellow-green against the light, left half dark |
| shadow of the tree | 0–58 | 72–89 | |
| sun with its glow | 48 | 29 | glow from x 38 to 60 |
| towers | 53–61 | 0–51 | |
| left slope with fields | 0–25 | 27–70 | seen for the first time |
| three-master | 22–27 | 59–68 | seen for the first time |
| caption | 6–78 | 11–18 | one line |

### Depth
As beat 1, now over the whole width. About thirty people and fifteen boats are in the picture.

### Ground
As beat 1.

### Camera
Moves 70 cm forward and 12 cm up during the whole beat. Hardly seen, but the tree grows by 5 %.

### Light and air
As beat 1. The picture gets a tenth brighter while the line moves, and the wind half as strong again.

### Seconds
| s | What happens |
|---|---|
| 0–.9 | The caption leaves |
| 0–4.6 | The line runs from 71 to 0, slow at both ends, fastest at 2.3 s when it passes the tree. This is the one great event of the scene |
| 2.3–4.6 | The new caption rises word by word on the green side |
| from 4.6 | The picture stands; only wind, water and people move |

### Things
- tree: changes from bare to leaf where the line passes
- grey floor, standing slabs, glass case, ceiling: leave by the line, which wipes them out from right to left
- dividing line: leaves by action, it reaches the left edge
- lawn, path, people, lake, boats, island and arched bridge, town, woods, waterfalls, mountains, towers, kites, gliders, birds: stay to the end

### Words and sound
Caption 90 px, white, in the calm blue left of the sun, above the crown. The hum dies with the grey world, the wind gets louder. A bright shimmer at the start.

### Not like this
A crossfade from grey to green. Leaves that grow out of the branches one by one. A camera flight over the lake.

### Hand-over
The whole valley shrinks to one picture card on a wall of the next scene (portal).
