# Shaders: how the kit makes light, and where it comes from

You do not need this file to build a scene. Read it when a surface looks wrong, when you write your own fragment code, or when somebody asks where a formula comes from. How to use the calls is in [custom scenes](custom-scenes.md#light); worlds computed per pixel have their own engine, [worlds](worlds.md#the-engine-kitworld).

All of it runs in WebGL 2, in one file, without a library. The code is written for this kit. The papers and pages below were opened and read; they give the formulas, not the code.

## What happens to one pixel

1. **How much sun arrives?** `sunAt(p)` asks the clouds and the light pattern of the scene, `shadowAt(p, n)` asks the shadow map.
2. **What does the surface do with it?** `surf()` splits it into light that enters the material and comes back in its colour, and light that is mirrored at the surface.
3. **What arrives from everywhere else?** The sky from above, the ground from below, and a photograph of the surroundings that the scene takes of itself.
4. **What lies between here and the camera?** Fog and light shafts, both fed by the same pattern as step 1.
5. **What does the lens add?** Contact shadows, depth of field, bloom, grade, grain.

If a picture looks wrong, go through these five in order. Most mistakes sit in the first two.

## The parts

| Part | In the code | What it does | Source |
|---|---|---|---|
| Matt surfaces | `eonE`, `surf` | Rough things such as plaster, paper and stone stay bright towards the edge and keep the energy that a simple model loses. Dark, dusty colours get more saturated when light bounces inside the roughness. | [EON: a practical energy-preserving rough diffuse BRDF](https://arxiv.org/abs/2410.18026) |
| Highlights | `glint` | One highlight formula (GGX) for everything from chalk to chrome, with masking that depends on both directions. | [Filament, physically based rendering](https://google.github.io/filament/Filament.md.html) |
| Mirrored surroundings | `dfgMap`, `envR` | How much a surface mirrors at each angle and roughness is integrated once into a small table. | [Filament](https://google.github.io/filament/Filament.md.html), [Narkowicz, analytical DFG term](https://knarkowicz.wordpress.com/2014/12/27/analytical-dfg-term-for-ibl/) |
| Varnish, fruit, leaves | `coat`, `soft`, `thin` | A second, smooth highlight above the material; light that wanders under the skin; light that passes through a sheet. `coat` follows Filament's clear coat. `soft` and `thin` are simple approximations of this kit. | [Filament](https://google.github.io/filament/Filament.md.html) |
| Soft shadows | `shadowAt` | First find out how far away the thing is that casts the shadow, then soften over a matching width. Sharp at the contact, wide at a distance. | [Fernando, Percentage-Closer Soft Shadows](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf) |
| Contact shadows | `kit.ao` | How much of the sky the neighbourhood covers, solved per slice through the picture. Bright materials pass light on into the corner, so their shadows keep a colour. | [Jimenez, Wu, Pesce, Jarabo, Practical Realtime Strategies for Accurate Indirect Occlusion](https://www.iryoku.com/downloads/Practical-Realtime-Strategies-for-Accurate-Indirect-Occlusion.pdf) |
| A real sky | `kit.sky(S, { real: true })` | Sunlight scattered by air and haze and filtered by ozone. The height of the sun decides every colour. | [Hillaire 2020](https://sebh.github.io/publications/egsr2020.pdf), [reference implementation](https://github.com/sebh/UnrealEngineSkyAtmosphere) |
| Even noise | `ign` | Few samples per pixel, spread so that neighbours fill each other's gaps. | [Wolfe on interleaved gradient noise](https://blog.demofox.org/2022/01/01/interleaved-gradient-noise-a-different-kind-of-low-discrepancy-sequence/) |

## Which knob for which fault

| You see | Look at | Do |
|---|---|---|
| everything is grey and even | `sun` | Azimuth between 60 and 160. A sun behind the camera draws nothing. |
| white things turn blue in the shade | `cool` in the palette | Lower it towards 1.05. Check with a white object, not with a feeling. |
| objects float | `kit.shadows` radius, `kit.ao` | A smaller radius gives finer shadows. The model has to touch the ground: `y0` 0. |
| plastic | `finish` | `rough` up, `coat` off. Food and skin want `soft`, paper wants `thin`. |
| milk over the picture | `fog`, `beams.density` | Interiors need almost none. Shafts show only where shade lies beside them. |
| shimmering while the camera moves | your own pattern | It is finer than a pixel. Fade it with its screen size, see below. |
| banding in the sky | `post.grain` | Do not set it to 0. |

## Writing your own fragment code

- **Sharpen after tracing at half size.** `kit.world` moves each pixel away from the mean of its four neighbours and lets it leave their range by a tenth at most: edges get steeper, grain and lens blur stay as they are. `kit.world(S, { sharp: 0 })` turns it off, 1.6 is the default.
- **Fade what is smaller than a pixel.** Take the pixel size (`px` in a traced world, `length(fwidth(p))` on a mesh) and mix the pattern to its average before its period reaches two pixels. This is why the grounds of the kit stay sharp near and calm far away.
- **Ask for light, do not invent it.** `shade(colour, n, p, glow)` for a finished surface, `sunAt(p)` for anything that hangs in the air. A constant such as `+ .1` for "some light" is what makes a scene look like a game from 2005.
- **Colour is linear.** `color('#…')` converts. Multiply light, never add white.
- **Vary three things at once:** height, colour and roughness of a surface come from the same noise. Dust lies where the surface is flat, wear shows at edges.
- **Names you cannot use:** `flat`, `smooth`, `sample`, `centroid`, `patch`, `half`, `input`, `output` and the other reserved words of GLSL ES 3.
- **A remark goes on its own line or at the end.** Behind a `//` in the middle of a line everything is switched off, without an error. The build warns.
- **Loops have fixed ends.** Write `for(int i=0;i<16;i++){ if(float(i)>=n) break; … }`.
- **When it stays black,** open the console: the compiler names the line. A shader can also be too long for a driver without any message; then call each expensive function in one place only.

## What it costs

Frame rates of the worlds on an Apple M4 are in [worlds.md](worlds.md#speed). Software rendering does not predict them, so do not choose a shader by how long `review.mjs` takes. Order of cost, from the code: traced worlds, `kit.beams` with many steps, `kit.ao`, mirrors (they draw the scene a second time), shadow maps above 2048, depth of field. `deck.html?bench` gives the numbers on a real graphics card, and the deck lowers its resolution by itself when frames get slow.
