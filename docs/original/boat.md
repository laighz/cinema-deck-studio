# boat

Script of a scene that exists, written from its film, its code and its measurement. For study and for the rebuild test, never for a deck. The words on screen are stand-ins of about the same length.

**Claim:** What once held us steady pulls us under as soon as the water rises. The way out is not a longer chain but letting go.
**Style:** Close to a photograph, except for the hero: a paper boat as large as a dinghy on a real sea. Low sun in haze, few colours, strong darks, a little grain.
**Place:** Open sea at dusk, no land. Under the surface a bed of light sand with rocks, weed and an anchor. The boat hangs on the anchor by a chain. All of it is there from the first second, the lens only sees the upper part.
**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens. The sea bed lies at y = 0, the surface at y = 4.15 in beat 1, at 5.65 at the end of beat 2, at 9.75 in the last seconds of beat 3 (the swell carries the boat into another part of the sea, the bed is far below by then).

## Plan
| Thing | x, y, z | Size | Note |
|---|---|---|---|
| boat | 2.15, 4.0, 0.3 | 3.5 × 2.05 × 1.1 | bow to the left, turned 5° out of the picture plane; its foot is the keel, 15 cm under water |
| chain | 0.2, 1.8, 0.05 | 1.1 × 3.1 × 0.35 | in beat 1: from the bow at x 0.6 down to the ring of the anchor at x -0.2, with half a metre to spare |
| anchor | -0.23, -0.35, 0.6 | 1.9 × 2.3 × 0.6 | leaning 18° away from the lens, the arms in the sand, the ring at (-0.2, 1.85, -0.1) |
| rock group left | -3.9, 0, -1.7 | 2.0 × 1.1 × 1.6 | two rocks, 1.4 m and 1.0 m wide |
| rock group right | 4.3, 0, -1.6 | 3.2 × 1.4 × 1.8 | two rocks, 2.2 m and 1.3 m wide |
| far rocks | -6.2 to 7.1, 0, -5.3 to -4.6 | 3 | three, 2.3 to 4.2 m wide, half in the haze |
| weed | -5.2 to 8.5, 0, -4 to 1.5 | 1.2 | 240 blades in ten tufts beside the rocks, blades 50 cm to 2 m |
| fish | -1.7 to 0.7, 2.3 to 4.3, 0.2 to 1.6 | 0.12 | 46, a loose shoal left of the chain |

