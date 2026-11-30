// features/impound — 🔩 BREAKING INTO THE IMPOUND LOT (on foot, opt-in; cartoon). Her own car is behind the fence:
//   ✋ at the LOOSE FENCE PANEL (the front fence, left of the gate) → she squeezes through (foot.script: she sneaks around
//   inside the 12 × 12 lot under her own steam — the stick, camera-relative; the run button = faster + louder) ·
//   BRUNO the night guard paces the back of the lot with a flashlight (a view cone that turns now and then toward his
//   sandwich) and a CAMERA sweeps from the front corner (a cone) — both drawn on the ground, so she can see them ·
//   being in a cone fills the "?" meter; full = SPOTTED: the first time Bruno's ⚠️ look ("…must've been a raccoon"),
//   spotted again while that's live = "STOP!" → she's out of the gate with him after her (ctx.foot.startChase with
//   GRAND THEFT AUTO (HER OWN CAR)) · at her car ✋ HOTWIRE (a couple of seconds unseen) → the gate crashes open and the
//   car rolls out to the kerb (index.js release): a clean getaway, no fee · ✋ at the panel again = sneak back out.
//   One try a REAL day: after it Bruno is EXTRA AWAKE (wider, longer light; he never turns to his sandwich).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { input } from "../../input.js";
import { saveSoon } from "../../core/save.js";
import { ensureModels, models, findNodes } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { TUNE, CHARGE, AID, L } from "./data.js";
import { tone } from "../interiors/fx.js";
import { cloneWithColors } from "../../models.js";
import { SKINS } from "../../car.js";
import { kerbAt } from "../places/out.js";

const K = TUNE;
export const BR = { built: false, town: "", F: null, guard: null, gT: 0, gU: 0, gDir: 1, gYaw: 0, look: 0, meter: 0, camYaw: 0, camT: 0,
    run: null, rm: null, fanG: null, fanC: null, panel: null, creakT: 0, geos: [], mats: [], force: {} };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const pick = a => a[Math.floor(Math.random() * a.length)];

/** The lot's frame: centre, f (toward the street), u (along the face), from ctx.civic's impound spot. */
function frame() {
    const sp = ctx.civic && ctx.civic.spot("impound");
    if (!sp || sp.cx == null) return null;
    let fx = sp.x - sp.cx, fz = sp.z - sp.cz; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    return { cx: sp.cx, cz: sp.cz, fx, fz, ux: fz, uz: -fx, gx: sp.x, gz: sp.z, rot: sp.rot };
}
const at = (Fr, f, u) => ({ x: Fr.cx + Fr.fx * f + Fr.ux * u, z: Fr.cz + Fr.fz * f + Fr.uz * u });
const local = (Fr, x, z) => ({ f: (x - Fr.cx) * Fr.fx + (z - Fr.cz) * Fr.fz, u: (x - Fr.cx) * Fr.ux + (z - Fr.cz) * Fr.uz });
export function panelSpot() { const Fr = frame(); return Fr ? at(Fr, K.lot.half + 1.0, K.panel.u) : null; }
/** Just inside the panel (where she comes up after squeezing under) · just outside it. */
const inside = Fr => at(Fr, K.lot.half - 0.6, K.panel.u), outside = Fr => at(Fr, K.lot.half + 1.3, K.panel.u);
const SV = () => (ctx.impound && ctx.impound.debug ? ctx.impound.debug.SAVE : null);
/** Bruno is EXTRA AWAKE for the rest of a day in which he actually CHASED her (not just after any try — ci/impoundfix). */
const awake = () => { const S = SV(); return !!(S && S.chaseDay === today()); };

