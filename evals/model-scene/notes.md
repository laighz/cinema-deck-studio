# Notes on `stopped`

## Pass 1: light and colour, grey shapes only

**What stands there.** All bodies are neutral grey and differ only in lightness (leaves .05, ground .085, piers .24, steel .21, people .2, houses .5). Every hue in the picture comes from key light, sky, air and the mirror in the water. Beat 2, second 8, is built; beat 1 shows the same still picture for now, its events come later. `options.comp` picks the composition (`a`, `b`, `c`), without it the scene opens as `b`.

**Compositions.** Sun in the gap, lens 16 m above the water, 38°.
- `a`, M from the front: recognised fastest, but symmetrical and flat. The bridge is one strip from edge to edge, the wood stands beside it and not behind it, and the two arches compete.
- `b`, 63 : 37: **my choice.** One arch leads, the second one runs into the town, the wooded hill stands behind the near arch, and both arches still read as one M. The sun has air on both sides and is clear of the caption.
- `c`, 72 : 28: strongest depth and the best view of the steel, but the second arch shrinks to an appendix, the left pier is cut by the frame, and the near arch comes to within about 3 % of the picture height of the source line.

**Drawn in the last frame of `b`** (`xray.mjs`): 18 parts, 13,346 copies, 2.54 million triangles, plus two caption meshes. One shadow map of 4096 and one mirror picture. Speed is not measured, there is no graphics card here.

**Numbers of `pass1/b.png` against the table** (1920 x 1080, `work/zones.py`)

| Area | target dark / middle / light | b dark / middle / light |
|---|---|---|
| sky at the top | #426ea4 #6480aa #788fb5 | #5071b3 #7188b9 #8497c0 |
| sky at half height | #85a3c2 #9eb3cb #bfc6d5 | #91a6c0 #b0c4dc #c5d2e2 |
| glow round the sun | #e6e1df #f5f0eb #fefcf9 | #d3d6de #ecebee #f5f5f4 |
| water away from the sun | #305b6b #51818c #b0b3b2 | #565f7b #768aaa #99aac2 |
| water under the sun | #4e5751 #77929b #c6c6c4 | #97949d #eae0d4 #fdfaef |
| bank in the light | #556216 #827e2b #a59b40 | #0e1018 #827468 #988878 |
| bank in shade | #071404 #11210c #233119 | #121723 #1c2232 #414653 |
| wooded slope left | #364551 #4c585a #7c8267 | #242d3d #625e60 #bfb7af |
| wood and town right | #3e4d5a #48575f #5c6969 | #575862 #808695 #b3b0b4 |
| hills behind | #6d7c8e #8c99ad #dad8d6 | #777e8e #999fab #dbdbdf |

| Whole frame | target | a | b | c |
|---|---|---|---|---|
| mean | 131 | 128 | 127 | 128 |
| darker than 25 | 5 % | 7.3 % | 4.8 % | 3.3 % |
| lighter than 234 | 5 % | 4.2 % | 3.6 % | 2.9 % |
| saturation | .34 | .28 | .26 | .27 |
| fine detail | 23.6 | 12.3 | 11.8 | 11.8 |

The zones were placed by hand, one box per area. "Bank in the light" catches a planted bed in its dark value, "wooded slope left" catches pier and roofs in its light value.

**What did not work**
- Sun as a large white patch: disc and halo both ran into full white. The glow now stays below the disc (`sunC` x .21), and the sparks on the water got their own strength back.
- Warm brown shade: with a strong bounce every shade turned beige. Less bounce, more and bluer sky light, `cool` 2.6.
- Widening the warm band of the sky (`rise` .19) gave a warmer glow but washed out the blue at the top and the caption. Set back to .155.
- Water as blocky plates, then as a white sheet under the sun. Now strokes of about 13 x 3 pixels and fewer sparks.
- Figures as tapered posts, pyramid roofs, a boathouse whose roof was turned against its walls: rebuilt with legs and arms, pitched roofs, one common turn.
- Far trees floated above the ridge, because the ground mesh is coarser than its formula. They now stand on the drawn mesh.

