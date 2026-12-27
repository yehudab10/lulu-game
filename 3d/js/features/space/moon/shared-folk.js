// features/space/moon/shared-folk.js: 👩‍🚀👩‍🚀 the others, to be seen: the nearest ones as whole people in the flight suit (their own hair, their car's color where hers is red, their name over the bubble), whoever is further off as one small still figure
// each, all of them in one draw. Made a little at a time, one after the other, so nobody's arrival is felt.
import * as THREE from "three";
import { spawnPerson } from "../../../core/people.js";
import { ensureModels, models } from "../../../models.js";
import { Bubble, NameTag, personKey } from "../../party/remote.js";
import { roomMat } from "../orbit/room.js";
import { suitSteps } from "../orbit/suit.js";
import { PAINT } from "../data.js";
import { PRINTS } from "./moon-data.js";
import { now } from "./shared-net.js";
import { Body, Puppet } from "./shared-puppet.js";

/** How many whole people a device has room for besides her, and how far a name is read */
export const MANY = { low: 3, medium: 5, high: 8 }, NAME = 34;
const _c = new THREE.Color(), _t = new THREE.Color(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
/** What is red on the suit gets her own color: [vertex …] once, then as often as she likes */
function redOf(g) { const a = g.attributes.color, l = []; _t.set(PAINT.tomato); for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i) - _t.r) + Math.abs(a.getY(i) - _t.g) + Math.abs(a.getZ(i) - _t.b) < 0.02) l.push(i); return l; }
/** Very pale or very dark cars still leave a color that is seen on cream */
function accent(hex, out) { const h = { h: 0, s: 0, l: 0 }; out.set(hex).getHSL(h); return out.setHSL(h.h, Math.min(1, h.s * 1.05), Math.max(0.26, Math.min(0.52, h.l))); }

