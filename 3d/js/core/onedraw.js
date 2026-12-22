// core/onedraw.js — A MODEL OF MANY PLAIN-PAINTED PARTS, DRAWN IN ONE GO.
//
// Lulu's car is ~44 meshes (body, chrome, seats, four wheels of four parts, her head, arms, hair…): 44 draws a frame for one
// car. Here their triangles stand once in ONE mesh; a small table on the graphics card holds, for each part, where it is and
// its paint (colour, roughness, metalness, glow), read from the REAL parts every frame. So a wheel turns, she waves, a brake
// light comes on, the garage paints it, all exactly as before: the features keep working on the real parts and know nothing.
//
//   oneDraw(root) → { stats(), dispose() }       (her car, traffic, Lulu on foot, the playground…; let go by itself once the
//                                                 root has left the scene, picked up again when it's back)
//   onePaint(parts) → { geometry, material }     (parts that never change — a street prop's: their paint goes into the vertices;
//                                                 models.js › instanced(…, { one: true }))
//
// A part joins only while it is a plain opaque MeshStandardMaterial with no picture and no shader of its own; glass, decals,
// anything see-through or patched, a part that's hidden or changes its look → drawn by itself / not at all, the same frame.
// Parts that come and go are picked up within half a second. The sun's shadow pass sees the real parts (lod.js' proxies).
// The real parts are left out of the camera's pass by their layer mask, only while renderer.render runs.
// `?onedraw=0` = off · oneDrawOn(false) = off now (scripts/smooth/onedraw.js compares the two pixel by pixel).
import * as THREE from "three";

const OFF = typeof location !== "undefined" && new URLSearchParams(location.search).get("onedraw") === "0";
const S = { on: !OFF, live: [], hidden: [], shown: [] };
const PX = 8;          // texels a part: 3 place, 3 normal, colour + roughness, glow + metalness
const EVERY = 30;      // frames between two looks for new parts
const MIN = 3;         // fewer parts than this in a look = not worth a mesh
const MAPS = ["map", "normalMap", "emissiveMap", "roughnessMap", "metalnessMap", "aoMap", "lightMap", "alphaMap", "bumpMap", "displacementMap"];
const _i = new THREE.Matrix4(), _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _c = new THREE.Color(), _s = new THREE.Sphere(), _f = new THREE.Frustum(), _pv = new THREE.Matrix4();
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const NO_RAY = () => { };

/** An opaque MeshStandardMaterial with nothing but a colour, a roughness, a metalness and a glow. */
function plain(a) {
    if (!a || a.type !== "MeshStandardMaterial" || a.transparent || a.opacity !== 1 || a.alphaTest || a.alphaHash || a.vertexColors || a.wireframe || !a.visible || !a.fog || !a.toneMapped || !a.depthTest || !a.depthWrite || !a.colorWrite || a.polygonOffset || a.stencilWrite || a.blending !== THREE.NormalBlending || a.dithering || (a.clippingPlanes && a.clippingPlanes.length)) return false;
    for (const k of MAPS) if (a[k]) return false;
    return !own(a, "onBeforeCompile") && !own(a, "customProgramCacheKey");
}
/** The parts that can stand in one mesh together have the same key; null = this one is drawn by itself. */
function keyOf(m) {
    const a = m.material; if (!plain(a) || !m.isMesh || m.isInstancedMesh || m.isBatchedMesh || (m.morphTargetInfluences && m.morphTargetInfluences.length)) return null;
    if (own(m, "onBeforeRender") || own(m, "onAfterRender") || m.renderOrder || m.layers.mask !== 1) return null;
    return a.side + (a.flatShading ? "f" : "") + (m.receiveShadow ? "r" : "") + (a.envMap ? "e" + a.envMap.uuid + a.envMapIntensity : "") + (m.isSkinnedMesh ? "s" + m.skeleton.uuid + m.parent.uuid : "");
}
/** Still what it was when it joined? (every part, every frame: no strings, nothing made) */
function same(b, m, k) {
    const a = m.material; if (m.geometry !== b.geos[k] || m.layers.mask !== 1) return false;
    if (a !== b.mats[k]) { if (keyOf(m) !== b.key) return false; b.mats[k] = a; }
    return !a.transparent && a.opacity === 1 && a.visible && !a.map && !a.emissiveMap && !a.normalMap && !a.alphaTest && !a.vertexColors && !a.wireframe && a.depthTest && a.depthWrite && a.colorWrite && !a.polygonOffset
        && a.envMap === b.env && (!b.env || a.envMapIntensity === b.envI) && a.side === b.side && a.flatShading === b.flat && m.receiveShadow === b.rs && a.onBeforeCompile === b.plain;
}
const seen = (m, root) => { for (let p = m; p; p = p.parent) { if (!p.visible) return false; if (p === root) return true; } return false; };