**What the kit could not do**
- One shadow map only. It covers 175 m round the near bank; bridge, town and hills cast no shadow. That is why the far bank stays soft and the steel looks flat.
- `kit.sky` ties the strength of the halo to the sun colour, which also drives other things. Disc and glow cannot be set apart.
- `kit.mirror` gives one sharp picture; the smear towards the lens is three lookups in the water shader.
- The caption scrim pulls the sun down as well: pure white ends at about 245.

**Weak spots, worst first**
1. Near bank: a smooth clay surface with soft bands of shade. The target has a texture of thousands of blades and one clear edge between shade and light.
2. Water: violet blue instead of teal, too bright under the sun, too few fine white strokes.
3. Glow: neutral white, the target is cream. Sky is slightly too violet at the top.
4. Fine detail is half of the target (11.8 against 23.6). Expected without leaves and grass, but the middle is at 13 against 50 to 60.
5. Crowns look like piles of stones, most of all the cropped tree at the upper right. The figures are stick men in one pose.
6. White houses and thin bright slivers at the left pier pull the eye to the left edge.
7. Triangles: 2.54 million are used by 13,000 copies. Woods and far woods take about 1.3 million of it and need cheaper bodies before pass 3 adds 100,000 copies.

**Sources from the web:** none.

## Pass 2: water, near bank, far banks, sky

No people any more, in neither beat. 18 renderings at 1920 x 1080; `pass2/rounds.png` shows rounds 1, 3, 5, 8, 12 and 18 next to the target.

**The four faults of construction**
- Jetties: a search along the ground finds the shoreline, both begin on the grass there. The way comes down to the first one and runs on along the shore to the second.
- Cropped tree: the foot stands in the near bank at the right edge, the trunk leans, the crown is about two thirds of the old one.
- Boathouse: whole house on posts, gate, white frame, pitched roof, gangway to the near bank at the lower left, one moored boat.
- Sailing boats: a group of five, a single one, a pair with another heading, four small ones behind the bridge. The lane before the bridge (about 300 to 430 m) is free. Only moored boats are open and small.

**Drawn in the last frame** (`xray.mjs`): 23 parts, 171,600 copies, 1.27 million triangles. 160,000 of the copies are blades of grass, so things other than grass number about 11,600. xray leaves the grass ring at the lens (38,000 blades) out of its list when it lies below the picture; it is counted here. The shadow and the mirror draw parts of the scene again. Speed is not measured, there is no graphics card here. `test.mjs` passes. `motion.mjs` was not run.

**Numbers of `pass2/beat2.png` against the table** (`work/zones.py`)

| Area | target dark / middle / light | pass 2 dark / middle / light |
|---|---|---|
| sky at the top | #426ea4 #6480aa #788fb5 | #3a629f #5f7cab #8090af |
| sky at half height | #85a3c2 #9eb3cb #bfc6d5 | #7a94b6 #9dadc9 #c7c8d3 |
| glow round the sun | #e6e1df #f5f0eb #fefcf9 | #dcd7d5 #f0ebe7 #f6f6f5 |
| water away from the sun | #305b6b #51818c #b0b3b2 | #2f4f5d #527382 #b6b6a6 |
| water under the sun | #4e5751 #77929b #c6c6c4 | #576465 #7f9090 #f7f4ec |
| bank in the light | #556216 #827e2b #a59b40 | #5a5522 #9f8652 #b9a371 |
| bank in shade | #071404 #11210c #233119 | #151d0e #242e14 #5a5332 |
| wooded slope left | #364551 #4c585a #7c8267 | #333f41 #839279 #ded19e |
| wood and town right | #3e4d5a #48575f #5c6969 | #5e6268 #7f8081 #d4c9b7 |
| hills behind | #6d7c8e #8c99ad #dad8d6 | #6e7d89 #8b949d #d8d4d4 |

Whole frame, both measured with `work/measure.py` (target in brackets): mean 124 (135), darker than 25 2.8 % (2.3), lighter than 234 3.2 % (5.6), saturation .36 (.35), fine detail 26.2 (24.1; pass 1 had 11.8). The target numbers in the table of pass 1 come from the brief and differ a little. Fine detail by height, target / ours: sky 5.7 / 12.5, middle 33 / 22.8, foreground 36.8 / 45.2. The box "bank in the light" catches the path; lawn alone measured #64671c to #7c7831 in round 16. "Wooded slope left" catches the fields.

