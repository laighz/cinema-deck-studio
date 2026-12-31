# far: gaps 4 (clouds and their shade) and 5 (mountains and rock)

Starting state: fid0 = skill/cinema-deck/assets/fidelity at f12dd28. Only fid/outdoor.mjs changes (parts 10, 11, 12 from part10.js, part11.js, part12.js, put in by edit1.py). Scenes get their switches from editmodel.py (model), by hand (cove, chain).
Pictures: pic/. Tools: jobs.sh (builds, one browser, many pictures), ratio.py (what changed between two pictures), sheet.py, crop.py.

## Clouds
- First try: heaps as in dome(), but melted: too many crumbs over the tops. Small puffs may only sit on larger ones; a second pass removes what stands alone.
- Shade as a map of the cloud plan from above: under a flat perspective it is one thin band, nobody sees it. Now: the direction says how much cloud stands there, metres say where the patches lie.
- Full shade over a whole hillside reads as a darker hill, not as shade: a patch needs a sunlit piece beside it. Seeds were compared as ratio pictures (seeds.png).
- Flat plate under the end of a mass (lab c1): thin parts of the mass are cut, the underside gets bumps.
## Mountains
- First picture (r1): right shapes, but white rock like snow and all rows bare. Rows now have rock 0 to 1.
## Rock
- First picture (k1): reads as rock at once, but white like a quarry, stripes on the side faces, cracks like dried mud.
- pow(0., x) is not 0 in the software renderer: a thin slab of cloud stood round every mass (p1-data.png). The field is asked for less than 2 m now, and pow only runs above 0.
- Light and height in the strip have to be stored times the cover, else half covered dots get a brown rim.
- Mountains (r2, m3): the three rows read at once. The end of a row in the picture is a cliff into nothing: rows run out over 6 degrees at from and to.
- Cliff: the bricks looked laid by a mason while every block had its own tone and thin beds had short blocks. Tone now runs over the blocks in large patches, thin beds have long slabs, most blocks are nearly flush.
- Black dots at the edge of the wall: values run past the edge of a triangle (no centroid), exp of a negative way. Clamped.
- Chain beat 3: between caption and hills there are 2 degrees of sky, no room for a mass. Clouds there stay small.
- slices(): cutting the land into three meshes saved nothing: the ball round a wide sector always touches the picture, and it cost two calls more. Now one mesh, triangles sorted by direction, the drawn run chosen before every pass.
- Byte proof: model, cove and chain with nothing switched on are the same files as before (bytes.log, bytes2.log).
- Cloud shade in the model at 45 %: seen as a darker upper field and wooded hill on the left; on the town and the water only a trace. In chain beat 3 hardly visible.
