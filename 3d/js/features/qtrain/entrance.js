// features/qtrain/entrance.js — 🚇 THE SUBWAY ENTRANCE on Broadway's sidewalk, by Gelt Street (data.js › STAIR): stairs down between
// green railings, two globe lamps, the yellow Q. Built into ctx.manhattan.root() on `manhattan:built`, gone with the town.
//   THE HOLE: the town's pavement is one flat sheet, so nothing is cut. The stairwell is drawn first; then an unseen lid at street
//   level writes only its depth, and the pavement that comes after doesn't draw over it. Lulu on the stairs is drawn before the lid too.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { Geo } from "../farm/geo.js";
import { SWITCH, STAIR as S, STATION } from "./data.js";
import { footF, night } from "./engine.js";

const FLOOR = -S.steps * S.rise, Z1 = S.z0 + S.steps * S.run, Z2 = Z1 + S.landing;     // (the bottom step · the passage's wall)
const FIRST = -30;                    // (drawn before everything: the stairwell, then her, then the lid)
export const E = { group: null, own: [], mats: null, t: 0, cols: [] };
const own = x => { E.own.push(x); return x; };

/** Two boards in one picture: the big one over the stairs, the long one on the railings. */
function boards() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
    const g = c.getContext("2d");
    const bullet = (x, y, r) => { g.fillStyle = "#FCCC0A"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#111"; g.font = `800 ${r * 1.35}px Arial, sans-serif`; g.textAlign = "center"; g.fillText("Q", x, y + r * 0.08); };
    g.textBaseline = "middle";
    for (const [y, a, b] of [[0, STATION, "SUBWAY"], [256, "Q  to BROOKLYN", "Avenue J · Avenue M · Kings Hwy"]]) {
        g.fillStyle = "#121212"; g.fillRect(0, y, 1024, 256); g.fillStyle = "#FFFFFF"; g.fillRect(0, y + 20, 1024, 7);
        bullet(118, y + 142, 84);
        g.fillStyle = "#FFFFFF"; g.textAlign = "left"; g.font = `700 ${y ? 78 : 74}px Arial, sans-serif`; g.fillText(y ? "to BROOKLYN" : a, 232, y + 116, 730);
        g.fillStyle = y ? "#D7D7D7" : "#8FD6A8"; g.font = "600 46px Arial, sans-serif"; g.fillText(b, 232, y + 190, 730);
    }
    const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
function glow() {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), k = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    k.addColorStop(0, "rgba(190,255,205,.85)"); k.addColorStop(0.35, "rgba(140,240,165,.28)"); k.addColorStop(1, "rgba(120,230,150,0)"); g.fillStyle = k; g.fillRect(0, 0, 64, 64);
    return own(new THREE.CanvasTexture(c));
}
export function build() {
    const grp = new THREE.Group(); grp.name = "QEntrance"; grp.position.set(S.x, 0, 0);
    const h = S.half, D = new Geo(84), G = new Geo(85), T = new Geo(86);
    // ── below the street: steps with yellow edges, tiled walls (darker the deeper), the lit passage at the bottom ──
    const shade = y => 1 - 0.5 * Math.min(1, -y / 2.7), tone = (hex, y) => "#" + new THREE.Color(hex).multiplyScalar(shade(y)).getHexString();
    for (let i = 0; i < S.steps; i++) {
        const y = -(i + 1) * S.rise, z = S.z0 + i * S.run;
        D.quad([-h, y, z + S.run], [h, y, z + S.run], [h, y, z], [-h, y, z], tone("#A7A39A", y));                       // the tread
        D.quad([-h, y + 0.004, z + 0.06], [h, y + 0.004, z + 0.06], [h, y + 0.004, z], [-h, y + 0.004, z], tone("#F2C230", y * 0.6));
        const top = y + S.rise + (i ? 0 : 0.08);                       // (the first one closes up to the lid)
        D.quad([h, y, z], [h, top, z], [-h, top, z], [-h, y, z], tone("#7D7A72", y), true);                // the riser
    }
    D.quad([-h, FLOOR, Z2], [h, FLOOR, Z2], [h, FLOOR, Z1], [-h, FLOOR, Z1], tone("#8D8A80", FLOOR));
    const wall = (y0, y1, c) => { const m = (y0 + y1) / 2;
        for (const s of [-1, 1]) D.quad([s * h, y0, S.z0], [s * h, y0, Z2], [s * h, y1, Z2], [s * h, y1, S.z0], tone(c, m), true);
        D.quad([-h, y0, Z2], [h, y0, Z2], [h, y1, Z2], [-h, y1, Z2], tone(c, m), true); };
    for (let y = FLOOR; y < 0.05; y += 0.38) wall(y, Math.min(0.14, y + 0.38), "#F1ECDE");
    for (let y = FLOOR + 0.19; y < 0; y += 0.19) for (const s of [-1, 1]) D.quad([s * (h - 0.004), y, S.z0], [s * (h - 0.004), y, Z2], [s * (h - 0.004), y + 0.012, Z2], [s * (h - 0.004), y + 0.012, S.z0], tone("#CFC8B6", y), true);
    for (const s of [-1, 1]) D.quad([s * (h - 0.006), -0.62, S.z0], [s * (h - 0.006), -0.62, Z2], [s * (h - 0.006), -0.46, Z2], [s * (h - 0.006), -0.46, S.z0], "#1F6B4F", true);
    // the passage: warm light, a green frame
    D.quad([h - 0.12, FLOOR, Z2 - 0.02], [-h + 0.12, FLOOR, Z2 - 0.02], [-h + 0.12, FLOOR + 2.05, Z2 - 0.02], [h - 0.12, FLOOR + 2.05, Z2 - 0.02], "#17513C");
    D.quad([h - 0.2, FLOOR, Z2 - 0.03], [-h + 0.2, FLOOR, Z2 - 0.03], [-h + 0.2, FLOOR + 1.95, Z2 - 0.03], [h - 0.2, FLOOR + 1.95, Z2 - 0.03], "#FFE7B0");
    D.quad([h - 0.2, FLOOR, Z2 - 0.04], [-h + 0.2, FLOOR, Z2 - 0.04], [-h + 0.42, FLOOR + 0.5, Z2 - 0.04], [h - 0.42, FLOOR + 0.5, Z2 - 0.04], "#C7B07A");
    // handrails down the walls
    for (const s of [-1, 1]) D.stick(s * (h - 0.07), 0.85, S.z0, s * (h - 0.07), FLOOR + 0.9, Z1, 0.045, "#D8B24A");
    const well = new THREE.Mesh(own(D.geometry()), own(new THREE.MeshBasicMaterial({ vertexColors: true }))); well.name = "QWell"; well.renderOrder = FIRST; grp.add(well);
    const lid = new THREE.Mesh(own(new THREE.PlaneGeometry(h * 2, Z2 - S.z0)), own(new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })));
    lid.rotation.x = -Math.PI / 2; lid.position.set(0, 0.052, (S.z0 + Z2) / 2); lid.renderOrder = FIRST + 2; lid.name = "QLid"; grp.add(lid);
    // ── on the street: a stone kerb round three sides, the railings, two posts with their globes, the board across ──
    const st = "#A39D90", iron = "#2C7D5B", dk = "#1F5C43", o = h + 0.22, zb = Z2 + 0.22;
    for (const s of [-1, 1]) { G.box(Math.min(s * h, s * o), Math.max(s * h, s * o), 0, 0.26, S.z0, zb, st); G.box(Math.min(s * (h - 0.02), s * (o + 0.03)), Math.max(s * (h - 0.02), s * (o + 0.03)), 0.26, 0.32, S.z0 - 0.03, zb + 0.03, "#BDB7A9"); }
    G.box(-o, o, 0, 0.26, Z2, zb, st); G.box(-o - 0.03, o + 0.03, 0.26, 0.32, Z2 - 0.02, zb + 0.03, "#BDB7A9");
    G.box(-h, h, 0, 0.065, S.z0 - 0.24, S.z0 + 0.015, "#BDB7A9");                    // (the sill at the top step)
    const rx = h + 0.11, zr = Z2 + 0.11, bar = (x, z) => G.box(x - 0.013, x + 0.013, 0.32, 1.12, z - 0.013, z + 0.013, iron);
    for (const s of [-1, 1]) {
        for (const y of [0.42, 1.12]) G.box(s * rx - 0.03, s * rx + 0.03, y, y + 0.05, S.z0, zr, dk);
        for (let z = S.z0 + 0.14; z < zr; z += 0.14) bar(s * rx, z);
        for (const z of [S.z0 + 1.75, S.z0 + 3.5, zr]) { G.box(s * rx - 0.05, s * rx + 0.05, 0.3, 1.24, z - 0.05, z + 0.05, dk); G.prim("cone4", s * rx, 1.24, z, Math.PI / 4, 0.07, 0.1, 0.07, dk); }
        // the post at the top of the stairs + its globe's cup
        G.box(s * rx - 0.11, s * rx + 0.11, 0, 0.5, S.z0 - 0.11, S.z0 + 0.11, dk); G.box(s * rx - 0.06, s * rx + 0.06, 0.5, 2.86, S.z0 - 0.06, S.z0 + 0.06, iron);
        G.box(s * rx - 0.09, s * rx + 0.09, 2.1, 2.16, S.z0 - 0.09, S.z0 + 0.09, dk); G.prim("cyl12", s * rx, 2.86, S.z0, 0, 0.13, 0.1, 0.13, dk);
    }
    for (const y of [0.42, 1.12]) G.box(-rx, rx, y, y + 0.05, zr - 0.03, zr + 0.03, dk);
    for (let x = -rx + 0.14; x < rx; x += 0.14) bar(x, zr);
    G.box(-rx, rx, 2.2, 2.66, S.z0 - 0.045, S.z0 + 0.045, dk); G.box(-rx - 0.04, rx + 0.04, 2.66, 2.71, S.z0 - 0.07, S.z0 + 0.07, iron);
    for (const s of [-1, 1]) G.box(s * (rx + 0.035) - 0.02, s * (rx + 0.035) + 0.02, 0.5, 1.08, S.z0 + 1.6, S.z0 + 3.9, "#121212");
    const frame = new THREE.Mesh(own(G.geometry()), own(ctx.gfx && ctx.gfx.tier === "low" ? new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.7 }))); frame.name = "QFrame"; frame.castShadow = frame.receiveShadow = true; grp.add(frame);
    // the boards' faces (over the stairs: both ways; on the railings: the walk's side and the street's)
    const w = rx - 0.03, z = 0.05, A = [0, 0.5, 1, 1], B = [0, 0, 1, 0.5];
    T.face([w, 2.21, S.z0 - z], [-w, 2.21, S.z0 - z], [-w, 2.65, S.z0 - z], [w, 2.65, S.z0 - z], A);
    T.face([-w, 2.21, S.z0 + z], [w, 2.21, S.z0 + z], [w, 2.65, S.z0 + z], [-w, 2.65, S.z0 + z], A);
    const X = rx + 0.06, a = S.z0 + 1.62, b = S.z0 + 3.88;
    T.face([X, 0.51, b], [X, 0.51, a], [X, 1.07, a], [X, 1.07, b], B); T.face([-X, 0.51, a], [-X, 0.51, b], [-X, 1.07, b], [-X, 1.07, a], B);
    const tex = boards(), sign = own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.25 }));
    const signs = new THREE.Mesh(own(T.geometry()), sign); signs.name = "QSigns"; grp.add(signs);
    // the globes: green over milk glass
    const ball = own(new THREE.SphereGeometry(0.21, 16, 12)), cols = new Float32Array(ball.attributes.position.count * 3), up = new THREE.Color("#3FAE66"), lo = new THREE.Color("#E9FBEA");
    for (let i = 0; i < ball.attributes.position.count; i++) { const c = ball.attributes.position.getY(i) > 0.01 ? up : lo; cols.set([c.r, c.g, c.b], i * 3); }
    ball.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    const lamp = own(new THREE.MeshBasicMaterial({ vertexColors: true })), globes = new THREE.InstancedMesh(ball, lamp, 2), m4 = new THREE.Matrix4(); globes.name = "QGlobes";
    [-1, 1].forEach((s, i) => globes.setMatrixAt(i, m4.makeTranslation(s * rx, 3.14, S.z0))); globes.computeBoundingSphere(); grp.add(globes); own({ dispose: () => globes.dispose() });
    const gt = glow(), halo = own(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), hs = [-1, 1].map(s => { const p = new THREE.Sprite(halo); p.scale.set(1.7, 1.7, 1); p.position.set(s * rx, 3.14, S.z0); grp.add(p); return p; });
    const pm = own(new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })), pool = new THREE.Mesh(own(new THREE.PlaneGeometry(6, 6)), pm); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.075, S.z0 - 1.4); grp.add(pool);
    E.mats = { sign, lamp, hs, pool, dark: null };
    return grp;
}
function light(force) {
    if (!E.mats) return;
    const dark = night(); if (!force && dark === E.mats.dark) return;
    E.mats.dark = dark; E.mats.sign.emissiveIntensity = dark ? 0.85 : 0.2; E.mats.lamp.color.set(dark ? "#FFFFFF" : "#D5DDD6");
    for (const p of E.mats.hs) p.visible = dark; E.mats.pool.visible = dark;
}
/** The railings are solid, and so is the open side (she goes down by ✋, never by falling in). */
function collide() {
    const M = ctx.manhattan, c = (x, z, r) => { const w = M.toWorld(S.x + x, z); if (ctx.town && ctx.town.addCollider) ctx.town.addCollider({ x: w.x, z: w.z, r, kind: "wall", manhattan: true }); E.cols.push([S.x + x, z, r]); };
    E.cols = [];
    for (let z = S.z0; z <= Z2 + 0.2; z += 0.5) for (const s of [-1, 1]) c(s * (S.half + 0.1), z, 0.26);
    for (const x of [-0.5, 0, 0.5]) { c(x, Z2 + 0.1, 0.28); c(x, S.z0 + 0.3, 0.3); }
}
function drop() {
    if (!E.group) return;
    if (E.group.parent) E.group.parent.remove(E.group);
    for (const x of E.own) { try { x.dispose(); } catch (e) { /* gone already */ } }
    E.own = []; E.group = null; E.mats = null;
}
on("manhattan:built", e => {
    if (!SWITCH.on || !e || !e.root) return;
    drop();
    try { E.group = build(); e.root.add(E.group); E.group.updateMatrixWorld(true); collide(); light(true); } catch (err) { console.error("[qtrain] entrance", err); }
});
on("manhattan:gone", drop);
hook("tick", dt => { if (E.group && (E.t -= dt || 1 / 60) < 0) { E.t = 0.5; light(); } });

