# How futures is built

**The trick:** every body is a plain shape. What looks rich is one light for all: shade baked once from above, air in the colour of the sky behind each thing, dabs of light and dark on everything green. The sun one sees and the sun that lights the land are two.

Read in the code unless marked **[m]** measured in a frame, **[s]** seen with the term switched off, **[c]** calculated.

## Drawing order

Once, at the start: a noise tile (256²), a noise volume (64³), and per world two height pictures from straight above, all bodies in them: whole land (224 × 216 m, 15 cm per dot) and front hill (26 × 18 m, 1.7 cm). Each becomes one light picture (1536²): how high a point must be to stand in the sun, how open the sky is, how high the ground.

| Per frame | What | Size |
|---|---|---|
| 1 | Clouds, 46 steps along the ray, 87 % from the last frame | .42, at most 806 px wide |
| 2, 4 | Mirror picture of each world: coarser, half the trees, no lawn, no hero tree | .5 and .4 |
| 3, 5 | Each world on its side of the line: near first, water late, sky last, then see-through things | full, 4 samples |
| 6, 7 | Glow in six halvings and five steps back; last grade | ½ to 1/64; full |
| 8 | Words, the line and its grip | full |

## Surfaces

### Front hill and lawn (27 % of the last frame)

**Shape.** One calm crest, 4.4 m high at the tree, falling to the right; behind it the ground drops into the water within 9 m.

**Ground:**

1. #304422 to #515b30 in patches of 8 m (60 %) and .7 m (40 %).
2. Dry straw #716946 where both noises are high, at most half.
3. Down to 62 % inside 17 m, full again at 26 m: between blades the ground is darker than the lawn, beyond the last blade it has to be the lawn.
4. Grain of 13 cm, ± 25 %; gusts lighten by up to a third; a pale path #c4b397, 30 cm wide, its rim frayed.

**Blades.** 84,000, three triangles each, 6 to 20.5 m from the lens, only where the picture is. 7.5 to 17.5 cm high, in patches of 2 m; .7 to 1.4 cm wide **plus half a millimetre per metre of distance**, so 2 to 3 px everywhere. Wind bends all to one side. Root #273f19, tip #455c2f to #5f6a3a, some straw #898055. At most 3.4 % carry a flower: the top fifth, 2.6 times as wide.

**Light on blades.** Each is lit like the lawn under it, never by its own face, so nothing flickers: sun 30 % at the root, 70 % at the tip; sky .7 and 1.7.

**What varies the hill:** the solid shade of the tree, cloud shade in patches of 24 m that drifts 20 cm a second, gusts of 7 m that run at 1.8 m a second. Nothing is mown, nothing trodden but the path.

**Edge.** Blades on the crest cut dark teeth of 8 to 20 px (at 1920) into the bright water.

### Hero tree (24 %)

**Wood.** Grown by rule: trunk of 23 cm radius, six orders of branches, each .8 as long and .66 as thick. A flaw: water shines through a crack in the trunk.

**Leaves.** 33,000 bent kites of 4 to 8 cm in balls of 27 cm round the last two orders of twigs. Clumps and holes come from the wood; nobody modelled an outline.

**Light.** A leaf faces 38 % its own way, 62 % away from the middle of the crown. The side away from the sun keeps 30 %, the middle 35 % of the rim. #3c5229 to #67713e, one in ten straw.

**Shade.** From above, the crown is a closed lid. So the shade is one dense dark shape, 13 m long, without a spot of light; only its rim is leaves.

### Water (18 %)

**Body.** Teal #429e9b at 10 cm of depth to #165267 at 2.6 m.

**Waves.** Only a slope, never a body: three noises of 4.5, .9 and .3 m that drift different ways; .085 steep, .13 more in a gust, flat at the shore.

**Strokes.** Nobody draws them. The slope tears up the mirror picture, clouds included and not blurred, 1.7 times as far vertically as sideways; the low lens presses the pieces into level dashes. Far from the sun the white dashes **are mirrored clouds and houses** [s]. Mirror share follows the angle and stops at 80 %. Foam lies at the shore; caps come only in gusts.

### Slopes and woods (22 %)

**Shape.** A ridge is a line of five or six points, falling off like a bell; noise bends the plan first.

**Ground.** Lawn, dark forest floor #243a1d to #425729 under trees, rock #7c766f to #aaa295 from about 50°, its limit frayed.

**Crowns.** 3,919 round trees (stem, four overlapping balls of 80 triangles, corners pushed 12 %) and 715 cypresses. Six things break the ball: dabs of 11 cm from the cell noise, 1.35 in a cell's middle, .55 at its rim; the dabs tilt the surface; in the outer sixth everything between dabs is cut away; patches of 36 cm, ± 40 %; .35 of the light at the crown's foot, 1 at its top; a colour per tree, #2d4327 to #586235, mostly dark, one in ten straw, one in thirty rust.

### Mountains (6 %)

A crest is where a noise crosses zero: sharp crests, hollow flanks, up to 24 m high, with a gap for the sun. Rock in level layers. Snow from 14 to 19 m, its limit moved ± 4.5 m by noise, **lower on flat, higher on steep ground**: so it runs down in tongues. A second noise tilts the surface, most where it is steep.

