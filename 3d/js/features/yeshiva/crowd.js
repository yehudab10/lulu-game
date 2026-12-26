// features/yeshiva/crowd.js — 👥 THE PACKED HALL (ci/yeshiva2; the owner: "Bmg is too empty… packed with bochrim").
// Hundreds of bochurim as a handful of InstancedMeshes (≈ 8 draw calls for all of them, phones included):
//   sitting  every seat of every table (the day sets how full: a weekday is packed, a Friday thinner, never empty)
//   standing groups in the lobby, in the aisles, at the pillars, a queue in the coffee room — arguing, on the phone
// and they MOVE: a gentle sway over the Gemara, chavrusas leaning in and gesturing mid-argument, thumbs going on a phone,
// a page turning, heads nodding in the shiur.
// THE REACTION TO LULU (the owner's centrepiece) runs on the same members: a hush that spreads OUT FROM HER — every head
// turns to look (st 1), then snaps down into the Gemara (st 2) as the front passes; standing groups turn their backs,
// study their shoes. The mashgiach settling it lets them come back, one by one. Members: V.mem[i] = { x, z, ry, kind:
// "sit" | "stand", act: "learn" | "argue" | "phone" | "sip", st, … }.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const _c = new THREE.Color();
function paint(g, hex) {
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    _c.set(hex);
    for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return g;
}
function pile(parts) {
    const gs = parts.map(([kind, a, hex]) => {
        let g;
        if (kind === "box") { g = new THREE.BoxGeometry(a[0], a[1], a[2]); g.translate(a[3], a[4], a[5]); }
        else if (kind === "cyl") { g = new THREE.CylinderGeometry(a[0], a[1], a[2], a[6] || 8); g.translate(a[3], a[4], a[5]); }
        else if (kind === "cap") { g = new THREE.IcosahedronGeometry(a[0], 0); g.scale(1, 0.55, 1); g.translate(a[1], a[2], a[3]); }
        else { g = new THREE.IcosahedronGeometry(a[0], 0); g.translate(a[1], a[2], a[3]); }
        return paint(g.index ? g.toNonIndexed() : g, hex);
    });
    const m = mergeGeometries(gs, false);
    for (const g of gs) g.dispose();
    return m;
}
const VC = () => new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.85 });

// the pieces (origin: the person's feet, facing +z)
const SIT = () => pile([
    ["box", [0.44, 0.5, 0.28, 0, 0.78, 0], "#F4F4F6"],                 // white shirt
    ["box", [0.48, 0.42, 0.3, 0, 0.73, -0.01], "#1D1D22"],             // the jacket (open at the front)
    ["box", [0.36, 0.14, 0.5, 0, 0.5, 0.2], "#16161A"],                 // thighs on the bench
    ["box", [0.34, 0.46, 0.14, 0, 0.24, 0.42], "#16161A"],              // shins
]);
const STAND = () => pile([
    ["box", [0.44, 0.56, 0.28, 0, 1.18, 0], "#F4F4F6"],
    ["box", [0.48, 0.66, 0.3, 0, 1.08, -0.01], "#1D1D22"],
    ["box", [0.38, 0.78, 0.2, 0, 0.39, 0], "#16161A"],                  // legs (one box: a crowd, not a catwalk)
    ["box", [0.4, 0.08, 0.3, 0, 0.04, 0.05], "#0B0B0D"],
]);
const HEAD = () => pile([["ball", [0.13, 0, 0, 0], "#E9B98F"], ["cap", [0.138, 0, 0.055, -0.015], "#1B1410"]]);      // (+ dark hair: bare heads read as bald rocks)
const HAT = () => pile([["cyl", [0.2, 0.2, 0.03, 0, 0.1, 0, 6], "#0E0E11"], ["box", [0.22, 0.13, 0.22, 0, 0.17, 0], "#0E0E11"]]);
const ARM = () => pile([["box", [0.12, 0.36, 0.12, 0, -0.18, 0], "#1D1D22"], ["ball", [0.06, 0, -0.38, 0], "#E9B98F"]]);   // pivot = the shoulder
const BOOK = () => pile([["box", [0.52, 0.03, 0.34, 0, 0, 0], "#F1E9D6"], ["box", [0.56, 0.02, 0.38, 0, -0.025, 0], "#3B2412"]]);
const PAGE = () => pile([["box", [0.25, 0.012, 0.32, 0.125, 0, 0], "#FFF8E8"]]);           // pivot = the spine
const PHONE = () => pile([["box", [0.08, 0.15, 0.015, 0, 0, 0], "#111318"]]);

