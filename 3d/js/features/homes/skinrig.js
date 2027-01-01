// features/homes — THE SKINNED CROWD RIG (ci/animate, the owner: "More animation… anything that doesn't have animation
// should be added"). The town's walking people (lib_people templates: Body + Arm_L/R + Leg_L/R) get KNEES and ELBOWS
// and a body that bends — and cost FEWER draw calls than before: a whole template is ONE InstancedMesh (the old Rig
// is one per part, ~6), skinned in the vertex shader.
//
// How: the template is baked once, in its root frame, into one geometry that knows for every vertex which limb it
// belongs to, that limb's pivot (shoulder / hip / the body's own origin) and, below the elbow / knee, how much it
// follows the lower limb (the joint's height under the pivot + a 0..1 weight that blends over a band around the joint —
// a soft elbow, not a hinge). Each drawn person sets a few angles per frame (the same ones
// crowd.js's poseRig always computed — arms forward / out, legs, the body's lean, the bob — plus the knee and elbow
// bends), as instanced attributes; the shader turns its limbs. No skeleton, no animation clip, no per-person CPU
// skinning: a hundred people cost what one does on the CPU.
//
// Same API as rig.js's Rig (begin / add / end / dispose / group / tris) + posePerson(i, root, angles) → the right
// arm's frame (for a held prop, as Rig.pose's matrix was). MEDIUM + HIGH only — LOW keeps the old Rig exactly.
import * as THREE from "three";
import { LAP_GLSL, BARE, clothH, clothT } from "../../core/lap.js";
import { ctx } from "../../core/ctx.js";
import { Groups } from "../../core/groups.js";
import { cullCopies } from "../../core/instcull.js";
import { needs } from "../../core/ahead.js";

const PARTS = { Body: 0, Arm_L: 1, Arm_R: 2, Leg_L: 3, Leg_R: 4 };
/** THE TOWNSPEOPLE'S SWITCH (the crowd here + people spawned one by one, features/lulu/npc.js): ON by default since the
 *  owner's yes (2026-12-04, after 3d/docs/qa/crowd-skin.mp4). Off: ?townskin=0 · ?crowdskin=0 · ?look=0 (the animated
 *  Lulu's kill switch turns these off too). The budget by graphics level is the callers' (crowd.js › skinOn: MEDIUM +
 *  HIGH, the near ring only — LOW's crowd is today's instanced Rig · npc.js › NPC.cap: every level, one draw a person). */
