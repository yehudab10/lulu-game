// features/story/jerusalem/real.js — the scenes of chapter 2 that have their real look, set by set: the baker's house as it was built and baked (3d/blender/story/bakery.py, the table's own measures), in the look's light; the same script,
// the same spots, the same walls to bump into. Who and what nobody has made yet stands there as a gray figure in that light. A scene is real when its name is in chapter.js › real.scenes, with the name of its SET.
import * as THREE from "three";
import { lookFor } from "../look/engine.js";
import { U } from "../look/light.js";
import { freeUnder } from "../ledger.js";
import { again } from "../net.js";
import { somebody } from "./folk.js";
import { THINGS, loaf } from "./things.js";
const OVEN = [1.35, 0.02, -3.45], LAMP = [9.95, 0.17, -3.45];          // (the two lamps the house was baked with: the embers, the clay lamp on the paving)
const DARK = { at: OVEN, k: 0, reach: 1, flicker: 0, flame: false }, HILL = [0.66, 0.17, -0.73];
/** who has a real body already (the look session's files, assets/story/people); everybody else stands there as a gray figure in the room's light. young: scenes of the good year, old: nine years later */
export const PEOPLE = { young: { her: "shappira", father: "father", mother: "mother", miriam: "miriam", elazar: "elazar", shimon: "shimon", potter: "shimonpots", maid: "maid" }, old: { grown: "shappira17", yose: "yose", mama: "mama", miri: "miriam18", tall: "elazar25", oldshimon: "shimonold", oldman: "oldman" } }, GAITS = { shappira: "child", miriam: "child", father: "man", mother: "plain", yose: "child", elazar: "man", mama: "plain", miriam18: "plain", shimon: "man", shimonpots: "man", elazar25: "man", shimonold: "man", oldman: "man", maid: "plain", shappira17: "plain" };
/** old Shimon from behind, in lamplight: his gray hair has to stand out from what he wears */
const DYES = { shimonold: { main: "#6e5f52" } };
/** seen from some metres away only: the potter through the window, the maid at the big house. The coarse body, without the picture of its folds */
const FAR = ["shimonpots", "maid"];
/** What their day has left on them, scene by scene (places/2-jerusalem/people.md): hands up to the elbow [color, how much, oil]: flour, oil from the lamps, soot; heads: a cloth wound round the head */
const FLOUR = ["#e9dfca", 0.8], OIL = ["#000", 0, 0.9], HANDS = { flour: { her: FLOUR }, bread: { her: FLOUR }, yard: { elazar: OIL }, lamps: { elazar: OIL }, loaf: { tall: ["#1c1816", 0.92] } }, HEADS = { elazar: { tall: "cloth" }, thin: { grown: "cloth", oldman: "cloth" } };
// (scene 9: Mother tears her dress in the courtyard, Shappira hers on the roof; Miriam's is torn when one sees her again. It stays so to the end; Yose's shirt stays whole.) Over it: Father's mantle in the sukkah, Mother's cloak on whoever goes
const LAST = ["after", "nine", "lid", "below", "hollow", "field", "morning"], TORN = { mama: ["loaf", "ground", ...LAST], grown: LAST, miri: LAST }, GOES = { grown: "cloak", miri: "cloak" }, OVER = { lamps: { father: "mantle" }, below: GOES, hollow: GOES, field: GOES, morning: GOES };
const worn = (scene, id, p, facts = {}) => { const a = p.actor; if (!a || !a.p) return p; const h = (HANDS[scene] || {})[id]; if (a.p.hands && (h || a.stained)) { a.p.hands(...(h || [null])); a.stained = !!h; }          /* (the potter's clay is his own) */ if (a.p.head) a.p.head((HEADS[scene] || {})[id] || null); const torn = (TORN[id] || []).includes(scene) || !!facts["torn_" + id]; if (a.p.tear && (torn || a.torn)) { a.p.tear(torn ? 1 : 0); a.torn = torn; } const over = (OVER[scene] || {})[id] || null; if (a.p.over && (over || a.p.overName)) a.p.over(over); return p; };
/** Of these people, those who are in the scenes of this set: nobody else is fetched (0.4 to 0.8 MB each, and room on the card). Who is only heard, or hidden from a picture, isn't in it. */
export function inSet(script, scenes, set, people) {
    const out = new Set(["her"]), walk = q => { if (typeof q === "string") out.add(q); else if (Array.isArray(q)) q.forEach(walk); else if (q && typeof q === "object") for (const k in q) { if (k === "say" || k === "hide") continue; out.add(k); walk(q[k]); } };
    for (const id in scenes) if (scenes[id] === set) walk(script.scenes[id]); return Object.fromEntries(Object.entries(people).filter(([k]) => out.has(k)));
}
/** open: which of the two bakes ("good": door and shutter open; "shut") · indoor: the color behind the gaps, null = the sky */
const SETS = {
    // before sunrise: the only light is in the floor, and a little blue where the door is
    oven: { open: "good", littles: { baby: ["yose1", 1], babe: ["yose1", 0] }, indoor: "#4d5a86",
        moments: { je_oven: { up: ["#8f9fd6", 1.0], low: ["#7480ab", 0.62], ground: ["#6a5444", 0.4], glow: ["#000000", 0], glowDir: HILL, key: ["#000000", 0], keyDir: [0, 1, 0], fill: ["#c99468", 0.16], fog: ["#7a5a48", 0.14], fogD: 0.008, expo: 1.42, lift: [0.007, 0.006, 0.012], gain: [1.02, 1, 0.98], sat: 0.98, con: 1.05 } },
        lights: { oven: { a: "je_oven", fit: 0.9, lamps: [{ at: OVEN, color: "#ff8a3e", k: 8, reach: 9, flicker: 0.5, flame: false, shadow: true }, { at: LAMP, k: 0, reach: 1, flicker: 0, flame: false }, { at: [4.4, 1.9, -2.2], color: "#ffcf9c", k: 3.2, reach: 5, flicker: 0.1, flame: false }], aim: [2.4, 0.9, -3.3], from: [1.35, 0.42, -3.45] } } },
    // morning: the shutter is up, the lane is bright, and what comes in is white; the oven goes on glowing in its corner
    day: { open: "good", indoor: null,
        moments: { je_day: { up: ["#a9bfdf", 1.15], low: ["#d9ccb2", 0.95], ground: ["#b8a27e", 0.65], glow: ["#000000", 0], glowDir: HILL, key: ["#ffe0b0", 3.1], keyDir: [0.72, 0.5, 0.48], fill: ["#d8c4a4", 0.16], fog: ["#cfc6b4", 0.5], fogD: 0.005, expo: 1.08, lift: [0.006, 0.006, 0.009], gain: [1.02, 1, 0.98], sat: 1, con: 1.05 } },
        lights: { opening: { a: "je_day", fit: 0.8, day: 2.8, span: 9, lamps: [{ at: OVEN, color: "#ff8a3e", k: 3.4, reach: 8, flicker: 0.5, flame: false }, { ...DARK, at: LAMP }, { at: [4.3, 1.9, -2.3], color: "#ffe6c4", k: 5.2, reach: 7, flicker: 0, flame: false }, { at: [3.7, 1.9, 6.2], color: "#ffe2bc", k: 4.6, reach: 6, flicker: 0, flame: false }] } } },
    // the night of the lamps: one clay lamp on the ground, and then the light comes down the wall
    yard: { littles: { babe: ["yose1", 0] }, open: "good", indoor: null, fall: true,
        moments: { je_yard: { up: ["#33467c", 0.50], low: ["#28365e", 0.36], ground: ["#33292a", 0.3], glow: ["#ffac52", 1.5], glowDir: HILL, key: ["#8ea6e8", 0.10], keyDir: [-0.3, 0.75, 0.55], fill: ["#8fa0cc", 0.12], fog: ["#182038", 0.3], fogD: 0.01, expo: 1.42, lift: [0.006, 0.007, 0.018], gain: [1.02, 1, 0.98], sat: 0.98, con: 1.05 },
            je_ashen: { up: ["#9aa4b8", 0.62], low: ["#828a9c", 0.42], ground: ["#5a544e", 0.3], glow: ["#ffb057", 2.0], glowDir: HILL, key: ["#aab6d0", 0.25], keyDir: [-0.45, 0.7, 0.5], fill: ["#a4acc0", 0.12], fog: ["#6c7484", 0.3], fogD: 0.01, expo: 1.25, lift: [0.006, 0.007, 0.014], gain: [1, 1, 1], sat: 0.85, con: 1.04 } },
        lights: Object.fromEntries([["night", 1], ["glow", 1], ["ashen", 0]].map(([k, on]) => [k, { a: k === "ashen" ? "je_ashen" : "je_yard", fit: 0.8, lamps: [DARK, on ? { at: LAMP, color: "#ffb25e", k: 2.6, reach: 4.5, flicker: 0.6 } : { ...DARK, at: LAMP }] }])) },
    // nine years later: the same house, wiped and cold. No warm color, and light only through the crack of the door; at night a blue that's lifted far above the truth; in one night the embers once more
    siege: { open: "shut", indoor: null, still: true,
        moments: {
            je_dark: { up: ["#6c7690", 0.9], low: ["#5c647a", 0.6], ground: ["#4a4a4c", 0.4], glow: ["#000000", 0], glowDir: HILL, key: ["#000000", 0], keyDir: [0, 1, 0], fill: ["#8088a0", 0.13], fog: ["#3a3e48", 0.15], fogD: 0.01, expo: 1.3, lift: [0.008, 0.008, 0.011], gain: [1, 1, 1], sat: 0.7, con: 1.04 },
            je_shut: { up: ["#f2ead6", 2.6], low: ["#cfc8b6", 1.5], ground: ["#a59a84", 0.9], glow: ["#000000", 0], glowDir: HILL, key: ["#000000", 0], keyDir: [0, 1, 0], fill: ["#a8a698", 0.13], fog: ["#8c8878", 0.2], fogD: 0.01, expo: 1.28, lift: [0.007, 0.007, 0.008], gain: [1, 1, 0.99], sat: 0.72, con: 1.06 },
            je_jar: { up: ["#8aa0dc", 1.0], low: ["#6c80b8", 0.66], ground: ["#4a5068", 0.4], glow: ["#000000", 0], glowDir: HILL, key: ["#93a8e4", 0.35], keyDir: [0.62, 0.6, 0.5], fill: ["#7f92cc", 0.17], fog: ["#2c3758", 0.2], fogD: 0.012, expo: 1.5, lift: [0.007, 0.009, 0.018], gain: [1, 1, 1], sat: 0.85, con: 1.05 },
            je_embers: { up: ["#7a5f4c", 0.62], low: ["#6a5242", 0.42], ground: ["#54402f", 0.3], glow: ["#ffa94e", 1.3], glowDir: HILL, key: ["#000000", 0], keyDir: [0, 1, 0], fill: ["#c08a5c", 0.13], fog: ["#5c4230", 0.18], fogD: 0.01, expo: 1.4, lift: [0.007, 0.006, 0.01], gain: [1.02, 1, 0.98], sat: 0.96, con: 1.06 },
            je_room: { up: ["#5a5a70", 0.5], low: ["#544c50", 0.34], ground: ["#463a32", 0.3], glow: ["#000000", 0], glowDir: HILL, key: ["#000000", 0], keyDir: [0, 1, 0], fill: ["#b08a66", 0.13], fog: ["#3a2e2a", 0.18], fogD: 0.01, expo: 1.45, lift: [0.007, 0.006, 0.01], gain: [1.02, 1, 0.98], sat: 0.95, con: 1.05 } },
        lights: {
            dark: { a: "je_dark", day: 5, lamps: [DARK, { ...DARK, at: LAMP }, { at: [4.6, 2.2, -2.6], color: "#8c96b4", k: 1.6, reach: 6, flicker: 0, flame: false }] },
            shut: { a: "je_shut", day: 7, lamps: [DARK, { ...DARK, at: LAMP }, { at: [1.95, 1.3, -1.0], color: "#fff2d4", k: 3.4, reach: 5, flicker: 0, flame: false }, { at: [4.4, 2.3, -3.2], color: "#cfcab8", k: 1.3, reach: 6, flicker: 0, flame: false }] },
            jar: { a: "je_jar", day: 2.2, lamps: [DARK, { ...DARK, at: LAMP }, { at: [1.9, 1.7, -0.9], color: "#a9bcf0", k: 4.2, reach: 7, flicker: 0, flame: false }, { at: [6.4, 1.7, -3.9], color: "#9fb2ea", k: 3.4, reach: 6, flicker: 0, flame: false }] },
            embers: { a: "je_embers", fit: 0.9, day: 3, lamps: [{ at: OVEN, color: "#ff8038", k: 5.4, reach: 8, flicker: 0.5, flame: false, shadow: true }, { ...DARK, at: LAMP }, { at: [6.3, 1.7, -3.9], color: "#ffb35c", k: 3.0, reach: 5, flicker: 0.1, flame: false }, { at: [3.9, 2.0, -2.9], color: "#d99a66", k: 1.4, reach: 5, flicker: 0, flame: false }], aim: [2.4, 0.9, -3.3], from: [1.35, 0.42, -3.45] },
            room: { a: "je_room", day: 3, lamps: [DARK, { ...DARK, at: LAMP }, { at: [3.62, 0.79, 5.95], color: "#ffb25e", k: 5.0, reach: 6, flicker: 0.4 }, { at: [3.2, 1.9, 7.4], color: "#ffb468", k: 1.6, reach: 5, flicker: 0, flame: false }] } } },
    // the same wall, the same light, line for line as in the night of the lamps. No lamp, no sieve at first, and nobody has lit it
    lit: { open: "shut", like: "yard" },
    // last of that night: from high above, where one sees every courtyard. The same light stands in each of them
    above: { open: "shut", indoor: "#120d12", fall: true, still: true, above: true,
        moments: { je_above: { up: ["#4a4a6c", 0.55], low: ["#5a4238", 0.4], ground: ["#3c2a20", 0.3], glow: ["#ff9c44", 1.7], glowDir: HILL, key: ["#ff9446", 1.15], keyDir: [0.62, 0.36, -0.70], fill: ["#a07858", 0.10], fog: ["#3a2018", 0.55], fogD: 0.012, expo: 1.3, lift: [0.006, 0.005, 0.01], gain: [1.03, 1, 0.97], sat: 1, con: 1.08 } },
        lights: { abovel: { a: "je_above", fit: 0.8, span: 16, lamps: [DARK, { ...DARK, at: LAMP }, { at: [11.4, 2.6, -5.4], color: "#ffa858", k: 5, reach: 7, flicker: 0.05, flame: false }], aim: [10, 0, -5] } } },
};
SETS.lit = { ...SETS.yard, ...SETS.lit, lights: Object.fromEntries(Object.entries(SETS.yard.lights).map(([k, l]) => [k, { ...l, lamps: [DARK, { ...DARK, at: LAMP }] }])) };
SETS.day.lights.day = { ...SETS.day.lights.opening };          // (the same morning, seen from the lane)
/** Outside the house the places are the graphics session's (look/town.js, look/below.js): they bring their own stone and their own finished colors. Here is only the same light once more, for whoever walks in them.
 *  piece: which of the gray map's pieces · from: its light → LIGHT's row in look/town.js, or its own numbers */
