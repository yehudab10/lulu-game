// 🎞️ TOWNSPEOPLE SPAWNED ONE BY ONE (ci/animate) — cameos, people in rooms, cutscenes: every spawnPerson(key) of a
// lib_people template (not a Lulu: index.js does those) gets knees + elbows on the same baked skin as the crowd
// (homes/skinrig.js › bakeSkin), behind the townspeople's switch (skinrig.js › townSkinWanted: off until the owner OKs
// the clip; ?crowdskin=1 meanwhile) on every graphics level within a budget; anything else = today's person.
//
// It's still a core/people.js Person: its Body / Arm_L / Arm_R / Leg_L / Leg_R are plain empty nodes at the template's
// pivots, so update() / act() / every feature that turns a limb, sets a pose or hangs a prop on a hand works unchanged.
// Right before each frame is drawn (index.js' prerender hook → npcHandOff) each limb's current transform relative to its
// rest goes to the GPU as one matrix (5 uniforms), with the knee / elbow bends worked out from the pose; the vertex
// shader moves the baked vertices — with no bends it's exactly today's figure. One mesh + its own small material each
// (so a feature that fades / flashes one person doesn't touch the others); its shadow uses the same skin.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Person } from "../../core/people.js";
import { keep, keptAs, freeMaterial } from "../../core/kept.js";
import { FrameTime } from "../../core/groups.js";
import { LAP_GLSL } from "../../core/lap.js";
import { NECK, bakeSkin, skinnable, skinWorks, townSkinWanted, thinSkin, FAR } from "../homes/skinrig.js";

const PARTS = ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"];
/** The uniforms of one skinned person: a matrix a limb + the head's own (last), the face (eyes open, mouth open), the bends, the seat. */
const uniforms = () => ({ uM: { value: [...PARTS, "head"].map(() => new THREE.Matrix4()) }, uF: { value: new THREE.Vector2(1, 0) }, uB: { value: new THREE.Vector4() }, uS: { value: new THREE.Vector3() } });
/** 🙂 Heads and faces of their own (ci/glowup6). ?faces=0 = one stiff body from the hips up, as before. */
export const FACES = { on: !(typeof location !== "undefined" && /[?&]faces=0\b/.test(location.search)) };
/** NPC.cap: how many at once by graphics level. Generous on purpose: a skinned person is ONE mesh (+ one shadow draw)
 *  where today's is ~6 parts × its materials (~16 draws in a room), so the cap is a safety net, not a look — set so a
 *  room / a cutscene never shows some people animated and the rest stiff (no feature spawns 40 at once). LOW too
 *  (ci/roomperf): draw calls are what a phone pays for, and today's per-part people made LOW rooms cost MORE draws than
 *  MEDIUM (bank 65 → 147). Only people in a scene that's still drawn count (`live` drops a disposed set's at once). */
export const NPC = { cap: { low: 40, medium: 40, high: 96 }, pad: 1.0, live: new Set(), spawned: 0, fallback: 0, force: null };
/** 🔭 FAR FIGURES (ci/insides — the coordinator: "a cheaper far rig … WITHOUT removing anyone"; a night street's porch
 *  sitters, drivers and locals 140–360 m off were each the full ~4.7k-triangle figure): the same bake snapped to a grid
 *  (homes/skinrig.js › thinSkin — limbs, colours, poses kept) — past `mid` m the crowd's far figure (5 cm, ~45 %), past
 *  `far` m a 10 cm one (~12 %, a person ~18 px tall there). Its shadow follows (the same geometry). `FAR.on()` /
 *  ?crowdmid=0 off. */