// ── the props: Bruno, two light fans on the ground ───────────────────────
function fan(r, deg, color) {
    const g = new THREE.CircleGeometry(r, 20, Math.PI / 2 - (deg * Math.PI / 180) / 2, deg * Math.PI / 180);
    // (the arc is centred on +Y; turned flat it must point +Z — the way seen() looks: (sin yaw, cos yaw). It was turned
    //  to −Z: every light was DRAWN pointing the opposite way from where it saw — ci/impoundfix)
    g.rotateX(Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
    BR.geos.push(g); BR.mats.push(m);
    const o = new THREE.Mesh(g, m); o.position.y = K.fanY; o.renderOrder = 2;
    return o;
}
function build() {
    clearProps();
    const Fr = frame();
    if (!Fr) return;
    BR.built = true; BR.town = ctx.town.id; BR.Fr = Fr;
    const aw = awake();
    BR.fanG = fan(aw ? K.guard.awakeR : K.guard.r, aw ? K.guard.awakeDeg : K.guard.deg, "#FFF59D");
    BR.fanC = fan(K.cam.r, K.cam.deg, "#EF9A9A");
    ctx.scene.add(BR.fanG, BR.fanC);
    BR.panel = buildPanel(Fr);
    BR.booth = buildBooth(Fr);
    BR.meterObj = buildMeter();
    BR.camObj = buildCamera(Fr);
    BR.fuseObj = buildFuse(Fr);
    ctx.scene.add(BR.panel, BR.booth, BR.meterObj, BR.camObj, BR.fuseObj);
    BR.hidSandwich = false; BR.camOff = 0; BR.fuseCool = 0; BR.keysTaken = false;
    BR.ph = 0; BR.phT = 0;
    BR.gU = K.guard.right; BR.gDir = -1; BR.look = 0; BR.meter = 0;
    ensureModels(["heistGuard", "npcMan"]).then(() => {
        if (!BR.built || BR.guard) return;
        const key = models.heistGuard ? "heistGuard" : models.npcMan ? "npcMan" : null;
        if (!key) return;
        BR.guard = spawnPerson(key, {});
        ctx.scene.add(BR.guard.obj);
    }).catch(() => {});
    if (ctx.foot && ctx.foot.addSpot) { BR.rm = ctx.foot.addSpot(panel); BR.rmChat = ctx.foot.addSpot(chatSpot); }
    BR.gF = K.guard.aisle; BR.chatUntil = 0;
}
function clearProps() {
    if (BR.run) endRun("reset");
    if (BR.rm) { BR.rm(); BR.rm = null; }
    if (BR.rmChat) { BR.rmChat(); BR.rmChat = null; }
    for (const o of [BR.fanG, BR.fanC, BR.panel, BR.booth, BR.meterObj, BR.camObj, BR.fuseObj, BR.guard && BR.guard.obj]) if (o && o.parent) o.parent.remove(o);
    for (const g of BR.geos) g.dispose(); for (const m of BR.mats) m.dispose();
    BR.geos.length = BR.mats.length = 0;
    Object.assign(BR, { built: false, town: "", guard: null, fanG: null, fanC: null, panel: null, booth: null, meterObj: null, camObj: null, fuseObj: null, keysObj: null, Fr: null });
}
export function breakReset() { clearProps(); }

/** 🔩 THE LOOSE PANEL, SEEN (ci/impoundfix): a bent chain-link panel on the front fence, its bottom kicked out, rusty,
 *  an orange rag tied to its corner — clearly not like the rest of the fence; it sways and creaks. Code-built (a frame,
 *  a wire grid, the rag): a handful of draws, only while she's on foot in the town holding her car. */
function buildPanel(Fr) {
    const P = K.panel, g = new THREE.Group(), hinge = new THREE.Group();
    const mk = (geo, mat) => { BR.geos.push(geo); BR.mats.push(mat); return new THREE.Mesh(geo, mat); };
    const rust = new THREE.MeshLambertMaterial({ color: "#8D6E63" });
    const wire = new THREE.MeshBasicMaterial({ color: "#CFD8DC", wireframe: true });
    BR.mats.push(rust);
    const top = new THREE.BoxGeometry(P.w, 0.06, 0.06); BR.geos.push(top);
    const side = new THREE.BoxGeometry(0.06, P.h, 0.06); BR.geos.push(side);
    const t = new THREE.Mesh(top, rust); t.position.y = 0; hinge.add(t);
    const b = new THREE.Mesh(top, rust); b.position.y = -P.h; hinge.add(b);
    for (const k of [-1, 1]) { const sd = new THREE.Mesh(side, rust); sd.position.set(k * P.w / 2, -P.h / 2, 0); hinge.add(sd); }
    const grid = mk(new THREE.PlaneGeometry(P.w, P.h, 7, 9), wire); grid.position.y = -P.h / 2; hinge.add(grid);
    // (the rag: big and flapping, so the eye catches it from across the road on a phone — no marker floating over it)
    const ragG = new THREE.PlaneGeometry(0.34, 0.62); ragG.translate(0, -0.31, 0);
    const rag = mk(ragG, new THREE.MeshLambertMaterial({ color: "#FF5722", side: THREE.DoubleSide })); rag.position.set(P.w / 2 - 0.02, -0.12, 0.05); hinge.add(rag);
    hinge.userData.rag = rag;
    hinge.position.y = P.h + 0.05;
    g.add(hinge);
    const p = at(Fr, K.lot.half + 0.42, P.u);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = Math.atan2(Fr.fx, Fr.fz);      // (its face toward the street: +x of the hinge = kicked out toward the kerb)
    g.userData.hinge = hinge;
    return g;
}
/** The panel's swing: bent out + a slow sway; lifted while she squeezes under (lift 0…1). */
function panelTick(dt, lift = 0) {
    const pn = BR.panel;
    if (!pn) return;
    const P = K.panel, sw = Math.sin(ctx.time * P.swayHz * Math.PI * 2 / 3);
    pn.userData.hinge.rotation.x = -(P.bend + sw * P.sway + lift * 0.85);
    const rag = pn.userData.hinge.userData.rag;
    if (rag) { rag.rotation.y = Math.sin(ctx.time * 5.3) * 0.7; rag.rotation.z = 0.25 + Math.sin(ctx.time * 3.1) * 0.18; }
    // a creak now and then when she's near (no sound elsewhere — it's not a beacon)
    const me = ctx.foot && ctx.foot.active && ctx.foot.pos;
    BR.creakT -= dt;
    if (me && BR.creakT <= 0 && Math.hypot(me.x - pn.position.x, me.z - pn.position.z) < P.creakR) {
        BR.creakT = P.creakEvery + Math.random() * 1.5;
        try { tone(220, 0.32, "sawtooth", 0.025, 160); tone(180, 0.26, "sawtooth", 0.02, 250, 0.3); } catch (e) { /* no audio */ }
    }
}
/** Bruno's booth (code-built): a little hut by the front-right corner, a window, his sandwich on the sill. It blocks light. */
function buildBooth(Fr) {
    const g = new THREE.Group(), B = K.booth;
    const wall = new THREE.MeshLambertMaterial({ color: "#ECEFF1" }), roof = new THREE.MeshLambertMaterial({ color: "#455A64" }), glass = new THREE.MeshLambertMaterial({ color: "#90CAF9" });
    BR.mats.push(wall, roof, glass);
    const box = (w, h, d, m, x, y, z) => { const geo = new THREE.BoxGeometry(w, h, d); BR.geos.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    box(1.4, 2.1, 1.4, wall, 0, 1.05, 0);
    box(1.6, 0.12, 1.6, roof, 0, 2.16, 0);
    box(1.0, 0.6, 0.04, glass, 0, 1.45, -0.71);          // (the window looks into the lot)
    box(1.1, 0.06, 0.25, roof, 0, 1.12, -0.82);          // the sill
    BR.sandwich = box(0.28, 0.1, 0.16, new THREE.MeshLambertMaterial({ color: "#D7A86E" }), 0.25, 1.2, -0.82);
    BR.mats.push(BR.sandwich.material);
    // 🔑 the keys on their hook, by the window (ci/impoundfix batch 2)
    box(0.04, 0.12, 0.04, roof, -0.6, 1.62, -0.72);
    BR.keysObj = box(0.12, 0.16, 0.03, new THREE.MeshLambertMaterial({ color: "#FFD54F" }), -0.6, 1.5, -0.74);
    BR.mats.push(BR.keysObj.material);
    const p = at(Fr, B.f, B.u);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = Math.atan2(Fr.fx, Fr.fz);              // (its window, at -z, toward the back of the lot)
    return g;
}
/** The "?" meter over her head while she's inside: a little bar that fills yellow → red (a world prop, not a pop-up). */
function buildMeter() {
    const g = new THREE.Group();
    const bgM = new THREE.MeshBasicMaterial({ color: "#263238", transparent: true, opacity: 0.75, depthTest: false });
    const fgM = new THREE.MeshBasicMaterial({ color: "#FFEB3B", depthTest: false });
    BR.mats.push(bgM, fgM);
    const bgG = new THREE.PlaneGeometry(0.9, 0.16), fgG = new THREE.PlaneGeometry(0.84, 0.1);
    fgG.translate(0.42, 0, 0);
    BR.geos.push(bgG, fgG);
    const bg = new THREE.Mesh(bgG, bgM), fg = new THREE.Mesh(fgG, fgM);
    fg.position.set(-0.42, 0, 0.001);
    bg.renderOrder = fg.renderOrder = 9;
    g.add(bg, fg);
    g.userData.fg = fg;
    g.visible = false;
    return g;
}
function meterTick(R) {
    const m = BR.meterObj;
    if (!m) return;
    const show = !!R && !R.sq && BR.meter > 0.02;
    m.visible = show;
    if (!show) return;
    m.position.set(R.x, K.meterY, R.z);
    m.quaternion.copy(ctx.camera.quaternion);
    const fg = m.userData.fg;
    fg.scale.x = Math.max(0.02, BR.meter);
    fg.material.color.setRGB(1, 0.92 - BR.meter * 0.7, 0.23 - BR.meter * 0.2);
}
/** The three bays' cars (hers on the left, two cruisers): world middles + their heading — from the lot model's anchor. */
function bays() {
    const Fr = BR.Fr, sp = ctx.civic && ctx.civic.spot("impound");
    if (!Fr || !sp) return [];
    const a = models.places_impound ? findNodes(models.places_impound, "Anchor_car")[0] : null;
    const ax = a ? a.position.x : -1.5, az = a ? a.position.z : 3.0, h = sp.rot;
    const out = [];
    for (const dx of [0, 3, 6]) {
        const x = ax + dx;
        out.push({ x: sp.cx + Math.cos(h) * x + Math.sin(h) * az, z: sp.cz - Math.sin(h) * x + Math.cos(h) * az, h: h + Math.PI });
    }
    return out;
}
/** Light blockers: each parked car as two circles along its length, the booth as one. */
function blockers() {
    if (BR.blk && BR.blkT === BR.Fr) return BR.blk;
    const out = [], r = K.hide.car;
    for (const b of bays()) { const fx = Math.sin(b.h), fz = Math.cos(b.h); for (const k of [-1.1, 1.1]) out.push({ x: b.x + fx * k, z: b.z + fz * k, r }); }
    if (BR.Fr) { const p = at(BR.Fr, K.booth.f, K.booth.u); out.push({ x: p.x, z: p.z, r: 0.85 }); }
    BR.blk = out; BR.blkT = BR.Fr;
    return out;
}
/** Is the straight line from the light (ox, oz) to her (x, z) blocked by a car / the booth? */
function blocked(ox, oz, x, z) {
    const dx = x - ox, dz = z - oz, L2 = dx * dx + dz * dz;
    if (L2 < 1e-6) return false;
    for (const c of blockers()) {
        if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r * 0.6) ** 2) continue;          // (she's standing in it — no cover from her own)
        const t = Math.max(0, Math.min(1, ((c.x - ox) * dx + (c.z - oz) * dz) / L2));
        if (t <= 0.02 || t >= 0.98) continue;
        const px = ox + dx * t - c.x, pz = oz + dz * t - c.z;
        if (px * px + pz * pz < c.r * c.r) return true;
    }
    return false;
}
/** 📹 The camera on the front-right corner post (code-built — before, only its light was drawn): it DROOPS when its fuse
 *  is off, a red light when it's on. */