## Things
| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |
|---|---|---|---|---|---|
| boat | solid, folded from paper | own mesh of flat facets with `kit.material` paper, `thin` .8 so that the sun shines through | 1. Side view: 3.5 m from tip to tip, 2.45 m along the water, the tips 1.0 m above the water, the rim in the middle .67 m, the sail a triangle 1.6 m wide where it leaves the hull, its tip 1.9 m above the water. From above: 1.1 m wide in the middle, pointed at both ends. Straight creases, no curves, faint rows of print shining through | The hero and the only white thing. Paper says: light, made by us, not made for this. The low sun behind it shines through the paper | stays, sails on |
| chain | solid | library chain or one library link, repeated; rusty iron, a bar across every link | 11 links of 36 cm, set 32 cm apart, 3.6 m in all, from the bow (0.6, 4.8, 0.2; 35 cm below its tip) to the ring of the anchor (-0.2, 1.85, -0.1). In beat 1 that way is 3.1 m, so the chain hangs in a shallow bow. When the sea has risen by half a metre it is straight, and from then on it does not get longer. Two links are above the water in beat 1 | The hidden cause. The two links at the bow are the plant: small, dark, in plain sight from the first second. Without them beat 2 invents a chain | of the eleven, four stay at the bow to the end, two of them above the water; the fifth is cut out in beat 3, the lower six sink |
| anchor | solid | library anchor, old iron | 1; 2.25 m high | The weight at the other end of the chain. Without it the chain leads nowhere | leaves by camera in beat 3 |
| sea | solid | `kit.ocean`, amp .3, wind 1.1, grain .25, `reflect`, `through` (the lens looks into the water in front), `glitter` 2.4 with `sparks` #ffe2d6, clear 14, body #2f8e94 | one sheet, 5 km wide | Ground and danger. Its glitter is the way from the sun to the boat; its colour below the surface is the second world of the scene | stays |
| sea bed | solid | `kit.surface` sand, pale, with a moving net of light | 40 × 40 m, soft hollows of 20 cm | Shows how deep it is. Bright, or the water becomes a green fog | leaves by camera in beat 3 |
| rock group left | solid | library rock | 2 | Scale on the bed, they frame the anchor | leaves by camera in beat 3 |
| rock group right | solid | library rock | 2 | The same on the other side, with a gap for the anchor | leaves by camera in beat 3 |
| far rocks | solid | library rock | 3 | Give the haze something to swallow, so that the water has depth | leave by camera in beat 3 |
| weed | solid | thin blades that sway | 240 blades | Life and scale under water, it shows the swell | leaves by camera in beat 3 |
| fish | solid | library fish, tiny | 46 of 12 cm | The smallest thing makes the anchor heavy | leave by camera in beat 3 |
| clouds | air | `kit.sky` with a ceiling | upper 40 % of the picture, long streaks | Calm dark ground for the words, and the reason why the sun is so low: it shines through the gap under them. In beat 3 they open | stay, open |
| sun | light | the sun of the sky | disc 4.7 % of the width | The goal. It stands left of the boat, the bow points at it | stays |
| spray | light | `kit.splash` | three times: landing, breaking out, second landing | Shows force where paper meets water | leaves by action, it falls back |
| bubbles | light | small bright points under water | 160 | Show that the bow is pulled under by force | leave by action when the boat is free |
| selection frame | light | thin frame in the accent colour with eight grips | 1, around one link, 45 cm | Says which link goes, before it goes | leaves by action with the link |

## Life

**Here:** Nobody is aboard: the paper boat, the chain and the anchor are what somebody left, and the chain still holds against the rising sea.

| Layer | Who or what | What it does, how fast | Beats |
|---|---|---|---|
| front | sea | the slow swell of 10 cm moves under small steep waves | 1 |
| middle | boat | goes up and down by 8 cm with 3° roll, once every four seconds | 1 |
| front | sea bed | a moving net of light runs over the pale sand | 2 |
| front | weed | the blades sway with the swell, 50 cm to 2 m long | 2 |
| middle | chain | trembles every 2.7 s and groans | 2 |
| back | sea | shafts of light sway slowly from the surface | 2 |
| front | sea | the back of a wave, its small waves throwing sparks | 3 |
| middle | boat | bobs twice, then sails to the left | 3 |
| back | clouds | open from the sun outwards, from second 1.5 to 5.5 | 3 |

Empty, beat 1, back: the back is a hard dark horizon and a ceiling of streaked clouds, calm ground for the words.

## Counts as a fault
- Beat 1, boat: the hull lies on the sea like a sticker, without a dark line along it and without a wake.
- Beat 2, chain: between the chain and the ring of the anchor a gap is to be seen, or the chain runs past the ring.
- Beat 2, sea: the surface is a straight line across the picture, and above and below it lies the same colour.
- All beats, clouds: the same cloud stands twice in one picture, or a cloud has a hard edge all round.
- Beat 3, boat: it is not brighter than the sea behind it, so the eye has to look for it.

## Beat 1 · 4 s · "Rota: every bed at 7 a.m."

