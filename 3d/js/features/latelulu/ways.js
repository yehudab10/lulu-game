// features/latelulu/ways.js — 🚗🛥️ THE OTHER WAYS TO BE LATE: two accidents with something of hers and NOBODY in it. Each is one foot script on Coney's shore, like the swan, and each has its own game with the people who see it.
//   🚗 the car: the old float ramp on the sand. A kugel on the gas, a soda can under the wheel, a string. She has to get away from her own car while the beach looks elsewhere (they look = she freezes), and pull
//      the can while they look: the more of them see it go, the better. The bigger the car, the bigger the accident (sums.js › carX). That car is gone for good.
//   🛥️ the ship: she ties the wheel straight, goes home on a flamingo, and her ship comes home by itself. From behind the hut she has a string to the HORN: people look up when it blows, and forget again. When it
//      bumps into the pier, everybody should be looking. (The ship is on the lawyer's list like everything she has: it can't be a cousin's.)
// Cut off in the middle, nobody's gone: the policy waits, the car stands at home, the ship lies at its berth.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { shared, saveSoon } from "../../core/save.js";
import { input, rumble, glyph } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { choose } from "../../core/dialog.js";
import { SKINS } from "../../car.js";
import { SKIN_SHOP } from "../garage/data.js";
import { Bag } from "../broadway/kit.js";
import { wear } from "../broadway/onstage.js";
import { ORIGIN } from "../coney/layout.js";
import { HELM, SHIPS } from "../yacht/decks.js";
import { BERTH } from "../yacht/data.js";
import * as SEA from "../yacht/sea.js";
import { B, addPiece, action, refresh } from "../yacht/berth.js";
import { place, SL } from "../yacht/sail.js";
import { PP } from "../yacht/people.js";
import * as SND from "../yacht/sound.js";
import { L, WAY as T } from "./data.js";
import * as M from "./sums.js";
import { carCopy } from "./pics.js";
import { cl, HUT, hut, hatMesh } from "./swan.js";
import { S, live, holy, leave, noticed, pick, note, says, look, hush } from "./index.js";

const UP = new THREE.Vector3(0, 1, 0), _v = new THREE.Vector3(), _l = new THREE.Vector3(), ease = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); };
export const WY = { on: false, kind: "", ph: "", force: {}, last: null };          // (force.auto = it plays itself · force.fast)
ctx.addActivity && ctx.addActivity("lateWay", () => WY.on);
/** the ramp on the sand: its foot, its lip, how high (local); the deck chairs she hides behind */
export const RAMP = { x: -140, z0: 124.5, z1: 146.5, h: 5.2 }, HIDE = { x: -132.2, z: 120.4 };
const LEN = Math.hypot(RAMP.z1 - RAMP.z0, RAMP.h), TILT = Math.atan2(RAMP.h, RAMP.z1 - RAMP.z0), onRamp = s => ({ z: RAMP.z0 + s * Math.cos(TILT), y: s * Math.sin(TILT) + 0.05 });
const CROWD = {
    car: [{ x: -152, z: 123, key: "npcMan", colors: { Top: "#26A69A", Bottom: "#37474F", Hair: "#5D4037" } }, { x: -153.5, z: 120.2, key: "npcWoman", colors: { Top: "#8E24AA", Bottom: "#263238", Hair: "#BDBDBD" } }, { x: -151.6, z: 117.6, key: "town_brooklyn", colors: { Top: "#EF6C00" } }],
    ship: [{ x: -57.6, z: 181.6, key: "npcWoman", colors: { Top: "#6A1B9A", Bottom: "#37474F", Hair: "#DAD5CE" }, wear: [["curlers"], ["specs"]] }, { x: -56.9, z: 184.8, key: "npcMan", colors: { Top: "#00695C", Bottom: "#263238", Hair: "#5D4037" }, wear: [["tash", "#5D4037"]] }, { x: -59.8, z: 186.2, key: "npcMan", colors: { Top: "#F9A825", Bottom: "#3E2723", Hair: "#ECEFF1" }, wear: [["bowler", "#4E342E", "#2E1F18"]] }],
};
function rampMesh(own) { const b = new Bag(), n = 14, W = 4.4; for (let i = 0; i < n; i++) { const s = (i + 0.5) * LEN / n, q = onRamp(s); b.slab(i % 2 ? "#B08D62" : "#9E7B52", 0, q.y - 0.1, q.z - RAMP.z0, W, 0.12, LEN / n - 0.05, -TILT); } for (const k of [0.3, 0.55, 0.8, 0.98]) { const q = onRamp(LEN * k); for (const s of [-1, 1]) b.slab("#7B5E3F", s * 1.9, (q.y - 0.15) / 2, q.z - RAMP.z0, 0.22, Math.max(0.1, q.y - 0.15), 0.22); b.slab("#7B5E3F", 0, q.y * 0.5, q.z - RAMP.z0, 3.8, 0.16, 0.12); } for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const q = onRamp((i + 0.5) * LEN / 7); b.slab(i % 2 ? "#E53935" : "#FFFDE7", s * 2.18, q.y + 0.12, q.z - RAMP.z0, 0.12, 0.26, LEN / 7 - 0.04, -TILT); } b.slab("#FFFDE7", 3.3, 1.35, -0.8, 1.7, 0.95, 0.08).slab("#7B5E3F", 3.3, 0.45, -0.8, 0.12, 0.9, 0.1); return b.mesh(own); }
function chairs(own) { const b = new Bag(), c = ["#E53935", "#1E88E5", "#FDD835", "#43A047"]; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.slab(c[(i + (s > 0 ? 2 : 0)) % 4], s * 0.85, 0.12 + i * 0.17, 0, 1.6, 0.13, 0.9).slab("#D7CCC8", s * 0.85, 0.04 + i * 0.17, 0, 1.66, 0.035, 0.96); return b.mesh(own); }
function flamingo(own) { const b = new Bag(), P = "#FF80AB"; b.ring(P, 0, 0.12, 0, 0.62, 0.24, { rx: Math.PI / 2 }).ball("#F06292", 0, 0.26, -0.75, 0.24, { sy: 1.1, seg: 10 }); const c = new THREE.CatmullRomCurve3([[0, 0.2, 0.7], [0, 0.75, 0.98], [0, 1.2, 0.8], [0, 1.45, 0.95]].map(p => new THREE.Vector3(...p))); b.geo(new THREE.TubeGeometry(c, 20, 0.1, 9), P); b.ball(P, 0, 1.46, 1.0, 0.16, { sz: 1.2, seg: 10 }).ball("#212121", 0, 1.4, 1.2, 0.07, { sz: 1.6, seg: 8 }); return b.mesh(own); }

