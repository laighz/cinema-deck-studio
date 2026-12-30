# How boat is built

**The trick:** the sea is a mirror over a colour of its own. Each wavelet climbs from the gold low sky to the violet cloud above it; where water tilts toward the lens the mirror gives way and one looks into green. Waves, bed light, foam and waterline come from the same two small tiles, so everything belongs together.

*(m)* measured in frames or computed from the values, *(c)* read in the code, *(s)* suspected. Lengths in metres.

## Drawing order *(c)*

| Step | What | Size | Hands on |
|---|---|---|---|
| 1, once | four noises: soft, web of cell edges, fine, coarse | 1024² | everything |
| 2 | long wave tile, 46 m; fine wave tile, 5.7 m | 256², 512² | height, slope, folding |
| 3 | net of light: 190 × 190 points pushed by the slope of the fine tile, brightness = area before / after | 512² | bed, bodies, shafts |
| 4 | sky, full circle, half of the rows near the horizon | 1024 × 384, smaller copies | sea, fog, bodies |
| 5 | bodies | full, edges 4× | colour, distance |
| 6 | shafts, 18 steps | half | step 7 |
| 7 | sea, sky, bed, waterline in one pass | full | picture |
| 8 | drops, bubbles, motes; glow, grade, words | full | screen |

## Surfaces

### Sea from above (up to 46 % of beat 3)

| Layer | Length | Height | Follows |
|---|---|---|---|
| swell, beat 3 only | 122, 83, 190 m | shares 1 : .34 : .6, up to 16 m trough to crest | half the speed of nature (periods 19, 14, 25 s): heavy |
| long tile, 28 waves | 46 to 2.8 m | rms .3 / .5 / .65 m in beats 1 / 2 / 3 | all equally steep; points pulled sideways: sharp crests, wide hollows |
| fine tile, 34 waves | 2.85 m to 16 cm | rms 4 cm, as steep as the long tile | read twice, 5.7 m and turned 37° at 15 m, so no repeat; normal only |
| gusts | 133 m patches | fine waves × .45 to 1.35 | smooth beside rough |

**Lens on a crest** *(m)*: water falls away 10° in front, an edge at 15 to 20 m hides the valley, its bottom lies 80 m off and 10 m down, the next crest at 130 m touches the horizon. Its slope fills 28 % of the picture height. The script says "trough", crest at 60 m, 5 %: the values say otherwise, the script is wrong.

**Colour, in order** *(c)*
1. Mirror: 2 % looking down, all at a grazing look. Roughness grows with distance (.08 at 3 m, .32 at 100 m) and takes up to a third of the mirror away, so far water does not become sky.
2. Mirrored: the sky, blurred by roughness, and the boat.
3. Under it: near and calm, the bed, bent and dimmed, with its net of light; in rough water a dark green (.005, .013, .014).
4. Light through crests: green (.012, .048, .044) to yellow-green (.15, .20, .085), × looking toward the sun (cubed), × steepness, × height, × what the mirror leaves.
5. Sun lobe tight on smooth, wide on rough water: sparks, not a street.

Hues at the end *(m)*: 55 % gold, 19 % green, 7 % blue-violet, 5 % rose. Our first rebuild: 94 % gold, no green.

**Haze:** none before 18 m, then squared: 8 % at 100 m, 26 % at 200, 59 % at 400; colour of the sky just above the horizon *in that direction*. Each crest behind is lighter and warmer.

**Foam:** white where the long tile folds over; a seam of 20 to 40 cm round the hull; a wake widening 16 cm per metre, gone after 3.5 m. Drawn as a web of cell edges in two sizes drifting against each other; the amount moves the threshold, so foam thins into threads, never into grey. Warm in the sun, cool (.30, .35, .38) in shade.

### Water from below (up to 65 % of beat 2)
- Absorbed per metre: red .30, green .085, blue .10. After 3 m .74 / .89 / .88 is left, after 13 m .27 / .61 / .58. Light coming down loses again.
- Fog: nearly black below (.0005, .003, .005), turquoise above (.002, .02, .025), brighter toward the sun.
- Shafts read the *same net*, blurred, only its brightest parts, gated by 36 m patches into groups; 3 to 5 %.
- Surface from below: a round window of sky, outside of it a mirror of bed and fog.
- Last, dark tones fall to a quarter and saturation rises to 1.1.

### Sea bed (35 % of beat 2)
Swells of 29 m (± 25 cm) and 11 m (± 11 cm), sinking 9 m far out so no edge shows; ripples of 69 cm bent by 17 m noise; sand (.30, .27, .19) to (.46, .42, .31), patches 2.5 m, grain 8 mm. The net read at 5.7 m and, turned, at 9.9 m, softer with depth. Within 1.1 m of the anchor it darkens to .4: the anchor lies *on* it.

### Waterline
On a plane 1.2 m in front of the lens: real wave height there plus .75 cm of noise. Dark, thin bright line in sky colour, dark, 5 cm together; the view bends beside it.

### Folded paper (10 to 15 %)
- 14 facets in 81 triangles each; sail bulging 10 cm, hull 6 cm inward.
- White (.885, .88, .862), 8 % fibre. Crease = darker band (3 % of the facet) plus a light line one pixel wide.
- **Light through it:** count the sheets between point and sun; each passes 70 %, the paper 34 % dry, 50 % wet, turning warm (1.06, .85, .62).
- Weak cool helper light from the front left; green from the water; a wet band of 12 cm, × .6, uneven on top.

