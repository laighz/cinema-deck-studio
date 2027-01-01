# Work in progress, saved 1 January 2027, 12:05 UTC

Nothing here is part of the skill or of a deck yet. Three builders were stopped in the middle because the usage was running out; their code is scanned for network calls and the like, but not reviewed line by line. The older folders (`charts`, `crack`, `far`, `near`, `movein.py`) are older than the deck and can go.

| Folder | State | Next step |
|---|---|---|
| `repair/charts` | done. Blind 6:0 for the new version. Needs the asset `"stool": "models/stool.glb"` (Poly Haven, CC0). The beat texts of `script.md` still describe the old corridor | show the user old and new, then exchange |
| `repair/film` | done. Beat 3 won 2:0, beat 1 is a tie, beat 2 is new since the last vote (the ray without a cause is out) and nobody has judged it | two blind critics for beat 2, then show the user. Ask: the older ray in the flight of beat 3, whose roof flap is hardly seen |
| `repair/chain` | `chain.js`: beats 1 and 3 won 2:0, beat 2 lost 0:2 (slabs like cardboard, floating upright). Needs the textures `flaked`, `rust`, `scaled` of `crack`. `chain-beat2-unfinished.js` is the started second try | build beat 2 again or take the old beat 2 |
| `repair/crack` | builder calls its five points solved (notes.md), last pictures not taken, no vote | render the end frames, blind pairs against the deck |
| `bay` | template for a wide place. `bay.patch` applies to 28f2129 and holds `cliff` in outdoor.mjs, the scene, the row in custom-scenes.md; `bay-with-rays.js` is the newer scene with the sun behind the firs and `kit.godrays` (348,000 triangles, 28 calls) | apply, put the newer scene in, `stopped` 2:8 must stay byte for byte, test, then commit. SKILL.md and passes.md already name `bay` |
| `rays` | small tools from building `kit.godrays` | keep `same.mjs` for byte proofs |
| `fresh-agent-order.md` | order for the fresh agent | copy `skill/cinema-deck` to an empty folder, start one agent with this order and nothing else |

`repair/side.py <scene>` lays old and new side by side, `repair/blind.sh <scene>` makes blind pairs. Both expect the old end frames in `out/strangers/`: render them again with `review.mjs` from the bridges deck. In blind pairs the page numbers must be the same; a patch over them was taken for a mistake in the picture.