const SEATX = [-1.95, -0.65, 0.65, 1.95];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), S0 = new THREE.Vector3(0, 0, 0), UP = new THREE.Vector3(0, 1, 0);

/**
 * Build the crowd: `tables` [[x, z]…] (5 m tables, benches both sides), `fill` (0…1 of the seats), `skip(x, z)` → true
 * for a seat a named rig sits in, `standers` [{ x, z, ry, act }]. → V.mem + the meshes on V.cr.
 */
export function buildCrowd(rt, V, { tables, fill, skip, standers, rnd, bookAt = null }) {
    const own = rt.own.bind(rt);
    const mem = [];
    for (const [x, z] of tables) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
        const sx = x + SEATX[k], sz = z + s * 0.9;
        if (skip && skip(sx, sz)) continue;
        if (rnd() >= fill) continue;
        // chavrusas: the seat across the table is the partner (arguing pairs lean in to each other)
        mem.push({ kind: "sit", x: sx, z: sz, ry: s > 0 ? Math.PI : 0, act: "learn", ph: rnd() * 6.28, hat: rnd() < 0.75, pair: `${x}:${z}:${k}` });
    }
    // pairs: both sides of one seat-column present → maybe they argue
    const byPair = {};
    for (const m of mem) (byPair[m.pair] || (byPair[m.pair] = [])).push(m);
    for (const k in byPair) { const g = byPair[k]; if (g.length === 2 && rnd() < 0.42) { g[0].act = g[1].act = "argue"; g[0].partner = g[1]; g[1].partner = g[0]; } }
    for (const m of mem) if (m.act === "learn") { const r = rnd(); m.act = r < 0.07 ? "phone" : r < 0.12 ? "sip" : r < 0.27 ? "turn" : "learn"; }
    for (const s of standers || []) mem.push({ kind: "stand", x: s.x, z: s.z, ry: s.ry, act: s.act || (rnd() < 0.5 ? "argue" : rnd() < 0.5 ? "phone" : "talk"), ph: rnd() * 6.28, hat: s.id ? true : rnd() < 0.8, group: s.group || null, id: s.id || null, tint: s.tint || null });
    for (const m of mem) Object.assign(m, { st: 0, t: 0, calm: 0, yaw: m.ry, pit: 0, lean: 0, arm: 0, look: 0 });
    V.mem = mem;
    const nSit = mem.filter(m => m.kind === "sit").length, nStand = mem.length - nSit;
    // (a phone's triangles cost the same hidden or not: each extra only exists for the members that use it)
    // (so does a hat shrunk to nothing on a bare head — ci/polish1: a hat only for those who wear one, ~a quarter fewer)
    let nArm = 0, nPh = 0, nPg = 0, nHat = 0;
    for (const m of mem) { m.hi = m.hat ? nHat++ : -1; m.ai = m.kind === "stand" || m.act !== "learn" ? nArm++ : -1; m.pi = m.act === "phone" ? nPh++ : -1; m.gi = m.act === "turn" ? nPg++ : -1; }
    const mk = (geo, n, dyn = true) => { const im = new THREE.InstancedMesh(own(geo), own(VC()), Math.max(1, n)); im.count = n; if (dyn) im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; rt.add(im); return im; };
    const C = {
        sit: mk(SIT(), nSit), stand: mk(STAND(), nStand), head: mk(HEAD(), mem.length), hat: mk(HAT(), nHat),
        arm: mk(ARM(), nArm), book: mk(BOOK(), nSit, false), page: mk(PAGE(), nPg), phone: mk(PHONE(), nPh),
    };
    const tints = ["#ffffff", "#e9eef5", "#f3eee2", "#dfe7f0", "#ffffff"];
    let iS = 0, iT = 0;
    for (const m of mem) {
        if (m.kind === "sit") { m.bi = iS++; C.sit.setColorAt(m.bi, _c.set(tints[m.bi % 5])); }
        else { m.bi = iT++; C.stand.setColorAt(m.bi, _c.set(m.tint || tints[m.bi % 5])); }
    }
    // the books (static): open on the table in front of every seat
    for (const m of mem) if (m.kind === "sit") {
        const fx = Math.sin(m.ry), fz = Math.cos(m.ry);
        E.set(-0.18 * 0, m.ry, 0); Q.setFromEuler(E);
        M.compose(P.set(m.x + fx * 0.42, 0.84, m.z + fz * 0.42), Q, S1); C.book.setMatrixAt(m.bi, M);
    }
    C.book.instanceMatrix.needsUpdate = true;
    // (the camera takes away a whole man: only his body went, and his hat, his head and an arm hung in the air beside her)
    const parts = m => [[m.kind === "sit" ? C.sit : C.stand, m.bi], [C.head, mem.indexOf(m)], [C.hat, m.hi], [C.arm, m.ai], [C.phone, m.pi]].filter(p => p[1] >= 0);
    const whole = (im, own2) => { im.userData.wholeOf = i => { const m = mem.find(q => own2(q) === i); return m ? parts(m) : []; }; };
    whole(C.sit, m => (m.kind === "sit" ? m.bi : -1)); whole(C.stand, m => (m.kind === "sit" ? -1 : m.bi)); whole(C.head, m => mem.indexOf(m)); whole(C.hat, m => m.hi); whole(C.arm, m => m.ai); whole(C.phone, m => m.pi);
    V.cr = C;
    V.crN = { sit: nSit, stand: nStand };
    crowdUpdate(rt, V, 0, true);
    return C;
}