function buildCamera(Fr) {
    const g = new THREE.Group(), head = new THREE.Group();
    const body = new THREE.MeshLambertMaterial({ color: "#ECEFF1" }), dark = new THREE.MeshLambertMaterial({ color: "#263238" }), led = new THREE.MeshBasicMaterial({ color: "#FF1744" });
    BR.mats.push(body, dark, led);
    const box = (w, h, d, m, x, y, z, par = g) => { const geo = new THREE.BoxGeometry(w, h, d); BR.geos.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); par.add(o); return o; };
    box(0.08, 0.3, 0.08, dark, 0, 2.55, 0);
    box(0.22, 0.2, 0.46, body, 0, 0, 0.12, head);
    box(0.14, 0.14, 0.06, dark, 0, 0, 0.37, head);
    g.userData.led = box(0.05, 0.05, 0.05, led, 0.08, 0.08, 0.36, head);
    head.position.y = 2.4;
    g.add(head);
    g.userData.head = head;
    const c = at(Fr, K.lot.half, K.lot.half);
    g.position.set(c.x, 0, c.z);
    return g;
}
/** ⚡ The camera's fuse box, on the inside of the front fence left of the gate (a grey box, a yellow bolt plate). */
function buildFuse(Fr) {
    const g = new THREE.Group();
    const grey = new THREE.MeshLambertMaterial({ color: "#78909C" }), yel = new THREE.MeshLambertMaterial({ color: "#FFEB3B" });
    BR.mats.push(grey, yel);
    const b = new THREE.BoxGeometry(0.42, 0.55, 0.16), pl = new THREE.BoxGeometry(0.2, 0.2, 0.02); BR.geos.push(b, pl);
    const o = new THREE.Mesh(b, grey); o.position.y = 1.25; g.add(o);
    const p2 = new THREE.Mesh(pl, yel); p2.position.set(0, 1.3, -0.09); g.add(p2);
    const p = at(Fr, K.fuse.f, K.fuse.u);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = Math.atan2(Fr.fx, Fr.fz);         // (its plate toward the lot)
    return g;
}
const camIsOff = () => BR.camOff > ctx.time;
/** Where the keys hang / the sandwich sits (world), for her reach. */
function boothPart(o) { if (!o) return null; o.updateMatrixWorld(true); const v = new THREE.Vector3(); o.getWorldPosition(v); return { x: v.x, z: v.z }; }