NPC.lod = { mid: 15, far: 60, cell: 0.1, swaps: 0 };
/** Is this object in a scene that's gone (a set's dispose() marks its scene — core/sets.js)? */
export function inDeadScene(o) {
    while (o.parent) o = o.parent;
    return !!(o.isScene && o.userData.disposed);
}
// bakes nobody uses any more (oldest first): a room's people come in random colours, so each visit can bake new ones —
// keep the last IDLE_MAX for a quick way back, free the rest (ci/roomperf: a geometry a visit piled up otherwise)
const IDLE = [], IDLE_MAX = 16;
/** A bake waiting in IDLE is kept on purpose (core/kept.js), one in use is not: the leak tests count them apart. */
const kept = (B, on) => { for (const g of [B.geo, B.mid, B.far]) keep(g, on ? "people" : null); };
/** A waiting bake is wanted again. */
function wake(B) { const i = IDLE.indexOf(B); if (i >= 0) IDLE.splice(i, 1); kept(B, false); }
function release(p) {
    const B = p.bake;
    if (!B || p.released) return;
    p.released = true;
    if (--B.users > 0) return;
    if (B.own) { B.geo.dispose(); for (const k of ["mid", "far"]) if (B[k]) { B[k].dispose(); B[k] = null; } return; }          // (one person's own figure: nobody else will ever want it)
    IDLE.push(B); kept(B, true);
    while (IDLE.length > IDLE_MAX) {
        const o = IDLE.shift();
        if (o.users > 0 || o.by.get(o.ck) !== o) continue;
        o.by.delete(o.ck);
        o.geo.dispose();
        if (o.mid) o.mid.dispose(); if (o.far) o.far.dispose();
    }
}
/** One person's OWN figure (features/drlulu: a face made by hand): geo instead of the shared bake; the far figures are made from it. → undo() */
export function ownBake(p, geo) {
    const was = p.bake, gone = p.released; release(p); p.released = false;
    p.bake = { geo, nodes: was.nodes, sphere: true, own: true, users: 1 }; p.tier = "geo"; p.obj.children[0].geometry = geo;
    if (gone) NPC.live.add(p);
    return () => { if (p.bake.geo === geo) release(p); };
}
/** 🎒 What somebody wore or carried goes with them (ci/glowup6): a cap, a tray, a torch made for this one person stayed on the graphics card after they
 *  had left the street, in more than twenty features. Whoever shares such a shape gets it sent again the next time it is drawn; kept ones stay (core/kept.js). */
function undress(p) {
    p.obj.traverse(o => {
        if (!o.isMesh || o.name === "NpcSkin" || o.userData.shared) return;
        if (o.geometry && !keptAs(o.geometry)) o.geometry.dispose();
        for (const m of [].concat(o.material || [])) if (m.map && m.map.isCanvasTexture && !keptAs(m.map) && !keptAs(m)) m.map.dispose();
    });
}
function drop(p) {
    NPC.live.delete(p);
    release(p); undress(p);
    const m = p.obj.children[0];
    if (m && m.isMesh && m.name === "NpcSkin") { m.material.dispose(); if (m.customDepthMaterial) m.customDepthMaterial.dispose(); }
}
function drawn(o) {
    while (o.parent) o = o.parent;
    return o === ctx.scene || (!!ctx.view && o === ctx.view.scene);
}
// Forget the people of a scene that's gone — before the cap is read
//  (…and anyone already shown who's out of every drawn scene right now: a town's people spawn the frame the last town's
//  were put away — they'd find the budget still full of them and fall back to per-part people for good)
function prune() { for (const p of NPC.live) if (inDeadScene(p.obj) || (p.out && !p.obj.parent) || (p.shown && !drawn(p.obj))) drop(p); }
// (the cap is about who's DRAWN: of 38 "live" at home on 2026-12-24, 23 were put away until she comes near, and the fourth guest of the first room she
//  walked into was today's person in 16 draws, for the whole visit: Tunkel's basement 124 draws for 45, the boss's office 143 for 127)
function onShow() { let n = 0; for (const p of NPC.live) { let o = p.obj; while (o && o.visible) o = o.parent; if (!o) n++; } return n; }
const BAKES = new WeakMap();          // template → Map(colours key → bake)

