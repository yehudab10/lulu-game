// features/homes — INSTANCED RIGS: a whole crowd of Blender people (or dogs, or props) in a handful of draw calls.
//
// A template (a lib_people person: Body + Arm_L/R + Leg_L/R, or a four-legged rig) is baked ONCE into one
// vertex-coloured geometry per moving part, in that part's own frame. Each part is ONE InstancedMesh, so a
// template is ~5 draw calls however many of it walk the town. Per-instance colours: materials named Top /
// Bottom / Hair (people) or Fur / Fur2 / Paint / Canopy (dogs, props) carry a vertex "slot" and the shared
// material's shader swaps in that instance's iTop / iBot / iHair colour. Each frame the crowd fills the rigs
// with only the instances that are drawn (begin → add… → end), so a far / hidden ped costs nothing on the GPU.
import * as THREE from "three";
import { cullCopies } from "../../core/instcull.js";
import { ctx } from "../../core/ctx.js";
import { LAP_GLSL, cloth, clothH, clothT, shinT } from "../../core/lap.js";

const SLOT = { Top: 1, Bottom: 2, Hair: 3, Fur: 1, Fur2: 2, Paint: 1, Canopy: 1, ScooterDeck: 1, BucketRed: 1, Balloon: 1, DeliveryGreen: 1 };
let MAT = null;
/** The one material every crowd rig shares (vertex colours + the per-instance slot colours; no shadows). */
export function crowdMaterial() {
    if (MAT) return MAT;
    MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
    MAT.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nattribute float slot;\nattribute vec3 iTop;\nattribute vec3 iBot;\nattribute vec3 iHair;\nattribute vec3 dr;\nattribute vec2 dk;\nattribute vec4 iSit;" + LAP_GLSL)
            // (ci/polish3 — THE DRAPE on LOW: a skirt's vertex (dr.x = how much it follows the thighs, 0 at the waist → 1 a
            //  hand under the hips; dr.yz = the hips' y, z in the body's frame) goes where her thighs go when she sits (iSit =
            //  their angle, < 0) — flatter, over the lap, instead of standing round them like a pipe the legs came out of.
            //  A geometry without dr / iSit reads 0: dogs, props, a standing figure — exactly as before)
            //  ci/polish3 round 2 — THE KNEE: legs that have a knee ring (models.js › aLineSkirts adds one to every townswoman's)
            //  carry dk = (how much a vertex follows the shin, the knee's height); seated, the shin swings back down from
            //  the knee by the thigh's angle (shins upright, feet under the knees), and the skirt below the knee falls with it
            .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nmat3 drR = mat3(1.0); vec3 drT = position;\nif (iSit.x < -0.01) {\nif (dr.x > 0.0) { drT = lapCloth(position, vec3(0.0, dr.y, dr.z), dk.y, dr.x, dk.x, iSit.x, -iSit.x, drR); float drW = dr.x * clamp(-iSit.x / 1.4, 0.0, 1.0); vec4 drQ = normalize(vec4(-iSit.yzw * drW, 1.0)); drT += 2.0 * cross(drQ.xyz, cross(drQ.xyz, drT) + drQ.w * drT); }\nelse if (dk.y < 0.0) { vec3 drJ = vec3(0.0, dk.y, 0.0); drR = lapRX(-iSit.x * dk.x); drT = drR * (lapThigh(position, dk.y, dk.x, iSit.x) - drJ) + drJ; }\nobjectNormal = drR * objectNormal; }")
            .replace("#include <begin_vertex>", "vec3 transformed = drT;")
            .replace("#include <color_vertex>", "#include <color_vertex>\n#ifdef USE_COLOR\nif (slot > 0.5) vColor.xyz = slot < 1.5 ? iTop : (slot < 2.5 ? iBot : iHair);\n#endif");
    };
    MAT.customProgramCacheKey = () => "homesCrowd5";
    return MAT;
}

const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _c = new THREE.Color();

