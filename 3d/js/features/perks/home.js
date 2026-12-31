// features/perks/home.js — 🏠 WHY OWN A HOME: what her own house gives (and Ima's weaker version), added to the rooms from
// outside — realestate's and decor's rooms are theirs; this only adds ✋ spots / wraps two of theirs after they're built
// (the interiors engine's `interior:enter` + `current()`), and listens to realestate:enter / decor:dinner.
//
//   her own home (realestateHouse, mode "owner", no tenant):
//     🛏️ the bed        → 😴 Rested (once a real day; its own ✋ at the bed's side — decor's "change the bed" stays)
//     🧊 the fridge     → 🍽️ Fed, a real meal (once a real day)
//     📦 the boxes      → THE STASH: 12 slots shared by every home she owns (+ a hotel room), the houseitems bag ↔ the stash
//     🚓 the hide-out   → walked in with the cops after her and none right behind (HIDE_CLOSE): they give up (ctx.law.clearHeat)
//   Ima's house (luluHome): 😴 a nap in her old bed (a short Rested) · Ima's dinner (decor:dinner) → a short Fed. No stash.
//   ctx.perks.room(rt, { bed, stash }) puts the bed + stash ✋ in any room (ci/hotel) · ctx.perks.hideout() cools the cops.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { CUR as RE_CUR } from "../realestate/house.js";
import { HOUSE_SPOTS } from "../decor/house.js";
import { dissolve } from "../../core/transition.js";
import { S, give, once, log } from "./index.js";
import { L, WEAK, STASH_MAX, HIDE_CLOSE } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const say = (rt, text, emoji = "🏠") => rt.say("Lulu", text, { emoji });
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: Date.now() }, d)); if (log.length > 60) log.shift(); };

// ── the bed ──
/** Is it bedtime on her clock? */
const night = () => { const h = new Date().getHours(); return h >= 21 || h < 5; };
/** 🛌 She really lies down (ci/polish-connect: "sleep" was a joke said standing beside the bed): bed = { x, foot: z of its foot end, top: m }, its
 *  head toward −z (Ima's house, her own homes); ry: turned, round its foot end (an apartment, where she pushed it herself). Her own frame step while she sleeps; the light goes low; then she's on her feet again. */
const ZZZ = 3.4;
/** Her blanket, up to her chest: shoes, legs and skirt are all under it, from wherever one looks. (made for the nap, gone after it) */
function blanket(bed) {
    const NX = 18, NZ = 16, W = 0.56, L0 = 0.14, L1 = -0.93, pos = [], idx = [], ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const v = j / NZ, u = i / NX * 2 - 1, z = L0 + (L1 - L0) * v, side = 1 - Math.pow(Math.abs(u), 3.2), h = (0.33 - 0.13 * ease((v - 0.45) / 0.55)) * ease(v / 0.12);
        pos.push(u * W, 0.015 + h * side + Math.sin(i * 1.3 + j * 0.9) * 0.006 * side, z);
        if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#E79AB4", roughness: 0.95, side: THREE.DoubleSide })); m.name = "PerksBlanket"; m.castShadow = m.receiveShadow = true;
    m.position.set(bed.x, bed.top, bed.foot); m.rotation.y = bed.ry || 0;
    return m;
}
const _ray = new THREE.Raycaster(), _from = new THREE.Vector3(), _down = new THREE.Vector3(0, -1, 0);
/** How high the bed really is where she'll lie: her own homes start with a mattress on the floor, the race car is higher than the rest, Ima's
 *  turns into an air mattress. (laid at one height for all, she and her blanket floated 40 cm over the mattress) */
