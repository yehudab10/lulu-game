// features/story/egypt/real.js — the scenes of chapter 1 that have their real look: the look session's room, people and lamb in place of the gray ones; the same script, the same spots, the same places to stand (&gray=1 = all gray).
// A scene is real when its name is in chapter.js › real.scenes, with the name of its SET (who is there, how it is lit). What nobody has made yet stands there as a gray figure in the room's own light (look/dress.js).
import * as THREE from "three";
import { lookFor } from "../look/engine.js";
import { makeDrilling, HIS, HERS } from "../look/drilling.js";
import { loadStone } from "../look/stone.js";
import { tablePiece } from "../table.js";
import { freeUnder } from "../ledger.js";
import { grayPerson } from "../figure.js";
import { THINGS } from "./things.js";
const AT = [-2.37, 0, -2.23], LAMP = [-0.4, 0.96, -6.46], LAMP2 = [-1.0, 0.1, -3.45], WORK = [-0.95, -4.33];      // (the room's file is turned half round: its x' z' = -(x + 2.37), -(z + 2.23); the lamp on the bin, the lamp by the patch; where the stone is drilled)
const FILE = { stone: "pebble" }, HOME = { bowl: [-2.2, -2.7, 0, 0], bundle: [-0.45, -5.9, 0, 0], mold: [-4.5, -1.3, 0, 1.6] }, CAPS = { grandpa: "#efe4cc", grandpahand: "#efe4cc", chanan: "#e2d3b0" };
/** The hands that drill, in the stage's words: the thing "drill" shows the state of drill.js, "holed" is the stone after it. */
async function drilling(L, ready) {
    const him = ready.get("grandpahand"), her = ready.get("atarahand"), d = await makeDrilling(L, { him, her, at: WORK, facing: -Math.PI / 2 }), s = await loadStone(L.base + "things/new", { soft: L.T.soft, scale: 1.25, top: 0.02 }), drill = new THREE.Group(), holed = new THREE.Group(); holed.add(s.mesh); holed.userData.r = 0.0212; let was = false, over = false;
    drill.userData.show = (D, dt) => { d.show(D, dt); if (D.done && !over) { over = true; d.through(); } }; him.lookAt = her.lookAt = () => d.O; him.onUpdate = dt => { if (over) d.show({ s: 0.5, w: 0, turn: 0, deep: 1, jerk: 0, off: 0 }, dt); };      // (it is through: their hands open, on the stage's own clock)
    return { d, things: { drill, holed }, busy: () => !was || !!drill.parent, draw() { if (drill.parent) was = true; else if (was && d.stone.parent) { d.stone.removeFromParent(); } }, dispose() { s.dispose(); d.dispose(); } };
}
const SETS = {
    dawn: { cast: { her: "atara", grandpa: "grandpa", hadas: "hadas", chanan: "chanan", lamb: "lamb" }, babies: { baby: "baby" },
        moments: { eg_early: { up: ["#7f93b8", 2.6], low: ["#76809c", 1.2], ground: ["#6b5240", 0.6], glow: ["#000000", 0], fill: ["#c2a184", 0.2], glowDir: [-0.27, 0.76, 0.59], key: ["#000000", 0], keyDir: [0, 1, 0], fog: ["#3a3a55", 0.18], fogD: 0.008, expo: 1.62, lift: [0.007, 0.007, 0.016], gain: [1.03, 1, 0.97], sat: 1.04, con: 1.08 } },
        lights: { early: { a: "eg_early", lamps: [{ at: LAMP, k: 3.6, reach: 5, flicker: 0.7 }, { at: LAMP2, k: 0, reach: 1, flicker: 0, flame: false }, { at: [-2.0, 0.7, -1.75], k: 2.3, reach: 4.2, color: "#ffc58a", flicker: 0.25, flame: false }], aim: [-1.9, 0.5, -4.2], from: [-0.4, 1.22, -6.46] } } },
    // (noon inside: no oil lamp, so the light baked for it stays dark: fit; the first two lamps are the ones the room was baked with, the others reach what they see; the sun is on the street; what comes in is white, what the floor throws back is warm)
    drill: { cast: { her: "atarahand", grandpa: "grandpahand", hadas: "hadas", lamb: "lamb" }, extra: drilling, indoor: "#1a1612",
        moments: { eg_noonin: { up: ["#cfd8e6", 0.9], low: ["#d2bd9c", 0.75], ground: ["#a98d66", 0.45], glow: ["#000000", 0], fill: ["#d8cdb8", 0.1], glowDir: [0, 1, 0], key: ["#000000", 0], keyDir: [0, 1, 0], fog: ["#8a7a66", 0.1], fogD: 0.006, expo: 1.22, lift: [0.006, 0.006, 0.01], gain: [1.02, 1, 0.98], sat: 1, con: 1.06 } },
        lights: { morning: { a: "eg_noonin", fit: 0.07, day: 24, lamps: [{ at: [-0.82, 1.35, -2.58], color: "#fff1dc", k: 6.5, reach: 7, flicker: 0, flame: false, shadow: true }, { at: LAMP2, k: 0, reach: 1, flicker: 0, flame: false }, { at: [-1.3, 1.5, -1.9], color: "#fff1dc", k: 9, reach: 9, flicker: 0, flame: false }, { at: [-0.37, 0.75, -5.43], color: "#ffd9a8", k: 1, reach: 4, flicker: 0, flame: false }], aim: [WORK[0], 0.03, WORK[1]] } } },
};
// (real bodies need more room than gray ones: where somebody stands, and from where the picture is taken, when it isn't the gray scene's. seq = the cameras of its beats, in their order)
const SPOTS = { in_door: [-2.98, -7.2, 90, 1.24], sandals_on: [-0.98, -7.05, 90, 0.232], hadas_lamb: [-1.62, -3.95, 300], her_lamb: [-2.77, -3.36, 86], drill_grandpa: [WORK[0] + HIS, WORK[1], 270], drill_atara: [WORK[0] - HERS, WORK[1], 90], work: [...WORK, 0, 0.046], watch: [-0.98, -5.2, 5], lamb_dust: [-2.2, -4.9, 70] };
const CAMS = {
    tomorrow: { cam: { from: [-1.75, 1.02, -1.25], at: [-2.5, 0.7, -3.5], fov: 44, up: { from: [-2.2, 1.15, -0.9], fov: 54 } }, bowl: { from: [-0.75, 1.3, -1.3], at: [-2.1, 0.5, -2.7], fov: 46, up: { from: [-0.9, 1.45, -1.0], fov: 54 } }, bundle: { from: [-2.9, 1.28, -4.75], at: [-0.9, 0.7, -6.15], fov: 47, up: { from: [-2.8, 1.45, -3.8], fov: 54 } } },
    asking: { cam: { from: [-1.22, 0.92, -2.6], at: [-0.97, 0.5, -4.31], fov: 46, up: { from: [-1.2, 0.95, -2.3], fov: 54 } }, seq: [{ from: [-1.22, 1.12, -3.2], at: [-0.99, 0.14, -4.31], fov: 30, up: { from: [-1.22, 1.2, -3.1], fov: 40 } }, { from: [-1.3, 0.62, -3.5], at: [-0.66, 0.72, -4.34], fov: 40 }, { from: [-1.24, 0.56, -3.86], at: [-0.94, 0.07, -4.33], fov: 26 }, { from: [-1.35, 0.72, -3.6], at: [-0.66, 0.7, -4.34], fov: 38 }, { from: [-1.22, 0.5, -3.95], at: [-0.95, 0.05, -4.33], fov: 28 }] },
};
const view = (s, C) => { if (!C) return s; const seq = [...(C.seq || [])], cam = c => (c === "free" || !seq.length ? c : seq.shift()); return { ...s, cam: C.cam || s.cam, beats: s.beats.map(b => (b.tasks ? { ...b, tasks: b.tasks.map(q => (C[q.id] ? { ...q, cam: C[q.id] } : q)) } : b.cam ? { ...b, cam: cam(b.cam) } : b.drill ? { ...b, cams: b.cams.map(([q, c]) => [q, cam(c)]) } : b)) }; };
export function real(gray, set, { spots, solids }) {
    let busy = () => false; const S = SETS[set], K = lookFor({ beasts: ["lamb"], gaits: { grandpa: "man", grandpahand: "man", hadas: "child", atara: "plain", chanan: "man" }, surf: "surf/egypt", things: "things/egypt", indoor: "#7f90b4", caps: CAPS, stand: grayPerson, thing: id => THINGS[id](), ...S, extra: S.extra ? async (l, r) => { const x = await S.extra(l, r); busy = x.busy || busy; K.close = x; return x; } : null });
    const room = K.place("house/house", { at: AT, half: true, files: ["row.json"], parts: { bowl: [[-0.55, -0.01, 0.1], [0.2, 0.32, 0.85]], bundle: [[-2.24, -0.03, 3.34], [-1.6, 0.5, 3.985]], mold: [[2.07, 1, -1.3], [2.279, 1.75, -0.55]] }, *more(a) { const T = a.models.row.json, root = new THREE.Group(), r = yield* tablePiece("row.json", "row").build({ ...a, piece: { root } }); freeUnder(root); return { ...r, spots: { ...r.spots, ...spots, ...SPOTS }, solids: solids(T, r) }; } });
    const scenes = Object.fromEntries(Object.entries(gray.script.scenes).map(([k, s]) => [k, view({ ...s, piece: "room" }, CAMS[k])]));
    return { ...gray, isReal: set, script: { ...gray.script, scenes }, pieces: { people: K.people(), room }, lights: { ...gray.lights, ...K.lights }, start: K.start, light: K.light, person: (spec, x) => {
            const p = K.person(spec, x), a = p.actor, G = x.G; if (!a || a.isLamb) return p; const pose = p.pose, tool = S.extra && (spec.id === "her" || spec.id === "grandpa");
            // her hand goes to what is in the lamb's mouth · whoever has the bow or the stone in both hands takes no other pose
            if (tool) { const hold = p.hold; p.hold = t => { if (!busy()) hold(t); }; } p.pose = n => { if (tool && busy()) return; pose(n); const l = n === "grab" && G.folk.get("lamb"); if (l && l.p.actor && l.p.actor.mouth) { const m = new THREE.Vector3(); a.arm("R", "reach", { to: () => { l.p.actor.mouth(m); m.x += Math.sin(l.h) * 0.05; m.z += Math.cos(l.h) * 0.05; return m; }, grip: 0.55, thumb: 0.6 }); } }; return p; }, draw: K.draw, end: K.end, look: K, thing: (id, d) => K.thing(id, { ...d, look: FILE[id], home: HOME[id] }) };
}