**What did not work**
- Leaves and crown cores were wound the wrong way round and showed their backs: black clods in rounds 1 and 2.
- The mirror alone never showed the bridge: pale steel on pale water, then grey noise where the lattice is finer than a pixel. The shape of pier, deck and arches is now computed in the water shader and lies dark in the glitter; the mirror is wiped there.
- One white area under the sun until round 3: the mirrored glow is now taken down to .34 to .48, white comes from the strokes only.
- Bright blades on dark ground looked sparse. The ground is now as light as the blades and carries flecks of the size of blades. It is also lifted where the meadow falls away from the light.
- Shade from real tree crowns was dappled everywhere. Three plain bodies outside the frame throw one large shade.
- White dotted lines along deck and arches: the underside of the far edge counted as sunny. Thin bars now lose the warm edge with distance.
- A white veil over the blue: the glow had too long a tail (exponent 1.25, now 1.5).

**Repetition.** `pass2/repetition.png`: the same water from three places 100 m apart (lens moved forward over the river, because the ground is built for one lens only). No shape comes twice. The test did show a comb pattern in the mirrored deck; wiped in round 18, faint remains are visible in the shifted pictures, not in the real frame. It was not repeated for meadow and fields.

**What the kit could not do**
- `kit.grass` has no limit per ring. An own function after it in `S.lods` lowers the number of blades, the ring at the lens would cost 420,000 triangles.
- Its flowers vanish beyond 27 m at this lens. Own small bodies stand in for them.
- `kit.models` tints by the brightness of the old colour, white parts burn out; the tints have to be about half as light as wanted.

**Places for the traces of life (pass 4), not built.** Lens metres, right / ahead.
- Bicycles leaning on the fence at (24, 62); the fence is the 1 m scale. Laid table with benches pushed in, under the tree at (24, 40), in the shade. Washing between two posts at (40, 78). Nets on the first jetty at its shore end. Beds at (12, 36), left of the way.
- Paddle steamer or ferry with a wake in the free lane, at about (-20, 330), heading left, never in front of the pier. Barge beyond the bridge at (70, 560).
- Smoke from three or four chimneys of the town, and one on the west bank. Light in windows in the shaded walls of the town only. Cars on the bridge (`sedan`, `pickup`). Birds right of the sun, x 62 to 75 %, below the streaks, clear of the caption. The moored boats rock.

**Weak spots, worst first**
1. Near bank: single stiff blades on a smooth ground. The target is a dense lawn that lies in the wind; the shade is twice as light as the target and its edge is soft on the path.
2. Leaning tree: a bare pole with an umbrella on top, limbs without twigs, leaves still like cut paper at 1:1.
3. Boathouse: plain walls make it the emptiest large thing in the picture.
4. Wood and town at the right are too pale and grey, houses without windows. The west bank is more yellow and brighter than the target.
5. Water: less lilac and less teal in the strokes than the target, sparks away from the sun a little too even.
6. The middle has less fine detail than the target (22.8 against 33). That is the work of pass 3.
7. Steps on edges: the headless picture has no smoothing of edges.

**Budget for pass 3.** 1.5 million triangles are free. The aim of 170,000 copies is already used up by grass; either the aim counts things without grass, or it has to be raised.

**Models:** "Boat" by pamruta and "Sailboat" by Sergei, both CC BY 4.0, from Objaverse/Sketchfab, credited in the notes of the deck by the build. **Shaders from the web:** none.

## Pass 3: density, things close to the lens, first version of the evening

Rounds 20 to 34, pictures of most of them in `work/rounds/`. Hand-over: `pass3/beat2.png` (2:8), `pass3/beat1.png` (1:9), `pass3/zoom-tree|corner|bank|fields|town.png` (1:1 pixels, target left, ours right).

**Limits.** Counted in the running scene (`work/count.mjs`, every mesh that is drawn, seen or not).

| moment | named parts | meshes | copies | triangles |
|---|---|---|---|---|
| limit | 45 | | 280,000 | 2,600,000 |
| beat 1, 9 s | 22 | 40 | 16,207 | 1,004,754 |
| beat 2, 2.4 s | 34 | 43 | 99,198 | 2,584,040 |
| beat 2, 8 s | 33 | 42 | 98,572 | 2,582,788 |