export const TOWNSKIN = { DEFAULT: true };
export function townSkinWanted() {
    const Q = new URLSearchParams(location.search);
    if (Q.get("look") === "0" || Q.get("townskin") === "0" || Q.get("crowdskin") === "0") return false;
    return Q.get("crowdskin") === "1" || Q.get("townskin") === "1" || TOWNSKIN.DEFAULT;
}
export const NECK = 0.03;       // (m above the shoulders: where a head's turn begins)
const SLOT = { Top: 1, Bottom: 2, Hair: 3, Eye: 4, EyeShine: 4, Mouth: 5 };          // (4, 5: a face that blinks and speaks — pv.w = the height it closes round)
let MAT = null;
/** The street's clock for its blinking eyes (ci/glowup6): crowd.js moves it on. Each by the colours they wear, so nobody blinks in step. */
export const BLINK = { value: 5 };
/** The one material every skinned crowd template shares (vertex colours + per-instance slot colours + the limb turns). */
export function skinMaterial() {
    if (MAT) return MAT;
    MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
    MAT.onBeforeCompile = sh => {
        sh.uniforms.uBlink = BLINK;
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", `#include <common>
uniform float uBlink; attribute vec3 sp; attribute vec4 pv; attribute vec3 iTop; attribute vec3 iBot; attribute vec4 iHair;
attribute vec4 iA; attribute vec4 iB; attribute vec4 iC;
mat3 skRY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 skRX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 skRZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }${LAP_GLSL}`)
            .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
mat3 skR = mat3(1.0); vec3 skT = position;
int skPt = int(sp.y + 0.5); vec3 piv = pv.xyz; float skW = sp.z; vec3 skJ = vec3(0.0, pv.w, 0.0);
if (skPt >= 1 && skPt <= 4) {
    bool skArm = skPt <= 2, skLeft = (skPt == 1 || skPt == 3);
    float skA = skArm ? (skLeft ? iA.x : iA.z) : (skLeft ? iB.x : iB.y);
    float skAz = skArm ? (skLeft ? iA.y : iA.w) : 0.0;
    float skLo = skArm ? -(skLeft ? iC.z : iC.w) : (skLeft ? iC.x : iC.y);
    vec3 skP = position - piv;
    if (sp.y > float(skPt) + 0.1) skP = lapThigh(skP, pv.w, skW, max(iB.x, iB.y));          // (her thighs, under a skirt: core/lap.js)
    mat3 skL = skRX(skLo);
    if (skW > 0.0) skP = mix(skP, skL * (skP - skJ) + skJ, skW);
    mat3 skM = skRX(skA) * skRZ(skAz);
    // (ci/polish1: someone SITTING — the body down in the seat — sits on her legs' hips too: the thighs came out of her chest)
    skT = skM * skP + piv + vec3(0.0, skArm ? iB.w : (iB.w < -0.2 ? iB.w : 0.0), 0.0);
    skR = skW > 0.5 ? skM * skL : skM;
} else if (skPt == 0) {
    // (the head: above the neck a Body vertex turns with iHair.w as well — bakeSkin gives it its share in sp.z)
    skR = skRX(iB.z); mat3 skH = skRY(iHair.w * skW); vec3 skF = position;
    if (sp.x > 3.5 && sp.x < 4.5) { float q = fract(dot(iTop, vec3(12.9, 78.2, 37.7)) + dot(iBot, vec3(39.3, 11.1, 83.2)) + dot(iHair.xyz, vec3(7.7, 23.4, 61.9))), u = mod(uBlink + q * 9.0, 2.4 + q * 2.5); if (u < 0.15) skF.y = mix(pv.w, skF.y, max(0.12, abs(u / 0.075 - 1.0))); }
    skT = skR * (skH * (skF - piv)) + piv + vec3(0.0, iB.w, 0.0);
    skR = skR * skH;
} else if (skPt == 6) {
    // a skirt / a long coat (bakeSkin › drape): it hangs from the body and goes where BOTH legs go — over the lap of
    // someone sitting, down from the knees; standing or mid-stride (the legs apart) it is exactly the model's
    float skA = (iB.x < 0.0 && iB.y < 0.0) ? max(iB.x, iB.y) : ((iB.x > 0.0 && iB.y > 0.0) ? min(iB.x, iB.y) : 0.0);
    mat3 skC; vec3 skP = lapCloth(position, vec3(0.0, pv.y, pv.z), pv.w, clamp((sp.y - 6.0) / 0.4, 0.0, 1.0), skW, skA, min(iC.x, iC.y), skC);
    vec3 skBp = vec3(0.0, pv.x, 0.0);
    skR = skRX(iB.z * (1.0 - clamp(-skA / 1.4, 0.0, 1.0) * clamp((sp.y - 6.0) / 0.4, 0.0, 1.0)));          // (the lap stays with her hips when she leans)
    skT = skR * (skP - skBp) + skBp + vec3(0.0, iB.w, 0.0);
    skR = skR * skC;
}
objectNormal = skR * objectNormal;`)
            .replace("#include <begin_vertex>", "vec3 transformed = skT;")
            .replace("#include <color_vertex>", "#include <color_vertex>\n#ifdef USE_COLOR\nif (sp.x > 0.5 && sp.x < 3.5) vColor.xyz = sp.x < 1.5 ? iTop : (sp.x < 2.5 ? iBot : iHair.xyz);\n#endif");
    };
    MAT.customProgramCacheKey = () => "homesCrowdSkin10";
    return MAT;
}

