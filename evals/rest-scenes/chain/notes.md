# Notes on `chain`

- Start: `asphalt-n.jpg`, `flaked-n.jpg`, `rust-n.jpg` were missing in `models/`, copied from `skill/cinema-deck/examples/bridges/models/`. Old frames: `work/old/`.

## Script (first)

- New script: golden evening, blue hour, morning of today; no people; `## Life` with 10 rows. `script.mjs check`: 0 errors, 1 warning (nobody has read it with fresh eyes yet).
- `work/proj.py`: place in metres → percent of the picture for the three end lenses.

## Pass 1 and 2 (written in one go, since plan and mechanics existed)

- `scenes/chain.js` new: `kit.living` for air, sky, hours, houses, woods, river, smoke, lamps; old mechanics (chains, fall of the road, splashes, plate, torch, words) kept. Bars are now an own plate with a rounded rim (`halfGeo`), no photo textures any more: assets eyebar, flaked, rust, asphalt, pier are out.
- `work/go.sh dir beat:second …` builds and renders moments (SIZE=1920x1080 for full size).
- First frames: all three beats run on one world; 1.39 M triangles, 98 draw calls (too many) in beat 1.

## Pass 2 and 3, first round (after the coordinator's notes)

- `shore()` of `kit.living` can turn its sign over at a corner of its curve (three dark wedges stood in the river). `farOf` in the scene checks its neighbours; the kit itself is unchanged.
- Beat 1: key light from az -33 (nearly where the sun stands) instead of -64, fill `#7c93ea` 1.12: snow and roofs in blue shade, warm only on edges and left walls. Bars in silver paint (the bridge had aluminium paint), rust from the edges, bare ring round the pin.
- Rush hour: 20 cars queue in the right lane from the lens to the bank, seven of them on the seven pieces of road, four arrive during the beat. In beat 2 they go down with their piece (`onPiece`) and the water closes over them; nobody is shown. Behind the tower the queue stands. A second street with eleven cars runs along the quay and goes on after the fall.
- Beat 3: hills of the left bank lower (12 + 27 l instead of 30 + 52 l), lens aimed 0.22 m higher per 10 m, words end at y 44 instead of 49, clouds below the source line; village visible; plate with own rust; torch pool with a clear edge.
