// features/space/ways/yard.js: 🎪 Coach Springer's yard on the lawn by mission control, and every thing the work is done with, standing where it is used before and after she uses it (yard: one mesh and its sign; each thing: one mesh, made from the very lines the scene is made from, so it can't look different).
// Made one a step while she is on the site, shown from near, gone with the site.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, hook } from "../../../core/ctx.js";
import { Kit, mats, disposeObj } from "../../decor/props.js";
import { PAINT } from "../data.js";
import { siteDebug } from "../site/index.js";
import { X, Stage, strip, board, font } from "./stage.js";
import { PLACES, YARD } from "./ways-data.js";

/** Only a scene needs these (in her hand, on the wind, or where nobody has put them yet). */
const SKIP = /^(SweepBroom|SweepScrew|PaneRag|CowCarrot|HoseHead|CheckClip|SpinNeedle|SoupSpoon|WallPointer|WallRing|WallHat|WallBrolly|SuitElbow|SpaceHeld|RibbonPosts|TapeBag|x)$/, SEE = { low: 46, medium: 70, high: 95 };
export const Y = { list: [], yard: null, q: null, things: {}, hide: null };
const nobody = () => { const q = { obj: new THREE.Object3D(), act() {}, idleRole: null }; return { p: q, at: { x: 0, z: 0, h: 0 }, opts: {}, hold() { return this; }, busy() { return this; }, act() {}, say() {}, off() {}, go() {}, sayY: 0 }; };

/** What a scene looks like with nobody in it: one mesh. run: the scene's own function. */
export function sketch(run, name) {
    let o = null; X.sketch = q => { o = q; }; try { run(); } finally { X.sketch = null; } if (!o) return null;
    const S = new Stage(o, ctx.foot.debug.F), out = []; S.person = nobody; let m = null; try { o.build(S); } catch (e) { console.error("[space] sketch", name, e); }
    S.G.updateMatrixWorld(true); const inv = S.G.matrixWorld.clone().invert(), M = new THREE.Matrix4(), c = new THREE.Color(), one = new THREE.Matrix4();
    const put = (geo, mat, col) => { let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(mat); const n = g.attributes.position.count; if (col || !g.attributes.color) { c.set(col || "#F1E8D4"); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); } for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(k)) g.deleteAttribute(k); out.push(g); };
    S.G.traverse(q => {
        if (!q.isMesh) return; for (let p = q; p && p !== S.G; p = p.parent) if (!p.visible || SKIP.test(p.name)) return; const mt = [].concat(q.material)[0]; M.multiplyMatrices(inv, q.matrixWorld);
        if (q.isInstancedMesh) { if (!q.userData.still) return; for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, one); q.getColorAt(i, c); put(q.geometry, one.premultiply(M), "#" + c.getHexString()); } return; }
        if (mt.map && mt.transparent) { if (!q.userData.round) return; const g = new THREE.CircleGeometry(q.userData.round, 26); put(g, M, "#E9E2CF"); g.dispose(); return; } if (mt.transparent && mt.opacity < 0.9) return; put(q.geometry, M, q.geometry.attributes.color ? null : mt.map ? q.userData.flat || "#F1E8D4" : "#" + mt.color.getHexString());
    });
    if (out.length) { const g = mergeGeometries(out); g.computeBoundingSphere(); m = new THREE.Mesh(g, mats().solid); m.name = "SpaceStands_" + name; m.userData.ownGeometry = true; m.castShadow = m.receiveShadow = true; m.position.copy(S.G.position); m.quaternion.copy(S.G.quaternion); }
    for (const g of out) g.dispose(); strip(S); return m;
}