const _v = new THREE.Vector3(), _n3 = new THREE.Matrix3(), _c = new THREE.Color(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(),
    _q = new THREE.Quaternion(), _e = new THREE.Euler(), _one = new THREE.Vector3(1, 1, 1), _I = new THREE.Matrix4();
const near = (m, eps = 1e-3) => m.elements.every((x, k) => Math.abs(x - _I.elements[k]) < eps);

/** Can this template be skinned here? (its five parts found, each unturned + unscaled in the root's frame) */
export function skinnable(template) {
    try { return !!plan(template); } catch (e) { return false; }
}
function plan(template) {
    template.updateMatrixWorld(true);
    const rootInv = template.matrixWorld.clone().invert(), nodes = {};
    for (const p in PARTS) {
        let found = null;
        template.traverse(o => { if (!found && o.name && o.name.startsWith(p) && o !== template) found = o; });
        if (!found) return null;
        // the part's frame relative to the root: a pure translation (lib_people builds them that way)
        _m.multiplyMatrices(rootInv, found.matrixWorld);
        const t = new THREE.Vector3().setFromMatrixPosition(_m);
        _m2.makeTranslation(-t.x, -t.y, -t.z).multiply(_m);
        if (!near(_m2)) return null;
        nodes[p] = { node: found, piv: t };
    }
    return { rootInv, nodes };
}

/** Every triangle that crosses the height y (root frame) cut along it, positions + normals interpolated → a plain
 *  { attributes, index } the bake reads (the model's own geometry is left alone); the same g when nothing crosses. */
function cutTube(g, m, y) {
    const P = g.attributes.position, N = g.attributes.normal, n = P.count, T = g.index ? g.index.count : n, h = new Float32Array(n);
    for (let i = 0; i < n; i++) h[i] = _v.fromBufferAttribute(P, i).applyMatrix4(m).y - y;
    const at = j => (g.index ? g.index.getX(j) : j), pos = [], nor = [], idx = [], cut = new Map();
    const mid = (a, b) => {          // (one new vertex an edge, shared by the triangles either side)
        const k = a < b ? a * n + b : b * n + a; let v = cut.get(k);
        if (v == null) {
            const u = h[a] / (h[a] - h[b]); v = n + cut.size; cut.set(k, v);
            pos.push(P.getX(a) + (P.getX(b) - P.getX(a)) * u, P.getY(a) + (P.getY(b) - P.getY(a)) * u, P.getZ(a) + (P.getZ(b) - P.getZ(a)) * u);
            if (N) nor.push(N.getX(a) + (N.getX(b) - N.getX(a)) * u, N.getY(a) + (N.getY(b) - N.getY(a)) * u, N.getZ(a) + (N.getZ(b) - N.getZ(a)) * u);
        }
        return v;
    };
    for (let j = 0; j < T; j += 3) {
        let a = at(j), b = at(j + 1), c = at(j + 2);
        const sa = Math.sign(h[a]), sb = Math.sign(h[b]), sc = Math.sign(h[c]);
        if (sa * sb >= 0 && sb * sc >= 0 && sa * sc >= 0) { idx.push(a, b, c); continue; }
        if (sa === 0 || sb === 0 || sc === 0) {          // (one corner on the line: two triangles)
            while (h[a] !== 0) { const q = a; a = b; b = c; c = q; }
            const v = mid(b, c); idx.push(a, b, v, a, v, c); continue;
        }
        while (Math.sign(h[b]) !== Math.sign(h[c])) { const q = a; a = b; b = c; c = q; }          // (a: alone on its side)
        const u = mid(a, b), v = mid(a, c); idx.push(a, u, v, u, b, c, u, c, v);
    }
    if (!cut.size) return g;
    const cat = (A, more) => { const o = new Float32Array(n * 3 + more.length); for (let i = 0; i < n; i++) { o[i * 3] = A.getX(i); o[i * 3 + 1] = A.getY(i); o[i * 3 + 2] = A.getZ(i); } o.set(more, n * 3); return new THREE.BufferAttribute(o, 3); };
    return { attributes: { position: cat(P, pos), normal: N ? cat(N, nor) : undefined }, index: new THREE.BufferAttribute(new Uint32Array(idx), 1) };
}

/** Bake a lib_people template for skinning, in its root's frame: { geo (position, normal, color, sp, pv, index), joint,
 *  nodes ({part: {node, piv}}), tris }. `colors` ({material name: hex}) recolours as it bakes (spawnPerson's colours). */
export function bakeSkin(template, colors = null) {
        const P = plan(template);
        if (!P) throw new Error("bakeSkin: template can't be skinned");
        const { rootInv, nodes } = P, out = { nodes, joint: {} };
        const owner = mesh => { let o = mesh; while (o && o !== template) { for (const p in nodes) if (nodes[p].node === o) return p; o = o.parent; } return null; };
        const list = [];
        template.traverse(o => { if (o.isMesh) list.push({ mesh: o, p: owner(o), m: rootInv.clone().multiply(o.matrixWorld) }); });
        // each limb's lowest point (root frame) → its length → the elbow / knee halfway down
        const low = {};
        for (const { mesh, p, m } of list) {
            if (!p || p === "Body") continue;
            const pos = mesh.geometry.attributes.position;
            for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(m); low[p] = Math.min(low[p] ?? 1e9, _v.y); }
        }
        out.joint = {};
        for (const p of ["Arm_L", "Arm_R", "Leg_L", "Leg_R"]) {
            const len = Math.max(0.05, nodes[p].piv.y - (low[p] ?? nodes[p].piv.y - 0.6));
            out.joint[p] = { y: -len * (p.startsWith("Arm") ? 0.47 : 0.5), len };   // (relative to the pivot)
        }
        // ci/glowup3 — A KNEE TO BEND: a trouser leg is a tube with a ring at each end, so a bent knee came out as one straight
        // stick from the hip to the shoe. Two rings round the knee (cutTube) give it a thigh and a shin, sitting and walking.
        for (const it of list) if (it.p && it.p.startsWith("Leg")) { const J = out.joint[it.p], y = nodes[it.p].piv.y + J.y, b = J.len * 0.16 * 0.7; it.geo = cutTube(cutTube(it.mesh.geometry, it.m, y - b), it.m, y + b); }
        // ci/polish1 — THE DRAPE: a Body mesh that hangs well below the hips (a skirt, a dress, a long coat) can't stay a
        // stiff cone when she sits (it read as a tub she sat IN). Its vertices become part 6: pv = (the body's pivot y, the
        // hips' y, z, the knee's height below them), sp.y = 6 + 0.4 × how much a vertex follows the thighs (0 at the
        // waist → 1 from a hand under the hips), sp.z = how much it follows the shins. The shaders bend it with the legs.
        const hipY = (nodes.Leg_L.piv.y + nodes.Leg_R.piv.y) / 2, hipZ = (nodes.Leg_L.piv.z + nodes.Leg_R.piv.z) / 2;
        const legLen = (out.joint.Leg_L.len + out.joint.Leg_R.len) / 2, kneeY = (out.joint.Leg_L.y + out.joint.Leg_R.y) / 2, bp = nodes.Body.piv;
        const bare = list.some(it => it.p && it.p.startsWith("Leg") && BARE.test([].concat(it.mesh.material)[0].name));
        const drapeOk = Math.abs(bp.x) < 0.02 && Math.abs(bp.z) < 0.02;
        for (const it of list) {
            if (it.p !== "Body" || !drapeOk) continue;
            const pos = it.mesh.geometry.attributes.position; let lo = 1e9, hi = -1e9;
            for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(it.m); lo = Math.min(lo, _v.y); hi = Math.max(hi, _v.y); }
            it.drape = lo < hipY - legLen * 0.3 && hi < hipY + legLen * 0.75;       // (hangs low, and isn't the whole figure)
            // (an apron goes with the skirt it lies on — onto the lap)
            const mat = Array.isArray(it.mesh.material) ? it.mesh.material[0] : it.mesh.material;
            if (mat && mat.name === "Apron" && lo < hipY) it.drape = true;
            // (a dress in one piece — the bride's, the detective's — has no ring at the knee: cut one, or the lap can't end there)
            if (it.drape && bare && lo < hipY + kneeY) { let ring = false; for (let i = 0; i < pos.count && !ring; i++) ring = Math.abs(_v.fromBufferAttribute(pos, i).applyMatrix4(it.m).y - hipY - kneeY) < 0.03; if (!ring) it.geo = cutTube(cutTube(it.mesh.geometry, it.m, hipY + kneeY), it.m, hipY - 0.12); }
            if (it.drape) out.drape = true;
            if (it.drape && lo < hipY + kneeY && bare) out.skirt = true;          // (a skirt over the knees: the thighs under it can fold away, core/lap.js)
        }
        // bake: position, normal, color, slot, part, piv, bend
        let nv = 0, ni = 0;
        for (const { mesh, geo } of list) { const g = geo || mesh.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
        // (attributes are scarce — WebGL guarantees 16, the instance matrix takes 4: sp = slot, part, bend weight ·
        //  pv = the limb's pivot + its joint's height below it)
        const POS = new Float32Array(nv * 3), NOR = new Float32Array(nv * 3), COL = new Float32Array(nv * 3), SP = new Float32Array(nv * 3), PV = new Float32Array(nv * 4);
        const IDX = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
        let ov = 0, oi = 0; const neckY = (nodes.Arm_L.piv.y + nodes.Arm_R.piv.y) / 2 + NECK;
        for (const { mesh, p, m, drape, geo } of list) {
            const g = geo || mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, n = pos.count;
            const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
            _c.copy(mat.color || _c.set(1, 1, 1));
            if (colors && colors[mat.name]) _c.set(colors[mat.name]);
            const part = p ? PARTS[p] : 5, piv = p ? nodes[p].piv : null, J = p && out.joint[p];
            let slot = SLOT[mat.name] || 0, mid = 0;
            if (slot > 3) { if (part !== 0 || drape) slot = 0; else { let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { const y = _v.fromBufferAttribute(pos, i).applyMatrix4(m).y; lo = Math.min(lo, y); hi = Math.max(hi, y); } if (mat.name === "EyeShine" && out.eyeY) mid = out.eyeY; else mid = (lo + hi) / 2; if (mat.name === "Eye") out.eyeY = mid; if (hi - lo > 0.2) slot = 0; } }
            _n3.getNormalMatrix(m);
            for (let i = 0; i < n; i++) {
                const k = ov + i;
                _v.fromBufferAttribute(pos, i).applyMatrix4(m);
                POS[k * 3] = _v.x; POS[k * 3 + 1] = _v.y; POS[k * 3 + 2] = _v.z;
                if (J) {   // below the joint follows the lower limb, blended over ±16 % of the limb's length
                    const rel = _v.y - piv.y, band = J.len * 0.16;
                    const t = Math.min(1, Math.max(0, (J.y - rel) / (2 * band) + 0.5));
                    PV[k * 4 + 3] = J.y; SP[k * 3 + 2] = t * t * (3 - 2 * t);
                }
                if (piv) { PV[k * 4] = piv.x; PV[k * 4 + 1] = piv.y; PV[k * 4 + 2] = piv.z; }
                if (nor) { _v.fromBufferAttribute(nor, i).applyMatrix3(_n3).normalize(); NOR[k * 3] = _v.x; NOR[k * 3 + 1] = _v.y; NOR[k * 3 + 2] = _v.z; }
                if (p === "Body" && !drape) { const h = Math.min(1, Math.max(0, (POS[k * 3 + 1] - neckY) / 0.09)); SP[k * 3 + 2] = h * h * (3 - 2 * h); }      // (the head's share of a turn: none at the shoulders, all from the chin up)
                if (slot > 3) PV[k * 4 + 3] = mid;
                COL[k * 3] = _c.r; COL[k * 3 + 1] = _c.g; COL[k * 3 + 2] = _c.b;
                SP[k * 3] = slot; SP[k * 3 + 1] = part + (out.skirt && (part === 3 || part === 4) ? 0.2 : 0);
                if (drape) {
                    const y = POS[k * 3 + 1], rel = y - hipY;
                    // (t: nothing above the knee, all of it from just under — models.js › aLineSkirts puts a ring AT the knee:
                    //  the lap lies flat to it and the cloth below falls from it)
                    SP[k * 3 + 1] = 6 + 0.4 * clothH(rel); SP[k * 3 + 2] = clothT(rel, kneeY);
                    PV[k * 4] = bp.y; PV[k * 4 + 1] = hipY; PV[k * 4 + 2] = hipZ; PV[k * 4 + 3] = kneeY;
                }
            }
            if (g.index) for (let j = 0; j < g.index.count; j++) IDX[oi + j] = g.index.getX(j) + ov;
            else for (let j = 0; j < n; j++) IDX[oi + j] = ov + j;
            oi += g.index ? g.index.count : n;
            ov += n;
        }
        const geo = out.geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(POS, 3));
        geo.setAttribute("normal", new THREE.BufferAttribute(NOR, 3));
        geo.setAttribute("color", new THREE.BufferAttribute(COL, 3));
        geo.setAttribute("sp", new THREE.BufferAttribute(SP, 3));
        geo.setAttribute("pv", new THREE.BufferAttribute(PV, 4));
        geo.setIndex(new THREE.BufferAttribute(IDX, 1));
        geo.computeBoundingSphere();
        out.tris = IDX.length / 3;
        return out;
}