### Says
A calm evening, a small boat, all is well. Only the two rusty links at the bow say that it is not free.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| boat | 53–88 | 40–78 | #d6cfc6 #968470 | tip of the sail at x 70, waterline at y 74 |
| chain | 53–56 | 61–74 | #8e8374 #171714 | two links above the water, dark against the bright sea; the rest is hidden |
| sun | 38–43 | 42–50 | #fce9ca | centre x 41, y 46 |
| horizon | 0–100 | 57 | #beb29c | dead level |
| glitter | 34–48 | 58–100 | #e7c79f #2a3136 | 9 % wide at the horizon, 16 % at the lower edge, broken into short level dashes |
| clouds | 0–100 | 0–40 | #4a5560 #232c36 | long streaks, brighter at their lower edge |
| gap under the clouds | 0–100 | 40–57 | #fce9ca #8f8672 | brightest beside the sun |
| water in front | 0–100 | 80–100 | #1f5a50 #101c1e | one looks into it: the chain goes on under the water as a dark wavy line, the backs of rocks are dark patches in the green, pieces of the mirrored sky lie between them |
| water | 0–100 | 57–80 | #998d76 #092226 | dark blue-green to the horizon, every small wave with a pale upper edge, no foam |
| reflection of the boat | 54–85 | 75–92 | #b39c80 | broken into flat islands |
| caption | 6–66 | 20–27 | #d5d7d7 | on the dark cloud |
First frame: the boat is 30 cm higher, falling. The eye goes from the boat to the sun and back over the glitter to the chain.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 3 to 8 m | 80–100 | Dark green water with small steep waves, each 1 to 3 % of the picture wide, with one bright edge |
| Hero | 10 m | 40–92 | Boat, chain, their reflection. The water around the hull is calmer than elsewhere |
| Middle | 15 to 80 m | 58–70 | Rows of small waves that get closer and closer |
| Horizon | 1000 m and more | 57 | A hard dark line under the brightest part of the sky, a thin haze on it |
| Sky | far | 0–57 | A ceiling of dark, long streaked clouds that ends above the horizon; under it a bright gap with fine streaks in it, cream beside the sun, dull brown at the edges |

### Ground
Water up to the lens, never smooth: a slow swell of 10 cm, waves of a hand's height on it, steep enough to break the path of the sun into pieces. No foam except at the landing. The far edge is the horizon.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.61, 5.17, 10.2 | 0.16, 5.56, 0.2 | 32° |
| 4 | 0.71, 5.2, 10.2 | 0.16, 5.56, 0.2 | 32° |
Tripod 1 m above the water, level with the hull; drifts 10 cm. Everything is sharp. The boat stands right of the middle, the empty left half belongs to the sun and the words.

### Light and air
One light: the sun 8° left of the middle and 3.5° high, behind the scene. It comes through the paper, lights the edges of the waves and draws the glitter. Fill: dull blue from the clouds. The side of the boat towards the lens is in shade and still the brightest large surface, because paper lets light through. Haze only at the horizon, a glow close around the sun, corners darker. Lightest #fce9ca beside the sun, darkest #101c1e in the water.

### Seconds
| s | What happens |
|---|---|
| 0–.6 | Event: the boat drops onto the water, 30 cm. A ring of spray jumps up along the hull |
| .6–2.5 | It bobs three times, each time less, and rolls 7° to both sides |
| 2.6–4.4 | The caption rises word by word |
| from 2.6 | The picture stands. Only the swell moves: boat up and down by 8 cm, 3° roll, once every four seconds |

### Things
- boat: enters by the cut from above, lands
- chain: enters by the cut; two links to be seen, the rest under water
- anchor, sea bed, rock group left, rock group right, far rocks, weed, fish: stay, hidden by the surface
- sea, sun, clouds: stay
- spray: enters by action at the landing, leaves by action within 1 s

### Words and sound
Caption x 6, y 20–27, 80 px, one line up to 60 % wide, white, on the clouds. Sound: one soft splash at .1 s, then small waves and far wind.

### Not like this
A boat floating on a flat blue plane. Water like a mirror with the sun as a white stripe. A brown boat: paper in front of the sun is lit from inside. The boat in the middle of the picture. A chain that nobody can see yet. Storm.

