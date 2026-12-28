// HER OWN HAND, close up, from her own eyes: it opens, closes round what lies in it, lies flat, sweeps. Made by blender/story/closehand.py.
//   const h = await makePalm(look, "shappira", { side: "R" });  scene.add(h.obj);  h.to(at, { fingers: [0, 0, -1], palm: [0, 1, 0] });  h.pose("open");  h.take(stone);  h.update(dt);  h.dispose();
// It is worked out corner by corner here, not on the card: 1,900 points, so a bent finger keeps its flesh, the stones darken the palm they lie in, and one finger throws its shadow on the next.
import * as THREE from "three";
import { need } from "../net.js";
import { U } from "./light.js";
import { personMaterial } from "./person.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), D = Math.PI / 180, FN = ["index", "middle", "ring", "little"], TY = { int16: Int16Array, uint8: Uint8Array, uint16: Uint16Array };
/** degrees: each finger [at the palm, in the middle, at the tip]; out = spread; thumb [across the palm, toward the little finger, middle, tip]; cup = how hollow the palm is */
export const POSES = {
    flat: { index: [2, 4, 2], middle: [2, 5, 3], ring: [3, 6, 4], little: [4, 7, 5], out: .35, thumb: [6, 0, 4, 2], cup: 0 },
    open: { index: [12, 16, 9], middle: [14, 20, 11], ring: [19, 24, 13], little: [22, 26, 15], out: .55, thumb: [18, -6, 10, 8], cup: .55 },
    dish: { index: [30, 28, 16], middle: [32, 32, 18], ring: [36, 34, 18], little: [40, 34, 20], out: .12, thumb: [34, 4, 14, 12], cup: 1 },
    shut: { index: [64, 82, 42], middle: [68, 88, 46], ring: [72, 88, 46], little: [74, 84, 44], out: 0, thumb: [44, 26, 34, 42], cup: .9 },
    sweep: { index: [28, 22, 10], middle: [30, 25, 12], ring: [32, 26, 13], little: [33, 27, 14], out: .1, thumb: [30, 4, 12, 10], cup: .5 },
    rest: { index: [18, 24, 12], middle: [22, 30, 14], ring: [27, 33, 16], little: [30, 33, 18], out: .2, thumb: [20, 0, 14, 12], cup: .4 },
};
const image = async u => { const b = await createImageBitmap(await (await need(u)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }), t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; t.addEventListener("dispose", () => b.close()); return t; };
export async function makePalm(look, who = "shappira", { side = "R", base = look.base, defines, /** where her sleeve begins (a share of the forearm), how long and how wide it is */ cuff: cuff_ = .44, long: long_ = null, wide: wide_ = 1 } = {}) {
    const url = `${base}people/${who}`, [file, c, hgt] = await Promise.all([need(url + ".palm").then(r => r.arrayBuffer()), image(url + "_palm_c.webp"), image(url + "_palm_h.webp")]);
    const n4 = new DataView(file).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 8, n4))), arr = k => { const [o, l, t] = meta.buf[k]; return new TY[t](file, 8 + n4 + o, l); }, mir = side === "R" ? -1 : 1, q = meta.q;
    const p0 = Float32Array.from(arr("p"), x => x / q), N = p0.length / 3, bi = arr("bi"), bw = arr("bw"), vi = arr("v"), C = vi.length, idx = arr("idx").slice(), J = {}; for (const f in meta.J) J[f] = meta.J[f].map(a => V(...a)); if (mir < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    // ---- bones: each joint has a second one that turns half as far, or a bent finger would be pinched like a hose
    const names = [...meta.bones], par = { hand: -1, fore: -1, meta3: "hand", meta4: "hand" }; for (const f of [...FN, "thumb"]) { par[f + 1] = f === "ring" ? "meta3" : f === "little" ? "meta4" : "hand"; par[f + 2] = f + 1; par[f + 3] = f + 2; } const B0 = names.length, half = {}; for (const f of [...FN, "thumb"]) for (const j of [1, 2, 3]) { half[f + j] = names.length; names.push("h_" + f + j); } const id = Object.fromEntries(names.map((n, i) => [n, i])), M = names.map(() => new THREE.Matrix4());
    const W = new Float32Array(N * 6), I = new Uint8Array(N * 6), own = new Int8Array(N).fill(-1), fing = [...FN, "thumb"];
    for (let i = 0; i < N; i++) {
        const w = new Map(); for (let j = 0; j < 4; j++) { const v = bw[i * 4 + j] / 255; if (v > .004) w.set(meta.bones[bi[i * 4 + j]], (w.get(meta.bones[bi[i * 4 + j]]) || 0) + v); }
        for (const [f, g] of fing.entries()) { let s = 0; for (const j of [1, 2, 3]) s += w.get(g + j) || 0; if (s > .5) own[i] = f; }
        for (const f of fing) for (const j of [1, 2, 3]) { const b = f + j, a = par[b], x = w.get(b) || 0, y = w.get(a) || 0; if (!x || !y) continue; const h = Math.min(x, y); w.set(b, x - h); w.set(a, y - h); w.set("h_" + b, (w.get("h_" + b) || 0) + 2 * h); }
        const l = [...w].sort((a, b) => b[1] - a[1]).slice(0, 6), s = l.reduce((a, b) => a + b[1], 0); l.forEach(([b, v], j) => { I[i * 6 + j] = id[b]; W[i * 6 + j] = v / s; });
    }
    const P = V(-1, 0, 0), seg = {}, axis = {}, side_ = {}; for (const f of fing) { const th = f === "thumb", pad = th ? V(-.72, 0, .70 * -1) : V(-1, 0, { index: -.10, middle: 0, ring: .10, little: .22 }[f]); axis[f] = [0, 1, 2].map(j => { const d = J[f][j + 1].clone().sub(J[f][j]).normalize(); return d.cross(pad).normalize(); }); } if (globalThis.PADT) axis.thumb = [0, 1, 2].map(j => J.thumb[j + 1].clone().sub(J.thumb[j]).normalize().cross(V(...globalThis.PADT)).normalize());
    // ---- the shape
    const X = new Float32Array(N * 3), Nn = new Float32Array(N * 3), dark = new Float32Array(N), sun = new Float32Array(N), lmp = new Float32Array(N), g = new THREE.BufferGeometry(), at = (n, s, T = Float32Array, norm = false) => { const a = new THREE.BufferAttribute(new T(C * s), s, norm); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    const pos4 = at("pos4", 4), nrm4 = at("nrm4", 4), dn4 = at("dn4", 4), hz0 = at("hz0", 4), hz1 = at("hz1", 4); g.setAttribute("uv", new THREE.BufferAttribute(arr("uv").slice(), 2, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setAttribute("position", pos4); g.boundingSphere = new THREE.Sphere(V(), .6); g.boundingBox = new THREE.Box3(V(-.5, -.5, -.5), V(.5, .5, .5));
    const mat = personMaterial(c, hgt, {}, { ...(defines || (look.T.soft ? { SOFT: 1 } : look.T.once ? {} : { SHADOWED: 1 })), STILL: 1 }), obj = new THREE.Group(), mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.userData.noShadow = true; obj.add(mesh); 
    // ---- her sleeve: wide, open, it hangs down from the arm (cuff = metres above the wrist)
    const SU = 26, SR = 9, sg = new THREE.BufferGeometry(), sA = n => { const a = new THREE.BufferAttribute(new Float32Array((SU + 1) * SR * 4), 4); sg.setAttribute(n, a); return a; }, sP = sA("pos4"), sN = sA("nrm4"); sA("dn4"); const sZ = sA("hz0"); sA("hz1"); { const uv = new Float32Array((SU + 1) * SR * 2), I = []; for (let r = 0; r < SR; r++) for (let u = 0; u <= SU; u++) { const j = r * (SU + 1) + u; uv[j * 2] = .805 + .19 * u / SU; uv[j * 2 + 1] = .148 - .142 * r / (SR - 1); if (r && u) { const a = j, b = j - 1, c = j - SU - 1, d = c - 1; I.push(a, b, d, a, d, c); } } sg.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); sg.setIndex(I); sg.setAttribute("position", sP); }
    for (let i = 0; i < N; i++) { const k = 1 - .5 * clamp((p0[i * 3 + 1] - meta.fore * cuff_ - .012) / .04); p0[i * 3] *= k; p0[i * 3 + 2] *= k; }          // (what the sleeve hides keeps out of its way)
    const cuff = meta.fore * cuff_, sleeve = new THREE.Mesh(sg, mat); sleeve.frustumCulled = false; sleeve.userData.noShadow = true; obj.add(sleeve); const dye = c => { const l = c.r * .3 + c.g * .59 + c.b * .11; mat.uniforms.uTint.value[1].copy(c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(1.7)); }; dye(new THREE.Color({ shappira: "#c08a4a", shappira17: "#87957c", atara: "#bda488", senbi: "#b5976e", meryt: "#cbb8a0" }[who] || "#a08060"));
    const sway = V(), was = V(), sD = V(), sB = V(), sT = V();
    function wear(dt) {
        const a = S.arm, long = long_ ?? meta.fore * 1.5 - cuff; Q.copy(obj.quaternion).invert(); sD.set(0, -1, 0).applyQuaternion(Q); const d = sT.set(a.x * mir, a.y, a.z); e1.copy(obj.position).sub(was); was.copy(obj.position); if (dt > 0 && e1.length() < .3) sway.addScaledVector(e1, -1.1).multiplyScalar(Math.exp(-7 * dt)); if (sway.length() > .02) sway.setLength(.02); e2.copy(sway).applyQuaternion(Q); sD.addScaledVector(d, -sD.dot(d)).normalize(); sB.crossVectors(d, sD).normalize();
        for (let r = 0; r < SR; r++) { const t = r / (SR - 1), y = cuff + long * t, w = (.375 + .02 * t) * L * wide_, hang = .085 * L; for (let u = 0; u <= SU; u++) { const q = u / SU * Math.PI * 2, c = Math.cos(q), z = Math.sin(q), f = 1 + .075 * Math.sin(q * 3 + t * 5 + 1) * (.5 + .5 * c) + .05 * Math.sin(q * 5 - t * 9) + .035 * Math.sin(t * 17 + q * 2), j = (r * (SU + 1) + u) * 4, A = sP.array, k = (1 - t) ** 1.5; for (const [i, x] of [["x", 0], ["y", 1], ["z", 2]]) A[j + x] = (d[i] * (y + .010 * Math.sin(q * 2 + 1) * k) + sD[i] * (c * w * 1.06 * f + hang) + sB[i] * z * w * .84 * f + e2[i] * k) * 15000; A[j + 3] = 1; } }
        const A = sP.array, O = sN.array, W_ = SU + 1; for (let r = 0; r < SR; r++) for (let u = 0; u <= SU; u++) { const j = (r * W_ + u) * 4, a1 = (r * W_ + (u + 1) % SU) * 4, a0 = (r * W_ + (u + SU - 1) % SU) * 4, b1 = (Math.min(SR - 1, r + 1) * W_ + u) * 4, b0 = (Math.max(0, r - 1) * W_ + u) * 4, ux = A[a1] - A[a0], uy = A[a1 + 1] - A[a0 + 1], uz = A[a1 + 2] - A[a0 + 2], vx = A[b1] - A[b0], vy = A[b1 + 1] - A[b0 + 1], vz = A[b1 + 2] - A[b0 + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; O[j] = -x / l; O[j + 1] = -y / l; O[j + 2] = -z / l; O[j + 3] = 0; } sP.needsUpdate = sN.needsUpdate = true;
    }
    // ---- where it is, what it does
    const L = meta.long, palmAt = V(-.10 * L * 1.0, J.middle[0].y * .62, (J.index[0].z + J.little[0].z) / 2 + .02 * L), cur = {}, vel = {}, want = {}; for (const f of FN) { cur[f] = [...POSES.rest[f]]; vel[f] = [0, 0, 0]; } cur.thumb = [...POSES.rest.thumb]; vel.thumb = [0, 0, 0, 0]; cur.out = [POSES.rest.out]; vel.out = [0]; cur.cup = [POSES.rest.cup]; vel.cup = [0]; Object.assign(want, POSES.rest);
    const T = new THREE.Matrix4(), R = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = { t: Math.random() * 9, n: 0 }, sph = [], held = [], elbow = V(0, .3, .5), rot = (m, p, ax, a) => { T.makeRotationAxis(ax, a); const e = T.elements, x = p.x, y = p.y, z = p.z; e[12] = x - (e[0] * x + e[4] * y + e[8] * z); e[13] = y - (e[1] * x + e[5] * y + e[9] * z); e[14] = z - (e[2] * x + e[6] * y + e[10] * z); return m.multiply(T); };
    const h = {
        obj, mesh, sleeve, dye: c => dye(new THREE.Color(c)), meta, side, J, cur, want, speed: 1, held, elbow, /** how tight it may close: what lies in it is in the way */ room: 0, /** how much life is in the fingers when nothing happens (asleep .1) */ idle: 1,
        pose(p, { speed = 1, mix = null, k = 0 } = {}) { const a = typeof p === "string" ? POSES[p] : p, b = mix && POSES[mix]; for (const f of [...FN, "thumb"]) want[f] = a[f].map((x, i) => b ? x + (b[f][i] - x) * k : x); want.out = b ? a.out + (b.out - a.out) * k : a.out; want.cup = b ? a.cup + (b.cup - a.cup) * k : a.cup; h.speed = speed; h.is = p; return h; },
        /** at = the middle of the palm (its skin), fingers = which way they point, palm = which way it looks (in the space of obj's parent) */
        to(at, { fingers = [0, 0, -1], palm = [0, 1, 0] } = {}) { const y = V(...fingers).normalize().negate(), pn = V(...palm), x = pn.addScaledVector(y, -pn.dot(y)).normalize().multiplyScalar(-1 * mir), z = V().crossVectors(x, y); R.makeBasis(x, y, z); obj.quaternion.setFromRotationMatrix(R); const w = palmAt.clone(); w.x *= mir; obj.position.copy(at).sub(w.applyQuaternion(obj.quaternion)); return h; },
        /** a point of the resting hand (metres, her left one) as it is now → in the space of obj's parent */
        point(x, y, z, bone = "hand", out = V()) { out.set(x, y, z).applyMatrix4(M[id[bone]]); out.x *= mir; return out.applyMatrix4(obj.matrix); },
        update(dt = 1 / 60) {
            S.t += dt; const e = Math.min(dt, .05); /* a little spring in every joint, the small finger last */ const go = (a, v, w, i, k) => { const s = 260 * k * k, d = 25 * k; for (let n = 0; n < 2; n++) { v[i] += ((w - a[i]) * s - v[i] * d) * e / 2; a[i] += v[i] * e / 2; } };
            for (const [n, f] of FN.entries()) for (let j = 0; j < 3; j++) go(cur[f], vel[f], want[f][j] - h.room * [15, 22, 8][j] * (want[f][1] > 45 ? 1 : 0) + 1.6 * h.idle * Math.sin(S.t * (1.1 + n * .13) + n * 1.7 + j), j, h.speed * (1 - n * .07)); for (let j = 0; j < 4; j++) go(cur.thumb, vel.thumb, want.thumb[j] - (want.middle[1] > 45 ? h.room * [6, 8, 9, 12][j] : 0) + 1.2 * h.idle * Math.sin(S.t * .9 + j), j, h.speed * .92); go(cur.out, vel.out, want.out, 0, h.speed); go(cur.cup, vel.cup, want.cup, 0, h.speed);
            h.room += (Math.min(2.1, held.length * .42) - h.room) * (1 - Math.exp(-12 * e)); obj.updateMatrix(); bones(); skin(); nest(e); shade(dt === 0 || S.n++ % 2 === 0); wear(e);
        },
        /** a stone goes into this hand from wherever it is (o.parent stays the same: it only follows). r = its size */
        take(o, { r = o.userData.r || .0105 } = {}) { if (held.some(s => s.o === o)) return h; obj.updateMatrix(); const at = o.position.clone().applyMatrix4(R.copy(obj.matrix).invert()); held.push({ o, r, at, v: V(), age: 0, turn: new THREE.Quaternion().copy(obj.quaternion).invert().multiply(o.quaternion) }); return h; },
        /** and out of it again (null = all of them). It lies where it is; the rest is yours */
        give(o = null) { for (let i = held.length - 1; i >= 0; i--) if (!o || held[i].o === o) { const s = held.splice(i, 1)[0], u = s.o.material.uniforms; if (u && u.uNest) u.uNest.value.w = 0; } return h; },
        light(here, dt = 1) { P3.setFromMatrixPosition(mesh.matrixWorld); const u = mat.uniforms, s = here.at(P3); for (let i = 0; i < 6; i++) u.uPr.value[i].copy(s[i]); },
        dispose() { g.dispose(); sg.dispose(); mat.dispose(); c.dispose(); hgt.dispose(); obj.removeFromParent(); },
    };
    const P3 = V(), up = V(0, 1, 0), e1 = V(), e2 = V(), yA = V(0, 1, 0), zA = V(0, 0, 1), Zc = V(0, 0, 1);
    function bones() {
        const m = n => M[id[n]]; m("hand").identity(); const cup = cur.cup[0]; const wr = V(-.05 * L, J.ring[0].y * .30, J.ring[0].z * .5); rot(m("meta3").identity(), wr, axis.ring[0], 7 * D * cup); rot(m("meta4").identity(), wr, axis.little[0], 15 * D * cup);
        for (const [n, f] of fing.entries()) {
            const a = cur[f], th = n === 4; for (let j = 0; j < 3; j++) {
                const p = J[f][j], up_ = m(par[f + (j + 1)]), full = m(f + (j + 1)).copy(up_), hf = M[half[f + (j + 1)]].copy(up_);
                if (th && !j) { /* the thumb's own joint: across, in front of the palm, and toward the little finger */ rot(full, p, yA, -a[0] * D); rot(full, p, e1.set(1, 0, 0), a[1] * D); rot(hf, p, yA, -a[0] * D * .5); rot(hf, p, e1, a[1] * D * .5); }
                else { const x = (th ? a[j + 1] : a[j]) * D, sp = !th && !j ? cur.out[0] * [9, 1.5, -5.5, -13][n] * D : 0; if (sp) { rot(full, p, e1.set(-1, 0, 0), sp); rot(hf, p, e1, sp * .5); } rot(full, p, axis[f][j], x); rot(hf, p, axis[f][j], x * .5); }
            }
        }
        /* the forearm goes to the elbow; its skin turns with the hand near the wrist and hardly at all near the elbow */ e2.copy(elbow).applyMatrix4(R.copy(obj.matrix).invert()); e2.x *= mir; e2.normalize(); Q.setFromUnitVectors(up, e2); m("fore").makeRotationFromQuaternion(Q); S.arm = e2.clone();
    }
    function skin() {
        for (let i = 0; i < N; i++) { const x = p0[i * 3], y = p0[i * 3 + 1], z = p0[i * 3 + 2]; let a = 0, b = 0, c = 0; for (let j = i * 6; j < i * 6 + 6; j++) { const w = W[j]; if (!w) break; const e = M[I[j]].elements; a += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); b += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); c += w * (e[2] * x + e[6] * y + e[10] * z + e[14]); } X[i * 3] = a * mir; X[i * 3 + 1] = b; X[i * 3 + 2] = c; }
        Nn.fill(0); for (let t = 0; t < idx.length; t += 3) { const a = vi[idx[t]] * 3, b = vi[idx[t + 1]] * 3, c = vi[idx[t + 2]] * 3, x1 = X[b] - X[a], y1 = X[b + 1] - X[a + 1], z1 = X[b + 2] - X[a + 2], x2 = X[c] - X[a], y2 = X[c + 1] - X[a + 1], z2 = X[c + 2] - X[a + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; for (const i of [a, b, c]) { Nn[i] += nx; Nn[i + 1] += ny; Nn[i + 2] += nz; } }
        for (let i = 0; i < N; i++) { const l = 1 / (Math.hypot(Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]) || 1); Nn[i * 3] *= l; Nn[i * 3 + 1] *= l; Nn[i * 3 + 2] *= l; }
    }
    // ---- what lies in it: drawn to the hollow of the palm, held up by the very skin under it, never through each other or a finger
    const hol = V(), dn = V(), n1 = V();
    function nest(dt) {
        if (!held.length) return; Q.copy(obj.quaternion).invert(); dn.set(0, -1, 0).applyQuaternion(Q); const many = held.length, shutK = clamp((cur.middle[0] + cur.middle[1] - 40) / 90); hol.set(-.17 * L, J.middle[0].y * (.66 + .13 * shutK), palmAt.z - .03 * L).applyMatrix4(M[id.meta3]); hol.x *= mir;
        for (const s of held) s.age += dt; for (let it = 0; it < 3; it++) { for (const s of held) { const f = dt / 3; if (s.age < .14) { /* swept in between the fingers: no skin in its way yet */ s.at.lerp(hol, 1 - Math.exp(-26 * f)); s.v.set(0, 0, 0); continue; } s.v.addScaledVector(dn, 5 * f).addScaledVector(e1.copy(hol).sub(s.at), 320 * f).multiplyScalar(Math.exp(-22 * f)); s.at.addScaledVector(s.v, f); }
            for (let a = 0; a < many; a++) for (let b = a + 1; b < many; b++) { const p = held[a], o = held[b]; e1.copy(p.at).sub(o.at); let d = e1.length(); if (d < 1e-5) { e1.set(.001 * (a + 1), .0007, .001 * b); d = e1.length(); } const w = (p.r + o.r) * .90 - d; if (w > 0) { e1.multiplyScalar(w / d / 2); p.at.add(e1); o.at.sub(e1); } }
            for (const s of held) { if (s.age < .14) continue; let best = 1e9, k = -1; const x = s.at.x, y = s.at.y, z = s.at.z; for (let i = 0; i < N; i++) { const a = X[i * 3] - x, b = X[i * 3 + 1] - y, c = X[i * 3 + 2] - z, d = a * a + b * b + c * c; if (d < best) { best = d; k = i; } } n1.set(Nn[k * 3], Nn[k * 3 + 1], Nn[k * 3 + 2]); const w = s.r * .86 - ((x - X[k * 3]) * n1.x + (y - X[k * 3 + 1]) * n1.y + (z - X[k * 3 + 2]) * n1.z); if (w > 0 && best < 4 * s.r * s.r) { const u = Math.min(w, s.r * .5); s.at.addScaledVector(n1, u * (own[k] < 0 ? 1 : .6)); const vn = s.v.dot(n1); if (vn < 0) s.v.addScaledVector(n1, -vn); } }
        }
        for (const s of held) { s.o.position.copy(s.at).applyMatrix4(obj.matrix); s.o.quaternion.copy(obj.quaternion).multiply(s.turn); const u = s.o.material.uniforms; if (u && u.uNest) { n1.set(-mir, 0, 0).applyQuaternion(obj.quaternion); if (obj.parent) n1.transformDirection(obj.parent.matrixWorld); u.uNest.value.set(n1.x, n1.y, n1.z, .55 + .40 * shutK); } }
    }
    // ---- what is in whose light: balls along the fingers, in the palm, and the stones
    const rad = { index: .060, middle: .062, ring: .059, little: .052, thumb: .070 }, B = [], lv = [V(), V()];
    function shade(all) {
        if (all) {          /* (the light in it every second time: nobody sees it, and it is most of the work) */ B.length = 0; for (const [n, f] of fing.entries()) for (let j = 0; j < 3; j++) for (const u of j === 2 ? [.35, .8] : [.3, .8]) { const p = e1.copy(J[f][j]).lerp(J[f][j + 1], u).applyMatrix4(M[id[f + (j + 1)]]); if (n < 4 && !j && u < .5) continue; B.push([p.x * mir, p.y, p.z, rad[f] * L * (j === 2 ? .84 : 1), n]); } for (const [y, z] of [[.35, .5], [.35, -.5], [.75, .45], [.75, -.45]]) B.push([.01 * L * mir, J.middle[0].y * y, (J.index[0].z - J.little[0].z) * .5 * z + palmAt.z, .125 * L, -2]);
        for (const s of held) { e1.copy(s.at); B.push([e1.x, e1.y, e1.z, s.r, 9]); }
        Q.copy(obj.quaternion).invert(); lv[0].copy(U.uKeyDir.value).applyQuaternion(Q); { const l = U.uLampP.value[0]; lv[1].set(l.x, l.y, l.z).sub(e1.setFromMatrixPosition(mesh.matrixWorld)).normalize().applyQuaternion(Q); } const lamp = U.uLampP.value[0].y > -50;
        for (let i = 0; i < N; i++) {
            const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2], nx = Nn[i * 3], ny = Nn[i * 3 + 1], nz = Nn[i * 3 + 2], o = own[i]; let a = 1, s = 1, l = 1; if (p0[i * 3 + 1] < .35 * L) for (const b of B) {
                if (b[4] === o || b[4] === -2 && o < 0) continue; const dx = b[0] - x, dy = b[1] - y, dz = b[2] - z, d2 = dx * dx + dy * dy + dz * dz, r = b[3]; if (d2 < 16 * r * r) { const d = Math.sqrt(d2) + 1e-6, c = Math.max(0, (dx * nx + dy * ny + dz * nz) / d + .15), w = r / Math.max(d, r); a *= 1 - Math.min(.85, c * w * w * (b[4] === 9 ? .95 : .72)); }
                for (let q = 0; q < (lamp ? 2 : 1); q++) { const v = lv[q], t = dx * v.x + dy * v.y + dz * v.z; if (t < .15 * r) continue; const m = Math.sqrt(Math.max(0, d2 - t * t)), k = clamp((m - r * .72) / (r * (.36 + .10 * t / r))); if (q) l *= k; else s *= k; }
            } dark[i] = 1 - a; sun[i] = (1 - s) * .85; lmp[i] = 1 - l;
        } }
        const A = pos4.array, O = nrm4.array, E = dn4.array, Z = hz0.array; for (let c = 0; c < C; c++) { const i = vi[c], j = c * 4; A[j] = X[i * 3] * 15000; A[j + 1] = X[i * 3 + 1] * 15000; A[j + 2] = X[i * 3 + 2] * 15000; A[j + 3] = 0; O[j] = Nn[i * 3]; O[j + 1] = Nn[i * 3 + 1]; O[j + 2] = Nn[i * 3 + 2]; O[j + 3] = 0; E[j + 3] = dark[i]; Z[j] = sun[i]; Z[j + 1] = lmp[i]; } for (const a of [pos4, nrm4, dn4, hz0]) a.needsUpdate = true;
    }
    h.pose("rest"); h.update(0); return h;
}