const put = (s, a, b) => { if (!s.includes(a)) console.warn("[onedraw] shader: no", a); return s.replace(a, b); };
/** The paint comes from the part (vOneA: colour + roughness, vOneB: glow + metalness), not from the material. */
function paintOf(f) {
    f = put(f, "#include <common>", "#include <common>\nflat varying vec4 vOneA;\nflat varying vec4 vOneB;");
    f = put(f, "vec4 diffuseColor = vec4( diffuse, opacity );", "vec4 diffuseColor = vec4( vOneA.rgb, opacity );");
    f = put(f, "vec3 totalEmissiveRadiance = emissive;", "vec3 totalEmissiveRadiance = vOneB.rgb;");
    f = put(f, "#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = vOneA.w;");
    f = put(f, "#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = vOneB.w;");
    return f;
}
function material(key, first, table) {
    const a = first.material, m = new THREE.MeshStandardMaterial({ side: a.side, flatShading: a.flatShading });
    m.name = "OneDraw"; m.envMap = a.envMap; m.envMapIntensity = a.envMapIntensity;
    m.onBeforeCompile = sh => {
        sh.uniforms.oneTable = { value: table };
        let v = sh.vertexShader;
        v = put(v, "#include <common>", "#include <common>\nattribute float onePart;\nuniform highp sampler2D oneTable;\nflat varying vec4 vOneA;\nflat varying vec4 vOneB;\n#define ONE(k) texelFetch(oneTable, ivec2(k, int(onePart + 0.5)), 0)");
        v = put(v, "#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal = vec3(dot(ONE(3).xyz, objectNormal), dot(ONE(4).xyz, objectNormal), dot(ONE(5).xyz, objectNormal));\nvOneA = ONE(6); vOneB = ONE(7);");
        v = put(v, "#include <begin_vertex>", "#include <begin_vertex>\n{ vec4 oneP = vec4(transformed, 1.0); transformed = vec3(dot(ONE(0), oneP), dot(ONE(1), oneP), dot(ONE(2), oneP)); }");
        sh.vertexShader = v; sh.fragmentShader = paintOf(sh.fragmentShader);
    };
    m.customProgramCacheKey = () => "onedraw";
    return m;
}

// Twenty cars of one build share their merged triangles.   sig → { geo, n (users) }
const GEOS = new Map();
function mergedOf(geos, skin) {
    const sig = geos.map(g => g.id).join(), had = GEOS.get(sig); if (had) { had.n++; return had; }
    let nv = 0, ni = 0; for (const g of geos) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Uint16Array(nv), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), SI = skin && new Uint16Array(nv * 4), SW = skin && new Float32Array(nv * 4); let v = 0, i = 0;
    geos.forEach((g, k) => {
        const p = g.attributes.position, n = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, c = p.count;
        for (let j = 0; j < c; j++) {
            const o = (v + j) * 3; P[o] = p.getX(j); P[o + 1] = p.getY(j); P[o + 2] = p.getZ(j); N[o] = n.getX(j); N[o + 1] = n.getY(j); N[o + 2] = n.getZ(j); K[v + j] = k;
            if (skin) for (let q = 0; q < 4; q++) { SI[(v + j) * 4 + q] = si.getComponent(j, q); SW[(v + j) * 4 + q] = sw.getComponent(j, q); }
        }
        if (g.index) for (let j = 0; j < g.index.count; j++) I[i++] = v + g.index.getX(j); else for (let j = 0; j < c; j++) I[i++] = v + j;
        v += c;
    });
    const geo = new THREE.BufferGeometry(), at = (name, arr, n) => geo.setAttribute(name, new THREE.BufferAttribute(arr, n));
    at("position", P, 3); at("normal", N, 3); at("onePart", K, 1); geo.setIndex(new THREE.BufferAttribute(I, 1)); if (skin) { at("skinIndex", SI, 4); at("skinWeight", SW, 4); }
    const G = { sig, geo, n: 1 }; GEOS.set(sig, G); return G;
}
const WARM = new Set();          // the looks whose shader has been made ready

