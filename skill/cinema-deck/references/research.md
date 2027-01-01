# Intake and research

## Intake: at most three questions

Ask the user before research only when the answer changes the deck. Ask at most three questions, in one message, each with a sensible default the user can accept with one word. Pick from:

1. **Audience and setting.** Who listens, where (lecture hall, meeting, conference stage), and what they already believe about the topic. Changes tone, which facts are news and how much to explain.
2. **Length.** Minutes on stage. Sets the number of scenes and beats (see [storyline](storyline.md#length)).
3. **Thesis or desired action.** What should the audience think or do afterwards? For a persuasive talk this is the single most important answer; for an explainer it is the one idea they should be able to repeat.
4. **Country, if the facts depend on it.** Prices, wages, laws and school systems differ. If nobody can answer, take the country and currency the wording points to ("apprentices" and "pounds", a place name, the user's own spelling), else the one with the best official data for the claim, and say so in the assumptions and in the first notes.
5. **Must-use material.** Data, sources, a brand, a story or an image the deck has to include, or a source the user does not want.

If the request already answers a question, do not ask it. If the user wants no questions, or the answers are obvious, write the assumptions in one short list, say that you proceed with them, and proceed. Never ask about visual style, transitions or scene choice: those are yours.

## When the user attaches a research file

A research file the user hands over (Markdown, usually; [template](research-template.md)) is the fact base. It replaces web research for everything it covers.

1. **Read it completely** before the intake. Do not ask what it already answers (thesis, audience, length, must-use material).
2. **Point the topic at it:** `"research": "research.md"` (path relative to the topic JSON).
3. **Import the facts.** If it has a facts table: `node assets/fidelity/research.mjs facts research.md > facts.json` and put the entries into `facts`. If it is free text: write each ledger entry by hand with `"from": "research.md"` and the passage that states the number, **copied word for word**, in `quote`. The build checks that every quote of a `from` fact occurs in the file and stops if it does not.
4. **Stay inside it.** Use only numbers from the file. If the storyline needs a number the file does not have, ask the user first; if they agree, research it as below (open the source, `url`, `checked`). The build marks every fact that does not come from the file.
5. **Keep its wording of scope.** If the file says "in German homes, 2024", the caption must not say "in homes".

Derived numbers (ratios, sums) still get their own `derivedFrom` entries; illustrations still say so on screen.

## Research: every number from a source you opened

1. **Search** for the strongest facts that prove the thesis: one scale shock, the facts for each escalation step, the fact behind the turn. Prefer primary sources (papers, statistical offices, international agencies, the organisation's own report) and well-maintained secondary sources that cite them (Our World in Data, IPCC, national statistics).
2. **Open every source** and find the exact passage. Never cite from a search snippet, from memory or from another deck. If a page cannot be opened, find another source or drop the number. Journals and PubMed often refuse a script: the university's press release, the agency's report, PMC or a public repository (par.nsf.gov, nora.nerc.ac.uk) usually states the same finding and opens. If only the abstract opens anywhere (often at `api.semanticscholar.org/graph/v1/paper/DOI:<doi>?fields=title,year,abstract`), use it with `access: "abstract"`.
3. **Write the ledger entry right away**, with the passage as `quote`, copied and not retyped. A fetch tool may shorten or rephrase a page; `node assets/fidelity/sources.mjs text <url> <word> …` prints the passages around your words exactly as the check will read them, from pages and PDFs. `node assets/fidelity/sources.mjs topic.json` opens every page again and looks for the quote; it also reads PDFs and the tables behind Our World in Data charts. `NOT ON THE PAGE` means a wrong page or a wrong quote: fix it or drop the number. Pages that ask for a login or a robot check are named, open those yourself. If the source says 380–700 nm and you wanted 400–700, the caption changes, not the quote.
4. **Note the scope** in `claim`: global or national, which year, per what unit, average or median. A caption must not claim more than the source.
5. **Derived numbers** (ratios, differences, "31 times as much") get their own entry with `derivedFrom` and `formula`.
6. **Invented quantities** (an example household, a modelled curve, a geometry demo) get an entry with `"illustration": true`. Every beat that shows them says "illustration" on screen; the build fills the source line with "Illustration" when you leave it empty.
7. **When two good sources disagree**, use the more conservative number, say so in the notes, and record both in the ledger.

## The facts ledger

```json
"facts": [
  { "id": "beef-ghg", "claim": "Greenhouse gas emissions for 1 kg of beef (beef herd), global average, farm to retail",
    "value": 99.48, "unit": "kg CO2e per kg", "source": "Poore & Nemecek 2018, processed by Our World in Data", "year": 2018,
    "url": "https://ourworldindata.org/grapher/ghg-per-kg-poore", "checked": "2026-11-29", "quote": "Beef (beef herd),2010,99.48" },
  { "id": "beef-vs-tofu", "claim": "Beef emits this many times as much as tofu per kg", "value": 31, "unit": "times",
    "derivedFrom": ["beef-ghg", "tofu-ghg"], "formula": "99.48 / 3.16 = 31.5, shown as 31" },
  { "id": "household", "illustration": true, "claim": "An example household of four used in scene 3" }
]
```

| Field | Rule |
|---|---|
| `id` | Lowercase with hyphens. Beats point at it with `"fact": "id"` or `"facts": ["a", "b"]`; a scene can list `"facts"` for its labels. |
| `claim` | What exactly was measured, with scope. Numbers in the claim also count as shown values (e.g. the "1" in "1 kg"). |
| `derivedFrom`, `formula` | For a number you calculated. No page states it, so it has no `url`, `quote` or `checked`; the source line on screen names the sources of its parts. |
| `value`, `unit` | The number as the source states it. A time like "12h 30 mins" is `12.5` hours or `750` minutes. For a range ("94 to 110 dB") take the end your claim needs and put the range into `display` (`["94–110"]`). Captions may round it (99.48 → 99.5) or hedge it ("about 100"). Shares in 0–1 also match percent captions. A ratio stays a ratio: an odds ratio of 1.21 is `value: 1.21`, and "21 percent higher odds" goes into `display` (`["21"]`). Odds are not the risk, so write "odds" on screen. |
| `source`, `year` | Author or organisation and publication year. Fills an empty `source` line on screen. |
| `url`, `checked` | The address you opened and the date (YYYY-MM-DD). Required. |
| `quote` | The passage that states the value, under 25 words, with the number in it: "Failed to load 16%", not "Failed to load". The build warns without a quote and when the number is missing in it. |
| `display` | Optional extra strings that may appear on screen for this fact (e.g. `["1 in 4"]`). |
| `qualitative` | `true` for a finding without a number ("pupils who slept remembered more"); then `value` and `unit` may be missing. A claim in the notes needs an entry too, even when no number is in it. |
| `spoken` | `true` when only the notes say it, so the build does not ask for it on screen. |
| `access`, `primary` | When the original is behind a login or CAPTCHA and you read an abstract, an open copy or a summary instead, set `access` to `abstract` or `secondary` and cite the original in `primary`; the source line then says what you read ("via …"). Never get around a login or CAPTCHA. A number that stands only in a picture or a chart of the source gets `"access": "figure"` and `where` (`"figure 3, page 7"`): the text check then says so instead of failing. |

What the build enforces (`facts.mjs`, errors stop the build unless you pass `--draft`):

- every number in a caption, `figure`, `unit`, `secondary`, scene label option or bookend text matches a linked fact (or any ledger fact for deck-level text), or the beat is an illustration;
- every sourced fact has `claim`, `value`, `unit`, `source`, `year`, `url` and `checked`; derived facts have `derivedFrom` and `formula`;
- illustrations say "illustration" on screen.

The 100 in "39 of 100" needs no fact of its own when the beat links a share. An illustration that shows a sourced number names both: the source, then "illustration".

It warns about numbers in the notes that are not in the ledger and facts that never appear on screen. Option values written as `"@fact-id"` (or `"@fact-id/100"` for a share) are replaced by the ledger value at build time, so the geometry and the caption cannot drift apart.

Build with `--draft` only while you work. The final build runs without it.

## Scripting against the skill

If you write a helper script that imports the skill's modules (`facts.mjs`, `story.mjs`, `metrics.mjs`), import them with `pathToFileURL(path).href`: a `#` or space in a folder name otherwise breaks the import. The build prints the beat count and the estimated talk length after every build.
