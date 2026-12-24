# Write captions that say something

A caption names what the audience sees and the fact it proves. The picture carries the feeling, the caption carries the claim, the notes carry the explanation. If a caption could stand in any other talk, rewrite it.

## The test for every beat

1. **Point at the screen.** Which object, number or person is visible at the end of this beat? The caption names it.
2. **One fact per beat.** A number with a unit, a comparison, a date, a named actor or a concrete action. Not a mood.
3. **Source on screen.** Every real number links a fact from the [facts ledger](research.md) (`"fact": "id"`) and gets a `source` line: author or organisation, year, and what was measured. The build fills an empty source line from the ledger and stops on numbers that match no fact. Mark invented quantities as illustrations.
4. **Short.** Under about twelve words. The rest goes into `notes`, which the presenter says aloud.
5. **Notes for every beat.** What the presenter says and does while the beat plays: where to pause, what to point at, what to answer if asked.

## Before and after

| Vague (fits any talk) | Concrete (fits only this one) |
|---|---|
| The future of food. | 1 kg of beef: 99.5 kg CO₂e. |
| Every choice matters. | Tofu: 3.2 kg. Peas: 1 kg. |
| The numbers speak for themselves. | Beef emits 31 times as much as tofu. |
| It's not just about meat, it's about the planet. | 80 % of farmland feeds livestock. |
| Imagine what's possible… | That land returns 17 % of our calories. |
| Die Zukunft beginnt auf dem Teller. | 1 kg Rindfleisch: 99,5 kg CO₂e. |
| Ein Signal verändert alles. | Ein weißer Strahl: 400 bis 700 nm. |

The left column states a mood. The right column states a fact the audience can check, repeat and argue with. The picture then makes the fact felt: the receipt for beef runs off the counter while the one for tofu is a finger long, and 80 of 100 plots change colour.

## Use the big-number beat

When one number is the point, put it in `figure` and its unit in `unit`. The kit's captions render the number very large, the unit under it, the caption smaller as context and the source line last.

```json
{ "figure": "80 %", "unit": "of farmland feeds livestock",
  "caption": "Pasture plus cropland grown for animal feed.",
  "source": "Our World in Data, based on FAO and Poore & Nemecek 2018",
  "notes": "Eighty plots change colour. That is grazing land plus the fields that grow feed." }
```

A number that is a name (magnitude 5, a size 10, Boeing 737) counts as a claimed number, too. Write it into the picture from the scene file with `kit.label` (labels in `options` are checked like captions), or let the caption speak of the step: "One step up, the recorded wave is ten times taller."

## Keep the words out of the way

- One statement per caption. A question only when the next beat answers it.
- No hype words: future, revolution, game changer, journey, unlock, potential, "imagine", "what if", "the key". German: Zukunft, Revolution, Reise, Potenzial, "stell dir vor", "es geht um".
- No "not X, but Y" framing and no trailing ellipsis.
- Use the same term for the same thing in every beat. If the receipt prints "kilograms of CO₂e" in beat 1, it prints that in beat 3.
- Labels in the 3D world repeat a number or a name, never a sentence.

The build runs a caption lint and prints a warning for vague phrases, long captions and beats without notes; numbers without a ledger fact stop the build. Resolve each warning or decide consciously that the beat needs no fact (an opening line, a pause, a callback).

## Sound like a person

Captions and notes go through the `humanize` skill before the final build (`script.mjs export`, `/humanize script.md`, `script.mjs import`). If no humanize skill is available, edit `script.md` by hand with these rules. Numbers, units, names, figures and source lines stay exactly as they are; the import refuses the file otherwise.

- Write notes as the presenter would say them aloud: short sentences, "we" and "you", contractions where natural, stage directions in parentheses ("(Wait for the paper to stop.)").
- Cut announcement phrases: "It's important to note", "Let's dive in", "In this section", "Here's the thing", "In conclusion".
- No triplets for rhythm ("fast, cheap and scalable") unless there really are three items.
- No closing moral after the fact ("…and that changes everything"). The fact is the end of the sentence.
- No em dash chains; one dash per caption at most, usually none.
- Vary sentence length in the notes; never three sentences of the same shape in a row.
- Prefer the concrete verb over the abstract noun: "farms use" over "the utilization of farmland".