### Sky and clouds (25 %)

#2d5b95 above 14°, #6ca0d4 at 1°, a band at the horizon, grey-blue away from the sun, amber towards it. Clouds are volumes: 13 ellipses set by hand behind the mountains, flat at the foot, with **a light of their own** from the right and in front. So they are white although the sun stands behind them.

### The grey world

The same land in 9,185 slabs that split in four where the ground is steep; heights snap to steps. All tilt by up to 6° in one slow wave: a glint walks over the land.

## Bodies and copies

| Body | Copies | What differs |
|---|---|---|
| Houses | 237 flat, 151 hipped, 7 domes | 36 to 62 cm wide, .2 to .5 m high, one in 33 a tower; four wall colours, **all roofs off-white** #f3f2ef; windows melt before they flicker |
| Sails, paper boats, ships | 40, 18, 8 | circles of 2 to 7 m, five colours |
| People | 64 of 15 cm | six coats; half on the path |

**A town, not a pattern:** a grid of 62 cm, each house shifted by up to 9 cm, left out where a second noise is high, where it is steep, and towards the rim. 620 bushes stand between.

**Two worlds, one plan.** One height function and one light feed both; grey houses stand where green ones stand, the same wood carries 33,000 leaves or one.

## Light and air

| Green world | |
|---|---|
| Sun one sees | 5.5° high, 1° left of the middle, 64 px wide at 1920 |
| Key | 31° high, 66° to the right, a little behind; 3.1 / 2.35 / 1.55 |
| Sky | from above .26 / .37 / .58, from below .13 / .13 / .10 |
| Bounce | .19 / .15 / .09, warm, on all that faces the lens |
| Walls only | two more warm lights, one on every wall, one from the front right |

**Shade:** a point above the stored height is in the sun; one look-up. **Cloud shade** takes up to 64 % of the sun, never of the sky light.

**Air.** Nothing up to 12 m, 5 % at 26 m, 18 % at 65 m, 30 % at 100 m, a quarter at the mountain tops [c]. Its colour is the sky just above the horizon *in that direction*: #aec5dc at the edge, #e7e4e4 beside the sun. Contrast of town and mountains falls by 43 % [m].

**Soft sun.** The glow is in the sky, not in the lens: four rings (half strength at 24°, 14°, 7.5°, 3°) and a hard disc.

**Last grade:** exposure .86, last beat .94; glow .2 above 1.3; firm film curve; contrast 1.06; saturation 1.05; corners 16 %; grain .016. No blur, no fringe.

## Lens and time

34° at 2.4 m above the grass, 1.6° down. It breathes by 10 cm; last beat 70 cm forwards. **One number drives the scene: the place of the line.** A slow sine (50 % ± 14), then 72 %, then 0, in 3.4 and 4.6 s, slow at both ends. Wind, warmth and exposure follow it. Gusts, water, boats and people never stop.

## Sound

No sample. Wind follows the share of the green world, a low hum that of the grey one. A shimmer opens beats 2 and 3.

## What it costs, and how it stays cheap

2.75 million triangles, 152,000 copies, 37 drawing steps [m]. Shade is computed once, only the visible side of the line is drawn, clouds are small and old, blades stand only where one sees single ones. On a slow machine lawn, leaves and cloud steps go first.

## Take away and look

Last beat, second 5. The four that decide most, side by side: complete, without the air, without the baked shade, without the slope of the waves.

![Complete, without the air, without the baked shade, without the slope of the waves](futures-away.jpg)

| Switched off | What happened to the picture | Carries? |
|---|---|---|
| Air | Headland #47565e to #18200a; all hard and near, the tree sinks into the slopes | most of all |
| Glow round the sun in sky and air | #dddbdf beside the sun to #8fb6d6: cold noon, a sun like a coin | yes |
| Baked shade | Shade #17280f to #79802b: one flat lawn, the tree hovers, slopes lose their form | yes |
| Slope of the waves | A glass lake with clouds and town upside down in it | yes |
| Blades | Olive mud, cut-out shade; fine detail 11.7 to 2.0 | yes |
| Root to tip on blades | A combed carpet; detail 11.8 to 5.8 | yes |
| Patches, straw, gusts | #888831 to #61701e: plastic lawn | yes |
| Leaves lit as one ball, dark inside | Confetti; the dark side goes from #4a4d33 to #797d46 | yes |
| Dabs and cut rims of crowns | Balloons | yes |
| Warm lights on walls | Cream turns to concrete, a third less contrast | yes |
| Snow by slope, tilt, layers | A thin cap over an empty wall | yes |
| Film curve and grade | A white hole with an orange ring, lawn grey-brown | yes |
| One colour of air | The gold at the gap goes | a little |
| Cloud shade; sky openness | Hardly visible, also in beat 1 | no |
| Light through green | Sunny side of the crown a tenth darker, lawn 4 % | hardly |
| Glitter; glow of the lens | 5 % under the sun; nothing | no |
| Two suns (key put where one sees the sun) | Slope, island, bridge and sails grey, shade floods the front; only the town stays, by its own lights | yes |