The triangles are the limit, not the copies: the lawn alone takes 960,000 (80,000 tufts of 4 blades). Before the last cut it was 3.7 million. Everything on the near bank is switched off until 2.2 s into beat 2. Speed is not measured, there is no graphics card here.

**Colours, middle tone, target / ours.** Sky top #6480aa / #5e7ba7; half height #9eb3cb / #9eadc8; glow #f5f0eb / #f0ebe7; water #51818c / #597786; under the sun #77929b / #808e8e; bank in light #827e2b / #92923f; bank in shade #11210c / #1d2618; wood left #4c585a / #617367; town #48575f / #8d8780; hills #8c99ad / #8f969e. Whole frame: mean 127, below 25 1.8 %, above 234 3.1 %, saturation .36, fine detail 26.9 (sky 19.7, middle 25.1, front 38.6). The middle still has less detail than the target (33).

**What was built**
1. Tree: wood of a scanned tree without its leaves, leaves by `kit.crown`. Trunk cut by the right edge.
2. Boathouse: library cabin with boards, windows, door, tiled roof, on a deck with rail, ladder and gangway. The white panes of the file are painted over in the shader.
3. Long jetty removed. Three short landing stages with boats and masts at the town quay.
4. Lawn: own tufts, laid by the wind in waves, blades and ground from one colour function.
5. Fields in blocks with their own direction and strip width, hedges, tracks, farms. Woods in three sizes.
6. Town: 640 houses in three sizes, green roofs, three churches, quay wall with steps, gardens, a second village upstream.
7. Bridge: girder, ribs, flange, cross beams, rails, lamp posts; piers with foot, two shafts, collar, head and waterline; landing on both banks.
8. Also new: sand bank, four buoys, 40 stones, reeds with plumes (tall ones cut by the lower left corner), ropes, three bank trees.
9. Beat 1: same world, own lens at the left end, 39 cars in 3 lanes with brake lights, gate, empty lit road, lamps on road and arches, lit windows. Evening, night and morning are three sets of colours mixed by weights, so every moment opens directly.

**What failed on the way**
- Leaves turned beige: the rim light of the kit is too strong for them. `rimK=0` in the patched shader.
- Trees on the spur as balls on sticks (rounds 22 to 27), then ghosts with too few leaves (28).
- Gold reeds (28), orange reeds (29): the warm key colours every brown, so plumes are now grey-brown.
- The mirror image of the bridge as pale chalk lines on the evening water: it now fades in with the day.
- A church tower lost in front of dark trees: brighter walls, turned to the sun.
- `AdditiveBlending` with alpha 0 draws nothing; the lamps need `premultipliedAlpha`.
- The land ended in a cliff for the evening lens; it now covers 172 degrees.

**Not done or only half done**
- Driftwood is not built. Ropes and the landing stages of the town are there but hardly seen at this distance.
- The mirrored M: its crown lies behind hut, jetty and shore from this lens. Only the strip of the road and the piers can be read in the water.
- `motion.mjs` was not run. Single moments of beat 2 were looked at (0, .8, 1.6, 2.2, 2.4, 3.2, 3.6, 4, 4.5, 5 s).
- `closeup.mjs` was run for tree (good) and cabin ("only from afar", no normal map; it stands 73 m away), not for rocks and buoy.

**Weak spots, worst first**
1. The middle right: the bank trees are round and dark, and the largest stands in front of the town and close to the landing. The town behind the hangers is far lighter than the target tone.
2. Wood on the left: hard two-tone dabs, a few orange crowns look like camouflage. Lighter and greener than the target.
3. Hut and deck are clean and bare. Traces of use come in pass 4.
4. The abutment on the right is a dark smooth block.
5. Beat 1: the lower left quarter is an almost black slope with field stripes on it, the cars are dark bodies between red lights, the windows of the town are small white dots.
6. Beat 2 between 1.2 and 2.6 s is very dark; at 3.6 s a pale patch stands in the water at the lower left; the strokes of the water change direction at 2.2 s, in the dark.
7. Few stones at the waterline, all near the hut.

**What the kit could not do:** no lawn for one fixed lens (its grass spends most blades outside the picture); `kit.model` places by the middle of the box, so a leaning trunk has to be placed by trial; tints of white parts burn out.