/** The hush + everyone's small movements. `wave` = { on, front, settled, at: {x, z} } from the room. */
export function crowdUpdate(rt, V, dt, force = false) {
    const C = V.cr;
    if (!C) return;
    const L = V.focus || rt.lulu.obj.position, t = V.t, Pl = V.P, cam = rt.set.camera.position;     // (V.focus: someone else walking in — room.js › guestWave)
    let stare = 0, buried = 0;
    V.crFrame = (V.crFrame || 0) + 1;
    for (let i = 0; i < V.mem.length; i++) {
        const m = V.mem[i], d = Math.hypot(L.x - m.x, L.z - m.z);
        // ── the reaction states ──
        if (dt > 0) {
            if (m.st === 0) { if (V.in && d < V.front && !V.settled) { m.st = 1; m.t = 0.45 + Math.random() * 0.9; } else if (V.settled && m.pk) { m.pk -= dt; } }
            else if (m.st === 1) { m.t -= dt; if (m.t <= 0) { m.st = 2; m.calm = 0; } }
            else if (m.st === 2) {
                // (settled: they come back one by one; she walked away from them: they come back too)
                if (V.settled || !V.in) { m.calm += dt * (0.5 + (i % 7) * 0.12); if (m.calm > 3 + (i % 5)) { m.st = 0; m.calm = 0; } }
            }
        }
        if (m.st === 1) stare++; else if (m.st === 2) buried++;
        // (far from the camera + nothing happening: update every 3rd frame)
        const far = Math.hypot(cam.x - m.x, cam.z - m.z) > 22;
        if (!force && far && m.st === 0 && (V.crFrame + i) % 3) continue;
        const k = 1 - Math.exp(-(m.st === 2 ? 12 : m.st === 1 ? 9 : 4) * (dt || 1));
        // ── targets: where the head looks, how the body leans, where the arm is ──
        let ty = m.ry, tp = 0, lean = 0, arm = 0.15, look = 0;
        const sw = Math.sin(t * (1.6 + (m.ph % 0.9)) + m.ph);
        if (m.kind === "sit") {
            if (m.act === "argue" && m.partner) { const a = Math.sin(t * 0.9 + m.ph); lean = 0.12 * Math.max(0, a); arm = a > 0.2 ? 1.5 + 0.5 * Math.sin(t * 5 + m.ph) : 0.3; tp = 0.15; }
            else if (m.act === "phone") { tp = 0.75; arm = 1.1; }
            else if (m.act === "sip") { tp = 0.25; arm = Math.sin(t * 0.5 + m.ph) > 0.6 ? 2.3 : 0.4; }
            else { lean = 0.07 * sw; tp = 0.45 + 0.06 * sw; arm = 0.35; }
            if (Pl.shiur) { ty = Math.atan2(V.plat.x - m.x, V.plat.z - m.z); tp = 0.05 + Math.max(0, Math.sin(t * (0.8 + (m.ph % 1.3)) + m.ph)) * 0.14; lean = 0; arm = 0.35; }
            if (Pl.party) { lean = Math.abs(Math.sin(t * 4 + m.ph)) * 0.12; tp = -0.05; arm = 1.2 + 0.6 * Math.sin(t * 6 + m.ph); }
        } else {
            if (m.act === "argue") { const a = Math.sin(t * 1.1 + m.ph); ty = m.ry + 0.25 * Math.sin(t * 0.7 + m.ph); arm = a > 0 ? 1.4 + 0.6 * Math.sin(t * 4.5 + m.ph) : 0.3; lean = 0.05 * a; tp = 0.05; }
            else if (m.act === "phone") { tp = 0.7; arm = 1.15; }
            else if (m.act === "book") { tp = 0.6; arm = 1.3; lean = 0.05 * sw; }
            else { ty = m.ry + 0.3 * Math.sin(t * 0.4 + m.ph); arm = 0.25; tp = 0.1 * sw; }
        }
        if (m.st === 1) { ty = Math.atan2(L.x - m.x, L.z - m.z); tp = -0.2; lean = -0.04; arm = 0.15; look = 1; }     // heads up, turned to HER
        else if (m.st === 2) {
            if (m.kind === "sit") { ty = m.ry; tp = 1.0 + Math.sin(t * 3 + m.ph) * 0.04; lean = 0.16; arm = 0.6; }      // buried in the Gemara
            else { ty = Math.atan2(m.x - L.x, m.z - L.z) + (i % 2 ? 0.5 : -0.5); tp = 0.75; arm = m.act === "phone" ? 1.15 : 0.15; }   // backs turned, studying their shoes
        }
        let dy = ty - m.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
        m.yaw += dy * k; m.pit += (tp - m.pit) * k; m.lean += (lean - m.lean) * k; m.arm += (arm - m.arm) * Math.min(1, k * 1.5); m.look += (look - m.look) * k;
        const sit = m.kind === "sit", by = sit ? 0 : 0, bodyYaw = sit ? m.ry : m.yaw - (m.yaw - m.ry) * 0.5;
        // body: a lean forward (the sway) about the hips
        E.set(m.lean, bodyYaw, 0, "YXZ"); Q.setFromEuler(E);
        M.compose(P.set(m.x, by, m.z), Q, S1);
        (sit ? C.sit : C.stand).setMatrixAt(m.bi, M);
        // head (+ hat): on the neck, carried by the lean
        const hy = sit ? 1.18 : 1.58, fx = Math.sin(bodyYaw), fz = Math.cos(bodyYaw), lean2 = Math.sin(m.lean) * (hy - 0.5);
        E.set(m.pit, m.yaw, 0, "YXZ"); Q.setFromEuler(E);
        P.set(m.x + fx * lean2, hy + 0.08 * m.look, m.z + fz * lean2);
        M.compose(P, Q, S1); C.head.setMatrixAt(i, M);
        if (m.hi >= 0) C.hat.setMatrixAt(m.hi, M);
        // the right arm: from the shoulder, swung forward by `arm` (0 down … 2.4 up to the mouth / waving)
        const sy = sit ? 0.98 : 1.38, rx = Math.cos(bodyYaw), rz = -Math.sin(bodyYaw);
        E.set(-m.arm, bodyYaw, 0, "YXZ"); Q.setFromEuler(E);
        P.set(m.x - rx * 0.27 + fx * lean2 * 0.8, sy, m.z - rz * 0.27 + fz * lean2 * 0.8);
        if (m.ai >= 0) { M.compose(P, Q, S1); C.arm.setMatrixAt(m.ai, M); }
        // a phone in the hand (thumbs going) — the hand's place at the arm's end
        if (m.act === "phone") {
            const ax = Math.sin(m.arm) * 0.38, ay = -Math.cos(m.arm) * 0.38;
            E.set(-0.5 + Math.sin(t * 9 + m.ph) * 0.05, bodyYaw, 0, "YXZ"); Q.setFromEuler(E);
            M.compose(P.set(P.x + fx * ax, sy + ay + 0.06, P.z + fz * ax), Q, S1); C.phone.setMatrixAt(m.pi, M);
        }
        // a page turning (now and then)
        if (sit && m.gi >= 0) {
            const turn = m.act === "turn" ? ((t * 0.17 + m.ph) % 1) : 1, a = turn < 0.12 ? (turn / 0.12) * Math.PI : turn < 0.2 ? Math.PI : 0;
            Q.setFromAxisAngle(UP, m.ry); Q2.setFromAxisAngle(P.set(0, 0, 1), -a); Q.multiply(Q2);
            M.compose(P.set(m.x + Math.sin(m.ry) * 0.42, 0.865, m.z + Math.cos(m.ry) * 0.42), Q, a > 0 ? S1 : S0); C.page.setMatrixAt(m.gi, M);
        }
    }
    for (const k of ["sit", "stand", "head", "hat", "arm", "page", "phone"]) C[k].instanceMatrix.needsUpdate = true;
    V.stats.staring = stare; V.stats.buried = buried;
}