/** One mesh for the parts of one key. */
class Batch {
    constructor(root, key, parts) {
        this.key = key; this.parts = parts; this.geos = parts.map(p => p.geometry); this.mats = parts.map(p => p.material);
        const a = this.mats[0]; Object.assign(this, { env: a.envMap, envI: a.envMapIntensity, side: a.side, flat: a.flatShading, rs: parts[0].receiveShadow, plain: a.onBeforeCompile }); const skin = this.skin = !!parts[0].isSkinnedMesh;
        this.G = mergedOf(this.geos, skin); const geo = this.G.geo;
        this.data = new Float32Array(PX * 4 * parts.length);
        this.table = new THREE.DataTexture(this.data, PX, parts.length, THREE.RGBAFormat, THREE.FloatType);
        const mat = material(key, parts[0], this.table), mesh = this.mesh = skin ? new THREE.SkinnedMesh(geo, mat) : new THREE.Mesh(geo, mat);
        if (skin) mesh.bind(parts[0].skeleton, parts[0].bindMatrix);
        this.look = key.replace(/e[0-9a-f-]{36}|s[0-9a-f-]{72}/g, m => m[0]); this.wait = WARM.has(this.look) ? 0 : 3;
        mesh.name = "OneDraw"; mesh.raycast = NO_RAY; mesh.visible = false; mesh.castShadow = false; mesh.receiveShadow = parts[0].receiveShadow;
        mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false; mesh.frustumCulled = false;          // (culled with its root: prepare())
        this.live = new Uint8Array(parts.length);
        mesh.onBeforeRender = () => this.fill(root);          // (three has just brought every matrixWorld up to date)
    }
    /** Which parts it draws this frame; → how many. */
    choose(root) {
        let n = 0;
        this.parts.forEach((p, k) => { const on = same(this, p, k) && seen(p, root); this.live[k] = on ? 1 : 0; if (on) n++; });
        return n;
    }
    fill(root) {
        const D = this.data, base = this.skin ? this.parts[0] : root; this.mesh.matrixWorld.copy(base.matrixWorld); _i.copy(base.matrixWorld).invert();
        if (this.skin) { this.mesh.bindMatrix.copy(base.bindMatrix); this.mesh.bindMatrixInverse.copy(base.bindMatrixInverse); }          // (one skeleton moves them all)
        this.parts.forEach((p, k) => {
            const o = k * PX * 4; if (!this.live[k]) { D.fill(0, o, o + 12); return; }          // (all its corners in one point: nothing is drawn)
            const a = p.material, bf = k && this.live[k - 1] && this.parts[k - 1]; let e;
            if (bf && bf.parent === p.parent && bf.matrixWorld.equals(p.matrixWorld)) D.copyWithin(o, o - PX * 4, o - PX * 4 + 24);          // (its neighbour stands in the same place: a wheel's four parts)
            else { e = _m.multiplyMatrices(_i, p.matrixWorld).elements;
            for (let r = 0; r < 3; r++) { D[o + r * 4] = e[r]; D[o + r * 4 + 1] = e[4 + r]; D[o + r * 4 + 2] = e[8 + r]; D[o + r * 4 + 3] = e[12 + r]; }
            const q = _n.getNormalMatrix(_m).elements; for (let r = 0; r < 3; r++) { D[o + 12 + r * 4] = q[r]; D[o + 13 + r * 4] = q[3 + r]; D[o + 14 + r * 4] = q[6 + r]; } }
            D[o + 24] = a.color.r; D[o + 25] = a.color.g; D[o + 26] = a.color.b; D[o + 27] = a.roughness;
            _c.copy(a.emissive).multiplyScalar(a.emissiveIntensity); D[o + 28] = _c.r; D[o + 29] = _c.g; D[o + 30] = _c.b; D[o + 31] = a.metalness;
        });
        this.table.needsUpdate = true;
    }
    dispose() { this.mesh.removeFromParent(); if (!--this.G.n) { this.G.geo.dispose(); GEOS.delete(this.G.sig); } this.mesh.material.dispose(); this.table.dispose(); }
}