**Easily guessed wrong.** The mountains lose 43 % of their contrast, as much as the town, not two thirds. There are no puffs in the crown of the tree: leaves sit round twigs. No colour fringe.

## Techniques to take over

**1. Air that asks the sky.** *When:* "the hills look pasted on", "pale and grey". *How:* (1) one function gives the sky for any direction; (2) keep the stage clear; (3) then mix up to 30 % at the farthest land; (4) towards the sky a hand above the horizon behind the thing; (5) let the water ask the same function. *Without it:* a hard toy, or fog in one grey. *Kit:* `kit.living` does half of it: no clear zone, not the sky's colour.

**2. Glow in the sky, not in the lens.** *When:* "the sun is a white blob that eats the picture". *How:* (1) three or four rings, the widest half gone at 24°, the narrowest at 3°; (2) a hard disc of 1°; (3) the same rings in the air; (4) lens glow .2, only above 1.3; (5) a firm film curve. *Without it:* a coin in cold blue. *Kit:* `kit.living` does half of it: two rings of 13° and 5°.

**3. Two suns.** *When:* "against the light everything is black", or "the light is flat". *How:* (1) show a sun low behind the scene; (2) light the bodies from 30° up and 60 to 70° to the side, a little behind; (3) sky, air and glitter follow the first, shade the second; (4) clouds get a third, from the front. *Without it:* slopes and island go grey, shade floods the front. *Kit:* the stage has `sun` and `key`; clouds with their own light are missing.

**4. One big shade, baked from above.** *When:* "things float", "the lawn is a green area". *How:* (1) look straight down once and store heights, crowns as lids; (2) from every dot walk towards the key and store how high one must be to see it; (3) a fine picture for the stage, a coarse one for the land; (4) every body asks it; (5) let the shade of the hero fill a quarter of the front, without spots of light. *Without it:* the picture has no dark. *Kit:* `kit.shadows` does half of it: only round one place.

**5. Lawn as light, blades as strokes.** *When:* "plastic lawn", "carpet", "noise". *How:* (1) blades 2 to 3 px wide at any distance; (2) lit like the ground, not by their own face; (3) tip twice as bright as root; (4) the ground a third darker under blades, equal where they end; (5) two sizes of patches, straw where both meet; (6) blades cut into something bright at the crest. *Without it:* mud, or combed felt. *Kit:* `kit.living.lawn` does half of it: thinner blades, no (4).

**6. Dabs and a cut rim.** *When:* "lollipops". *How:* (1) four overlapping balls; (2) cell noise at about a tenth of the crown, bright in the middle, dark at the rim; (3) let it tilt the surface; (4) where the ball turns away, cut out all between the dabs; (5) dark foot; (6) a colour per tree, mostly dark, few straw and rust. *Without it:* balloons. *Kit:* `kit.living` does half of it: dabs of light, no tilt, no cut.

**7. Water that tears a mirror.** *When:* "blue stripes", "a blue plate". *How:* (1) draw shore, sky and clouds upside down, small; (2) slope from three noises, 5 : 1 : ⅓; (3) shift the look-up by it, mostly vertically; (4) cap the mirror at 80 %, teal below; (5) flat at the shore, rougher in gusts; (6) put something white behind the water: it makes the strokes. *Without it:* glass. *Kit:* `kit.ocean` with `reflect` does half of it: it tears, but blurs the mirror; `kit.living.river` has no clouds in it.

**8. Cream in the shade.** *When:* "houses like stickers", "grey boxes". *How:* (1) off-white roofs, four near wall colours; (2) two weak warm lights for walls only, from the lens side; (3) a grid shifted by a seventh, with holes from a second noise; (4) dark bushes between; (5) windows that melt before they flicker. *Without it:* concrete. *Kit:* missing.

## What our kit does differently

Our model scene (`stopped`, on `kit.living`):

| Term | Here | Ours |
|---|---|---|
| Shade | whole land once, 15 cm; stage 1.7 cm | one map of 168 m round the near bank, 8 cm; hills and town cast none |
| Air | colour of the sky there, from 12 m | cool or warm by angle, from the lens on |
| Sun | rings 24° to 3° | 13° and 5°; sky turns blue sooner |
| Crown | cell dabs, tilt, cut rim | soft dabs, whole outline; real leaves only near |
| Greens | olive to straw, a colour per tree | seven close blue-greens, few rust |
| Blades | 2 to 3 px; darker ground below | from 1.1 px; ground not darkened |
| Houses | shade lifted to cream, roofs off-white | shade slate blue, coloured roofs, better windows |
| Water | sharp mirror with clouds, torn; the strokes come by themselves | strokes drawn by hand; the mirror shifts by under 1 % and holds no clouds |
| Mountains | snow in tongues | none; `kit.terrain` keeps steep rock bare, but does not lower the snow line on flat ground |
| Clouds | volumes, own light, shade on land | painted puffs; `kit.clouds` throws shade, `kit.living` does not ask for it |

Change first: air, crowns, warm walls, clouds in the mirror. Cloud shade and light through leaves can wait.
