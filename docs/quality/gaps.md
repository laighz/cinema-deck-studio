# Picture quality: what is there, what is missing

State of 31 December 2026. The order stands word for word in [docs/handoff/QUALITY.md](../handoff/QUALITY.md). The measure is `skill/cinema-deck/references/targets/futures-3.jpg`.

"Model" is the model scene `stopped`, beat 2, with the parts of `outdoor.mjs` switched on (`evals/kit-parts/new.jpg`). "Cove" is the scene made to test those parts (`evals/kit-parts/cove.jpg`). `chain` and `film` are scenes of the bridges deck in work (`evals/rest-scenes/`). The close-ups are in [close-1.jpg](close-1.jpg) and [close-2.jpg](close-2.jpg), counted by row and column. The verdicts are the author's eye on these pictures, unless a number stands beside them.

## Every rule of the order

| # | Rule | State | Where in the kit | Seen in |
|---|---|---|---|---|
| 1 | Warmth only in the lights, cool shade, no filter over the picture | there | `LAY` in `living.mjs` lights and shades every thing by itself | shade in the model .14 .21 .22, light .88 .86 .82 |
| 2 | Haze warm towards the sun, blue-grey away from it | there | `weather` in `outdoor.mjs`, `air` in `living.mjs` | close-1, 1.1 and 3.1 |
| 3 | Brightness and saturation as in the target | half | `palette.post` of each scene | table below: darkest values too dark, brightest a little dull |
| 4 | Clouds melt into large masses, bright tops, blue-grey bellies | half | `dome` heaps: flat foot, bright side to the sun | close-2, 1.2: small heaps, white with a beige foot |
| 5 | Shadows of clouds on the land fit the clouds in the sky | missing | only `kit.clouds` (`cloudShadow` in `light.mjs`); the painted sky has none | close-2, 1.2: pale patches on the hill that belong to no cloud |
| 6 | No hard steps in heights or normals | there | `hills2`, normals held back in `crag` and `BARE` | no stripes in any of the pictures |
| 7 | No peak sharper than the mesh, ridges of different size and distance | half | `BARE` gives rock and snow; the shape is up to the scene | close-2, 1.1: a needle with straight sides; model: far hills without a single ridge |
| 8 | A steep wall is its own mesh, layers uneven and weak | half | `crag` | close-1, 2.3: own mesh, but even beds and folds like cloth |
| 9 | Water mirrors the real surroundings, depth in several colours | there | `torn`: mirrored bank and clouds, teal over deep blue-green | close-1, 1.3 and 2.1 |
| 10 | Soft shore, the ground goes on under the water | half | `river` reads the heights of the ground, thin foam | close-2, 2.2: the beach meets the water in one line, no wet sand |
| 11 | Wakes and splashes begin at the point of contact and fade | there | ships in `river`, rings round posts, `kit.splash` | close-2, 2.2 |
| 12 | Bushes, stones, tall grass over the whole ground | half | `tuft`, `foliage`, `stones` exist, scenes put them along the path | close-2, 2.1: the right third of the meadow is lawn and dots |
| 13 | Crowns shade themselves, no leaf like the other | half | `crowns`, `leafage`: yes; the leaves near the lens: no | close-1, 3.3: one flat green, one flat black |
| 14 | Nothing floats | there | `kit.ground`, live shadow near the lens, `bake` far away | close-1, 1.3; close-2, 2.1 |
| 15 | Houses differ in purpose, size, height; eaves, deep windows | half | `houses`, `walls`: three roofs, painted windows with frames | close-1, 1.1: right in the distance; under 80 m the windows are flat |
| 16 | Roughness changes inside one surface | half | scanned skins: yes; `built` (steel, stone of the distance): one value | the pier of `chain`, beat 3 |
| 17 | Wear tells a story in one place | half | rust as a list of places in `chain` and `film`, no part of the kit | gusset plate in `chain`, beat 3 |
| 18 | Nothing spread evenly: clusters, gaps, one point to look at | there | places come from lists with groups, `shore`, `wild` | town, fleet and jetty of the model |
| 19 | Copies read as mass, as group and as single thing | half | mass and single: yes; groups are up to the scene | close-1, 1.1: the town has few streets or squares |
| 20 | Movement has a goal | half | `glide`: a ship slows down, but nothing arrives | model, beat 2: every boat stays on its way for good |
| 21 | Things right in front of the lens are far out of focus | missing outdoors | `kit.dof` exists; the model does without for its cost | close-1, 3.3: sharp leaves two metres from the lens |

Of 21 rules seven are kept, twelve half, two not at all.

## Measured

Share of light from 0 to 1, the zone of the caption left out (`python3 docs/quality/tone.py name=picture.png …`).

