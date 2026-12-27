// features/story/egypt/real.js — the scenes of chapter 1 that have their real look: the look session's room, people and lamb in place of the gray ones; the same script, the same spots, the same places to stand (&gray=1 = all gray).
// A scene is real when its name is in chapter.js › real.scenes; what nobody has made yet stands there as a gray figure in the room's own light (look/dress.js).
import * as THREE from "three";
import { lookFor } from "../look/engine.js";
import { tablePiece } from "../table.js";
import { freeUnder } from "../ledger.js";
import { grayPerson } from "../figure.js";
import { THINGS } from "./things.js";
const AT = [-2.37, 0, -2.23], LAMP = [-0.4, 0.96, -6.46], LAMP2 = [-1.0, 0.1, -3.45];      // (the room's file is turned half round: its x' z' = -(x + 2.37), -(z + 2.23); the lamp on the bin, the lamp by the patch)
const FILE = { stone: "pebble" }, HOME = { bowl: [-2.2, -2.7, 0, 0], bundle: [-0.45, -5.9, 0, 0], mold: [-4.5, -1.3, 0, 1.6] };
// (real bodies need more room than gray ones: where somebody stands, and from where the picture is taken, when it isn't the gray scene's)
const SPOTS = { in_door: [-2.98, -7.2, 90, 1.24], sandals_on: [-0.98, -7.05, 90, 0.232], hadas_lamb: [-1.62, -3.95, 300], her_lamb: [-2.77, -3.36, 86] };
const CAMS = { tomorrow: { cam: { from: [-1.75, 1.02, -1.25], at: [-2.5, 0.7, -3.5], fov: 44, up: { from: [-2.2, 1.15, -0.9], fov: 54 } }, bowl: { from: [-0.75, 1.3, -1.3], at: [-2.1, 0.5, -2.7], fov: 46, up: { from: [-0.9, 1.45, -1.0], fov: 54 } }, bundle: { from: [-2.9, 1.28, -4.75], at: [-0.9, 0.7, -6.15], fov: 47, up: { from: [-2.8, 1.45, -3.8], fov: 54 } } } };
const view = (s, C) => (C ? { ...s, cam: C.cam || s.cam, beats: s.beats.map(b => (b.tasks ? { ...b, tasks: b.tasks.map(q => (C[q.id] ? { ...q, cam: C[q.id] } : q)) } : b)) } : s);
export function real(gray, { spots, solids }) {
    const K = lookFor({
        cast: { her: "atara", grandpa: "grandpa", hadas: "hadas", chanan: "chanan", lamb: "lamb" }, babies: { baby: "baby" }, caps: { grandpa: "#efe4cc", chanan: "#e2d3b0" }, beasts: ["lamb"], gaits: { grandpa: "man", hadas: "child", atara: "plain", chanan: "man" }, surf: "surf/egypt", things: "things/egypt", indoor: "#7f90b4", stand: grayPerson, thing: id => THINGS[id](),
        moments: { eg_early: { up: ["#7f93b8", 2.6], low: ["#76809c", 1.2], ground: ["#6b5240", 0.6], glow: ["#000000", 0], fill: ["#c2a184", 0.2], glowDir: [-0.27, 0.76, 0.59], key: ["#000000", 0], keyDir: [0, 1, 0], fog: ["#3a3a55", 0.18], fogD: 0.008, expo: 1.62, lift: [0.007, 0.007, 0.016], gain: [1.03, 1, 0.97], sat: 1.04, con: 1.08 } },
        lights: { early: { a: "eg_early", lamps: [{ at: LAMP, k: 3.6, reach: 5, flicker: 0.7 }, { at: LAMP2, k: 0, reach: 1, flicker: 0, flame: false }, { at: [-2.0, 0.7, -1.75], k: 2.3, reach: 4.2, color: "#ffc58a", flicker: 0.25, flame: false }], aim: [-1.9, 0.5, -4.2], from: [-0.4, 1.22, -6.46] } },
    });
    const room = K.place("house/house", { at: AT, half: true, files: ["row.json"], parts: { bowl: [[-0.55, -0.01, 0.1], [0.2, 0.32, 0.85]], bundle: [[-2.24, -0.03, 3.34], [-1.6, 0.5, 3.985]], mold: [[2.07, 1, -1.3], [2.279, 1.75, -0.55]] }, *more(a) { const T = a.models.row.json, root = new THREE.Group(), r = yield* tablePiece("row.json", "row").build({ ...a, piece: { root } }); freeUnder(root); return { ...r, spots: { ...r.spots, ...spots, ...SPOTS }, solids: solids(T, r) }; } });
    const scenes = Object.fromEntries(Object.entries(gray.script.scenes).map(([k, s]) => [k, view({ ...s, piece: "room" }, CAMS[k])]));
    return { ...gray, isReal: true, script: { ...gray.script, scenes }, pieces: { people: K.people(), room }, lights: { ...gray.lights, ...K.lights }, start: K.start, light: K.light, person: (spec, x) => {
            const p = K.person(spec, x), a = p.actor, G = x.G; if (!a || a.isLamb) return p; const pose = p.pose;
            // her hand goes to what is in the lamb's mouth
            p.pose = n => { pose(n); const l = n === "grab" && G.folk.get("lamb"); if (l && l.p.actor && l.p.actor.mouth) { const m = new THREE.Vector3(); a.arm("R", "reach", { to: () => { l.p.actor.mouth(m); m.x += Math.sin(l.h) * 0.05; m.z += Math.cos(l.h) * 0.05; return m; }, grip: 0.55, thumb: 0.6 }); } }; return p; }, draw: K.draw, end: K.end, look: K, thing: (id, d) => K.thing(id, { ...d, look: FILE[id], home: HOME[id] }) };
}
