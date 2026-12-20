// features/secrets/places.js — 🧵 a TRAIL's steps out in the world (roadmap 71 f). The step she's on stands at its place
// only while it's open (rules.stepOpen: a real day after the last one, +1 when the next link was warned) and only at its
// hour (`when: "night"`): a small code-built set (a cash bag on a hook, a storage unit's roll-up door, a filing drawer by
// a lit window, a cargo shed's pallets), a ✋ that shows only close, and — where the step says so — a GUARD pacing with a
// flashlight cone on the ground (impound's way: in the light the "?" fills; full = seen → he says his line, the place is
// shut for today and the next link hears of it). Nothing marks it on a map: her 📱 notes say what she knows.
// The places come from the trail's start door + month (rules.pickFor), so two friends on the same trail find the same doors.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { ensureModels, models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as A from "../../audio.js";
import { TRAILS, PLACES } from "./data.js";
import * as R from "./rules.js";

/** m from a shop lot's middle out to its facade (town/build.js: the door spot is 2.6 out, on the walk). */
const FACE = 1.1;
const GUARD = { len: 7.5, half: 0.45, speed: 0.9, pace: 6, fill: 0.9, drain: 0.5 };
export const PL = { cur: null, force: {}, log: [] };
const _v = new THREE.Vector3();

/** Where step `k` of trail `t` stands in the town she's in: { x, z, nx, nz, ux, uz, label, what } | null. */
export function placeOf(S, t, k) {
    const T = S.trails[t], st = TRAILS[t] && TRAILS[t].steps[k];
    if (!T || !st || !ctx.town || !ctx.town.active || !ctx.town.def) return null;
    const town = ctx.town.def.id;
    if (T.town && T.town !== town) return null;
    if (PL.force[`${t}:${k}`]) return PL.force[`${t}:${k}`];
    const SF = ctx.storefronts;
    const fronts = SF && SF.fronts ? SF.fronts().filter(f => f.door && !f.landmark) : [];
    const frontPlace = (list, what) => {
        const f = R.pickFor(t, T.start, k, list);
        if (!f) return null;
        const nx = f.nx || 0, nz = f.nz || 1;
        // (the town's own record of that front: its lot's middle + width — the facade stands FACE m out from the lot's middle)
        const tf = ctx.town.fronts && ctx.town.fronts[f.i];
        const bx = tf ? tf.lotX + nx * FACE : f.door.x - nx * 1.2, bz = tf ? tf.lotZ + nz * FACE : f.door.z - nz * 1.2;
        const side = what === "shop" && tf ? -(tf.w / 2 - 0.9) : 0;           // (the cash bag: by the front's end pillar)
        return { x: bx + nz * side, z: bz - nx * side, y: 0.15, nx, nz, ux: nz, uz: -nx, what, id: f.id, name: f.name };
    };
    if (st.at === "shop") return frontPlace(fronts.filter(f => /open|closed/.test(f.state)), "shop");
    if (st.at === "storage") {
        const lease = fronts.filter(f => f.state === "lease");
        return frontPlace(lease.length ? lease : fronts, "storage");
    }
    if (st.at === "house") {
        const ds = ctx.homes && ctx.homes.doors ? ctx.homes.doors().filter(d => d.id !== T.door) : [];
        const d = R.pickFor(t, T.start, k, ds);
        const hh = d && ctx.homes.household(d.id);
        if (!hh) return null;
        const a = hh.ap;
        return { x: a.x - (a.ux || 1) * 1.8 - (a.nx || 0) * 0.6, z: a.z - (a.uz || 0) * 1.8 - (a.nz || 1) * 0.6, y: 0.06, nx: a.nx || 0, nz: a.nz || 1, ux: a.ux || 1, uz: a.uz || 0, what: "house", id: d.id, name: hh.family };
    }
    if (st.at === "cityhall") {
        const sp = ctx.town.spot ? ctx.town.spot("cityhall") : null;
        if (!sp) return null;
        const nx = sp.nx != null ? sp.nx : Math.sin(sp.h || 0), nz = sp.nz != null ? sp.nz : Math.cos(sp.h || 0);
        return { x: sp.x + nz * 6, z: sp.z - nx * 6, y: 0.15, nx, nz, ux: nz, uz: -nx, what: "cityhall" };
    }
    return null;          // ("jfk": waits on the coordinator's word — data.js › PLACES)
}

const night = () => (PL.force.night != null ? PL.force.night : ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night > 0.5 : false);
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : null);