**New models:** "Tree Small 02" by Rico Cilliers, "Rock Moss Set 02" by Kless Gyzen, "Lateral Sea Marker" by James Ray Cock and Kuutti Siitonen (Poly Haven, CC0); "Low Poly Wood Cabin" by emijar (CC BY 4.0, Sketchfab via Objaverse). Sedan and pickup come from the library. Credits in `models/credits.json`. **Shaders from the web:** none.

## Pass 4 · life without people

Work log (one line per finished point; numbers and the table of layers follow at the end)

- State at the start: `scenes/stopped.js` is the accepted pass 3, backup in `work/p3/`. Candidates of the library are in `work/cand4/models`.
- Tools: `work/lens.py` (pixel to place and back for both lenses), `work/aim/` (all vehicles from above: bow of steamer, sailboat, rowboat, lorry, van, bicycle at +z, coach, yacht, sedan at +x, trawler and pickup at -x).
- part1 has the new parts: `lawn` with flat blades, `solid` with a waterline, `houses` with windows by day, `river` with wakes, shade and calm patches, `dome` with stars and moon, `smoke`, `flock`, `cloths`, `sparks` that can be moved. Edits are scripts in `work/ed/` that run on the backup of pass 3.
- Lawn: 5-vertex blades only nearer than 31 m, one triangle per blade beyond, seats 76,000; no difference seen at 1:1.
- Traffic: 48 vehicles (sedan, pickup, van, coach, two lorries), the same in the evening queue and in the morning; rail lowered to a barrier so that cars show above it.
- Steamer, trawler, 6 sailing boats and 4 small yachts in three sizes with wakes, garden with gate as goal of the way, bicycles, washing, nets, crates, lantern, chimney at the hut, flags and awnings at the quay: built.
- Night of beat 2: deep blue, moon, turning stars, glitter of the moon, lamps on the arches; film sheet looked at (work/film2/stopped.png). Open: tree of the farm hides the head of the queue, stars too even, wedge in the water of beat 1.
- Night: lamps of the bridge are mirrored as broken strokes in the water, boats change over in the dark (1.9-2.8 s) instead of fading in by day, stars finer, moonlight silver instead of violet; wedge in the evening water gone (edge of the map of the river bed), tree before the queue gone.
- Traffic by day: cars drawn 1.36 times life size and standing on kerb height, or the kerb hides them from below; about 35 in the picture, both lorries and the bus readable.
- Budget: 45 parts, 2.17 million triangles, lawn 410,000 (real blades nearer than 28 m, 71,500 tufts); trees that the end frame does not show are not drawn there from 5.65 s on.
- Sound: 13 effects fed (cars, horn, wind, swell with the sun, wave, gull); motion.mjs: every large movement has its sound, no flash, no black hole; --flicker: nothing crackles.
- Film of both beats in half seconds looked at (38 frames).
- Right end of the bridge: 30 crowns before wall and mound of the east ramp; slope at the lower left of the evening lit by the road lamps; a tree of six corners near the evening lens replaced by a real crown.
- Flower boxes under both windows of the hut, window panes of the hut lit through an own uniform, gear of the trawler that broke into pixels taken off.
- Wake of the steamer: 190 m long, calm darker water between its arms. Sails: wakes 7 hull lengths long, at least about one pixel thick.

**Numbers of pass 4** (`work/count.mjs`, main picture only; the shadow map draws its casters once more and is not in these numbers)

| Moment | Named parts | Draw calls | Copies | Triangles |
|---|---|---|---|---|
| Beat 1, 9 s | 30 | 66 | 16,734 | 1,367,297 |
| Beat 2, 2.4 s | 20 | 21 | 16,283 | 1,153,690 |
| Beat 2, 8 s | 45 | 102 | 90,952 | 2,308,059 |

Limits of the order: 45 parts, 2.4 million, lawn 450,000 (now 410,024). "Named parts" counts a library object with several materials as one; the draw calls say what it really costs. Frame rate is not measured, there is no GPU here: open `deck.html?bench` on the M4.

**Who lives on which layer** (nobody is shown)

