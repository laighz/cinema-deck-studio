# Traced worlds

How the reference's `lamp` scene is built, and how to build a world of your own. Working example: [`scenes/traced.js`](../assets/fidelity/scenes/traced.js), used by [example-traced.json](../assets/fidelity/example-traced.json). Learn the method. Never reuse the reference's shapes, colours, text or subject.

When to use it is decided in the [storyboard](storyboard.md), step 7.

## The surprise: no models, no texture files

The rock world has no 3D model and no image. It has one formula for the shape, 32×32×32 random RGBA bytes for all texture, and one shader that runs per pixel. The night half of the scene (lantern, stones, grass) is ordinary geometry generated in code. The two halves are blended while the camera rises.

## Pipeline per pixel

1. **March to the surface.** `map(p)` returns the distance to the nearest rock. The ray jumps by that distance until it touches (up to 116 steps in the reference).
2. **Normal, occlusion, shadow** come from calling the same `map` again: 4 calls for the normal, 3 for occlusion, up to 15 towards the sun.
3. **Stone colour** from layered noise.
4. **Light:** one HDR sun and ambient light with several directions.
5. **March again for the mist:** 12 samples, denser near the camera.
6. **Accumulate** over frames, add light shafts, bloom and film grade.

## What makes the rock look real

- **Bend space before you build.** The point is displaced with sine waves first, then fed into simple shapes. No straight edge survives.
- **Simple base shape, then erosion.** Without erosion the arches look like modelling clay. Four kinds of detail are added to the distance: large cracks, vertical flutes, horizontal ledges, fine layers.
- **Hard layers stay out, soft layers wear back.** One band pattern drives relief, and colour follows the same bent coordinates, so stripes match ledges.
- **Stretch the noise.** Sample it with high vertical frequency for layers and low vertical frequency for flutes. The same random bytes give both.
- **Detail fades by pixel size.** Each octave switches off when it gets smaller than a pixel. No flicker far away, no wasted work.
- **Snow or silt follows the normal.** Flat faces collect it, steep faces stay bare.
- **Blend shapes with a smooth minimum,** so the foot of a rock flows into the ground.

## What makes the mist look real

- **It is a volume, not an overlay.** Each sample has a density and its own light, and hides what lies behind it.
- **Three layers:** a thin general haze, a low layer hugging the ground, and a few banks at fixed heights. Noise tears holes into them and moves slowly.
- **The colour of air changes with depth.** Deep blue near, rose in the middle, apricot under the sun, blue-green away from it. This does more for the mood than the density.
- **It glows towards the sun.** Two powers of the angle to the sun: a wide soft one and a narrow bright one.
- **Random start offset per pixel,** smoothed by the accumulation over frames.

## What makes the light look real

- Sun strength is far above 1, roughly (11.5, 5.4, 2.3), so bloom only appears where sun really hits.
- Ambient has separate terms: blue from above, a second cool side light, red-brown from below, warm from the sun's direction.
- At the turn from light to shadow an extra red term is added. It looks like glowing stone.
- The camera looks towards the sun, so rocks get dark faces and burning edges.

## The two camera tricks

- **Exponential scale.** Height and distance grow by a constant factor per second, from millimetres to the whole valley. It feels like an endless pull-back.
- **Self-similar world.** Depth is measured on a logarithmic scale and arches repeat in it, each larger than the last. The camera can keep moving and the picture keeps its shape.

## Why it can run live

- The world is traced at 40 % of the width and height, which is 16 % of the pixels. Each frame shifts the grid by less than a pixel. The previous frame is reprojected, limited to nearby colours, and blended in.
- Expensive erosion is only computed close to a surface.
- Shadow and occlusion use a coarse version of the shape.

Eleven more techniques built on the same method (water, clouds, window light, growth, crowds of lights, a planet, two futures, solid type) are in [worlds](worlds.md), together with the engine `kit.world` that saves you the camera, accumulation, lens and shafts. Start new worlds from it.

## The example: traced.js

Same method, different world: sea stacks in a silt canyon, a lantern, sunrise. About 16 KB, no assets.

| Taken from the method | Different in this scene |
|---|---|
| Distance field, erosion, layered colour, three-layer mist, depth-coloured air, accumulation, light shafts | Stacks placed by hand instead of repeating arches, silt with ripples, moss, damp ground, lantern built into the distance field with its own traced shadow |

Not in it yet: the self-similar infinite pull-back, birds, grass, the swarm of lights.

Options: `sun` [azimuth, elevation], `mist`, `quality` (share of the resolution that is traced, default .5), `warm` (frames accumulated after a jump).

**Speed is not tested on a real GPU.** Run `deck.html?bench`. If it is slow, lower `quality` to .4, then reduce the 118 march steps.

## Build order for a new traced scene

1. Decide the silhouette first. Render grey clay without colour or mist. If it is not strong as a silhouette, stop and change the shape.
2. Add erosion. Compare clay with and without.
3. Add stone colour with flat light.
4. Add sun and ambient without mist.
5. Render the mist alone. It must look like depth on its own.
6. Combine, add shafts and grade.
7. Place light behind the hero and keep a calm area for the caption.

Use it for landscapes, caves, ice, clouds, fruit flesh, anything grown or eroded. Do not use it for a till, a chair or a hen: scanned models are better there.
