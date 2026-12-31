// features/fivemin/lulu.js — LULU, AS THE STORY NEEDS HER. Everything everybody here can do (acting.js), and two things of her own:
//   • HER CLOTHES are the regular game's: the shapes of features/lulu (assets/lulu/*.bin) on this skeleton, so she comes into the story in what the player bought and wears. One draw more.
//   • HER HAIR: five locks (a tower, if she has the Avigail) on springs (hair.js).
// It only reads the regular save and never writes it. The regular game's Lulu knows nothing of any of this.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { save3d, shared } from "../../core/save.js";
import { pieceById, SLOTS } from "../clothes/data.js";
import { Doll, MAKERS, DEBUG, loadShapes } from "../lulu/doll.js";
import { lookOf, shapeOf, HAIRS, HAIR } from "../lulu/wardrobe.js";
import { clothOf } from "../lulu/cloth.js";
import { getPicture, pictureNow } from "../lulu/newlulu.js";
import { Haired } from "./hair.js";
import { GONE, GO } from "./acting.js";
import { wrapped } from "./mustard.js";
const V = THREE.Vector3;
// what she would carry stays at home: in the story her hands are for the story
const CARRY = { coffee: 1, pocketbook: 1, tote: 1 }, HANDY = /^(nurse|lawyer|bt|bcba|advisor|candidate|fin|corp|reporter)C?$/;