// ── 💬 SOMEONE KEEPS BRUNO TALKING (ci/impoundfix (e)): a player outside the fence by his booth ✋ chats him up → on every
//    nearby screen running this lot, Bruno walks over to the fence and talks for K.chat.dur s — his light on the
//    front-right corner, the rest of the lot dark. One reliable event (ctx.mp.event "imp_chat"); offline it's just a chat.
//    If Bruno then CHASES the one inside, a FRIEND who was helping (the same party) gets her own chase — AIDING AND
//    ABETTING — and law's crew rules join them; a stranger only gets Bruno's line. Nobody else's screen is ever made to
//    do anything it wouldn't for its own player.
const othersNear = () => !!(BR.force.others || (ctx.mp && ctx.mp.near > 0));
const chatSpot = {
    r: K.chat.r, short: L.chatShort,
    pos() { return BR.built && !BR.run && BR.Fr && othersNear() ? at(BR.Fr, K.lot.half + K.chat.spotF, K.booth.u) : null; },
    label() { return L.chatSpot; },
    act() { startChat(); },
};
export function startChat() {
    if (!BR.built) return false;
    if (BR.chatUntil > ctx.time) { sayLulu(L.chatBusy); return false; }
    BR.chatUntil = ctx.time + K.chat.dur; BR.chattedAt = ctx.time;
    sayLulu(pick(L.chatLulu));
    setTimeout(() => guardSay(pick(L.chatBruno), ""), 1400);
    try { if (ctx.mp && ctx.mp.event) ctx.mp.event("imp_chat", { t: BR.town }); } catch (e) { /* offline */ }
    logIt("chat", { me: true });
    return true;
}
/** Someone else near this lot chatted Bruno up (their event). */
export function chatHeard(e) {
    if (!BR.built || !e || !e.d || e.d.t !== BR.town) return;
    BR.chatUntil = ctx.time + K.chat.dur; BR.chatAt = ctx.time; BR.chatFrom = e.from || null;
    setTimeout(() => guardSay(pick(L.chatBruno), ""), 600);
    logIt("chat", { me: false });
}
/** Bruno chased the one inside (her event): did I keep him talking? A friend shares the chase; a stranger, a line. */
export function bustHeard(e) {
    if (!e || !e.d || !BR.chattedAt || ctx.time - BR.chattedAt > K.chat.bustWin) return;
    if (ctx.town && ctx.town.active && e.d.t !== ctx.town.id) return;
    let friend = !!BR.force.friend;
    try { const MP = ctx.mp && ctx.mp._debug, p = e.peer; friend = friend || !!(p && p.pt && MP && MP.me && MP.me.pt && p.pt === MP.me.pt); } catch (err) { /* no mp */ }
    BR.chattedAt = 0;
    if (!friend) { if (BR.guard) guardSay(L.bustStranger, "cop"); else sayLulu(L.bustStranger); logIt("aid", { friend: false }); return; }
    logIt("aid", { friend: true });
    try { const Fr = BR.Fr || frame(); if (ctx.foot && ctx.foot.active) ctx.foot.startChase(Fr ? { x: Fr.gx, z: Fr.gz } : undefined, { charges: [AID.name] }); } catch (err) { console.error("[impound] aid", err); }
}

/** Break-ins tried today (three a REAL day — ci/impoundfix: it was one). */
function triesToday() { const S = SV(); return S && S.tries && S.tries.day === today() ? S.tries.n : 0; }
const panel = {
    r: K.panel.reach, short: L.panelShort, ahead: true,       // (ahead: foot's "a door she's walking at" hint names it from a few metres)
    pos() { return BR.built && !BR.run && ctx.impound && ctx.impound.held && !ctx.impound.released ? panelSpot() : null; },
    label() { return triesToday() >= K.tries ? `${L.panel} · 🔒` : awake() ? `${L.panel} · ${L.panelAwake}` : L.panel; },
    act() { if (triesToday() >= K.tries) { sayLulu(L.zipTied); return; } startBreakIn(); },
};