/** Which of her cars may go (never the pink one, nor the one she isn't here with), the dearest first. */
export const cars = () => (shared.get().ownedSkins || []).filter(k => k !== "pink" && SKINS[k]).map(k => ({ id: k, name: SKINS[k].name, price: SKIN_SHOP[k] ? SKIN_SHOP[k].price : 0 })).sort((a, b) => b.price - a.price);
const ready = () => live() && S.step === "policy" && !holy() && !WY.on && ctx.state === "footRun";
async function atRamp() {
    if (!ready()) return; const C = cars().slice(0, 5), o = { emoji: "🪧", color: "#8D6E63" }; if (!C.length) { says(T.car.none, 3.6); return; }
    const i = await choose(T.car.sign, T.car.ask, C.map(c => `${c.name} · ${L.times(M.carX(c.price))}`).concat(T.car.no), o); if (C[i] && ready()) start("car", { car: C[i] }).catch(e => console.error("[late] car", e));
}

// ── one stage for both ──
const btn = (t, go = false) => { const b = WY.el.firstChild; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = t; } WY.el.classList.toggle("go", go); b.style.display = t ? "" : "none"; }, key = t => (input.device === "touch" ? t : `${glyph("interact")} ${t}`), bar = v => { const i = WY.el.lastChild; i.style.display = v == null ? "none" : ""; if (v != null) i.firstChild.style.width = `${Math.round(cl(v, 0, 1) * 100)}%`; };
const bubble = (p, t, s = 2.6) => { if (ctx.foot.say) ctx.foot.say(p.obj, t, s); }, at = (x, y, z, v) => v.set(ORIGIN.x + x, y, ORIGIN.z + z), later = (s, f) => WY.todo.push({ t: s, f });
function splash(x, z, n = 24, k = 1.6) { SND.splash(k); const m = WY.wet || (WY.wet = WY.own(new THREE.MeshBasicMaterial({ color: "#E1F5FE", transparent: true, opacity: 0.9 }))), g = WY.drop || (WY.drop = WY.own(new THREE.IcosahedronGeometry(0.14, 0))); for (let i = 0; i < n; i++) { const q = new THREE.Mesh(g, m); q.scale.setScalar(0.6 + Math.random() * 1.4); q.position.set(x, 0.2, z); WY.g.add(q); WY.drops.push({ q, vx: (Math.random() - 0.5) * 7 * k, vy: 3 + Math.random() * 6 * k, vz: (Math.random() - 0.5) * 7 * k }); } }
export async function start(kind, o = {}) {
    const F = ctx.foot && ctx.foot.debug.F, me = F && F.lulu; if (!me || !ready() || !ctx.town || ctx.town.id !== "coney" || (kind === "ship" && !(B.ship && B.who && B.who.kind === "mine"))) return false; WY.on = true; try { await ensureModels(["town_mom", "town_brooklyn", "npcMan", "npcWoman"]); } catch (e) { WY.on = false; throw e; } if (ctx.state !== "footRun") { WY.on = false; return false; }
    const mine = [], own = x => { mine.push(x); return x; }, g = new THREE.Group(); g.name = "Late_way"; g.position.set(ORIGIN.x, 0, ORIGIN.z); ctx.scene.add(g); const P = CROWD[kind].map((w, i) => { const p = spawnPerson(w.key, { colors: w.colors }); p.obj.position.set(w.x, kind === "ship" ? 0.1 : 0.02, w.z); g.add(p.obj); if (w.wear) try { own({ dispose: wear(p, w.wear) }); } catch (e) { console.warn("[late] hats", e); } return { p, w, i, looks: false, a: 0 }; });
    const el = document.createElement("div"); el.className = "late-act"; el.innerHTML = "<b></b><i style=\"display:none\"><u></u></i>"; document.body.append(el); document.body.classList.add("late-swan"); const hold = { v: false }, press = { v: false }, dn = e => { if (e.target.closest && e.target.closest(".late-act")) { hold.v = press.v = true; e.preventDefault(); } }, up = () => { hold.v = false; }; document.addEventListener("pointerdown", dn, { passive: false }); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    Object.assign(WY, { kind, ph: "", t: 0, pt: 0, P, g, el, hold, press, own, todo: [], drops: [], wet: null, drop: null, c: null, l: null, cut: "", home: { x: F.pos.x, z: F.pos.z }, seen: 0, count: 0, car: o.car || null, step: 0, shake: 0, F, me, x: 0, frozen: 0, saidT: 0, hat: null });
    WY.free = () => { document.removeEventListener("pointerdown", dn); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); el.remove(); document.body.classList.remove("late-swan"); g.removeFromParent(); for (const m of mine) m.dispose(); if (RP.g) RP.g.visible = true; };
    if (kind === "car") buildCar(own); else buildShip(own);
    const ok = ctx.foot.script({ noPickups: true, footY: 0, update: (dt, q) => tick(dt, q || {}), camera: dt => camera(dt), abort: () => over("cut") }); if (!ok) { WY.free(); WY.on = false; return false; } note("way", { kind }); return true;
}
const go = ph => { WY.ph = ph; WY.pt = 0; WY.press.v = false; };
function tick(dt, q) {
    const s = WY; if (!s.on) return false; s.t += dt; s.pt += dt; s.saidT -= dt; s.shake = Math.max(0, s.shake - dt * 1.4); const act = !!(q.interact || q.confirm || s.press.v), held = !!(input.interactHeld || s.hold.v); s.press.v = false; for (const j of s.todo.filter(j => (j.t -= dt) <= 0)) { s.todo.splice(s.todo.indexOf(j), 1); j.f(); if (!s.on) return false; }
    for (let i = s.drops.length - 1; i >= 0; i--) { const d = s.drops[i]; d.vy -= 13 * dt; d.q.position.x += d.vx * dt; d.q.position.y += d.vy * dt; d.q.position.z += d.vz * dt; if (d.q.position.y < 0) { d.q.removeFromParent(); s.drops.splice(i, 1); } }
    if (s.hat) { s.hat.position.y = 0.14 + Math.sin(s.t * 1.6) * 0.06; s.hat.rotation.z = Math.sin(s.t * 1.7) * 0.15; }
    const r = s.ph === "coat" ? coat(dt, act) : s.kind === "car" ? carTick(dt, q, act, held) : shipTick(dt, q, act); if (r === false) return false; if (q.back && s.pt > 1 && ["sneak", "wait", "tie"].includes(s.ph)) { over("home"); return false; } return true;
}
/** The hat, the coat, the mustache: the same bag, wherever it waits. */
function coat(dt, act) {
    const s = WY, o = s.me.obj, h = s.bag; o.visible = true; o.position.set(ORIGIN.x + h.x, 0.05, ORIGIN.z + h.z); o.rotation.set(0, h.ry + Math.sin(s.pt) * 0.06, 0); s.F.pos.set(o.position.x, 0, o.position.z); if (s.pt > 1.2 && s.step < 1) { s.step = 1; hush(false); says(L.under[1], 3.2); s.me.act("reach"); }
    if (s.pt > 3.2 && s.step < 2) { s.step = 2; if (leave(s.kind, s.kind === "car" ? { lost: "2d:ownedSkins:" + s.car.id, x: M.carX(s.car.price) } : {})) look(s.me); SND.tone(520, 0.12, "triangle", 0.08, 780); } if (s.pt > 4.8 && s.step < 3) { s.step = 3; says(pick(T.lou), 3.4); }
    s.me.update(dt, {}); if (s.pt > (s.force.auto ? 5.2 : 8.4) || (s.step >= 3 && s.pt > 6 && act)) { over("gone"); return false; }
}
function over(how) {
    const s = WY; if (!s.on) return; s.on = false; s.last = { how, kind: s.kind, count: s.count, seen: s.seen, ph: s.ph }; s.free(); hush(false); s.me.obj.visible = true; s.me.hand = null; s.me.obj.rotation.set(0, Math.PI, 0); const gone = S.step === "gone", q = gone ? { x: ORIGIN.x + s.bag.x, z: ORIGIN.z + s.bag.z } : s.home; s.F.pos.set(q.x, 0, q.z); s.me.obj.position.set(q.x, 0, q.z); s.F.y = 0;
    if (s.kind === "ship") { B.away = null; captain(true); if (B.ship) { B.ship.position.set(BERTH.x, 0, BERTH.z); B.ship.rotation.set(0, 0, 0); if (B.shade) { B.shade.position.set(BERTH.x, 0, BERTH.z); B.shade.rotation.y = 0; } } if (B.plank) B.plank.visible = true; refresh(); }
    if (!gone) { S.witness = ""; S.sus = 0; } saveSoon(); note("wayOver", s.last); if (gone) emit("late:gone", { witness: S.witness, way: s.kind, seals: s.seen });
}

