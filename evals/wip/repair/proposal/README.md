# The proposal for the bridges deck

Everything here differs from `skill/cinema-deck/examples/bridges` and waits for the user's yes. Sounds, models and sources are the same.

| Scene | What is new | Switch |
|---|---|---|
| `crack` | new pictures of all three beats | the scene file |
| `chain` | new pictures, far trees in steps | the scene file |
| `stopped` | far trees in steps; a higher, lit gate | `options.on.steps`, `options.on.gate` |
| `charts` | beat 1 near enough to read the numbers; the last beat says the sentence | `options.on.near`, `options.on.aloud` |

After a yes: copy `scenes/`, `script/` and `topic.json` over the example, `build.mjs topic.json deck.html` without `--draft`, then `test.mjs`, `motion.mjs`, `motion.mjs --flicker`, `load.mjs`.
