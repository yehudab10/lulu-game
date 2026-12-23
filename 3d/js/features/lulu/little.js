// features/lulu/little.js — THE NEW LULU IN EVERY OTHER CAR (?newlulu=1): friends' cars, the garage's show car, the party's cars and podium, the jail's kerb. Those are plain copies of the car's
// model, some of them baked into one mesh (multiplayer/ghosts.js), so nobody skinned can sit in them. Instead: ONCE, the real one (newlulu.js) is sat at the wheel, both hands on it, and what she
// looks like then is written down as plain meshes in the car's own metres, named as the old ones are (Skin, Shirt, Hair…): hair colors, paints, hairdos and the baking all work on them unchanged.
// The car she drives herself keeps its own model: driver.js seats the real one there.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models, modelClips } from "../../models.js";
import { newLulu, ready, pictureNow } from "./newlulu.js";
import { loadShapes, has } from "./doll.js";
import { lookOf, HAIRS } from "./wardrobe.js";
import { freeSkeleton } from "./person.js";
const NECK = new THREE.Vector3(0.38, 1.375, -0.36), HANDS = [{ x: 0.51, y: 1.05, z: 0.18, w: 1, lean: 0, left: true }, { x: 0.25, y: 1.05, z: 0.18, w: 1, lean: 0, left: false }], SEAT = 0.72;
const NAMES = ["Own", "Skin", "Hair", "Shirt", "Bottom", "Tights", "Shoes", "Coat", "Extra"], EYES = [0, 640, 200, 112], MOUTH = [0, 752, 96, 80];
const TEMPLATES = new Map(), PIECES = new Map(), MATS = new Map(); let pic = null, asked = false;
const S = 512;
/** her picture, small, as numbers (it may be packed on the card: drawn once and read back) → (u, v) → [r, g, b, a], linear */
function sampler() {
    if (pic) return pic; const map = pictureNow(), gl = ctx.renderer, rt = new THREE.WebGLRenderTarget(S, S, { depthBuffer: false }), sc = new THREE.Scene(), buf = new Uint8Array(S * S * 4);
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: map } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: "uniform sampler2D t; varying vec2 v; void main(){ vec4 c = texture2D(t, v); gl_FragColor = vec4(sqrt(c.rgb), c.a); }", blending: THREE.NoBlending, depthTest: false, depthWrite: false });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); const was = gl.getRenderTarget(), auto = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.setRenderTarget(rt); gl.render(sc, new THREE.Camera()); gl.readRenderTargetPixels(rt, 0, 0, S, S, buf); gl.setRenderTarget(was); gl.shadowMap.autoUpdate = auto; rt.dispose(); m.dispose(); q.geometry.dispose();
    const out = [0, 0, 0, 0], at = v => Math.min(S - 1, Math.max(0, Math.floor(v * S)));
    return (pic = (u, v) => { const i = (at(v) * S + at(u)) * 4; for (let e = 0; e < 3; e++) out[e] = (buf[i + e] / 255) ** 2; out[3] = buf[i + 3] / 255; return out; });
}
const mat = (name, hex) => { const k = name + hex; let m = MATS.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, vertexColors: true, roughness: name === "Hair" ? 0.62 : 0.88, metalness: 0 }); m.name = name; m.userData.little = true; MATS.set(k, m); } return m; };
/** What the doll wears now, sat where p is, as { color slot: { p, n, c, i } } (only what shows above the seat) */
function writeDown(p, look, face) {
    const mesh = p.doll.mesh, A = mesh.geometry.attributes, I = mesh.geometry.index.array, n = A.position.count, tex = sampler(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), slot = new Uint8Array(n), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
        a.fromBufferAttribute(A.position, i); b.fromBufferAttribute(A.normal, i).multiplyScalar(0.01).add(a); mesh.applyBoneTransform(i, a); mesh.applyBoneTransform(i, b); a.applyMatrix4(mesh.matrixWorld); b.applyMatrix4(mesh.matrixWorld).sub(a).normalize(); a.toArray(P, i * 3); b.toArray(N, i * 3);
        const s = A.luKind.getX(i), k = A.luKind.getY(i), patch = k === 1 || k === 2, t = tex(A.uv.getX(i), A.uv.getY(i)), ao = A.luTint.getW(i), own = s === 0 || t[3] < 0.5; slot[i] = own ? 0 : s;
        for (let e = 0; e < 3; e++) { const q = patch ? 1 : A.luTint.getComponent(i, e) ** 2, pal = own && s ? c.set(look.pal[s - 1]).toArray()[e] : 1; C[i * 3 + e] = t[e] * (1 + (q * pal - 1) * t[3]) * ([0.46, 0.34, 0.40][e] * (1 - ao) + ao); }
    }
    const out = {}, put = (s, v, key) => { const o = out[s] || (out[s] = { p: [], n: [], c: [], i: [], at: new Map() }); let j = o.at.get(key); if (j == null) { j = o.p.length / 3; o.at.set(key, j); v(o); } o.i.push(j); };
    for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]]; if (v.every(i => P[i * 3 + 1] < SEAT)) continue; const s = slot[v[0]]; for (const i of v) put(s, o => { for (let e = 0; e < 3; e++) { o.p.push(P[i * 3 + e]); o.n.push(N[i * 3 + e]); o.c.push(C[i * 3 + e]); } }, i); }
    // her eyes and her mouth: drawn over her skin by the material, so here each is a fine net of its own lying on the same skin, a hair in front of it
    if (face) for (const [kind, [x, y, w, h], nu, nv] of [[1, EYES, 44, 20], [2, MOUTH, 12, 8]]) {
        const T = []; for (let t = 0; t < I.length; t += 3) if (A.luKind.getY(I[t]) === kind) T.push([I[t], I[t + 1], I[t + 2]]); if (!T.length) continue;
        const spot = (u, v) => { for (const [i, j, k] of T) { const ax = A.luTint.getX(i), ay = A.luTint.getY(i), bx = A.luTint.getX(j) - ax, by = A.luTint.getY(j) - ay, cx = A.luTint.getX(k) - ax, cy = A.luTint.getY(k) - ay, d = bx * cy - cx * by; if (Math.abs(d) < 1e-9) continue; const q = ((u - ax) * cy - cx * (v - ay)) / d, r = (bx * (v - ay) - (u - ax) * by) / d; if (q < -0.02 || r < -0.02 || q + r > 1.02) continue; const f = e => [0, 1, 2].map(m => e[i * 3 + m] * (1 - q - r) + e[j * 3 + m] * q + e[k * 3 + m] * r); return { p: f(P), n: f(N) }; } return null; };
        const V = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, g = spot(u, v), t = tex((x + u * w) / 1024, (y + v * h) / 1024); V.push(g && { ...g, a: t[3], c: [t[0], t[1], t[2]] }); }
        const o = out[0] || (out[0] = { p: [], n: [], c: [], i: [] }), num = new Map(), add = q => { if (!num.has(q)) { num.set(q, o.p.length / 3); for (let e = 0; e < 3; e++) { o.p.push(q.p[e] + q.n[e] * 0.0035); o.n.push(q.n[e]); o.c.push(q.c[e]); } } o.i.push(num.get(q)); };
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, q = [V[k], V[k + 1], V[k + nu + 2], V[k + nu + 1]]; for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) if (t.every(z => z && z.a > 0.62)) { const l = Math.sign(new THREE.Vector3().subVectors(a.fromArray(t[1].p), b.fromArray(t[0].p)).cross(new THREE.Vector3().fromArray(t[2].p).sub(b)).dot(a.fromArray(t[0].n))); (l < 0 ? [t[0], t[2], t[1]] : t).forEach(add); } }
    }
    return out;
}
function group(name, parts, look) {
    const g = new THREE.Group(); g.name = name;
    for (const [s, o] of Object.entries(parts)) { const geo = new THREE.BufferGeometry(), f = (k, l) => geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(l), 3)); f("position", o.p); f("normal", o.n); f("color", o.c); geo.setIndex(o.i); geo.computeBoundingSphere(); const m = new THREE.Mesh(geo, mat(NAMES[s], +s ? look.pal[s - 1] : "#ffffff")); m.castShadow = true; m.name = name + "_" + NAMES[s]; g.add(m); }
    return g;
}
/** her at the wheel in the shapes of a level → { body, sheitel, bouncy, avigail } (made once; ~20 ms) */
function piecesAt(level) {
    if (PIECES.has(level)) return PIECES.get(level); const p = newLulu(models.luluBase, modelClips("luluBase"), "luluPerson", { outfit: false }), d = p.doll, hold = new THREE.Group(), out = {}, m = new THREE.Matrix4(), v = new THREE.Vector3(); hold.add(p.obj); p.groundAt = null; d.lod(level);
    for (let i = 0; i < 2; i++) p.update(0, { sit: true }); p.obj.updateMatrixWorld(true); m.copy(p.obj.matrixWorld).invert(); p.obj.position.copy(NECK).sub(v.setFromMatrixPosition((p.bones.Neck || p.bones.Head).matrixWorld).applyMatrix4(m)); p.obj.updateMatrixWorld(true); for (const h of HANDS) p.reachOut(h); p.snap(); p.handOff(); p.obj.updateMatrixWorld(true); p.cloth(0.03); p.obj.updateMatrixWorld(true);
    for (const h of ["body", ...Object.keys(HAIRS)]) { const l = lookOf({}, { hair: h === "body" ? "sheitel" : h }), hair = l.parts[1][0]; d.wear({ ...l, parts: l.parts.filter(([s]) => (h === "body" ? s !== hair && s !== "legs" && s !== "flats" : s === hair)) }); d.mesh.skeleton.update(); out[h] = group(h === "body" ? "Driver" : "Hair_" + h, writeDown(p, l, h === "body"), l); }
    d.free(); freeSkeleton(p.obj); PIECES.set(level, out); return out;
}
/** Is everything here to make her with? (Asked for the first time: the hairdos she doesn't wear are fetched.) */
function can() {
    if (!ready() || !models.luluBase || !ctx.renderer) return false; const l = Object.values(HAIRS); if (l.every(h => has(h))) return true;
    if (!asked) { asked = true; loadShapes(l).catch(() => { asked = false; }); } return false;
}
export const warmLittle = () => { can(); };
const sure = f => { try { return can() ? f() : null; } catch (e) { console.error("[lulu] the little one", e); return null; } };
/** A car build (car.js › models.lulu) with the new one in its seat, for a COPY; null = not yet. `fine`: the middle shapes (HIGH), else the far ones. */
export const carWithHer = (build, fine) => sure(() => {
    let t = TEMPLATES.get(build); if (t) return t; const G = piecesAt(fine ? 1 : 2); t = build.clone(true); t.userData = {}; const old = []; t.traverse(o => { if (/^(Driver|Hair_sheitel)/.test(o.name)) old.push(o); });
    if (old.length < 2) return null; for (const o of old) { const g = G[o.name.startsWith("Driver") ? "body" : "sheitel"].clone(true); g.visible = o.visible; o.parent.add(g); o.removeFromParent(); } TEMPLATES.set(build, t); return t;
});
/** a salon hairdo for a car's head (models.cameos_hairBouncy…), on the new one's; null = not yet */
export const hairForCar = style => sure(() => piecesAt(ctx.gfx && ctx.gfx.tier === "high" ? 1 : 2)[style] || null);