// ══════════ 🚗 THE CAR ══════════
function buildCar(own) {
    const s = WY; if (RP.g) RP.g.visible = false; const r = rampMesh(own); r.position.set(RAMP.x, 0, RAMP.z0); s.g.add(r); const c = chairs(own); c.position.set(HIDE.x, 0, HIDE.z); c.rotation.y = Math.PI / 2; s.g.add(c); s.auto = new THREE.Group(); s.auto.add(carCopy(s.car.id, own)); s.g.add(s.auto); s.s = 2.6;
    const b = new Bag(); b.cyl("#E53935", 0, 0.09, 0, 0.07, 0.18, { rx: Math.PI / 2, seg: 10 }); s.can = b.mesh(own); s.g.add(s.can); s.line = new THREE.Mesh(own(new THREE.CylinderGeometry(0.02, 0.02, 1, 6)), own(new THREE.MeshBasicMaterial({ color: "#FF4081" }))); s.line.frustumCulled = false; s.g.add(s.line); setCar(); s.from = { x: RAMP.x + 2.7, z: RAMP.z0 + 0.9 }; s.to = { x: HIDE.x + 1.1, z: HIDE.z + 1.95 }; s.bag = { x: HIDE.x + 1.3, z: HIDE.z + 0.6, ry: 0.3 }; go("sneak"); later(0.3, () => says(T.car.start, 3.6)); later(4.2, () => s.ph === "sneak" && says(T.car.start2, 3));
}
function setCar() { const s = WY, q = onRamp(s.s); s.auto.position.set(RAMP.x, q.y, q.z); s.auto.rotation.set(-TILT, 0, 0); s.can.position.set(RAMP.x + 0.75, onRamp(s.s - 1.45).y, onRamp(s.s - 1.45).z); }
/** The beach looks at the sea, then at its phone, then at the sea again; together while she sneaks, each in his own time once she has the string. */
function crowdCar(dt) { const s = WY, u = s.t; s.n = 0; for (const q of s.P) { const spread = s.ph === "sneak" ? q.i * 0.16 : q.i * 1.15, k = (u + spread) % (s.ph === "sneak" ? 4.5 : 3.9 + q.i * 0.35), L0 = ["roll", "fly", "saw"].includes(s.ph) ? true : k < (s.ph === "sneak" ? 2.0 : 2.2); if (L0 !== q.looks) { q.looks = L0; if (!L0) q.p.act("phone"); else if (s.saidT <= 0 && s.ph === "sneak") { s.saidT = 3.5; bubble(q.p, pick(T.car.looks), 1.5); } } if (L0) { s.n++; q.p.face(s.auto.position.x, s.auto.position.z, dt, 7); } else q.p.face(q.w.x + (q.i - 1) * 3, q.w.z - 8, dt, 5); q.p.update(dt, { point: s.ph === "fly" || (s.ph === "saw" && s.pt < 3) }); } }
function carTick(dt, q, act, held) {
    const s = WY, o = s.me.obj; crowdCar(dt); s.F.pos.set(ORIGIN.x + HIDE.x, 0, ORIGIN.z + HIDE.z);
    { const h = s.ph === "sneak" || s.ph === "wait"; s.line.visible = h; if (h) { _v.set(s.can.position.x, s.can.position.y + 0.1, s.can.position.z); _l.set(o.position.x - ORIGIN.x, 0.8, o.position.z - ORIGIN.z).sub(_v); const n = _l.length() || 1; s.line.scale.set(1, n, 1); s.line.position.copy(_v).addScaledVector(_l, 0.5); s.line.quaternion.setFromUnitVectors(UP, _l.divideScalar(n)); } }
    if (s.ph === "sneak") {
        const any = s.P.some(p => p.looks), want = s.force.auto ? !any && s.P.every(p => (s.t + p.i * 0.16) % 4.5 < 4.2) : held || Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3; s.frozen -= dt; const walk = want && s.frozen <= 0; if (walk) s.x = Math.min(1, s.x + dt / 5.4);
        if (walk && any && (s.lookT = (s.lookT || 0) + dt) > 0.32) { s.frozen = 1.1; s.lookT = 0; s.seen++; if (s.seen <= 3) noticed(1, "sneak"); const w = s.P.find(p => p.looks); bubble(w.p, pick(T.car.seen), 2.2); SND.tone(300, 0.15, "square", 0.05, 200); rumble(0.3, 0.3, 90); s.me.act("flinch"); } if (!any) s.lookT = 0;
        const x = s.from.x + (s.to.x - s.from.x) * s.x, z = s.from.z + (s.to.z - s.from.z) * s.x; o.position.set(ORIGIN.x + x, 0.04, ORIGIN.z + z); o.rotation.set(0, Math.atan2(s.to.x - s.from.x, s.to.z - s.from.z), 0); s.me.update(dt, { walk: walk ? 1.1 : 0, duck: true }); btn(any ? T.car.freeze : T.car.walk, !any); bar(s.x); if (s.x >= 1) { go("wait"); bar(null); says(T.car.behind, 3); }
        return true;
    }
    if (s.ph === "wait") { o.position.set(ORIGIN.x + s.to.x, 0.04, ORIGIN.z + s.to.z); o.rotation.set(0, -0.9, 0); s.me.update(dt, { sit: true }); btn(s.n ? key(T.car.pull(s.n)) : T.car.none2, s.n >= 2); if (s.n && s.pt > 0.8 && (act || (s.force.auto && s.n === (s.force.count || 3)))) { s.count = s.n; go("roll"); btn(""); s.v = 0; SND.tone(120, 0.5, "sawtooth", 0.09, 300); noticed([4, 2, 1, 0][s.count], "witness"); S.witness = "ramp"; } return true; }
    if (s.ph === "roll") { s.can.position.x += dt * 5; s.can.rotation.x += dt * 9; s.v += dt * (s.pt < 0.5 ? 2 : 13); s.s += s.v * dt; if (Math.floor(s.t * 9) !== Math.floor((s.t - dt) * 9)) SND.tone(110 + s.v * 9, 0.12, "sawtooth", 0.05, 130 + s.v * 9); s.me.update(dt, { sit: true }); if (s.s >= LEN) { go("fly"); s.y = RAMP.h + 0.1; s.z = RAMP.z1; s.vz = 14.5; s.vy = 5.4; rumble(0.6, 0.9, 500); bubble(s.P[1].p, T.car.fly, 2); } else { const q2 = onRamp(s.s); s.auto.position.set(RAMP.x, q2.y, q2.z); } return true; }
    if (s.ph === "fly") {
        s.me.update(dt, { sit: true }); if (!s.wetCar) { const d = dt * (Math.abs(s.vy) < 3.4 ? 0.3 : 1);          /* (at the top, the world holds its breath) */ s.vy -= 9.8 * d; s.y += s.vy * d; s.z += s.vz * d; s.auto.position.set(RAMP.x, s.y, s.z); s.auto.rotation.x += d * 0.55; if (s.y < -0.4) { s.wetCar = true; splash(RAMP.x, s.z, 40, 1.8); SND.crunch(0.5); rumble(0.9, 1, 500); s.shake = 0.5; s.hat = hatMesh(s.own); s.hat.position.set(RAMP.x + 1.6, 0.14, s.z + 1.2); s.g.add(s.hat); s.pt = 0; } }
        else { s.auto.position.y = Math.max(-3.2, -0.4 - s.pt * 0.75) + Math.sin(s.t * 2) * 0.05; s.auto.rotation.x += (0.5 - s.auto.rotation.x) * dt; if (Math.random() < dt * 6) splash(RAMP.x + Math.random() - 0.5, s.z, 1, 0.25); if (s.pt > 2.6) { go("saw"); s.wetCar = false; const said = T.car.saw.slice(); s.P.slice(0, Math.max(1, s.count)).forEach((p, i) => later(0.2 + i * 1.9, () => bubble(p.p, said[i], 2.4))); } } return true;
    }
    if (s.ph === "saw") { s.me.update(dt, { sit: true }); if (s.pt > (s.force.auto ? 1.4 : 1 + 1.9 * Math.max(1, s.count) + 1) || (s.pt > 1.4 && act)) { hush(true); go("coat"); says(T.car.under, 2.6); } return true; }
    return true;
}
// the ramp stands there while there's a policy to use it for (nobody else needs it), with its sign
export const RP = { g: null, own: [] };
const RSPOT = { r: 3.4, short: "RAMP", pos: () => (RP.g && ready() ? { x: ORIGIN.x + RAMP.x + 3.2, z: ORIGIN.z + RAMP.z0 - 1.4 } : null), label: () => `🚗 ${T.car.spot}`, act: () => { atRamp().catch(e => console.error("[late] ramp", e)); return true; } };
let rt = 0; hook("hud", dt => { if ((rt -= dt || 0) > 0) return; rt = 0.6; const want = live() && S.step === "policy" && ctx.town && ctx.town.active && ctx.town.id === "coney"; if (want === !!RP.g || WY.on) return; if (want) { const o = x => { RP.own.push(x); return x; }, m = RP.g = rampMesh(o); m.name = "Late_ramp"; m.position.set(ORIGIN.x + RAMP.x, 0, ORIGIN.z + RAMP.z0); ctx.scene.add(m); } else { RP.g.removeFromParent(); for (const x of RP.own) x.dispose(); RP.own = []; RP.g = null; } });