// (held weakly: a person who has gone home for good isn't kept by this list)
const weak = typeof WeakRef === "undefined" ? o => ({ deref: () => o }) : o => new WeakRef(o);
class OneDraw {
    constructor(root) { this.ref = weak(root); this.batches = []; this.t = 0; this.away = 0; this.ball = new THREE.Sphere(); this.sig = ""; this.broken = false; S.live.push(this); }
    /** Look at what's there; build again when the parts that can join aren't the ones that stand in it. */
    look(root) {
        const by = new Map(), out = []; let R = 0.5; const c = this.ball.center.setFromMatrixPosition(root.matrixWorld);
        root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || !o.geometry.attributes.normal) return; const k = keyOf(o); if (k) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); _s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); R = Math.max(R, _s.center.distanceTo(c) + _s.radius); } if (k && o.matrixWorld.determinant() > 0) (by.get(k) || by.set(k, []).get(k)).push(o); });
        this.ball.radius = R * 1.1 + 0.6;          // (round the root: what turns or swings stays inside)
        for (const [k, l] of by) if (l.length >= MIN) out.push([k, l]);
        const sig = out.map(([k, l]) => k + ":" + l.map(m => m.id + "." + m.geometry.id).join()).join("|");
        if (sig === this.sig) return;
        this.drop(); this.sig = sig; this.batches = out.map(([k, l]) => new Batch(root, k, l));
    }
    drop() { for (const b of this.batches) b.dispose(); this.batches = []; this.sig = ""; }
    prepare(scene) {
        const r = this.ref.deref(); if (!r) return void this.dispose(); let top = r; while (top.parent) top = top.parent;
        if (top !== scene) { if (this.batches.length && ++this.away > 90) { this.drop(); this.t = 0; } return; }          // (out of the world, or in a room she has left: its memory goes too)
        this.away = 0; if (!shownIn(r)) return;
        r.updateWorldMatrix(true, false);
        if (this.t-- <= 0) { this.t = EVERY; r.updateWorldMatrix(true, true); this.look(r); }
        this.ball.center.setFromMatrixPosition(r.matrixWorld); if (!_f.intersectsSphere(this.ball)) return;          // (three leaves out each part by itself)
        for (const b of this.batches) {
            if (b.choose(r) < MIN) continue;
            if (b.mesh.parent !== scene) { scene.add(b.mesh); }          // (its shader is made ready first: core/warm.js)
            if (b.wait-- > 0) continue; WARM.add(b.look);
            b.mesh.visible = true; S.shown.push(b.mesh);
            b.parts.forEach((p, k) => { if (b.live[k]) { p.layers.mask = 0; S.hidden.push(p); } });
        }
    }
    stats() { return { batches: this.batches.length, parts: this.batches.reduce((n, b) => n + b.parts.length, 0), live: this.batches.reduce((n, b) => n + b.live.reduce((a, x) => a + x, 0), 0) }; }
    dispose() { this.drop(); const i = S.live.indexOf(this); if (i >= 0) S.live.splice(i, 1); }
}
const shownIn = r => { for (let p = r; p; p = p.parent) if (!p.visible) return false; return true; };

export function oneDraw(root) { return new OneDraw(root); }
/** Parts that never change ({ geometry, material, local, cast }) → what can stand together, painted into the vertices: [{ geometry, material, cast }]
 *  + the parts that can't. */
