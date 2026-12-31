# near: notes while working

Start: tools of 31 December (fid0), scene evals/kit-parts/scenes/stopped.js, second 8 of beat 2, 960x540. Picture 1,833,469 triangles, 77 calls (main pass).

## Gap 1: `glance` (kit.living)
- Who is dark (share of the picture under .08): leaves of the leaning tree 1.02 %, bushes .83 %, lawn in the shade .28 %, jetties .15 %, trunk .07 %, bridge next to nothing. So it is a question of leaves and grass, not of the black point.
- Failed: .075 of pure sky blue on everything: p1 .07, but the shaded meadow went grey-blue and milky. Shade needs the hue of the thing (`own`), grass less of it than leaves.
- The rest of the dark 1 % sat in the leaves at the lens: gone with gap 2 (per-leaf light).
- Cove: default `top` and `sky` are too strong there (the light part was on target already, the rock lost contrast, p50 .53 to .58). With sky .022, top [1, 1, 1]: p1 .03 to .05, p50 .54, contrast of the rock kept.

## Gap 2: `kit.foreground` and `each` in kit.crown
- kit.dof: a leaf is blurred inside its own hard outline, the edge stays a staircase, twigs glitter. Needs a full screen of 32 taps. Rejected.
- Layer: half size, circle per dot from its distance, normalised alpha, laid over before the glare. No more triangles, edges melt.
- blur 7 at 20 m: a cloud, no leaves left. 4.6: every leaf still a leaf. Leaves had to be larger and fewer (125,000 of .0066 to 42,000 of .0118; the picture keeps 30,958 to about 10,000).
- Cove: stems of one centimetre with a circle of 11 px turn to fog. The circle may be a third of what it blurs, not more: 4 px for stems and seed heads.

## Gap 3: `drifts`, `culms`, `umbels`, `blooms`, `stalks`
- First pass glowed: base colour times key light 7.6. The lawn paints its light itself (about .2), so stalks take sun .26, light from behind .16.
- Flat polygons as seed heads: ovals from 3 m on. Now florets with air between them, the same number of triangles.
- Groups from a noise threshold: 4 of 170 tufts on the small bank of the cove. Now by rank among the places one sees.
- `crowns` did not know the shadow map: small bushes shone in the shade. New option `cast`.
- Flicker (share of dots whose grey value jumps by more than 25 from one picture of 1/30 s to the next, lens still): old lawn .49 %, first meadow 2.09 %, river .65 %. Stems under one pixel in full colour do it. Now what has to be widened loses its contrast in the same measure, wind swings less: 1.11 % (1.08 % at 1920x1080, river .78 %).
- Blurred herbs at the lower edge of the model: fog patch over the page number. The ground there is 18 m away, nothing is near the lens. `front` now plants only within 12 m.
- `patch` made the lawn hide half a bicycle: it now keeps out of the `calm` places too.
- Default `sky` of glance from .05 to .03: with leaves and meadow new, less is needed. Without glance and with both others p1 is .05, saturation .74; with it .08 and .70.
- Brighter sky (hGlow x 1.3, cLit x 1.7) gets p95 to .89, but the disc of the sun drowns in its glow. Not taken.

## Savings (switch `small` in the scene)
- 73 trees of the west bank and 197 bushes that never stand higher than 42 px on the whole way of the lens: lump(3, 5) with crowns. Side by side at 960x540: no difference found.
- `within`: land drawn only where the end frame sees it, 154,000 to 91,972.
- Leaves of the corner 61,916 to 20,716. Stones through coarse(.085).

## Spare
- scripts/test-spare.mjs fails with the starting tools (moments 1, 3, 5: 36, 8, 6 values) and with mine in the same way; the tools in skill/ of today pass, and skill/ of today with near.patch passes.
- Model at 2:4.4, 4.9, 5.3, 8: the same picture with and without leaving out unseen copies, 0 values differ.

## Film
- Nothing in it hangs at the lens and is without meaning; its own kit.dof does the rest. `foreground` was only tried on the magnifier to see that the layer sits on an active kit.dof.
- The magnifier showed two faults of `foreground`, both mended: parts hung onto a thing after the call were lost (layers are now set before every draw), and with an active kit.dof the glare lay under the layer, so dark wood stayed dark (glare now comes last when both are on). final/gap2-film.jpg.
- Left: kit.occlusion, beams and rays do not reach the layer; thin dark things have a slightly ragged edge because it is drawn at half size.
- The first idea (every leaf card grows by its circle, soft alpha) was not built.
- Cove, lens still moving: plants nearest the lens turn into two or three pale patches (final/motion-cove-2s.jpg, first rows); at the end frame they are gone.