/** Bake meshes (each with a matrix into the target frame) into ONE indexed geometry: position, normal, color, slot. */
function bakeMeshes(list) {
    let nv = 0, ni = 0;
    for (const { mesh } of list) { const g = mesh.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), S = new Float32Array(nv);
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let ov = 0, oi = 0;
    for (const { mesh, m } of list) {
        const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, n = pos.count;
        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        _c.copy(mat.color || _c.set(1, 1, 1));
        const slot = SLOT[mat.name] || 0;
        _n.getNormalMatrix(m);
        for (let i = 0; i < n; i++) {
            _v.fromBufferAttribute(pos, i).applyMatrix4(m);
            P[(ov + i) * 3] = _v.x; P[(ov + i) * 3 + 1] = _v.y; P[(ov + i) * 3 + 2] = _v.z;
            if (nor) { _v.fromBufferAttribute(nor, i).applyMatrix3(_n).normalize(); N[(ov + i) * 3] = _v.x; N[(ov + i) * 3 + 1] = _v.y; N[(ov + i) * 3 + 2] = _v.z; }
            C[(ov + i) * 3] = _c.r; C[(ov + i) * 3 + 1] = _c.g; C[(ov + i) * 3 + 2] = _c.b;
            S[ov + i] = slot;
        }
        if (g.index) for (let k = 0; k < g.index.count; k++) I[oi + k] = g.index.getX(k) + ov;
        else for (let k = 0; k < n; k++) I[oi + k] = ov + k;
        oi += g.index ? g.index.count : n;
        ov += n;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    out.setAttribute("color", new THREE.BufferAttribute(C, 3));
    out.setAttribute("slot", new THREE.BufferAttribute(S, 1));
    out.setIndex(new THREE.BufferAttribute(I, 1));
    out.computeBoundingSphere();
    return out;
}

/**
 * An instanced rig of `template` (a loaded model). parts: node names that move on their own (each is
 * posed every frame); everything else is baked into a static "rest" part. max: the most drawn at once.
 * rig.begin(); const i = rig.add(owner, colors); rig.pose(i, part, matrix) …; rig.end().
 */
export class Rig {
    constructor(template, parts, max, { name = "rig" } = {}) {
        this.max = max;
        this.group = new THREE.Group();
        this.group.name = "HomesRig:" + name;
        this.group.userData.fadeWhole = true;          // (in a room: the camera takes away a whole person, not the body out from between the arms and legs)
        template.updateMatrixWorld(true);
        const rootInv = template.matrixWorld.clone().invert();
        const nodes = {};
        for (const p of parts) {
            let found = null;
            template.traverse(o => { if (!found && o.name && o.name.startsWith(p) && o !== template) found = o; });
            if (found) nodes[p] = found;
        }
        const owner = mesh => { let o = mesh; while (o && o !== template) { for (const p in nodes) if (nodes[p] === o) return p; o = o.parent; } return "_rest"; };
        const lists = { _rest: [] };
        for (const p in nodes) lists[p] = [];
        template.traverse(o => {
            if (!o.isMesh) return;
            const p = owner(o);
            // into the part's own frame (or the template root's, for the rest)
            const frame = p === "_rest" ? rootInv : nodes[p].matrixWorld.clone().invert();
            lists[p].push({ mesh: o, m: frame.clone().multiply(o.matrixWorld) });
        });
        this.parts = {};
        this.tris = 0;
        // (ci/polish3 — the drape: a person's skirt / long coat in the Body part (hangs well below the hips, isn't the whole
        //  figure; an apron with it) gets dr per vertex; the crowd sets each seated person's thigh angle (sit()))
        const drape = this.drapeInfo = nodes.Body && nodes.Leg_L && nodes.Leg_R ? drapePlan(nodes, lists) : null;
        for (const p in lists) {
            if (!lists[p].length) continue;
            const geo = bakeMeshes(lists[p]);
            if (p === "Body" && drape) {
                const P = geo.attributes.position, DR = new Float32Array(P.count * 3);
                let k = 0;
                for (const it of lists.Body) {
                    const n = it.mesh.geometry.attributes.position.count;
                    if (drape.meshes.has(it.mesh)) for (let j = k; j < k + n; j++) {
                        DR[j * 3] = clothH(P.getY(j) - drape.hipY); DR[j * 3 + 1] = drape.hipY; DR[j * 3 + 2] = drape.hipZ;
                    }
                    k += n;
                }
                geo.setAttribute("dr", new THREE.BufferAttribute(DR, 3));
                if (drape.knee) {          // (the skirt below the knee falls with the shins: t = 1 from just under the knee ring)
                    const DK = new Float32Array(P.count * 2);
                    for (let j = 0; j < P.count; j++) { if (!(DR[j * 3] > 0)) continue; DK[j * 2] = clothT(P.getY(j) - drape.hipY, drape.kneeRel); DK[j * 2 + 1] = drape.kneeRel; }
                    geo.setAttribute("dk", new THREE.BufferAttribute(DK, 2));
                }
                const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute("iSit", a);
                this.drapeOn = true;
            }
            if ((p === "Leg_L" || p === "Leg_R") && drape && drape.knee) {
                // (below the knee follows the shin, blended over ±16 % of the leg round the knee ring — skinrig.js's band)
                const P = geo.attributes.position, DK = new Float32Array(P.count * 2);
                for (let j = 0; j < P.count; j++) { DK[j * 2] = shinT(P.getY(j), drape.kneeRel, drape.legLen); DK[j * 2 + 1] = drape.kneeRel; }
                geo.setAttribute("dk", new THREE.BufferAttribute(DK, 2));
                const a = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute("iSit", a);
                this.kneeOn = true;
            }
            this.tris += geo.index.count / 3;
            for (const nm of ["iTop", "iBot", "iHair"]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(nm, a); }
            const im = new THREE.InstancedMesh(geo, crowdMaterial(), max);
            im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            im.frustumCulled = false;
            im.castShadow = false; im.receiveShadow = true;
            im.count = 0;
            im.name = name + ":" + p; cullCopies(im, { pad: 0.5 });
            this.group.add(im);
            const node = nodes[p];
            const parentM = node ? rootInv.clone().multiply(node.parent.matrixWorld) : new THREE.Matrix4();
            this.parts[p] = { im, geo, parentM, pos: node ? node.position.clone() : new THREE.Vector3(), quat: node ? node.quaternion.clone() : new THREE.Quaternion(), scale: node ? node.scale.clone() : new THREE.Vector3(1, 1, 1) };
        }
        this.list = Object.values(this.parts);
        this.n = 0;
        this.owners = new Array(max).fill(null); this.down = new Float32Array(max); this.left = new Float32Array(max); this.turn = new Float32Array(max * 3);
        this.dirtyColor = false;
    }
    begin() { this.n = 0; }
    /** Claim the next instance for `owner` (its colours {top, bot, hair} as THREE.Color) → index, or -1 when full. */
    add(owner, colors) {
        if (this.n >= this.max) return -1;
        const i = this.n++;
        if (this.owners[i] !== owner) {
            this.owners[i] = owner;
            if (colors) for (const P of this.list) {
                const a = P.geo.attributes;
                a.iTop.setXYZ(i, colors.top.r, colors.top.g, colors.top.b);
                a.iBot.setXYZ(i, colors.bot.r, colors.bot.g, colors.bot.b);
                a.iHair.setXYZ(i, colors.hair.r, colors.hair.g, colors.hair.b);
            }
            this.dirtyColor = true;
        }
        return i;
    }
    /** A part's local transform: root matrix (world) × the part's parent frame × T(pos + dp) R(rest ∘ q). */
    pose(i, part, root, q = null, dp = null) {
        const P = this.parts[part];
        if (!P) return null;
        // 👗 whoever poses somebody sitting needn't say so: her thighs' angle is read off her legs (a skirt goes over her lap with them),
        // and legs that were given no way down go down with the body, as the skinned crowd's do (they came out of the chest)
        if (part === "Body") { this.down[i] = dp && dp.y < -0.2 ? dp.y : 0; const T = this.turn, w = q ? q.w || 1 : 1; T[i * 3] = q ? q.x / w : 0; T[i * 3 + 1] = q ? q.y / w : 0; T[i * 3 + 2] = q ? q.z / w : 0; }
        else if (part === "Leg_L" || part === "Leg_R") {
            const a = q ? 2 * Math.atan2(q.x, q.w) : 0; if (part === "Leg_L") this.left[i] = a; else this.sit(i, a < 0 && this.left[i] < 0 ? Math.max(a, this.left[i]) : 0);
            if (!dp && this.down[i]) dp = _dn.set(0, this.down[i], 0);
        }
        _v.copy(P.pos); if (dp) _v.add(dp);
        _q.copy(P.quat); if (q) _q.multiply(q);
        _m.compose(_v, _q, P.scale);
        _m2.multiplyMatrices(root, P.parentM).multiply(_m);
        P.im.setMatrixAt(i, _m2);
        return _m2;
    }
    /** (ci/polish3) Instance i's thigh angle for the skirt's drape (< 0 = forward, seated; 0 = none). */
    sit(i, a) {
        if (!this.drapeOn) return;
        for (const k of ["Body", "Leg_L", "Leg_R"]) {
            const at = this.parts[k] && this.parts[k].geo.attributes.iSit;
            if (at && at.getX(i) !== a) { at.setX(i, a); this.dirtySit = true; }
            if (k === "Body" && a) { const T = this.turn, j = i * 3; if (Math.abs(at.getY(i) - T[j]) + Math.abs(at.getZ(i) - T[j + 1]) + Math.abs(at.getW(i) - T[j + 2]) > 1e-4) { at.setXYZW(i, a, T[j], T[j + 1], T[j + 2]); this.dirtySit = true; } }          // (how she leans: her lap doesn't)
        }
    }
    /** (tests) the skirt as drawn for instance i, in the Body's frame: { front: its most forward point − the hips' z,
     *  thigh: the thighs' length, moved: the most any vertex moved }. The shader's own sums, on the CPU. */
    drapeAt(i) {
        const B = this.drapeOn && this.parts.Body, D = this.drapeInfo;
        if (!B) return null;
        const a = B.geo.attributes.iSit.getX(i), P = B.geo.attributes.position, R = B.geo.attributes.dr, K = B.geo.attributes.dk;
        let front = -1e9, moved = 0, low = 1e9;
        const v = new THREE.Vector3();
        for (let j = 0; j < P.count; j++) {
            const w = R.getX(j); if (!(w > 0)) continue;
            v.fromBufferAttribute(P, j);
            if (a < -0.01) cloth(v, null, D.hipY, D.hipZ, K ? K.getY(j) : 0, w, K ? K.getX(j) : 0, a, -a);
            const { y, z } = v; moved = Math.max(moved, Math.hypot(v.x - P.getX(j), y - P.getY(j), z - P.getZ(j)));
            front = Math.max(front, z - D.hipZ); low = Math.min(low, y - D.hipY);
        }
        return { a: +a.toFixed(2), knee: !!this.kneeOn, front: +front.toFixed(3), hem: +low.toFixed(3), thigh: +D.thigh.toFixed(3), moved: +moved.toFixed(5) };
    }
    /** Every part in its rest pose (props, a far / still figure). */
    still(i, root) { for (const k in this.parts) this.pose(i, k, root); }
    end() {
        for (const P of this.list) {
            P.im.count = this.n;
            P.im.visible = this.n > 0;
            if (this.n) P.im.instanceMatrix.needsUpdate = true;
            if (this.dirtyColor) for (const nm of ["iTop", "iBot", "iHair"]) P.geo.attributes[nm].needsUpdate = true;
        }
        if (this.dirtySit) for (const k of ["Body", "Leg_L", "Leg_R"]) { const at = this.parts[k] && this.parts[k].geo.attributes.iSit; if (at) at.needsUpdate = true; }
        this.dirtyColor = false; this.dirtySit = false;
    }
    dispose() { for (const P of this.list) { P.geo.dispose(); P.im.dispose(); } if (this.group.parent) this.group.parent.remove(this.group); }
}
const _q = new THREE.Quaternion(), _m2 = new THREE.Matrix4(), _dn = new THREE.Vector3();

/** (ci/polish3) Which Body meshes drape, and where the hips are in the Body's frame (the legs' pivots) → { meshes, hipY,
 *  hipZ, thigh } or null (the legs don't hang from a body without a turn / scale: nothing is draped). */
function drapePlan(nodes, lists) {
    const bInv = nodes.Body.matrixWorld.clone().invert(), hip = new THREE.Vector3(), t = new THREE.Vector3();
    let low = 1e9;
    for (const L of ["Leg_L", "Leg_R"]) {
        t.setFromMatrixPosition(_m.multiplyMatrices(bInv, nodes[L].matrixWorld)); hip.addScaledVector(t, 0.5);
        for (const it of lists[L] || []) { const pos = it.mesh.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(it.m); low = Math.min(low, _v.y); } }
    }
    const legLen = low < 1e8 ? -low : 0.8;          // (a leg's vertices are in its own frame: its pivot is y = 0)
    if (!(legLen > 0.2)) return null;
    // (a knee ring — vertices round half-way down both legs: models.js › aLineSkirts' knee, at low / 2)
    let knee = true;
    for (const L of ["Leg_L", "Leg_R"]) { let n = 0; for (const it of lists[L] || []) { const pos = it.mesh.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const y = _v.fromBufferAttribute(pos, i).applyMatrix4(it.m).y; if (y < -legLen * 0.45 && y > -legLen * 0.55) n++; } } if (n < 4) knee = false; }
    const meshes = new Set();
    for (const it of lists.Body || []) {
        const pos = it.mesh.geometry.attributes.position; let lo = 1e9, hi = -1e9;
        for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(it.m); lo = Math.min(lo, _v.y); hi = Math.max(hi, _v.y); }
        const mat = Array.isArray(it.mesh.material) ? it.mesh.material[0] : it.mesh.material;
        if ((lo < hip.y - legLen * 0.3 && hi < hip.y + legLen * 0.75) || (mat && mat.name === "Apron" && lo < hip.y)) meshes.add(it.mesh);
    }
    return meshes.size ? { meshes, hipY: hip.y, hipZ: hip.z, thigh: legLen * 0.5, legLen, knee, kneeRel: -legLen * 0.5 } : null;
}