export function bedTop(rt, bed) {
    const root = rt.set && rt.set.scene, her = rt.lulu && rt.lulu.obj; if (!root) return bed.top;
    const hits = [], meshes = [];
    const walk = o => { if (o === her || !o.visible || o.name === "PerksBlanket") return; if (o.isMesh && !o.isSkinnedMesh) meshes.push(o); for (const c of o.children) walk(c); };      // (no sprites: the bubbles can't be measured)
    root.updateMatrixWorld(); walk(root);
    const S = Math.sin(bed.ry || 0), C = Math.cos(bed.ry || 0), at = (x, dz) => { const u = x - bed.x; _ray.set(_from.set(bed.x + u * C - dz * S, 1.15, bed.foot - u * S - dz * C), _down); _ray.far = 1.2; const h = _ray.intersectObjects(meshes, false)[0]; return h ? h.point.y : 0; };
    for (const dz of [0.35, 0.75, 1.1]) { const y = at(bed.x, dz); if (y > 0) hits.push(y); }
    hits.sort((a, b) => a - b);
    const y = hits.length ? hits[hits.length >> 1] : -1;
    if (!(y > 0.1 && y < 1)) return bed.top;
    const pillow = Math.max(at(bed.x - 0.22, 1.45), at(bed.x + 0.22, 1.45));      // (kugel-shaped ones are high: her head sank into the loaf)
    return y + 0.05 + Math.max(0, Math.min(0.06, pillow - y - 0.11));
}
async function lieDown(rt, bed) {
    bed = Object.assign({}, bed, { top: bedTop(rt, bed) });
    const o = rt.lulu.obj, back = { x: o.position.x, z: o.position.z, ry: o.rotation.y }, set = rt.set, key = set.keyLevel;
    const dim = [set.hemi, set.sun, set.fill].filter(l => l && l.isLight).map(l => [l, l.intensity]), low = on => { set.keyLevel = on ? key * 0.3 : key; for (const [l, v] of dim) l.intensity = on ? v * 0.45 : v; };
    const quilt = blanket(bed), ry = bed.ry || 0, order = o.rotation.order, B = bed.room, off = (u, y, v) => { const x = bed.x + u * Math.cos(ry) + v * Math.sin(ry), z = bed.foot - u * Math.sin(ry) + v * Math.cos(ry); return new THREE.Vector3(B ? Math.min(B.x1, Math.max(B.x0, x)) : x, bed.top + y, B ? Math.max(B.z0, z) : z); };
    rt.busy = true;
    dissolve(() => {
        rt.add(quilt);
        // (asleep nobody talks: her line about the empty house came up over her face)
        if (rt.bubbles) rt.bubbles.clear();
        rt.bubble = function (text, at, ...a) { if (at !== o) return Object.getPrototypeOf(rt).bubble.call(this, text, at, ...a); };
        rt.updateLulu = function (dt) { o.rotation.set(-Math.PI / 2, ry, 0, "YXZ"); o.position.set(bed.x, bed.top, bed.foot); this.vel.set(0, 0, 0); this.lulu.update(dt, {}); };
        // (from the foot of the bed, a little to the side: her face on the pillow. The room's own lens stood behind her head and saw two shoes)
        // (a wide screen comes closer: from there the bed was a small thing in a big dark room)
        rt.updateCamera = () => { const c = set.camera, k = c.aspect > 1.2 ? 0.66 : 1; c.position.copy(off(0.34, 1.58 * (k < 1 ? 0.8 : 1), -0.95 + 2.65 * k)); c.lookAt(off(0.1, 0, -0.95)); c.updateMatrixWorld(); };
        rt.updateLulu(0); low(true); rt.updateCamera(0);
    }, { ms: 700 });
    await rt.wait(0.9);
    if (!rt.disposed) { const z = new THREE.Object3D(); z.position.copy(off(-0.5, 0.75, -1.75)); rt.add(z); rt.bubble("Zzz…", z, ZZZ - 0.9); }
    await rt.wait(ZZZ);
    if (rt.disposed) return false;
    dissolve(() => {
        quilt.removeFromParent(); quilt.geometry.dispose(); quilt.material.dispose();
        delete rt.updateLulu; delete rt.updateCamera; delete rt.bubble;
        o.rotation.set(0, back.ry, 0, order); o.position.set(back.x, 0, back.z);
        low(false);
        rt.updateCamera(0, true);
    }, { ms: 700 });
    rt.busy = false;
    await rt.wait(0.8);
    return !rt.disposed;
}
async function sleep(rt, { weak = false, from = "home", bed = null } = {}) {
    const key = weak ? "imaBed" : "bed", fresh = once(key, true), late = night();
    if (!bed) {                                                        // (a bed we don't know the shape of: the line, as ever)
        if (!fresh) { await say(rt, L.bedAgain, "😴"); return false; }
        await say(rt, pick(weak ? L.imaBed : L.bed), "😴");
        if (rt.disposed) return false;
    } else {
        rt.bubble(pick(late ? L.goodnight : weak ? L.imaBed : L.bed), rt.lulu.obj, 2.4);
        rt.busy = true;
        await rt.wait(1.8);
        if (rt.disposed || !await lieDown(rt, bed)) return false;
        rt.bubble(fresh ? pick(late ? L.upNight : L.up) : L.bedAgain, rt.lulu.obj, 3);
        if (!fresh) return false;
    }
    once(key);
    give("rested", { mins: weak ? WEAK.rested : undefined, from });
    note("sleep", { weak, from });
    return true;
}
// ── the kitchen ──
async function eat(rt, from = "home") {
    if (!once("meal", true)) { await say(rt, L.mealDone, "🍽️"); return false; }
    await say(rt, pick(L.meal), "🍽️");
    if (rt.disposed) return false;
    once("meal");
    give("fed", { from });
    note("meal", { from });
    return true;
}
// ── the stash (one, shared by her homes + a hotel room she's checked into) ──
const bagCap = () => { const c = ctx.houseitems && ctx.houseitems.debug && ctx.houseitems.debug.CAP; return typeof c === "number" ? c : 3; };
const itemName = id => { const I = ctx.houseitems && ctx.houseitems.debug && ctx.houseitems.debug.ITEMS; const d = I && I[id]; return d ? `${d.emoji} ${d.name}` : id; };
/** Put the bag's i-th thing away → true. */
export function stashPut(i) {
    const H = ctx.houseitems; if (!H) return false;
    const it = H.bag[i];
    if (!it || S.stash.length >= STASH_MAX) return false;
    if (!H.take(it.id)) return false;
    S.stash.push({ id: it.id, from: it.from || null, stolen: !!it.stolen });
    saveSoon(); note("stash", { id: it.id, put: true });
    return true;
}
/** Take the stash's j-th thing out into the bag → true. */
export function stashTake(j) {
    const H = ctx.houseitems; if (!H) return false;
    const it = S.stash[j];
    if (!it || H.bag.length >= bagCap()) return false;
    if (!H.add(it.id, it.from, it.stolen)) return false;
    S.stash.splice(j, 1);
    saveSoon(); note("stash", { id: it.id, put: false });
    return true;
}
async function stash(rt) {
    for (let guard = 0; guard < 20 && !rt.disposed; guard++) {
        const H = ctx.houseitems, bag = H ? H.bag : [];
        const opts = [], acts = [];
        bag.forEach((it, i) => { opts.push(`⬇️ Put away ${it.emoji} ${it.name}`); acts.push(() => (S.stash.length >= STASH_MAX ? say(rt, L.stashFull, "📦") : stashPut(i))); });
        // (the stash grouped: one row per kind, ×n)
        const seen = new Map();
        S.stash.forEach((it, j) => { if (!seen.has(it.id)) seen.set(it.id, { j, n: 0 }); seen.get(it.id).n++; });
        for (const [id, g] of seen) { opts.push(`⬆️ Take ${itemName(id)}${g.n > 1 ? ` ×${g.n}` : ""}`); acts.push(() => (bag.length >= bagCap() ? say(rt, L.bagFull, "📦") : stashTake(g.j))); }
        opts.push("‹ Done");
        const head = S.stash.length ? `${L.stash} — ${S.stash.length}/${STASH_MAX}` : `${L.stash} — ${L.stashEmpty}`;
        const k = await rt.choose("Lulu", head, opts, { emoji: "📦" });
        if (k < 0 || k >= acts.length) return;
        const r = acts[k]();
        if (r && r.then) await r;
    }
}
// ── the hide-out ──
const HIDE = { pend: null };
/** Cool the cops: the chase ends, the fugitive stretch ends, a new face to the cops this run (law's own clearHeat). */
export function hideout(line = true, rt = null, close = false) {
    if (!ctx.law || !ctx.law.clearHeat) return false;
    if (close) { if (line && rt && !rt.disposed && rt.lulu) rt.bubble(L.hidNo, rt.lulu.obj, 2.8); note("hideout", { refused: true }); return false; }
    const was = (ctx.law.wanted | 0) > 0 || !!ctx.law.chasing;
    try { ctx.law.clearHeat(""); } catch (e) { console.error("[perks] hideout", e); return false; }
    note("hideout", { was });
    if (line && rt && !rt.disposed && rt.lulu) rt.bubble(pick(L.hid), rt.lulu.obj, 2.8);
    return was;
}
// (she went in her own front door: was she wanted, was a cop right behind her? — foot is still running at this moment)
/** Is a cop right behind her now? Then he saw where she went in, and hiding there doesn't count (her house, the bunker). */
export const tailed = () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, ch = F && F.chase && !F.chase.giveUp ? F.chase : null; return !!(ch && ch.dist < HIDE_CLOSE); };
on("realestate:enter", e => {
    HIDE.pend = null;
    if (!e || e.mode !== "owner") return;
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, ch = F && F.chase && !F.chase.giveUp ? F.chase : null;
    const wanted = (ctx.law && (ctx.law.wanted | 0) > 0) || !!ch;
    if (wanted) HIDE.pend = { close: tailed(), t: Date.now() };
});