// ── the guard + the camera (always, while the lot is built) ──────────────
// BRUNO'S BEAT (ci/impoundfix — a rhythm she can read and time): along the aisle in front of the cars to the LEFT end,
// a look toward the front there, back to the right end, a look, then his sandwich at the booth (his back to the lot) —
// round again (~25 s). Extra awake (a day he chased her): his light sweeps as he walks, no sandwich, longer looks.
const PH = ["walkL", "lookL", "walkR", "lookR", "snack"];
const guardPos = () => (BR.Fr ? at(BR.Fr, BR.gF != null ? BR.gF : K.guard.aisle, BR.gU) : null);
const dirYaw = (Fr, f, u) => Math.atan2(Fr.fx * f + Fr.ux * u, Fr.fz * f + Fr.uz * u);
function guardTick(dt) {
    const Fr = BR.Fr, g = BR.guard, aw = awake(), G = K.guard;
    let ph = PH[BR.ph % PH.length], walking = false;
    // 💬 someone's chatting him up: over to the fence by his booth, facing it, talking — his beat waits
    const chatting = BR.chatUntil > ctx.time, cf = K.lot.half - 0.9, cu = K.booth.u - 1.3;
    if (chatting || BR.gF !== G.aisle) {
        const tf = chatting ? cf : G.aisle, tu = chatting ? cu : BR.gU;
        const df = tf - BR.gF, du = tu - BR.gU, dl = Math.hypot(df, du), st = G.walk * dt;
        if (dl > st) { BR.gF += df / dl * st; BR.gU += du / dl * st; walking = true; } else { BR.gF = tf; BR.gU = tu; }
        BR.phase = chatting ? "chat" : "back";
        const p = guardPos();
        const ty = chatting && !walking ? dirYaw(Fr, 1, 0.15) : Math.atan2(at(Fr, tf, tu).x - p.x, at(Fr, tf, tu).z - p.z);
        BR.gYaw += Math.atan2(Math.sin(ty - BR.gYaw), Math.cos(ty - BR.gYaw)) * Math.min(1, dt * 4);
        if (g) { g.obj.position.set(p.x, 0, p.z); g.obj.rotation.y = BR.gYaw; g.update(dt, { walk: walking ? G.walk : 0, talk: chatting && !walking }); }
        BR.fanG.position.set(p.x, K.fanY, p.z); BR.fanG.rotation.y = BR.gYaw;
        camTick(dt, Fr);
        return;
    }
    BR.phT += dt;
    if (ph === "walkL" || ph === "walkR") {
        const to = ph === "walkL" ? G.left : G.right, dir = Math.sign(to - BR.gU);
        BR.gU += dir * G.walk * dt; walking = true; BR.gDir = dir || BR.gDir;
        if ((dir > 0 && BR.gU >= to) || (dir < 0 && BR.gU <= to) || dir === 0) { BR.gU = to; BR.ph++; BR.phT = 0; }
    } else {
        // (his sandwich was moved: the break turns into a SEARCH — longer, his light all over the right side)
        if (ph === "snack" && BR.phT === dt && BR.hidSandwich) { BR.searching = true; guardSay(pick(L.sandwichWhere)); logIt("search"); }
        const len = ph === "lookL" ? G.lookL * (aw ? 1.6 : 1) : ph === "lookR" ? G.lookR : BR.searching ? K.sandwich.search : aw ? 0 : G.snack;
        if (BR.phT >= len) {
            if (ph === "snack" && BR.searching) { BR.searching = false; BR.hidSandwich = false; guardSay(pick(L.sandwichFound)); if (BR.sandwich) BR.sandwich.position.set(0.25, 1.2, -0.82); }
            BR.ph++; BR.phT = 0;
        }
    }
    ph = PH[BR.ph % PH.length];
    BR.phase = ph;
    const p = guardPos();
    // where his light points
    let ty;
    if (BR.lookAt && BR.look > ctx.time) ty = Math.atan2(BR.lookAt.x - p.x, BR.lookAt.z - p.z);
    else if (ph === "walkL" || ph === "walkR") ty = dirYaw(Fr, 0, BR.gDir) + (aw ? Math.sin(ctx.time * 0.9) * 0.6 : 0);
    else if (ph === "snack" && BR.searching) ty = dirYaw(Fr, Math.sin(BR.phT * 0.9) * 0.9 - 0.3, 1);      // (looking all over the right side for it)
    else if (ph === "snack") { const b = at(Fr, K.booth.f, K.booth.u); ty = Math.atan2(b.x - p.x, b.z - p.z); }
    // (a look: at the left end he checks BEHIND the cars — toward the back-left corner; at the right end, the front.
    //  His left-end look used to point at the front: straight down the only way in from the panel — nowhere to wait)
    else if (ph === "lookL") ty = dirYaw(Fr, -1, 0.3) + Math.sin(BR.phT * 1.3) * (aw ? 0.5 : 0.3);      // (into the gap beside her car)
    else ty = dirYaw(Fr, 1, 0) + Math.sin(BR.phT * 1.3) * (aw ? 0.5 : 0.3);
    BR.gYaw += Math.atan2(Math.sin(ty - BR.gYaw), Math.cos(ty - BR.gYaw)) * Math.min(1, dt * 4);
    if (g) {
        g.obj.position.set(p.x, 0, p.z); g.obj.rotation.y = BR.gYaw;
        g.update(dt, { walk: walking ? G.walk : 0, talk: ph === "snack" && Math.sin(ctx.time * 3) > 0.6 });
    }
    if (BR.sandwich) BR.sandwich.visible = BR.hidSandwich || ph !== "snack";      // (in his hand on his break; hidden: wherever she put it)
    BR.fanG.position.set(p.x, K.fanY, p.z); BR.fanG.rotation.y = BR.gYaw;
    camTick(dt, Fr);
}
function camTick(dt, Fr) {
    // the camera on the front-right corner post, sweeping across the lot
    const c = at(Fr, K.lot.half, K.lot.half);
    BR.camT += dt;
    BR.camYaw = Math.atan2(-Fr.fx - Fr.ux * 0.6, -Fr.fz - Fr.uz * 0.6) + Math.sin(BR.camT * K.cam.sweep) * K.cam.arc;
    BR.fanC.position.set(c.x, K.fanY + 0.01, c.z); BR.fanC.rotation.y = BR.camYaw;
    BR.cam = c;
    // the camera itself: it turns with its light; fuse off → it droops, dark, no light on the ground; then it reboots
    const off = camIsOff();
    if (BR.wasOff && !off) { guardSay(L.fuseBack, ""); BR.wasOff = false; }
    BR.fanC.visible = !off;
    if (BR.camObj) {
        const hd = BR.camObj.userData.head;
        hd.rotation.y = BR.camYaw;
        hd.rotation.x += ((off ? 0.9 : 0.25) - hd.rotation.x) * Math.min(1, dt * 3);
        BR.camObj.userData.led.visible = !off && Math.sin(ctx.time * 6) > -0.3;
    }
}
function inCone(ox, oz, yaw, r, deg, x, z) {
    const dx = x - ox, dz = z - oz, d = Math.hypot(dx, dz);
    if (d > r) return false;
    if (d < 0.9) return true;
    const a = Math.atan2(dx, dz) - yaw, w = Math.atan2(Math.sin(a), Math.cos(a));
    return Math.abs(w) < (deg * Math.PI / 180) / 2;
}
/** Is (x, z) seen right now (by Bruno's light or the camera)? */
export function seen(x, z, crouch = false) {
    if (BR.force.seen != null) return BR.force.seen;
    const g = guardPos(), aw = awake(), k = crouch ? K.hide.crouchSee : 1;
    // (a parked car or the booth between the light and her: the light doesn't reach — ci/impoundfix)
    if (g && inCone(g.x, g.z, BR.gYaw, (aw ? K.guard.awakeR : K.guard.r) * k, aw ? K.guard.awakeDeg : K.guard.deg, x, z) && !blocked(g.x, g.z, x, z)) return "guard";
    if (BR.cam && !camIsOff() && inCone(BR.cam.x, BR.cam.z, BR.camYaw, K.cam.r * k, K.cam.deg, x, z) && !blocked(BR.cam.x, BR.cam.z, x, z)) return "camera";
    return false;
}

export function breakTick(dt, on) {
    if (!on) { if (BR.built && !BR.run) clearProps(); return; }
    if (!BR.built || BR.town !== ctx.town.id) build();
    if (BR.built) { guardTick(dt); if (!BR.run || !BR.run.sq) panelTick(dt, 0); }
}

// ── inside: her own little sneak (foot.script) ───────────────────────────
const _d = new THREE.Vector3();
export function startBreakIn() {
    if (BR.run || !BR.built || !ctx.foot || !ctx.foot.active || ctx.state !== "footRun") return false;
    const Fr = BR.Fr, start = inside(Fr), from = outside(Fr);
    const R = BR.run = { t: 0, x: from.x, z: from.z, wire: 0, spots: 0, sq: { t: 0, dir: "in", from, to: start }, grace: 0 };
    const ok = ctx.foot.script({ update: (dt, P, F) => runTick(dt, P, F, R), camera: dt => runCamera(dt, R), abort: why => endRun(why || "abort") });
    if (!ok) { BR.run = null; return false; }
    BR.meter = 0;
    const F = ctx.foot.debug && ctx.foot.debug.F;
    if (F) { F.pos.x = R.x; F.pos.z = R.z; F.lulu.obj.position.set(R.x, 0, R.z); R.scale0 = F.lulu.obj.scale.y; }
    logIt("in", { awake: awake() });
    const S = SV(); if (S) { S.breakDay = today(); S.breaks = (S.breaks || 0) + 1; S.tries = { day: today(), n: triesToday() + 1 }; saveSoon(); }
    BR.keysTaken = false; BR.camOff = 0; BR.fuseCool = 0;
    emitStat("impoundBreakIns");
    return true;
}
function sayLulu(t) { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, 2.2); } catch (e) { /* none */ } }
function guardSay(t, cls = "cop") { try { if (BR.guard && ctx.foot.say) ctx.foot.say(BR.guard.obj, t, 2.6, { cls }); } catch (e) { /* none */ } }
function logIt(phase, d = {}) { try { const I = ctx.impound.debug.IM; I.log.push(Object.assign({ ev: "breakin", t: +ctx.time.toFixed(2), phase }, d)); } catch (e) { /* none */ } emit("impound:breakin", Object.assign({ phase }, d)); }

