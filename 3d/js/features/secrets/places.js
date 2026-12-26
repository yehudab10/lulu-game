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
import { TRAILS, PLACES, LINES } from "./data.js";

// (the JFK sub-switch: ?secretsjfk=0 → the steps there go to their `alt` place)
{ const q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("secretsjfk") : null; if (q === "0") PLACES.jfk.on = false; if (q === "1") PLACES.jfk.on = true; }
import * as R from "./rules.js";

/** m from a shop lot's middle out to its facade (town/build.js: the door spot is 2.6 out, on the walk). */
const FACE = 1.1;
const GUARD = { len: 7.5, half: 0.45, speed: 0.9, pace: 6, fill: 0.9, drain: 0.5 };
export const PL = { cur: null, force: {}, log: [] };
const _v = new THREE.Vector3();

/** Where step `k` of trail `t` stands in the town she's in: { x, z, nx, nz, ux, uz, label, what } | null. */
export function placeOf(S, t, k) {
    const T = S.trails[t], st = TRAILS[t] && TRAILS[t].steps[k];
    if (!T || !st) return null;
    if (PL.force[`${t}:${k}`]) return PL.force[`${t}:${k}`];
    const at = (st.at === "jfk" && !PLACES.jfk.on) || (st.at === "office" && !(ctx.corp && ctx.corp.addFind && ctx.enabled("corporate"))) || (st.at === "lab" && !(ctx.campus && ctx.campus.lab && ctx.enabled("campus"))) ? st.alt || "storage" : st.at;
    if (at === "jfk") return jfkPlace(st);
    if (at === "office") return null;                  // (the office's own ✋ — index.js registers it with ctx.corp.addFind)
    if (at === "lab") return labPlace(st);
    if (!ctx.town || !ctx.town.active || !ctx.town.def) return null;
    const town = ctx.town.def.id;
    if (T.town && T.town !== town) return null;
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
    if (at === "shop") return frontPlace(fronts.filter(f => /open|closed/.test(f.state)), "shop");
    if (at === "storage") {
        const lease = fronts.filter(f => f.state === "lease");
        return frontPlace(lease.length ? lease : fronts, "storage");
    }
    if (at === "house") {
        const ds = ctx.homes && ctx.homes.doors ? ctx.homes.doors().filter(d => d.id !== T.door) : [];
        const d = R.pickFor(t, T.start, k, ds);
        const hh = d && ctx.homes.household(d.id);
        if (!hh) return null;
        const a = hh.ap;
        return { x: a.x - (a.ux || 1) * 1.8 - (a.nx || 0) * 0.6, z: a.z - (a.uz || 0) * 1.8 - (a.nz || 1) * 0.6, y: 0.06, nx: a.nx || 0, nz: a.nz || 1, ux: a.ux || 1, uz: a.uz || 0, what: "house", id: d.id, name: hh.family };
    }
    if (at === "cityhall") {
        const sp = ctx.town.spot ? ctx.town.spot("cityhall") : null;
        if (!sp) return null;
        const nx = sp.nx != null ? sp.nx : Math.sin(sp.h || 0), nz = sp.nz != null ? sp.nz : Math.cos(sp.h || 0);
        return { x: sp.x + nz * 6, z: sp.z - nx * 6, y: 0.15, nx, nz, ux: nz, uz: -nx, what: "cityhall" };
    }
    return null;
}
/** Kumquat Park's lab door (ctx.campus.lab.spot() — the park copy near her): a small set beside it, facing her side. */
function labPlace(st) {
    const L = ctx.campus && ctx.campus.lab, d = L && L.spot ? L.spot() : null;
    if (!d) return null;
    const P = viewPos() || d;
    let nx = P.x - d.x, nz = P.z - d.z; const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n;
    if (!PL.labN) PL.labN = { nx, nz };                // (keep the frame steady while she walks around it)
    ({ nx, nz } = PL.labN);
    return { x: d.x + nx * 0.4 + nz * 1.4, z: d.z + nz * 0.4 - nx * 1.4, y: 0.02, nx, nz, ux: nz, uz: -nx, what: "lab", far: 120 };
}
/** The cargo shed's front at JFK (the airport's public frame: f along the highway, r away from it) — its door faces the
 *  parking lot (−f). null when the landside isn't built (she's not near the airport). */