// ── her on the stairs ──
const yAt = z => (z <= S.z0 ? 0 : Math.max(FLOOR, -Math.ceil((Math.min(z, Z1) - S.z0) / S.run) * S.rise));
/** She walks from z a to z b on the stairs' line; `then` once, whatever happens. */
function walk(a, b, then) {
    const F = footF(), L = F && F.lulu, M = ctx.manhattan;
    let over = false;
    const kept = [], fin = () => {
        if (over) return; over = true;
        for (const [o, r] of kept) o.renderOrder = r;
        if (L) L.obj.position.y = 0;
        if (then) then();
    };
    if (!L || !E.group) return fin();
    // (on the stairs she's below the street: drawn after the stairwell, before the lid)
    L.obj.traverse(o => { if (o.isMesh || o.isSprite) { kept.push([o, o.renderOrder]); o.renderOrder = FIRST + 1; } });
    const x = M.toWorld(S.x, 0).x, w0 = M.toWorld(0, 0).z, face = b > a ? 0 : Math.PI, from = { x: L.obj.position.x, z: L.obj.position.z - w0 };
    let z = a, y = yAt(a), t = 0, near = Math.abs(from.z - a) < 0.5 && Math.abs(from.x - x) < 0.3 || a > S.z0;      // (a: the bottom, or she walks over to the top first)
    const put = (px, pz, py) => { L.obj.position.set(px, py, w0 + pz); F.pos.set(px, 0, w0 + pz); };
    if (near) { put(x, a, y); L.obj.rotation.y = face; }
    const ok = ctx.foot.script({
        noPickups: true,
        update(dt) {
            t += dt;
            if (t > 14) { put(x, b, yAt(b)); fin(); return false; }
            if (!near) {
                const dx = x - from.x, dz = a - from.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * 1.9);
                if (d < 0.05) near = true; else { from.x += dx / d * s; from.z += dz / d * s; }
                put(from.x, from.z, 0); L.face(x, w0 + (near ? b : a), dt, 9); L.update(dt, { walk: 1.6 });
                return true;
            }
            const v = z > S.z0 - 0.1 ? 1.5 : 1.9, s = Math.sign(b - a); z += s * dt * v;
            if ((b - z) * s <= 0) z = b;
            const want = yAt(z); y += (want - y) * Math.min(1, dt * 12);
            put(x, z, y); L.face(x, w0 + z + s, dt, 9); L.update(dt, { walk: 1.5 });
            if (z !== b) return true;
            if (b <= S.z0) put(x, b, 0);
            fin(); return false;
        },
        abort() { put(x, S.land, 0); if (then) then = null; fin(); },
    });
    if (!ok) fin();
}
/** Off the train: up the stairs, onto Broadway. */
export function up(done) { walk(Z1 + 0.5, S.land, done); }
/** Home: to the top of the stairs and down; then the train. */
export function down(done) { walk(S.z0 - 0.45, Z1 + 0.5, done); }
E.up = up; E.down = down; E.yAt = yAt;