/** A painted sign (a canvas texture): lines of [text, size, colour], on `bg`. */
function sign(lines, bg, w = 512, h = 128) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    let y = h / (lines.length + 1);
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const [t, sz, col] of lines) { g.fillStyle = col; g.font = `900 ${sz}px Arial, sans-serif`; g.fillText(t, w / 2, y); y += h / (lines.length + 1); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
}
/** The set for a step, in the place's own frame (+z out from the wall, +x along it): a few boxes and one painted sign
 *  (≤ 6 materials), built when she comes near, dropped when she leaves. Flush on the facade, never on the walk. */
function buildSet(p, st) {
    const g = new THREE.Group();
    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const M = { dark: mat("#4E342E"), metal: mat("#B0BEC5"), slat: mat("#78909C"), bag: mat("#D7B57A"), paper: mat("#ECEFF1"), glow: new THREE.MeshBasicMaterial({ color: "#FFE9A8" }) };
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
    const board = (tex, w, h, x, y, z) => { const m = new THREE.MeshBasicMaterial({ map: tex }); M["s" + Object.keys(M).length] = m; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); g.add(o); return o; };
    if (p.what === "shop") {               // by the shop's door: a hook on the wall, a canvas cash bag on it, an empty crate under it
        box(0.05, 0.05, 0.16, M.metal, 0, 1.62, 0.08); box(0.34, 0.44, 0.16, M.bag, 0, 1.32, 0.12);
        box(0.18, 0.1, 0.17, M.paper, 0, 1.12, 0.2);              // (the tag)
        box(0.55, 0.4, 0.4, M.dark, 0.15, 0.2, 0.22);
    } else if (p.what === "storage") {     // the front is a self-storage office now: a roll-up door over the shop door + its sign
        box(2.3, 2.5, 0.08, M.metal, 0, 1.25, 0.04);
        for (let j = 0; j < 9; j++) box(2.32, 0.035, 0.1, M.slat, 0, 0.18 + j * 0.27, 0.06);
        box(0.12, 0.16, 0.06, M.dark, 0.35, 0.32, 0.12);         // (the padlock, hanging open)
        board(sign([["KVETCH-N-STORE", 54, "#FFFFFF"], ["UNITS 1–30 · OUT BACK · NO QUESTIONS", 22, "#FFE082"]], "#B71C1C"), 2.8, 0.7, 0, 2.95, 0.07);
    } else if (p.what === "house") {       // by the side of the house: the same crates under the same too-short blanket
        box(0.7, 0.5, 0.55, M.dark, 0, 0.25, 0.4); box(0.7, 0.5, 0.55, M.dark, 0.75, 0.25, 0.4); box(1.5, 0.06, 0.62, mat("#6A1B9A"), 0.37, 0.53, 0.4);
    } else if (p.what === "cityhall") {    // a lit office window at the side, its filing drawer pulled out on the sill
        box(1.3, 1.0, 0.05, M.glow, 0, 1.5, 0.03); box(1.42, 0.08, 0.2, M.paper, 0, 0.98, 0.1);
        box(0.5, 0.2, 0.42, M.metal, 0.2, 1.12, 0.22);
        board(sign([["ROOM 3-B", 40, "#263238"], ["Deputy Commissioner of Parking Meters", 17, "#37474F"]], "#ECEFF1", 512, 110), 0.95, 0.2, 0, 2.15, 0.06);
    }
    g.position.set(p.x, p.y || 0, p.z);
    g.rotation.y = Math.atan2(p.nx, p.nz);
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    ctx.scene.add(g);
    return { g, dispose() { g.parent && g.parent.remove(g); g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); Object.values(M).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } };
}
/** The flashlight cone on the ground (a flat translucent sector). */
function makeCone() {
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (let i = 0; i <= 12; i++) { const a = -GUARD.half + (2 * GUARD.half) * i / 12; sh.lineTo(Math.sin(a) * GUARD.len, Math.cos(a) * GUARD.len); }
    sh.lineTo(0, 0);
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#FFF59D", transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
    m.position.y = 0.03; m.renderOrder = 2;
    return m;
}