function jfkPlace(st) {
    const J = PLACES.jfk, A = ctx.airport;
    if (!A || !A.at) return null;
    const fx = J.f - J.d / 2;                       // (the shed's front wall, toward the lot)
    const c = A.at(fx, J.r), b = A.at(fx - 1, J.r);
    if (!c || !b) return null;
    const nx = b.x - c.x, nz = b.z - c.z, n = Math.hypot(nx, nz) || 1;
    return { x: c.x, z: c.z, y: c.y || 0, nx: nx / n, nz: nz / n, ux: nz / n, uz: -nx / n, what: "jfk", bay: st.bay || 3, hatch: !!st.hatch, far: 260 };
}

const night = () => (PL.force.night != null ? PL.force.night : ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night > 0.5 : false);
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : null);
/** Where the picture is seen from (on foot or in a car): a set is built well before it can be seen. */
const viewPos = () => herPos() || (ctx.camera ? ctx.camera.position : null);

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
function buildSet(p, st, empty = false) {
    const g = new THREE.Group();
    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const M = { dark: mat("#4E342E"), metal: mat("#B0BEC5"), slat: mat("#78909C"), bag: mat("#D7B57A"), paper: mat("#ECEFF1"), glow: new THREE.MeshBasicMaterial({ color: "#FFE9A8" }) };
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
    const board = (tex, w, h, x, y, z) => { const m = new THREE.MeshBasicMaterial({ map: tex }); M["s" + Object.keys(M).length] = m; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); g.add(o); return o; };
    if (p.what === "shop") {               // by the shop's door: a hook on the wall, a canvas cash bag on it, an empty crate under it
        box(0.05, 0.05, 0.16, M.metal, 0, 1.62, 0.08);
        if (!empty) { box(0.34, 0.44, 0.16, M.bag, 0, 1.32, 0.12); box(0.18, 0.1, 0.17, M.paper, 0, 1.12, 0.2); }      // (the bag + its tag — not yet, when it's too soon)
        box(0.55, 0.4, 0.4, M.dark, 0.15, 0.2, 0.22);
    } else if (p.what === "storage") {     // the front is a self-storage office now: a roll-up door over the shop door + its sign
        box(2.3, 2.5, 0.08, M.metal, 0, 1.25, 0.04);
        for (let j = 0; j < 9; j++) box(2.32, 0.035, 0.1, M.slat, 0, 0.18 + j * 0.27, 0.06);
        box(0.12, 0.16, 0.06, M.dark, 0.35, 0.32, 0.12);         // (the padlock, hanging open)
        board(sign([["KVETCH-N-STORE", 54, "#FFFFFF"], ["UNITS 1–30 · OUT BACK · NO QUESTIONS", 22, "#FFE082"]], "#B71C1C"), 2.8, 0.7, 0, 2.95, 0.07);
    } else if (p.what === "house") {       // by the side of the house: the same crates under the same too-short blanket
        box(0.7, 0.5, 0.55, M.dark, 0, 0.25, 0.4); box(0.7, 0.5, 0.55, M.dark, 0.75, 0.25, 0.4); box(1.5, 0.06, 0.62, mat("#6A1B9A"), 0.37, 0.53, 0.4);
    } else if (p.what === "jfk") {         // the cargo shed: a corrugated box behind the front wall, the bay open, pallets inside
        const J = PLACES.jfk, W = J.w, Dp = J.d, Hh = J.h, wall = mat("#90A4AE"), roof = mat("#607D8B"), ribs = mat("#78909C");
        M.wall = wall; M.roof = roof; M.ribs = ribs;
        box(W, Hh, 0.2, wall, 0, Hh / 2, -Dp); box(0.2, Hh, Dp, wall, -W / 2, Hh / 2, -Dp / 2); box(0.2, Hh, Dp, wall, W / 2, Hh / 2, -Dp / 2);
        box(W + 0.4, 0.25, Dp + 0.4, roof, 0, Hh + 0.12, -Dp / 2);
        box(W / 2 - 2, Hh, 0.2, wall, -(W / 4 + 1), Hh / 2, 0); box(W / 2 - 2, Hh, 0.2, wall, W / 4 + 1, Hh / 2, 0); box(4, Hh - 3.6, 0.2, wall, 0, 3.6 + (Hh - 3.6) / 2, 0);
        for (let i = 0; i < 12; i++) box(0.06, Hh, 0.06, ribs, -W / 2 + 0.5 + i * (W - 1) / 11, Hh / 2, 0.12);
        box(3.9, 0.5, 0.25, M.slat, 0, 3.35, 0.1);                 // (the roll-up door, rolled up)
        M.floor = mat("#9E9E9E"); box(W - 0.4, 0.04, Dp - 0.4, M.floor, 0, 0.02, -Dp / 2);
        for (const [x, z] of [[-1.2, -2.5], [1.1, -3.2], [-0.4, -5.6], [2.6, -6.4]]) { box(1.2, 0.14, 1.0, M.bag, x, 0.07, z); box(1.1, 0.9, 0.9, M.dark, x, 0.6, z); }
        board(sign([["T4½ CARGO", 50, "#FFFFFF"], [`BAY ${p.bay} · AUTHORISED ONLY`, 22, "#FFE082"]], "#1A237E"), 4.6, 1.1, 0, Hh - 0.75, 0.14);
        if (p.hatch) { box(1.0, 0.05, 1.0, M.metal, 0, 0.05, -1.4); box(0.3, 0.06, 0.3, M.glow, 0, 0.09, -1.4); }
        else if (!empty) box(0.3, 0.2, 0.2, M.paper, -1.2, 1.15, -2.2);       // (the lunch bag / the clipboard on the pallet)
    } else if (p.what === "lab") {         // by the lab's back door: two KUMQUAT boxes on a hand truck, a clipboard
        box(0.5, 0.05, 0.4, M.metal, 0, 0.05, 0.3); box(0.05, 1.1, 0.05, M.metal, -0.22, 0.6, 0.1); box(0.05, 1.1, 0.05, M.metal, 0.22, 0.6, 0.1);
        if (!empty) { box(0.44, 0.34, 0.36, mat("#FB8C00"), 0, 0.25, 0.3); box(0.44, 0.34, 0.36, mat("#FFA726"), 0, 0.6, 0.3); box(0.22, 0.3, 0.02, M.paper, 0.5, 1.0, 0.02); }
        board(sign([["KUMQUAT", 40, "#FFFFFF"], ["8 · DO NOT SHIP", 22, "#FFE0B2"]], "#E65100", 256, 96), 0.42, 0.16, 0, 0.62, 0.49);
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
function makeCone(k = 1) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0);
    for (let i = 0; i <= 12; i++) { const a = -GUARD.half * k + (2 * GUARD.half * k) * i / 12; sh.lineTo(Math.sin(a) * GUARD.len * k, Math.cos(a) * GUARD.len * k); }
    sh.lineTo(0, 0);
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#FFF59D", transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
    m.position.y = 0.03; m.renderOrder = 2;
    return m;
}

