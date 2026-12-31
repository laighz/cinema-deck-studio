# charts: notes while building

## Start: what stood here
Frames of the old version at 1:6, 2:9, 3:7 lie in `work/old/`. What they show: beat 1 a dark blue room with an extruded yellow torch and blurred round lamp dots; beat 2 a rigid grid of 4 x 16 glowing cards under a large near-black floor; beat 3 still night, one page, torch and pen. Every item of the "cheap" list: one body in a grid, large black areas, round spots, few things, no life.

## Plan that replaces it
- A curved counter instead of a straight desk. The 64 charts lie in four arcs around the chair (13 + 15 + 17 + 19 = 64, one of them the page on the clipboard), so no line of them runs parallel to the frame.
- A big window behind the counter, the river town of the talk outside, a corridor with lamps that runs away on the right.
- Beats 1 and 2 night, beat 3 dawn to morning while the lens comes down.
- Lens, arcs and word boxes were fitted in a small projection script before anything was built (work/tools/lay.mjs and a picture version).

## Techniques chosen before pass 1
1. "Rake the lamp, keep flat at one" (built/calendar.md 3): the morning sun lies low on wood and paper.
2. "One question about the sun" (built/aim.md 1): window, leaves and the edge of dawn are one function, asked by every surface.
3. "Dawn in the right order" (built/lamp.md 7) with "The grade follows the event" (built/finish.md 1).

## Pass 1 and 2: light, colour, large areas (work/p1, scene kept as work/v1.js)
First build with real bodies instead of grey ones, because the kit already holds land, woods, houses, bars and sky. 3:7 took 40 s at 960 x 540, 1:6 and 2:9 together 95 s while four other browsers ran.
What the first frames showed, largest gap first:
- 1:6 too dark; the flashlight hardly lights its row (the page normal was bent towards the sun, away from the lamp); paper looks crumpled, because the grain of the kit is cut for light from above and the light here comes at 9 to 12 degrees.
- 2:9 charts too white and all equal, an orange outline round each like neon; black floor and black chair in front; the screen of the library monitor shows a dancing figure (no people allowed).
- 3:7 already carries; no river visible (the shore lies too near, 42 m below the lens it disappears behind the counter), leaves of the near tree too light and too even, brand name on the flashlight.

## Pass 3 and 4: density and life (work/p2 to p5, m1)
**Speed first.** `work/tools/try.mjs` opens the deck once and takes many moments; between them it can run small changes on the live stage. Opening costs 30 to 40 s, every further picture 2 to 3 s at 960 x 540 (6 to 10 s at 1920 x 1080). film.mjs opens the deck anew for every call. This was the largest gain of the day.
- White-out of beat 3, found by putting every mesh alone into the photograph of the surroundings (46 pictures in 30 s): the glossy screen of the monitor mirrored the sun into it. Now `noProbe`, rough .42.
- `paint.uniforms` of kit.model takes the bare number, not `{ value }`; with the object the uniform is broken and nothing says so. To change it later, hang your own uniform into `material.uniforms` afterwards.
- `kP` of a library model has its foot at y = 0 and the size you gave, not the raw numbers of the file.
- The steam: `smoke()` is a body that is lit; before a bright corridor at night it turned into dark blue smoke. Two terms changed: half its own light plus a lift that adds, and less cover (.42).
- Rain: drops that sit, drops that run with a trail, streaks in the air behind; by day 30 % of the sitting drops are left, dimmer, else they look like snow.
- Corridor: lamps opposite each other drew nested squares, a tunnel of frames. The two sides now take turns (lamps and doors shifted by 14), the ceiling gets a third of the light.
- The town stood in its own shade and was a grey block. It has its own direction of light now (from the left behind us) and warmer fill: white walls, red roofs at 6 pixels.
- Behind the last word of the caption stood the brightest windows. The town is two bodies now, the left one with 16 % of the lamps.
- Leaf shadows at night made the floor blotchy; at night 28 % of them, in the morning all.