### Hand-over
Boat, chain, sun and clouds. The lens stays with the same boat.

## Beat 2 · 6 s · "June: 9 dry days in a row."

### Says
The water rises and the chain does not get longer. What is under the surface explains the picture above it: the bow goes down because the anchor holds.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| boat | 59–83 | 11–42 | #cac2b6 #3a625e | tipped 40° forward: bow at the left under water, stern up at the right; it reads as one boat with its nose down, the sail points to the upper left. The third of the hull below the waterline is seen through the water, pale green #9fd8c8, with the net of light on it |
| chain | 58–62 | 35–77 | #449489 #095d53 | straight, taut, eight links to be seen |
| anchor | 50–62 | 74–100 | #1d7f6f #03564e | cut by the lower edge |
| horizon | 0–100 | 27 | #8f8672 | |
| clouds | 0–100 | 0–22 | #aea28e #293138 | as in beat 1, the bright gap below them is only 5 % high |
| water | 0–100 | 27–35 | #ac9d86 #042429 | the strip of sea above the line on the lens, dark, with the glitter at x 41–47 |
| waterline on the lens | 0–100 | 34–36 | #cfd8cf #1d3a3c | one slow curve, a dark band 2 % high with a bright edge |
| sun | 41–45 | 20–26 | #fce9ca | |
| water under the surface | 0–100 | 36–60 | #42a195 #2f8f80 | brightest right under the waterline |
| sea bed | 0–100 | 60–100 | #5fc4ae #25766a | light sand under green water, a fine net of light on it |
| rock group left | 31–42 | 74–88 | #46b49e #17756b | |
| rock group right | 69–87 | 74–92 | #228875 #014d44 | |
| far rocks | 23–91 | 61–78 | #70bbae #07675d | pale, only shapes |
| fish | 46–63 | 49–76 | #72b5ad #13665e | small dark strokes |
| caption | 6–60 | 60–67 | #d2e4e3 | in the water |
First frame = last frame of beat 1. The eye follows the taut chain from the bow down to the anchor.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Glass | 0 m | 34–36 | The waterline itself: it wobbles and has a dark and a bright edge |
| Front, under water | 2 to 6 m | 75–100 | Light sand with a net of moving light, blades of weed at the lower right |
| Hero | 7.5 to 8.5 m | 11–100 | From top to bottom: boat, bubbles at the bow, chain, anchor. One vertical line that says it all |
| Middle, under water | 10 to 11 m | 74–92 | The two groups of rocks left and right of the anchor, with weed |
| Back, under water | 13 to 25 m | 40–62 | Far rocks; bed and water melt into one another; shafts of light come down from the surface at a slant |
| Above | far | 0–34 | Sea to the horizon, sun, clouds as in beat 1 |

### Ground
The sand bed fills the lower third. Flat, with soft hollows, pale. The net of light moves over it and over rocks, chain and anchor. It ends in green haze after 25 m, not at an edge.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | 0.71, 5.2, 10.2 | 0.16, 5.56, 0.2 | 32° |
| 1 | 0.57, 5.1, 9.94 | 0, 5.25, 0 | 34.5° |
| 2 | -0.2, 4.8, 8.87 | -0.65, 3.9, -1.1 | 45° |
| 3 | -0.84, 5, 7.99 | -1.16, 3.04, -1.8 | 54° |
| 4 | -0.9, 5.46, 7.9 | -1.21, 3.39, -1.9 | 55° |
| 6 | -0.93, 5.72, 7.9 | -1.2, 3.63, -1.9 | 55° |
Sinks and backs away to the left while the lens opens, slow at both ends; from 3.5 s it only rises with the water, its middle 7 cm above the surface. Within 1.5 m of the lens the swell is flattened to 2 cm, so that the line across the glass stays at y 35. From 2.0 s the surface climbs up from the lower edge of the picture, at 3.0 s it stands at a third from the top. Everything is sharp down to the rocks.

