// features/qtrain/entrance.js — 🚇 A SUBWAY ENTRANCE on Manhattan's sidewalk, one for every stop of the line (data.js › STOPS): stairs down
// between green railings, two globe lamps, the yellow Q, the stop's name. All of them are built into ctx.manhattan.root() on
// `manhattan:built` and gone with the town. entrance(stop) → { group, cols, up(done), down(done), at(), near(P) }. In an entrance's own
// frame the top step is at 0 and +z is the way down.
//   THE HOLE: the town's pavement is one flat sheet, so nothing is cut. The stairwell is drawn first; then an unseen lid at street
//   level writes only its depth, and the pavement that comes after doesn't draw over it. Lulu on the stairs is drawn before the lid too.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { Geo } from "../farm/geo.js";
import { SWITCH, STAIR as S, STOPS } from "./data.js";
import { footF, night } from "./engine.js";

const FLOOR = -S.steps * S.rise, Z1 = S.steps * S.run, Z2 = Z1 + S.landing;     // (the bottom step · the passage's wall)
const FIRST = -30;                    // (drawn before everything: the stairwell, then her, then the lid)
/** Every entrance, by its stop's id. */
export const ENTRANCES = {};
let own = x => x, tick = 0;            // (own: the entrance being built keeps what it must free)

