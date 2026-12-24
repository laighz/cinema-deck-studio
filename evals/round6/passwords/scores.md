# Passwords, for the board of a sports club

The author (a fresh session, the same smaller model as the first six) got the skill folder and one sentence: "Make a 6-minute talk about passwords for the board of a sports club." It was the first one that had the rule "one event per scene" and `motion.mjs`. It took 35 minutes. One critic saw the contact sheet, the target pictures and the rubric; one blind critic saw it among five sheets without names.

| Scene | How it is rendered | Largest event | Author's own grade | Critic | Blind critic | Biggest weakness the critics name |
|---|---|---:|---:|---:|---:|---|
| keys | scanned | .57 | 10 | 9 | 12 | four thin keys on a board seen from the front, labels like interface boxes |
| transfer | print | .50 | 11 | 9 | 10 | small shapes in large empty fields, three colours like three talks |
| lockers (peak) | traced | .90 | 11 | 9 | 11 | the key in beat 1 floats beside its lock, the number runs over the doors |
| shirts | print | .30 | 10 | 9 | 10 | beat 3 shrinks 56 shirts to confetti |
| gate | scanned | .37 | 10 | 10 | 12 | in beat 2 two small locks and a ball are scattered over a plank wall |
| tonight | scanned | .51 | 9 | 9 | 9 | the end is a list on a sheet |

Mean 9.2 (critic) and 10.7 (blind; bridges 12.0, inflation 10.2, the two halves of the reference 9.5 and 9.2). No scene passes. The author graded itself 10.2, for the first time no kinder than the critics.

**The rule about events worked, as far as one deck can show it.** Middle of the largest events .50, against .21 and .39 in the two fresh decks measured before (reference .64); no scene without an event; the peak has the largest one. The lead measured this again and got the same values.

What held: 17 facts looked up, all 17 quotes found (checked again by the lead); no trace of the reference; one picture carries the whole talk (keys and who holds them) and the empty board of the first scene comes back full in the last.

What did not, and what became of it:

- All four scenes with depth are rooms, "one wall after another". The storyboard check now says so; three of the seven fresh decks have the fault.
- The end is a list. The storyboard check now says so.
- **A real bug of the kit:** things from the library in a computed world turned see-through where lamplight fell on them. The author lost six renders to it and went around it. Repaired, with a pixel test (`scripts/test-world.mjs`). It also explains the ragged edge of the flashlight in the bridges deck.
- 7.7 minutes for a talk of six went through without a word. The limit is now 15 % above.

# Second round (`round2/`)

The same session got the notes of the two critics above and of nobody else, and one instruction: work them in the way the skill says. No hint from the lead about pictures. This was meant to answer whether the gap to the bridges deck comes from the author or from the number of rounds.

| Scene | Critic with targets, round 1 | round 2 | Largest event, round 1 | round 2 |
|---|---:|---:|---:|---:|
| keys | 9 | 9 | .57 | .68 |
| transfer | 9 | 9 | .50 | .88 |
| lockers (peak) | 9 | 10 | .90 | .82 |
| shirts | 9 | 10 | .30 | .61 |
| gate | 10 | 7 | .37 | .40 |
| tonight | 9 | 8 | .51 | .26 |

| | Round 1 | Round 2 | Reference |
|---|---:|---:|---:|
| critic with targets | 9.2 | 8.8 | |
| blind critic A, both rounds on the same table | 9.5 | 9.0 | 10.0, 10.2 |
| blind critic B, both rounds on the same table | 10.7 | 10.7 | 9.8, 9.5 |
| middle of the largest events | .50 | .64 | .64 |

**One round of strangers' notes did not lift the stills. It lifted the motion to the level of the reference.** What the tools can measure is met now: 17 of 17 sources found, no trace of the reference, no scene without an event except the quiet last one (.26, the limit is .25), strict build without errors. What they cannot measure is not: the idea of the picture, the crop, the material.

What the critics named in round 2, and what became of it:

| Fault | Now |
|---|---|
| Wood, lawn and steel like smooth toys | The kit had no material for computed worlds. `kit.world` takes scanned skins now, and the build says when a world of boards and doors has none ([worlds](../../../skill/cinema-deck/references/worlds.md#skins-what-people-built-needs-a-scan)). The gate of this deck, rebuilt with one, won 2 of 2 frames with both of two blind critics. |
| A card cut off through the sentence it is there for; one marked locker lost in an equal field; the second beat is the first one from further away; four equal things in a row; a football that tells nothing; floodlights that light nothing | Rows in the critic guide, each with what to do instead |
| The author found the grades of no help to decide whether a repair was better | `pairs.mjs`: two strangers choose between old and new, sides swapped |