### Light and air
Above as in beat 1, one tone darker. Below: light comes from the surface above, turquoise, brightest right under it; the farther, the greener and paler: a third of the contrast is gone at 8 m, two thirds at 13 m, after 25 m only colour. Shafts of light sway slowly. Lightest under water #5fc4ae, darkest #014d44.

### Seconds
| s | What happens |
|---|---|
| 0–1.1 | The old caption leaves upwards |
| .1–3.5 | The lens sinks through the surface |
| .6–5.6 | The sea rises by 1.5 m. Boat, horizon and waterline rise with it |
| 2.6–4.2 | The caption rises word by word, in the water |
| 3–4.5 | Event: the chain is taut, a straight line from the bow to the ring. From here on the bow is held and goes under, the stern goes on rising, the boat tips forward |
| 3–6 | Bubbles rise from the bow. The chain trembles every 2.7 s and groans |
| from 5.6 | The picture stands, only water, weed and light move |

### Things
- boat: moves, tips forward, the bow goes under by action of the chain
- chain: moves, goes from slack to taut
- anchor, sea bed, rock group left, rock group right, far rocks, weed, fish: stay, now seen because the lens is under water
- sea: moves, rises 1.5 m
- sun, clouds: stay
- bubbles: enter by action at the bow

### Words and sound
Caption x 6, y 60–68, 70 px, one line, 54 % wide, white, on the calm green; it ends just left of the chain. Sound: the waves get dull when the lens goes under at 2.2 s; a low tone that rises with the pull; a groan of iron at 3.0 s and every 2.7 s.

### Not like this
A diagram of a boat with an arrow. A cut to an underwater picture. A water surface as a straight line. A dark green room with big black rocks. A chain that hangs slack while the bow goes down.

### Hand-over
The taut chain. The next beat cuts it.

## Beat 3 · 6 s · "New rule: water when the soil reads dry."

### Says
One link less and the boat is free: it shoots up, the sky opens, the same sea that pulled it down now carries it.

### First and last frame
| Thing | x | y | Colour | Note |
|---|---|---|---|---|
| boat | 59–83 | 53–84 | #edccb5 #a0866f | sails away from us to the left, turned 45° out of the picture plane, so that its 3.5 m look like 2.4 m; 8° roll |
| chain | 59–64 | 72–82 | #d5b79f #7d583c | what shows of the four links at the bow: two, dangling |
| sun | 49–53 | 41–48 | #fffcc6 | centre x 51, y 45 |
| halo | 40–62 | 28–60 | #f8e4ba #d3a97f | yellow to orange |
| sky beside the sun | 0–100 | 26–52 | #efd7ac #846653 | orange at the left, brown-rose at the right, never one even yellow |
| clouds | 0–100 | 0–32 | #826c69 #433f46 | torn lower edge: y 38 at the left, 24 in the middle, 34 at x 72, 20 at the right; lit from below in rose |
| horizon | 0–100 | 51–54 | #a2846a | wave crests, not a line |
| glitter | 36–66 | 55–100 | #caa576 #4a4c45 | thousands of small sparks |
| water | 0–100 | 55–100 | #a98c74 #373936 | warm lights on dark blue-green |
| caption | 6–92 | 19–26 | #e0d7d1 | on the clouds |
First frame = last frame of beat 2. The eye goes along the glitter to the sun and finds the boat beside it.

### Depth
| Layer | From the lens | y in the picture | What stands there |
|---|---|---|---|
| Front | 2 to 6 m | 82–100 | The back of a wave, green where the light comes through, covered with small waves that throw sparks |
| Hero | 7 m | 53–84 | The boat on the slope of a wave |
| Middle | 10 to 60 m | 52–80 | The slope of one long wave that rises behind the boat like a hill. Its crest is the horizon, 1 to 2° above the level of the eye, slightly curved. Hundreds of small bright edges on it |
| Sky | far | 0–52 | Open bright sky around the sun; above it the clouds, torn and lit from below |