| Layer | What lives there | What moves | How often |
|---|---|---|---|
| Near bank | garden with beds and an open gate, three bicycles at its fence, worn way, flowers | grass, reeds, leaves of the leaning tree | always, slow gusts; leaves at half the wind of pass 3 |
| Hut and jetty | smoke, lit windows, washing, nets, flower boxes, crates, lantern, covered boat, oars, ropes | smoke, washing, four boats that rock | smoke 6 to 7 s per puff; boats about every 7 s |
| Sand bank, low over the water | eight gulls standing, thirteen in a loose flock, three near the jetty | the birds in the air | one slow circle in about two minutes, wing beats with pauses |
| River | steamer, trawler, six sailing boats, four yachts, buoys | ships glide in from 2.9 to 7.7 s, then 8 to 26 m further in the first minute; wakes, glitter | always, slow; twelve gulls stay behind the steamer |
| Bridge | 48 vehicles: 36 sedans, 5 pickups, 4 vans, a bus, 2 lorries; the same ones wait at the gate in the evening | six lanes, both directions, 12.5 to 16.5 m/s, uneven gaps, glints on the glass | from 5.5 s on, full from 7.7 s |
| Town | 8 smoking chimneys, lit and flashing windows, five flags at the quay, awnings, washing lines | smoke, cloth | smoke 13 to 19 s per puff |
| Sky | clouds, eighteen birds far behind the bridge | both | clouds hardly to be seen moving, birds one circle in five minutes |

**Sound:** beat 1 at .35 and 2 s a car, 4.6 s a far horn, 7.1 s a low swell. Beat 2 at .15 s cars, .55 s air, 1.5 s a chirp, 2.7 s a swell that ends with the sun, 3.8 s a wave, 4.6 s gulls, 5.4 s leaves, 6.0 and 6.7 s cars. `gust` could not be used: `topic.json` binds it to a file that is not in this folder.

**Checks run on the delivered deck:** `test.mjs` passes. `motion.mjs`: largest movement .50, every large movement has its sound, no flash, no hole; .19 is left at the end of beat 2 (glitter, leaves, grass, traffic; the reference deck leaves .035). `--flicker`: 1.2 % at the lower left (grass), "nothing crackles".

**Weak spots, worst first**
1. Traffic: cars are 20 to 30 px long and 5 to 8 px high at the end frame although they are drawn 1.36 times life size. Bus and lorries read at once, cars only as coloured dashes. The lens stands too low (16 m) for more.
2. Wake of the steamer: it lies in the glitter and at a flat angle, so it reads as a bright patch with a calm edge, not as a V. In the evening the V can be seen.
3. Awnings and washing in the town are two or three pixels; only the flags can be made out.
4. The nets at the hut look like patterned cloth at 1:1.
5. The mirrored M: only the strokes of the lamps at night draw the bridge into the water; by day it is no more than a hint.
6. Some crowns on the left bank are still lumps next to real ones.
7. The gate and its two lamps at the closed end are small in the evening picture.

**New models of pass 4** (library, credits in `models/credits.json`): "bus" by The_Ping Pro, "Nextgen lorry" by Garrett.Windus, "VW Bus 1971" by Batuhan13, "Steamboat Ramona 1923-1956" by Grand Valley State University Anthropology, "Fishing Boat" by gozdemrl, "Sailboat 1" by masterjack20, "Bicycle ^^" by pot4tochip, "Seagull" by Kage (all CC BY 4.0), "Wooden Crate 02" by James Ray Cock and Jurita Burger (CC0). `sedan.glb` was slimmed to 3,137 triangles. **Shaders from the web:** none.

## Pass 5 · taking away

Work log (one line per finished point)

