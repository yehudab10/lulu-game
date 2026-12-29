// features/fivemin/lulu.js — LULU, AS THE STORY NEEDS HER. Everything everybody here can do (acting.js), and two things of her own:
//   • HER CLOTHES are the regular game's: the shapes of features/lulu (assets/lulu/*.bin) on this skeleton, so she comes into the story in what the player bought and wears. One draw more.
//   • HER HAIR hangs: five locks (a tower, if she has the Avigail) on springs, that fall when she bends, swing when she stops and blow when there's wind.
// It only reads the regular save and never writes it. The regular game's Lulu knows nothing of any of this.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { save3d, shared } from "../../core/save.js";
import { pieceById, SLOTS } from "../clothes/data.js";
import { Doll, MAKERS, DEBUG, loadShapes } from "../lulu/doll.js";
import { lookOf, HAIRS, HAIR } from "../lulu/wardrobe.js";
import { clothOf } from "../lulu/cloth.js";
import { getPicture, pictureNow } from "../lulu/newlulu.js";
import { Folk } from "./acting.js";
const V = THREE.Vector3, Q = THREE.Quaternion, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), DOWN = new V(0, -1, 0);
// what she would carry stays at home: in the story her hands are for the story
const CARRY = { coffee: 1, pocketbook: 1, tote: 1 }, HANDY = /^(nurse|lawyer|bt|bcba|advisor|candidate|fin|corp|reporter)C?$/;

