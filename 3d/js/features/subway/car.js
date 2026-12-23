// features/subway/car.js — 🚃 THE CAR: one look for every ride on the Q (1 unit = 1 m; z = along the train, +z the way it goes; she looks
// across the aisle toward −x; the platforms are on +x). Everything that doesn't move is ONE merged mesh + the drawn signs.
//   shell(rt, { strip, ads, dark }) → { doors(k), stripAt(i) }      into a room of the interiors engine
//   crowd(rt, { seed, hour, cold, keep }) → [Person rec]            the riders: the same ones for everybody on the same train
//   lens(rt, d, dt, snap)                                           d: { t, v, up, seat, look }
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { kit } from "../abroad/kit.js";
import { TOPS, BOTTOMS, HAIRS, SHEITELS } from "../homes/data.js";
import { CAR as C, CROWD } from "./data.js";

const { W, LEN, H: HH } = C, SEAT = 0.52;
/** A seeded 0…1 (riders, their coats, who comes: the same on every screen on this train). */
export const h01 = key => { let h = 2166136261; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
const atDoor = (z, pad = 0) => C.doors.some(d => Math.abs(z - d) < C.doorW / 2 + pad);

export function shell(rt, { strip = null, ads = [], dark = false } = {}) {
    const B = kit(rt), set = rt.set;
    // (the car's own light: the same tubes day and night; by day the sky adds to it)
    set.hemi.color.set("#FFF6E4"); set.hemi.groundColor.set("#9A948A"); set.hemi.intensity = 1.7; set.sun.intensity = dark ? 0.35 : 1.1; set.sun.position.set(-5, 9, 3);
    B.box(W * 2 + 0.2, 0.1, LEN * 2, "#5C6166", 0, -0.05, 0); B.box(0.8, 0.012, LEN * 2, "#6F757B", 0, 0.006, 0);
    B.box(W * 2 + 0.2, 0.1, LEN * 2, "#ECEBE6", 0, HH + 0.05, 0);
    // along each wall: door · window bay · door — the wall below + above the windows, a pillar where a bay ends
    const edges = [-LEN, C.doors[0] - C.doorW / 2, C.doors[0] + C.doorW / 2, C.doors[1] - C.doorW / 2, C.doors[1] + C.doorW / 2, LEN];
    for (const s of [-1, 1]) {
        const x = s * (W + 0.05);
        B.box(0.1, HH - C.head, LEN * 2, "#ECEBE6", x, (C.head + HH) / 2, 0);
        for (let i = 0; i < edges.length - 1; i += 2) {
            const a = edges[i], b = edges[i + 1], m = (a + b) / 2, L = b - a;
            B.box(0.1, C.sill, L, "#D9D6CD", x, C.sill / 2, m);
            B.box(0.14, 0.04, L, "#B9BEC2", x - s * 0.01, C.sill, m);
            for (const z of [a + 0.07, b - 0.07]) B.box(0.12, C.head - C.sill, 0.14, "#C9CDD0", x, (C.head + C.sill) / 2, z);
            const n = Math.max(1, Math.round(L / 1.95));
            for (let k = 1; k < n; k++) B.box(0.12, C.head - C.sill, 0.1, "#C9CDD0", x, (C.head + C.sill) / 2, a + (L * k) / n);
            // the benches: a bucket each, warm orange + yellow
            for (let z = a + 0.34; z < b - 0.3; z += SEAT) {
                const y = Math.round((z + 20) / SEAT) % 3 === 0;
                B.box(0.46, 0.08, 0.48, y ? "#F4B62E" : "#E8842C", s * (W - 0.25), 0.4, z); B.box(0.07, 0.42, 0.48, y ? "#E5A622" : "#D97622", s * (W - 0.05), 0.68, z);
            }
            B.box(0.4, 0.36, L - 0.16, "#7A7F84", s * (W - 0.2), 0.18, m);
            for (const z of [a + 0.05, b - 0.05]) if (Math.abs(z) < LEN - 0.2) { B.box(0.5, 0.95, 0.04, "#C9CDD0", s * (W - 0.25), 0.62, z); B.cyl(0.02, 1.1, "#DDE1E4", s * (W - 0.5), 1.6, z, 6); }
            B.box(0.03, 0.03, L - 0.2, "#D7DBDE", s * (W - 0.42), 1.74, m);
            for (let z = a + 0.6; z < b - 0.4; z += 0.95) B.cyl(0.022, 0.26, "#C62828", s * (W - 0.42), 1.88, z, 6);
        }
        for (const z of C.doors) { B.box(0.13, 0.06, C.doorW + 0.1, "#9AA1A6", x, C.doorH - 0.02, z); B.box(0.2, 0.014, C.doorW, "#F2C230", s * (W - 0.02), 0.008, z); }
    }
    for (const z of [-5.4, -2.2, 2.2, 5.4]) B.cyl(0.028, HH, "#DDE1E4", 0, HH / 2, z, 8);
    for (const e of [-1, 1]) { B.box(W * 2 + 0.2, HH, 0.1, "#C9CDD0", 0, HH / 2, e * LEN); B.box(0.8, 1.95, 0.04, "#AEB4B9", 0, 0.98, e * (LEN - 0.06)); B.box(0.42, 0.6, 0.03, "#26333C", 0, 1.5, e * (LEN - 0.09)); B.box(0.05, 0.16, 0.05, "#5C6166", 0.3, 1.0, e * (LEN - 0.1)); }
    // the doors on the far side never open here: baked with the rest
    for (const z of C.doors) for (const e of [-1, 1]) leaf(B, -1, z + e * C.doorW / 4);
    { const m = B.bake(); if (m) m.name = "SubwayShell"; }          // (over the living town it is drawn first: window.js)
    // …the platform's side: two leaves a door, one mesh for every leaf that slides the same way
    const slide = [-1, 1].map(e => { const K = kit(rt); for (const z of C.doors) leaf(K, 1, z + e * C.doorW / 4); const m = K.bake(); m.name = "SubwayDoor"; return m; });
    // the ceiling's light strips
    const tube = rt.own(new THREE.MeshBasicMaterial({ color: "#FFF8E6" })), tg = rt.own(new THREE.BoxGeometry(0.16, 0.02, LEN * 2 - 0.6));
    const tubes = rt.own(new THREE.InstancedMesh(tg, tube, 2)), M = new THREE.Matrix4();
    [-0.62, 0.62].forEach((x, i) => tubes.setMatrixAt(i, M.makeTranslation(x, HH - 0.01, 0))); rt.add(tubes);
    // the car cards over the windows (drawn signs, the game's own shops)
    ads.forEach((a, i) => { const s = i % 2 ? 1 : -1, x = s * (W - 0.012), z = [-1.5, 1.6, -5.6][Math.floor(i / 2) % 3]; if (a.draw) drawn(rt, a, x, 2.1, z, -s * Math.PI / 2); else B.sign(a.lines, x, 2.1, z, 1.6, 0.34, { bg: a.bg, fg: a.fg, font: 54, ry: -s * Math.PI / 2 }); });
    // the strip map: this line's stops, the next one lit (over the doors, both sides' readers + the end wall)
    const S = strip ? stripMap(rt, strip) : null;
    { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }      // (features/alive hangs a wall clock + a fan in a room without one: not in a train)
    let k0 = 0;
    return {
        /** The platform side's doors: 0 shut … 1 open. */
        doors(k) { if (k === k0) return; k0 = k; slide[0].position.z = -k * (C.doorW / 2 - 0.06); slide[1].position.z = k * (C.doorW / 2 - 0.06); },
        get open() { return k0; },
        stripAt(i, arrived = false) { if (S) S(i, arrived); },
    };
}
/** The cards of this train: the companies who pay for it this week (features/adspend — the same ones for everybody on this departure), with
 *  one of the line's own in between; without them, the line's own. */
export function cards(seed, own) {
    let c = []; try { c = ctx.adspend && ctx.adspend.cards ? ctx.adspend.cards(4, seed) : []; } catch (e) { console.error("[subway] cards", e); }
    if (!c.length) return own;
    const k = Math.floor(h01(seed + "ad") * own.length), mine = i => own[(k + i) % own.length]; return [c[0], c[1] || mine(2), mine(0), c[2] || mine(3), c[3] || mine(4), mine(1)];
}
/** A company's card: its own drawing (4.7 : 1). */
function drawn(rt, a, x, y, z, ry) {
    const c = document.createElement("canvas"); c.width = 752; c.height = 160; const g = c.getContext("2d");
    try { a.draw(g, 752, 160); } catch (e) { g.fillStyle = a.bg; g.fillRect(0, 0, 752, 160); }
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(1.6, 0.34)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }))); m.position.set(x, y, z); m.rotation.y = ry; m.name = "SubwayCard"; rt.add(m);
}
/** One door leaf: a frame round its window. */
function leaf(B, s, z) {
    const x = s * (W + 0.02), w = C.doorW / 2 - 0.01, y0 = 1.02, y1 = 1.78;
    B.box(0.05, y0, w, "#B9BFC4", x, y0 / 2, z); B.box(0.05, C.doorH - y1, w, "#B9BFC4", x, (C.doorH + y1) / 2, z);
    for (const e of [-1, 1]) B.box(0.05, y1 - y0, 0.12, "#B9BFC4", x, (y0 + y1) / 2, z + e * (w / 2 - 0.06));
    B.box(0.06, 0.03, w, "#8E959A", x, y0, z);
}
/** The stops as a drawn line with dots → (index of the next stop, is she there) repaints it. */
function stripMap(rt, stops) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 176;
    const g = c.getContext("2d"), tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), geo = rt.own(new THREE.PlaneGeometry(2.0, 0.34));
    const put = (x, y, z, ry, k = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(k); m.name = "SubwayStrip"; rt.add(m); };
    put(W - 0.014, 2.1, -3.55, -Math.PI / 2, 0.92); put(-W + 0.014, 2.1, -3.55, Math.PI / 2, 0.92); put(0, 2.14, -LEN + 0.07, 0); put(0, 2.14, LEN - 0.07, Math.PI);
    let last = "";
    return (at, arrived) => {
        const key = at + "|" + arrived; if (key === last) return; last = key;
        g.fillStyle = "#101418"; g.fillRect(0, 0, 1024, 176);
        g.fillStyle = "#FCCC0A"; g.beginPath(); g.arc(70, 88, 46, 0, 7); g.fill();
        g.fillStyle = "#111"; g.font = "800 62px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Q", 70, 94);
        const x0 = 210, x1 = 930, n = Math.max(1, stops.length - 1), X = i => x0 + ((x1 - x0) * i) / n;
        g.lineWidth = 12; g.strokeStyle = "#5A6066"; g.beginPath(); g.moveTo(x0, 62); g.lineTo(x1, 62); g.stroke();
        g.strokeStyle = "#FCCC0A"; g.beginPath(); g.moveTo(X(Math.max(0, at - (arrived ? 0 : 0.5))), 62); g.lineTo(x1, 62); g.stroke();
        stops.forEach((s, i) => {
            const on = i === at;
            g.beginPath(); g.arc(X(i), 62, on ? 24 : 16, 0, 7); g.fillStyle = on ? (arrived ? "#69F0AE" : "#FFFFFF") : i < at ? "#5A6066" : "#FCCC0A"; g.fill();
            g.fillStyle = on ? "#FFFFFF" : i < at ? "#7C858C" : "#C9D0D5"; g.font = `800 ${on ? 40 : 34}px Fredoka, Arial, sans-serif`;
            g.fillText(s, Math.max(210, Math.min(880, X(i))), 132, 300);
        });
        tex.needsUpdate = true;
    };
}