/** The yard: a court to stand on, a rope with flags round it, her ladder, the washing, a sign. */
function court() {
    const k = new Kit(), { x0, x1, z0, z1 } = YARD, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, T = PAINT.teal, R = PAINT.tomato, H = "#F2B93B", W = "#A9743F", C = PAINT.cream;
    k.box(w + 0.5, 0.05, d + 0.5, T, cx, 0.012, cz); k.box(w, 0.05, d, "#E8D9B8", cx, 0.02, cz); for (let i = 1; i < 4; i++) k.box(0.09, 0.05, d - 0.7, "#F8F0DC", x0 + w * i / 4, 0.024, cz); k.box(w - 0.7, 0.05, 0.09, "#F8F0DC", cx, 0.024, z1 - 0.35); k.box(w - 0.7, 0.05, 0.09, "#F8F0DC", cx, 0.024, z0 + 0.35);
    // posts like brooms standing on their sticks, two ropes, flags between
    const P = []; for (let i = 0; i <= 6; i++) P.push([x0 + w * i / 6, z0]); P.push([x1, cz]); const L = [[x0, cz], ...P]; for (const [x, z] of L) { k.cyl(0.05, 0.05, 1.5, W, x, 0.75, z, {}, 8); k.cyl(0.075, 0.075, 0.07, R, x, 1.5, z, {}, 10); k.cone(0.13, 0.34, "#EBC46B", x, 1.7, z, { rx: Math.PI }, 9); }
    const TOPS = [R, H, T, "#F28CA8", C]; let n = 0; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], l = Math.hypot(bx - ax, bz - az), h = Math.atan2(bx - ax, bz - az), m = Math.max(4, Math.round(l / 0.62)); for (let j = 0; j < m; j++) { const u = (j + 0.5) / m, y = 1.42 - Math.sin(u * Math.PI) * 0.24, x = ax + (bx - ax) * u, z = az + (bz - az) * u, sl = -Math.cos(u * Math.PI) * 0.24 * Math.PI / l; k.box(0.022, 0.022, l / m + 0.02, "#F6EEDC", x, y, z, { ry: h, rx: -sl }); k.cone(0.13, 0.26, TOPS[n++ % 5], x, y - 0.15, z, { rx: Math.PI, ry: h, sz: 0.16 }, 4); } }
    // the ladder that is as high as she has been, with a mark at the top
    const lx = 10.7, lz = z0 + 0.75; for (const s of [-1, 1]) { k.box(0.08, 3.5, 0.08, H, lx + s * 0.3, 1.74, lz, { rx: -0.13 }); k.box(0.07, 3.4, 0.07, "#D9A02E", lx + s * 0.3, 1.7, lz - 0.85, { rx: 0.13 }); } for (let i = 0; i < 8; i++) k.box(0.62, 0.05, 0.1, W, lx, 0.4 + i * 0.4, lz + 0.2 - i * 0.053); k.box(0.7, 0.07, 0.34, R, lx, 3.46, lz - 0.38); k.cyl(0.02, 0.02, 0.8, "#8D969D", lx, 3.88, lz - 0.38, {}, 6); k.box(0.42, 0.26, 0.02, T, lx + 0.22, 4.14, lz - 0.38);
    // the washing: three suits, every one longer than the one before
    const a = YARD.wash; for (const s of [-1, 1]) { k.cyl(0.05, 0.06, 2.3, W, a.x + s * 1.75, 1.15, a.z, {}, 8); k.box(0.5, 0.06, 0.06, W, a.x + s * 1.75, 2.2, a.z); } k.box(3.5, 0.015, 0.015, C, a.x, 2.16, a.z); [[-1.1, 0.8, T], [0, 1.05, H], [1.1, 1.35, "#F28CA8"]].forEach(([x, l, c], i) => { const q = a.x + x, y = 2.12; k.box(0.4, 0.5, 0.1, c, q, y - 0.27, a.z); for (const s of [-1, 1]) { k.box(0.13, 0.52, 0.1, c, q + s * 0.27, y - 0.27, a.z, { rz: s * 0.16 }); k.box(0.17, l * 0.72, 0.1, c, q + s * 0.105, y - 0.5 - l * 0.36, a.z, { rz: s * 0.03 }); k.box(0.05, 0.1, 0.06, W, q + s * 0.15, y + 0.02, a.z); } k.box(0.42, 0.05, 0.12, i === 1 ? T : H, q, y - 0.5, a.z); });
    // a barrel of balls, two pots with a handle between them (kettle weights, she says)
    const b = YARD.balls; k.cyl(0.36, 0.3, 0.62, W, b.x, 0.33, b.z, {}, 16); for (const y of [0.16, 0.5]) k.torus(0.35, 0.02, "#8D969D", b.x, y, b.z, { rx: Math.PI / 2 }, 6.283, 18); [[-0.12, 0.7, 0.05, R], [0.14, 0.72, 0.08, T], [0.02, 0.74, -0.14, H], [0.03, 0.88, 0.02, "#F28CA8"]].forEach(([x, y, z, c]) => k.ball(0.145, c, b.x + x, y, b.z + z, {}, 12)); k.ball(0.145, H, b.x + 0.7, 0.18, b.z + 0.4, {}, 12); for (const s of [-1, 1]) { k.cyl(0.2, 0.18, 0.26, R, b.x + 1.5 + s * 0.42, 0.24, b.z, { rz: Math.PI / 2 }, 14); k.cyl(0.205, 0.205, 0.03, "#23303A", b.x + 1.5 + s * 0.57, 0.24, b.z, { rz: Math.PI / 2 }, 14); } k.cyl(0.03, 0.03, 0.7, "#8D969D", b.x + 1.5, 0.24, b.z, { rz: Math.PI / 2 }, 8);
    for (const id of ["check", "count"]) { const p = PLACES[id]; k.cyl(2.35, 2.35, 0.05, T, p.x, 0.012, p.z, {}, 40); k.cyl(2.22, 2.22, 0.05, "#E8D9B8", p.x, 0.02, p.z, {}, 40); }
    // the sign's frame
    const s = YARD.sign; for (const q of [-1, 1]) k.cyl(0.05, 0.05, 2.1, W, s.x + q * 1.35, 1.05, s.z, {}, 8); k.box(2.9, 0.92, 0.07, R, s.x, 1.72, s.z - 0.02);
    const g = k.build("SpaceYard", { shadow: true }), t = board(2.74, 0.78, 512, (c, Wd, Hh) => { c.fillStyle = PAINT.cream; c.fillRect(0, 0, Wd, Hh); c.fillStyle = PAINT.teal; c.textAlign = "center"; c.font = font(Hh * 0.3, 800); c.fillText("COACH SPRINGER'S YARD", Wd / 2, Hh * 0.44, Wd * 0.94); c.fillStyle = PAINT.ink; c.font = font(Hh * 0.2, 600); c.fillText("if you can read this, you're not dizzy", Wd / 2, Hh * 0.78, Wd * 0.9); }); t.position.set(s.x, 1.72, s.z + 0.022); g.add(t); g.userData.sign = t; return g;
}