/** What the player wears and how her hair is, out of the regular save. */
export function fromSave() {
    let s = {}; try { s = shared.get() || {}; } catch (e) { /* (a new player) */ } const w = (save3d.f && save3d.f.clothes && save3d.f.clothes.wear) || {}, outfit = {}; for (const { id } of SLOTS) { const p = pieceById(w[id]); if (p && p.slot === id) outfit[id] = p.id; }
    const j = save3d.f && save3d.f.jewels; if (j && j.on && j.own) { let c = ""; for (const p of ["n", "e", "h", "p", "b", "w"]) { const id = j.on[p]; if (id && j.own[id] && !j.own[id].at) c += p + (+String(id).slice(1) || ""); } if (c) outfit.jw = c; }
    return { outfit, hair: HAIRS[s.luluHairStyle] ? s.luluHairStyle : "sheitel", color: /^#[0-9a-f]{6}$/i.test(s.luluHair) ? s.luluHair : HAIR };
}
/** her clothes' files and her picture, so nothing pops in later */
export function preload(o = fromSave()) { const l = look5(o.outfit, o.hair).parts.map(p => p[0]).filter(s => !s.includes(":")), base = look5({}, "sheitel").parts.map(p => p[0]); return Promise.all([loadShapes([...new Set([...l, ...base])]), loadShapes(l, 0), getPicture()]); }
/** wardrobe.js' answer without her head, her hands and her hair: those are ours */
function look5(outfit, hair) {
    const o = Object.assign({}, outfit), L = lookOf(o, { hair }), out = Object.assign({}, L); out.up = !(L.parts.find(p => p[0] === hair) || [0, []])[1].includes("topshades"); out.tower = !(L.parts.find(p => p[0] === hair) || [0, []])[1].includes("tower");
    out.parts = L.parts.filter(([s]) => s !== "head" && !HAIRS[s] && !CARRY[s] && !s.startsWith("jw:")).map(([s, h]) => (HANDY.test(s) ? [s, [...h, "prop", "bag", "held"]] : [s, h])); return out;
}
// (her jewelry is made to measure over the regular Lulu's head and neck, which aren't in our list: they're put back for the measuring only. Rings stay in the box: these hands have fingers.)
const ORDER = ["hips", "spine", "chest", "neck", "head", "armL", "foreL", "armR", "foreR", "thighL", "shinL", "footL", "thighR", "shinR", "footR"], PROXY = { Hips: "hips", ThighL: "thighL", ShinL: "shinL", FootL: "footL", ThighR: "thighR", ShinR: "shinR", FootR: "footR", ForeArmL: "foreL", ForeArmR: "foreR" }, TILT = 40 * Math.PI / 180;

export class Story extends Folk {
    constructor(g, def, o = {}) {
        const s = Object.assign(fromSave(), o); super(g, Object.assign({}, def, { style: { hair: s.color } })); this.look_ = s; this.hairdo(s.hair); this.dress(s.outfit); this.wind = 0;
    }
    /** "sheitel" · "bouncy" · "avigail" (one nobody knows is the sheitel) */
    hairdo(h) { h = HAIRS[h] ? h : "sheitel"; this.hair = h; this.wear({ sheitel: h === "sheitel", bouncy: h === "bouncy", avigail: h === "avigail", tower: h === "avigail", shades: h === "sheitel" }); this.locks = Object.entries(this.info.locks).map(([n, [a, b, c]], i) => this.lock(n, a, b, c, { i, k: h === "bouncy" ? 210 : 130, d: h === "bouncy" ? 8 : 6.5, fall: 0.72, soft: h === "bouncy" ? 0.6 : h === "avigail" ? 0.5 : 1 })); if (h === "avigail") this.locks.push(this.lock("hT", [0, 1.80, -0.02], [0, 2.08, -0.02], [0, 2.40, -0.02], { i: 9, k: 260, d: 7, fall: 0, soft: 0.55, up: true })); return this; }
    lock(n, a, b, c, o) { const J = [a, b, c].map(q => new V(...q)), H = this.at0.head, C = this.at0.chest; return Object.assign(o, { b1: this.B[n + "1"], b2: this.B[n + "2"], a: J[0].clone().sub(H), d1: J[1].clone().sub(J[0]), d2: J[2].clone().sub(J[1]), L1: J[1].distanceTo(J[0]), L2: J[2].distanceTo(J[1]), p1: J[1].clone(), p2: J[2].clone(), v1: new V(), v2: new V(), out: new V(J[0].x, 0, J[0].z - 0.0066).normalize(), c1: J[1].clone().sub(C), c2: J[2].clone().sub(C), new: true }); }
    /** Clothes of the regular game, by their ids ({ top, skirt, tights, shoes, outer, acc }). What isn't loaded yet comes when it's here; until then she has on what she had. */
    dress(outfit = {}) {
        if (!this.doll) this.sew(); const L = look5(outfit, this.hair); this.outfit = outfit; const go = () => { this.wear({ shades: L.up && this.hair === "sheitel", tower: this.hair === "avigail" && L.tower }); Object.assign(this.cl.userData, { hem: L.hem, trousers: L.trousers, knee: L.hem > 0.4 ? L.knee : 0, carries: false }); };
        const raw = L.parts.map(p => p[0]); (this.fine ? Promise.all([loadShapes(raw), loadShapes(raw, 0)]) : loadShapes(raw)).then(() => { if (this.outfit !== outfit) return null; if (this.fine) { L.parts = L.parts.map(([s, h]) => [LOW.test(s) && !h.length ? "mid:" + s : s, h]); this.doll.lod(tris(L.parts, 0) > 3100 ? 1 : 0); } if (this.doll.level) L.parts = L.parts.map(([s, h]) => [s, h.filter(b => b !== "skirthip")]);          /* (in the middle level a sweater's hem and the skirt under it leave a finger of daylight) */ return this.doll.wear(L); }).then(() => { if (this.outfit !== outfit) return; go(); this.drape = clothOf(this.cl, { bones: [], boneInverses: [] }); this.clothMesh.visible = true; this.dressed = outfit; if (outfit.jw) this.jewels(L, outfit.jw); }).catch(e => { console.warn("[story] her clothes", e); if (outfit !== NONE) this.dress(NONE); }); return this;
    }
    jewels(L, code) { const hair = this.hair; Promise.all([import("../jewels/worn.js"), loadShapes(["head", hair], 0), loadShapes(["head", hair], 1)]).then(async ([W]) => { await W.loadPieces(); if (!MAKERS.has("five")) MAKERS.set("five", { ready: () => true, load: () => null, make: (name, parts, lod, levelOf) => { const [, h, c] = name.split(":"); return W.make("jw:" + c, [["head", []], [h, h === "sheitel" ? ["topshades"] : []], ...parts.filter(p => !p[0].includes(":"))], lod, levelOf); } }); if (this.hair !== hair || !this.outfit || this.outfit.jw !== code) return; const l = Object.assign({}, L, { parts: [...L.parts, ["five:" + hair + ":" + code, []]] }); if (/h\d/.test(code)) this.wear({ shades: false }); this.doll.wear(l); }).catch(e => console.warn("[story] her jewelry", e)); }
    /** the regular Lulu's clothes hang on their own 21 joints; here each of them is one of our bones, looked at from where theirs rests (their arms hang straight down, ours rest 40 degrees out) */
    sew() {
        const cl = this.cl = new THREE.Group(), P = this.P = {}; cl.name = "Clothes"; for (const n in PROXY) { P[n] = new THREE.Bone(); P[n].name = n; cl.add(P[n]); } for (const n of ["SkF1", "SkF2", "SkB1", "SkB2"]) { P[n] = new THREE.Bone(); P[n].name = n; P.Hips.add(P[n]); } P.HangL = P.ForeArmL; P.HangR = P.ForeArmR; this.obj.add(cl);
        const T = q => new THREE.Matrix4().makeTranslation(-q.x, -q.y, -q.z), inv = ORDER.map(n => { const s = n.endsWith("L") ? 1 : -1, sh = this.at0["arm" + (s > 0 ? "L" : "R")]; return n.startsWith("arm") ? new THREE.Matrix4().makeRotationZ(s * TILT).multiply(T(sh)) : n.startsWith("fore") ? new THREE.Matrix4().makeRotationZ(s * TILT).multiply(T(new V(sh.x, sh.y - this.len.up, sh.z))) : T(this.at0[n]); }), bind = new THREE.Matrix4().makeTranslation(0, -0.80, 0);
        const bones = [...ORDER.map(n => this.B[n]), P.SkF1, P.SkF2, P.SkB1, P.SkB2, P.HangL, P.HangR]; for (let i = 0; i < 4; i++) inv.push(bind.clone()); inv.push(new THREE.Matrix4(), new THREE.Matrix4());
        const m = this.clothMesh = new THREE.SkinnedMesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial()); m.name = "LuluWears"; m.visible = false; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.obj.add(m); m.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4());
        const low = !!(ctx.gfx && ctx.gfx.tier === "low"); this.doll = new Doll(m, pictureNow(), low); this.doll.face(-1, -1); this.doll.own(closed); this.fine = this.look_.near !== false && !low; this.doll.lod(1); if (!pictureNow()) getPicture().then(() => { this.doll.mesh.material.map = pictureNow(); this.doll.mesh.material.needsUpdate = true; });
    }
    /** 0 = close to the lens, 1 = across a room, 2 = far off */
    detail(l) { this.doll.lod(l); return this; }
    after(dt, o, w, run) {
        if (!this.doll) return; const W = this.world(); for (const n in PROXY) { this.P[n].position.copy(W[PROXY[n]].p); this.P[n].quaternion.copy(W[PROXY[n]].q); } if (this.drape && this.clothMesh.visible) this.cl.updateWorldMatrix(true, true), this.drape(Math.max(dt, 1e-4)); this.blow(dt, o.wind === undefined ? this.wind : o.wind, W);
    }
    /** Her hair. wind: metres a second from in front of her, or [x, y, z] the way it blows, in her own metres. */
    blow(dt, wind, W) {
        const O = this.obj, H = W.head, C = W.chest, q = _q0, L = this.locks; if (!L) return; O.updateWorldMatrix(true, false); const at = _a.setFromMatrixPosition(O.matrixWorld), S = this.hs || (this.hs = { p: at.clone(), v: new V(), a: new V() }), yaw = _f.set(0, 0, 1).applyQuaternion(H.q), wy = _q2.setFromAxisAngle(UP, Math.atan2(yaw.x, yaw.z)); O.getWorldQuaternion(q).invert();
        if (dt > 0) { const v = _b.copy(at).sub(S.p).divideScalar(dt); if (v.lengthSq() > 144 || this.still_) v.set(0, 0, 0); v.applyQuaternion(q); S.a.lerp(_c.copy(v).sub(S.v).divideScalar(dt).clampLength(0, 30), 1 - Math.exp(-dt * 20)); S.v.copy(v); } S.p.copy(at); const t = this.t, air = _w; if (Array.isArray(wind)) air.set(...wind); else air.set(0, wind * 0.10, -(wind || 0)); const blow = air.length(); air.addScaledVector(S.v, -1).clampLength(0, 14); const steps = Math.min(6, Math.max(1, Math.ceil(dt * 90))), h = dt / steps;
        for (const l of L) {
            const base = _j.copy(l.a).applyQuaternion(H.q).add(H.p), r1 = _r1.copy(l.d1).applyQuaternion(H.q), r2 = _r2.copy(l.d2).applyQuaternion(H.q); if (l.fall) { r1.lerp(_d.copy(l.d1).applyQuaternion(wy), l.fall * 0.7).setLength(l.L1); r2.lerp(_d.copy(l.d2).applyQuaternion(wy), l.fall).setLength(l.L2); }
            const T1 = r1.add(base), T2 = r2.add(T1), out = _o.copy(l.out).applyQuaternion(C.q), m1 = _m1.copy(l.c1).applyQuaternion(C.q).add(C.p), m2 = _m2.copy(l.c2).applyQuaternion(C.q).add(C.p); if (l.new || dt === 0) { l.p1.copy(T1); l.p2.copy(T2); l.v1.set(0, 0, 0); l.v2.set(0, 0, 0); l.new = false; }
            for (let i = 0; i < steps && dt > 0; i++) {
                const gust = blow ? 0.55 + 0.45 * Math.sin(t * 7.1 + l.i * 1.9) + 0.35 * Math.sin(t * 17.3 + l.i * 4.1) + 0.3 * Math.sin(t * 29 + l.i * 2.3) : 1, side = blow ? Math.sin(t * 11 + l.i * 2.7) * 0.35 * blow : 0;
                for (const [p, v, T, e] of [[l.p1, l.v1, T1, 0.55], [l.p2, l.v2, T2, 1]]) { const k = l.k * (e < 1 ? 1.5 : 1); v.x += ((T.x - p.x) * k - v.x * l.d + (air.x * gust + side) * 2.6 * e * l.soft - S.a.x * 0.75 * e * l.soft) * h; v.y += ((T.y - p.y) * k - v.y * l.d + (air.y * gust + 0.10 * blow * gust) * 2.6 * e * l.soft - S.a.y * 0.5 * e) * h; v.z += ((T.z - p.z) * k - v.z * l.d + air.z * gust * 2.6 * e * l.soft - S.a.z * 0.75 * e * l.soft) * h; p.addScaledVector(v, h); }
                if (!l.up) for (const [p, v, m] of [[l.p1, l.v1, m1], [l.p2, l.v2, m2]]) { const e = _d.copy(p).sub(m).dot(out); if (e < -0.004) { p.addScaledVector(out, -0.004 - e); const s = v.dot(out); if (s < 0) v.addScaledVector(out, -s); } }          // (it lies on her shoulders and her back, not in them)
                l.p1.sub(base).setLength(l.L1).add(base); l.p2.sub(l.p1).setLength(l.L2).add(l.p1);
            }
            // two turns out of two points
            const g1 = _d.copy(l.d1).applyQuaternion(H.q).normalize(), g2 = _e.copy(l.d2).applyQuaternion(H.q).normalize(), Q1 = _q3.setFromUnitVectors(g1, _f.copy(l.p1).sub(base).normalize()).multiply(H.q), Q2 = _q4.setFromUnitVectors(g2, _f.copy(l.p2).sub(l.p1).normalize()).multiply(H.q); l.b1.quaternion.copy(_q5.copy(H.q).invert()).multiply(Q1); l.b2.quaternion.copy(_q5.copy(Q1).invert()).multiply(Q2);
        }
    }
    /** Put her at the wheel of the game's car (ctx.car): the little one in the seat isn't drawn any more. She goes where the car goes. → her */
    drive(car = ctx.car) { this.leave(); const back = this.seat = []; car.driver.traverse(o => { if (o.isMesh) { back.push([o, o.visible, null]); o.visible = false; } }); for (const h of car.hairs || []) h.traverse(o => { if (o.isMesh) { back.push([o, null, o.layers.mask]); o.layers.disableAll(); } }); this.still_ = true; this.pose("drive", 0); this.update(0, { sit: true }); const n = this.world().neck.p; this.obj.position.set(NECK.x - n.x, NECK.y - n.y, NECK.z - n.z); this.rim = WHEEL.clone().sub(this.obj.position); this.obj.rotation.set(0, 0, 0); car.driver.add(this.obj); this.pose("drive", 0); return this; }
    /** out of the car: she's nobody's child until you add her somewhere, and the little one in the seat is drawn again (car.driver.visible = false for an empty seat) */
    leave() { if (!this.seat) return this; for (const [o, v, l] of this.seat) { if (v !== null) o.visible = v; if (l !== null) o.layers.mask = l; } this.seat = null; this.rim = null; this.still_ = false; this.obj.removeFromParent(); this.pose("stand", 0); return this; }
    free() { this.leave(); if (this.doll) this.doll.free(); this.obj.removeFromParent(); }
}
// (from her knees down the middle level is as good as the near one: a third fewer triangles)
if (!MAKERS.has("mid")) MAKERS.set("mid", { ready: () => true, load: () => null, make: (name, parts, lod, levelOf) => levelOf(name.slice(4), Math.max(1, lod)) });
const LOW = /^(legs|leggings|petti|aline|flats|sneakers|loafers|sensible|lightup|navypleat|straight|couture|satin|tennis)/, tris = (parts, l) => parts.reduce((n, [s, h]) => { const L = DEBUG.SHAPES.get(s.startsWith("mid:") ? s.slice(4) : l ? s : s + ".near"), M = L && (l || s.startsWith("mid:") ? L.lods[Math.max(0, l - 1)] : L.lods[0]); if (M) for (const b in M.bits) if (!h.includes(b)) n += M.bits[b][1] / 3; return n; }, 0);
const NONE = {}, NECK = new V(0.38, 1.365, -0.285), WHEEL = new V(0.38, 1.02, 0.20), UP = new V(0, 1, 0), _q0 = new Q(), _q2 = new Q(), _q3 = new Q(), _q4 = new Q(), _q5 = new Q(), [_a, _b, _c, _d, _e, _f, _j, _o, _w, _r1, _r2, _m1, _m2] = Array.from({ length: 13 }, () => new V());
/** The regular Lulu's sleeves are open at the top, under the collar and her hair. This one's arms come forward and up, and there one would look into the sleeve: the same clothes with those openings closed (the shared shape stays as it is). */
const shut = new WeakMap();
function closed(geo) {
    if (shut.has(geo)) return shut.get(geo); const P = geo.attributes.position, ix = geo.index.array, ids = new Map(), id = new Int32Array(P.count), more = [];
    for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 2e3) + "," + Math.round(P.getY(i) * 2e3) + "," + Math.round(P.getZ(i) * 2e3); if (!ids.has(k)) ids.set(k, i); id[i] = ids.get(k); }
    const up = i => P.getY(i) > 1.1 && Math.abs(P.getX(i)) > 0.08, edges = new Map(); for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) { const a = ix[t + e], b = ix[t + (e + 1) % 3]; if (up(a) && up(b)) edges.set(id[a] + ">" + id[b], [a, b]); }
    const next = new Map(); for (const [k, [a, b]] of edges) { const [x, y] = k.split(">"); if (x !== y && !edges.has(y + ">" + x)) next.set(id[b], [id[a], a]); }          // (walked the other way round, so the lid looks outwards)
    for (const from of [...next.keys()]) { const ring = []; let at = from; while (next.has(at) && ring.length < 40) { const [to, v] = next.get(at); next.delete(at); ring.push(v); at = to; } if (at !== from || ring.length < 3 || ring.length >= 40) continue; let r = 0; for (const v of ring) r = Math.max(r, Math.hypot(P.getX(v) - P.getX(ring[0]), P.getY(v) - P.getY(ring[0]), P.getZ(v) - P.getZ(ring[0]))); if (r < 0.16) for (let i = 1; i < ring.length - 1; i++) more.push(ring[0], ring[i], ring[i + 1]); }
    const g = new THREE.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex([...ix, ...more]); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData = { ...geo.userData, lids: more.length / 3 }; shut.set(geo, g); return g;
}