// ══════════ 🛥️ THE SHIP ══════════
function buildShip(own) {
    const s = WY, h = hut(own); h.position.set(HUT.x, 0, HUT.z); s.g.add(h); s.fl = flamingo(own); s.fl.visible = false; s.g.add(s.fl); s.tier = B.S.id; s.K = Object.assign(SEA.begin(s.tier), { x: 250, z: 268, a: Math.PI * 0.94, v: 5, turnRate: 0 }); B.away = "late"; captain(false); if (B.plank) B.plank.visible = false; s.bag = { x: HUT.x, z: HUT.z + 2.1, ry: 0.25 }; s.n0 = 0; s.tie = 0; s.horns = 4; go("tie"); later(0.4, () => says(T.ship.start, 3.8)); later(4.6, () => s.ph === "tie" && says(T.ship.start2, 3));
}
const captain = on => { const c = PP.list.captain, o = c && c.p && c.p.obj; if (o) o.visible = on; };          // (out for ice cream)
const shipAt = (u, y, v, to) => { to.set(u, y, v); B.ship.localToWorld(to); return to; };
/** How far the bow is from the pier's rail (m). */
const left = () => { const S0 = SHIPS[WY.tier]; return WY.K.x - S0.L * (1 - SEA.PIVOT) + 54.2; };
function shipTick(dt, q, act) {
    const s = WY, o = s.me.obj, K = s.K; if (!B.ship) { over("cut"); return false; } s.F.pos.set(ORIGIN.x + (s.ph === "home" ? HUT.x : BERTH.x), 0, ORIGIN.z + (s.ph === "home" ? HUT.z + 2 : BERTH.z)); for (const p of s.P) { if (s.ph === "tie" || s.ph === "float") p.p.update(dt, {}); }
    if (s.ph === "tie") {
        // the wheel wants to go somewhere else; straight for four seconds, and the belt is tight
        const drift = Math.sin(s.t * 0.9) * 0.55 + Math.sin(s.t * 2.3 + 1) * 0.35, x = s.force.auto ? cl(-s.n0 * 4, -1, 1) : input.moveX || 0; s.n0 = cl(s.n0 + (drift + x * 1.5) * dt * 0.9, -1, 1); const good = Math.abs(s.n0) < 0.3; s.tie = cl(s.tie + (good ? dt / 4.2 : -dt / 9), 0, 1); if (!good && (s.off = (s.off || 0) + dt) > 3.5 && s.seen < 2) { s.off = 0; s.seen++; noticed(1, "wheel"); says(pick(T.ship.crooked), 2.6); } if (good) s.off = 0;
        K.x += Math.cos(K.a) * K.v * dt; K.z += Math.sin(K.a) * K.v * dt; K.a = Math.PI * 0.94 + s.n0 * 0.12; K.rud = s.n0; place(K, s.t); if (SL.wheel) SL.wheel.rotation.x = s.n0 * 2.6; shipAt(HELM.u - 1.05, HELM.y + 0.01, 0, _v); o.position.copy(_v); o.rotation.set(0, Math.PI / 2 - K.a, 0); shipAt(33.62, HELM.y + 1.3, s.n0 * 0.12, _l); s.me.hand = { x: _l.x, y: _l.y, z: _l.z, w: 0.95, lean: 0.03 }; s.me.update(dt, {}); btn(good ? T.ship.tight : s.n0 > 0 ? T.ship.left : T.ship.right, good); bar(s.tie);
        if (s.tie >= 1) { s.me.hand = null; go("float"); bar(null); btn(""); const q2 = SEA.at(K, -7, 0); s.fx = q2.x; s.fz = q2.z; s.fl.visible = true; splash(s.fx, s.fz, 14, 0.6); says(T.ship.float, 3.4); } return true;
    }
    if (s.ph === "float") {
        K.x += Math.cos(K.a) * 7 * dt; K.z += Math.sin(K.a) * 7 * dt; K.rud = 0; place(K, s.t); s.fx -= dt * 1.5; s.fz -= dt * 1.1; const b = Math.sin(s.t * 1.7) * 0.06; s.fl.position.set(s.fx, b, s.fz); s.fl.rotation.y = -2.5; o.position.set(ORIGIN.x + s.fx, 0.08 + b, ORIGIN.z + s.fz); o.rotation.set(0, -2.5, 0); s.me.update(dt, { sit: true }); if (Math.floor(s.t * 1.4) !== Math.floor((s.t - dt) * 1.4)) SND.tone(1300, 0.05, "sine", 0.012, 900);
        if (s.pt > (s.force.auto ? 1.5 : 5) || (s.pt > 1.4 && act)) { s.fl.visible = false; o.visible = false; hush(true); go("home"); Object.assign(K, { x: 92 + SHIPS[s.tier].L * (1 - SEA.PIVOT), z: 187.6, a: Math.PI, v: 6.2, turnRate: 0, rud: 0 }); for (const p of s.P) p.a = 0; says(T.ship.home, 3.4); } return true;
    }
    if (s.ph === "home") {
        const d = left(); if (d > 0) { K.x -= Math.min(K.v, 2.2 + d * 0.5) * dt; place(K, s.t); s.x = 1 - d / 146; } const near = cl(1 - d / 40, 0, 1);
        s.n = 0; for (const p of s.P) { p.a = Math.max(0, p.a - dt / [4.6, 3.3, 5.8][p.i]); if (p.horn != null && (p.horn -= dt) <= 0) { p.horn = null; p.a = 1; bubble(p.p, pick(T.ship.look), 1.6); } const was = p.looks; p.looks = p.a > 0.02; if (p.looks) { s.n++; p.p.face(10, 187, dt, 7); } else p.p.face(p.w.x - 6, p.w.z + (p.i - 1) * 3, dt, 4); if (was && !p.looks) p.p.act("phone"); p.p.update(dt, { point: p.looks && near > 0.6 }); }
        bar(s.x); btn(s.horns > 0 ? key(T.ship.horn(s.n, s.horns)) : T.ship.none(s.n), d < 30 && d > 6 && s.n < 3); if (s.horns > 0 && s.pt > 0.8 && ((act && !(s.hornT > s.t)) || (s.force.auto && !s.blew && d < 17))) { s.blew = true; s.hornT = s.t + 1; s.horns--; SND.horn(1.3, 0, [1, 0.92, 0.84][s.tier]); rumble(0.4, 0.6, 400); for (const p of s.P) p.horn = 0.35 + p.i * 0.55; }
        if (d <= 0) { s.count = s.n; SND.crunch(1.2); SND.creak(); SND.splash(1); rumble(1, 1, 700); s.shake = 1; btn(""); bar(null); if (!s.count) { says(T.ship.unseen, 3.6); note("unseen", { way: "ship" }); later(2.6, () => { hush(false); over("unseen"); }); go("dud"); return true; } noticed([4, 2, 1, 0][s.count], "witness"); S.witness = "boards"; go("saw"); s.P.filter(p => p.looks).forEach((p, i) => later(0.9 + i * 2.1, () => bubble(p.p, T.ship.saw[i], 2.7))); }
        return true;
    }
    if (s.ph === "saw" || s.ph === "dud") { place(K, s.t); for (const p of s.P) { p.p.face(-40, 187, dt, 6); p.p.update(dt, { point: s.ph === "saw" && s.pt < 5 }); } if (s.ph === "saw" && (s.pt > (s.force.auto ? 2 : 1.4 + s.count * 2.1) || (s.pt > 1.6 && act))) { go("coat"); s.c = null; says(L.under[0], 2.6); } return true; }
    return true;
}
// her own ship, at its own wheel: one more thing to do there while there's a policy (the captain is out for ice cream)
addPiece("late", b => { if (!b.ship || !b.who || b.who.kind !== "mine") return {}; const off = action({ id: "lateShip", first: true, label: () => `🌊 ${T.ship.spot}`, u: HELM.u - 1.1, v: 1.5, y: HELM.y, r: 1.1, can: () => ready(), act: () => { start("ship").catch(e => console.error("[late] ship", e)); } }); return { dispose() { off(); } }; });