/** What the player wears and how her hair is, out of the regular save. */
export function fromSave() {
    let s = {}; try { s = shared.get() || {}; } catch (e) { /* (a new player) */ } const w = (save3d.f && save3d.f.clothes && save3d.f.clothes.wear) || {}, outfit = {}; for (const { id } of SLOTS) { const p = pieceById(w[id]); if (p && p.slot === id && p.cut !== "mustard") outfit[id] = p.id; }
    const j = save3d.f && save3d.f.jewels; if (j && j.on && j.own) { let c = ""; for (const p of ["n", "e", "h", "p", "b", "w"]) { const id = j.on[p]; if (id && j.own[id] && !j.own[id].at) c += p + (+String(id).slice(1) || ""); } if (c) outfit.jw = c; }
    return { outfit, hair: HAIRS[s.luluHairStyle] ? s.luluHairStyle : "sheitel", color: /^#[0-9a-f]{6}$/i.test(s.luluHair) ? s.luluHair : HAIR };
}
/** her clothes' files and her picture, so nothing pops in later */
export function preload(o = fromSave()) { const l = look5(o.outfit, o.hair).parts.map(p => p[0]).filter(s => !s.includes(":")), base = look5({}, "sheitel").parts.map(p => p[0]); return Promise.all([loadShapes([...new Set([...l, ...base])]), loadShapes(l, 0), getPicture()]); }
/** MIREL'S COAT, ON HER ({ mustard: true } in an outfit: chapter 6): closed over whatever she wears, as the regular game's long coat is (that's whose rules it goes by), in place of her own; what lies on her shoulders or hangs from them stays off, what's in her hair stays */
const MUSTARD = "#d79a22", UPTOP = /^(shades|enormes|headband|crown|ballcap|claw|hairbow|sculpt)/, under = o => { o = Object.assign({}, o); if (!o.mustard) return o; const a = pieceById(o.acc); o.outer = "lk_coat"; if (a && !UPTOP.test(shapeOf(a) || "")) delete o.acc; if (o.jw) o.jw = (o.jw.match(/[a-z]\d*/g) || []).filter(q => /^[eh]/.test(q)).join(""); if (!o.jw) delete o.jw; return o; };
/** the same outfit without what sits on her head or in her hair (null: there's nothing there) */
export const offHead = o => { const a = pieceById(o.acc); if (!a || !UPTOP.test(shapeOf(a) || "")) return null; o = Object.assign({}, o); delete o.acc; return o; };
/** everything she needs for l.wear({ coat: true }), so that it's there at once */
export const coatReady = (o = fromSave()) => preload(Object.assign({}, o, { outfit: Object.assign({}, o.outfit, { mustard: true }) }));
/** wardrobe.js' answer without her head, her hands and her hair: those are ours */
function look5(outfit, hair) {
    const o = under(outfit), L = lookOf(o, { hair }), out = Object.assign({}, L); out.up = !(L.parts.find(p => p[0] === hair) || [0, []])[1].includes("topshades"); out.tower = !(L.parts.find(p => p[0] === hair) || [0, []])[1].includes("tower");
    out.parts = L.parts.filter(([s]) => s !== "head" && !HAIRS[s] && !CARRY[s] && !s.startsWith("jw:")).map(([s, h]) => (HANDY.test(s) ? [s, [...h, "prop", "bag", "held"]] : [o.mustard && s === "wool" ? "mustard" : s, h])); if (o.mustard) { out.pal = L.pal.slice(); out.pal[6] = MUSTARD; } return out;
}
// (her jewelry is made to measure over the regular Lulu's head and neck, which aren't in our list: they're put back for the measuring only. Rings stay in the box: these hands have fingers.)
const ORDER = ["hips", "spine", "chest", "neck", "head", "armL", "foreL", "armR", "foreR", "thighL", "shinL", "footL", "thighR", "shinR", "footR"], PROXY = { Hips: "hips", ThighL: "thighL", ShinL: "shinL", FootL: "footL", ThighR: "thighR", ShinR: "shinR", FootR: "footR", ForeArmL: "foreL", ForeArmR: "foreR" }, TILT = 40 * Math.PI / 180;

export class Story extends Haired {
    constructor(g, def, o = {}) {
        const s = Object.assign(fromSave(), o); super(g, Object.assign({}, def, { style: { hair: s.color } })); this.look_ = s; this.hairdo(s.hair); this.dress(s.outfit); this.wind = 0;
    }
    /** "sheitel" · "bouncy" · "avigail" (one nobody knows is the sheitel) */
    hairdo(h) { h = HAIRS[h] ? h : "sheitel"; this.hair = h; this.wear({ sheitel: h === "sheitel", bouncy: h === "bouncy", avigail: h === "avigail", tower: h === "avigail", shades: h === "sheitel" }); if (this.bits) this.confetti(); this.locks = Object.entries(this.info.locks).map(([n, [a, b, c]], i) => this.lock(n, a, b, c, { i, k: h === "bouncy" ? 210 : 130, d: h === "bouncy" ? 8 : 6.5, fall: 0.72, soft: h === "bouncy" ? 0.6 : h === "avigail" ? 0.5 : 1 })); if (h === "avigail") this.locks.push(this.lock("hT", [0, 1.80, -0.02], [0, 2.08, -0.02], [0, 2.40, -0.02], { i: 9, k: 260, d: 7, fall: 0, soft: 0.55, up: true })); return this; }
    /** Clothes of the regular game, by their ids ({ top, skirt, tights, shoes, outer, acc }). What isn't loaded yet comes when it's here; until then she has on what she had. */
    dress(outfit = {}) {
        if (!this.doll) this.sew(); const L = look5(outfit, this.hair); this.outfit = outfit; const go = () => { this.wear({ shades: L.up && this.hair === "sheitel", tower: this.hair === "avigail" && L.tower }); Object.assign(this.cl.userData, { hem: L.hem, trousers: L.trousers, knee: L.hem > 0.4 ? L.knee : 0, carries: false }); };
        const raw = L.parts.map(p => p[0]); (this.fine ? Promise.all([loadShapes(raw), loadShapes(raw, 0)]) : loadShapes(raw)).then(() => { if (this.outfit !== outfit) return null; if (this.fine) { L.parts = L.parts.map(([s, h]) => [LOW.test(s) && !h.length ? "mid:" + s : s, h]); this.doll.lod(tris(L.parts, 0) > 3100 ? 1 : 0); } if (this.doll.level) L.parts = L.parts.map(([s, h]) => [s, h.filter(b => b !== "skirthip")]);          /* (in the middle level a sweater's hem and the skirt under it leave a finger of daylight) */ return this.doll.wear(L); }).then(() => { if (this.outfit !== outfit) return; go(); this.drape = clothOf(this.cl, { bones: [], boneInverses: [] }); this.clothMesh.visible = true; this.dressed = outfit; const jw = under(outfit).jw; if (jw) this.jewels(L, jw, outfit); }).catch(e => { console.warn("[story] her clothes", e); if (outfit !== NONE) this.dress(NONE); }); return this;
    }
    /** wear({ coat: true }): Mirel's coat over what she has on; false: off again. (await coatReady() before) */
    wear(o) { const { coat, ...q } = o; super.wear(q); if (coat !== undefined && this.outfit && !!this.outfit.mustard !== !!coat) this.dress(Object.assign({}, this.outfit, { mustard: !!coat })); return this; }
    jewels(L, code, outfit) { const hair = this.hair; Promise.all([import("../jewels/worn.js"), loadShapes(["head", hair], 0), loadShapes(["head", hair], 1)]).then(async ([W]) => { await W.loadPieces(); if (!MAKERS.has("five")) MAKERS.set("five", { ready: () => true, load: () => null, make: (name, parts, lod, levelOf) => { const [, h, c] = name.split(":"); return W.make("jw:" + c, [["head", []], [h, h === "sheitel" ? ["topshades"] : []], ...parts.filter(p => !p[0].includes(":"))], lod, levelOf); } }); if (this.hair !== hair || this.outfit !== outfit) return; const l = Object.assign({}, L, { parts: [...L.parts, ["five:" + hair + ":" + code, []]] }); if (/h\d/.test(code)) this.wear({ shades: false }); this.doll.wear(l); }).catch(e => console.warn("[story] her jewelry", e)); }
    fade(k) { super.fade(k); if (this.clothMesh) this.clothMesh.material.userData.gone.value = this.gone || 0; }
    /** the regular Lulu's clothes hang on their own 21 joints; here each of them is one of our bones, looked at from where theirs rests (their arms hang straight down, ours rest 40 degrees out) */
    sew() {
        const cl = this.cl = new THREE.Group(), P = this.P = {}; cl.name = "Clothes"; for (const n in PROXY) { P[n] = new THREE.Bone(); P[n].name = n; cl.add(P[n]); } for (const n of ["SkF1", "SkF2", "SkB1", "SkB2"]) { P[n] = new THREE.Bone(); P[n].name = n; P.Hips.add(P[n]); } P.HangL = P.ForeArmL; P.HangR = P.ForeArmR; this.obj.add(cl);
        const T = q => new THREE.Matrix4().makeTranslation(-q.x, -q.y, -q.z), inv = ORDER.map(n => { const s = n.endsWith("L") ? 1 : -1, sh = this.at0["arm" + (s > 0 ? "L" : "R")]; return n.startsWith("arm") ? new THREE.Matrix4().makeRotationZ(s * TILT).multiply(T(sh)) : n.startsWith("fore") ? new THREE.Matrix4().makeRotationZ(s * TILT).multiply(T(new V(sh.x, sh.y - this.len.up, sh.z))) : T(this.at0[n]); }), bind = new THREE.Matrix4().makeTranslation(0, -0.80, 0);
        const bones = [...ORDER.map(n => this.B[n]), P.SkF1, P.SkF2, P.SkB1, P.SkB2, P.HangL, P.HangR]; for (let i = 0; i < 4; i++) inv.push(bind.clone()); inv.push(new THREE.Matrix4(), new THREE.Matrix4());
        const m = this.clothMesh = new THREE.SkinnedMesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial()); m.name = "LuluWears"; m.visible = false; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.obj.add(m); m.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4());
        const low = !!(ctx.gfx && ctx.gfx.tier === "low"); this.doll = new Doll(m, pictureNow(), low); this.doll.face(-1, -1); { const w = m.material, was = w.onBeforeCompile, key = w.customProgramCacheKey, gone = w.userData.gone = { value: 0 }; w.onBeforeCompile = function (s, r) { was.call(this, s, r); s.uniforms.uGone = gone; s.fragmentShader = GONE + s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, q => q + GO); }; w.customProgramCacheKey = () => key() + "gone"; } this.doll.own(g => closed(this.outfit && this.outfit.mustard ? lap(g) : g)); this.fine = this.look_.near !== false && !low; this.doll.lod(1); if (!pictureNow()) getPicture().then(() => { this.doll.mesh.material.map = pictureNow(); this.doll.mesh.material.needsUpdate = true; });
    }
    /** eleven pale bits of paper in her hair, wherever it is just now (one mesh on her head) */
    confetti(on = true) {
        if (this.bits) { this.bits.removeFromParent(); this.bits.geometry.dispose(); this.bits = null; } if (!on) return this;
        const g = this.bodyMesh.geometry, P = g.attributes.position, N = g.attributes.normal, W = g.attributes.skinWeight, J = g.attributes.skinIndex, hb = this.bodyMesh.skeleton.bones.indexOf(this.B.head), ix = this.full.array, [s, c] = this.info.parts[this.hair], hc = this.info.headc, h0 = this.at0.head, v = new V(), n = new V(), d = new V(), q = new THREE.Quaternion(), pos = [], nor = [], col = [], tall = this.hair === "avigail";
        BITS.forEach(([a, e, turn, size, color], k) => {
            if (tall) e = Math.min(e, 0.45); d.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); let best = -1, top = -9; for (let i = s; i < s + c; i++) { const j = ix[i]; let w = 0; for (let m = 0; m < 4; m++) if (J.getComponent(j, m) === hb) w += W.getComponent(j, m); if (w < (e < -0.5 ? 0.35 : 0.6)) continue; v.set(P.getX(j) - hc[0], P.getY(j) - hc[1], P.getZ(j) - hc[2]); const r = v.length(), t = v.dot(d) / r; if (t < 0.90) continue; const y = t * 6 + r * 4; if (y > top) { top = y; best = j; } } if (best < 0) return;
            v.fromBufferAttribute(P, best); n.fromBufferAttribute(N, best); if (n.dot(d) < 0) n.copy(d); n.lerp(d, 0.35).normalize(); v.addScaledVector(n, 0.004).sub(h0); q.setFromUnitVectors(_up, n).multiply(new THREE.Quaternion().setFromAxisAngle(_up, turn)); const C = new THREE.Color(color), L = size * 0.62, up = 0.35 * (k % 3) * size, at = [[-size, 0, -L], [size, up, -L], [size, up, L], [-size, 0, L]].map(p => new V(...p).applyQuaternion(q).add(v)); for (const i of [0, 2, 1, 0, 3, 2]) { pos.push(at[i].x, at[i].y, at[i].z); nor.push(n.x, n.y, n.z); col.push(C.r, C.g, C.b); }
        });
        const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); const m = this.bits = new THREE.Mesh(o, paper ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })); m.name = "Confetti"; this.B.head.add(m); return this;
    }
    /** the k-th bit of paper in her hair (0 … 12; 11 and 12 hang low on her right, where a small person in the next seat gets at them): where it is in the world, into o · pluck(k): it's out, and comes back as a Mesh of its own, its middle in 0 (null: it was gone already) */
    bitAt(k, o = new V()) { if (!this.bits) return this.B.head.getWorldPosition(o); const P = this.bits.geometry.attributes.position, a = new V(); o.set(0, 0, 0); for (const i of [0, 1, 2, 4]) o.addScaledVector(a.fromBufferAttribute(P, k * 6 + i), 0.25); this.bits.updateWorldMatrix(true, false); return this.bits.localToWorld(o); }
    pluck(k) {
        if (!this.bits) return null; const g = this.bits.geometry, P = g.attributes.position, m = new V(), v = new V(), pos = [], C = new THREE.Color(g.attributes.color.getX(k * 6), g.attributes.color.getY(k * 6), g.attributes.color.getZ(k * 6)); for (const i of [0, 1, 2, 4]) m.addScaledVector(v.fromBufferAttribute(P, k * 6 + i), 0.25); for (let i = 0; i < 6; i++) { v.fromBufferAttribute(P, k * 6 + i).sub(m); pos.push(v.x, v.y, v.z); } if (Math.hypot(pos[0], pos[1], pos[2]) < 1e-5) return null; for (let i = 0; i < 6; i++) P.setXYZ(k * 6 + i, m.x, m.y, m.z); P.needsUpdate = true;
        const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); o.computeVertexNormals(); o.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: 6 }, () => [C.r, C.g, C.b]).flat(), 3)); const b = new THREE.Mesh(o, paper); b.name = "Bit"; return b;
    }
    /** something that hangs between her two hands (coats.js › coatHeld), pose "holdcoat". null: she lets go of it, and it stays a child of hers where it was */
    carry(thing) { this.load = thing; if (thing) { this.obj.add(thing); this.after(0, {}); } return this; }
    /** 0 = close to the lens, 1 = across a room, 2 = far off */
    detail(l) { this.doll.lod(l); return this; }
    after(dt, o, w, run) {
        if (this.load) { const W = this.world(), at = (k, v) => v.copy(HOLD[k]).applyQuaternion(W[k].q).add(W[k].p), a = at("handL", _l), b = at("handR", _r); this.load.position.addVectors(a, b).multiplyScalar(0.5); this.load.rotation.set(-0.06, Math.atan2(-(a.z - b.z), a.x - b.x), 0); }
        if (!this.doll) return; const W = this.world(); for (const n in PROXY) { this.P[n].position.copy(W[PROXY[n]].p); this.P[n].quaternion.copy(W[PROXY[n]].q); } if (this.drape && this.clothMesh.visible) this.cl.updateWorldMatrix(true, true), this.drape(Math.max(dt, 1e-4)), wrapped(this, dt); this.blow(dt, o.wind === undefined ? this.wind : o.wind, W);
    }
    /** Put her at the wheel of the game's car (ctx.car): the little one in the seat isn't drawn any more. She goes where the car goes. → her */
    drive(car = ctx.car) { this.leave(); const back = this.seat = []; car.driver.traverse(o => { if (o.isMesh) { back.push([o, o.visible, null]); o.visible = false; } }); for (const h of car.hairs || []) h.traverse(o => { if (o.isMesh) { back.push([o, null, o.layers.mask]); o.layers.disableAll(); } }); this.still_ = true; this.pose("drive", 0); this.update(0, { sit: true }); const n = this.world().neck.p; this.obj.position.set(NECK.x - n.x, NECK.y - n.y, NECK.z - n.z); this.rim = WHEEL.clone().sub(this.obj.position); this.obj.rotation.set(0, 0, 0); car.driver.add(this.obj); this.pose("drive", 0); return this; }
    /** out of the car: she's nobody's child until you add her somewhere, and the little one in the seat is drawn again (car.driver.visible = false for an empty seat) */
    leave() { if (!this.seat) return this; for (const [o, v, l] of this.seat) { if (v !== null) o.visible = v; if (l !== null) o.layers.mask = l; } this.seat = null; this.rim = null; this.still_ = false; this.obj.removeFromParent(); this.pose("stand", 0); return this; }
    free() { this.leave(); if (this.wrap && this.wrap.mine) this.wrap.mine.dispose(); if (this.doll) this.doll.free(); this.obj.removeFromParent(); }
}
// (from her knees down the middle level is as good as the near one: a third fewer triangles)
if (!MAKERS.has("mid")) MAKERS.set("mid", { ready: () => true, load: () => null, make: (name, parts, lod, levelOf) => levelOf(name.slice(4), Math.max(1, lod)) });
const LOW = /^(legs|leggings|petti|aline|flats|sneakers|loafers|sensible|lightup|navypleat|straight|couture|satin|tennis)/, tris = (parts, l) => parts.reduce((n, [s, h]) => { const L = DEBUG.SHAPES.get(s.startsWith("mid:") ? s.slice(4) : l ? s : s + ".near"), M = L && (l || s.startsWith("mid:") ? L.lods[Math.max(0, l - 1)] : L.lods[0]); if (M) for (const b in M.bits) if (!h.includes(b)) n += M.bits[b][1] / 3; return n; }, 0);
// (a hand's palm, as the arm rests: from the wrist along the arm and out of the palm)
const _l = new V(), _r = new V(), _up = new V(0, 1, 0), HOLD = { handL: new V(Math.sin(TILT) * 0.080 - Math.cos(TILT) * 0.026, -Math.cos(TILT) * 0.080 - Math.sin(TILT) * 0.026, 0), handR: new V(-Math.sin(TILT) * 0.080 + Math.cos(TILT) * 0.026, -Math.cos(TILT) * 0.080 - Math.sin(TILT) * 0.026, 0) };
let paper = null;          // confetti: round her head, up, turned, half its length, its colour
const BITS = [[0.35, 0.85, 0.4, 0.0149, "#fbf3e4"], [-0.55, 0.70, 1.3, 0.0140, "#f6d5de"], [0.95, 0.55, 2.2, 0.0131, "#d3e4f5"], [-1.15, 0.90, 0.2, 0.0149, "#f5e7b4"], [0.05, 1.20, 1.9, 0.0140, "#dcecd6"], [-0.15, 0.50, 2.8, 0.0123, "#fbf3e4"], [1.65, 0.75, 0.9, 0.0149, "#f6d5de"], [-1.75, 0.45, 1.6, 0.0140, "#d3e4f5"], [2.55, 0.80, 2.5, 0.0149, "#fbf3e4"], [-2.60, 0.60, 0.6, 0.0149, "#f5e7b4"], [2.05, 0.95, 1.1, 0.0140, "#fbf3e4"], [-0.90, -0.10, 0.5, 0.0149, "#f5e7b4"], [-0.75, -0.62, 1.9, 0.0140, "#f6d5de"]];
const NONE = {}, NECK = new V(0.38, 1.365, -0.285), WHEEL = new V(0.38, 1.02, 0.20);
/** Mirel's coat stays shut down to the shins, so what's deep inside it isn't drawn (skirt, legs), and what looks out below begins just inside its hem: when she sits down low, it all came out through the coat on her knees */
const laps = new WeakMap(), lerp = THREE.MathUtils.lerp, TUCK = 0.405, COATED = [[0.36, 0.312, 0.291], [0.50, 0.282, 0.259], [0.65, 0.254, 0.230], [0.80, 0.230, 0.202], [0.90, 0.216, 0.184], [1.10, 0.203, 0.164]];
function lap(geo) {
    if (laps.has(geo)) return laps.get(geo); const P = geo.attributes.position.clone(), J = geo.attributes.skinIndex, ix = geo.index.array, keep = [], n = P.count, deep = new Uint8Array(n), leg = i => deep[i] && /^(thigh|shin)/.test(ORDER[J.getX(i)]);
    for (let i = 0; i < n; i++) { const y = P.getY(i); if (y < TUCK || y > 1.0 || /^(arm|fore)/.test(ORDER[J.getX(i)])) continue; let k = 1; while (COATED[k][0] < y) k++; const a = COATED[k - 1], b = COATED[k], t = (y - a[0]) / (b[0] - a[0]); if (Math.hypot(P.getX(i) / lerp(a[1], b[1], t), P.getZ(i) / lerp(a[2], b[2], t)) < 0.88) deep[i] = y < 0.80 ? 2 : 1; }
    for (let t = 0; t < ix.length; t += 3) { const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]]; if (!(deep[a] && deep[b] && deep[c] && deep[a] + deep[b] + deep[c] > 3) && !leg(a) && !leg(b) && !leg(c)) keep.push(a, b, c); }
    for (let i = 0; i < n; i++) if (deep[i] === 2) P.setY(i, TUCK);
    const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, k === "position" ? P : geo.attributes[k]); g.setIndex(keep); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData = { ...geo.userData }; laps.set(geo, g); return g;
}
/** The regular Lulu's sleeves are open at the top, under the collar and her hair. This one's arms come forward and up, and there one would look into the sleeve: the same clothes with those openings closed (the shared shape stays as it is).
 *  The next Lulu wears the very same one, so it's kept (acting.js › letGo) and its points are its own: a shape that's thrown away after one picture and drawn in the next one comes back empty, and she stood there without a body. */
