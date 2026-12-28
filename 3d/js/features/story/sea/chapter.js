// features/story/sea/chapter.js — THE SPLITTING OF THE SEA, as a trial (`&map=sea&scene=walls`): how it looks, not yet the scenes of the outline (docs/story/script/1-sea.md: `walls` = 7, `vault` = 8, `opening` = 5, `morning` = 10). What is shown and what never is: docs/story/facts/1-the-sea.md. Cloud and fire are only light and weather.
import { lookFor } from "../look/engine.js";
import { U } from "../look/light.js";
import { walls } from "./walls.js";
import { rise } from "./rise.js";
import { wade, dry } from "./wade.js";
import { morning, see } from "./morning.js";
import { lookback } from "./lookback.js";
import { W } from "./glass.js";
import { SKY } from "../look/sky.js";
import script from "./script.js";
import { sound } from "../sound.js";
import { heard, makeHeard, sounds, steps, floors } from "./heard.js";
/** The moments. colours are light, not paint (look/light.js) */
const MOMENTS = {
    // between the walls: a blue night above, the fire behind them low and warm
    sea_walls: { up: ["#173450", .60], low: ["#2f6a78", .62], ground: ["#2c4a48", .34], glow: ["#ff9a4c", .26], glowDir: [0, .3, -1], fill: ["#5a86a0", .06], key: ["#ffb070", 1.30], keyDir: [0, .34, -1], fog: ["#123244", .20], fogD: .0060, expo: 1.35, lift: [.003, .008, .016], gain: [1.01, 1, 1], sat: 1.05, con: 1.10 },
    // under the sea: darker and greener, and the fire has come in behind them
    sea_vault: { up: ["#0f2c3a", .52], low: ["#22585f", .55], ground: ["#2c4a48", .30], glow: ["#ffa04c", .012], glowDir: [0, .3, -1], fill: ["#5a86a0", .06], key: ["#ffb070", 1.10], keyDir: [0, .34, -1], fog: ["#0c2c36", .20], fogD: .0080, expo: 1.40, lift: [.003, .008, .014], gain: [1.01, 1, 1], sat: 1.05, con: 1.10 },
    sea_way: { up: ["#16262e", .8], low: ["#2a4a4a", .42], ground: ["#5a4630", .30], glow: ["#ffa45c", .30], glowDir: [0, .3, -1], fill: ["#5a7a78", .05], key: ["#ffbd84", 1.5], keyDir: [0, .34, -1], fog: ["#1c2a24", .16], fogD: .0085, expo: 1.35, lift: [.004, .010, .014], gain: [1.02, 1, .98], sat: 1.04, con: 1.10 },
    // in the water: the night before them; the fire is far behind and finds only their hair
    sea_in: { up: ["#26394c", .85], low: ["#1c3036", .34], ground: ["#20242a", .20], glow: ["#ffa45c", .16], glowDir: [0, .3, -1], fill: ["#5a7488", .06], key: ["#ffc79c", .15], keyDir: [0, .34, -1], fog: ["#0e171c", .16], fogD: .0085, expo: 1.35, lift: [.004, .010, .016], gain: [1, 1, 1], sat: 1.0, con: 1.10 },
    // the night before: light on this side, from over the water, and none at all on the other
    sea_dark: { up: ["#22323f", .85], low: ["#2c3438", .42], ground: ["#5a4630", .35], glow: ["#ffa860", .13], glowDir: [.45, .42, 1], fill: ["#5a6a70", .06], key: ["#ffc68e", 1.45], keyDir: [.45, .42, 1], fog: ["#141a1c", .16], fogD: .006, expo: 1.3, lift: [.004, .008, .012], gain: [1.02, 1, .98], sat: 1.03, con: 1.10 },
    sea_dawn: { up: ["#6f92b8", .95], low: ["#f2c79e", .95], ground: ["#8a7660", .40], glow: ["#ffab66", .68], glowDir: [-.16, .04, 1], fill: ["#8fa8bc", .06], key: ["#ffc890", 2.1], keyDir: [-.16, .16, 1], fog: ["#dcc0a4", .60], fogD: .0030, expo: 1.0, lift: [.010, .014, .020], gain: [1.01, 1, .99], sat: 1.02, con: 1.05 },
};
const WATER = { sea_vault: { fire: ["#ffffff", 1], deep: ["#1a4c40", .045] }, sea_walls: { fire: ["#ffffff", 1], deep: ["#1a4c40", .045] }, sea_way: { fire: ["#ffbf7c", 3.7], deep: ["#1a4c40", .045] } };
const K = lookFor({ cast: { her: "atara", hadas: "hadas", grandpa: "grandpa", uri: "chanan" }, moments: MOMENTS, lights: { way: { a: "sea_walls" }, vault: { a: "sea_vault" }, opening: { a: "sea_in", b: "sea_way", t: 0 }, morning: { a: "sea_dawn" }, dark: { a: "sea_dark" } }, things: null });
const HEARD = makeHeard(sound), /** what one hears goes along with what is there: heard.js */ loud = P => { const u = P.update; P.update = (dt, G, ...r) => { u(dt, G, ...r); HEARD.step(dt, G); }; return P; };
let was = 0, lit = -1; const tier = () => (K.look ? K.look.tier : "low");
const sea = { files: [], *build(a) { while (!K.look) yield; return loud(yield* walls(a, tier())); } };
const deep = { files: [], *build(a) { while (!K.look) yield; return loud(yield* rise(a, tier())); } };
const beach = { files: [], *build(a) { while (!K.look) yield; return loud(yield* morning(a, tier())); } }, camp = { files: [], *build(a) { while (!K.look) yield; return loud(yield* morning(a, tier(), true)); } };
export default {
    id: "sea", folder: "sea", title: "The sea (a trial)", script: { ...script, scenes: heard(script.scenes) }, sounds, steps, floors, get heard() { return HEARD; }, pieces: { people: K.people(), way: sea, deep, beach, camp }, lights: K.lights, person: K.person, thing: K.thing, start: (r, s) => { was = 0; lit = -1; K.start(r, s); }, end() { HEARD.end(); K.end(); SKY.uStars.value = 0; SKY.uCloud.value = .55; },
    light(id) { K.light(id); lit = -1; { const day = id === "morning"; SKY.uStars.value = day ? 0 : 1.1; SKY.uCloud.value = day ? .12 : -1.5; } const w = WATER[(K.lights[id].look || {}).b || (K.lights[id].look || {}).a]; if (w) { W.uFire.value.set(w.fire[0]).multiplyScalar(w.fire[1]); W.uDeepC.value.set(w.deep[0]).multiplyScalar(w.deep[1]); } },
    draw(r, scene, cam) {
        const root = scene.children.find(o => o.visible && o.userData.sea), own = root && root.userData.sea; if (!K.look || !own || !own.G) return K.draw(r, scene, cam); const now = performance.now(), dt = /[?&]test\b/.test(location.search) ? 1 / 30 : Math.min(.05, (now - was) / 1000 || 0); was = now; K.look.camera = cam; if (own.lit != null && Math.abs(own.lit - lit) > .004) K.look.moment("sea_in", "sea_way", lit = own.lit), SKY.uStars.value = .5; own.sync(r, cam, own.G, dt); K.look.draw(own.place, false, dt);
    },
    toys: { wade: () => wade, dry: () => dry, see: () => see, back: () => lookback },
    beds: { wind: { kind: "wind", vol: 0.5 } }, truth: { title: "The sea", text: ["A trial of how it could look. Where each thing comes from: 3d/docs/story/facts/1-the-sea.md. The family is invented."] },
};
