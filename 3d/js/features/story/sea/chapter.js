// features/story/sea/chapter.js — THE SPLITTING OF THE SEA, as a trial (`&map=sea&scene=walls`): how it looks, not yet the scenes of the outline (docs/story/script/1-sea.md: `walls` = 7, `vault` = 8, `opening` = 5, `morning` = 10). What is shown and what never is: docs/story/facts/1-the-sea.md. Cloud and fire are only light and weather.
import { lookFor } from "../look/engine.js";
import { U } from "../look/light.js";
import { walls } from "./walls.js";
import { W } from "./glass.js";
import { SKY } from "../look/sky.js";
import script from "./script.js";
/** The moments. colours are light, not paint (look/light.js) */
const MOMENTS = {
    sea_way: { up: ["#16262e", .8], low: ["#2a4a4a", .42], ground: ["#5a4630", .30], glow: ["#ffa45c", .30], glowDir: [0, .3, -1], fill: ["#5a7a78", .05], key: ["#ffbd84", 1.5], keyDir: [0, .34, -1], fog: ["#1c2a24", .16], fogD: .0085, expo: 1.35, lift: [.004, .010, .014], gain: [1.02, 1, .98], sat: 1.04, con: 1.10 },
};
const WATER = { sea_way: { fire: ["#ffbf7c", 3.7], deep: ["#1a4c40", .045] } };
const K = lookFor({ cast: { her: "atara", hadas: "hadas", grandpa: "grandpa", uri: "chanan" }, moments: MOMENTS, lights: { way: { a: "sea_way" }, vault: { a: "sea_way" } }, things: null });
let was = 0; const tier = () => (K.look ? K.look.tier : "low");
const sea = { files: [], *build(a) { while (!K.look) yield; return yield* walls(a, tier()); } };
export default {
    id: "sea", folder: "sea", title: "The sea (a trial)", script, pieces: { people: K.people(), way: sea }, lights: K.lights, person: K.person, thing: K.thing, start: (r, s) => { was = 0; K.start(r, s); }, end() { K.end(); SKY.uStars.value = 0; SKY.uCloud.value = .55; },
    light(id) { K.light(id); SKY.uStars.value = .5; SKY.uCloud.value = -1.5; const w = WATER[(K.lights[id].look || {}).a]; if (w) { W.uFire.value.set(w.fire[0]).multiplyScalar(w.fire[1]); W.uDeepC.value.set(w.deep[0]).multiplyScalar(w.deep[1]); } },
    draw(r, scene, cam) {
        const root = scene.children.find(o => o.visible && o.userData.sea), own = root && root.userData.sea; if (!K.look || !own || !own.G) return K.draw(r, scene, cam); const now = performance.now(), dt = /[?&]test\b/.test(location.search) ? 1 / 30 : Math.min(.05, (now - was) / 1000 || 0); was = now; K.look.camera = cam; own.sync(r, cam, own.G, dt); K.look.draw(own.place, false, dt);
    },
    beds: { wind: { kind: "wind", vol: 0.5 } }, truth: { title: "The sea", text: ["A trial of how it could look. Where each thing comes from: 3d/docs/story/facts/1-the-sea.md. The family is invented."] },
};