const HEAD = `attribute vec3 sp; attribute vec4 pv; uniform mat4 uM[6]; uniform vec2 uF; uniform vec4 uB; uniform vec3 uS;${LAP_GLSL}
mat3 npcRX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
vec3 npcMove(vec3 p, out mat3 R) {
    R = mat3(1.0);
    int k = int(sp.y + 0.5);
    if (k == 6) {
        // a skirt / a long coat (skinrig.js › bakeSkin's drape): over the lap of someone sitting, down from the knees —
        // uS = (the turn both thighs share, the knees' bend, how far down she sits); standing or mid-stride it is exactly the model's
        mat3 C; vec3 q = lapCloth(p, vec3(0.0, pv.y, pv.z), pv.w, clamp((sp.y - 6.0) / 0.4, 0.0, 1.0), sp.z, uS.x, uS.y, C);
        // (the lap stays with her hips when she turns or leans in her seat: her shoulders have uM[0], her knees don't)
        float w = clamp(-uS.x / 1.4, 0.0, 1.0) * clamp((sp.y - 6.0) / 0.4, 0.0, 1.0);
        R = (1.0 - w) * mat3(uM[0]) * C + w * C;
        return mix((uM[0] * vec4(q, 1.0)).xyz, q - vec3(0.0, uS.z, 0.0), w);
    }
    if (k > 4) return p;
    if (sp.y > float(k) + 0.1) p = lapThigh(p - pv.xyz, pv.w, sp.z, uS.x) + pv.xyz;          // (her thighs, under a skirt: core/lap.js)
    if (k >= 1 && sp.z > 0.0) {
        float lo = k == 1 ? -uB.z : (k == 2 ? -uB.w : (k == 3 ? uB.x : uB.y));
        vec3 J = pv.xyz + vec3(0.0, pv.w, 0.0);
        mat3 L = npcRX(lo);
        p = mix(p, L * (p - J) + J, sp.z);
        if (sp.z > 0.5) R = L;
    }
    if (k == 0) {
        // 🙂 her eyes shut to a line, her mouth opens (homes/skinrig.js › SLOT 4, 5: pv.w = the middle of each); then the head by itself, all of it
        // from the chin up, none at the shoulders (sp.z) — uM[5] turns about the neck
        if (sp.x > 4.5) p.y = pv.w + (p.y - pv.w) * (1.0 + 1.25 * uF.y) - 0.006 * uF.y; else if (sp.x > 3.5) p.y = mix(pv.w, p.y, uF.x);
        if (sp.z > 0.0) { p = mix(p, (uM[5] * vec4(p, 1.0)).xyz, sp.z); if (sp.z > 0.5) R = mat3(uM[5]); }
    }
    mat4 M = k == 0 ? uM[0] : (k == 1 ? uM[1] : (k == 2 ? uM[2] : (k == 3 ? uM[3] : uM[4])));
    R = mat3(M) * R;
    return (M * vec4(p, 1.0)).xyz;
}`;
function hook(mat, U, withNormal) {
    mat.onBeforeCompile = sh => {
        sh.uniforms.uM = U.uM; sh.uniforms.uF = U.uF; sh.uniforms.uB = U.uB; sh.uniforms.uS = U.uS;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + HEAD);
        if (withNormal) sh.vertexShader = sh.vertexShader
            .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nmat3 npcR; vec3 npcT = npcMove(position, npcR); objectNormal = npcR * objectNormal;")
            .replace("#include <begin_vertex>", "vec3 transformed = npcT;");
        else sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "mat3 npcR; vec3 transformed = npcMove(position, npcR);");
    };
    mat.customProgramCacheKey = () => withNormal ? "npcSkin6" : "npcSkinDepth6";
}

/** The same patch on a material nobody wears (features/interiors/roomkit.js asks for its shader ahead). */
export const npcPatch = mat => hook(mat, uniforms(), true);