/** Hard things: where she can't walk through (a chair, a wall, a table). */
const HARD = { spin: 0.55, wall: 0.7, soup: 0.6, suit: 0.7, sweep: 1.6, pane: 0.9, hoses: 0.8, check: 1.2, count: 0.7, ribbon: 0.9, tape: 0.6 };
function hard() {
    const w = ctx.world, f = siteDebug.R.f; if (!w || w.district || !f) return; for (const ch of w.activeChunks()) { if (f.s < ch.s0 || f.s >= ch.s1 || ch.ways === Y.yard) continue; ch.ways = Y.yard; ch.colliders = ch.colliders.filter(c => !c.ways); const add = (x, z, r) => { const p = f.w(x, 0, z); ch.addCollider({ x: p.x, z: p.z, r, kind: "rail", ways: true }); };
        for (const id in HARD) { const P = PLACES[id], z = id === "sweep" ? P.z - 5.2 : id === "pane" || id === "hoses" || id === "wall" || id === "count" || id === "tape" ? P.z - 0.5 : id === "ribbon" ? P.z - 1.3 : P.z; add(P.x, z, HARD[id]); if (id === "wall") for (const s of [-1, 1]) add(P.x + s * 0.9, z, 0.4); } for (let i = 0; i <= 16; i++) add(YARD.x0 + (YARD.x1 - YARD.x0) * i / 16, YARD.z0, 0.5); }
}
let RUN = null; export const things = o => { RUN = o; };
const all = () => { for (const k in Y.things) disposeObj(Y.things[k]); Y.things = {}; if (Y.yard) { const t = Y.yard.userData.sign; t.geometry.dispose(); t.material.map.dispose(); t.material.dispose(); disposeObj(Y.yard); Y.yard = null; } Y.f = null; };
let T = 0;
hook("prerender", dt => {
    const R = siteDebug.R; if (!R.S || !RUN || !ctx.foot || !ctx.space.live()) { if (Y.yard) all(); return; } if (Y.f && Y.f !== R.f.s) all(); const L = ctx.gfx && ctx.gfx.tier || "medium", see = SEE[L] || 70, cam = ctx.camera.position;
    if ((T -= dt) < 0) { T = 0.12; const q = R.f.to(cam.x, cam.z), D = (x, z) => Math.hypot(q.x - x, q.z - z); Y.at = q;
        if (!Y.yard) { if (R.D < 240) { const g = Y.yard = court(); Y.f = R.f.s; g.position.set(R.f.o.x, 0, R.f.o.z); g.rotation.y = R.f.h; ctx.scene.add(g); } return; } hard(); Y.yard.visible = R.S.group.visible && D(13, 84) < see + 40;
        const F = ctx.foot.debug.F, up = ctx.state === "footRun" && F && F.lulu && !X.on; let made = false; for (const id in RUN) { const P = PLACES[id], near = D(P.x, P.z) < see; let m = Y.things[id]; if (!m && near && up && !made) { made = true; m = sketch(RUN[id], id); if (m) { Y.things[id] = m; ctx.scene.add(m); } else Y.things[id] = m = new THREE.Object3D(); } if (m) m.userData.near = near && R.S.group.visible; }
    }
    const on = X.on && X.on.o.id; for (const id in Y.things) Y.things[id].visible = !!Y.things[id].userData.near && id !== on && !(on === "screw" && id === "sweep");
});