// (read once: it is asked for every person every frame)
const MID = !(typeof location !== "undefined" && /[?&]crowdmid=0\b/.test(location.search));
/** 🔭 the far figure's numbers: from `at` m (± each person's own `stag`, so they don't all switch on one line), on a
 *  `cell`-m grid, normals bucketed by `nq` (0 = any way). Off: ?crowdmid=0. */
export const FAR = { at: 15, stag: 2, cell: 0.05, nq: 0.7, medium: { cell: 0.055, nq: 0.5 }, low: { cell: 0.075, nq: 0.5 }, force: null,
    on() { return this.force != null ? this.force : MID; } };

/** 🔭 THE FAR FIGURE (ci/insides, the coordinator: "a cheaper far rig for the crowd … WITHOUT removing anyone"): the same
 *  baked figure with its vertices snapped to a `cell`-metre grid — the corners that land in one cell become one, the
 *  triangles that collapse go. Vertices only merge when they're the same limb, the same colour slot, the same bend
 *  band, the same baked colour and face roughly the same way, so the far one keeps its outline, its colours, its hard
 *  edges and every pose the shader gives it (sp / pv carry over). From ~15 m a 4 cm cell is under a couple of pixels.
 *  → a new BufferGeometry (position, normal, color, sp, pv, index). */
