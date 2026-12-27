// THE LOOK, PLUGGED INTO A CHAPTER (3d/docs/story/ENGINE.md). In chapter.js:
//   const K = lookFor({ cast: { her: "oro", mose: "mose" }, lights: { dusk: "dusk", lamp: { a: "late", b: "night", t: .5, lamps: [{ at: [.5, 1.5, -.4], k: 4 }] } } });
//   export default { …, pieces: { people: K.people(), shop: K.place("shop/shop", { spots, solids }) }, lights: K.lights, person: K.person, thing: K.thing, draw: K.draw, end: K.end };
// `cast`: the script's id → the file in assets/story/people. An id nobody made yet gets the gray figure's words from the chapter's own `person`.
import * as THREE from "three";
import { makeLook, prepareLook } from "./index.js";
const BASE = new URL("../../../../assets/story/", import.meta.url).href, V = (x, y, z) => new THREE.Vector3(x, y, z);
const level = r => new URLSearchParams(location.search).get("look") || (r.shadowMap.enabled ? "medium" : "low");
/** from the room before: packs the pictures of these people (and the surfaces) in a worker and keeps them in the browser. LOW needs none of it. Safe to call twice, safe to leave in the middle. */
export const prepare = (renderer, people, tier) => prepareLook(renderer, { tier: tier || level(renderer), base: BASE, people });
export function lookFor({ cast, lights = {}, tier, gaits = {} }) {
    let L = null, coming = null, things = null; const ready = new Map(), places = [];
    const get = (renderer, scene) => coming || (coming = makeLook(renderer, { scene, tier: tier || level(renderer), base: BASE, own: false }).then(l => L = l)), hold = function* (p) { let r, e; p.then(v => r = [v], x => e = [x]); while (!r && !e) yield; if (e) throw e[0]; return r[0]; };
    const K = {
        get look() { return L; },
        /** the whole cast, fetched once, kept for the chapter. small: files of those who are never seen close up (a quarter of the memory) */
        people(list = Object.values(cast), { small = [] } = {}) { return { *build({ piece }) { const rd = K.renderer, l = yield* hold(get(rd.r, rd.s)); things = yield* hold(l.things()); for (const f of new Set(list)) { const a = yield* hold(l.person(f, { gait: gaits[f], small: small.includes(f) })); a.obj.visible = false; a.hidden = true; ready.set(f, a); yield; } piece.root.visible = false; return {}; } }; },
        place(file, { spots = {}, solids = [], at } = {}) { return { spots, solids, *build({ piece }) { const rd = K.renderer, l = yield* hold(get(rd.r, rd.s)), p = yield* hold(l.place(file, { at })); p.mesh.removeFromParent(); piece.root.add(p.mesh); places.push(p); p.piece = piece; return { solids }; } }; },
        lights: Object.fromEntries(Object.keys(lights).map(k => [k, { sky: "#000000", fog: [1, 900], hemi: ["#000000", "#000000", 0], sun: ["#000000", 0, [0, 1, 0]], lamps: [], exposure: 1, look: lights[k] }])),
        light(id) { const d = lights[id]; if (!L || !d || K.lightIs === id) return; K.lightIs = id; const m = typeof d === "string" ? { a: d } : d; L.moment(m.a, m.b || m.a, m.t || 0); (K.lit || []).forEach(l => l.out()); K.lit = (m.lamps || []).map(l => L.lamp(l.at, l)); },
        person(spec) {
            const a = ready.get(cast[spec.id] || spec.look); if (!a) throw new Error(`look: nobody made "${spec.id}" yet`); a.hidden = false; a.obj.visible = true; a.led = true; a.rig.first = true; if (spec.mood) a.feel(spec.mood); const S = { stand: () => a.stand(), walk: () => a.stand(), sit: () => a.sitOn(.455), kneel: () => { a.sitting = 0; a.kneel = 1; }, crouch: () => { a.sitting = 0; a.kneel = .75; a.lean = .35; }, bow: () => a.lean = .6, carry: () => a.stand() }; let said = false;
            return { obj: a.obj, actor: a, update: dt => { K.seen = true; a.update(dt); a.done = true; }, pose(n) { a.kneel = 0; a.lean = 0; (S[n] || S.stand)(); if (n !== "sit" && !a.held) a.arm("both", "hang"); }, /** a real voice: talk("the line", { curve, time }) (voice.js) */
                talk(on, voice) { if (on && (!said || voice)) a.say(typeof on === "string" ? on : "and so we said it to them once more, and nobody answered", voice); if (!on) a.face.say_ = null; said = !!on; }, look: (x, y, z) => a.lookAt = x == null ? null : V(x, y, z), feel: (m, k) => a.feel(m, k),
                hold(t) { if (a.held) a.held.removeFromParent(); a.held = t || null; if (t) { a.hold("R", t, { at: [-.04, -.10, .02], level: true }); a.arm("R", "own", { at: V(-.13, a.k * .98, .30), grip: .7, thumb: .6 }).arm("L", "own", { at: V(.12, a.k * .98, .30), grip: .5, thumb: .5 }); } else { a.hold("R", null); a.arm("both", "hang"); } }, dispose() { a.obj.visible = false; a.hidden = true; if (a.held) a.held.removeFromParent(); a.held = null; } };
        },
        thing(id, d) { return things && things.names.includes(d.look || id) ? things.make(d.look || id) : null; },
        draw(renderer, scene, camera) { if (!L) return renderer.render(scene, camera); L.camera = camera; const p = places.find(q => q.piece && q.piece.root.visible); L.here = p; L.draw(p); },
        end() { L && L.dispose(); L = null; coming = null; things = null; ready.clear(); places.length = 0; K.lightIs = null; },
        /** the stage hands these over before anything is built */
        renderer: null, start(r, s) { K.renderer = { r, s }; return K; },
    }; return K;
}
