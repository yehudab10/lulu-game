// features/athome/nine.js — 5.3 NINE FLOORBOARDS (season 2, chapter 5; docs/next/home/downthehall.md): storymode.html?storymode=1&athome=nine (&board=2 … 8: she's that far already)
// The still picture, the empty rooms, afternoon. From the door to the window it's nine boards, and Platz stands on the first, both shoes side by side. What the neighbors have handed in stands along the wall; one pushes it along the floor, with a finger or with the stick, and it stays where it's let go.
// She says nothing: when something's right she comes a board closer and looks at the next thing; when it isn't, she tries it out, thoroughly. She never goes back a board. Every board changes one thing about her (HER). Which comes first is up to whoever plays.
// Whoever does nothing (or gets no further): she clears her throat and pushes it where it belongs with two fingers, and then the next (helps).
//   o.know(name, value): "boards" (how far she's come) and "platzroom" ([[what, x, z, turned] …], x from the door's middle: what stands where) · o.then: it's over; she's on the eighth board, the sun's going, and one thing is missing (5.4)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import { glyph, input } from "../../input.js";
import * as HUD from "../../hud.js";
import { Kit } from "../decor/props.js";
import * as F from "../fivemin/neighbors.js";
import { ONE } from "./walkin.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { waits } from "../fivemin/waits.js";
import { promptAt } from "../fivemin/night.js";
import { readyPlatz, platz, thing } from "../fivemin/platz.js";
import { light, stand, fromKit, NEED } from "./place.js";
import { makeFlat } from "./flatroom.js";
import { Still, STILL, shot, isWide } from "./still.js";
import { spots } from "./one.js";
import { tone, noise } from "./sound.js";
import { Cracks } from "./cracks.js";
import "./halllines.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), V3 = THREE.Vector3, _a = new V3(), _b = new V3(), PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Nine boards from the door to the window: how deep one is, where the first one's middle lies */
export const BOARD = 5.6 / 9, boardZ = i => -2.8 + (i - 0.5) * BOARD;
/** Seconds. nudge: nobody has touched the thing with the ✋ on it, and it stirs a little, and again · idle: and then she does it herself (counted for each thing, from when the ✋ is on it) · stuck: somebody does something, but nothing gets her any further; again: and still not · lost, more: the same for somebody who hasn't moved anything at all (taps beside it, a finger that only lies there) */
export const T = { nudge: 4, idle: 12, stuck: 24, again: 8, lost: 18, more: 3, walk: 1.35 };
/** What's next in line for the ✋ (and for her two fingers) */
const LINE = ["table", "chair", "plant", "clock", "bed", "chair2", "rug"];
/** What there is, in the order it's handed in. half: how wide and deep it stands · wall: where it waits (x from the door's middle) · best: where she'd put it herself · step: it gets her a board further */
const L1 = -1.28, R1 = 1.0, L2 = -1.86;          // (L2 is narrow: a clock, a chair; the bed only in L1, or it would stand before the hook)
export const THINGS = [
    { id: "table", half: [0.44, 0.34], heavy: 1.2, best: [-0.62, 1.12], step: true }, { id: "chair", half: [0.23, 0.23], best: [-0.62, 0.50], step: true }, { id: "clock", half: [0.2, 0.08], best: [0.95, -2.7], step: true, small: true },
    { id: "bean", half: [0.42, 0.42], heavy: 0.8 }, { id: "bed", half: [0.41, 0.95], heavy: 1.3, best: [2.55, -1.35], step: true }, { id: "chair2", half: [0.23, 0.23], best: [0.10, 1.12], step: true }, { id: "rug", half: [0.62, 0.42], flat: true, best: [1.15, -0.35], step: true },
];
/** which one comes in next when the place x by the wall is free (its number in the queue, -1: none fits there). now: how they stand at the very beginning, one after the other. After that: the bed only fits in L1, so L1 is the bed's as soon as it's free: if the beanbag got there first and nobody ever moved it, the bed would never come, and there'd be no eighth board */
export const SLOTS = [R1, L1, L2], nextIn = (queue, x, now) => { const bed = x === L1 && !now ? queue.findIndex(d => d.id === "bed") : -1; return bed >= 0 ? bed : queue.findIndex(d => d.id !== "bed" && (x !== L2 || d.flat || d.half[0] < 0.3)); };
/** upright the room is narrow: both chairs next to one another at the table, and the way to the window stays free */
export const TIGHT = { table: [-0.50, 1.05], chair: [-0.76, 0.34], chair2: [-0.22, 0.34], plant: [0.50, 0.75], bed: [-1.18, -0.98], rug: [0.45, -0.95] };
/** the lens, upright: [how far to the right, y, z, down, fov] for the table · the chair · everything (and then STILL.up) */
const NEAR = [[0.40, 1.95, 3.15, 20, 50], [0.12, 2.0, 3.5, 20.5, 52], [0, 2.1, 4.1, 21.5, 55]];
/** where a thing goes first for somebody who only taps: she tries it out there, and it's no good */
const SILLY = { table: [0.05, -0.95], plant: [0.95, -1.25] };
/** what each board changes about her */
const HER = { 2: p => p.coat(1), 3: (p, S) => { S.hang = "sides"; }, 4: p => p.coat(2), 5: (p, S) => { S.forgets = true; }, 6: (p, S) => { S.hang = "carries"; S.going = "carriesWalk"; p.coat(3, true); }, 7: (p, S) => S.hooks() };
export const need = () => Promise.all([readyPlatz("all"), ensureModels([...NEED, "fiveLulu"]), F.luluReady()]);
export const open = async o => { await need(); return new Nine(o); };
const LOOK = {
    table: () => fromKit("KitchenTable")(), chair: () => fromKit("Chair")(), chair2: () => fromKit("Chair")(), bean: () => fromKit("BeanBag")(),
    // a narrow bed: white iron, a plain blanket, smooth already
    bed: own => { const k = new Kit(), w = "#E9E4DA", g = "#CFC8BB"; for (const [z, h] of [[-0.92, 0.92], [0.92, 0.62]]) { for (const x of [-0.38, 0.38]) k.cyl(0.018, 0.018, h, w, x, h / 2, z, {}, 10); for (const y of [h - 0.02, h * 0.62]) k.cyl(0.013, 0.013, 0.76, w, 0, y, z, { rz: PI / 2 }, 8); for (const x of [-0.19, 0, 0.19]) k.cyl(0.008, 0.008, h * 0.38, w, x, h * 0.80, z, {}, 6); } k.box(0.78, 0.05, 1.82, g, 0, 0.30, 0); k.box(0.76, 0.14, 1.80, "#F4F1E8", 0, 0.39, 0); k.box(0.80, 0.10, 1.22, "#5E8C7B", 0, 0.425, 0.28); k.box(0.805, 0.012, 0.16, "#F4F1E8", 0, 0.476, -0.26); k.box(0.50, 0.09, 0.28, "#FBFAF5", 0, 0.49, -0.70); return stand(done(k, own)); },
    clock: own => { const k = new Kit(), m = { rx: PI / 2 }; k.cyl(0.20, 0.20, 0.05, "#7A4A2B", 0, 0.20, 0, m, 32); k.cyl(0.172, 0.172, 0.054, "#FBF7EA", 0, 0.20, 0, m, 32); for (let i = 0; i < 12; i++) k.box(i % 3 ? 0.006 : 0.011, 0.024, 0.004, "#3B2A1E", Math.sin(i * PI / 6) * 0.148, 0.20 + Math.cos(i * PI / 6) * 0.148, 0.028, { rz: -i * PI / 6 }); return stand(done(k, own)); },
    rug: own => { const k = new Kit(); k.cyl(0.62, 0.62, 0.012, "#B4553F", 0, 0.006, 0, { sz: 0.68 }, 40); k.cyl(0.54, 0.54, 0.014, "#E2B25C", 0, 0.007, 0, { sz: 0.66 }, 40); k.cyl(0.49, 0.49, 0.016, "#B4553F", 0, 0.008, 0, { sz: 0.65 }, 40); return stand(done(k, own)); },
    plant: () => { const g = new THREE.Group(); g.add(thing("plant")); const b = thing("belt"); b.name = "Belt"; g.add(b); return stand(g); },
};
const done = (k, own) => { const g = k.build("Handed", { shadow: true }); g.traverse(m => m.geometry && own(m.geometry)); return g; };
export class Nine {
    constructor(o = {}) {
        Object.assign(this, { o, t: 0, idle: 0, since: 0, board: 1, hang: "stand", going: "walk", said: [], asks: null, judged: [], steps: [], placed: [], helped: 0, Z: waits() }); const set = this.set = makeSet({ light: "indoor", sky: "#E9DCC6", shadows: gfx.T.shadows }); set.camera.near = 0.1; set.camera.far = 60; light(set); const own = this.own = x => { set.own(x); return x; }, R = { own, add: q => set.add(q) }, A = this.flat = makeFlat(R, { id: "midwood:9010:3" }), X = this.X = -A.plan.doorX, lx = this.lx = -A.plan.lx;
        { const k = new Kit(); for (let i = 1; i <= 9; i++) k.box(6.05, 0.006, BOARD - 0.022, i % 2 ? "#C08B58" : "#B37E4D", lx, 0.004, boardZ(i)); const f = k.build("Boards", { shadow: false }); f.traverse(m => { if (m.geometry) own(m.geometry); m.receiveShadow = true; m.castShadow = false; }); set.add(f); }
        // the door stands open: that's where it all comes from; beside it the hook
        { const k = new Kit(); k.box(0.98, 2.12, 0.012, "#C9B58F", 0, 1.06, -0.06); k.box(0.98, 0.95, 0.014, "#A98C62", 0, 0.475, -0.058); k.box(0.98, 0.03, 0.02, "#7A4A2B", 0, 0.96, -0.055); for (const s of [-1, 1]) k.box(0.07, 2.16, 0.07, "#6B4630", s * 0.52, 1.08, -0.01); k.box(1.11, 0.07, 0.07, "#6B4630", 0, 2.16, -0.01); /* (the leaf stands open, into the hall: one sees its edge) */ k.box(0.05, 2.06, 0.05, "#5A2F1B", -0.455, 1.03, -0.02); k.box(0.10, 0.05, 0.03, "#6B4630", 0.70, 1.56, 0.03); k.cyl(0.008, 0.008, 0.07, "#C9A227", 0.70, 1.55, 0.07, { rx: PI / 2 }, 8); const d = done(k, own); d.position.set(X, 0.008, -2.73); set.add(d); A.door.visible = false; }
        const p = this.p = platz(); set.add(p.obj); { /* (the raincoat over her left arm: it stays bent, also when she walks) */ const D = p.def.poses, L = { ...D.stand.L }; D.carries = { ...D.sides, L }; D.carriesWalk = { ...D.walk, L }; } p.coat(0); p.pose("stand", 0); p.feel("level"); const n0 = cl(+Q.get("board") || o.board || 1, 1, 8); p.obj.position.set(X + 0.10, 0.008, boardZ(n0)); p.obj.rotation.y = 0;
        const L = this.L = F.lulu(); set.add(L.obj); L.obj.position.set(X - 0.74, 0.008, -2.42); L.obj.rotation.y = 0.35; L.feel("smile");
        const st = this.still = new Still({ camera: set.camera, scene: set.scene, stops: [lx], push: "free", keep: true, on: { floor() { }, touch() { } } }); Object.defineProperty(st, "marks", { get: () => [this.mid] }); st.room = () => false; { const f = st.floorOf.bind(st); st.floorOf = (e, h) => { const D = st.drag; return f(D && D.ox != null ? { clientX: e.clientX + D.ox, clientY: e.clientY + D.oy } : e, h); }; }
        // (a finger on the sign itself counts, too: it lies over the picture and would keep the tap)
        { const el = document.getElementById("scene"), v = new V3(), f = e => { const a = this.asks; if (ctx.paused) return; const on = e.target.closest && e.target.closest(".prompt"); if (!on && e.target !== el) return; if (!a) { this.finger(e, on); return; } const b = el.getBoundingClientRect(); v.copy(a.where()).project(this.set.camera); if (on || e.clientY >= innerHeight * ONE.low /* (only one thing to do: walkin.js) */ || Math.hypot((v.x + 1) / 2 * b.width + b.left - e.clientX, (1 - v.y) / 2 * b.height + b.top - e.clientY) < 90) { a.hit = true; this.touched(); } }; /* (a tap on the ✋ that didn't go anywhere: it stays in her hand) */ const u = e => { const S = this.still, D = S.drag; if (D && D.id === e.pointerId && D.T) D.T.went = D.far >= 12; if (D && D.id === e.pointerId && D.far < 12 && D.keep !== false && !S.held && this.anywhere()) { e.stopPropagation(); return; } if (!D || !D.keep || this.once || D.id !== e.pointerId || D.far >= 12) return; e.stopPropagation(); S.drag = null; S.held = S.sel = D.T; }; window.addEventListener("pointerdown", f, true); window.addEventListener("pointerup", u, true); this.unhand = () => { window.removeEventListener("pointerdown", f, true); window.removeEventListener("pointerup", u, true); }; }
        this.things = {}; this.queue = THINGS.slice(); this.add({ id: "plant", half: [0.16, 0.16], small: true, best: [1.75, 0.85], step: true }, [0.52, boardZ(1) + 0.12]); this.follow(); if (this.stood) this.stood(); else for (const x of SLOTS) this.hand_(x, true);
        for (let i = 2; i <= n0; i++) { this.board = i; if (i === 7) { p.coat(3); this.hang = "sides"; this.going = "walk"; this.coat_(); } else if (HER[i]) HER[i](p, this); } p.pose(this.hang, 0); this.dots = spots(set, R, Object.values(this.things).filter(q => !q.flat && !q.small)); this.set_ = true; this.run().catch(e => { if (!this.gone) console.error("[story] nine", e); });
    }
    get mid() { return isWide() ? this.lx : this.X - 0.25; }
    /** Upright: close to the two of them while it's only the table that matters; with the chair, and with all the rest, the lens goes back, and with the last boards up, too, to where one sees her at the window */
    near_() {
        const c = this.set.camera, id = (this.on_q || {}).id, dt = this.dt || 0; if (this.board < 7) this.far_ = Math.max(this.far_ || 0, this.board > 3 || id && !/^(table|chair|plant)$/.test(id) ? 2 : this.board > 1 || id && id !== "table" ? 1 : 0); else this.far_ = 3;
        this.fk = this.fk == null || !dt && !this.set_ ? this.far_ : this.fk + cl(this.far_ - this.fk, -1, 1) * (1 - Math.exp(-dt * 1.1)); const i = Math.min(2, Math.floor(this.fk)), k = this.fk - i, S = STILL.up, L = [...NEAR, [0, S.y, S.z, S.down, S.fov]], v = L[i].map((v, j) => lerp(v, L[i + 1][j], k)); c.position.x += v[0]; c.position.y = v[1]; c.position.z += v[2] - S.z; c.rotation.x = -v[3] * PI / 180; if (c.fov !== v[4]) { c.fov = v[4]; c.updateProjectionMatrix(); }
    }
    follow() { const w = isWide(); shot(this.set.camera, this.mid, this.still.lean * 0.5, w); if (!w) this.near_(); /* (sideways the lens goes back a little when she's near the window: her shoes belong in the picture) */ const b = this.back_ = (this.back_ || 0) + ((w && this.board > 6 ? 1 : 0) - (this.back_ || 0)) * (1 - Math.exp(-(this.dt || 0) * 1.2)); if (w) this.set.camera.position.z += 0.62 * b; }
    // ── what's handed in ──
    add(d, at) {
        const me = this, X = this.X, q = this.still.add({ ...d, at: [X + at[0], 0.008, at[1]], looks: [() => LOOK[d.id] ? LOOK[d.id](this.own) : stand(this.make(d.id))], heavy: d.heavy || 1, free: true, tip: d.id === "bed" ? 1 : 0, waits: true, pull: { low: true, start(p) { me.touched(); q.at_ = p.clone(); q.went = false; q.off_ = [q.p.x - p.x, q.p.z - p.z]; q.from_ = [q.p.x, q.p.z]; if (q === me.goes && !me.firm) me.goes = null; q.wob = 0.03; if (q.busy) return; tone(150 / q.heavy, 0.07, "triangle", 0.08, 240); }, move(p, dt) { if (Math.hypot(p.x - q.at_.x, p.z - q.at_.z) > 0.004) { me.touched(); q.at_.copy(p); } if (!q.busy && q !== me.goes) me.shove(q, p.x + q.off_[0], p.z + q.off_[1], dt); if (Math.hypot(q.p.x - q.from_[0], q.p.z - q.from_[1]) > 0.04) { q.went = true; me.did_ = 0; } }, end() { me.touched(); if (me.still.sel === q) me.still.sel = null; if (me.still.held === q) me.still.held = null; if (!q.busy && q !== me.goes) me.lets(q); }, tap() { q.vy = 0.8; q.y = 0.001; q.wob = 0.03; } } });
        { const b = q.box, w = (b.max.x - b.min.x) / 2, z = (b.max.z - b.min.z) / 2; if (d.id !== "bed" && !d.flat) q.half = [w, z]; } if (d.id === "clock") { this.hands_ = [[0.075, 0.010], [0.125, 0.007]].map(([l, w]) => { const m = new THREE.Mesh(this.own(new THREE.BoxGeometry(w, l, 0.004).translate(0, l / 2 - 0.01, 0)), this.own(new THREE.MeshStandardMaterial({ color: "#2B1F18" }))); m.position.set(0, 0.20, 0.032); q.look.add(m); return m; }); this.hands_[0].rotation.z = -PI * 2 * (4.4 / 12); this.hands_[1].rotation.z = -PI * 2 * 0.42; }
        this.things[d.id] = q; return q;
    }
    /** the next one comes in from the hall and stands by the wall. at once: it was there already. */
    hand_(x, now) { const n = nextIn(this.queue, x, now), d = this.queue[n]; if (!d) return; this.queue.splice(n, 1); const q = this.add(d, [x, d.id === "clock" ? -2.66 : d.id === "bed" ? -2.55 : -2.72 + d.half[1] + 0.05]); q.slot = x; if (d.flat) q.p.z = -2.2; if (now) return; const to = q.p.clone(); q.busy = true; q.p.set(this.X, 0.008, -2.9); this.Z.over(1.3, k => { q.p.lerpVectors(new V3(this.X, 0.008, -2.75), to, k); this.creaks(q, 0.02); }).then(() => { q.busy = false; }); if (this.dots) { /* (the soft dots count what's there) */ this.more = true; } }
    /** which rectangle it takes up */
    box(q, x = q.p.x, z = q.p.z) { const t = q.tip > 0.5, a = Math.abs(Math.sin(q.ryTo || 0)) > 0.7, w = a ? q.half[1] : q.half[0], d = t ? 0.14 : a ? q.half[0] : q.half[1]; return [x - w, x + w, z - d, z + d]; }
    /** how far to the side one still sees it (upright less in front than at the back) */
    side(z) { if (isWide()) return [this.lx - 2.75, this.lx + 2.75]; const S = STILL.up, a = S.down * PI / 180, h = Math.tan(S.fov / 2 * PI / 180) * innerWidth / innerHeight * ((S.z - z) * Math.cos(a) + (S.y - 0.3) * Math.sin(a)); return [this.mid - h, this.mid + h]; }
    fits(q, x, z, skip) { const b = this.box(q, x, z); if (q.flat) return true; for (const o of Object.values(this.things)) { if (o === q || o === skip || o.flat || o.hung || o.off) continue; const c = this.box(o); if (b[0] < c[1] - 0.01 && b[1] > c[0] + 0.01 && b[2] < c[3] - 0.01 && b[3] > c[2] + 0.01) return false; } return true; }
    bounds(q, x, z) { const m = q.tip > 0.5 ? 0.14 : q.half[1], s = this.side(z), w = q.half[0] * 0.8; return [cl(x, s[0] + w, s[1] - w), cl(z, -2.72 + m, 1.95 - q.half[1])]; }
    /** it goes there, along the floor, and round whatever stands in the way */
    shove(q, x, z, dt = 1 / 60) {
        [x, z] = this.bounds(q, x, z); const k = 1 - Math.exp(-dt * 14 / q.heavy), x0 = q.p.x, z0 = q.p.z; let nx = lerp(x0, x, k), nz = lerp(z0, z, k); const was = this.fits(q, x0, z0); if (was) { if (!this.fits(q, nx, z0)) nx = x0; if (!this.fits(q, nx, nz)) nz = z0; } q.p.x = q.to.x = nx; q.p.z = q.to.z = nz;
        if (q.id === "bed") q.tipTo = nz < -1.95 ? 1 : 0; const d = Math.hypot(nx - x0, nz - z0); this.creaks(q, d); q.wob = Math.max(q.wob, Math.min(0.03, d * 0.6)); return d;
    }
    creaks(q, d) { q.run = (q.run || 0) + d; if (q.run > 0.16) { q.run = 0; noise(0.05, 0.05, q.flat ? 900 : 330 + 60 * Math.random()); } }
    /** it stands there now: does she have to look at it? */
    lets(q) {
        if (!q.went && !this.other_) return void this.byItself(q);
        if (q.id === "clock") { if (Math.hypot(q.p.x - q.from_[0], q.p.z - q.from_[1]) < 0.12) return; this.up(q); } else if (Math.hypot(q.p.x - q.from_[0], q.p.z - q.from_[1]) < 0.08) return; else if (!this.fits(q, q.p.x, q.p.z)) { const s = this.spot(q, q.p.x, q.p.z); q.p.x = q.to.x = s[0]; q.p.z = q.to.z = s[1]; }
        noise(0.05, 0.08, 420); this.took(q); if (q.p.z < -1.9 && !q.hung) return; if (/chair/.test(q.id)) this.turns(q); if (!this.judged.includes(q)) this.judged.push(q);
    }
    /** Only tapped, taken and let go again without moving it: it's pushed there by itself, along its wall and then across. The table into the middle first (she walks round it once) and the plant into the shade, the next time to the window */
    byItself(q) {
        if (q.busy || q.hung || q === this.goes || !this.still.open) return; if (q.id === "clock") { q.p.x = this.X + q.best[0]; this.up(q); this.took(q); this.judged.push(q); return; }
        const X = this.X, silly = SILLY[q.id] && !q.brought && !q.wrong || !q.best, b = silly ? SILLY[q.id] || [0.42, -0.5] : !isWide() && TIGHT[q.id] || q.best, a = q.p.clone(), [x, z] = this.spot(q, X + b[0], b[1]), l = Math.hypot(x - a.x, z - a.z); q.brought = q.by = true; q.busy = true; this.did_ = 0; if (l < 0.08) { q.busy = false; this.judged.push(q); return; }
        this.Z.over(cl(l / 2.6, 0.6, 1.3), k => { k = soft(k); const u = 1 - k, x0 = q.p.x, z0 = q.p.z; q.p.x = u * u * a.x + 2 * u * k * a.x + k * k * x; q.p.z = u * u * a.z + 2 * u * k * z + k * k * z; q.to.copy(q.p); if (q.id === "bed") q.tipTo = q.p.z < -1.95 ? 1 : 0; this.creaks(q, Math.hypot(q.p.x - x0, q.p.z - z0)); }).then(() => { q.busy = false; if (this.gone) return; noise(0.05, 0.08, 420); this.took(q); if (/chair/.test(q.id)) this.turns(q); if (!this.judged.includes(q)) this.judged.push(q); });
    }
    /** a place by the wall is free again: somebody holds the next thing in through the door */
    took(q) { if (q.slot == null || !q.hung && q.p.z < -1.9 && Math.abs(q.p.x - this.X - q.slot) < 0.4) return; const x = q.slot; q.slot = null; q.waits = false; this.due = (this.due || 0) + 1; this.Z.wait(1.6).then(() => { this.due--; this.hand_(x); }); }
    /** the nearest free place; least: rather one that's at least so far toward the window, if there is one */
    spot(q, x, z, least = -1.85) { for (const m of least > -1.85 ? [least, -1.85] : [-1.85]) for (let r = 0; r < 2.4; r += 0.12) for (let i = 0; i < 12; i++) { const a = i * PI / 6, [u, v] = this.bounds(q, x + Math.sin(a) * r, z + Math.cos(a) * r); if (v > m && this.fits(q, u, v)) return [u, v]; } return [x, z]; }
    turns(q) { const t = this.things.table; if (!t || t.p.z < -1.9 || Math.hypot(t.p.x - q.p.x, t.p.z - q.p.z) > 1.3) { q.ryTo = 0; return; } const dx = t.p.x - q.p.x, dz = t.p.z - q.p.z; q.ryTo = Math.abs(dx) / t.half[0] > Math.abs(dz) / t.half[1] ? Math.sign(dx) * PI / 2 : dz > 0 ? 0 : PI; }
    up(q) { const X = this.X; q.hung = true; let x = q.p.x - X; x = x < 0 ? cl(x, -1.45, -1.2) : cl(x, 1.0, 1.35); const a = q.p.clone(), b = new V3(X + x, 1.28, -2.74); q.busy = true; this.Z.over(0.6, k => { q.p.lerpVectors(a, b, k); q.p.y += Math.sin(k * PI) * 0.1; }).then(() => { q.busy = false; q.to.copy(q.p); tone(320, 0.05, "triangle", 0.12, 180); noise(0.04, 0.1, 1100); }); }
    touched() { this.idle = 0; this.hands = true; }
    // ── the ✋: there's always one, on what one can take hold of next ──
    /** which thing it's on: what's in the hand, or what the stick has picked out, or the next in line; what she didn't care for where it stood comes later */
    offer() {
        const S = this.still; if (!S.open || !this.offers || this.firm || S.drag) return null; if (S.held) return S.held; const ok = q => q && !q.busy && !q.off && !q.hung && q !== this.now_ && !this.judged.includes(q) && !this.steps.includes(q.id); if (S.sel && !S.sel.busy && !S.sel.off) return S.sel; if (this.judged.some(q => q.by)) return null; /* (whoever only taps: one thing after the other, or everything would be there before she has looked at the second) */
        return LINE.map(k => this.things[k]).filter(ok).sort((a, b) => (a.wrong || 0) - (b.wrong || 0))[0] || null;
    }
    /** over the thing */
    over_(q) { return _a.set(q.p.x, q.p.y + (q.box0 || q.box).max.y * (q.tip > 0.5 ? 0 : 1) + (q.tip > 0.5 ? 1.2 : 0), q.p.z).clone(); }
    /** nobody does anything: it creaks and tilts a little, by itself. No word */
    stirs(q) { q.stir = 1; q.ph = 0; q.vy = q.flat ? 0.5 : 1.0; q.y = 0.001; this.stirred = (this.stirred || 0) + 1; tone(150 / q.heavy, 0.10, "triangle", 0.06, 210); noise(0.07, 0.06, 380); noise(0.05, 0.05, 300, 0.12); }
    /** a finger: on the ✋ it has hold of the thing at once, and goes wherever it goes; only tapped, the thing stays in her hand, and then any finger on the picture moves it, or puts it down */
    finger(e, on) { const S = this.still; if (!S.open || S.drag || this.firm) return; if (on) { const q = S.held || this.offer(); if (q) this.grabs(q, e, !S.held); e.stopPropagation(); return; } const q = S.held, h = S.pick(e.clientX, e.clientY).T, t = h && h.pull && !h.busy && !h.off && !h.hung && !(q && h !== q && this.stands(h)) ? h : null; /* (with one in her hand, a finger on what stands right already still means the one in her hand) */ if (q && t !== q && t) { this.other_ = true; S.stop_(q); this.other_ = false; } /* (she takes another one: this one stays where it is) */ if (t && t !== q) this.grabs(t, e, true); /* (a tap on the thing itself is as good as one on its ✋) */ else if (q) this.grabs(q, e, false); else return; e.stopPropagation(); }
    /** a tap where there's nothing to take, or on what stands right already: it's meant for what the ✋ is on (and the next tap, wherever it is, pushes that where it belongs) */
    stands(h) { return this.steps.includes(h.id) || this.judged.includes(h) || h === this.now_ || h.busy || h.hung; }
    anywhere() {
        const S = this.still, D = S.drag, h = D.T; if (!S.open || h && h.pull && !this.stands(h) || this.once) return false;
        S.drag = null; S.pulled = null; S.leanTo = 0; const q = this.offer(); if (q) { S.sel = null; S.held = q; S.start(q, q.p); } return true;
    }
    grabs(q, e, keep) { const S = this.still, h = Math.min(0.45, (q.box0 || q.box).max.y / 2), r = S.el.getBoundingClientRect(), v = _a.set(q.p.x, q.p.y + h, q.p.z).project(this.set.camera), o = [(v.x + 1) / 2 * r.width + r.left - e.clientX, (1 - v.y) / 2 * r.height + r.top - e.clientY]; /* (wherever the finger is: it goes as far as if the finger were on it) */ S.sel = null; if (S.pulled === q) S.pulled = null; S.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: S.t, T: q, floor: null, h, off: null, far: 0, keep, ox: o[0], oy: o[1] }; S.held = null; try { S.el.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } S.start(q, S.floorOf(e, h)); }
    /** the button: takes hold of what the ✋ is on. The stick, with nothing picked out yet: begins at the ✋ */
    presses(use) { const S = this.still, q = this.offer(); if (use && S.held && !S.drag && input.device === "touch") { const h = S.held; S.stop_(h); S.held = null; return; } if (!q || S.held || this.asks) return; if (use) { if (!S.sel) S.sel = q; if (input.device === "touch") { S.held = q; S.start(q, q.p); } } else if (!S.sel && Math.max(Math.abs(input.moveX || 0), Math.abs(input.moveY || 0)) > 0.55) { S.sel = q; S.lift(q, 0.6); Object.assign(S.nav, { x: Math.abs(input.moveX) > 0.55 ? Math.sign(input.moveX) : 0, y: Math.abs(input.moveY) > 0.55 ? Math.sign(input.moveY) : 0, t: 0.45 }); } }
    /** whatever still has hold of something without moving it lets go */
    frees() { const S = this.still, D = S.drag; S.drag = null; if (S.pulled) { const q = S.pulled; S.pulled = null; if (S.held === q) S.held = null; if (S.sel === q) S.sel = null; } void D; S.held = S.sel = null; }
    /** once a frame: the ✋ on another thing begins its own twelve seconds */
    line() { const q = this.offer(), w = this.asks ? null : q; if (q && q !== this.on_q) { this.on_q = q; this.idle = 0; this.stir_ = 0; } if (w && !this.still.held) { const n = Math.floor(this.idle / T.nudge); if (n > (this.stir_ || 0) && this.idle < T.idle - 1 && q !== this.goes) this.stirs(q); this.stir_ = n; } return w; }
    // ── Platz ──
    wait(s) { return this.Z.wait(s * this.haste); }
    /** things are waiting for her (somebody has brought in everything at once): then she walks faster and looks shorter. 1: nobody's in a hurry */
    get haste() { const n = this.judged.length; return n > 1 ? 0.4 : n ? 0.6 : 1; }
    say(id) { this.said.push(id); return talk.say(id); }
    /** the way from a to b on a fine grid, past whatever stands there (and past Lulu), and rather where one sees her; then the corners it doesn't need are left out */
    path(a, b) {
        const G = 0.12, x0 = this.X - 2.1, z0 = -2.52, nx = isWide() ? 46 : 32, nz = 38, r = 0.21, L = this.L.obj.position, B = Object.values(this.things).filter(q => !q.flat && !q.hung && !(q.slot != null && q.p.z < -2.75)).map(q => this.box(q)).concat([[L.x - 0.14, L.x + 0.14, L.z - 0.12, L.z + 0.12]]), hit = (x, z) => B.some(c => x > c[0] - r && x < c[1] + r && z > c[2] - r && z < c[3] + r), at = i => [x0 + (i % nx) * G, z0 + (i / nx | 0) * G], of = (x, z) => cl(Math.round((x - x0) / G), 0, nx - 1) + nx * cl(Math.round((z - z0) / G), 0, nz - 1), N = nx * nz, cost = new Float32Array(N).fill(1), D = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N);
        for (let i = 0; i < N; i++) { const [x, z] = at(i), s = this.side(z); cost[i] = hit(x, z) ? 40 : x < s[0] + 0.3 || x > s[1] - 0.3 ? 7 : 1; }
        // (where she's going has to be free: else the nearest place that is)
        if (hit(b[0], b[1])) { let m = 1e9, k = null; for (let i = 0; i < N; i++) if (cost[i] < 40) { const c = at(i), d = Math.hypot(c[0] - b[0], c[1] - b[1]) * (cost[i] > 1 ? 2 : 1); if (d < m) { m = d; k = c; } } if (k) b = k; }
        const s = of(a[0], a[1]), e = of(b[0], b[1]), open = [s]; D[s] = 0; while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (D[open[i]] < D[open[k]]) k = i; const c = open.splice(k, 1)[0]; if (c === e) break; if (shut[c]) continue; shut[c] = 1; const cx = c % nx, cz = c / nx | 0; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const x = cx + u, z = cz + v; if (!u && !v || x < 0 || z < 0 || x >= nx || z >= nz) continue; const n = z * nx + x, d = D[c] + Math.hypot(u, v) * cost[n]; if (d < D[n] - 1e-6) { D[n] = d; from[n] = c; open.push(n); } } }
        const w = [b]; for (let c = from[e]; c >= 0 && c !== s; c = from[c]) w.unshift(at(c)); const free = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.06); for (let i = 1; i < n; i++) { const x = lerp(p[0], q[0], i / n), z = lerp(p[1], q[1], i / n); if (cost[of(x, z)] > 1) return false; } return true; }, out = []; let p = a, i = 0; while (i < w.length) { let k = w.length - 1; while (k > i && !free(p, w[k])) k--; out.push(w[k]); p = w[k]; i = k + 1; } return out;
    }
    /** she goes there, round what stands in the way, and stands as she stood: both shoes side by side */
    async goes_(x, z, ry = null, most = 9) {
        { const s = this.side(z); x = cl(x, s[0] + 0.2, s[1] - 0.2); }
        const p = this.p, o = p.obj, way = this.path([o.position.x, o.position.z], [x, z]); [x, z] = way[way.length - 1];
        const d0 = Math.hypot(x - o.position.x, z - o.position.z); if (d0 > 0.05) { if (this.pose_ !== "walk") { this.pose_ = "walk"; p.pose(this.going, 0.3); } const w = way.slice(); await this.Z.when(dt => { dt = dt || 0; const q = w[0]; if (!q) return true; const dx = q[0] - o.position.x, dz = q[1] - o.position.z, d = Math.hypot(dx, dz), s = T.walk / Math.max(0.62, this.haste) * dt; if (d <= s + 0.01) { if (w.length === 1) { o.position.x = q[0]; o.position.z = q[1]; } w.shift(); return !w.length; } if (d > 0.12 || w.length > 1) p.face(q[0], q[1], dt, 9); const v = d > 0.12 ? s : s * 0.6; o.position.x += dx / d * v; o.position.z += dz / d * v; this.walk = v / Math.max(dt, 1e-4); return false; }, most); this.walk = 0; }
        if (ry != null) await this.turnTo(ry); this.pose_ = ""; p.pose(this.hang, 0.35);
    }
    turnTo(ry) { const o = this.p.obj; return this.Z.when(dt => { const d = wrap(ry - o.rotation.y); o.rotation.y += d * (1 - Math.exp(-(dt || 0) * 7)); return Math.abs(d) < 0.04; }, 1.6); }
    /** beside a thing, on the side that's nearest to her */
    beside(q, m = 0.34) { const b = this.box(q), o = this.p.obj.position, c = [[b[0] - m, q.p.z], [b[1] + m, q.p.z], [q.p.x, b[2] - m], [q.p.x, b[3] + m]].filter(c => c[1] < 2.0 && c[1] > -2.5 && c[0] > this.side(c[1])[0] + 0.3 && c[0] < this.side(c[1])[1] - 0.3 && !Object.values(this.things).some(t => t !== q && !t.flat && !t.hung && (g => c[0] > g[0] - 0.16 && c[0] < g[1] + 0.16 && c[1] > g[2] - 0.16 && c[1] < g[3] + 0.16)(this.box(t)))); c.sort((u, v) => Math.hypot(u[0] - o.x, u[1] - o.z) - Math.hypot(v[0] - o.x, v[1] - o.z)); const s = c[0] || [q.p.x + 0.7, q.p.z]; return [s[0], s[1], Math.atan2(q.p.x - s[0], q.p.z - s[1])]; }
    async to(q, m) { const [x, z, a] = this.beside(q, m); this.p.look(q.g); await this.goes_(x, z, a); }
    /** her board: its middle, or a little beside it, if something stands there */
    place(n) { const z = boardZ(n), X = this.X; for (const d of [0.10, 0.22, 0.34, -0.02, 0.46, -0.14, 0.58, -0.26, 0.72, -0.40, 0.9]) { if (!Object.values(this.things).some(q => !q.flat && !q.hung && (g => X + d > g[0] - 0.22 && X + d < g[1] + 0.22 && z > g[2] - 0.2 && z < g[3] + 0.2)(this.box(q)))) return [X + d, z]; } return [X + 0.10, z]; }
    async home() { const [x, z] = this.place(this.board); await this.goes_(x, z, 0); this.p.look(this.next_()); }
    /** what she looks at now: the next thing that isn't settled; else out of the window */
    next_() { const q = Object.values(this.things).find(q => q.step && !this.steps.includes(q.id)); return q ? q.g : new V3(this.X, 1.5, 5); }
    async nods() { if (this.forgets) return; const h = this.p.face_.hd; h.x += 0.30; await this.wait(0.28); h.x -= 0.30; await this.wait(0.3); }
    /** her hand on something, for so long */
    async touches(at, secs, left) { const p = this.p, h = p.hand = { x: at.x, y: at.y, z: at.z, w: 0, left }; await this.Z.over(0.4, k => { h.w = k; }); await this.wait(secs); await this.Z.over(0.4, k => { h.w = 1 - k; }); p.hand = null; }
    /** it's right: one board */
    async right(q) {
        if (!q.step || this.steps.includes(q.id)) { await this.home(); return; } this.steps.push(q.id); this.since = 0; await this.nods(); if (this.board < 8) { this.board++; if (this.o.know) this.o.know("boards", this.board); const n = this.board; if (n < 6) { if (HER[n]) HER[n](this.p, this); if (n === 2 || n === 4) { noise(0.03, 0.05, 1500); } } else if (HER[n]) await HER[n](this.p, this); } await this.home(); noise(0.03, 0.05, 700); this.L.feel(this.board > 4 ? "warm" : "smile"); await this.wait(0.3);
    }
    /** off with the raincoat, onto the hook (board 7; over her arm it was from board 6 on) */
    async hooks() { this.going = "walk"; const X = this.X; await this.goes_(X + 0.62, -2.28, PI); const at = new V3(X + 0.70, 1.45, -2.70); this.p.look(at); const h = this.p.hand = { x: at.x, y: at.y, z: at.z, w: 0 }; await this.Z.over(0.45, k => { h.w = k; }); this.p.coat(3, false); this.hang = "sides"; this.coat_(); noise(0.09, 0.06, 800); await this.Z.over(0.4, k => { h.w = 1 - k; }); this.p.hand = null; }
    coat_() { const c = this.coat = thing("coat"); c.position.set(this.X + 0.70, 1.50, -2.69); this.set.add(c); }
    // ── what she makes of it ──
    /** it'll get her a board further (she needn't look at it for that) */
    good(q) { return q.step && !this.steps.includes(q.id) && (q.sure || (q.id === "table" ? q.p.z > 0.55 : q.id === "plant" ? q.p.z > 0.1 : true)); }
    async judge(q) {
        const f = this["is_" + q.id.replace("2", "")], n = this.steps.length; this.now_ = q; q.by = false; if (this.steps.includes(q.id)) { /* (that's settled, and she knows it. Somebody has pushed it about once more: a look, and no walk round it) */ this.p.look(q.g); await this.wait(0.6); await this.home(); } else await f.call(this, q); this.now_ = null; if (this.steps.length > n && !this.firm) this.tough = 0; /* (only what's right counts: somebody who puts things down wrong without end isn't getting anywhere) */ if (this.steps.length === n) q.wrong = (q.wrong || 0) + 1; this.keeps();
    }
    keeps() { if (this.o.know) this.o.know("platzroom", this.where()); }
    where() { return Object.values(this.things).filter(q => q.p.z > -1.9 || q.hung).map(q => [q.id, +(q.p.x - this.X).toFixed(2), +q.p.z.toFixed(2), +(q.ryTo || 0).toFixed(2)]); }
    async is_table(q) {
        if (q.sure || q.p.z > 0.55) { await this.goes_(...this.byWindow(q), 0); this.p.look(new V3(this.X - 0.6, 1.9, 6)); this.p.feel("oh"); await this.wait(1.3); this.p.feel("level"); return this.right(q); }
        // in the middle: round it once, and she's where she was
        if ((q.tried = (q.tried || 0) + 1) > 2) { this.p.look(q.g); await this.wait(1); return this.home(); }
        q.busy = true; const b = this.box(q), m = 0.36, c = [[b[1] + m, b[2] - m], [b[1] + m, b[3] + m], [b[0] - m, b[3] + m], [b[0] - m, b[2] - m]].map(c => [cl(c[0], this.side(c[1])[0] + 0.15, this.side(c[1])[1] - 0.15), cl(c[1], -2.4, 2.1)]); this.p.look(q.g); for (const e of [...c, c[0]]) await this.goes_(e[0], e[1], null, 5); q.busy = false; return this.home();
    }
    byWindow(q) { const b = this.box(q), z = Math.min(1.6, q.p.z + 0.35), s = this.side(z), R = s[1] - b[1] > b[0] - s[0]; if (Math.max(s[1] - b[1], b[0] - s[0]) < 0.72) { /* (no room beside it: behind it, and she looks out over it) */ const y = this.side(b[2] - 0.32); return [cl(q.p.x, y[0] + 0.4, y[1] - 0.4), b[2] - 0.32]; } return [R ? Math.min(b[1] + 0.3, s[1] - 0.46) : Math.max(b[0] - 0.3, s[0] + 0.46), z]; }
    async is_chair(q) {
        const o = this.things[q.id === "chair" ? "chair2" : "chair"], two = o && !o.waits && o.p.z > -1.9; await this.to(q, 0.26); const back = () => new V3(0, 0.86, -0.16).applyAxisAngle(new V3(0, 1, 0), q.ry).add(q.p); await this.touches(back(), 0.7);
        if (two && this.steps.length && !this.steps.includes("chair2")) { /* two: from one to the other, and once more */ for (const e of [o, q, o, q]) { this.p.look(new V3(e.p.x, 0.7, e.p.z)); await this.wait(0.55); } this.p.feel("content"); await this.wait(0.5); this.p.feel("level"); return this.right(q.step && !this.steps.includes(q.id) ? q : o); }
        if (!two && !this.offered) { /* one: she offers it, politely, and stands behind it */ this.offered = true; q.busy = true; const a = q.p.clone(), d = new V3(Math.sin(q.ry), 0, Math.cos(q.ry)).multiplyScalar(-0.16); if (this.fits(q, a.x + d.x, a.z + d.z)) await this.Z.over(0.5, k => { q.p.copy(a).addScaledVector(d, k); q.to.copy(q.p); this.creaks(q, 0.01); }); this.p.look(this.L.B.head); this.pose_ = "x"; this.p.pose("give", 0.4); await this.wait(1.6); this.p.pose(this.hang, 0.4); q.busy = false; this.L.act && this.L.feel("laugh"); }
        return this.right(q);
    }
    async is_bean(q) {
        if (q.tried) { await this.to(q); await this.wait(0.7); return this.home(); } q.tried = 1; q.busy = true; const p = this.p, o = p.obj; await this.to(q, 0.22); await this.turnTo(0); this.pose_ = "x"; const a = o.position.clone(), s = q.look.scale; this.L.look(p.B.head); p.pose("sit", 0.7); p.look(null); await this.Z.over(0.8, k => { o.position.lerpVectors(a, new V3(q.p.x, 0.10, q.p.z + 0.02), k); }); noise(0.25, 0.10, 380);
        // and sinks. Nothing about her face changes
        await this.Z.over(3.4, k => { o.position.y = 0.10 - 0.57 * k; o.position.z = q.p.z + 0.02 - 0.34 * soft(k * 1.8); s.set(1 + 0.20 * k, 1 + 0.12 * k, 1 + 0.16 * k); if (Math.random() < 0.05) noise(0.12, 0.05, 420); }); this.L.feel("laugh"); await this.wait(0.8); this.say("couldyouhelp"); await this.wait(1.3);
        const w = this.asks = { hit: false, where: () => p.B.head.getWorldPosition(new V3()) }; await this.Z.when(() => w.hit, 6); this.asks = null; noise(0.12, 0.10, 500); const y = o.position.y, out = this.beside(q, 0.3); await this.Z.over(0.7, k => { o.position.set(lerp(q.p.x, out[0], soft(k * 1.6 - 0.6)), lerp(y, 0.008, k) + 0.12 * Math.sin(k * PI), lerp(q.p.z - 0.32, out[1], soft(k * 1.6 - 0.6))); s.set(lerp(1.2, 1, k), lerp(1.12, 1, k), lerp(1.16, 1, k)); if (k > 0.45 && p.cur.name === "sit") p.pose(this.hang, 0.35); }); this.pose_ = ""; q.busy = false; await this.wait(0.5); this.L.feel("smile"); this.L.look(null); return this.home();
    }
    async is_bed(q) { await this.to(q, 0.24); const at = new V3(q.p.x, 0.50, q.p.z + 0.1), h = this.p.hand = { x: at.x, y: 0.50, z: at.z - 0.2, w: 0 }; await this.Z.over(0.4, k => { h.w = k; }); noise(0.35, 0.05, 1400); await this.Z.over(0.8, k => { h.z = at.z - 0.2 + 0.45 * k; }); await this.Z.over(0.4, k => { h.w = 1 - k; }); this.p.hand = null; return this.right(q); }
    async is_clock(q) {
        await this.Z.when(() => !q.busy, 2); await this.goes_(cl(q.p.x, ...this.side(-2.2).map((v, i) => v + (i ? -0.15 : 0.15))), -2.22, PI); const p = this.p, at = new V3(q.p.x, q.p.y + 0.20, q.p.z + 0.06); p.look(at); await this.wait(0.5); this.pose_ = "x"; p.look(null); p.pose("watch", 0.4); await this.wait(1.2); p.pose(this.hang, 0.35); p.look(at);
        const h = p.hand = { x: at.x, y: at.y, z: at.z, w: 0 }, m = this.hands_[1], a = m.rotation.z; await this.Z.over(0.4, k => { h.w = k; }); tone(1900, 0.02, "square", 0.02); await this.Z.over(0.6, k => { m.rotation.z = a - 0.12 * k; }); tone(1500, 0.02, "square", 0.03); await this.Z.over(0.4, k => { h.w = 1 - k; }); p.hand = null; this.pose_ = ""; return this.right(q);
    }
    /** where the sun lies on the floor: right by the window */
    async is_plant(q) {
        if (q.sure || q.p.z > 0.1) { await this.to(q, 0.26); const b = q.look.getObjectByName("Belt") || (() => { let r = null; q.look.traverse(m => { if (m.name === "Belt") r = m; }); return r; })(); await this.touches(new V3(q.p.x, 0.30, q.p.z), 0.4); if (b) b.visible = false; tone(900, 0.03, "square", 0.04, 500); return this.right(q); }
        await this.to(q, 0.26); await this.turnTo(0); this.p.look(null); await this.wait(2.2); return this.home();
    }
    async is_rug(q) { await this.to(q, 0.20); this.p.look(q.g); await this.wait(0.7); this.p.look(this.L.B.head); await this.wait(0.6); return this.right(q); }
    /** THE NET. There's nothing left here that she could push where it belongs, and yet something's still missing: whatever order things were moved in, it has to go on. Is there a place free by the wall? Then the next one comes in. If not, she makes room: whatever stands by the wall and in the way (the beanbag, usually) */
    inTheWay() {
        const T = Object.values(this.things); if (!this.queue.some(d => d.step) || this.due || T.some(q => q.busy)) return null; const n = this.queue.length; for (const x of SLOTS) if (!T.some(q => q.slot === x)) this.hand_(x); if (this.queue.length < n) return null;
        return T.find(q => q.slot != null && !q.hung && !q.step) || T.find(q => q.slot != null && !q.hung) || null;
    }
    /** she clears her throat, and pushes it there with two fingers */
    async helps() {
        const all = LINE.map(k => this.things[k]).filter(q => q && !q.busy && !this.steps.includes(q.id)), q = all.includes(this.on_q) ? this.on_q : all[0] || this.inTheWay(); if (!q) { this.idle = 0; return; } this.frees(); this.judged.length = 0; this.goes = q; this.helped++; const p = this.p; if (this.helped === 1) { noise(0.05, 0.10, 420); noise(0.09, 0.12, 330, 0.16); p.look(this.L.B.head); await this.wait(0.8); }
        await this.to(q, 0.20); if (this.goes !== q) { this.gives = true; return this.home(); } if (q.id === "clock") { q.from_ = [q.p.x, q.p.z]; q.p.x = this.X + q.best[0]; this.up(q); this.took(q); return this.judge(q); }
        const X = this.X, at = !isWide() && TIGHT[q.id] || q.best || [0.42, -0.5], fin = this.spot(q, X + at[0], at[1], { table: 0.56, plant: 0.11 }[q.id]), h = p.hand = { x: 0, y: Math.min(0.85, (q.box0 || q.box).max.y), z: 0, w: 0 }, o = p.obj; let t = 0, a = [o.position.x - q.p.x, o.position.z - q.p.z]; const l = Math.hypot(...a), r = l || 1; const dir = Math.atan2(fin[0] - q.p.x, fin[1] - q.p.z); this.pose_ = "walk"; p.pose(this.going, 0.3); q.from_ = [q.p.x, q.p.z];
        const got = await this.Z.when(dt => { dt = dt || 1e-4; if (this.goes !== q) return true; t += dt; const dx = fin[0] - q.p.x, dz = fin[1] - q.p.z, d = Math.hypot(dx, dz); if (d < 0.03) return true; const s = Math.min(d, 0.85 * dt * soft(t / 0.5) + 0.001), x0 = q.p.x, z0 = q.p.z; let nx = x0 + dx / d * s, nz = z0 + dz / d * s; if (t < 4 && this.fits(q, x0, z0)) { if (!this.fits(q, nx, z0)) { nx = x0; nz = z0 + Math.sign(dz || 1) * s; } if (!this.fits(q, nx, nz)) { nz = z0; if (nx === x0) nx = x0 + Math.sign(dx || 1) * s; } if (!this.fits(q, nx, nz)) { nx = x0; nz = z0; t += 0.1; } } q.p.x = q.to.x = nx; q.p.z = q.to.z = nz; if (q.id === "bed") q.tipTo = nz < -1.95 ? 1 : 0; this.creaks(q, s);
            const want = dir + PI, now = Math.atan2(a[0], a[1]), e = now + wrap(want - now) * (1 - Math.exp(-dt * 3)); a = [Math.sin(e) * r, Math.cos(e) * r]; const u = o.position.x, v = o.position.z; o.position.x += (q.p.x + a[0] - u) * (1 - Math.exp(-dt * 10)); o.position.z += (cl(q.p.z + a[1], -2.45, 2) - v) * (1 - Math.exp(-dt * 10)); p.face(q.p.x, q.p.z, dt, 7); this.walk = Math.min(1.2, Math.hypot(o.position.x - u, o.position.z - v) / dt); const top = this.box(q); h.x = cl(o.position.x, top[0], top[1]); h.z = cl(o.position.z, top[2], top[3]); h.w = Math.min(1, t / 0.4); return false; }, 14); void got;
        this.walk = 0; p.hand = null; this.pose_ = ""; p.pose(this.hang, 0.3); if (this.goes !== q) { this.gives = true; return this.home(); } this.goes = null; if (/chair/.test(q.id)) this.turns(q); this.took(q); if (!q.step || this.steps.includes(q.id)) return this.home(); /* (it was only in the way) */ q.sure = true; /* (where she has pushed it herself it's right, even if there was no room by the window any more. Otherwise she'd push it there again and again, and it would never go on) */ return this.judge(q);
    }
    /** how long nothing may come of it before she helps. Whoever is really arranging things has more time, and nothing's taken out of their hands so soon */
    get long() { const does = this.did_ < this.since, D = this.still.drag && this.idle < 1; return (does ? (this.tough ? T.again : T.stuck) : this.tough ? T.more : T.lost) + (D ? (does ? 8 : 6) : 0); }
    async run() {
        if (!this.o.board && !Q.has("board")) { /* it's got round: down the hall first (cracks.js) */ const C = this.hall = new Cracks({ p: this.p, L: this.L }); this.room = this.set; this.set = C.set; C.set.show(); await this.Z.when(() => C.over, 20); if (this.gone) return; C.back(this.room); this.set = this.room; this.hall = null; this.set.show(); C.dispose(); this.p.pose(this.hang, 0); this.L.pose("stand", 0); }
        this.idle = 0; this.offers = true; await this.wait(1.6); await this.nods();
        while (this.board < 8 && !this.gone) {
            await this.Z.when(() => this.judged.length || this.idle > T.idle || this.since > this.long, 1e9); const stuck = this.since > this.long, i = this.judged.findIndex(d => this.good(d)), q = stuck ? this.judged.splice(0)[i] : this.judged.splice(Math.max(0, i), 1)[0]; /* (what gets her further comes first) */ /* (nothing has got her any further for a long time: then she helps, however much is still waiting to be looked at) */
            if (q) await this.judge(q); else { /* (somebody whose hand never stops, but nothing comes of it: then she isn't interrupted) */ this.firm = this.idle <= T.idle; if (this.firm) this.tough = 1; this.gives = false; const was = this.since; await this.helps(); this.firm = false; this.since = this.gives ? Math.min(was, T.stuck - T.idle) : 0; /* (somebody took it out of her hands: then it's theirs for twelve seconds and more; but the clock doesn't begin again each time) */ }
        }
        // the eighth board. The sun's going, and there's one thing missing
        this.frees(); this.still.open = false; this.ending = true; this.p.look(new V3(this.X, 2.3, 5)); this.keeps(); this.p.feel("oh"); await this.Z.over(5, k => { this.dusk = k; }); this.p.feel("level"); await this.wait(1.2); this.done = true; if (this.o.then) this.over = true, this.then_ = this.o.then;
    }
    /** what a finger gets hold of: the bed as it stands, and nothing smaller than a fingertip (44 px), however far back it is */
    taps() { const c = this.set.camera, pm = innerHeight / 2 / Math.tan(c.fov / 2 * PI / 180); for (const q of Object.values(this.things)) { const b = q.box, o = q.box0 || (q.box0 = b.clone()), m = 25 / (pm / Math.max(0.5, c.position.distanceTo(q.p))) - 0.07; if (q.id === "bed" && q.tip > 0.5) b.set(_a.set(-0.41, 0, -0.20), _b.set(0.41, 1.9, 0.20)); else b.copy(o); for (const k of ["x", "y", "z"]) { const mid = (b.min[k] + b.max[k]) / 2; if (b.max[k] - mid < m && !(q.flat && k === "y")) { b.min[k] = mid - m; b.max[k] = mid + m; } } } }
    sun() { const k = this.dusk || 0; if (k === this.d_ && this.set.sun.intensity < 2.9) return; this.d_ = k; const S = this.set; S.sun.color.set("#FFE2B4").lerp(new THREE.Color("#FF7F38"), soft(k * 1.3)); S.sun.intensity = 2.0 * (1 - 0.42 * soft(k)); S.hemi.intensity = lerp(1.25, 0.92, soft(k)); S.hemi.color.set("#FFF3E2").lerp(new THREE.Color("#D8B9C4"), soft(k * 1.2 - 0.2)); S.keyLevel = lerp(0.5, 0.30, soft(k)); /* (it stays red for a while: one still sees her face and her shoes) */ }
    /** once a frame, wherever we are: what's said is really said (talk.js only speaks when somebody ticks it), and there's nothing under her thumbs */
    speaks(dt) { talk.tick(dt); thumbs.stick("off"); thumbs.pedals(false); }
    update(dt, P) {
        dt = Math.min(dt, 0.05); this.speaks(dt); this.t += dt; this.dt = dt; this.since += dt; this.did_ = (this.did_ ?? 1e6) + dt; if (!this.asks) this.idle += dt; const use = !!(P && (P.interact || P.confirm)); if (this.hall) { HUD.prompt(""); this.Z.tick(dt); if (this.hall && !this.gone) this.hall.over = this.hall.update(dt) || use && this.hall.t > 1.2; return; } if (use || this.still.sel) this.hands = true; if (use) { this.idle = 0; if (this.asks) this.asks.hit = true; } this.presses(use);
        const w = this.mid; if (w !== this.w_) { this.w_ = w; this.still.stop(w); for (const q of Object.values(this.things)) if (!q.hung && !q.busy) [q.p.x, q.p.z] = this.bounds(q, q.p.x, q.p.z); }
        this.still.update(dt, (this.asks || this.firm) && use ? { ...P, confirm: false, interact: false } : P); this.Z.tick(dt); if (this.gone) return; const p = this.p; p.update(dt, { walk: this.walk || 0, talk: talk.speaking() === "platz" || talk.speaking() === "couldyouhelp" }); for (const h of [this.lh, this.lh2]) if (h) { this.L.hand = h; this.L.reachOut(); } this.L.update(dt, { walk: this.lw || 0, sit: !!this.lsit, talk: talk.speaking() === "lulu" });
        for (const q of Object.values(this.things)) { if (q.tipTo != null) { q.tip += (q.tipTo - q.tip) * (1 - Math.exp(-dt * 7)); } if (q.id === "bed") { q.look.rotation.x = PI / 2 * q.tip * 0.95; q.look.position.set(0, q.tip * 0.95, -0.08 * q.tip); } if (q.stir > 0) { /* (three quarters of a second: long enough to be seen on a phone) */ q.stir = Math.max(0, q.stir - dt / 0.75); q.wob = Math.max(q.wob, (q.flat ? 0.03 : 0.10) * q.stir); } if (q.ryTo !== q.ry && q.ryTo != null) q.ry += wrap(q.ryTo - q.ry) * (1 - Math.exp(-dt * 8)); }
        this.taps(); this.sun(); if (this.dots) this.dots(); this.follow(); this.set.camera.updateMatrixWorld(); const a = this.asks, q = this.line(); if (a && !ctx.paused) promptAt(glyph("interact"), a.where(), this.set.camera, 46); else if (q && !ctx.paused) promptAt(glyph("interact"), this.over_(q), this.set.camera, q === this.still.held ? -30 : -4); else HUD.prompt("");
    }
    free() { this.gone = true; if (this.hall) { this.hall.back(this.room); this.hall.dispose(); this.set = this.room; } this.unhand(); this.still.free(); talk.hush(); HUD.prompt(""); this.p.obj.removeFromParent(); this.L.free(); this.set.dispose(); }
}
