# Look targets (internal)

One paragraph per reference scene on why it looks the way it does, with 2–4 look-target frames in `reference/targets/<scene>-<n>.jpg` (cropped to the deck area of the recording, 828 × 498). Use them only as a look target: never their words, numbers or subjects. Timings are in `reference/timeline.json`, shader notes in `reference-anatomy.md`.

Compare a new scene against them with:

```bash
node skill/cinema-deck/assets/fidelity/review.mjs deck.html out/review --compare 'my-scene=reference/targets/boat-*.jpg'
```

## What every scene has in common

- **Value structure first.** Every 3D frame has a dark anchor (p5 luminance median 0.24 over all targets) next to a bright highlight (p95 median 0.86). The darks are not crushed: daylight frames have almost no pixel under 0.08. The range p98 − p2 is 0.6–0.9 in almost every frame.
- **Haze lives in the distance.** Mist and fog sit behind the hero, between ridges, at the horizon. The hero and the foreground keep their contrast. Where a frame is misty overall (the aim ride through the mountains, the domino city) the hero is a bright white line or slab against it.
- **One light.** A low sun or a single lamp, always placed in frame or just outside it, with bloom only on that source and on the hottest rim. The fill is cool (sky blue, sea green); the key is warm.
- **Camera is low or high, rarely at eye level.** Either just above the ground or water (boat, dominoes, pile) or far above (swarm, selectall, tower above the clouds). Long lenses for scale shots, wide lenses for interiors.
- **Captions sit top left on the calm part of the frame** (sky, dark wall, poster fill). Heroes sit right of centre or low.

## office (bookend)
A browser-white default template, Arial, a thin blue progress bar: deliberately the cheapest possible slide, so everything after it reads as expensive. The look is the contrast with what follows, not the slide itself. The edits happen with desktop UI grammar (selection box with handles, typing cursor) and the montage is pure typography in flat poster colours at about 0.4 s per cut, ending on a printed chart card that becomes a physical object. Targets: `office-1` (template), `office-2` (agenda), `office-3` (montage frame, flat orange with an extruded word and a hard shadow), `office-4` (chart card).

## tower
Pale dusk sea and sky in one gradient, lilac to peach, with the paper wall as the only near-white object. The paper has a slight sheen and ruled lines; the red trace is the only saturated colour. Value range is low in beat 1 (0.43, the only flat reference frame) and widens as the camera climbs: blue sky, then a sea of clouds with real shadowed undersides, then a black space above the Earth's limb (range 0.93). The camera move is a vertical climb that changes the palette by altitude. Targets: `tower-1` card on the sea, `tower-2` wall against blue sky, `tower-3` above the cloud ceiling, `tower-4` Earth curve.

## boat
A sunset sea under a heavy dark cloud ceiling: the darks come from the clouds and the wave troughs, the highlights from the sun disc and its glitter path. The paper boat is a crisp white folded solid with soft shading on each facet. Beat 2 splits the frame at the waterline: above it the dark sea, below it bright turquoise water with caustics on a sandy floor and a black chain, the most saturated frame of the talk (saturation 0.56). The sea has sharp crests and foam, never a smooth sine. Targets: `boat-1` boat and anchor at the surface, `boat-2` underwater split, `boat-3` and `boat-4` released boat on the glitter path.

## loop
The only flat-graphic scene: Swiss/Bauhaus poster colours (signal red, ultramarine, chrome yellow, mint, pink, paper), hard edges, paper tooth texture, ink outlines. It looks expensive because of rigorous composition (big circles, one fan, two gears, grid of cards) and because every poster contains the next one: the camera zooms continuously into the inset, faster each time. No lighting at all; the grade only adds grain. Targets: `loop-1` yellow poster, `loop-2` fan, `loop-3` gears, `loop-4` nested zoom.

## swarm
Night monochrome: black ground, warm white light sources, no colour. Beat 1 is one lit screen and its reflection on wet ground; the darkness takes 80 % of the frame. Then the camera pulls back and up over thousands of lit blocks (a city of windows) whose light reflects in black water and fades into fog with height. Value range 0.9: true blacks next to clipped whites, no mid-grey veil. The burst in beat 3 is a star of thin light streaks. Targets: `swarm-1` one screen, `swarm-2` city of lights, `swarm-3` burst, `swarm-4` eroded black landscape from above with the counter.

## dominoes
Warm sunlit interior turning into a hazy white city. Shallow depth of field at desk scale (the first domino sharp, the background a warm blur), real shadow maps, a red accent (a chair, a box) as the only saturated colour. As the dominoes grow, the haze rises with distance and the palette shifts from warm wood to cool white mountains; the dominoes stay the brightest objects with shadowed sides. Targets: `dominoes-1` desk scale, `dominoes-2` room scale, `dominoes-3` town scale, `dominoes-4` city scale with the tallest domino.