export function onePaint(parts) {
    if (OFF) return { ones: [], rest: parts };
    const by = new Map(), rest = [], ones = [];
    for (const p of parts) { const a = p.material; if (!plain(a) || a.envMap || !p.geometry.attributes.normal || p.local.determinant() <= 0) { rest.push(p); continue; } const k = a.side + (a.flatShading ? "f" : "") + (p.cast ? "c" : ""); (by.get(k) || by.set(k, []).get(k)).push(p); }
    for (const l of by.values()) {
        if (l.length < 2) { rest.push(...l); continue; }
        const nv = l.reduce((n, p) => n + p.geometry.attributes.position.count, 0), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), A = new Float32Array(nv * 4), B = new Float32Array(nv * 4), I = [], u = new THREE.Vector3(); let v = 0;
        for (const { geometry: g, material: a, local } of l) {
            const p = g.attributes.position, n = g.attributes.normal; _n.getNormalMatrix(local); _c.copy(a.emissive).multiplyScalar(a.emissiveIntensity);
            for (let j = 0; j < p.count; j++) { u.fromBufferAttribute(p, j).applyMatrix4(local).toArray(P, (v + j) * 3); u.fromBufferAttribute(n, j).applyMatrix3(_n).normalize().toArray(N, (v + j) * 3); A.set([a.color.r, a.color.g, a.color.b, a.roughness], (v + j) * 4); B.set([_c.r, _c.g, _c.b, a.metalness], (v + j) * 4); }
            if (g.index) for (let j = 0; j < g.index.count; j++) I.push(v + g.index.getX(j)); else for (let j = 0; j < p.count; j++) I.push(v + j); v += p.count;
        }
        const geometry = new THREE.BufferGeometry(), at = (k, x, n) => geometry.setAttribute(k, new THREE.BufferAttribute(x, n)); at("position", P, 3); at("normal", N, 3); at("oneA", A, 4); at("oneB", B, 4); geometry.setIndex(I);
        const a = l[0].material, material = new THREE.MeshStandardMaterial({ side: a.side, flatShading: a.flatShading }); material.name = "OnePaint";
        material.onBeforeCompile = sh => { sh.vertexShader = put(put(sh.vertexShader, "#include <common>", "#include <common>\nattribute vec4 oneA;\nattribute vec4 oneB;\nflat varying vec4 vOneA;\nflat varying vec4 vOneB;"), "#include <begin_vertex>", "#include <begin_vertex>\nvOneA = oneA; vOneB = oneB;"); sh.fragmentShader = paintOf(sh.fragmentShader); };
        material.customProgramCacheKey = () => "onepaint"; ones.push({ geometry, material, cast: !!l[0].cast, local: new THREE.Matrix4() });
    }
    return { ones, rest };
}
export function oneDrawOn(on) { S.on = !!on; }
export function oneDrawInfo() { return { on: S.on, roots: S.live.length, stats: S.live.map(l => l.stats()) }; }

/** app.js, once: the game's own renders (the public renderer.render) draw the roots in one go. */
export function installOneDraw(renderer) {
    const render = renderer.render, sm = renderer.shadowMap, shadows = sm.render;
    renderer.render = function (scene, camera) {
        if (!S.on || !S.live.length || S.hidden.length || S.shown.length) return render.call(this, scene, camera);
        try {
            camera.updateMatrixWorld(); _f.setFromProjectionMatrix(_pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
            for (const l of S.live.slice()) if (!l.broken) try { l.prepare(scene); } catch (e) { l.broken = true; console.error("[onedraw]", e); }
            return render.call(this, scene, camera);
        } finally { for (const p of S.hidden) p.layers.mask = 1; for (const m of S.shown) m.visible = false; S.hidden.length = S.shown.length = 0; }
    };
    sm.render = function () {
        if (!S.hidden.length) return shadows.apply(this, arguments);
        for (const p of S.hidden) p.layers.mask = 1; for (const m of S.shown) m.visible = false;
        try { return shadows.apply(this, arguments); } finally { for (const p of S.hidden) p.layers.mask = 0; for (const m of S.shown) m.visible = true; }
    };
}