- State at the start: accepted pass 4, backup in `work/p4/`. Edits are in `work/ed/b1.py`.
- Hut a fifth smaller, roof brown and uneven, nets, three crates and two pieces of washing gone; the gangway ends on the bank, a worn way goes on from there.
- Smoke of the hut: one thin plume, gone after 9 m, before the sails.
- Garden: gate, pickets, bean poles, three beds and the third bicycle gone. Left: one row of six posts, two bicycles, one bed.
- Tree: turned so that its trunk stands at the right edge from the ground to the crown; no leaf left of x 72 %, thinner towards the tip. The second small bank tree is gone.
- River: strokes of the sun only where the sun is (and a few round the hut), finer, soft ends, a quarter of the old speed. Water under hut and jetty is dark. Sand bank under water but for a narrow crest.
- Road from below is a body of its own and dark. Town: duller walls, roofs in brick brown, umber and slate with green ones between.
- Fields: strips twice as wide, no violet, weak rows. Left bank: bodies with leaves in the place of lumps.
- Beat 1: lens starts beside the road, rows stop in front of it (.7 to 4.2 s), one arc out over the river from 3.1 to 8.6 s, same last frame as before. Barrier across the lanes, two amber lamps in turn. Slope under the bridge head: grass and hedges; a yard lamp lights the farm.
- Quiet: change at the end of beat 2 from .190 to about .03.
- Found while checking the film sheets and repaired: at 6.5 s the river flooded the near bank for some frames (one water quad of 24 km lost its depth; it now has small cells near the middle). At the new short distance the sedans drove backwards, showed empty seats, and their lamps floated beside them: turned round, glass dark, lamps on the body.
- `gust` is used twice now: under the swing of beat 1 (3.2 s) and under the fall of night in beat 2 (.55 s).
- Shadow map and mirror draw only what can be seen in them. End frame of beat 2 before and after: .4 of 255 mean difference, nearly all in the far strip of the river.

### What was taken away or calmed

| Place | Gone | Calmer |
|---|---|---|
| Hut | nets, three crates, two pieces of washing, red roof | a fifth smaller, grey-brown, planks darker, one thin plume |
| Garden | gate, pickets, bean poles, three beds, one bicycle | one row of six posts, two bicycles, one bed |
| Tree | branch without a trunk, second bank tree | trunk at the right edge, leaves from x 73.5 % on |
| River | strokes away from the sun, trawler | finer strokes, a quarter of the speed; sand bank only a narrow crest |
| Town, road | orange carpet of roofs, pale lower side of the road | roofs in brick, umber, slate and green, dark road |
| Left bank | violet stripes, lumps of trees | broad quiet strips, woods with leaves |
| Night | most of the stars | few, of very different size |
| Traffic | pickups | sedans, vans, one bus, two lorries: 48 vehicles |

### Numbers

| | beat 1, 9 s | beat 2, 2.4 s | beat 2, 8 s | limit |
|---|---|---|---|---|
| parts | 32 | 23 | 45 | |
| copies | 46,041 | 45,645 | 84,468 | |
| triangles of the picture | 1,910,557 | 1,709,884 | 2,292,129 | 2,300,000 |
| draw calls of the picture | 54 | 24 | 77 | 90 |
| shadow pass adds | 23,388 in 4 calls | not measured | 629,700 in 26 calls | |
| mirror of the river adds | 911,638 in 32 calls | not measured | 615,618 in 34 calls | |
| **all passes** | 2.85 million, 90 calls | | 3.54 million, 137 calls (and 4 small ones) | |

Before this pass was trimmed, shadow and mirror added 1,952,704 (67 calls) and 1,919,133 (65 calls) at 2:8. Both run in every frame. Counted by `work/passes.mjs` from the calls the page makes to WebGL. Speed on a real graphics card is **not measured**: open `bench.html` there.

**Checks on the delivered deck:** `test.mjs` passes. `motion.mjs`: beat 1 largest movement .296, .021 left at the end; beat 2 .480 and .032 (goal .08); 15 effects, every large movement has its sound. `--flicker`: .46 % and .42 %, "nothing crackles". Film sheets of both beats in half seconds looked at. `bench.html` starts by itself and runs to its end (in software here, so its numbers mean nothing).

### Weak spots, worst first

1. Squint: the sun leads, but the arch itself is a thin pale line and gets weak against the clouds. The target has one dark mass (its tree) that holds the picture; the bridge has none.
2. The hut and the jetty are still two brown spots in the blurred picture, weaker than before.
3. Beat 1, last 1.5 s: the red and white barrier is partly hidden by the foot of the arch; one of its two amber lamps can be seen there. In the first five seconds it is clear.
4. Beat 1, dark trees at the lower right are nearly black shapes until about 5 s.
5. The mirror of the bridge in the river is only a hint by day.

### Functions at the top of the scene that other scenes could use