const shut = new WeakMap();
function closed(geo) {
    if (shut.has(geo)) return shut.get(geo); const P = geo.attributes.position, ix = geo.index.array, ids = new Map(), id = new Int32Array(P.count), more = [];
    for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 2e3) + "," + Math.round(P.getY(i) * 2e3) + "," + Math.round(P.getZ(i) * 2e3); if (!ids.has(k)) ids.set(k, i); id[i] = ids.get(k); }
    const up = i => P.getY(i) > 1.1 && Math.abs(P.getX(i)) > 0.08, edges = new Map(); for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) { const a = ix[t + e], b = ix[t + (e + 1) % 3]; if (up(a) && up(b)) edges.set(id[a] + ">" + id[b], [a, b]); }
    const next = new Map(); for (const [k, [a, b]] of edges) { const [x, y] = k.split(">"); if (x !== y && !edges.has(y + ">" + x)) next.set(id[b], [id[a], a]); }          // (walked the other way round, so the lid looks outwards)
    for (const from of [...next.keys()]) { const ring = []; let at = from; while (next.has(at) && ring.length < 40) { const [to, v] = next.get(at); next.delete(at); ring.push(v); at = to; } if (at !== from || ring.length < 3 || ring.length >= 40) continue; let r = 0; for (const v of ring) r = Math.max(r, Math.hypot(P.getX(v) - P.getX(ring[0]), P.getY(v) - P.getY(ring[0]), P.getZ(v) - P.getZ(ring[0]))); if (r < 0.16) for (let i = 1; i < ring.length - 1; i++) more.push(ring[0], ring[i], ring[i + 1]); }
    const g = new THREE.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n].clone()); g.setIndex([...ix, ...more]); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData = { ...geo.userData, lids: more.length / 3, kept: true }; tuck(g); shut.set(geo, g); return g;
}
/** Her blouse goes ten centimeters down into her skirt, and when she crouched or bent over it came out through the back of it, a light patch: it ends at the belt now. (A top that's worn over the skirt, or a coat, has no belt under it, and nothing happens to it.) g: her own copy */
function tuck(g) {
    const P = g.attributes.position, I = g.index.array, n = P.count, up = Int32Array.from({ length: n }, (_, i) => i), f = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map(), C = new Map();
    for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 5e3) + "," + Math.round(P.getY(i) * 5e3) + "," + Math.round(P.getZ(i) * 5e3); if (at.has(k)) up[f(i)] = f(at.get(k)); else at.set(k, i); } for (let i = 0; i < I.length; i += 3) { up[f(I[i + 1])] = f(I[i]); up[f(I[i + 2])] = f(I[i]); }
    for (let i = 0; i < n; i++) { const y = P.getY(i), k = f(i), c = C.get(k) || { lo: 9, hi: -9, r: 0 }; c.lo = Math.min(c.lo, y); c.hi = Math.max(c.hi, y); c.r = Math.max(c.r, Math.abs(P.getX(i))); C.set(k, c); }
    const belt = [...C.values()].find(c => c.lo > 0.9 && c.hi < 1.02 && c.r > 0.1); if (!belt) return;
    for (let i = 0; i < n; i++) { const c = C.get(f(i)), y = P.getY(i); if (y < belt.lo && c.lo < belt.lo - 0.03 && c.hi > 1.25 && c.r < 0.24) P.setXYZ(i, P.getX(i) * 0.93, belt.lo - 0.08 * (belt.lo - y), P.getZ(i) * 0.93); }
}