### Ground
A long swell under short steep chop (`length` 120, `amp` 1.2, `wind` 2.2, `mist` .0042). It lifts boat and lens (`sea.heightAt`) and carries them on its crest: at 6 s the water falls away in front of the lens, its edge at 15 to 20 m hides the valley (bottom 80 m off, 10 m down), and the next crest, 130 m away, stands behind the boat as a hill whose slope takes 28 % of the picture height (`swell` about 16 by calculation, the kit has only `sea.trough` and no crest yet). The whole slope of this hill is covered with short bright dashes, because every small wave on it mirrors a piece of the golden sky. Where a wave is thin against the sun it shines green. A strip of foam behind the boat.

### Camera
| s | Lens at | Looks at | Angle |
|---|---|---|---|
| 0 | -0.93, 5.72, 7.9 | -1.2, 3.63, -1.9 | 55° |
| 1 | -0.58, 5.72, 5.85 | -1.26, 3.63, -3.9 | 52° |
| 1.5 | -0.41, 5.96, 6.45 | -1.13, 5.34, -3.5 | 51.5° |
| 2.5 | 0.75, 7.84, 7.49 | -0.63, 8.72, -2.4 | 46.7° |
| 3.5 | -0.35, 11.02, 5.92 | -1.51, 11.37, -1 | 44.5° |
| 6 | -8.34, 11.4, -1.75 | -9.48, 11.54, -8.7 | 44° |
Three moves without a stop. First a quarter closer to the fifth link, under water. Then up through the surface behind the boat, looking after its jump. From 3 s on 1.65 m above the swell, going along with the boat at the same distance of 7 m, so that the sea runs past.

### Light and air
The sun gets twice as strong and warm orange from 1.5 to 5.5 s. Light from the front through the paper: the boat glows at its edges, its near side is warm. The clouds are lit from below. Lightest #fffcc6 at the sun, darkest #373936 in the water.

### Seconds
| s | What happens |
|---|---|
| .1–.5 | The frame closes around the fifth link and holds |
| 1.15 | Event: the link is gone. Snap. The lower chain falls, the boat shoots out of the water, 2.2 m high, turning back from 40° to level, and lands at 2.9 s |
| 1.4 | Spray all around the hull, 2.5 m high; again at 2.9 s, half as high |
| 1.5–5 | The swell grows from nothing to its full height, the horizon turns into a hill |
| 1.5–5.5 | The clouds open from the sun outwards, the light gets warm |
| 3–4.9 | The caption rises, one word after the other |
| 3–5.8 | The boat bobs twice, then sails to the left; the lens follows |
| from 5.8 | The picture stands, only sea and boat move |

### Things
- boat: moves; jumps, lands, sails on
- chain: changes; the fifth link from the bow is cut out by the frame, everything below it sinks, four links stay at the bow, two of them above the water
- anchor, sea bed, rock group left, rock group right, far rocks, weed, fish: leave by camera, which rises out of the water
- sea: changes, gets higher waves
- sun: stays
- clouds: change, they open
- spray: enters by action at 1.4 s, leaves by action, it has fallen back at 4 s
- bubbles: leave by action, the pull is gone
- selection frame: enters by action at .1 s, leaves by action with the link at 1.15 s

### Words and sound
Caption x 6, y 19–26, 71 px, one line up to 86 % wide, white on the dark clouds. Sounds: a click for the frame at .1 s, a snap for the link at 1.15 s, a splash with a deep thud at 1.5 s, a second splash at 2.9 s; the low tone is gone; wind comes up from 3 s.

### Not like this
The chain fades out. The boat glides up slowly. A new, second sunset picture after a cut. A sky that changes its colour everywhere at the same time. A yellow fog instead of a sky.

### Hand-over
The boat gets smaller and becomes the first of forty small boats in the next scene (portal).
