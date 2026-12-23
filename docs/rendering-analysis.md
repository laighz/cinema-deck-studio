# How the reference renders its scenes, and what our kit does differently

Internal study notes for `docs/`. Read from the shader and scene code in `source.html`. Use it to learn techniques. Never copy text, numbers or subject into a deck.

**Coverage:** the main shaders of all 13 scenes plus the shared engine. Not read in full: the last parts of `calendar`, `aim` and `futures` (small props, late passes). Frame rates were not measured.

## 1. The kit before `light.mjs` removed the colour from its own light

Written against commit 3e74f1a. Commit f4127aa replaced this light model; keep the section as the reason why.

In `kit.mjs`, function `lit()` (branch `claude/trusting-noether-0p86a3`):

| Line | Effect |
|---|---|
| `c = base * mix(vec3(l), L, .5) * 1.12` | Blends the light halfway to grey. Warm sun and cool shadow drift towards the same neutral tone. |
| `fillC*(.5+.5*n.y)*.3 + keyC*.08*… + .018` | Shadows get part of the key colour and a grey constant. There is no light bounced from the ground. |
| `c *= 1.-.32*exp(-max(p.y,0.)*2.6)` | Darkens by world height, whatever the scale of the scene. This is not contact shadow. |

Test on the round 5 deck, same frames, only these three lines changed. "Warm/cool split" is the mean of (red − blue) in the brightest 30 % of pixels minus the darkest 30 %:

| Frame | Before | After |
|---|---:|---:|
| tray 3 | −0.011 | 0.053 |
| receipt 3 | 0.013 | 0.029 |
| land 2 | −0.047 | 0.057 |
| forest 2 | 0.013 | 0.049 |
| orders 3 | 0.223 | 0.331 |
| snow 1 | 0.015 | 0.065 |

Reference stills: boat 0.32, tower 0.38, lamp 0.43, dominoes 0.19, but futures 0.01 and aim −0.04. The number depends on the subject, so use it as a hint and never as a target.

Tested replacement, a starting point only. It turns white objects slightly too blue in shadow (see the tray), so tune it per palette:

```glsl
float up = .5 + .5*n.y;
vec3 bounce = groundC * (.10 + .30*dot(keyC, vec3(.3333))) * .55;   // light returned by the ground
vec3 skyL   = fillC * mix(vec3(.62,.86,1.22), vec3(1.), .25) * .42;  // cool light from above
vec3 L = keyC*d*1.15 + mix(bounce, skyL, up);
vec3 c = base * L;                                                  // no desaturation, no height darkening
```

This is one real cause of the flat look. It does not close the gap alone.

## 2. What the reference scenes share

1. **Two coloured lights, far apart.** In `futures` the sun is (3.1, 2.35, 1.55) and the light from above is (.26, .37, .58). That is about 12:1 in red but under 3:1 in blue, so shadows turn blue without a colour filter.
2. **Ambient has a direction.** One colour from above, another from below, sometimes a third from the side. It is never one constant.
3. **Haze takes its colour from the sky in the same direction.** Far objects fade into the sky that is behind them, warm near the sun and blue away from it.
4. **Thin things let light through.** Paper, leaves, grass and sails all have a term for light from behind. This is a large part of why they look real.
5. **Light has a pattern.** Window bars, leaf shadows, cloud shadows, a lantern cage. Large surfaces are rarely lit evenly.
6. **Detail changes with distance.** Procedural patterns fade out by pixel size, so close views are rich and far views do not flicker.
7. **Each scene has its own light model and its own grade.** There is no universal material. `calendar` and `pile` skip the film tone curve, `loop` and `aim` use AgX, most others use ACES.
8. **Expensive effects are spent on the hero.** Most scenes have one costly technique, not all of them.

## 3. Scene by scene

### office
Mostly 2D type. Some word styles are small renderers of their own: extruded letters as a distance field with traced soft shadow and occlusion; liquid metal as a height field reflecting a painted environment; letters made of instanced paper sheets that fly in and burst.

### tower
- **Paper:** up to 48 connected sheets with animated waves. Sun on the front, about 40 % of it through the back, fibre noise, seams, a small shade under each fold.
- **The red line has thickness:** it casts a shadow and throws a little red light onto the paper.
- **Clouds:** ray-marched 3D noise, 30 to 46 steps, three light samples per step. The tower casts its shadow into the clouds. They are rendered in two parts, behind and in front of the wall.
- **Ground:** wet salt flat with a mirrored render of the tower, Fresnel and ripples.
- **Sky:** blends three models with altitude: sunset, day, edge of space. Motion blur comes from the previous camera matrix.