### Sky (half of the picture)
Gradient, two glows round the sun, clouds in perspective from four sizes of warped noise, lit where density falls toward the sun, brightest rim where half dense. In beat 3 the far edge lifts and tears.

## Bodies and copies *(c)*

| Body | Count | How they differ |
|---|---|---|
| chain | 11 links, 36 cm apart, 4 cm thick | neighbours turned 90° plus a few degrees; rust in two sizes, algae |
| anchor | 1 | darkens to 35 % toward the bed |
| rocks | 10 from 2 shapes: ball cut by 9 planes, .2 to 2 m | turned, sunk 12 %, algae on top |
| weed | 240 blades, 10 tufts, .5 to 2 m | dark root, light tip |
| fish | 46, 17 to 31 cm (script: 12) | dark back, pale belly |
| spray | 900 landing, 3,600 breaking out | 23 jets with own height; drops 3 to 18 mm stretched along the flight; 7 % mist at 3 % |

## Light and air
Sun 3.5° high, 8° left, (1.7, 1.2, .74) to (3.2, 1.6, .6); under water it stands steep, or there were no shafts. Shade is the blue-grey sky. AgX, exposure 1.15 to 1.2, glow .28 to .36 above 1.25, contrast 1.28 to 1.36, saturation 1.22 to 1.28, vignette .34.

## Lens and time
- Beat 2 is one value: water level up 1.5 m in 5 s, eased.
- Beat 3: cut at 1.15 s; swell grows 1.25 to 4.4 s, sky opens 1.4 to 5.8 s, bed goes 1.35 to 3.15 s.
- The lens rises only as much as keeps the boat visible over the crests, and late.
- The chain is a simulated rope, heavy in air (9.8), light in water (3.9); every 2.7 s a tremor.

## Sound
Brown and pink noise with a slow swell. Beat 2: half-tone clash, iron drone, groans every 1.5 to 3 s, pitch rising with the pull; under water the sea loses 65 %. At the cut the dissonance stops within .25 s, then a boom and ten voices of an open chord over 3 s.

## What it costs, and how it stays cheap
Only swell and long tile are marched (92 steps, 7 halvings). One net serves bed, bodies, shafts. The sky is drawn once and read blurred everywhere.

## Take away and look
Same moment, 960 × 540.

| Switched off | What happened | Carries? |
|---|---|---|
| swell | horizon ruled straight, slope behind the boat gone, green halves (50 to 25 % of the sea at 3.6 s) | yes |
| net of light | bed turns to green milk (local contrast −37 %); in beat 1 the near sea loses its pattern too | yes, twice |
| light through the paper | boat blue-grey and board-like, double layers gone | yes |

## Techniques to take over
**1. The sea has a valley.** *When:* "a carpet with ripples". *How:* (1) three long waves, lengths 1 : .7 : 1.6, trough to crest about 1/8 of the main length, half the speed of nature. (2) Lens 1 to 2 m above a crest, hero on the same crest. (3) The near edge hides the bottom, the next crest one length off reaches the horizon; its slope takes a quarter of the picture. (4) Shift the lens only until the hero is free. *Without:* a ruffled plane with a ruled horizon. *Kit:* `kit.ocean` does half: `swell` goes to 16 m, but only `trough()`, no crest, and natural speed.

**2. Three hues on one wave.** *When:* "sea and sky are the same brown". *How:* (1) order the sky: warm band low, cool cloud above. (2) Mirror it in every wavelet. (3) Let the mirror lose up to a third with distance and roughness. (4) Below it a dark colour from the other side of the colour circle; slopes tilted to the lens show it. (5) Check: no hue above 60 % of the sea, three above 5 %. *Kit:* `kit.ocean` does half: the two-coloured sky must come from the scene.

**3. Light through the crest.** *When:* "painted metal". *How:* bright green, yellower where thin, × looking toward the sun (cubed) × steepness × height × what the mirror leaves. *Kit:* `kit.ocean` does it.

**4. One net for everything under water.** *When:* "the light on the ground is a texture, the shafts are cones". *How:* (1) push a fine grid by the slope of the waves that are drawn above. (2) Brightness = how much each cell shrank. (3) Read it twice, turned and 1.7 times larger. (4) Lay it along the sun over bed *and* bodies. (5) Blur it, keep the brightest, march it as shafts in groups. *Without:* green milk. *Kit:* `kit.ocean` does half: net on everything, but net, shafts and waves know nothing of each other.

**5. Water swallows red first.** *When:* "green fog". *How:* three rates per metre, red three times the others, on the way down and to the lens; fog dark below, turquoise above; pull the darks down last. *Kit:* `kit.ocean` does it, without the last pull.

**6. Count the sheets.** *When:* "a white plate". *How:* bend each facet a little; count layers toward the sun, 70 % each; warmer the more light has passed; crease = dark band plus light line. *Kit:* `kit.material` `thin` does half: no count, no crease.

**7. Spray in strands.** *When:* "confetti". *How:* 20 to 25 jets with own height; every drop belongs to one; few large; stretched along the flight, slowed by air; some mist. *Kit:* `kit.splash` does half: no jets.

**8. A waterline that is a wave.** *When:* "cut with a ruler". *How:* the real wave height on a plane 1 to 1.5 m in front of the lens, millimetres of noise, dark, bright, dark within 5 cm, bent view beside it. *Kit:* `split` does half: a drawn curve.