/** The far-LOD figure: 93 triangles (161 until ci/polish-home: the lids nobody can see are gone — inside the skirt, under the coat), coloured by the same slots (legs/skirt = Bottom, torso = Top, hair). `fine` = the one for a
 *  ROOM (~400 triangles: arms, hands, shoes, eyes, hair with a parting line of face under it): there "far" is five metres
 *  away, and an armless pin with no face stood next to her in every queue (ci/polish-away). */
export function lodGeometry(fine = false) {
    const parts = [];
    const add = (g, slot, color, y) => { g.translate(0, y, 0); const n = g.attributes.position.count; const c = new THREE.Color(color), C = new Float32Array(n * 3), S = new Float32Array(n).fill(slot);
        for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; }
        g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("slot", new THREE.BufferAttribute(S, 1)); g.deleteAttribute("uv"); parts.push(g.index ? g.toNonIndexed() : g); };
    if (fine) {
        const at = (g, x, z) => { g.translate(x, 0, z); return g; };
        add(new THREE.CylinderGeometry(0.165, 0.225, 0.74, 9, 1, true), 2, "#333", 0.45);
        for (const s of [-1, 1]) {
            add(at(new THREE.BoxGeometry(0.11, 0.09, 0.24), s * 0.09, 0.04), 0, "#262626", 0.045);
            const arm = new THREE.CylinderGeometry(0.062, 0.05, 0.52, 6, 1, true); arm.rotateZ(s * 0.16); add(at(arm, s * 0.245, 0.01), 1, "#888", 1.05);
            add(at(new THREE.IcosahedronGeometry(0.058, 0), s * 0.29, 0.02), 0, "#F2C3A0", 0.76);
            add(at(new THREE.SphereGeometry(0.024, 5, 4), s * 0.068, 0.178), 0, "#1B1B1B", 1.565);
        }
        const body = new THREE.SphereGeometry(0.205, 9, 6); body.scale(1, 1.55, 0.82); add(body, 1, "#888", 1.06);
        const head = new THREE.SphereGeometry(0.19, 10, 7); add(head, 0, "#FFD2B0", 1.55);
        const hair = new THREE.SphereGeometry(0.207, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.56); hair.rotateX(-0.5); add(at(hair, 0, -0.012), 3, "#333", 1.565);
    } else {
    add(new THREE.CylinderGeometry(0.17, 0.24, 0.8, 7, 1, true), 2, "#333", 0.4);
    add(new THREE.CylinderGeometry(0.2, 0.17, 0.55, 7, 1, true), 1, "#888", 1.07);
    { const g = new THREE.CircleGeometry(0.2, 7); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI / 2); add(g, 1, "#888", 1.345); }      // (the shoulders, from above)
    add(new THREE.SphereGeometry(0.19, 6, 4), 0, "#FFD2B0", 1.55);
    add(new THREE.SphereGeometry(0.205, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), 3, "#333", 1.58);
    }
    // merge (non-indexed)
    let n = 0; for (const g of parts) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n);
    let o = 0;
    for (const g of parts) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); S.set(g.attributes.slot.array, o); o += c; g.dispose(); }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    out.setAttribute("color", new THREE.BufferAttribute(C, 3));
    out.setAttribute("slot", new THREE.BufferAttribute(S, 1));
    out.computeBoundingSphere();
    return out;
}
/** An instanced mesh of the LOD figure (one draw call for every far ped in town). */
export class LodCrowd {
    constructor(max, { fine = false } = {}) {
        this.max = max;
        this.geo = lodGeometry(fine && !(ctx.gfx && ctx.gfx.tier === "low"));
        for (const nm of ["iTop", "iBot", "iHair"]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); a.setUsage(THREE.DynamicDrawUsage); this.geo.setAttribute(nm, a); }
        this.im = new THREE.InstancedMesh(this.geo, crowdMaterial(), max);
        this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.im.frustumCulled = false; this.im.castShadow = false; this.im.receiveShadow = false;
        this.im.name = "HomesCrowdLOD"; cullCopies(this.im);
        this.owners = new Array(max).fill(null);
        this.n = 0; this.dirty = false;
    }
    begin() { this.n = 0; }
    add(owner, colors, m) {
        if (this.n >= this.max) return -1;
        const i = this.n++;
        if (this.owners[i] !== owner) {
            this.owners[i] = owner;
            const a = this.geo.attributes;
            a.iTop.setXYZ(i, colors.top.r, colors.top.g, colors.top.b); a.iBot.setXYZ(i, colors.bot.r, colors.bot.g, colors.bot.b); a.iHair.setXYZ(i, colors.hair.r, colors.hair.g, colors.hair.b);
            this.dirty = true;
        }
        this.im.setMatrixAt(i, m);
        return i;
    }
    end() {
        this.im.count = this.n; this.im.visible = this.n > 0;
        if (this.n) this.im.instanceMatrix.needsUpdate = true;
        if (this.dirty) { for (const nm of ["iTop", "iBot", "iHair"]) this.geo.attributes[nm].needsUpdate = true; this.dirty = false; }
    }
    dispose() { this.geo.dispose(); this.im.dispose(); if (this.im.parent) this.im.parent.remove(this.im); }
}