## Pass 5: taking away (work/end, work/q1 to q4)
- **Words in beat 2 on calm ground.** The caption ran over the plant and the edge of the counter, its first line over the skirting. Changed: lens 27 instead of 23 above the counter and looking a little further back (0, 27, 28 → 0, 0, -6), found by trying 12 000 cameras in the projection script for a strip of free floor between glass and counter; plant moved to the far left arm (x 5–11, y 48–57); seam and shine of the floor fade behind the words; the glass front is 7 m wide, before that its left end stood open at x 6 %; number 198 px instead of 210, so that the last "4" ends left of the post.
- Measured with `work/tools/calm.py` (12 px blocks, letters left out, brightness 0 to 1, against the middle of the field): the two caption lines −0.04 / +0.02, the source line −0.02 / +0.02, the number −0.02 / +0.03 (posts and leaves outside included). Beat 1: headline −0.04 / +0.10 (the +0.10 are lit windows of the town under "shift"), "Illustration" −0.02 / +0.02; before, a window post stood 0.07 darker behind it.
- The veil that calms the glass took the colour of the dawn and became a pink plate at 3:0.9. It goes in the first 0.85 s of beat 3 now, together with the words.
- Leaf shadows moved too little to be seen (rest of beat 3: .014 in motion.mjs); amplitude doubled.
- Counted twice. In the code: 64 seats (13 + 15 + 17 + 19), 54 with the yellow line, 10 without (2 + 2 + 3 + 3); the scene stops with an error if one of the numbers is off. In the picture of 2:9 before the lens was moved: 54 separate yellow strokes, by colour and connected area.

## Techniques, one line each (complaint | page | what I did | result | what the page did not tell)
- "The paper is just a flat beige area." | built/calendar.md 3, Rake the lamp, keep flat at one | sun 27° above the counter, flashlight at 9 to 12° to the page, both divided by the light on a flat sheet | **better** in beat 3, the paper has fibre and stays white | What holds below its 20 to 30°: under the flashlight at 10° the grain of the kit looks like crumpled paper, switched off (`micro = 0.`), the fibre is drawn instead. It says nothing about two lamps: my page normal was bent for the sun and stood away from the flashlight.
- "The sun patches look like stickers." | built/aim.md 1, One question about the sun | one function for posts, leaves and the edge of dawn, asked by wood, paper, floor, wall and air | **better**, the shadows of one post run over counter, folders and page without a break | Library models cannot ask the question unless one hangs own uniforms into them; how long the shadows get for a low sun (the page softens the edge by 8 mm per metre; here every edge is about 11 cm soft wherever it falls, simpler and enough for the painted look); what to do with the pattern at night (28 % of it, else the floor is blotchy).
- "Somebody turned the brightness up." | built/lamp.md 7, Dawn in the right order | sky, then town and bridge, then the edge of light over the counter, shade last, in 3.6 s | **better**, reads as a sunrise | Seven seconds do not fit into a beat that also has to write a sentence; the order survives at half the time. Indoors the "tops" are missing: the bridge and the wall of the corridor take their place. Library props need the same hour, else they glow in front of a dark room.
- "The night was lovely, then the sun came up and it went milky." | built/finish.md 1, The grade follows the event | two grades, all values blended with the hour | **better**, no lamp lost at night, clip 0 in the morning | Colours that were matched to the screen for the night grade (`S.seen`) are wrong in the other one; print ink and paper need a correction with the hour (−22 % here). A glossy body in the photograph of the surroundings can still bleach the whole picture.
- "The dark side is dead." | built/lamp.md 3, Coloured shade | blue from the glass, warm from the corridor, red-brown from the wood | **equal** to what `kit.living` already gives outdoors, better inside | No values for a room.
- "The paper looks like a sticker." | built/finish.md 6, Two shadows | folders of card with a clip, a contact shadow painted into the wood | **better** | For 64 copies the painted contact shadow costs nothing, the page only speaks of casts.
- No page for: words over a window (posts, lamps, leaves behind type), steam before a bright ground, wet glass, a lamp that is seen AND lights a sheet without a pasted disc, a fixed count spread out so that it does not look like a grid.

## Numbers of the final deck.html (1920 x 1080)
| moment | triangles picture | all passes | draw calls picture | with all passes |
|---|---|---|---|---|
| 1:3 flashlight moves | 276,299 | 392,975 | 68 | 112 |
| 1:6 | 291,211 | 291,224 | 69 | 82 |
| 2:9 | 281,312 | 281,325 | 74 | 87 |
| 3:7 | 291,537 | 291,549 | 68 | 80 |

metrics.mjs: no misses in any of the three (contrast .93 / .82 / .86, clip 0 / 0 / 0, haze .05 / .15 / .14).