// ── outside (ci/yeshiva2: "the campus should look alive too"): a few groups on the steps, the dorm lawn, the car park ──
/** A small outdoor crowd as ONE group (5 instanced meshes): pts [{ x, z, ry, sit, y }] in world coords. Heads follow
 *  `look()` (a world point | null) — the town's L.S.D.: they turn to watch her go by. → { group, tick(dt, look) } */
export function outdoorCrowd(pts) {
    const g = new THREE.Group(); g.name = "yeshivaOutside";
    const mk = (geo, n) => { const im = new THREE.InstancedMesh(geo, VC(), Math.max(1, n)); im.count = n; im.frustumCulled = false; g.add(im); return im; };
    const sits = pts.filter(p => p.sit), stands = pts.filter(p => !p.sit);
    const C = { sit: mk(SIT(), sits.length), stand: mk(STAND(), stands.length), head: mk(HEAD(), pts.length), hat: mk(HAT(), pts.length) };
    C.head.instanceMatrix.setUsage(THREE.DynamicDrawUsage); C.hat.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    let a = 0, b = 0;
    for (const p of pts) {
        Q.setFromAxisAngle(UP, p.ry); M.compose(P.set(p.x, p.y || 0, p.z), Q, S1);
        if (p.sit) C.sit.setMatrixAt(a++, M); else C.stand.setMatrixAt(b++, M);
        Object.assign(p, { yaw: p.ry, ph: Math.random() * 6.28 });
    }
    let t = 0;
    const tick = (dt, look) => {
        t += dt;
        pts.forEach((p, i) => {
            let ty = p.ry + 0.25 * Math.sin(t * 0.5 + p.ph);
            if (look) { const d = Math.hypot(look.x - p.x, look.z - p.z); if (d < 16) ty = Math.atan2(look.x - p.x, look.z - p.z); }
            let dy = ty - p.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
            p.yaw += dy * Math.min(1, dt * 3);
            E.set(0.05 * Math.sin(t * 1.3 + p.ph), p.yaw, 0, "YXZ"); Q.setFromEuler(E);
            M.compose(P.set(p.x, (p.y || 0) + (p.sit ? 1.18 : 1.58), p.z), Q, S1);
            C.head.setMatrixAt(i, M); C.hat.setMatrixAt(i, M);
        });
        C.head.instanceMatrix.needsUpdate = true; C.hat.instanceMatrix.needsUpdate = true;
    };
    tick(0, null);
    return { group: g, tick, dispose() { g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); g.removeFromParent(); } };
}

/** Tests: how many of the crowd's heads are on screen from where the camera is now. */
export function inView(rt, V) {
    const cam = rt.set.camera, v = new THREE.Vector3();
    let n = 0;
    for (const m of V.mem) { v.set(m.x, m.kind === "sit" ? 1.2 : 1.6, m.z).project(cam); if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1) n++; }
    return n;
}
