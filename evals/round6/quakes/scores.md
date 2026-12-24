# Earthquakes, for homeowners

The author (a fresh session, the same smaller model as the first seven) got the skill folder and one sentence: "Make a 6-minute talk about earthquakes for homeowners." It was the first one that had scanned skins in computed worlds, the foam, the pair comparison and the bridges deck as a worked example. One critic saw the contact sheet, the target pictures and the rubric; one blind critic saw it among four sheets without names.

| Scene | How it is rendered | Largest event | Author's own grade | Critic | Blind critic |
|---|---|---:|---:|---:|---:|
| house | scanned | .48 | 9 | 9 | 6 |
| quarters | print | .55 | 9 | 7 | 6 |
| under (peak) | traced | 1.46 | 11 | 7 | 7 |
| policy | print | .80 | 11 | 8 | 7 |
| braced | traced | .35 | 9 | 7 | 6 |
| drop | type | .57 | 12 | 10 | 10 |
| heater | scanned | .26 | 9 | 8 | 8 |
| look | traced | 2.16 | 10 | 9 | 9 |

Mean 8.1 (critic) and 7.4 (blind; the bridges deck 11.0, the two halves of the reference 10.0 and 9.7). **The weakest fresh deck so far.** No scene passes.

What held: 21 facts, 19 with a quote, all found; strict build and test passed; the bolt is planted in the first scene and found in the last; no trace of the reference. The scanned skins (wood, plywood, concrete) arrived in the traced scenes without help. The author did not use the pair comparison.

What the two critics agree on, and what became of it:

- **One thing at one distance.** A house on an empty gravel plain, a tank before a bare wall: nothing at arm's length, nothing behind. The review now measures it (`shallow deck`, `planes()` in `metrics.mjs`): in how many distances does something near cover something far? This deck reaches four in one scene; the bridges deck has 9, 7 and 6.
- **The house breaks into slabs** and looks like a fault in the geometry. Library houses are hollow shells. `critic.md` now says: move it whole, or compute the part that fails.
- **Two beats that are one picture** (`braced` 1 and 2). The review had said so ("standing"), the author left it.
- **Faint source lines.** Fixed in the kit.

Found by the lead while looking at the strips, seen by no critic:

- At every click the picture became 10 to 32 % brighter, because the shade behind the type left together with the letters. The reference does not do that. The shade now stands still, and the old line leaves within .7 s instead of vanishing in one frame.
- `braced` 3 and `under` 2 and 3 are hard cuts inside a scene. The reference has none in 30 steps (largest change a tenth of a second after the click: .06). `motion.mjs` now names them. Our own worked example had two of them as well; they are camera moves now.

The author also reported 14 faults and gaps of the skill: wrong or missing signatures, unknown colour names that turned black without a word, page errors that did not show on the contact sheet, hidden words counted as overlaps, missing credits in the notes. All are fixed or documented (see `CHANGELOG.md`).
