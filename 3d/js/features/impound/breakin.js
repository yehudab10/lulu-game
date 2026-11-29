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
import { ensureModels, models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { TUNE, CHARGE, L } from "./data.js";
import { tone } from "../interiors/fx.js";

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
const awake = () => { const S = SV(); return !!(S && S.breakDay === today()); };

// ── the props: Bruno, two light fans on the ground ───────────────────────
function fan(r, deg, color) {
    const g = new THREE.CircleGeometry(r, 20, Math.PI / 2 - (deg * Math.PI / 180) / 2, deg * Math.PI / 180);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false });
    BR.geos.push(g); BR.mats.push(m);
    const o = new THREE.Mesh(g, m); o.position.y = 0.05; o.renderOrder = 2;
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
    ctx.scene.add(BR.panel);
    BR.gU = 0; BR.gDir = 1; BR.gT = K.guard.turn[0]; BR.look = 0; BR.meter = 0;
    ensureModels(["heistGuard", "npcMan"]).then(() => {
        if (!BR.built || BR.guard) return;
        const key = models.heistGuard ? "heistGuard" : models.npcMan ? "npcMan" : null;
        if (!key) return;
        BR.guard = spawnPerson(key, {});
        ctx.scene.add(BR.guard.obj);
    }).catch(() => {});
    if (ctx.foot && ctx.foot.addSpot) BR.rm = ctx.foot.addSpot(panel);
}
function clearProps() {
    if (BR.run) endRun("reset");
    if (BR.rm) { BR.rm(); BR.rm = null; }
    for (const o of [BR.fanG, BR.fanC, BR.panel, BR.guard && BR.guard.obj]) if (o && o.parent) o.parent.remove(o);
    for (const g of BR.geos) g.dispose(); for (const m of BR.mats) m.dispose();
    BR.geos.length = BR.mats.length = 0;
    Object.assign(BR, { built: false, town: "", guard: null, fanG: null, fanC: null, panel: null, Fr: null });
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
    const rag = mk(new THREE.BoxGeometry(0.16, 0.34, 0.03), new THREE.MeshLambertMaterial({ color: "#FF7043" })); rag.position.set(P.w / 2 - 0.05, -P.h + 0.25, 0.04); rag.rotation.z = 0.35; hinge.add(rag);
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
    // a creak now and then when she's near (no sound elsewhere — it's not a beacon)
    const me = ctx.foot && ctx.foot.active && ctx.foot.pos;
    BR.creakT -= dt;
    if (me && BR.creakT <= 0 && Math.hypot(me.x - pn.position.x, me.z - pn.position.z) < P.creakR) {
        BR.creakT = P.creakEvery + Math.random() * 1.5;
        try { tone(220, 0.32, "sawtooth", 0.025, 160); tone(180, 0.26, "sawtooth", 0.02, 250, 0.3); } catch (e) { /* no audio */ }
    }
}
const panel = {
    r: K.panel.reach, short: L.panelShort,
    pos() { return BR.built && !BR.run && ctx.impound && ctx.impound.held && !ctx.impound.released ? panelSpot() : null; },
    label() { return awake() ? `${L.panel} · ${L.panelAwake}` : L.panel; },
    act() { startBreakIn(); },
};