### boat
The most complex light in the deck.
- **Water is traced per pixel**, not a displaced mesh: 28 long and 34 short wave trains stored in two tiling textures, plus three swells. Rays march to the surface and are refined by bisection.
- **Reflection rays test the boat's 14 triangles**, so the boat really appears in the water. Refraction rays reach the sand, which has ripples and caustics.
- **Colour comes from absorption:** red disappears first with distance and depth.
- **Under water:** total reflection at the surface, light shafts (18 steps), a water line that climbs the lens.
- **Paper boat:** counts how many paper layers lie between a point and the sun. Creases are brighter, wet paper is darker and lets more light through.
- **Chain:** simulated links, not keyframes.

### loop
Flat print, no lighting. Every shape is a distance field with exact antialiasing, on paper grain. Quality comes from geometry that really works: meshing gears, a weaving loom, stacked cubes, a Penrose pattern. More 3D light would not help a scene like this.

### swarm
- The pages are the light source. Ground and black slab only receive or reflect their glow.
- Thousands of instanced sheets with readable, animated page content near the camera. Small ones are simplified by pixel size.
- A baked map holds terrain, coast, rivers and city density, so the crowd has a structure instead of a grid.
- Mirrored water, height fog, a dark area kept calm behind the caption.

### dominoes
- **Shadows get softer with distance** from the object that casts them (7 blocker samples, 15 filter samples).
- **Leaf shadows** move across the desk.
- Screen-space occlusion (11 samples) and depth of field (46 samples) sell the small scale.
- Dust fades softly where it meets surfaces.
- The surface changes with scale: wood grain, then lawn and paving, then streets with windows. Large dominoes gain seams and weathering, small ones look like card.

### calendar
- Real shadow map, plus a window-bar pattern sliding over the paper.
- Every day cell bulges like a cushion, with puckered seams, darker creases and pinholes that tear open.
- The print is drawn in the shader and stays sharp at every zoom. Closer views reveal hours, then minutes.
- Highlights roll off by hand instead of through a film curve.

### lamp
Two renderers joined together.
- **Near:** two lanterns with inverse-square falloff and their own shadow maps, light shaped by the lantern cage, about 100,000 blades of grass with frost and light from behind, breath drifting through the light.
- **Far:** a traced distance-field world of rock arches with layered stone, snow on top faces, soft shadow, occlusion and 12 steps of mist. Frames are accumulated over time to remove noise.
- Shadow edges turn redder, as if light passed through skin.

### selectall
- The Earth uses an embedded image for the surface; clouds, storms, atmosphere and airglow are procedural.
- The Sun has granulation, spots, loops and corona.
- Thousands of slides are drawn as shaped points. The lit side blazes, the dark side glows with heat.
- Volumetric light passes only through gaps between the slides.

### aim
The best lesson for interiors.
- **The window light is one function.** Floor, wall, paper, dust and light shafts all ask it "does sun reach this point?". That is why they always agree.
- The floor computes an analytic reflection of the room, with Fresnel and slightly uneven planks.
- The paper target glows from behind, ripples when hit and has a torn hole.
- Outside: eroded terrain, height mist, dawn sky, a cratered Moon, stars. The flight uses a logarithmic distance scale.

### futures
- One terrain, two worlds with different sun, sky and materials.
- **Shadows and occlusion are baked once** from the height map (110 steps to the sun, 40 occlusion samples), sharp near the camera, coarse far away. This is cheap at runtime.
- Up to about 84,000 grass blades. Leaves and grass glow against the sun. Wind moves in visible gusts.
- Clouds are low resolution and accumulated over time. Cloud shadows drift over the land.
- The terrain blends grass, crops, rock, sand, forest and snow by slope, height and noise.
- People, boats, birds and kites give scale.

### pile
Simple on purpose: one sun, sky-coloured ambient, haze that takes the sky colour, live images of earlier slides.

### questions
A flat slide that is rotated by one degree. No 3D light.

## 4. What this means for the round 5 scenes

| Scene | Borrow the technique from | Build |
|---|---|---|
| tray, lunch | aim | One window function for tray, wall, dust and shafts. The tray needs light bouncing between its sides and a soft floor reflection. |
| receipt | boat, tower | Thermal paper with curl, light from behind, darker overlaps, a real falling-paper simulation. |
| land | futures | Bake shadow and occlusion on the tray. Plants with height, gusts, backlight, varied animals. |
| orders | swarm, lamp | Lamps with inverse-square falloff and pools of light. Slips that let light through and move. Haze between the rows. |
| snow | futures, lamp | Low sun, blue shadows, sparkle, snow that slowly fills the trail, one warm window. |
| forest | futures | Leaves lit from behind, mist between trunks, growth in stages. |

## 5. Order of work

1. Fix `lit()` and render all scenes again. Compare before and after.
2. Add to the kit: ground bounce, light through thin materials, a shared light-pattern function, shadows that soften with distance.
3. Then let each scene builder write the one costly technique its hero needs.
4. Check speed with `?bench` on the real presenting machine.