/** Two boards in one picture: the big one over the stairs, the long one on the railings. */
function boards(name) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
    const g = c.getContext("2d");
    const bullet = (x, y, r) => { g.fillStyle = "#FCCC0A"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#111"; g.font = `800 ${r * 1.35}px Arial, sans-serif`; g.textAlign = "center"; g.fillText("Q", x, y + r * 0.08); };
    g.textBaseline = "middle";
    for (const [y, a, b] of [[0, name, "SUBWAY"], [256, "Q  to BROOKLYN", "Avenue J · Avenue M · Kings Hwy"]]) {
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
function build(E) {
    const grp = new THREE.Group(), at = E.stop.stair; grp.name = "QEntrance:" + E.stop.id; grp.position.set(at.x, 0, at.z); grp.rotation.y = at.h || 0;
    own = x => { E.own.push(x); return x; };
    const h = S.half, D = new Geo(84), G = new Geo(85), T = new Geo(86);
    // ── below the street: steps with yellow edges, tiled walls (darker the deeper), the lit passage at the bottom ──
    const shade = y => 1 - 0.5 * Math.min(1, -y / 2.7), tone = (hex, y) => "#" + new THREE.Color(hex).multiplyScalar(shade(y)).getHexString();
    for (let i = 0; i < S.steps; i++) {
        const y = -(i + 1) * S.rise, z = i * S.run;
        D.quad([-h, y, z + S.run], [h, y, z + S.run], [h, y, z], [-h, y, z], tone("#A7A39A", y));                       // the tread
        D.quad([-h, y + 0.004, z + 0.06], [h, y + 0.004, z + 0.06], [h, y + 0.004, z], [-h, y + 0.004, z], tone("#F2C230", y * 0.6));
        const top = y + S.rise + (i ? 0 : 0.08);                       // (the first one closes up to the lid)
        D.quad([h, y, z], [h, top, z], [-h, top, z], [-h, y, z], tone("#7D7A72", y), true);                // the riser
    }
    D.quad([-h, FLOOR, Z2], [h, FLOOR, Z2], [h, FLOOR, Z1], [-h, FLOOR, Z1], tone("#8D8A80", FLOOR));
    const wall = (y0, y1, c) => { const m = (y0 + y1) / 2;
        for (const s of [-1, 1]) D.quad([s * h, y0, 0], [s * h, y0, Z2], [s * h, y1, Z2], [s * h, y1, 0], tone(c, m), true);
        D.quad([-h, y0, Z2], [h, y0, Z2], [h, y1, Z2], [-h, y1, Z2], tone(c, m), true); };
    for (let y = FLOOR; y < 0.05; y += 0.38) wall(y, Math.min(0.14, y + 0.38), "#F1ECDE");
    for (let y = FLOOR + 0.19; y < 0; y += 0.19) for (const s of [-1, 1]) D.quad([s * (h - 0.004), y, 0], [s * (h - 0.004), y, Z2], [s * (h - 0.004), y + 0.012, Z2], [s * (h - 0.004), y + 0.012, 0], tone("#CFC8B6", y), true);
    for (const s of [-1, 1]) D.quad([s * (h - 0.006), -0.62, 0], [s * (h - 0.006), -0.62, Z2], [s * (h - 0.006), -0.46, Z2], [s * (h - 0.006), -0.46, 0], "#1F6B4F", true);
    // the passage: warm light, a green frame
    D.quad([h - 0.12, FLOOR, Z2 - 0.02], [-h + 0.12, FLOOR, Z2 - 0.02], [-h + 0.12, FLOOR + 2.05, Z2 - 0.02], [h - 0.12, FLOOR + 2.05, Z2 - 0.02], "#17513C");
    D.quad([h - 0.2, FLOOR, Z2 - 0.03], [-h + 0.2, FLOOR, Z2 - 0.03], [-h + 0.2, FLOOR + 1.95, Z2 - 0.03], [h - 0.2, FLOOR + 1.95, Z2 - 0.03], "#FFE7B0");
    D.quad([h - 0.2, FLOOR, Z2 - 0.04], [-h + 0.2, FLOOR, Z2 - 0.04], [-h + 0.42, FLOOR + 0.5, Z2 - 0.04], [h - 0.42, FLOOR + 0.5, Z2 - 0.04], "#C7B07A");
    // handrails down the walls
    for (const s of [-1, 1]) D.stick(s * (h - 0.07), 0.85, 0, s * (h - 0.07), FLOOR + 0.9, Z1, 0.045, "#D8B24A");
    const well = new THREE.Mesh(own(D.geometry()), own(new THREE.MeshBasicMaterial({ vertexColors: true }))); well.name = "QWell"; well.renderOrder = FIRST; grp.add(well);
    const lid = new THREE.Mesh(own(new THREE.PlaneGeometry(h * 2, Z2)), own(new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })));
    lid.rotation.x = -Math.PI / 2; lid.position.set(0, 0.052, (Z2) / 2); lid.renderOrder = FIRST + 2; lid.name = "QLid"; grp.add(lid);
    // ── on the street: a stone kerb round three sides, the railings, two posts with their globes, the board across ──
    const st = "#A39D90", iron = "#2C7D5B", dk = "#1F5C43", o = h + 0.22, zb = Z2 + 0.22;
    for (const s of [-1, 1]) { G.box(Math.min(s * h, s * o), Math.max(s * h, s * o), 0, 0.26, 0, zb, st); G.box(Math.min(s * (h - 0.02), s * (o + 0.03)), Math.max(s * (h - 0.02), s * (o + 0.03)), 0.26, 0.32, -0.03, zb + 0.03, "#BDB7A9"); }
    G.box(-o, o, 0, 0.26, Z2, zb, st); G.box(-o - 0.03, o + 0.03, 0.26, 0.32, Z2 - 0.02, zb + 0.03, "#BDB7A9");
    G.box(-h, h, 0, 0.065, -0.24, 0.015, "#BDB7A9");                    // (the sill at the top step)
    const rx = h + 0.11, zr = Z2 + 0.11, bar = (x, z) => G.box(x - 0.013, x + 0.013, 0.32, 1.12, z - 0.013, z + 0.013, iron);
    for (const s of [-1, 1]) {
        for (const y of [0.42, 1.12]) G.box(s * rx - 0.03, s * rx + 0.03, y, y + 0.05, 0, zr, dk);
        for (let z = 0.14; z < zr; z += 0.14) bar(s * rx, z);
        for (const z of [1.75, 3.5, zr]) { G.box(s * rx - 0.05, s * rx + 0.05, 0.3, 1.24, z - 0.05, z + 0.05, dk); G.prim("cone4", s * rx, 1.24, z, Math.PI / 4, 0.07, 0.1, 0.07, dk); }
        // the post at the top of the stairs + its globe's cup
        G.box(s * rx - 0.11, s * rx + 0.11, 0, 0.5, -0.11, 0.11, dk); G.box(s * rx - 0.06, s * rx + 0.06, 0.5, 2.86, -0.06, 0.06, iron);
        G.box(s * rx - 0.09, s * rx + 0.09, 2.1, 2.16, -0.09, 0.09, dk); G.prim("cyl12", s * rx, 2.86, 0, 0, 0.13, 0.1, 0.13, dk);
    }
    for (const y of [0.42, 1.12]) G.box(-rx, rx, y, y + 0.05, zr - 0.03, zr + 0.03, dk);
    for (let x = -rx + 0.14; x < rx; x += 0.14) bar(x, zr);
    G.box(-rx, rx, 2.2, 2.66, -0.045, 0.045, dk); G.box(-rx - 0.04, rx + 0.04, 2.66, 2.71, -0.07, 0.07, iron);
    for (const s of [-1, 1]) G.box(s * (rx + 0.035) - 0.02, s * (rx + 0.035) + 0.02, 0.5, 1.08, 1.6, 3.9, "#121212");
    const frame = new THREE.Mesh(own(G.geometry()), own(ctx.gfx && ctx.gfx.tier === "low" ? new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.7 }))); frame.name = "QFrame"; frame.castShadow = frame.receiveShadow = true; grp.add(frame);
    // the boards' faces (over the stairs: both ways; on the railings: the walk's side and the street's)
    const w = rx - 0.03, z = 0.05, A = [0, 0.5, 1, 1], B = [0, 0, 1, 0.5];
    T.face([w, 2.21, -z], [-w, 2.21, -z], [-w, 2.65, -z], [w, 2.65, -z], A);
    T.face([-w, 2.21, z], [w, 2.21, z], [w, 2.65, z], [-w, 2.65, z], A);
    const X = rx + 0.06, a = 1.62, b = 3.88;
    T.face([X, 0.51, b], [X, 0.51, a], [X, 1.07, a], [X, 1.07, b], B); T.face([-X, 0.51, a], [-X, 0.51, b], [-X, 1.07, b], [-X, 1.07, a], B);
    const tex = boards(E.stop.name), sign = own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.25 }));
    const signs = new THREE.Mesh(own(T.geometry()), sign); signs.name = "QSigns"; grp.add(signs);
    // the globes: green over milk glass
    const ball = own(new THREE.SphereGeometry(0.21, 16, 12)), cols = new Float32Array(ball.attributes.position.count * 3), up = new THREE.Color("#3FAE66"), lo = new THREE.Color("#E9FBEA");
    for (let i = 0; i < ball.attributes.position.count; i++) { const c = ball.attributes.position.getY(i) > 0.01 ? up : lo; cols.set([c.r, c.g, c.b], i * 3); }
    ball.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    const lamp = own(new THREE.MeshBasicMaterial({ vertexColors: true })), globes = new THREE.InstancedMesh(ball, lamp, 2), m4 = new THREE.Matrix4(); globes.name = "QGlobes";
    [-1, 1].forEach((s, i) => globes.setMatrixAt(i, m4.makeTranslation(s * rx, 3.14, 0))); globes.computeBoundingSphere(); grp.add(globes); own({ dispose: () => globes.dispose() });
    const gt = glow(), halo = own(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), hs = [-1, 1].map(s => { const p = new THREE.Sprite(halo); p.scale.set(1.7, 1.7, 1); p.position.set(s * rx, 3.14, 0); grp.add(p); return p; });
    const pm = own(new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })), pool = new THREE.Mesh(own(new THREE.PlaneGeometry(6, 6)), pm); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.075, -1.4); grp.add(pool);
    E.mats = { sign, lamp, hs, pool, dark: null };
    return grp;
}
function light(E, force) {
    if (!E.mats) return;
    const dark = night(); if (!force && dark === E.mats.dark) return;
    E.mats.dark = dark; E.mats.sign.emissiveIntensity = dark ? 0.85 : 0.2; E.mats.lamp.color.set(dark ? "#FFFFFF" : "#D5DDD6");
    for (const p of E.mats.hs) p.visible = dark; E.mats.pool.visible = dark;
}
/** The entrance's own (u across, v down the stairs) → town-local metres. */
const local = (E, u, v) => { const a = E.stop.stair, c = Math.cos(a.h || 0), s = Math.sin(a.h || 0); return { x: a.x + u * c + v * s, z: a.z - u * s + v * c }; };
/** … → world. */
const world = (E, u, v) => { const p = local(E, u, v); return ctx.manhattan.toWorld(p.x, p.z); };
/** The railings are solid, and so is the open side (she goes down by ✋, never by falling in). */
function collide(E) {
    const c = (u, v, r) => { const w = world(E, u, v), p = local(E, u, v); if (ctx.town && ctx.town.addCollider) ctx.town.addCollider({ x: w.x, z: w.z, r, kind: "wall", manhattan: true }); E.cols.push([p.x, p.z, r]); };
    E.cols = [];
    for (let v = 0; v <= Z2 + 0.2; v += 0.5) for (const s of [-1, 1]) c(s * (S.half + 0.1), v, 0.26);
    for (const u of [-0.5, 0, 0.5]) { c(u, Z2 + 0.1, 0.28); c(u, 0.3, 0.3); }
}
function drop(E) {
    if (!E.group) return;
    if (E.group.parent) E.group.parent.remove(E.group);
    for (const x of E.own) { try { x.dispose(); } catch (e) { /* gone already */ } }
    E.own = []; E.group = null; E.mats = null;
}
on("manhattan:built", e => {
    if (!SWITCH.on || !e || !e.root) return;
    for (const stop of STOPS) {
        const E = entrance(stop);
        drop(E);
        try { E.group = build(E); e.root.add(E.group); E.group.updateMatrixWorld(true); collide(E); light(E, true); } catch (err) { console.error("[qtrain] entrance", stop.id, err); }
    }
});
on("manhattan:gone", () => { for (const E of Object.values(ENTRANCES)) drop(E); });
hook("tick", dt => { if ((tick -= dt || 1 / 60) < 0) { tick = 0.5; for (const E of Object.values(ENTRANCES)) light(E); } });