// ── the guard + the camera (always, while the lot is built) ──────────────
const guardPos = () => (BR.Fr ? at(BR.Fr, -1.2, BR.gU) : null);
function guardTick(dt) {
    const Fr = BR.Fr, g = BR.guard, aw = awake();
    // he paces the back of the lot between the bays, stops, turns his light
    BR.gT -= dt;
    if (BR.gT <= 0) { BR.gT = K.guard.turn[0] + Math.random() * (K.guard.turn[1] - K.guard.turn[0]); BR.gDir = -BR.gDir; }
    BR.gU = Math.max(-4.2, Math.min(4.2, BR.gU + BR.gDir * K.guard.walk * dt * (BR.gT > 1.2 ? 1 : 0)));
    const p = guardPos();
    // where his light points: along his walk, toward the front when he stops; (a ⚠️ look: at her last spot)
    let ty;
    if (BR.lookAt && BR.look > ctx.time) ty = Math.atan2(BR.lookAt.x - p.x, BR.lookAt.z - p.z);
    else if (BR.gT <= 1.2 || aw) ty = Math.atan2(Fr.fx, Fr.fz) + (aw ? Math.sin(ctx.time * 0.8) * 0.9 : 0);      // (stopped: the front; awake: sweeping)
    else ty = Math.atan2(Fr.ux * BR.gDir, Fr.uz * BR.gDir);
    BR.gYaw += Math.atan2(Math.sin(ty - BR.gYaw), Math.cos(ty - BR.gYaw)) * Math.min(1, dt * 4);
    if (g) { g.obj.position.set(p.x, 0, p.z); g.obj.rotation.y = BR.gYaw; g.update(dt, { walk: BR.gT > 1.2 ? K.guard.walk : 0 }); }
    BR.fanG.position.set(p.x, 0.05, p.z); BR.fanG.rotation.y = BR.gYaw;
    // the camera on the front-right corner post, sweeping across the lot
    const c = at(Fr, K.lot.half, K.lot.half);
    BR.camT += dt;
    BR.camYaw = Math.atan2(-Fr.fx - Fr.ux * 0.6, -Fr.fz - Fr.uz * 0.6) + Math.sin(BR.camT * K.cam.sweep) * K.cam.arc;
    BR.fanC.position.set(c.x, 0.06, c.z); BR.fanC.rotation.y = BR.camYaw;
    BR.cam = c;
}
function inCone(ox, oz, yaw, r, deg, x, z) {
    const dx = x - ox, dz = z - oz, d = Math.hypot(dx, dz);
    if (d > r) return false;
    if (d < 0.9) return true;
    const a = Math.atan2(dx, dz) - yaw, w = Math.atan2(Math.sin(a), Math.cos(a));
    return Math.abs(w) < (deg * Math.PI / 180) / 2;
}
/** Is (x, z) seen right now (by Bruno's light or the camera)? */
export function seen(x, z) {
    if (BR.force.seen != null) return BR.force.seen;
    const g = guardPos(), aw = awake();
    if (g && inCone(g.x, g.z, BR.gYaw, aw ? K.guard.awakeR : K.guard.r, aw ? K.guard.awakeDeg : K.guard.deg, x, z)) return "guard";
    if (BR.cam && inCone(BR.cam.x, BR.cam.z, BR.camYaw, K.cam.r, K.cam.deg, x, z)) return "camera";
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
    const S = SV(); if (S) { S.breakDay = today(); S.breaks = (S.breaks || 0) + 1; saveSoon(); }
    emitStat("impoundBreakIns");
    return true;
}
function sayLulu(t) { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, 2.2); } catch (e) { /* none */ } }
function guardSay(t, cls = "cop") { try { if (BR.guard && ctx.foot.say) ctx.foot.say(BR.guard.obj, t, 2.6, { cls }); } catch (e) { /* none */ } }
function logIt(phase, d = {}) { try { const I = ctx.impound.debug.IM; I.log.push(Object.assign({ ev: "breakin", t: +ctx.time.toFixed(2), phase }, d)); } catch (e) { /* none */ } emit("impound:breakin", Object.assign({ phase }, d)); }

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
    const blocks = [];
    if (car) { const cp = car.position, mxx = Math.cos(Fr.rot || 0), mxz = -Math.sin(Fr.rot || 0); blocks.push(cp, { x: cp.x + mxx * 3, z: cp.z + mxz * 3 }, { x: cp.x + mxx * 6, z: cp.z + mxz * 6 }); }
    for (const b of blocks) { const dx = nx - b.x, dz = nz - b.z, d = Math.hypot(dx, dz); if (d < 1.5 && d > 1e-3) { nx = b.x + dx / d * 1.5; nz = b.z + dz / d * 1.5; } }
    const moved = Math.hypot(nx - R.x, nz - R.z) > 1e-3;
    R.x = nx; R.z = nz;
    F.pos.x = R.x; F.pos.z = R.z;
    const L1 = F.lulu;
    if (moved) L1.obj.rotation.y = Math.atan2(vx, vz);
    L1.obj.position.set(R.x, 0, R.z);
    L1.update(dt, { walk: moved ? sp : 0 });
    // seen? the "?" meter (running doubles it)
    const who = R.grace > 0 ? false : seen(R.x, R.z);
    BR.meter = who ? Math.min(1, BR.meter + dt / K.seeFill * (fast ? 2 : 1)) : Math.max(0, BR.meter - dt * K.seeDrain);
    if (BR.meter >= 1) { spotted(R, who); if (BR.run !== R) return false; }
    // at her car: ✋ HOTWIRE (held while unseen) · at the panel: ✋ back out
    const nearCar = car && Math.hypot(car.position.x - R.x, car.position.z - R.z) < 2.0;
    const pn = inside(Fr), nearPanel = Math.hypot(pn.x - R.x, pn.z - R.z) < 1.4;
    if (nearCar) {
        if (P.interact || R.wire > 0 || BR.force.wire) R.wire += dt;
        H.prompt(`✋ ${L.car}${R.wire > 0 ? ` · ${Math.min(100, Math.round(R.wire / K.hotwire * 100))}%` : ""}`);
        if (R.wire > 0 && R.wire - dt <= 0.05) sayLulu(pick(L.wiring));
        if (R.wire >= K.hotwire) { H.prompt(""); getaway(R); return false; }
    } else {
        R.wire = 0;
        H.prompt(nearPanel ? "✋ 🔩 sneak back out" : BR.meter > 0.05 ? `👀 ${"?".repeat(1 + Math.floor(BR.meter * 3))}` : "");
        if (nearPanel && P.interact && R.t > 0.6) { R.sq = { t: 0, dir: "out", from: { x: R.x, z: R.z }, to: outside(Fr) }; R.scale0 = R.scale0 || F.lulu.obj.scale.y; }
    }
    return true;
}
function spotted(R, who) {
    BR.meter = 0;
    if (BR.look > ctx.time) {
        // the second time: the chase
        guardSay(L.caught, "cop");
        logIt("chase", { who });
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
    logIt("look", { who });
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
    BR.run = null;
    H.prompt("");
    logIt("end", { why });
}
function emitStat(id) { emit("stat", { id, n: 1 }); }