## calendar
A printed paper wall calendar lit flat and bright against a saturated red wall: paper white with soft folds, black type, red Sundays. When the cells warp into a spiral the paper bends with shading in every cell, so it reads as a material, not a texture. Small labels sit on paper strips like tape. Targets: `calendar-1` even grid, `calendar-2` spiral warp, `calendar-3` labelled cells, `calendar-4` fisheye push into one cell.

## lamp
Black night with one warm light: 70–90 % of the frame under luminance 0.08, the lantern's pool lights grass and rocks with a steep falloff. Fine detail (grass blades, rock texture) only inside the pool. Then a field of tiny gold points from above. The sunrise beat inverts everything: blue-violet distant mist, warm red rock arches lit from behind, a sun disc with bloom, birds. The distance is blue, the light is warm: haze is coloured by distance, never beige. Targets: `lamp-1` one lantern, `lamp-2` field of lights, `lamp-3` and `lamp-4` sunrise over the arches.

## selectall
Space: black with one lit sphere. The Earth's night side shows warm city lights and a thin blue atmosphere rim; the Sun is a granulated orange ball with corona and god rays. The selection box in UI blue is the only cold accent. Value range 0.8 with 65–75 % black. Targets: `selectall-1` Earth at night, `selectall-2` tiles on the Earth, `selectall-3` the Sun with the box, `selectall-4` god rays through the swarm of sheets.

## aim
A wooden hall in warm afternoon light: arched windows and a glowing paper wall as the light source, plank floor with reflections, plaster with soft bounce. The target sheet is a bright paper square with thin rings. Then the camera rides the arrow through mist over mountains (the mistiest reference frame, still with a white line as hero), into space past the Moon. Two thin glowing lines carry the idea in space. Targets: `aim-1` hall and bow, `aim-2` target, `aim-3` ride over the mountains, `aim-4` space with the diverging lines.

## futures
Split frame, same terrain twice: a grey grid of blocks under a cold sky on the left, a green bay with water, a white bridge and mountains under a bright sky on the right. Both halves are sharp and fully detailed (instanced grass, trees, reflections). The palette difference carries the claim. Targets: `futures-1` split, `futures-2` divider moved, `futures-3` the green world with one tree.

## pile
Pale sky with soft clouds, a white ribbon of earlier slides on a curve, paper sheets drifting. High key (mean 0.75–0.8) but the tiles are small dark-on-light pictures, so the frame still has a range of 0.6. Targets: `pile-1` today, `pile-2` looking up the wall.

## questions (bookend)
The template white again, Arial, a selection box; the only motion is typing and a small tilt of the whole slide at the end. The callback works because it is the same cheap template as the opening. Targets: `questions-1` template, `questions-2` tilted slide.

## Metrics of the targets

From `node skill/cinema-deck/assets/fidelity/metrics.mjs reference/targets/*.jpg`. Range is p98 − p2 luminance; haze is the share of low-saturation mid tones.

| Frame | mean | p5 | p95 | range | haze | sat |
|---|---:|---:|---:|---:|---:|---:|
| tower-1 | .77 | .51 | .92 | .43 | .37 | .12 |
| tower-3 | .67 | .42 | .91 | .52 | .32 | .25 |
| tower-4 | .44 | .00 | .92 | .93 | .26 | .38 |
| boat-1 | .41 | .15 | .84 | .80 | .26 | .22 |
| boat-2 | .45 | .20 | .69 | .60 | .12 | .56 |
| boat-3 | .48 | .22 | .91 | .78 | .09 | .27 |
| swarm-1 | .25 | .03 | .89 | .89 | .16 | .13 |
| swarm-2 | .41 | .04 | .88 | .90 | .41 | .12 |
| dominoes-1 | .66 | .36 | .94 | .63 | .25 | .28 |
| dominoes-4 | .67 | .40 | .86 | .61 | .73 | .12 |
| calendar-2 | .77 | .33 | .99 | .80 | .39 | .09 |
| lamp-1 | .09 | .00 | .40 | .66 | .01 | .79 |
| lamp-3 | .48 | .10 | .86 | .89 | .08 | .38 |
| selectall-3 | .28 | .01 | .74 | .82 | .06 | .36 |
| aim-1 | .47 | .16 | .85 | .77 | .18 | .27 |
| aim-3 | .54 | .30 | .75 | .53 | .77 | .12 |
| futures-1 | .41 | .15 | .79 | .71 | .31 | .25 |
| futures-3 | .55 | .13 | .91 | .85 | .31 | .29 |
| pile-2 | .75 | .39 | .91 | .64 | .11 | .24 |

The look rules in `metrics.mjs` (`flat`, `veil`, `no-darks`, `no-highlight`, `blown`, `exposure`) pass on 45 of the 47 targets; the two misses are `tower-1` (a deliberately pale opening) and `calendar-4` (mid-zoom).