/** The bed + stash ✋ in ANY room (ci/hotel's room): spots { bed: {x, z}, stash: {x, z} } (either may be left out). */
export function room(rt, spots = {}, { from = "hotel" } = {}) {
    if (!rt || !rt.hot) return false;
    if (spots.bed) rt.hot({ id: "perks:bed", x: spots.bed.x, z: spots.bed.z, r: spots.bed.r || 1.2, label: () => (once("bed", true) ? "😴 Sleep (rested)" : "🛏️ Look at the bed"), action: r => sleep(r, { from }) });
    if (spots.stash) rt.hot({ id: "perks:stash", x: spots.stash.x, z: spots.stash.z, r: spots.stash.r || 1.1, label: () => `📦 Open your stash (${S.stash.length}/${STASH_MAX})`, action: r => stash(r) });
    if (spots.meal) rt.hot({ id: "perks:meal", x: spots.meal.x, z: spots.meal.z, r: spots.meal.r || 1.1, label: () => (once("meal", true) ? "🍽️ Eat (fed)" : "🍽️ Look in the minibar"), action: r => eat(r, from) });
    return true;
}

/** Wrap one of the room's own ✋ spots: `label` / `action` replaced, the old action kept as `old` (→ the original). */
function wrap(rt, id, label, action) {
    const h = rt.hots.find(x => x.id === id);
    if (!h) return null;
    const old = h.action;
    h.label = label; h.action = r => action(r, old);
    return h;
}
function ownHome(rt) {
    const V = rt.data && rt.data.V;
    if (!V || !V.owner || V.tenant || RE_CUR.mode !== "owner") return;
    // 🛏️ the bed — sleep (its own ✋ at the bed's side: the ✋ in front of it stays decor's "change the bed")
    rt.hot({ id: "perks:bed", x: V.bx - 2.7, z: -0.9, r: 1.0, label: () => (night() ? "😴 Go to bed" : "😴 Take a nap"), action: r => { const T = V.stuff, b = T && T.bed(), P = T && T.plan; if (T && !b) return sleep(r); let room = null; if (b) { const i = Math.floor((b.x - P.X0) / ((P.X1 - P.X0) / P.n)), w = (P.X1 - P.X0) / P.n; room = { x0: P.X0 + i * w + 0.25, x1: P.X0 + (i + 1) * w - 0.25, z0: -P.z + 0.25 }; } return sleep(r, { bed: b ? { ...b, room } : { x: V.bx - 1.7, foot: -0.95, top: 0.62 } }); } });
    { const T = V.stuff, b = T && T.bed(), q = b && T.front(b.key, 0.4, true), h = q && rt.hots.find(h => h.id === "perks:bed"); if (h) Object.assign(h, { x: q.x, z: q.z, look: q.look }); }          // (an apartment: beside the bed, wherever she pushed it; house.js › settled moves it along)
    // 🧊 the fridge → a real meal
    wrap(rt, "fridge", () => (once("meal", true) ? "🧊 The fridge — eat (🍽️ fed)" : "🧊 The fridge"), (r, old) => (once("meal", true) ? eat(r) : old(r)));
    // 📦 the boxes → the stash
    if (!wrap(rt, "boxes", () => `📦 Open your stash (${S.stash.length}/${STASH_MAX})`, r => stash(r)))
        rt.hot({ id: "perks:stash", x: V.lx - 0.6, z: 1.8, r: 1.1, label: () => `📦 Open your stash (${S.stash.length}/${STASH_MAX})`, action: r => stash(r) });
    // 🚓 the hide-out
    const P = HIDE.pend; HIDE.pend = null;
    if (P && Date.now() - P.t < 15000) {
        if (P.close) { rt.wait(0.9).then(() => { if (!rt.disposed) rt.bubble(L.hidNo, rt.lulu.obj, 2.8); }); note("hideout", { refused: true }); }
        else rt.wait(1.4).then(() => { if (!rt.disposed) hideout(true, rt); });
    }
}
function imaHouse(rt) {
    const b = HOUSE_SPOTS && HOUSE_SPOTS.bed;
    if (!b) return;
    rt.hot({ id: "perks:imaBed", x: b.x, z: b.z - 0.4, r: 1.2, label: () => (night() ? "😴 Go to bed" : "😴 Nap in your old bed"), action: r => sleep(r, { weak: true, from: "Ima's", bed: { x: b.x, foot: -0.95, top: 0.62 } }) });
}
on("interior:enter", e => {
    const id = e && e.id, rt = current();
    if (!rt || !rt.hots) return;
    try {
        if (id === "realestateHouse") ownHome(rt);
        else if (id === "luluHome") imaHouse(rt);
    } catch (err) { console.error("[perks] home", err); }
});
// Ima's dinner: a short Fed
on("decor:dinner", e => { if (e && e.first && once("imaDinner")) give("fed", { mins: WEAK.fed, from: "Ima's dinner" }); });

export const HOME = { HIDE, sleep, eat, stash, stashPut, stashTake };