const _m = new THREE.Matrix4(), _e = new THREE.Euler(), _q = new THREE.Quaternion();
class NpcPerson extends Person {
    constructor(template, B, scale) {
        const obj = new THREE.Group();
        obj.name = template.name;
        const U = uniforms();
        const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
        hook(mat, U, true);
        const mesh = new THREE.Mesh(B.geo, mat);
        // (culled like today's parts: the baked figure's sphere, padded for a limb's swing / a sit / a lean — B.sphere)
        mesh.name = "NpcSkin"; mesh.castShadow = true; mesh.receiveShadow = true;
        const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); hook(depth, U, false);
        mesh.customDepthMaterial = depth;
        obj.add(mesh);
        const piv = {};
        for (const p of PARTS) { const s = new THREE.Object3D(); s.name = p; s.position.copy(B.nodes[p].piv); obj.add(s); piv[p] = B.nodes[p].piv.clone(); }
        obj.scale.setScalar(scale);
        super(obj);
        this.look = false; this.npc = true;
        this.U = U; this.piv = piv; this.lastPhase = this.phase; this.gone = 0; this.shown = false;
        this.neck = (B.nodes.Arm_L.piv.y + B.nodes.Arm_R.piv.y) / 2 + NECK; this.blink = this.phase; this.faceT = -1;
        // (taken out of the scene — sent home for the meeting, walked off: out of the budget at the next look, not 10 s of frames later)
        this.out = false; obj.addEventListener("removed", () => { this.out = true; }); obj.addEventListener("added", () => { this.out = false; });
    }
    /** Back in the live budget (it was dropped while out of the drawn scenes) the moment a feature updates it again. */
    keepLive() {
        if (!NPC.live.has(this) && this.obj.parent && !inDeadScene(this.obj)) {
            NPC.live.add(this); this.gone = 0;
            if (this.released) { this.released = false; this.bake.users++; wake(this.bake); }
        }
    }
    /** Something hangs on her body (a cap, a mustache, a face made by hand)? Then the head stays with it: the old way. */
    update(dt, opts) { this.headOwn = FACES.on && !(this.bake && this.bake.own) && this.limbs.Body.children.length === 0; this.keepLive(); return super.update(dt, opts); }
    livelyFace() {
        const F = this.vis, U = this.U, M = U.uM.value[5], own = this.headOwn;
        if (own && (F[0] || F[1])) { M.makeRotationFromEuler(_e.set(F[1], F[0], 0, "YXZ")); const e = M.elements, n = this.neck; e[12] = -e[4] * n; e[13] = n - e[5] * n; e[14] = -e[6] * n; } else M.identity();
        // (blinks: every 2–6 s by her own clock, now and then two; a figure whose clock stands keeps its eyes open)
        let eye = 1; const t = this.t;
        if (own && t !== this.faceT) { let u = t + this.blink * 3.7; const per = 2.3 + (this.blink * 1.31 % 1) * 2.6, n = Math.floor(u / per); u -= n * per; if (n % 5 === 2 && u > 0.26) u -= 0.26; eye = u < 0.15 ? Math.max(0.12, Math.abs(u / 0.075 - 1)) : 1; }
        if (own && this.idleRole === "sleep") eye = 0.12;
        this.faceT = t; U.uF.value.set(eye, own ? Math.min(1, F[4]) : 0);
    }
    /** Right before the frame is drawn: each limb's transform (relative to its rest) + the knees / elbows → the shader. */
    handOff() {
        const L = this.limbs, M = this.U.uM.value;
        PARTS.forEach((p, i) => {
            const n = L[p]; if (!n) return;
            n.updateMatrix();
            M[i].multiplyMatrices(n.matrix, _m.makeTranslation(-this.piv[p].x, -this.piv[p].y, -this.piv[p].z));
            // (ci/polish1: SITTING — core/people.js lowers the body + the arms 0.35 into the seat and left the legs at their
            //  standing hips, a pose made for legs without knees: with knees the thighs came out of her chest and her feet
            //  hung in the air. The drawn legs sit down with her; the Leg_L / Leg_R nodes features read are untouched.)
            if (i >= 3 && this.low > 0) M[i].premultiply(_m.makeTranslation(0, -this.low, 0));      // (this.low: on the way down / up, as far as the body is)
        });
        this.livelyFace();
        // knees: down when the thigh's forward (sitting); through a step while walking · elbows: a little, more as the arm comes forward
        const ang = n => { if (!n) return 0; _q.copy(n.userData.base).invert().multiply(n.quaternion); _e.setFromQuaternion(_q, "XYZ"); return _e.x; };
        const walking = Math.abs(this.phase - this.lastPhase) > 1e-4; this.lastPhase = this.phase;
        const c = Math.cos(this.phase), lL = ang(L.Leg_L), lR = ang(L.Leg_R), aL = ang(L.Arm_L), aR = ang(L.Arm_R);
        const knee = (x, side) => x < -0.9 || this.low > 0 ? Math.max(0.04, Math.min(1.45, -x)) :          // (sitting down: the shin stays upright all the way)
            walking ? 0.04 + 0.6 * Math.max(0, side * c) : 0.04;
        const elbow = x => Math.min(0.7, 0.12 + (walking ? 0.16 : 0) + 0.3 * Math.max(0, -x));
        const H = this.hand;          // (an arm held out to a point is straight: the hand is where it's said to be)
        this.U.uB.value.set(knee(lL, -1), knee(lR, 1), elbow(aL) * (H && H.left ? 1 - H.w : 1), elbow(aR) * (H && !H.left ? 1 - H.w : 1));
        // the skirt's turn: what BOTH thighs do (apart mid-stride = none), and the lesser knee
        this.U.uS.value.set(lL < 0 && lR < 0 ? Math.max(lL, lR) : lL > 0 && lR > 0 ? Math.min(lL, lR) : 0, Math.min(this.U.uB.value.x, this.U.uB.value.y), this.low);
    }
}

