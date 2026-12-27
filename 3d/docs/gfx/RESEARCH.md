# What would make the picture better for (almost) nothing

Research for both worlds, 2026-12-27. What was built from it, with pictures and numbers: [PROOFS.md](PROOFS.md).

**How to read it.** Order = beauty per cost, best first. "Costs" is per frame on the phone unless it says otherwise. "Alone" = can be made here by code and Blender scripts, nothing bought, no artist. Every row works on WebGL2 on an iPhone unless it says no.
Nobody has measured any of this on a phone: this machine draws in software, so costs are counted (draws, texture reads, bytes), not timed on a real chip.
Sources marked ° were only seen as a search summary or an abstract, not read in full. **No code was copied from any of them**; ideas only.

## Where each world stands
- **Story Mode's rooms are already good** (four baked layers of light, probes, haze, grade). **Its people are the weak half**: no nose throws a shadow, a lit face is one even orange, the eyes are painted on, big sleeves are one flat color.
- **The open world has no baked light at all.** LOW has no shadow but the blob under a car; crowns of trees are one dark green; walls meet the ground without a seam; the far distance is one flat fog color whichever way you look.
- **What is dear today:** on MEDIUM / HIGH each lit pixel outdoors reads the shadow picture about 16 to 25 times (three r170's soft filter, done by hand in the shader). See row 5.

## The table

| # | Trick | Source | Gain | Costs | Verdict |
|---|---|---|---|---|---|
| 1 | **Self-shadow baked into the corners of a body** ("horizon mapping"): for each corner, how high the body itself stands in 8 directions. Any lamp, any hour: nose, brow, chin and veil throw soft shadows | Max 1988 and Sloan & Cohen 2000 [°](https://en.wikipedia.org/wiki/Horizon_mapping); the soft edge after [Oat & Sander 2006](https://advances.realtimerendering.com/s2006/Chapter8-Ambient_Aperture_Lighting.pdf) (read) | Faces get bones. Works on LOW, which has no shadow picture of people | 8 bytes a corner (~55 KB a person on a phone), a few sums a corner, **nothing a pixel**, no picture, no draw. Alone: yes | **Proof A, Story** |
| 2 | **Light on crowns, walls, ground baked into corner colors** (how much sky a corner sees) | the same idea as [ambient occlusion baked by corner](https://en.wikipedia.org/wiki/Ambient_occlusion) °; Valve on what a cartoon needs from light: [TF2, 2007](https://www.cs.princeton.edu/courses/archive/fall07/cos597B/papers/mitchell-team-fortress.pdf) ° | Flat green balls become trees; houses stand on the ground | Nothing at all when the corner color exists already. Alone: yes | **Proof, open world** |
| 3 | **Air with a direction**: warm toward the sun, thicker near the ground, cool away from it | [Quilez, "fog"](https://iquilezles.org/articles/fog/) (read); Firewatch's colored fog [°](https://grrava.blogspot.com/2018/08/stylistic-fog-from-firewatch-with.html) | Depth on every long street; morning and evening become places | ~10 sums a pixel in a shader that is there anyway | **Proof, open world** |
| 4 | **Eyes**: the upper lid's shadow on the ball, a dark rim, a lit lower iris, one steady catch-light | Jimenez, [Next Generation Character Rendering](https://www.iryoku.com/?p=1595) ° (he gives eyes 2 to 3 % of his frame) | The look in a talk | sums on the eye's few hundred pixels | **Proof B, Story** |
| 5 | **Shadows once, not 60 times a second** + the chip's own soft shadow read | [Insomniac 2012, CSM scrolling](https://advances.realtimerendering.com/s2012/insomniac/Acton-CSM_Scrolling(Siggraph2012).pdf) °; the hardware read: `shadowmap_pars_fragment` of three r182 and later (read: 5 reads, was ~16) | LOW gets real shadows of houses and trees; MEDIUM's get cheaper | LOW: one picture (1024², 4 MB), redrawn only when she has gone ~20 m; 1 read a pixel | **Proof, open world** |
| 6 | **A tone curve of our own** + warm light / cool shade | [three's tone mapping talk](https://discourse.threejs.org/t/tone-mapping-overview/75204) °, [Khronos Neutral](https://modelviewer.dev/examples/tone-mapping) ° | ACES bends pinks and reds and closes the shade; a mild curve keeps the game's colors | the same or less than ACES | with row 3, in one proof |
| 7 | **Light shafts and dust as a few cards** from a window that's there | the usual cone / card trick, e.g. [here](https://saifjouda.github.io/SaifJouda/volumetric) ° | A room gets air; the eye goes where the light goes | 1 draw, but see-through pixels: must stay small on the screen | **Proof, Story** |
| 8 | **Paint the folds into the cloth's color** from its own shape (edges lighter, valleys darker) when it's made | common practice in painted games; curvature as in [Penner, skin 2011](https://www.slideshare.net/slideshow/penner-preintegrated-skin-rendering-siggraph-2011-advances-in-realtime-rendering-course/13966747) ° | Sleeves and skirts stop being one color | **0**: the same picture, other colors | **Proof, Story** |
| 9 | Clouds' shadows wandering over the fields | common; no single source worth naming | A wide field lives | 1 read or ~8 sums a pixel | tried inside row 3's proof |
| 10 | Skin: red, green and blue pass into the shade at different places | [Penner](https://www.slideshare.net/slideshow/penner-preintegrated-skin-rendering-siggraph-2011-advances-in-realtime-rendering-course/13966747) °, [GPU Gems 1, ch. 16 (wrap)](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering) ° | **Story Mode has it already.** The open world's cartoon faces don't need it | – | done |
| 11 | People in baked light (probes) | [Pettineo's history of baked light](https://therealmjp.github.io/posts/sg-series-part-1-a-brief-and-incomplete-history-of-baked-lighting-representations) °; three r184 and later has `LightProbeGrid` (its source read) | **Story Mode has it already** (6 directions × 4 layers). For open-world rooms three's version draws 6 pictures a probe in the browser and needs 3D float pictures; ours is smaller | – | done / not for rooms: they're lit evenly on purpose |
| 12 | Hair in strands (cards) with a shifted highlight, edges by "alpha to coverage" | [Scheuermann 2004](https://history.siggraph.org/wp-content/uploads/2022/12/2004-Talks-Scheuermann_Practical-Real-Time-Hair-Rendering-and-Shading.pdf) °, [alpha to coverage](https://en.wikipedia.org/wiki/Alpha_to_coverage) ° | Lulu's loose hair, beards | +1,500 triangles, one picture 512². Needs MSAA: there on all three levels | worth doing next; a day of modeling by script |
| 13 | Folds that open and close at elbow and shoulder | [CryEngine](https://www.cryengine.com/docs/static/engines/cryengine-5/categories/23756816/pages/44959598) °, [Oat 2007](https://www.advances.realtimerendering.com/s2007/Oat%20-%20Wrinkles%20-%20Course%20notes%20(SIGGRAPH%202007).pdf) ° | Sleeves move with the arm | corrective shapes: ~100 KB a person, no pixel | later, after row 8 |
| 14 | Dither against bands | [Gjøl](https://pixelmager.github.io/linelight/banding) °, [Wronski](https://bartwronski.com/2016/10/30/dithering-part-three-real-world-2d-quantization-dithering/) ° | Night skies without rings | ~4 sums a pixel | Story has it (grain). Open world: three has a switch (`material.dithering`), only for the sky |
| 15 | Soft background in talks | – | Story has it on MEDIUM / HIGH | 3 passes | done; not on LOW |
| 16 | Reflections that fit the room (box-projected cube) | [Lagarde's idea, in three](https://discourse.threejs.org/t/box-projected-cubemap-example/32201) ° | Polished floors in the hotel, the bank | 1 read, a cube per room (~1 MB) | nice for three rooms, not a rule |
| 17 | Wet street: mirror only the lamps, as long soft streaks painted on the ground | a decal, nothing to read | Rain at night | 1 draw, see-through | good small job; the wet road reflects the sky already |
| 18 | Far trees as pictures (impostors) | [three forum](https://discourse.threejs.org/t/a-forest-of-octahedral-impostors/85735) ° | More trees for less | trades triangles for pixels | **no**: our trees are ~100 triangles already |
| 19 | Movement stored in a picture (VAT) | [three-vat](https://github.com/manthrax/three-vat) ° (licence not stated: don't take) | Flags, washing, a cloth in the wind | 1 picture per piece, 2 reads a corner | only for a set piece; crowds are instanced already |
| 20 | Smaller pictures on the card (ASTC / ETC2) | [MDN, WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) (read) | memory | – | **done twice here** (`packtex.js`, `story/look/pack.js`), with no decoder to download. KTX2 would add one |

## three.js: r170 → r188 (out 2026-12-21)
Read: the [migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide), and the r188 source of the shadow and probe parts.
- **What we'd gain on WebGL:** shadows read by the chip (r182: 5 soft reads in place of ~16 hard ones). That is a real saving on MEDIUM and HIGH, and it can be had **without** the upgrade by replacing one shader chunk.
- **What we'd lose:** time. The light changes in r181 (rough things brighter), r183 (environment), r187 (reflections) and r188 (hemisphere light now adds shine; shade weaker): every room and street would have to be looked at again. We also patch about ten shader chunks by hand.
- **WebGPU / TSL, honestly:** for our players, no. Safari has it from iOS 26, Chrome on Android from version 121 on Android 12 with Qualcomm or ARM chips ([web.dev](https://web.dev/blog/webgpu-supported-major-browsers), read). The phones that need help most are the ones without it, and all our shader patches would have to be written again.
- **Verdict:** stay on r170; take the one shadow idea.

## Tried or rejected, because
| What | Because |
|---|---|
| Ambient occlusion on the screen (SSAO, GTAO), reflections on the screen | need the depth picture and several full-screen passes; three itself has removed its WebGL versions in r188. Baking does it better for things that stand still |
| Smearing over time (TAA) | needs to know where every pixel was; ghosts on moving people. MSAA is nearly free on phone chips [°](https://medium.com/p/21794c479cb9) and we have it |
| Blending a paint filter over the picture (Kuwahara) | see PROOFS.md: measured |
| Merging everything with `BatchedMesh` | the towns are merged and instanced already, and fewer draws gave no measurable time here (`ci-smooth.md`) |
| Darker walls under the ceiling, wall-to-wall room shading | dropped by the glowup round: hardly seen, costs every wall's pixels (`ci-glowup6.md`) |
| Real light through the air (volumes) | dozens of reads a pixel |
| An HDR picture on LOW for bloom or grading | a whole extra full-screen target; the grade belongs in each surface's own shader |