// ── the riders ──
const COATS = ["#5D4037", "#3F51B5", "#B71C1C", "#546E7A", "#33691E", "#6A1B9A", "#00695C", "#A1662F"];
// (never on the bench the lens looks over, −x from z 0 to 3.2, nor standing in front of it: a shoulder with no face, or a coat over the whole picture)
const SEATS = [[1, -5.0], [-1, -4.95], [-1, -1.1], [-1, -1.7], [1, 5.1], [-1, 5.6], [-1, -2.45], [1, -6.0], [-1, -6.1], [1, 6.1]];
// (standing: at the straps, looking out over the heads of the ones who sit)
const STANDS = [[0.6, -1.95, 1.45], [-0.6, 5.0, -1.7], [-0.6, -5.6, -1.4], [0.6, 5.5, 1.7]];
const LULUS = [["#8D5A34", "#4FC3F7"], ["#212121", "#F48FB1"], ["#D9A441", "#4FC3F7"], ["#B5482A", "#AED581"], ["#8D5A34", "#FFF176"], ["#5D4037", "#CE93D8"]];
/** A hand up on the strap (a person's `post`, after her pose): k 0 … 1. */
export const hold = (p, k = 1, arm = "Arm_R") => { const l = p.limbs && p.limbs[arm]; if (l && k > 0.01) { l.rotateX(-2.55 * k); l.rotateZ((arm === "Arm_R" ? 0.12 : -0.12) * k); } };
/** Which part of the day it is, for the crowd: "rush" | "night" | "day". */
export function part(hour) {
    const [n0, n1] = CROWD.nightHours;
    return hour >= n0 || hour < n1 ? "night" : CROWD.rushHours.some(([a, b]) => hour >= a && hour < b) ? "rush" : "day";
}
/** clear: [z0, z1] of the aisle kept free (somebody needs the room: acts.js) · fill: "lulu" = everybody is Lulu (the last train). */
export function crowd(rt, { seed, hour = 12, cold = false, scale = 1, clear = null, fill = null }) {
    let [sit, stand] = CROWD[part(hour)];
    sit = Math.max(1, Math.round(sit * scale + (h01(seed + "n") - 0.5) * 2)); stand = Math.round(stand * scale);
    if (ctx.gfx && ctx.gfx.tier === "low") { const over = Math.max(0, sit + stand - CROWD.low), s = Math.min(stand, over); stand -= s; sit -= over - s; }
    if (fill) { sit = 9; stand = 2; if (ctx.gfx && ctx.gfx.tier === "low") { sit = 5; stand = 0; } }
    const room = z => !clear || z < clear[0] || z > clear[1], out = [], cs = cold ? COATS : TOPS, c0 = Math.floor(h01(seed + "c") * cs.length), of = (l, k) => l[Math.floor(h01(seed + k) * l.length)];
    const one = (id, i, s, pose) => {
        if (fill) { out.push(rt.person(id, "luluPerson", s, { pose, faceLulu: false, role: "seat", collide: !pose.sit, post: pose.sit ? null : p => hold(p), colors: { Hair: LULUS[out.length % LULUS.length][0], Top: LULUS[out.length % LULUS.length][1] } })); return; }
        const r = h01(seed + id), key = pose.sit && i > 2 && r > 0.88 ? "npcKid" : r < 0.27 ? "town_bochur" : r < 0.5 ? "npcMan" : "npcWoman";
        // (no two in the same coat: the list from a seeded start, one on for each)
        out.push(rt.person(id, key, s, { pose, faceLulu: false, role: "seat", collide: !pose.sit, post: pose.sit ? null : p => hold(p),
            colors: { Top: key === "town_bochur" ? (r < 0.14 ? "#FFFFFF" : "#1F2328") : cs[(c0 + out.length * 3) % cs.length], Bottom: of(BOTTOMS, id + "b"), Hair: key === "npcWoman" ? of(SHEITELS, id + "h") : of(HAIRS, id + "h") } }));
    };
    // (the first seat is a grown-up's, across from her, in the picture: whoever talks)
    const order = SEATS.filter(q => room(q[1])).map((s, i) => [i === 0 ? -1 : h01(seed + "s" + i), s]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    for (let i = 0; i < Math.min(sit, order.length); i++) { const [s, z] = order[i]; one("rider" + i, i, { x: s * (W - 0.3), z, ry: -s * Math.PI / 2 }, { sit: true }); }
    const st = STANDS.filter(q => room(q[1])); for (let i = 0; i < Math.min(stand, st.length); i++) { const [x, z, ry] = st[i]; one("stander" + i, 0, { x, z, ry }, {}); }
    return out;
}

// ── the lens: sitting, across the aisle on her with the window behind her; standing, down the car behind her. The look stick / a drag turns it ──
const V = new THREE.Vector3(), A = new THREE.Vector3();
/** Somebody stands between the lens (v) and her (p): where the lens stands instead, across the aisle, to see past them. → x  (test `subwaylens`) */
function aside(rt, d, v, p) {
    let worst = SEE, w = null, wt = 0;
    for (const q of rt.people) {
        const o = q.p && q.p.obj; if (!o || !o.visible || (q.pose && q.pose.sit)) continue;
        const t = (v.z - o.position.z) / (v.z - p.z); if (!(t > -0.15 && t < 0.8)) continue;          // (behind the lens, or right beside her)
        const off = Math.abs(v.x + (p.x - v.x) * t - o.position.x); if (off < worst) { worst = off; w = o.position; wt = Math.max(0, t); }
    }
    if (!w) { d.side = 0; return v.x; }
    const past = s => Math.max(-0.84, Math.min(0.84, (w.x + s * SEE - p.x * wt) / (1 - wt))), room = s => (past(s) * (1 - wt) + p.x * wt - w.x) * s;          // (s: which side of them the line of sight goes by)
    if (!d.side || room(d.side) < SEE * 0.7) d.side = Math.abs(room(1) - room(-1)) > 0.05 ? (room(1) > room(-1) ? 1 : -1) : (past(1) + past(-1) > 2 * v.x ? -1 : 1);
    return past(d.side);
}
const SEE = 0.62;          // (half a person + a coat + a little air)
export function lens(rt, d, dt, snap) {
    const cam = rt.set.camera, P = rt.lulu.obj.position, tall = cam.aspect < 1, AT = d.at || (d.at = new THREE.Vector3()), sway = Math.sin(d.t * 2.3) * 0.012 * d.v;
    const L = d.lookAt || (d.lookAt = { x: 0, y: 0, idle: 0 }), lx = input.lookX || 0, ly = input.lookY || 0;
    // (held where it's turned to for a few seconds, then it eases home)
    if (Math.abs(lx) + Math.abs(ly) > 0.05) { L.x = Math.max(-1, Math.min(1, L.x + lx * dt * 1.6)); L.y = Math.max(-1, Math.min(1, L.y + ly * dt * 1.6)); L.idle = 0; }
    else if ((L.idle += dt) > 3) { const k = Math.min(1, dt * 1.5); L.x -= L.x * k; L.y -= L.y * k; }
    if (!d.up) {
        const z = d.seat.z;
        V.set(-W + 0.16, 1.44 + sway, Math.max(-LEN + 0.4, z + (tall ? 0.95 : 1.15)));
        A.set(W - 0.1, (tall ? 1.05 : 1.16) - L.y * 0.5, z - (tall ? 0.18 : 0.5) + L.x * 2.6);
    } else {
        V.set(Math.max(-0.95, Math.min(0.95, P.x * 0.5 - L.x * 0.7)), 1.8 + sway, Math.max(-LEN + 0.35, Math.min(LEN - 0.35, P.z + (tall ? 2.9 : 2.6))));
        A.set(P.x * 0.6 + L.x * 2.6, 1.12 - L.y * 0.6, P.z - 2.0 + Math.abs(L.x) * 1.6);
        V.x = aside(rt, d, V, P);
    }
    // (somebody's talking to her: the lens steps back and takes them both in)
    { const f = d.focus, G = d.foc || (d.foc = { k: 0, x: 0, z: 0 }); if (f) { G.x = f.x; G.z = f.z; } G.k += ((f ? f.k : 0) - G.k) * (1 - Math.exp(-dt * 2.6)); if (snap) G.k = f ? f.k : 0;
      if (G.k > 0.01) { const mx = (P.x + G.x) / 2, mz = (P.z + G.z) / 2, far = Math.max(0, Math.min(1.4, Math.abs(P.z - G.z) - 1.2)); V.x += (-W + 0.2 - V.x) * G.k * (d.up ? 0.75 : 1); V.z += (Math.min(LEN - 0.4, Math.max(P.z, G.z) + (tall ? 2.5 : 1.5) + far * 0.3) - V.z) * G.k; V.y += (1.6 - V.y) * G.k; A.x += (mx - (tall ? 0.05 : 0) - A.x) * G.k; A.y += ((tall ? 1.0 : 1.12) - A.y) * G.k; A.z += (mz - A.z) * G.k; } }
    const fov = tall ? 72 : d.up ? 64 : 58, k = snap ? 1 : 1 - Math.exp(-dt * 5);
    cam.position.lerp(V, k); AT.lerp(A, k); if (snap) { cam.position.copy(V); AT.copy(A); }
    cam.lookAt(AT); cam.rotation.z += sway * 0.4;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