/** Each frame (from index.js): bring the live step's set up near her, run the guard, drop it when she's gone. */
export function tick(dt, api) {
    const S = api.S, P = herPos();
    let want = null;
    if (P && api.live() && !api.holy()) {
        for (const [t, T] of Object.entries(S.trails)) {
            if (T.done) continue;
            const k = T.step, st = TRAILS[t].steps[k];
            if (!st || R.stepOpen(T, k, api.today()) !== "ok") continue;
            if (st.when === "night" && !night()) continue;
            const p = placeOf(S, t, k);
            if (p && Math.hypot(p.x - P.x, p.z - P.z) < 45) { want = { t, k, st, p }; break; }
        }
    }
    const cur = PL.cur;
    if (cur && (!want || want.t !== cur.t || want.k !== cur.k)) drop();
    if (!want) return;
    if (!PL.cur) open(want);
    const C = PL.cur;
    if (C.guard && C.guard.p) runGuard(C, dt, P, api);
}
function open(w) {
    const C = PL.cur = Object.assign({ set: buildSet(w.p, w.st), guard: null, meter: 0, done: false }, w);
    if (w.st.guard) {
        const G = C.guard = { p: null, cone: makeCone(), u: 0, dir: 1, said: false, line: w.st.guard.line };
        ctx.scene.add(G.cone);
        ensureModels(["npcMan"]).then(() => {
            if (PL.cur !== C) return;
            const key = "npcMan";
            if (!models[key]) return;
            G.p = spawnPerson(key, { colors: { Top: "#37474F", Bottom: "#263238" } });
            ctx.scene.add(G.p.obj);
        }).catch(() => { });
    }
    PL.log.push({ ev: "open", t: w.t, k: w.k });
    emit("secrets:place", { trail: w.t, k: w.k, at: w.st.at });
}
export function drop() {
    const C = PL.cur;
    if (!C) return;
    PL.cur = null;
    C.set.dispose();
    if (C.guard) { if (C.guard.cone.parent) C.guard.cone.parent.remove(C.guard.cone); C.guard.cone.geometry.dispose(); C.guard.cone.material.dispose(); if (C.guard.p && C.guard.p.obj.parent) C.guard.p.obj.parent.remove(C.guard.p.obj); }
}
/** The guard paces along the front (± pace/2), turning back at the ends; the cone points where he walks. */
function runGuard(C, dt, P, api) {
    const G = C.guard, p = C.p;
    G.u += G.dir * GUARD.speed * dt;
    if (Math.abs(G.u) > GUARD.pace / 2) { G.u = Math.sign(G.u) * GUARD.pace / 2; G.dir *= -1; }
    const gx = p.x + p.nx * 2.2 + p.ux * G.u, gz = p.z + p.nz * 2.2 + p.uz * G.u;
    const yaw = Math.atan2(p.ux * G.dir, p.uz * G.dir);
    const y = p.y || 0;
    G.p.obj.position.set(gx, y, gz); G.p.obj.rotation.y = yaw;
    G.cone.position.set(gx, y + 0.04, gz); G.cone.rotation.y = yaw;
    // in the light? (inside the sector)
    const dx = P.x - gx, dz = P.z - gz, d = Math.hypot(dx, dz);
    let a = Math.atan2(dx, dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
    const lit = d < GUARD.len && Math.abs(a) < GUARD.half;
    C.meter = Math.max(0, Math.min(1, C.meter + (lit ? GUARD.fill : -GUARD.drain) * dt));
    G.cone.material.color.set(C.meter > 0.5 ? "#FF8A65" : "#FFF59D");
    if (C.meter >= 1 && !C.done) {
        C.done = true;
        try { ctx.foot.say(G.p.obj, G.line, 2.8); } catch (e) { /* foot */ }
        A.sfxCloseCall(3);
        api.spotted(C.t, C.k);
        PL.log.push({ ev: "spotted", t: C.t, k: C.k });
    }
}

/** The ✋ for the step (index.js adds it once): close to the set, not while the guard's light is on her. */
export function spot(api) {
    return {
        r: 1.8, short: "LOOK",
        pos() { const C = PL.cur; if (!C || C.done) return null; const sx = 0; return { x: C.p.x + C.p.nx * 0.9 + C.p.ux * sx, z: C.p.z + C.p.nz * 0.9 + C.p.uz * sx }; },
        label() { const C = PL.cur; return C && !C.done ? C.st.find : null; },
        act() {
            const C = PL.cur;
            if (!C || C.done) return;
            if (C.meter > 0.35) { C.meter = 1; return; }     // (reaching for it in the light: he sees her)
            C.done = true;
            api.found(C.t, C.k);
        },
    };
}
export { PLACES };