function* person(G, N, tier, U) {
    const C = N.colors, k = personKey(C.style), per = spawnPerson(models[k] ? k : "luluPerson", { colors: C.hair ? { Hair: C.hair } : null }); yield; per.obj.name = "Moon_other"; per.obj.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); const suit = yield* suitSteps(per, U, tier); suit.out(true); yield;
    const red = suit.mesh ? redOf(suit.mesh.geometry) : []; const F = { N, per, suit, red, key: "", obj: per.obj, act: new Body(per, 1 + Math.random() * 5), tag: new NameTag(), bub: null, on: false, off: 0 };
    F.wear = c => { if (c === F.key) return; F.key = c; if (!suit.mesh) return; accent(c, _c); const a = suit.mesh.geometry.attributes.color; for (const i of red) a.setXYZ(i, _c.r, _c.g, _c.b); a.needsUpdate = true; }; F.wear(C.accent); F.tag.sp.scale.multiplyScalar(0.62); F.look = (C.hair || "") + "|" + (C.style || ""); return F;
}
/** The far ones: the same suit without bones, a ball of hair on it. mark: 1 her hair, 2 her color */
function far(F, G) {
    const L = [], add = (g, mark, m = null) => { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; L.push({ p, n, c, i: g.index, mark, m }); }; add(F.suit.mesh.geometry, null); const red = new Set(F.red); if (F.suit.kit) F.suit.kit.children.forEach(o => { if (o.isMesh && o.geometry.attributes.color) add(o.geometry, null); });
    const ball = (r, x, y, z, hex, mark, sy = 1) => { const g = new THREE.SphereGeometry(r, 10, 8), n = g.attributes.position.count, c = new Float32Array(n * 3); _c.set(hex); for (let i = 0; i < n; i++) c.set([_c.r, _c.g, _c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); add(g, mark, _m.clone().makeScale(1, sy, 1).setPosition(x, y, z)); }; ball(0.125, 0, 1.56, 0.03, "#F2C7A5", 0, 1.1); ball(0.155, 0, 1.585, -0.025, "#ffffff", 1, 1.05);
    const P = [], N = [], C = [], K = [], I = []; for (const [w, g] of L.entries()) { const b = P.length / 3; for (let i = 0; i < g.p.count; i++) { _p.fromBufferAttribute(g.p, i); if (g.m) _p.applyMatrix4(g.m); P.push(_p.x, _p.y, _p.z); N.push(g.n.getX(i), g.n.getY(i), g.n.getZ(i)); C.push(g.c.getX(i), g.c.getY(i), g.c.getZ(i)); K.push(g.mark != null ? g.mark : w === 0 && red.has(i) ? 2 : 0); } for (const i of g.i.array) I.push(b + i); }
    const g = new THREE.BufferGeometry(), max = 40, H = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), A = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.setAttribute("iH", H); g.setAttribute("iA", A);
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aK; attribute vec3 iH, iA;").replace("#include <color_vertex>", "#include <color_vertex>\nif (aK > 1.5) vColor.rgb = iA; else if (aK > 0.5) vColor.rgb = iH;"); }; roomMat(m, G.L, { id: "moonfar" }); const mesh = new THREE.InstancedMesh(g, m, max); mesh.count = 0; mesh.visible = false; mesh.frustumCulled = false; mesh.name = "Moon_far"; G.obj.add(mesh);
    return { mesh, tris: I.length / 3, set(l) { let c = 0; for (const N of l) { if (c >= max) break; const v = Math.min(3.6, N.v || 0), hop = v > 0.8 && N.y < 0.05 ? Math.abs(Math.sin(now() * 4 + c)) * 0.14 : 0, low = N.act === "sit" || N.act === "eat" ? 0.55 : N.act === "plant" ? 0.25 : 0; mesh.setMatrixAt(c, _m.compose(_p.set(N.x, G.h(N.x, N.z) + N.y + hop - low, N.z), _q.setFromEuler(_e.set(0.05 * v, N.yaw, 0, "YXZ")), _s)); _c.set(N.colors.hair || "#5A3420"); H.setXYZ(c, _c.r, _c.g, _c.b); accent(N.colors.accent, _c); A.setXYZ(c, _c.r, _c.g, _c.b); c++; } mesh.count = c; mesh.visible = c > 0; mesh.instanceMatrix.needsUpdate = H.needsUpdate = A.needsUpdate = true; }, dispose() { mesh.removeFromParent(); g.dispose(); m.dispose(); mesh.dispose(); } };
}
/** Everybody but her. U = the light of the ground (G.L). marks(uid, list) = where their boots came down */
export class Folk {
    constructor(G, tier, marks) { this.G = G; this.tier = tier; this.marks = marks; this.F = new Map(); this.T = new Map(); this.job = null; this.far = null; this.many = MANY[tier] || MANY.low; this.t = 0; this.over = false; this.cast = new Set(); }
    /** L = shared-net.js' walkers, me = { x, z } */
    step(dt, L, me, camera) {
        const t = now(), G = this.G; for (const N of L) N.d = Math.hypot(N.x - me.x, N.z - me.z) - (this.F.has(N.uid) ? 4 : 0) - (N.friend ? 12 : 0); const by = L.filter(N => !N.inside).sort((a, b) => a.d - b.d), whole = by.slice(0, this.many), W = new Set(whole.map(N => N.uid)), seen = new Set(L.map(N => N.uid));
        for (const [uid, F] of this.F) { const N = F.N; if (!seen.has(uid) || (!W.has(uid) && !N.inside)) { this.drop(uid); continue; } if (N.inside) { F.obj.visible = F.tag.sp.visible = false; if (F.bub) F.bub.sp.visible = false; F.P = null; continue; } if (F.look !== (N.colors.hair || "") + "|" + (N.colors.style || "") && t - (F.lookT || (F.lookT = t)) > 1.5) this.drop(uid); }
        this.make(whole);
        for (const N of whole) {
            const F = this.F.get(N.uid); if (!F) continue; F.N = N; F.wear(N.colors.accent); const P = F.P || (F.P = this.legs(N)); F.act.W = P; P.follow(dt, N); F.act.show(dt, N, t); F.obj.visible = true; if (F.suit.hair) F.suit.hair(P.air ? Math.min(0.4, 0.12 + 0.3 * Math.max(0, -P.vy * 0.1)) : 0.05, t);
            const o = F.obj.position, cd = camera ? _p.copy(camera.position).distanceTo(_v.copy(o).applyMatrix4(G.obj.matrixWorld)) : 9, tg = F.tag.sp; tg.visible = cd < NAME && cd > 1.2; if (tg.visible) { F.tag.set(N.name, N.colors.accent, null); const k = 0.62 * F.tag.base * Math.min(1.5, Math.max(0.55, cd / 9)); tg.scale.set(k, k * F.tag.aspect, 1); tg.position.set(o.x, o.y + 2.08 + 0.10 * k, o.z); tg.material.opacity = Math.min(1, (NAME - cd) / 6); if (!tg.parent) G.obj.add(tg); }
            if (N.em && N.em.at !== F.emAt) { F.emAt = N.em.at; if (t - N.em.at < 1.5 && this.words) { const w = this.words(N.em.g); if (w) { if (!F.bub) { F.bub = new Bubble(); G.obj.add(F.bub.sp); } F.bub.show(w); } } } if (F.bub) { F.bub.life -= dt; const b = F.bub.sp; b.visible = F.bub.life > 0; b.position.set(o.x, o.y + 2.75, o.z); const k = F.bub.base * 0.7; b.scale.set(k, k * F.bub.aspect, 1); }
        }
        // (one square of the shadow map for everybody who moves: the closer together they are, the sharper. So only those near her)
        for (const [uid, F] of this.F) { const near = F.N.d < 13 && F.obj.visible; if (near !== this.cast.has(uid)) { near ? (this.cast.add(uid), G.cast(F.obj, "live")) : (this.cast.delete(uid), G.cast(F.obj, false)); } }
        const rest = by.filter(N => !this.F.has(N.uid)); if (this.far) this.far.set(rest); for (const N of rest) if (!this.T.has(N.uid)) this.T.set(N.uid, []);
    }
    legs(N) { const T = this.T.get(N.uid) || []; this.T.set(N.uid, T); const p = new Puppet(this.G, { x: N.x, z: N.z, yaw: N.yaw }, (x, z, yaw, left, deep) => { T.push([x, z, yaw, left ? 1 : 0, deep]); if (T.length > PRINTS.friend) T.splice(0, T.length - PRINTS.friend); this.marks(N.uid, T); }); p.place(N.x, N.z, N.yaw); return p; }
    /** One at a time, about 3 ms a frame */
    make(whole) {
        if (!this.job) { const N = whole.find(q => !this.F.has(q.uid)); if (N) { this.job = { N, g: person(this.G, N, this.tier, this.G.L) }; const k = personKey(N.colors.style); if (!models[k]) ensureModels(["luluPerson"]).catch(() => {}); } else if (!this.far && this.F.size) { const F = [...this.F.values()].find(f => f.suit.mesh && f.suit.mesh.isSkinnedMesh); if (F) this.far = far(F, this.G); } }
        const J = this.job; if (!J) return; if (!models.luluPerson) return; const a = performance.now(); try { let r; do { r = J.g.next(); if (r.done) { this.job = null; const F = r.value; if (this.F.has(J.N.uid) || this.over) { this.free(F); return; } F.obj.visible = false; this.G.obj.add(F.obj); this.F.set(J.N.uid, F); return; } } while (performance.now() - a < 3); } catch (e) { this.job = null; console.error("[moon] somebody", e); }
    }
    free(F) { this.G.cast(F.obj, false); F.obj.removeFromParent(); F.suit.dispose(); F.tag.dispose(); if (F.bub) F.bub.dispose(); if (F.per.dispose) F.per.dispose(); }
    drop(uid) { const F = this.F.get(uid); if (!F) return; this.F.delete(uid); this.cast.delete(uid); this.free(F); }
    get n() { return this.F.size; }
    dispose() { this.over = true; for (const uid of [...this.F.keys()]) this.drop(uid); if (this.job) { try { this.job.g.return(); } catch (e) { /* half made */ } this.job = null; } if (this.far) this.far.dispose(); this.T.clear(); }
}
const _v = new THREE.Vector3();
