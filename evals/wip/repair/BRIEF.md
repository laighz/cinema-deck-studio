# Brief: repair the faults two strangers found

Repo: /home/user/cinema-deck-studio. Read CLAUDE.md, then `skill/cinema-deck/references/passes.md` and, for your material, the matching lines of `skill/cinema-deck/references/techniques.md`. Your scene is `out/repair/<scene>/scenes/<scene>.js`; its plan is `out/repair/<scene>/script.md` (camera, places, seconds, colours, "Counts as a fault"). `old.js` is the version of today and stays as it is. Your pictures of today: `out/strangers/<scene>-N.png` (N = beat, last frame).

**You work only in `out/repair/<scene>/`.** Change nothing in the repo, no commit, no push, no network, never `playwright install`, never touch source.html. Helper: `out/repair/tool.sh` (read its head). It takes care of the locks. Four cores, no graphics card, others render too: take few moments at a time, 1280x720 while you work, 1920x1080 for the last look. Slow commands in the background. Temporary files into your own folder, not into the shared scratchpad.

**The user has approved this scene.** Composition, camera, story, words, numbers, seconds and light stay. You repair only the points in your order. Everything else must look the same; where you touch a shared material, check what else wears it.

Style (the user's words): soft sun with a glow, soft light, coloured shade, solarpunk, slightly blocky but not too much, no photorealism. No people, also not small. No new 3D models made by hand for things the library has; ground, water, snow, steel, light, cracks, steam, hair are made by code. What is solid in reality is solid here. Nothing just vanishes.

For every point: find the cause in the code first (`node skill/cinema-deck/assets/fidelity/xray.mjs` names the parts), then change one thing, then look at it enlarged beside the old one. At least two rounds per point. A repair that looks worse or only different goes back out; say so.

At the end: `tool.sh motion out/repair/<scene>/deck.html` (no new flash, every beat with its main action) and `tool.sh load out/repair/<scene>/deck.html` (not more than 5 % over today's triangles; today's number: build old.js once).

Hand over in `out/repair/<scene>/hand-over/`: `<scene>.js`, last frames of all beats at 1920x1080 as `<scene>-1.png`, `-2.png`, `-3.png`, one sheet `faults.jpg` with every repaired place enlarged, old left and new right, and `notes.md` (per point: cause, change, what is still weak; and one general rule for the skill, if the fault could happen in any scene).
Final message: at most 12 lines: per point solved / better / not solved, and the numbers of motion and load.