// ══════════ the lens ══════════
function camera(dt) {
    const s = WY, cam = ctx.camera, tall = cam.aspect < 1, V = new THREE.Vector3(), Q = new THREE.Vector3(); let fov = tall ? 62 : 50, cut = s.ph;
    if (s.ph === "coat") { const h = s.bag; at(h.x + 0.9, 1.5, h.z + (tall ? 3.9 : 3.3), V); at(h.x, tall ? 1.05 : 1.2, h.z, Q); fov = tall ? 48 : 40; }
    else if (s.kind === "car") {
        if (s.ph === "sneak" || s.ph === "wait") { cut = "sneak"; /* (behind where she's going: she walks toward the lens, the car and the three of them beyond; at the end it looks along the string, over her shoulder) */ const k = s.ph === "wait" ? 1 : ease(s.x), mix = (a, b) => a + (b - a) * k;
            at(mix(tall ? -127 : -125.6, tall ? -127.3 : -126.6), mix(2.3, 2.5), mix(tall ? 124.6 : 124, 123), V); at(-141, mix(1.1, 0.7), mix(tall ? 125 : 123.4, tall ? 123.2 : 122.4), Q); fov = mix(tall ? 57 : 44, tall ? 60 : 46); }
        else if (s.ph === "fly" && s.wetCar) { cut = "splash"; at(RAMP.x + (tall ? 4.4 : 6.2), 3.0, s.z - (tall ? 8.8 : 6.2), V); at(RAMP.x + (tall ? 0.35 : 0.9), 0.4, s.z + 0.8, Q); fov = tall ? 56 : 44; }
        else if (s.ph === "roll" || s.ph === "fly") { cut = "roll"; const c = s.auto.position; at(RAMP.x + (tall ? 29 : 21), 4.8, 152 + (tall ? 4 : 2), V); at(RAMP.x + 1, Math.max(0.8, c.y * 0.6 + 0.8), Math.min(c.z + 1.5, 172), Q); fov = tall ? 60 : 46; }
        else { at(tall ? -142.4 : -144.5, 2.3, 117.6, V); at(-152.6, 1.1, 120.3, Q); fov = tall ? 70 : 48; } }
    else if (s.ph === "tie") { shipAt(HELM.u - (tall ? 3.6 : 3.1), HELM.y + 2.1, tall ? 0.9 : 1.2, V); shipAt(HELM.u + 9, HELM.y + 0.4, -0.6, Q); fov = tall ? 70 : 56; }
    else if (s.ph === "float") { at(s.fx + (tall ? 7.4 : 6), 2.4, s.fz - 3.4, V); at(s.fx - 4, tall ? 2.0 : 1.6, s.fz + 0.6, Q); fov = tall ? 62 : 48; }
    else { cut = "home"; if (tall) { at(-65.4, 5.0, 178.6, V); at(-47, 2.2, 182.4 + 4.4 * ease(s.ph === "home" ? s.x : 1), Q); fov = 72; } else { at(-64.5, 4.0, 180.6, V); at(-44, 2.8, 189, Q); fov = 54; } }
    if (!s.c || cut !== s.cut) { s.c = V.clone(); s.l = Q.clone(); cam.fov = fov; } else { const k = 1 - Math.exp(-dt * (s.ph === "tie" ? 14 : 4)); s.c.lerp(V, k); s.l.lerp(Q, k); } s.cut = cut; cam.position.copy(s.c); if (s.shake > 0) { const j = s.shake * s.shake * 0.35; cam.position.x += Math.sin(s.t * 61) * j; cam.position.y += Math.sin(s.t * 73) * j; }
    cam.up.set(0, 1, 0); cam.lookAt(s.l); cam.fov += (fov - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); ctx.cam.snap(); return true;
}
const drop = () => { if (!WY.on) return; WY.on = false; WY.free(); hush(false); if (WY.kind === "ship") { captain(true); B.away = null; } }; on("title", drop); on("coney:gone", drop);
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(RSPOT); });