export function thinSkin(geo, cell = 0.04, nq = 1.4) {
    const A = geo.attributes, P = A.position.array, N = A.normal.array, Cc = A.color.array, S = A.sp.array, V = A.pv.array, n = A.position.count;
    const G = new Groups(12, n), K = G.k, of = new Int32Array(n);
    const acc = [];         // per cluster: [count, px, py, pz, nx, ny, nz, r, g, b, i0 (first vertex: sp / pv)]
    for (let i = 0; i < n; i++) {
        const j = i * 3;
        K[0] = Math.floor(P[j] / cell); K[1] = Math.floor(P[j + 1] / cell); K[2] = Math.floor(P[j + 2] / cell);
        K[3] = S[j]; K[4] = Math.round(S[j + 1] * 10); K[5] = Math.round(S[j + 2] * 4);
        K[6] = Math.round(Cc[j] * 12); K[7] = Math.round(Cc[j + 1] * 12); K[8] = Math.round(Cc[j + 2] * 12);
        K[9] = Math.round(N[j] * nq); K[10] = Math.round(N[j + 1] * nq); K[11] = Math.round(N[j + 2] * nq);
        const was = G.n, c = G.id(); if (G.n > was) acc.push([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, i]);
        const a = acc[c]; of[i] = c; a[0]++;
        for (let q = 0; q < 3; q++) { a[1 + q] += P[j + q]; a[4 + q] += N[j + q]; a[7 + q] += Cc[j + q]; }
    }
    const m = acc.length, POS = new Float32Array(m * 3), NOR = new Float32Array(m * 3), COL = new Float32Array(m * 3), SP = new Float32Array(m * 3), PV = new Float32Array(m * 4);
    acc.forEach((a, c) => {
        const i0 = a[10], l = Math.hypot(a[4], a[5], a[6]) || 1;
        for (let j = 0; j < 3; j++) { POS[c * 3 + j] = a[1 + j] / a[0]; NOR[c * 3 + j] = a[4 + j] / l; COL[c * 3 + j] = a[7 + j] / a[0]; SP[c * 3 + j] = S[i0 * 3 + j]; }
        for (let j = 0; j < 4; j++) PV[c * 4 + j] = V[i0 * 4 + j];
    });
    const I = geo.index.array, out = [], seen = new Set();
    for (let t = 0; t < I.length; t += 3) {
        const a = of[I[t]], b = of[I[t + 1]], c = of[I[t + 2]];
        if (a === b || b === c || a === c) continue;
        const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = lo * m * m + (a + b + c - lo - hi) * m + hi;
        if (seen.has(k)) continue;
        seen.add(k); out.push(a, b, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(POS, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(NOR, 3));
    g.setAttribute("color", new THREE.BufferAttribute(COL, 3));
    g.setAttribute("sp", new THREE.BufferAttribute(SP, 3));
    g.setAttribute("pv", new THREE.BufferAttribute(PV, 4));
    g.setIndex(new THREE.BufferAttribute(m > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1));
    g.computeBoundingSphere();
    return g;
}

export class SkinRig {
    constructor(template, max, { name = "skin", far = false, tier = "" } = {}) {
        const B = bakeSkin(template);
        this.max = max;
        this.skinned = true;
        this.group = new THREE.Group();
        this.group.name = "HomesSkin:" + name;
        const nodes = B.nodes, geo = this.geo = B.geo;
        this.joint = B.joint;

        this.tris = B.tris;
        for (const [nm, size] of [["iTop", 3], ["iBot", 3], ["iHair", 4], ["iA", 4], ["iB", 4], ["iC", 4]]) {
            const a = new THREE.InstancedBufferAttribute(new Float32Array(max * size), size); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(nm, a);
        }
        const im = this.im = new THREE.InstancedMesh(geo, skinMaterial(), max);
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.count = 0;
        im.name = name + ":skin"; cullCopies(im, { pad: 0.6 });
        this.group.add(im);
        this.pivR = nodes.Arm_R.piv.clone();
        this.parts = { skin: { im, geo } };     // (crowd.js reads rig.parts._rest — none here)
        this.list = [this.parts.skin];
        this.n = 0;
        this.owners = new Array(max).fill(null);
        this.dirtyColor = false;
        // 🔭 the far figure (thinSkin): its own pool of the same size, one more draw call only while someone's in it.
        // add(owner, colors, true) → an index ≥ max (posePerson / still take it as is). ?crowdmid=0 turns it off.
        this.mid = null;
        if (far && FAR.on()) {
            const K = FAR[tier] && FAR[tier].cell ? FAR[tier] : FAR, mg = thinSkin(geo, K.cell, K.nq);
            for (const [nm, size] of [["iTop", 3], ["iBot", 3], ["iHair", 4], ["iA", 4], ["iB", 4], ["iC", 4]]) {
                const a = new THREE.InstancedBufferAttribute(new Float32Array(max * size), size); a.setUsage(THREE.DynamicDrawUsage); mg.setAttribute(nm, a);
            }
            const mi = new THREE.InstancedMesh(mg, skinMaterial(), max);
            mi.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            mi.frustumCulled = false; mi.castShadow = false; mi.receiveShadow = true; mi.count = 0; mi.visible = false;
            mi.name = name + ":skinFar"; cullCopies(mi, { pad: 0.6 });
            this.group.add(mi);
            this.mid = { im: mi, geo: mg, n: 0, owners: new Array(max).fill(null), dirty: false, tris: mg.index.count / 3 };
        }
    }
    get midTris() { return this.mid ? this.mid.tris : this.tris; }
    get nMid() { return this.mid ? this.mid.n : 0; }
    begin() { this.n = 0; if (this.mid) this.mid.n = 0; }
    add(owner, colors, far = false) {
        const M = far && this.mid;
        if (M ? M.n >= this.max : this.n >= this.max) return -1;
        const i = M ? M.n++ : this.n++, own = M ? M.owners : this.owners;
        if (own[i] !== owner) {
            own[i] = owner;
            if (colors) { const a = (M ? M.geo : this.geo).attributes; a.iTop.setXYZ(i, colors.top.r, colors.top.g, colors.top.b); a.iBot.setXYZ(i, colors.bot.r, colors.bot.g, colors.bot.b); a.iHair.setXYZ(i, colors.hair.r, colors.hair.g, colors.hair.b); }
            if (M) M.dirty = true; else this.dirtyColor = true;
        }
        return M ? this.max + i : i;
    }
    /** One person: `root` (world) + the angles (radians; crowd.js's poseRig) → the right arm's frame (shoulder, turned, with
     *  the forearm's bend) for a prop held in the hand. a = { armL, armLz, armR, armRz, legL, legR, bodyX, bodyDy (the arms
     *  ride it too), kneeL, kneeR, elbowL, elbowR }. */
    posePerson(i, root, a) {
        const far = i >= this.max && this.mid;
        if (far) i -= this.max;
        const g = (far ? this.mid.geo : this.geo).attributes;
        g.iA.setXYZW(i, a.armL || 0, a.armLz || 0, a.armR || 0, a.armRz || 0);
        g.iB.setXYZW(i, a.legL || 0, a.legR || 0, a.bodyX || 0, a.bodyDy || 0);
        g.iC.setXYZW(i, a.kneeL || 0, a.kneeR || 0, a.elbowL || 0, a.elbowR || 0);
        g.iHair.setW(i, a.headY || 0);      // (the turn of her head rides with the hair's colour: a graphics card promises 16 attributes, and they are all taken)
        (far ? this.mid.im : this.im).setMatrixAt(i, root);
        // the right arm's frame: root · T(shoulder + dy) · R(armR, armRz) · [about the elbow] Rx(−elbowR)
        const J = this.joint.Arm_R.y;
        _m.compose(_v.set(this.pivR.x, this.pivR.y + (a.bodyDy || 0), this.pivR.z), _q.setFromEuler(_e.set(a.armR || 0, 0, a.armRz || 0, "XYZ")), _one);
        _m2.makeTranslation(0, J, 0).multiply(new THREE.Matrix4().makeRotationX(-(a.elbowR || 0))).multiply(new THREE.Matrix4().makeTranslation(0, -J, 0));
        return _m.premultiply(root).multiply(_m2);
    }
    still(i, root) { this.posePerson(i, root, {}); }
    end() {
        const im = this.im, g = this.geo.attributes;
        im.count = this.n; im.visible = this.n > 0;
        if (this.n) { im.instanceMatrix.needsUpdate = true; g.iA.needsUpdate = g.iB.needsUpdate = g.iC.needsUpdate = g.iHair.needsUpdate = true; }
        if (this.dirtyColor) { g.iTop.needsUpdate = g.iBot.needsUpdate = g.iHair.needsUpdate = true; this.dirtyColor = false; }
        const M = this.mid;
        if (M) {
            const mg = M.geo.attributes;
            M.im.count = M.n; M.im.visible = M.n > 0;
            if (M.n) { M.im.instanceMatrix.needsUpdate = true; mg.iA.needsUpdate = mg.iB.needsUpdate = mg.iC.needsUpdate = mg.iHair.needsUpdate = true; }
            if (M.dirty) { mg.iTop.needsUpdate = mg.iBot.needsUpdate = mg.iHair.needsUpdate = true; M.dirty = false; }
        }
    }
    dispose() { this.geo.dispose(); this.im.dispose(); if (this.mid) { this.mid.geo.dispose(); this.mid.im.dispose(); } if (this.group.parent) this.group.parent.remove(this.group); }
}

/** Somebody the size of a die, in the crowd's material: to try its shader with, and to draw it once. */
function nobody() {
    const g = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
    for (const [nm, size] of [["sp", 3], ["pv", 4]]) g.setAttribute(nm, new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * size), size));
    for (const [nm, size] of [["iTop", 3], ["iBot", 3], ["iHair", 4], ["iA", 4], ["iB", 4], ["iC", 4]]) g.setAttribute(nm, new THREE.InstancedBufferAttribute(new Float32Array(size), size));
    return new THREE.InstancedMesh(g, skinMaterial(), 1);
}
// (drawn once while the title stands there: it was built there, and the first woman far down the street brought its first draw with her — core/ahead.js)
needs("play", () => { if (!townSkinWanted()) return null; const im = nobody(); im.receiveShadow = true; return im; });
// ── does it work HERE? (the coordinator: "detect, don't assume — never a black or missing crowd") ──
// Compiles the skinned material once on a tiny instanced mesh and asks WebGL whether the program linked; any error →
// false, and crowd.js builds today's Rig. Cached per renderer.
let works = null;
export function skinWorks(renderer, camera) {
    if (works !== null) return works;
    works = false;
    try {
        if (!renderer || !renderer.compile) return works;
        const im = nobody(), g = im.geometry;
        im.receiveShadow = true;
        renderer.compile(im, camera || new THREE.PerspectiveCamera(), ctx.scene || new THREE.Scene());      // (in the world's light: the shader the crowd is drawn with, not one more)
        const progs = renderer.properties.get(skinMaterial()).programs;
        let ok = !!(progs && progs.size);
        if (progs) for (const p of progs.values()) {
            p.getUniforms();                                   // (three checks the shaders on first use)
            if (p.diagnostics && p.diagnostics.runnable === false) ok = false;
            const gl = renderer.getContext();
            if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) ok = false;
        }
        g.dispose(); im.dispose();
        works = ok;
    } catch (e) { console.warn("[homes] skinned crowd off:", e); works = false; }
    return works;
}