/** 🔑 DRIVING OUT with Bruno's keys: her car (a clone, her at the wheel) backs out of its bay, rolls to the gate — which
 *  slides open — and out to the kerb; there the real car takes over and she's driving (no "it rolls out by itself"). */
function startDrive(R, F) {
    const Fr = BR.Fr, sp = ctx.civic && ctx.civic.spot("impound"), real = ctx.civic.impound.car();
    if (!Fr || !sp || !real) return;
    const k = sp.kerbAt ? sp.kerbAt(3) : kerbAt(sp, 3);
    const key = ctx.impound.held && ctx.impound.held.key, sk = SKINS[key] || SKINS.pink;
    const car = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark });
    car.position.copy(real.position); car.rotation.y = real.rotation.y;
    ctx.scene.add(car);
    real.visible = false;
    F.lulu.obj.visible = false;
    const back = at(Fr, -0.2, local(Fr, real.position.x, real.position.z).u), gateIn = at(Fr, 3.6, 0), gateOut = at(Fr, K.lot.half + 1.6, 0);
    R.drive = { t: 0, car, real, k, pts: [{ x: real.position.x, z: real.position.z }, back, gateIn, gateOut, { x: k.x, z: k.z }], gate: findGate() };
    sayLulu(pick(L.drove));
    logIt("drive");
}
/** The lot's sliding gate: the town bakes the lot model into its merged meshes, so the gate isn't an object of its own —
 *  but its vertices are the only ones in a thin slab 0.12 m outside the front fence, across the 4.4 m opening (the
 *  model: assets_places.py › build_impound). Those vertices slide along the fence to open it, and back. */
function findGate() {
    const Fr = BR.Fr, out = [], v = new THREE.Vector3(), c = new THREE.Vector3();
    ctx.scene.traverse(o => {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position || o.isSkinnedMesh || o.isInstancedMesh) return;
        const g = o.geometry, pos = g.attributes.position;
        if (!g.boundingSphere) g.computeBoundingSphere();
        o.updateMatrixWorld(true);
        c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
        if (Math.hypot(c.x - Fr.cx, c.z - Fr.cz) > g.boundingSphere.radius + 12) return;
        const idx = [];
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
            const l = local(Fr, v.x, v.z);
            if (l.f > 6.03 && l.f < 6.2 && Math.abs(l.u) <= 2.25 && v.y > 0.05 && v.y < 1.95) idx.push(i);
        }
        if (!idx.length) return;
        const inv = new THREE.Matrix3().setFromMatrix4(o.matrixWorld).invert();
        out.push({ o, pos, idx, base: idx.map(i => [pos.getX(i), pos.getY(i), pos.getZ(i)]), inv });
    });
    return out.length ? out : null;
}
/** 🎞️ The paid release (index.js › release, ci/animate): the gate rolls open (0.5 s), stays while she walks to her car,
 *  rolls shut — it used to stay shut while her car appeared at the kerb. → false when there's no gate here. */
export function rollGate({ open = 0.5, stay = 2.6, shut = 0.9 } = {}) {
    if (!ctx.anim) return false;
    const Fr = frame();
    if (!Fr) return false;
    if (!BR.run) BR.Fr = Fr;                       // (this town's lot — a break-in in progress keeps its own)
    const G = findGate();
    if (!G) return false;
    BR.rolled = (BR.rolled || 0) + 1; BR.gate = G;
    const st = { d: 0 }, move = () => { try { slideGate(G, st.d); } catch (e) { /* the town's gone */ } };
    ctx.anim.to(st, { d: 4.4 }, { dur: open, ease: "inOut", key: "impoundGate", onUpdate: move,
        onDone: () => { move(); ctx.anim.to(st, { d: 0 }, { dur: shut, delay: stay, ease: "inOut", key: "impoundGate", onUpdate: move, onDone: move }); } });
    return true;
}
/** Slide the gate open by d metres along the fence (0 = shut). */
function slideGate(G, d) {
    if (!G) return;
    const Fr = BR.Fr, w = new THREE.Vector3();
    for (const m of G) {
        w.set(Fr.ux * d, 0, Fr.uz * d).applyMatrix3(m.inv);
        m.idx.forEach((i, k) => m.pos.setXYZ(i, m.base[k][0] + w.x, m.base[k][1] + w.y, m.base[k][2] + w.z));
        m.pos.needsUpdate = true;
    }
}
function driveTick(dt, F, R) {
    const D = R.drive, Fr = BR.Fr, k = Math.min(1, (D.t += dt) / K.drive.dur);
    // along the path (equal time per leg, eased), the car facing the way it moves (reversing out of the bay first)
    const n = D.pts.length - 1, u = k * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, e = f * f * (3 - 2 * f);
    const a = D.pts[i], b = D.pts[i + 1], x = a.x + (b.x - a.x) * e, z = a.z + (b.z - a.z) * e;
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    D.car.position.set(x, 0, z);
    F.pos.x = x; F.pos.z = z;          // (her position goes with the car — players nearby see her leave in it, not stand in the bay)
    const ty = i === 0 ? yaw + Math.PI : yaw;
    D.car.rotation.y += Math.atan2(Math.sin(ty - D.car.rotation.y), Math.cos(ty - D.car.rotation.y)) * Math.min(1, dt * 6);
    // the gate slides open along the fence as she reaches it
    if (D.gate) slideGate(D.gate, 4.4 * Math.min(1, Math.max(0, (u - 1.2) / 0.7)));
    if (k < 1) return true;
    // at the kerb: the real car takes over, she's driving it
    if (D.gate) { const G = D.gate; setTimeout(() => { try { slideGate(G, 0); } catch (e) { /* gone */ } }, 2500); }      // (it rolls shut behind her)
    if (D.car.parent) D.car.parent.remove(D.car);
    F.lulu.obj.visible = true;
    R.drive = null;
    logIt("clean", { how: "keys" });
    endRun("keys");
    const S = SV(); if (S) { S.clean = (S.clean || 0) + 1; saveSoon(); }
    emitStat("impoundBreakClean");
    ctx.impound.release("keys");
    try { ctx.foot.hopInto({ own: true, x: D.k.x, z: D.k.z, h: D.k.h }); } catch (e) { console.error("[impound] drive", e); }
    return false;
}

