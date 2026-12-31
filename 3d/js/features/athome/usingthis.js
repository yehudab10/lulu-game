// features/athome/usingthis.js — 7.8 C, "IS ANYBODY USING THIS?" (season 2, chapter 7; docs/next/home/cold.md): the door opens, Ima has a pot in her hands and a tablecloth over her arm, and behind her there's all of Midwood with chairs. A cloth over a town. And then they eat. GRAY.
//     open(o) → the scene. storymode.html?storymode=1&athome=usingthis       o.from: "cloth" | "full": it begins there (a trial)
// GRAY: two pictures. The cloth in the air (tablecloth.js), and the table with everybody. Who sits where and who has a face: SEATS. Everybody but Ima, Platz and Lulu is still out of the crowd (crowd.js), in their own colors.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import * as PP from "../fivemin/people.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { Bag } from "../fivemin/guests.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { hand } from "../fivemin/upstairs.js";
import { needFullroom, fullroom, stood, sat, HOW } from "./fullroom.js";
import { bigBoard } from "./board.js";
import { coldtable } from "./coldtable.js";
import { tablecloth, edge } from "./tablecloth.js";
import { Scene, cl } from "./walkin.js";
import { isWide } from "./still.js";
import "./coldlines.js";
const M_ = "body trousers blouse ", W_ = "body dress ";
export const need = () => Promise.all([needFullroom(), readyCrowd(), readyPlatz(), PP.ready("ima", "lulu")]);
export const open = async (o = {}) => { await need(); return new UsingThis(o); };
/** the shake … it lies, seconds */
export const FALLS = 3.1;
/** EVERYBODY WHO'S AT THIS TABLE, in the order they sit, from the left end on (away from us, round the back, and along the front). near: one sees their face, so they're themselves; the others are backs and hats. [who, near, parts, top, bottom or dress, hair] */
export const SEATS = [
    ["marisol", 1, W_ + "tail", "#d8663a", "#33415c", "#2a1c18"], ["bubbe", 1, W_ + "bun scarf", "#7a4f8a", "#7a4f8a", "#d4d0ca"], ["adler", 1, W_ + "bun glasses", "#4f6a86", "#4f6a86", "#e4e0da"], ["zaidy", 1, M_ + "wreath cap beard", "#e9e2d4", "#4a4f5a", "#e4e0da"], ["kaminer", 1, M_ + "short mustache", "#6f7f8c", "#3a3d45", "#8f8a86"],
    ["wife", 1, W_ + "bob", "#d98aa0", "#d98aa0", "#5a3a26"], ["husband", 1, M_ + "short glasses", "#6fa0c0", "#4a5a50", "#3f2b23"], ["fein", 1, W_ + "bun glasses", "#4f8f7f", "#4f8f7f", "#b9b0a6"], ["nurse", 1, W_ + "bob", "#f3f5f5", "#f3f5f5", "#2a1c18"], ["lineman", 1, "body trousers coat fedora", "#7a7f5a", "#3a3d45", "#5a3a26"], ["clockman", 1, M_ + "wreath mustache glasses", "#a5702f", "#4a3a2c", "#e4e0da"], ["dina", 1, M_ + "tail", "#f0b53a", "#c94f64", "#5a3020", 0.62],
    ["gus", 1, M_ + "short", "#3f7f8c", "#5a5148", "#3f2b23"], ["tuba", 0, M_ + "short mustache", "#8c2f3c", "#33415c", "#2a1c18"], ["winston", 1, "body trousers coat fedora", "#5a4a6a", "#33415c", "#3f2b23"], ["connie", 1, W_ + "cloud", "#e2653a", "#e2653a", "#7a2f1c"], ["b1", 0, M_ + "short", "#4f9a62", "#33415c", "#5a3a26"], ["peg", 1, W_ + "bob", "#3f7fb8", "#3f7fb8", "#c9a05a"], ["b2", 0, W_ + "cloud", "#c94f64", "#c94f64", "#1d1718"],
    ["six", 0, M_ + "short", "#7f94a4", "#4a4f5a", "#6b3f24"], ["robe", 0, M_ + "wreath", "#a83a4a", "#a83a4a", "#8f8a86"],
];
/** behind them, standing, between two heads: plates, pots, a baby */
const BEHIND = 15;
class UsingThis extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#2a1c14" }), low = this.low = !gfx.T.shadows, wide = isWide(), own = x => { s.own(x); return x; }; this.wide = wide;
        const u = this.u = fullroom({ wide, apart: true, people: false, open: true, measures: { half: [-3.9, 3.6], win: -0.1, kitchen: [-3.4, -2.6], door: [2.05, 3.05], lamp: [-0.42, 2.62, -0.30] } }); s.add(u.obj); u.lights(s); u.dummies(false); u.view.children[0].visible = true; const B = this.B = bigBoard({ wide, low, light: true }); u.board.add(B.obj); const C = this.C = coldtable(u, B, { low, sea: 0.5 }); if (B.parts.cars) B.parts.cars.visible = false; B.lit(1); B.update(0); C.update(); u.obj.updateMatrixWorld(true);
        const T = this.T = tablecloth(C, { low, board: C.tips, room: u.obj }); u.obj.add(T.mesh); this.k = 0; this.lamp = u.obj.getObjectByName("Lamp");
        { const b = new Bag(); b.box(7.5, 0.04, 7.4, "#e9e4d8", -0.15, 3.07, 0.9); const m = this.lid = b.done("Lid"); own(m.geometry); m.castShadow = false; u.obj.add(m); }
        // ── the people
        const cast = SEATS.map(([name, , p, top, bottom, hair, q]) => ({ name, p: p + " ", top, bottom, hair, s: q || 1 })), c = this.c_ = crowd({ n: BEHIND, area: [-3.75, 3.45, -4.0, 4.2], cast, seed: 11, shadow: !low }); u.obj.add(c.obj); const n = SEATS.length + 4, chairs = []; this.places = [];
        // (three places stay free of the crowd: Ima's, at the right end; Platz's, front left; Lulu's, front right)
        const free = { ima: 0.50, platz: 0.89, lulu: 0.62 }, all = []; for (let i = 0; i < n; i++) all.push(i / n); { /* the chair in the middle of the front stays free: the lens sits there */ let b = 0; for (let i = 1; i < n; i++) { const a = edge(i / n), q = edge(b / n); if (a.z > 0 && Math.abs(a.x + 0.2) < (q.z > 0 ? Math.abs(q.x + 0.2) : 9)) b = i; } this.free1 = edge(b / n, -0.02); all.splice(b, 1); } const take = f => { let b = 0; for (let i = 1; i < all.length; i++) if (Math.abs(all[i] - f) < Math.abs(all[b] - f)) b = i; return all.splice(b, 1)[0]; }; this.at = {}; for (const [who, f] of Object.entries(free)) this.at[who] = take(f);
        SEATS.forEach(([name], i) => { const e = edge(all[i], 0.34 + 0.05 * (i % 3)), p = c.cast[name]; c.put(p, e.x, e.z, e.ry); p.y = p.s < 0.8 ? 0.18 : 0; this.places.push([p, e.x, e.z, e.ry, p.y, { sit: 1, armL: 0.75 + 0.2 * (i % 2), armR: 0.95 - 0.2 * (i % 3), lean: 0.06 + 0.05 * (i % 3), yaw: 0.5 * Math.sin(i * 2.4), pitch: 0.06 }]); c.set(p, { sit: 1, armL: 0.75 + 0.2 * (i % 2), armR: 0.95 - 0.2 * (i % 3), lean: 0.06 + 0.05 * (i % 3), yaw: 0.5 * Math.sin(i * 2.4), pitch: 0.06 }, 0); chairs.push([e.x, e.z, e.ry, i]); });
        c.people.filter(p => !p.still).slice(0, BEHIND).forEach((p, i) => { const e = edge(0.03 + 0.46 * (i + 0.5) / BEHIND + 0.004 * (i % 3), 0.86 + 0.10 * (i % 2)); c.put(p, Math.max(-3.7, e.x), Math.max(-2.5, e.z), e.ry + 0.3 * Math.sin(i * 1.7)); const P = { sit: 0, armL: i % 3 ? 1.0 : 0.3, armR: i % 4 ? 0.9 : 0.2, lean: 0.04, yaw: 0.4 * Math.sin(i * 3.1), pitch: 0.12 }; this.places.push([p, p.x, p.z, p.yaw, 0, P]); });
        const who = (f, name, h, how) => { const e = edge(this.at[name], h ? 0.34 : 0.30), k = f.obj.scale.y; f.def = { ...f.def, poses: { ...f.def.poses, here: { spine: [0.06, 0, 0], chest: [0.05, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ...(h ? sat(k, f, h) : stood), ...how(k, f) } } }; const p = this.person(name, f, s); p.put(e.x, e.z, e.ry); f.pose("here", 0); p.still = "here"; if (h) chairs.push([e.x, e.z, e.ry, chairs.length]); return p; };
        this.ima = who(PP.ima(), "ima", 0, k => ({ L: hand(k, 1, [0.36, 1.18, 0.30], [1, -0.5, -0.4], [0.1, 0.3, 0.9], [0, -0.9, 0.2], { g: 0.85 }), R: hand(k, -1, [0.36, 1.18, 0.30], [1, -0.5, -0.4], [0.1, 0.3, 0.9], [0, -0.9, 0.2], { g: 0.85 }), spine: [0.04, 0, 0], chest: [-0.04, 0, 0] })); this.platz = who(platz(), "platz", 0.46, k => HOW.eats(k)); this.L = who(PP.lulu({}), "lulu", 0.46, k => HOW.eats(k)); this.L.way = []; this.lu = [this.L.x, this.L.z, this.L.h];
        { const b = new Bag(); b.box(0.40, 0.03, 0.38, "#ffffff", 0, 0.445, 0).box(0.40, 0.42, 0.03, "#ffffff", 0, 0.70, -0.20); for (const x of [-0.17, 0.17]) for (const z of [-0.16, 0.16]) b.box(0.035, 0.44, 0.035, "#ffffff", x, 0.22, z); const m = b.done("Chair"), I = new THREE.InstancedMesh(own(m.geometry), m.material, chairs.length), Q = new THREE.Matrix4(), HUE = ["#b07a4a", "#5f8f7f", "#c9a24a", "#8a5a6a", "#d9d2c4", "#6a7f9a", "#a84a3a"]; chairs.forEach(([x, z, ry, i], j) => { I.setMatrixAt(j, Q.makeRotationY(ry).setPosition(x, 0, z)); I.setColorAt(j, new THREE.Color(HUE[i % 7])); }); I.name = "Chairs"; I.frustumCulled = false; this.sitting = I; u.obj.add(I); this.chairs = chairs.length; }
        // ── what's on it: a plate for everybody, bowls, pots, glasses, the salt
        { const g = this.set_ = new THREE.Group(), pl = new Bag(), v = []; pl.cyl(0.098, 0.066, 0.016, "#fbf7ee", 0, 0.010, 0, 0, 0, 0, 18).cyl(0.070, 0.070, 0.012, "#d99a4e", 0, 0.018, 0, 0, 0, 0, 12); for (let i = 0; i < n; i++) v.push(edge(i / n, -0.17)); const m = pl.done("Plates"), I = new THREE.InstancedMesh(own(m.geometry), m.material, v.length), Q = new THREE.Matrix4(); v.forEach((e, i) => I.setMatrixAt(i, Q.makeTranslation(e.x, T.top(e.x, e.z), e.z))); I.frustumCulled = false; g.add(I);
            const b = new Bag(), POTS = [["#7f8a92", 0.13, 0.15], ["#b5483c", 0.12, 0.11], ["#6fae4c", 0.13, 0.07], ["#e8b53c", 0.12, 0.07], ["#4f7fa8", 0.12, 0.13], ["#d9d2c4", 0.14, 0.05], ["#c98a5a", 0.12, 0.12], ["#8a5a6a", 0.11, 0.08], ["#e9e2d4", 0.12, 0.06]]; POTS.forEach(([col, r, h], i) => { const e = edge((i + 0.5) / POTS.length, -0.47 - 0.05 * (i % 2)); b.cyl(r, r * 0.92, h, col, e.x, T.top(e.x, e.z) + h / 2, e.z, 0, 0, 0, 18); }); for (let i = 0; i < n; i++) { const e = edge((i + 0.42) / n, -0.27); b.cyl(0.028, 0.022, 0.09, ["#a8d0c4", "#e8c07a", "#d98aa0"][i % 3], e.x, T.top(e.x, e.z) + 0.045, e.z, 0, 0, 0, 9); }
            const q = b.done("Bowls"); own(q.geometry); g.add(q); g.visible = false; u.obj.add(g); }
        this.SHOTS = {
            sail: { up: [-1.30, 1.18, 5.0, 0.15, 1.55, -0.1, 58], wide: [-0.85, 1.14, 4.45, 0.10, 1.52, -0.1, 47] },
            lights: { up: [-3.25, 2.80, 0.95, 0.30, 0.72, 0.12, 62], wide: [-3.05, 2.55, 1.25, 0.25, 0.92, 0.05, 54] },
            above: { up: [-0.20, 10.4, 5.4, -0.20, 0.55, -0.55, 43], wide: [-0.20, 5.4, 4.5, -0.20, 0.62, 0.10, 45] },
            edge: { up: [this.free1.x, 1.78, this.free1.z + 0.15, -0.20, 0.92, -0.5, 72], wide: [this.free1.x, 1.36, this.free1.z, -0.20, 1.00, -0.5, 56] },
        }; this.use(s, null); this.show_(o.from === "full" ? "full" : "cloth"); this.cut(o.from === "full" ? "above" : "sail");
    }
    /** which of the two pictures' worlds */
    show_(w) { const full = w === "full", c = this.c_; this.world = w; this.set_.visible = this.sitting.visible = full; this.B.obj.visible = !full; this.k = full ? 1 : 0; this.T.at(this.k, 0); this.u.lamp(full ? 0.8 : 0.12);
        /* before the cloth lies nobody has come in yet but Ima: they stand in the door behind her, and in the hall */ this.places.forEach(([p, x, z, ry, y, P], i) => { if (full) { c.put(p, x, z, ry, y); c.set(p, P); } else { const q = i % 5, r = Math.floor(i / 5); c.put(p, 2.18 + q * 0.27 + 0.1 * (r % 2), -1.35 - r * 0.33 + 0.05 * (i % 3), -0.75 + 0.2 * Math.sin(i * 2.1)); c.set(p, { sit: 0, armL: 0.9, armR: 0.9, lean: 0.03, yaw: 0, pitch: 0.05 }); } }); for (let i = 0; i < 60; i++) c.update(1 / 30); this.platz.f.obj.visible = full; this.seats_(full); return this; }
    seats_(full) { const L = this.L, e = this.lu; if (full) { L.put(e[0], e[1], e[2]); L.f.pose("here", 0); L.still = "here"; } else { L.put(-2.0, 2.65, 2.6); L.f.pose("stand", 0); L.still = "stand"; } }
    /** the cloth stands still at k (a trial) */
    holds(k) { this.still = k; this.T.at(k, 1.3); return this; }
    late(dt) { this.u.update(dt); this.c_.update(dt); if (this.world === "cloth" && this.still === undefined) { this.k = cl(this.k + dt / FALLS); this.T.at(this.k, this.t); } if (this.lamp) this.lamp.visible = this.lid.visible = this.shot !== "above"; }
    away() { this.T.dispose(); this.c_.dispose(); this.C.dispose(); this.B.dispose(); this.u.dispose(); this.room.dispose(); }
}