/** spawnPerson's factory, for a non-Lulu key → a skinned townsperson, or null (today's person). */
export function npcFactory(key, template, { colors = null, scale = 1 } = {}) {
    if (!template) return null;
    if (NPC.force === false) return null;
    if (NPC.force !== true && !townSkinWanted()) return null;
    const tier = ctx.gfx ? ctx.gfx.tier : "high";
    prune();
    const cap = NPC.cap[tier] ?? 0; if (NPC.live.size >= cap && (!cap || onShow() >= cap)) { NPC.fallback++; return null; }
    if (!skinnable(template) || !skinWorks(ctx.renderer, ctx.camera) || !npcWorks()) return null;
    let by = BAKES.get(template); if (!by) BAKES.set(template, by = new Map());
    const ck = colors ? JSON.stringify(colors) : "";
    let B = by.get(ck);
    if (!B) { try { B = bakeSkin(template, colors); } catch (e) { return null; } by.set(ck, B); B.by = by; B.ck = ck; B.users = 0; }
    if (!(B.users > 0)) wake(B);
    if (!B.sphere) {          // padded once per bake (the geometry is shared, so every copy culls with it)
        if (!B.geo.boundingSphere) B.geo.computeBoundingSphere();
        B.geo.boundingSphere.radius += NPC.pad; B.sphere = true;
    }
    const p = new NpcPerson(template, B, scale);
    B.users = (B.users || 0) + 1; p.bake = B;
    NPC.live.add(p); NPC.spawned++;
    return p;
}
// (a bake's far geometries, made the first time someone of it is that far — with the full one's padded culling sphere)
function tierGeo(B, k) {
    if (B[k]) return B[k];
    const g = k === "mid" ? thinSkin(B.geo, FAR.cell, FAR.nq) : thinSkin(B.geo, NPC.lod.cell, 0);
    g.boundingSphere = B.geo.boundingSphere ? B.geo.boundingSphere.clone() : null;
    return (B[k] = g);
}
const _w = new THREE.Vector3();
function lod(p) {
    const mesh = p.obj.children[0], B = p.bake;
    if (!mesh || mesh.name !== "NpcSkin" || !B) return;
    let k = "geo";
    let r = p.obj; while (r.parent) r = r.parent;
    // (the world only: a room / a set is small — and a far copy made there per visit would pile up, roomperf)
    if (FAR.on() && r === ctx.scene) {
        const cam = ctx.camera;
        const d = cam ? p.obj.getWorldPosition(_w).distanceTo(cam.position) : 0;
        // (a step of hysteresis so nobody flickers on the line)
        const was = p.tier || "geo", h = 1.5;
        k = d > NPC.lod.far + (was === "far" ? -h : h) ? "far" : d > NPC.lod.mid + (was === "geo" ? h : -h) ? "mid" : "geo";
    }
    if (k === (p.tier || "geo")) return;
    if (k !== "geo" && !B[k]) { if (!THINNING.may()) return; THINNING.spend(() => tierGeo(B, k)); }          // (a street she just came to: a few figures a frame, the full one till then)
    p.tier = k;
    mesh.geometry = k === "geo" ? B.geo : tierGeo(B, k);
    NPC.lod.swaps++;
}
/** index.js' prerender hook. */
const THINNING = new FrameTime(3);
export function npcHandOff() {
    THINNING.frame();
    for (const p of NPC.live) {
        // (out of every scene that's drawn — the town she left, a cameo put away: kept ~1 s once it's been shown, ~10 s if
        //  it was just spawned and not added yet — then it no longer counts; it comes back the moment it's updated in a scene)
        if (inDeadScene(p.obj)) { drop(p); continue; }
        if (!drawn(p.obj)) { if (++p.gone > (p.shown ? 30 : 300)) drop(p); continue; }
        p.gone = 0; p.shown = true;
        try { p.handOff(); lod(p); } catch (e) { console.error("[lulu] npc", e); NPC.live.delete(p); }
    }
}
// does ITS shader build here? (once; any error → today's people)
let works = null;
function npcWorks() {
    if (works !== null) return works;
    works = false;
    try {
        const R = ctx.renderer, U = uniforms();
        const g = new THREE.BoxGeometry(0.1, 0.1, 0.1), n = g.attributes.position.count;
        g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
        g.setAttribute("sp", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
        g.setAttribute("pv", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
        const m = new THREE.MeshStandardMaterial({ vertexColors: true }); hook(m, U, true);
        const probe = new THREE.Mesh(g, m); probe.receiveShadow = true;
        R.compile(probe, ctx.camera || new THREE.PerspectiveCamera(), ctx.scene || new THREE.Scene());      // (in the world's light: the shader they are drawn with)
        const progs = R.properties.get(m).programs, gl = R.getContext();
        let ok = !!(progs && progs.size);
        if (progs) for (const pr of progs.values()) { pr.getUniforms(); if ((pr.diagnostics && pr.diagnostics.runnable === false) || !gl.getProgramParameter(pr.program, gl.LINK_STATUS)) ok = false; }
        g.dispose(); freeMaterial(m);
        works = ok;
    } catch (e) { console.warn("[lulu] skinned townspeople off:", e); works = false; }
    return works;
}