/** The squeeze under the panel (in or out): she crouches, lifts it, slides through — ~1 s, no input. */
function squeezeTick(dt, F, R) {
    const q = R.sq, k = Math.min(1, (q.t += dt) / K.squeeze), e = k * k * (3 - 2 * k);
    R.x = q.from.x + (q.to.x - q.from.x) * e; R.z = q.from.z + (q.to.z - q.from.z) * e;
    F.pos.x = R.x; F.pos.z = R.z;
    const L1 = F.lulu, s0 = R.scale0 || 1, low = Math.sin(k * Math.PI);           // (down, under, up)
    L1.obj.position.set(R.x, 0, R.z);
    L1.obj.rotation.y = Math.atan2(q.to.x - q.from.x, q.to.z - q.from.z);
    L1.obj.scale.y = s0 * (1 - 0.42 * low);
    L1.update(dt, { walk: 0.8 });
    panelTick(dt, low);
    if (k < 1) return true;
    L1.obj.scale.y = s0;
    R.sq = null;
    if (q.dir === "in") { R.grace = K.grace; sayLulu(pick(L.in)); logIt("squeezed", { dir: "in" }); return true; }
    endRun("out"); logIt("squeezed", { dir: "out" });
    return false;
}
/** The camera inside: high over the front fence, the whole little lot (the light cones) in view. */
const _cp = new THREE.Vector3(), _cl = new THREE.Vector3();
function runCamera(dt, R) {
    const Fr = BR.Fr, cam = ctx.camera;
    if (!Fr || !cam) return false;
    if (R.drive && R.drive.car) {
        // (driving out: behind + above her car, through the gate to the kerb)
        const c = R.drive.car.position, h = R.drive.car.rotation.y;
        _cp.set(c.x - Math.sin(h) * 7, 3.6, c.z - Math.cos(h) * 7);
        _cl.set(c.x + Math.sin(h) * 3, 0.8, c.z + Math.cos(h) * 3);
        cam.position.lerp(_cp, Math.min(1, dt * 3)); cam.lookAt(_cl);
        return true;
    }
    const V = K.view;
    _cp.set(Fr.cx + Fr.fx * (K.lot.half + V.back), V.up, Fr.cz + Fr.fz * (K.lot.half + V.back));
    _cl.set(Fr.cx + Fr.fx * 0.4, 0, Fr.cz + Fr.fz * 0.4);
    // (squeezing in: from wherever the camera was, eased up there; then held — the lot doesn't move)
    const k = R.camSet ? Math.min(1, dt * V.ease) : 1 - Math.pow(0.001, dt);
    R.camSet = true;
    cam.position.lerp(_cp, R.sq && R.sq.dir === "in" ? Math.min(1, dt * V.ease) : k);
    cam.lookAt(_cl);
    return true;
}
function runTick(dt, P, F, R) {
    if (BR.run !== R || !BR.Fr) return false;
    const Fr = BR.Fr;
    R.t += dt;
    if (R.sq) return squeezeTick(dt, F, R);
    if (R.drive) return driveTick(dt, F, R);
    if (R.grace > 0) R.grace -= dt;
    // move: the stick, camera-relative (up = away from the camera)
    const mx = ctx.dialogOpen ? 0 : input.moveX, my = ctx.dialogOpen ? 0 : input.moveY;
    const fast = !!input.boost, sp = fast ? K.run : K.sneak;
    ctx.camera.getWorldDirection(_d); _d.y = 0; _d.normalize();
    const rx = -_d.z, rz = _d.x;
    let vx = _d.x * -my + rx * mx, vz = _d.z * -my + rz * mx;
    const vl = Math.hypot(vx, vz); if (vl > 1) { vx /= vl; vz /= vl; }
    let nx = R.x + vx * sp * dt, nz = R.z + vz * sp * dt;
    // the fence + her car + the two cruisers are solid
    const lc = local(Fr, nx, nz), h = K.lot.half;
    lc.f = Math.max(-h, Math.min(h, lc.f)); lc.u = Math.max(-h, Math.min(h, lc.u));
    let q = at(Fr, lc.f, lc.u); nx = q.x; nz = q.z;
    const car = ctx.civic.impound.car();
    // (the parked cars + the booth are solid: their light-blocker circles)
    for (const b of blockers()) { const r = b.r + 0.35, dx = nx - b.x, dz = nz - b.z, d = Math.hypot(dx, dz); if (d < r && d > 1e-3) { nx = b.x + dx / d * r; nz = b.z + dz / d * r; } }
    const moved = Math.hypot(nx - R.x, nz - R.z) > 1e-3;
    R.x = nx; R.z = nz;
    F.pos.x = R.x; F.pos.z = R.z;
    const L1 = F.lulu;
    if (moved) L1.obj.rotation.y = Math.atan2(vx, vz);
    L1.obj.position.set(R.x, 0, R.z);
    // hugging a parked car (not running): she crouches — smaller, seen only close up
    R.crouch = !fast && blockers().some(b => b.r > 0.9 && Math.hypot(b.x - R.x, b.z - R.z) < K.hide.crouchR);
    if (R.scale0 == null) R.scale0 = L1.obj.scale.y;
    L1.obj.scale.y += ((R.crouch ? R.scale0 * 0.72 : R.scale0) - L1.obj.scale.y) * Math.min(1, dt * 10);
    L1.update(dt, { walk: moved ? sp * (R.crouch ? 0.7 : 1) : 0 });
    // seen? the "?" meter (running doubles it)
    const who = R.grace > 0 ? false : seen(R.x, R.z, R.crouch);
    BR.meter = who ? Math.min(1, BR.meter + dt / K.seeFill * (fast ? 2 : 1)) : Math.max(0, BR.meter - dt * K.seeDrain);
    meterTick(R);
    if (BR.meter >= 1) { spotted(R, who); if (BR.run !== R) return false; }
    // at her car: ✋ HOTWIRE (held while unseen) · at the panel: ✋ back out
    const nearCar = car && Math.hypot(car.position.x - R.x, car.position.z - R.z) < 2.0;
    const pn = inside(Fr), nearPanel = Math.hypot(pn.x - R.x, pn.z - R.z) < 1.4;
    const press = !!P.interact && !R.piPrev; R.piPrev = !!P.interact;      // (one-shot ✋ actions: a press, not a hold)
    const near = (q, r) => !!q && Math.hypot(q.x - R.x, q.z - R.z) < r;
    const keysAt = !BR.keysTaken && boothPart(BR.keysObj), sillAt = !BR.hidSandwich && BR.sandwich && BR.sandwich.visible && boothPart(BR.sandwich);
    const fuseAt = at(Fr, K.fuse.f - 0.55, K.fuse.u);
    if (nearCar && BR.keysTaken) {
        // 🔑 with Bruno's keys: no hotwire — she drives it out, the gate slides open
        H.prompt(`✋ ${L.driveOut}`);
        if (press || BR.force.drive) { H.prompt(""); startDrive(R, F); }
    } else if (nearCar) {
        if (P.interact || R.wire > 0 || BR.force.wire) R.wire += dt;
        H.prompt(`✋ ${L.car}${R.wire > 0 ? ` · ${Math.min(100, Math.round(R.wire / K.hotwire * 100))}%` : ""}`);
        if (R.wire > 0 && R.wire - dt <= 0.05) sayLulu(pick(L.wiring));
        if (R.wire >= K.hotwire) { H.prompt(""); getaway(R); return false; }
    } else if (near(keysAt, K.keys.reach) && !(near(sillAt, K.sandwich.reach) && Math.hypot(sillAt.x - R.x, sillAt.z - R.z) < Math.hypot(keysAt.x - R.x, keysAt.z - R.z))) {
        R.wire = 0;
        const ok = BR.gU < K.keys.far;
        H.prompt(`✋ ${ok ? L.keysGrab : L.keysFar}`);
        if (press && ok) { BR.keysTaken = true; if (BR.keysObj) BR.keysObj.visible = false; sayLulu(pick(L.keysGot)); logIt("keys"); emitStat("impoundKeys"); }
    } else if (near(sillAt, K.sandwich.reach)) {
        R.wire = 0;
        H.prompt(`✋ ${L.sandwichTake}`);
        if (press) {
            // she tucks it on a cruiser's roof at the back (where he'll find it… eventually)
            BR.hidSandwich = true;
            const b = bays()[2], inv = BR.booth.worldToLocal(new THREE.Vector3(b.x, 1.62, b.z));
            BR.sandwich.position.copy(inv);
            sayLulu(pick(L.sandwichHid)); logIt("sandwich"); emitStat("impoundSandwich");
        }
    } else if (near(fuseAt, K.fuse.reach)) {
        R.wire = 0;
        const ready = !camIsOff() && ctx.time >= BR.fuseCool;
        H.prompt(`✋ ${ready ? L.fuseFlip : L.fuseWait}`);
        if (press && ready) {
            BR.camOff = ctx.time + K.fuse.off; BR.fuseCool = BR.camOff + K.fuse.cool; BR.wasOff = true;
            try { tone(1400, 0.02, "square", 0.05); tone(200, 0.4, "sawtooth", 0.03, 60, 0.05); } catch (e) { /* no audio */ }
            sayLulu(pick(L.fuseOff)); logIt("fuse"); emitStat("impoundFuse");
        }
    } else {
        R.wire = 0;
        H.prompt(nearPanel ? "✋ 🔩 sneak back out" : BR.meter > 0.05 ? `👀 ${"?".repeat(1 + Math.floor(BR.meter * 3))}` : "");
        if (nearPanel && P.interact && R.t > 0.6) { R.sq = { t: 0, dir: "out", from: { x: R.x, z: R.z }, to: outside(Fr) }; R.scale0 = R.scale0 || F.lulu.obj.scale.y; }
    }
    return true;
}
function spotted(R, who) {
    BR.meter = 0;
    const lc = local(BR.Fr, R.x, R.z), where = { f: +lc.f.toFixed(1), u: +lc.u.toFixed(1), ph: BR.phase, gu: +BR.gU.toFixed(1), crouch: !!R.crouch };
    if (BR.look > ctx.time) {
        // the second time: the chase
        guardSay(L.caught, "cop");
        logIt("chase", Object.assign({ who }, where));
        { const S = SV(); if (S) { S.chaseDay = today(); saveSoon(); } }
        // (someone was keeping Bruno talking: tell them — a friend shares the chase on her own screen)
        if (BR.chatAt && ctx.time - BR.chatAt < K.chat.bustWin) { try { if (ctx.mp && ctx.mp.event) ctx.mp.event("imp_bust", { t: BR.town }); } catch (e) { /* offline */ } }
        endRun("chase");
        putOutside();
        try { ctx.foot.startChase({ x: BR.Fr.gx, z: BR.Fr.gz }, { charges: [CHARGE.name] }); } catch (e) { console.error("[impound] chase", e); }
        H.banner(`<b>🚨 ${L.caught}</b>`, 2400, { key: "impound", prio: 3 });
        emitStat("impoundBreakBusts");
        return;
    }
    BR.look = ctx.time + K.lookLife;
    BR.lookAt = { x: R.x, z: R.z };
    guardSay(pick(L.look));
    logIt("look", Object.assign({ who }, where));
    H.banner(`<b>🔦 ${pick(L.look)}</b><small>break-in · seen once more and he chases</small>`, 2400, { key: "impound", prio: 2 });
}
function getaway(R) {
    logIt("clean");
    endRun("clean");
    const S = SV(); if (S) { S.clean = (S.clean || 0) + 1; saveSoon(); }
    emitStat("impoundBreakClean");
    ctx.impound.release("breakin");
    H.toast(L.clean, "gold", { prio: 3, key: "impound" });
}
function putOutside() {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, Fr = BR.Fr;
    if (!F || !Fr) return;
    const p = at(Fr, K.lot.half + 1.6, -3.4);
    F.pos.x = p.x; F.pos.z = p.z; F.lulu.obj.position.set(p.x, 0, p.z);
}
function endRun(why) {
    if (!BR.run) return;
    const R = BR.run, F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
    if (F && R.scale0 != null) F.lulu.obj.scale.y = R.scale0;
    if (BR.meterObj) BR.meterObj.visible = false;
    BR.run = null;
    H.prompt("");
    logIt("end", { why });
}
function emitStat(id) { emit("stat", { id, n: 1 }); }
/** For tests (a careful-player bot): what the lights see, the bays, the lot frame. */
export const breakApi = { startChat, chatHeard, bustHeard, seen, bays, blockers, local: (x, z) => (BR.Fr ? local(BR.Fr, x, z) : null), at: (f, u) => (BR.Fr ? at(BR.Fr, f, u) : null), inside: () => BR.Fr && inside(BR.Fr) };