const lin = c => [new THREE.Color().setRGB(c[0], c[1], c[2], THREE.LinearSRGBColorSpace), 1], like = (L, { up = 1, key = 1, fill = 0.08, sat = 1, expo = 1.25 } = {}) => ({ up: lin(L.up.map(x => x * up)), low: lin(L.low.map(x => x * up)), ground: lin(L.back.map(x => x * up)), glow: ["#000000", 0], glowDir: [0, 1, 0], key: lin(L.key.map(x => x * key)), keyDir: L.dir, fill: lin(L.low.map(x => x * fill)), fog: lin(L.haze), fogD: L.thick, expo, lift: [0.004, 0.004, 0.006], gain: [1, 1, 1], sat, con: 1.02 });
const glowing = (gray, k = 1.1) => gray.lamps.map(l => ({ at: l.at, color: l.color, k: l.i * k, reach: l.range, flicker: l.flicker || 0, flame: false }));
const own = (g, k = 1) => ({ up: [g.hemi[0], g.hemi[2] * 0.62 * k], low: [g.hemi[0], g.hemi[2] * 0.42 * k], ground: [g.hemi[1], g.hemi[2] * 0.5 * k], glow: ["#000000", 0], glowDir: [0, 1, 0], key: [g.sun[0], g.sun[1] * 1.1], keyDir: g.sun[2], fill: [g.hemi[0], 0.05], fog: [g.sky, 0.3], fogD: 0.004, expo: g.exposure, lift: [0.004, 0.004, 0.006], gain: [1, 1, 1], sat: 1, con: 1.04 });
const OUTSIDE = {
    top: { piece: "roof", good: true, littles: { babe: ["yose1", 0] }, lights: { blue: L => like(L.sunrise, { key: 0.12, up: 1.5 }), sunrise: L => like(L.sunrise), ...Object.fromEntries([["lamps", 1], ["lamps2", 0.75], ["lamps3", 0.5], ["lamps4", 0.3]].map(([k, q]) => [k, L => like(L.night, { key: 0.5 + 1.4 * q, up: 2.4 })])) } },
    fire: { piece: "roof", lights: { burning: L => like(L.burning, { key: 1.6, up: 4 }) } },
    lane: { piece: "way", good: true, shod: true, lights: { day: L => like(L.day, { up: 1.7, fill: 0.2 }) } },
    dust: { piece: "way", shod: true, lights: { dust: L => like(L.dust, { up: 1.35, fill: 0.15 }) } },
    below: { piece: "under", lights: { cellar: 0, drain: 0, out0: 0, lidl: 0 } },
    hollow: { piece: "bank", lights: { out: 0 } },
    field: { piece: "field", lights: { field: 0, first: 0 } },
};
/** HAR HABAYIS (jerusalem2/mount.js, scenes 5 and 6): the place, its light, its thousands and its picture are look/mount.js; the few with a name stand in it, in the same light. */
const HILLS = { hill: { piece: "mount", night: false, lights: ["hillday", "hillgold", "hilldark"], shod: ["up"], littles: { babe: ["yose1", 0] } }, hillnight: { piece: "night", night: true, lights: ["hillnight"], shod: [], littles: { babe: ["yose1", 0] } } };
async function onTheMount(gray, set) {
    const S = HILLS[set], { dressed, drawMount } = await again(() => import("../mountwalk/dressed.js")), moments = {}, lights = {}; for (const k of S.lights) { const g = { lamps: [], exposure: 1, ...gray.lights[k] }; moments["jo_" + k] = own(g); lights[k] = { a: "jo_" + k, span: 9, behind: g.sky, lamps: S.night ? [] : glowing(g, 0.6) }; }
    const K = lookFor({ cast: inSet(gray.script, gray.real.scenes, set, PEOPLE.young), gaits: GAITS, dyes: DYES, surf: "surf/jerusalem", things: null, littles: S.littles, stand: somebody, thing: id => THINGS[id](), indoor: "#808080", flat: true, moments, lights }), dark = () => K.lightIs === "hilldark"; let lit = null;
    const paint = (s, c) => { const root = s.children.find(o => o.visible && o.userData.mount), q = root && root.userData.mount; if (q && lit !== K.lightIs + root.id) { lit = K.lightIs + root.id; if (!dark()) q.m.moment(); } s.background = null; drawMount(K.renderer.r, s, c); };
    return { ...gray, isReal: set, script: here(gray.script, S.piece), pieces: { people: K.people(undefined, { far: FAR }), [S.piece]: K.plain(dressed(S.night, { files: ["../mountwalk/mount.json"] }), { lamps: 0 }) }, start: K.start, light: K.light,
        person: (spec, x) => { const p = K.person(spec, x), at = x && x.G && x.G.sceneIs; if (p.actor && p.shoes) p.shoes(S.shod.includes(at)); return worn(at, spec.id, p, x && x.G && x.G.facts); }, thing: (id, d) => K.thing(id, d), crowd: null, draw(r, s, c) { if (K.look) { for (const o of ["sky", "dust", "smoke", "flames"]) if (K.look[o]) K.look[o].visible = false; K.look.paint = paint; } r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; K.draw(r, s, c); }, end: K.end, look: K };
}
/** The script as this look can show it: the next scene's piece is fetched ahead only when it belongs to the same look */
const here = (script, piece) => ({ ...script, scenes: Object.fromEntries(Object.entries(script.scenes).map(([k, q]) => [k, q.next && q.next !== piece ? { ...q, next: undefined } : q])) });
function outside(gray, set, LIGHT) {
    const S = OUTSIDE[set], moments = {}, lights = {}; for (const k in S.lights) { const f = S.lights[k], g = { lamps: [], exposure: 1, ...gray.lights[k] }; moments["jo_" + k] = f ? f(LIGHT) : own(g); lights[k] = { a: "jo_" + k, span: 9, behind: g.sky, lamps: glowing(g) }; }
    const K = lookFor({ cast: inSet(gray.script, gray.real.scenes, set, S.good ? PEOPLE.young : PEOPLE.old), gaits: GAITS, dyes: DYES, surf: "surf/jerusalem", things: null, littles: S.littles, stand: somebody, thing: id => THINGS[id](), indoor: "#808080", flat: true, moments, lights });
    // (the stage's own lights stay: the places below ground are lit by them; and the background goes on being the stage's sky)
    return { ...gray, isReal: set, script: here(gray.script, S.piece), pieces: { people: K.people(undefined, { far: FAR }), [S.piece]: K.plain(gray.pieces[S.piece], { lamps: 0.35 }) }, start: K.start, light: id => { const bg = K.renderer && K.renderer.s.background; K.light(id); if (bg && K.look) K.renderer.s.background = bg; },
        person: (spec, x) => { const p = K.person(spec, x), a = p.actor; if (a && p.shoes) p.shoes(!!S.shod); return worn(x && x.G && x.G.sceneIs, spec.id, p, x && x.G && x.G.facts); }, thing: (id, d) => K.thing(id, d), crowd: d => { const c = gray.crowd(d); K.dress(c.obj); return c; }, draw(r, s, c) { if (K.look) K.look.dust.visible = false; r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; K.draw(r, s, c); }, end: K.end, look: K };
}
/** Loaves and salt, in place of the table's little boxes: { id: [set, object] } */
function small() {
    const M = (g, c, skin = "") => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c })); m.material.userData.skin = skin; m.castShadow = true; return m; }, out = {}, put = (set, o, x, y, z) => { (out[set] = out[set] || new THREE.Group()).add(o); o.position.set(x, y, z); return o; };
    for (let i = 0; i < 5; i++) { const o = M(loaf(0.145, 0.055, i * 2 + 1), ["#b98a52", "#c2935a", "#ad7d47", "#bd8f58", "#b4844c"][i], "bread"); o.rotation.y = i * 1.3; put("good", o, 3.24 + i * 0.36, 0.966, -1.015 + 0.012 * Math.sin(i * 4)); }
    const salt = M(new THREE.SphereGeometry(0.085, 20, 10), "#f2f0ea"); salt.scale.y = 0.35; put("salt", salt, 5.35, 0.99, -1.02); const s2 = M(new THREE.SphereGeometry(0.085, 20, 10), "#f2f0ea"); s2.scale.y = 0.35; put("eat", s2, 10.05, 0.05, -4.62);
    // the line: the bright lane through the crack of the door, and its shine on the floor (its color is the hour's: LINE)
    const L = (g, o = 1) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: o < 1, opacity: o })); put("shut", L(new THREE.PlaneGeometry(0.10, 2.04).rotateY(Math.PI)), 1.945, 1.03, -0.36); put("shut", L(new THREE.PlaneGeometry(0.12, 3.0).rotateX(-Math.PI / 2), 0.55), 1.95, 0.02, -1.95); return out;
}
/** The town from above, out of the table's set `above` (t… = a house, y… = its courtyard): roofs with a low edge, and in the middle of each a courtyard, deep down, its walls gold on the side the light falls on */
function town(parts, near) {
    const g = new THREE.Group(), geo = { lane: [], roof: [], wall: [], gold: [], floor: [] }, box = (k, x0, x1, y0, y1, z0, z1) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); geo[k].push(b); }, by = Object.fromEntries(parts.map(p => [p.id, p])); let n = 0;
    for (const t of parts) { if (!/^t[-\d]/.test(t.id)) continue; const y = by["y" + t.id.slice(1)]; if (!y) continue; const j = Math.sin(++n * 12.9) * 0.5, X0 = t.x - t.w / 2, X1 = t.x + t.w / 2, Z0 = t.z - t.d / 2, Z1 = t.z + t.d / 2, top = t.y + t.h + j * 0.7, a = y.x - y.w / 2 + j * 0.8, b = y.x + y.w / 2 + j * 0.8, c = y.z - y.d / 2 - j, d = y.z + y.d / 2 - j, low = top - 3.4, e = 0.32, h = 0.75;
        for (const [x0, x1, z0, z1] of [[X0, a, Z0, Z1], [b, X1, Z0, Z1], [a, b, Z0, c], [a, b, d, Z1]]) box("roof", x0, x1, top - 5, top, z0, z1);
        for (const [x0, x1, z0, z1] of [[X0, X1, Z0, Z0 + e], [X0, X1, Z1 - e, Z1], [X0, X0 + e, Z0, Z1], [X1 - e, X1, Z0, Z1]]) box("wall", x0, x1, top, top + h, z0, z1); /* (one room more on some roofs) */ if (n % 3 === 0) box("wall", X0 + 0.5, X0 + 3.4, top, top + 2.3, Z1 - 3.6, Z1 - 0.5);
        box("floor", a, b, low - 0.2, low, c, d); box("gold", a, a + 0.05, low + 0.9, top, c, d); box("gold", a, b, low + 1.3, top, d - 0.05, d); }
    // (the roofs close by, on the houses that are baked; and the lanes between them)
    for (const b of near) { const X0 = b.x - b.w / 2, X1 = b.x + b.w / 2, Z0 = b.z - b.d / 2, Z1 = b.z + b.d / 2, y = b.h; box("roof", X0, X1, y - 0.1, y + 0.03, Z0, Z1); for (const [x0, x1, z0, z1] of [[X0, X1, Z0, Z0 + 0.28], [X0, X1, Z1 - 0.28, Z1], [X0, X0 + 0.28, Z0, Z1], [X1 - 0.28, X1, Z0, Z1]]) box("wall", x0, x1, y, y + 0.5, z0, z1); }
    box("lane", -60, 75, -9.2, -9, -70, 60);
    const M = { lane: ["#5a4632", "plaster"], roof: ["#8f7b5c", "plaster"], wall: ["#a08a68", "plaster"], gold: ["#e8a04c", ""], floor: ["#a55a22", ""] }; for (const k in geo) { let i = 0; const P = [], N = []; for (const b of geo[k]) { const q = b.toNonIndexed(); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); b.dispose(); q.dispose(); i++; } if (!i) continue; const f = new THREE.BufferGeometry(); f.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); f.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); const lit = k === "gold" || k === "floor", m = new THREE.Mesh(f, lit ? new THREE.MeshBasicMaterial({ color: M[k][0] }) : new THREE.MeshStandardMaterial({ color: M[k][0] })); m.material.userData.skin = M[k][1]; m.castShadow = !lit; g.add(m); }
    return g;
}
const LINE = { shut: "#fff6e2", jar: "#6f84bd", dark: "#4c5670", embers: "#7a5a3c", room: "#4a4038" };
export async function real(gray, set) {
    if (HILLS[set]) return onTheMount(gray, set);
    if (OUTSIDE[set]) return outside(gray, set, (await again(() => import("../look/town.js"))).LIGHT);
    const S = SETS[set], CAST = inSet(gray.script, gray.real.scenes, set, S.open === "good" ? PEOPLE.young : PEOPLE.old), home = gray.pieces.home; let now = null, wash = null, sets = null, glow = null;
    const K = lookFor({ cast: CAST, gaits: GAITS, dyes: DYES, surf: "surf/jerusalem", things: null, stand: somebody, thing: id => THINGS[id](), ...S });
    const room = K.place(`jerusalem/home/bakery_${S.open}`, { files: home.files, *more(a) {
        const root = new THREE.Group(), r = yield* home.build({ ...a, piece: { root } }); wash = root.getObjectByName("wash").material.uniforms.k; const ash = root.getObjectByName("ash"); if (ash) a.piece.root.add(ash); freeUnder(root);          // (places, walls and what the facts do are the gray house's; what one sees isn't)
        sets = small(); if (S.above) { const w = town(a.models.town.json.sets.above.parts, a.models.town.json.blocks.filter(b => b.piece === "home" && b.kind === "house")); a.piece.root.add(w); K.dress(w); } for (const k in sets) { a.piece.root.add(sets[k]); K.dress(sets[k]); } return { ...r, update(dt, G) { r.update(dt, G); now = G; } };
    } });
    /** the light on the courtyard wall: from the top edge down, in six seconds, to a metre above the ground; and what falls on people grows with it */
    const sync = () => { if (K.look && (S.fall || S.still)) K.look.dust.visible = false; /* (out of doors, and nobody has raised any) */ if (now) for (const k in sets) sets[k].visible = !!(now.facts["set_" + k] ?? (k === "salt" ? 1 : 0)); if (sets && now) sets.good.children[2].visible = !now.things.has("half1"); /* (between the loaves there is room for one half) */ if (sets && sets.shut.visible) for (const m of sets.shut.children) m.material.color.set(LINE[K.lightIs] || "#5a5248"); if (!S.fall) { U.uFall.value.set(-99, 1); return; } const k = S.above ? 1 : wash ? wash.value : 0, g = Math.max(0.0001, k * k * (3 - 2 * k)); if (!glow || glow.id !== K.lightIs) glow = { id: K.lightIs, c: new THREE.Color(...[S.moments[S.lights[K.lightIs || Object.keys(S.lights)[0]].a].glow].map(([h, n]) => new THREE.Color(h).multiplyScalar(n)).flatMap(c => [c.r, c.g, c.b])) }; U.uGlow.value.copy(glow.c).multiplyScalar(g); U.uFall.value.set(4.4 - 5.4 * k, k > 0 ? 1 / g : 0); };
    return { ...gray, isReal: set, script: here(gray.script, "home"), pieces: { people: K.people(undefined, { far: FAR }), home: room }, lights: { ...gray.lights, ...K.lights }, start: K.start, light: K.light, person: (spec, x) => { now = x && x.G || now; return worn(now && now.sceneIs, spec.id, K.person(spec, x), now && now.facts); }, thing: (id, d) => { const g = K.thing(id, d); if (id === "loaves") { /* (the ring is the house's own, and a little narrower) */ g.children[4].visible = false; g.children[3].position.y = -0.42; g.scale.setScalar(0.8); } return g; }, draw: (r, s, c) => { sync(); if (S.still && K.lit && K.lit.length) { /* (the last lamp is the one that lets one see: it goes along into the back room) */ const l = K.lit[K.lit.length - 1], w = c.position; if (!l.at0) { l.at0 = l.p.clone(); l.k0 = l.k; } const back = w.x < 7 && w.z < -5.45 && K.lightIs !== "room"; l.k = l.k0 * (back ? 3.4 : 1); if (back) l.p.set(3.4, 2.1, -7.0); else l.p.copy(l.at0); } K.draw(r, s, c); }, end() { U.uFall.value.set(-99, 1); K.end(); }, look: K };
}
