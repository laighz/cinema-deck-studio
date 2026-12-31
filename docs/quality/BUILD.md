# Closing a gap: how a builder works

For the builders of [gaps.md](gaps.md). Read `CLAUDE.md`, `docs/quality/gaps.md`, `docs/handoff/QUALITY.md` (section "Stil"), `evals/kit-parts/notes.md`, `skill/cinema-deck/references/passes.md` and the pages of `references/techniques.md` that fit your gap. Look at `references/targets/futures-3.jpg` first, before our pictures.

1. Work in your own folder `out/<name>/` with your own copy of the tools, `out/<name>/fid/`. Touch nothing in `skill/`, `docs/`, `evals/`, `out/model/`, `out/kit/`.
2. One gap after the other. A picture before and one after, same lens, same second, side by side with the target. Then the next.
3. Everything new is a call or an option that a scene switches on. With nothing switched on, the model scene comes out byte for byte the same.
4. Look at it in motion too: sixteen pictures over two seconds of a moving lens, as one sheet. Nothing may flicker, swim, jump in brightness or leave a ghost edge.
5. Try every technique in a scene it was not built for. Say where it does not work.
6. Budget: a whole outdoor scene may have 1.2 million triangles and 90 draw calls in the picture, 1.6 million with shadows and mirror. Count before and after. Save far away, never near the lens. Work per pixel counts too: at most four octaves of noise over the full picture.
7. Style: soft sun with a glow, soft light, coloured shade, slightly blocky shapes, solarpunk. No photographs, no people, nothing of the target's subject.
8. Keep only what is better. If a try is not, say so and take it out.
9. No own 3D models: bodies come from the library (`models.mjs`) or are the kinds of ground, grass, water, sky the kit makes. No network. No foreign code.
10. Notes in `out/<name>/notes.md` while you work: what, how strong (numbers), what failed, triangles and calls, better or not. Hand over a patch against the tools you started from.