| Picture | darkest 1 % | 5 % | middle | 95 % | brightest 1 % | saturation, middle | saturation, 90 % |
|---|---|---|---|---|---|---|---|
| target | .08 | .12 | .50 | .90 | .97 | .26 | .68 |
| model as approved | .10 | .16 | .49 | .87 | .95 | .32 | .65 |
| model with the new parts | .04 | .11 | .50 | .85 | .94 | .32 | .72 |
| cove | .04 | .14 | .53 | .91 | .97 | .31 | .66 |
| chain, beat 1 (evening) | .08 | .17 | .42 | .77 | .87 | .35 | .49 |
| chain, beat 3 (day) | .12 | .19 | .43 | .76 | .91 | .41 | .64 |

The new parts made the model harder than the target: the darkest values fell to half of it. The target is soft at the bottom and bright at the top.

## The gaps, by visible effect per effort

| Place | Gap | Rules | Effect | Effort | Why here |
|---|---|---|---|---|---|
| 1 | Soft depths, bright top: lift the darkest values, open the brightest | 3 | whole picture | small | a few numbers, and it is the first thing the target does differently |
| 2 | Soft leaves and stems in front of the lens | 21, 13 | a corner of every outdoor picture | small | soft edges can be drawn into the leaf, without the cost of a lens blur |
| 3 | Meadow alive over its whole ground: tall grass, stones, herbs, bushes in groups | 12, 19 | the lower third | small to medium | all bodies exist, only their places are missing; costs triangles near the lens |
| 4 | Cloud masses with blue-grey bellies, and their shadows on land and water | 4, 5 | sky and hills | medium | gives the hills light and dark, for a few lines per pixel |
| 5 | Mountains and rock: ridges at three distances, no needles, uneven beds, no cloth | 7, 8 | the whole distance | medium | the far hills of the model are smooth cut-outs |
| 6 | Boats that arrive: one comes, slows down, lies at the jetty | 20 | in motion only | small | next after the five |
| 7 | Wet sand and a shallow edge | 10 | a thin line | small | |
| 8 | Roughness and stains in `built` | 16, 17 | piers and steel near the lens | small | belongs to the cheap spots of step 3 |
| 9 | Deep windows and eaves under 80 m | 15 | only where a house stands near | medium | |

The first five are built first. What became of each stands below.

## Results

Built by the stronger model, one part after the other, each tried in the model scene, in a cove that has nothing to do with bridges, and (gaps 4 and 5) in `chain`. Everything is switched on by the scene; switched off, the approved pictures are the same to the byte.

| Gap | What it is now | Before and after | Cost in the model, beat 2 | State |
|---|---|---|---|---|
| 1 Soft depths | `glance`: shade keeps the hue of the thing and a little sky | darkest 1 % .04 to .08 (target .08), saturation .72 to .70 (target .68) | no triangles | closed; the brightest 5 % stay at .86 (target .90), more drowns the disc of the sun |
| 2 Leaves at the lens | `kit.foreground`: a half-size layer, soft in the measure of its distance | sharp black scraps to soft lit leaves | fewer triangles than before (61,916 to 20,716) | closed; thin dark stems have a slightly ragged edge |
| 3 Meadow | `drifts`, `culms`, `umbels`, `blooms`, `stalks`: groups with calm places between them | lawn with dots to a meadow in flower | tall grass 58,740 and herbs 36,240 triangles, flowers on top | closed after the calm place at the lower right; flickers 1.08 % of its dots, the old lawn .49 % |
| 4 Clouds | `masses`, and `overcast` for their shade | small heaps to two masses behind the mountains | none | clouds closed; **the shade is right but hardly seen**: 1.4 % of the lower picture gets darker by a tenth |
| 5 Mountains, rock | `ranges`, `tame`, `slices`, `cliff`, `rubble` | smooth hills to three rows with snow, mist by the hour | 5,700 fewer triangles (2,000 far trees are left out), 1 call more | mountains closed; **the rock wall still looks laid**, like a quarry |

With all five the model scene has 1.60 million triangles in the picture (1.84 before) and 87 calls. That is less than before and still over the budget of 1.2 million. Milliseconds on a real graphics card: not measured.

### Two blind critics (the smaller model), 1 January 2027

Thirteen pairs, sides swapped for the second critic. Old: the deck of 25 December; for `stopped` the version the user had approved.

| Scene | Pairs | Both chose the new one | Split |
|---|---|---|---|
| `chain` | 3 | 3 | |
| `charts` | 3 | 3 | |
| `crack`, beat 1 | 1 | 1 | |
| `film` | 3 | 2 | the magnifier: one misses a place behind the blur |
| `stopped` | 3 | 1 (the end frame) | evening and night: "crisp jagged mountains read as a cut-out backdrop" |

Both put the new end frame of `stopped` one step from the target (0 the same class, 3 another class). What is missing to them: a large soft tree with a broad shadow near the lens, and a luminous haze that wraps bridge and town.

Repaired after their verdict, not judged again: the mountains sink into the air in the evening and at night; the key line in `charts` is black again (the glare of the lit paper lay over the ink); the window behind "54 of 64" shows its posts.