// ── her on the stairs ──
const yAt = v => (v <= 0 ? 0 : Math.max(FLOOR, -Math.ceil(Math.min(v, Z1) / S.run) * S.rise));
/** She walks down the middle of E's stairs from v = a to v = b; `then` once, unless the walk is cut short (then she's at the top). */
function walk(E, a, b, then) {
    const F = footF(), L = F && F.lulu;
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
    const start = world(E, 0, a), dir = Math.sign(b - a), h = E.stop.stair.h || 0;
    let v = a, y = yAt(a), t = 0, near = a > 0;                       // (going down she walks over to the top step first)
    const put = (w, py) => { L.obj.position.set(w.x, py, w.z); F.pos.set(w.x, 0, w.z); };
    if (near) { put(start, y); L.obj.rotation.y = dir > 0 ? h : h + Math.PI; }
    const ok = ctx.foot.script({
        noPickups: true,
        update(dt) {
            t += dt;
            if (t > 14) { put(world(E, 0, b), yAt(b)); fin(); return false; }
            if (!near) {
                const p = L.obj.position, dx = start.x - p.x, dz = start.z - p.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * 1.9);
                if (d < 0.05) near = true; else put({ x: p.x + dx / d * s, z: p.z + dz / d * s }, 0);
                const to = near ? world(E, 0, b) : start; L.face(to.x, to.z, dt, 9); L.update(dt, { walk: 1.6 });
                return true;
            }
            v += dir * dt * (v > -0.1 ? 1.5 : 1.9);
            if ((b - v) * dir <= 0) v = b;
            y += (yAt(v) - y) * Math.min(1, dt * 12);
            const to = world(E, 0, v + dir); put(world(E, 0, v), y); L.face(to.x, to.z, dt, 9); L.update(dt, { walk: 1.5 });
            if (v !== b) return true;
            if (b <= 0) put(world(E, 0, b), 0);
            fin(); return false;
        },
        abort() { put(world(E, 0, -S.land), 0); then = null; fin(); },
    });
    if (!ok) fin();
}
/** The entrance of a stop (made once; its picture comes and goes with Manhattan). */
export function entrance(stop) {
    if (ENTRANCES[stop.id]) return ENTRANCES[stop.id];
    const E = ENTRANCES[stop.id] = {
        stop, group: null, own: [], mats: null, cols: [], yAt,
        /** Off the train: up the stairs, onto the sidewalk. */
        up: done => walk(E, Z1 + 0.5, -S.land, done),
        /** To the top of the stairs and down; then the train. */
        down: done => walk(E, -0.45, Z1 + 0.5, done),
        /** Where she stands by it, looking up the street she came out on (town-local; h = her heading). */
        at: () => Object.assign(local(E, 0, -S.land), { h: (stop.stair.h || 0) + Math.PI }),
        near(P) { const w = world(E, 0, -S.land); return Math.hypot(P.x - w.x, P.z - w.z) < 2.4 ? w : null; },
    };
    return E;
}