/** Each frame (from index.js): bring the live step's set up near her, run the guard, drop it when she's gone. */
export function tick(dt, api) {
    const S = api.S, P = herPos(), Vw = viewPos();
    let want = null;
    if (Vw && api.live() && !api.holy()) {
        for (const [t, T] of Object.entries(S.trails)) {
            if (T.done) continue;
            const k = T.step, st = TRAILS[t].steps[k];
            // (golden rule 14: the place is ALWAYS there. Too soon → nothing's come yet (an empty hook, a bare pallet);
            //  a night step by day → someone's at the door, looking out, and sees everything)
            const open = st ? R.stepOpen(T, k, api.today()) : "no";
            if (!st || (open !== "ok" && open !== "wait")) continue;
            const p = placeOf(S, t, k);
            if (p && Math.hypot(p.x - Vw.x, p.z - Vw.z) < (p.far || 90)) { want = { t, k, st, p, empty: open === "wait", day: st.when === "night" && !night() }; break; }
        }
    }
    const cur = PL.cur;
    if (cur && (!want || want.t !== cur.t || want.k !== cur.k || want.empty !== cur.empty || want.day !== cur.day)) drop();
    if (!want) return;
    if (!PL.cur) open(want);
    const C = PL.cur;
    if (C.guard && C.guard.p && P) runGuard(C, dt, P, api);
}
function open(w) {
    const C = PL.cur = Object.assign({ set: buildSet(w.p, w.st, w.empty), guard: null, meter: 0, done: false }, w);
    if (w.p.what === "jfk") try { C.cols = shedCols(w.p); } catch (e) { console.warn("[secrets] shed cols", e); }
    if (w.st.guard || w.day) {
        const G = C.guard = { p: null, cone: makeCone(w.day ? 1.5 : 1), u: 0, dir: 1, said: false, still: !!w.day, line: w.day ? LINES.dayGuard : w.st.guard.line };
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
/** The shed's walls as circles in the highway chunk under it (the casino's way — features/casino/building.js). */
function shedCols(p) {
    const w = ctx.world, J = PLACES.jfk, out = [];
    if (!w || !w.road || !w.chunks) return null;
    const put = (lx, lz, r) => out.push({ x: p.x + p.ux * lx + p.nx * lz, z: p.z + p.uz * lx + p.nz * lz, r, kind: "house", tall: true });          // (tall: a wall for the lens too)
    for (let x = -J.w / 2 + 0.8; x <= J.w / 2 - 0.8; x += 1.4) { put(x, -J.d + 0.5, 0.8); if (Math.abs(x) > 2.2) put(x, -0.3, 0.6); }
    for (let z = -J.d + 0.8; z <= -0.6; z += 1.4) { put(-J.w / 2 + 0.4, z, 0.7); put(J.w / 2 - 0.4, z, 0.7); }
    const n = w.road.nearest(p.x, p.z, ctx.airport && ctx.airport.planned ? ctx.airport.planned.s + 330 : undefined, {});
    const ch = n && w.chunks.get(Math.floor(n.s / 200));
    if (!ch) return null;
    for (const c of out) ch.colliders.push(c);
    return { ch, out };
}
export function drop() {
    const C = PL.cur;
    if (!C) return;
    PL.cur = null;
    C.set.dispose();
    if (C.cols) C.cols.ch.colliders = C.cols.ch.colliders.filter(c => !C.cols.out.includes(c));
    if (C.guard) { if (C.guard.cone.parent) C.guard.cone.parent.remove(C.guard.cone); C.guard.cone.geometry.dispose(); C.guard.cone.material.dispose(); if (C.guard.p && C.guard.p.obj.parent) C.guard.p.obj.parent.remove(C.guard.p.obj); }
}
/** The guard paces along the front (± pace/2), turning back at the ends; the cone points where he walks. */
function runGuard(C, dt, P, api) {
    const G = C.guard, p = C.p;
    if (!G.still) { G.u += G.dir * GUARD.speed * dt; if (Math.abs(G.u) > GUARD.pace / 2) { G.u = Math.sign(G.u) * GUARD.pace / 2; G.dir *= -1; } }
    const gx = p.x + p.nx * (G.still ? 0.9 : 2.2) + p.ux * (G.still ? 1.6 : G.u), gz = p.z + p.nz * (G.still ? 0.9 : 2.2) + p.uz * (G.still ? 1.6 : G.u);
    // (by day: the one minding the place stands at the door and looks out at the street; at night the guard paces)
    const yaw = G.still ? Math.atan2(p.nx, p.nz) : Math.atan2(p.ux * G.dir, p.uz * G.dir);
    const K = G.still ? 1.5 : 1;
    const y = p.y || 0;
    G.p.obj.position.set(gx, y, gz); G.p.obj.rotation.y = yaw;
    G.cone.position.set(gx, y + 0.04, gz); G.cone.rotation.y = yaw;
    // in the light? (inside the sector)
    const dx = P.x - gx, dz = P.z - gz, d = Math.hypot(dx, dz);
    let a = Math.atan2(dx, dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
    const lit = d < GUARD.len * K && Math.abs(a) < GUARD.half * K;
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
        pos() { const C = PL.cur; if (!C || C.done) return null; const o = C.p.what === "jfk" ? (C.p.hatch ? -0.5 : -1.3) : 0.9, sx = C.p.what === "jfk" && !C.p.hatch ? -1.2 : 0; return { x: C.p.x + C.p.nx * o + C.p.ux * sx, z: C.p.z + C.p.nz * o + C.p.uz * sx }; },
        label() { const C = PL.cur; return C && !C.done ? (C.empty ? "✋ Look around" : C.st.find) : null; },
        act() {
            const C = PL.cur;
            if (!C || C.done) return;
            if (C.empty) { C.done = true; try { ctx.foot.say(ctx.foot.obj, LINES.emptyStep, 2.6); } catch (e) { /* foot */ } return; }
            if (C.meter > 0.35) { C.meter = 1; return; }     // (reaching for it in the light: he sees her)
            C.done = true;
            api.found(C.t, C.k);
        },
    };
}
export { PLACES };