- `wild(k)`, `wave2(x, z)`, `hills2(x, z, n)`: numbers that look thrown, soft hills; the same in every run.
- `shore(points)`: a soft line through points, with the distance to it in metres on either side.
- `paint(hex)`, `pick(list, k)`: a hex colour as light; one entry of a list.
- `AIR`: haze between lens and thing, blue away from the sun, warm towards it, thinner with height; one set of uniforms for the place.
- `HEAVEN`, `dome(S, …)`: painted sky with wide glow, heaped clouds, thin streaks; water reads the same function.
- `LAY`: sun and sky light on a colour, both from the stage, so evening and morning follow.
- `solid`, `copies(S, geometry, places, look)`: lit painted solid; many copies of one body with own colour, turn and size.
- `leafage(S, …)`: material for crowns: one round light, dabs of leaves, dark foot, light from behind.
- `built(S, …)`: material for steel and concrete with a warm line on the edge towards the sun.
- `houses(S, …)`: house walls with windows, roof courses, lit windows at night, one yard lamp (`porch`).
- `lawn(S, …)`: tufts placed by picture density, blades bending in waves over the meadow.
- `bars(S, list, …)`: posts, rails, planks, poles from point to point; `level` lays a plank flat.
- `sparks(S, list, on)`: lamps seen from far away, never smaller than a pixel or two, in four groups.
- `smoke(S, sources, …)`: soft puffs that rise, lean with the wind and thin out; can follow a ship.
- `flock(S, n)`: gulls with two-jointed wings that beat and glide.
- `cloths(S, list, …)`: flags, washing, awnings in one wind.
- `part`, `facets`, `join`, `box`, `gable`: put several plain bodies into one geometry.
- `puff`, `lump`, `foliage`: a puff of leaves, a far crown, a tree or bush with real leaves outside.
- `tuft`, `plumes`: reeds without and with plumes.
- `river(S, …)`: water in short level strokes with wakes, shallow ground, shade under decks, lamp strokes at night.

`models/trawler.glb` and `models/pickup.glb` are no longer used and not in the deck.

## Pass 5b · pass 4 and pass 5 joined

**Back from pass 4:** red roof (a quarter less light than in pass 4, with dark streaks and patches), warm planks, washing in four colours, hut 9 % larger than in pass 5; garden with low fence of thick posts, arbour gate with leaves, one violet and one yellow bed, two bicycles; orange to brick roofs (431 of 732 houses, 59 %), light walls, haze only behind the point where the arches meet; fields in strips of three greens, two golds and one muted lavender, hedges between; full leaves with light in them.

**New or repaired:** thick limb from the right edge (y 0 to 14 %), no trunk before arch and town, first leaf at x 71.8 %. Sand bank removed; six gulls swim, one sits on a buoy. Steel before the glow keeps its own colour (`clear` in `built`), shade side of the arch darker by day. Wakes: two clear arms behind steamer and sails, calm water between them.

**Beat 1:** same code path; the shared changes are bound to daylight. Film sheet of pass 5 against pass 5b: mean difference .08 of 255. End frame: .14, nearly all on the roofs of the farm.

| beat 2 at 8 s | pass 5 | pass 5b | limit |
|---|---|---|---|
| triangles of the picture | 2,292,129 | 2,267,033 | 2,350,000 |
| draw calls of the picture | 77 | 77 | 85 |
| shadow pass adds | 629,700 in 26 calls | 379,026 in 19 calls | |
| mirror of the river adds | 615,618 in 34 calls | 489,358 in 31 calls | |
| all passes | 3.54 million, 137 calls | 3.14 million, 127 calls (and 4 small ones) | |

Parts 45, copies 84,855. Beat 1 at 9 s: 1,904,245 triangles, 54 calls. Out of the shadow pass: lawn, reeds, flowers, gulls. Out of the mirror: lawn, grass, reeds, flying gulls, cloth, poles, buoys.

**Checks:** `test.mjs` passes. `motion.mjs`: beat 2 largest movement .484, .033 left at the end; beat 1 .296 and .021. `--flicker`: .46 % and .63 %, "nothing crackles". Film sheet of beat 2 looked at. `bench.html` starts by itself and runs to its end, in software only: speed on a real graphics card is not measured.

**Weak spots:** 1. In the squint the red roof is the strongest spot of colour in the lower left, more than in pass 5; arch and sun still come first. 2. The wakes of the sails far out are single light lines, the V can be seen only behind the steamer. 3. The red bicycle stands before the violet bed and is hard to see. 4. The left bank's orange farm roof throws a small red patch into the water under the turquoise sail.
