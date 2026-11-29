# Prompt for Claude Code

Paste this into Claude Code, started in the repo folder.

```text
You are taking over the repo cinema-deck-studio. Read CLAUDE.md, HANDOFF.md and docs/reference-anatomy.md first, then skim skill/cinema-deck/SKILL.md and its references.

The reference recording is not in git. I will copy it to reference/recording.mp4; if it is missing, ask me for it.

Goal: an agent that only has the cinema-deck skill must, on its own, ask a few clarifying questions, research facts and data with checked sources, write a storyline with a thesis and a closing callback, design new bespoke scenes for it, humanize captions and speaker notes with the humanize skill (/humanize), and build one offline HTML deck whose scenes hold up side by side with the reference frames. Decks are in English.

Work through the milestones M0 to M5 in HANDOFF.md in order. For every milestone: make the change, run the acceptance checks, look at the review contact sheets next to the reference frames, commit, and give me a short report with what changed, what you checked and what still falls short.

Do not stop at the first acceptable result. In M3, iterate on each world family until the rubric in HANDOFF.md passes, fixing the largest visible gap first each round. In M4, run the three test briefs in fresh sessions and change the skill, not the outputs, until all pass.

Keep to the rules in CLAUDE.md, above all: nothing of the reference talk's text or subject and no credit or attribution in any built deck, every number sourced, source.html untouched.

Ask me only for decisions that are mine (see "Open questions" in HANDOFF.md) or when a source cannot be verified. Otherwise state your assumption and continue.
```
