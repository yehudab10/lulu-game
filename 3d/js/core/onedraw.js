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
// ONE table for everybody (`table`): filled and sent once, BEFORE the renderer starts to draw — a texture sent in the middle of a
// picture makes a phone's chip put the picture away and fetch it back. A look is used only once its shader is known to have
// linked; if one doesn't, all of this goes off for the session and the real parts are drawn.
//
// SWITCH: OFF for players until a real phone says it's faster. `?onedraw=1` on · `0` off · `ab` = five seconds each way on the
// same spot, both average fps in a corner. onePaint has its own knob: ON, `?onepaint=0` off.
import * as THREE from "three";
import { keep } from "./kept.js";
import { roundShadows } from "./shadowpass.js";

export const SWITCH = { on: false };
const Q = typeof location === "undefined" ? new URLSearchParams() : new URLSearchParams(location.search), KNOB = Q.get("onedraw"), AB = KNOB === "ab";
const USED = KNOB === "1" || AB || (SWITCH.on && KNOB !== "0"), NO_PAINT = Q.get("onepaint") === "0";
const S = { on: USED, live: [], hidden: [], shown: [], failed: null, sent: 0, r: null, spoil: false };
const PX = 8, ROW = PX * 4, MAX_ROWS = 2048;          // texels a part: 3 place, 3 normal, colour + roughness, glow + metalness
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
function material(first, row) {
    const a = first.material, m = new THREE.MeshStandardMaterial({ side: a.side, flatShading: a.flatShading });
    m.name = "OneDraw"; m.envMap = a.envMap; m.envMapIntensity = a.envMapIntensity;
    m.onBeforeCompile = sh => {
        sh.uniforms.oneTable = table; sh.uniforms.oneRow = { value: row };
        let v = sh.vertexShader;
        v = put(v, "#include <common>", "#include <common>\nattribute float onePart;\nuniform highp sampler2D oneTable;\nuniform float oneRow;\nflat varying vec4 vOneA;\nflat varying vec4 vOneB;\n#define ONE(k) texelFetch(oneTable, ivec2(k, int(oneRow + onePart + 0.5)), 0)");
        v = put(v, "#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal = vec3(dot(ONE(3).xyz, objectNormal), dot(ONE(4).xyz, objectNormal), dot(ONE(5).xyz, objectNormal));\nvOneA = ONE(6); vOneB = ONE(7);");
        v = put(v, "#include <begin_vertex>", "#include <begin_vertex>\n{ vec4 oneP = vec4(transformed, 1.0); transformed = vec3(dot(ONE(0), oneP), dot(ONE(1), oneP), dot(ONE(2), oneP)); }");
        sh.vertexShader = S.spoil ? v + "\nspoilt" : v; sh.fragmentShader = paintOf(sh.fragmentShader);
    };
    m.customProgramCacheKey = () => S.spoil ? "onedraw-spoilt" : "onedraw";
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

/** The shared table: a row a part, rows handed out to a batch and taken back when it goes. */
const table = { value: null, data: null, rows: 0, used: [],
    size(n) { const d = new Float32Array(n * ROW); if (this.data) d.set(this.data); if (this.value) this.value.dispose(); this.data = d; this.rows = n; this.value = new THREE.DataTexture(d, PX, n, THREE.RGBAFormat, THREE.FloatType); this.value.name = "onedraw"; },
    take(n) {
        let at = 0, i = 0; for (; i < this.used.length; i++) { if (this.used[i].at - at >= n) break; at = this.used[i].at + this.used[i].n; }
        if (at + n > MAX_ROWS) throw new Error("the table is full"); let N = this.rows || 64; while (N < at + n) N *= 2; if (N !== this.rows) this.size(N);
        const u = { at, n }; this.used.splice(i, 0, u); return u;
    },
    free(u) { const i = this.used.indexOf(u); if (i >= 0) this.used.splice(i, 1); if (!this.used.length && this.value) { this.value.dispose(); this.value = this.data = null; this.rows = 0; } },
};

/** One mesh for the parts of one key. */
class Batch {
    constructor(root, key, parts) {
        this.key = key; this.parts = parts; this.geos = parts.map(p => p.geometry); this.mats = parts.map(p => p.material);
        const a = this.mats[0]; Object.assign(this, { env: a.envMap, envI: a.envMapIntensity, side: a.side, flat: a.flatShading, rs: parts[0].receiveShadow, plain: a.onBeforeCompile }); const skin = this.skin = !!parts[0].isSkinnedMesh;
        this.G = mergedOf(this.geos, skin); const geo = this.G.geo;
        this.rows = table.take(parts.length);
        const mat = material(parts[0], this.rows.at), mesh = this.mesh = skin ? new THREE.SkinnedMesh(geo, mat) : new THREE.Mesh(geo, mat);
        if (skin) mesh.bind(parts[0].skeleton, parts[0].bindMatrix);
this.okd = null; this.asked = 0;
        mesh.name = "OneDraw"; mesh.raycast = NO_RAY; mesh.visible = false; mesh.castShadow = false; mesh.receiveShadow = parts[0].receiveShadow;
        mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false; mesh.frustumCulled = false;          // (culled with its root: prepare())
        this.live = new Uint8Array(parts.length);
    }
    /** Which parts it draws this frame; → how many. */
    choose(root) {
        let n = 0;
        this.parts.forEach((p, k) => { const on = same(this, p, k) && seen(p, root); this.live[k] = on ? 1 : 0; if (on) n++; });
        return n;
    }
    fill(root) {
        const D = table.data, from = this.rows.at * ROW, base = this.skin ? this.parts[0] : root; this.mesh.matrixWorld.copy(base.matrixWorld); _i.copy(base.matrixWorld).invert();
        if (this.skin) { this.mesh.bindMatrix.copy(base.bindMatrix); this.mesh.bindMatrixInverse.copy(base.bindMatrixInverse); }          // (one skeleton moves them all)
        this.parts.forEach((p, k) => {
            const o = from + k * ROW; if (!this.live[k]) { D.fill(0, o, o + 12); return; }          // (all its corners in one point: nothing is drawn)
            const a = p.material, bf = k && this.live[k - 1] && this.parts[k - 1]; let e;
            if (bf && bf.parent === p.parent && bf.matrixWorld.equals(p.matrixWorld)) D.copyWithin(o, o - ROW, o - ROW + 24);          // (its neighbour stands in the same place: a wheel's four parts)
            else { e = _m.multiplyMatrices(_i, p.matrixWorld).elements;
            for (let r = 0; r < 3; r++) { D[o + r * 4] = e[r]; D[o + r * 4 + 1] = e[4 + r]; D[o + r * 4 + 2] = e[8 + r]; D[o + r * 4 + 3] = e[12 + r]; }
            const q = _n.getNormalMatrix(_m).elements; for (let r = 0; r < 3; r++) { D[o + 12 + r * 4] = q[r]; D[o + 13 + r * 4] = q[3 + r]; D[o + 14 + r * 4] = q[6 + r]; } }
            D[o + 24] = a.color.r; D[o + 25] = a.color.g; D[o + 26] = a.color.b; D[o + 27] = a.roughness;
            _c.copy(a.emissive).multiplyScalar(a.emissiveIntensity); D[o + 28] = _c.r; D[o + 29] = _c.g; D[o + 30] = _c.b; D[o + 31] = a.metalness;
        });
    }
    dispose() { this.mesh.removeFromParent(); if (!--this.G.n) { this.G.geo.dispose(); GEOS.delete(this.G.sig); } this.mesh.material.dispose(); table.free(this.rows); }
    /** Its shader has linked (asked for once, then only looked at when three takes another one: a room has other lights). */
    ready(scene, camera) {
        const R = S.r, p = R.properties.get(this.mesh.material).currentProgram; if (p && p === this.okd) return true;
        if (!p) { if (this.asked++ % 60 === 2) R.compile(this.mesh, camera, scene); return false; }          // (core/warm.js has usually asked by then)
        if (!p.isReady()) return false; const gl = R.getContext();
        if (!gl.isContextLost() && !gl.getProgramParameter(p.program, gl.LINK_STATUS)) { S.failed = gl.getProgramInfoLog(p.program) || "didn't link"; S.on = false; console.warn("[onedraw] off, the real parts are drawn:", S.failed); return false; }
        this.okd = p; return true;
    }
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
    prepare(scene, camera) {
        const r = this.ref.deref(); if (!r) return void this.dispose(); let top = r; while (top.parent) top = top.parent;
        if (top !== scene) { if (this.batches.length && ++this.away > 90) { this.drop(); this.t = 0; } return; }          // (out of the world, or in a room she has left: its memory goes too)
        this.away = 0; if (!shownIn(r)) return;
        if (this.t-- <= 0) { this.t = EVERY; this.look(r); }
        this.ball.center.setFromMatrixPosition(r.matrixWorld); if (!_f.intersectsSphere(this.ball)) return;          // (three leaves out each part by itself)
        for (const b of this.batches) {
            if (b.choose(r) < MIN) continue;
            if (b.mesh.parent !== scene) { scene.add(b.mesh); }          // (its shader is made ready first: core/warm.js)
            if (!b.ready(scene, camera)) { if (S.failed) return; continue; }
            b.fill(r);
            b.mesh.visible = true; S.shown.push(b.mesh);
            b.parts.forEach((p, k) => { if (b.live[k]) { p.layers.mask = 0; S.hidden.push(p); } });
        }
    }
    stats() { return { batches: this.batches.length, parts: this.batches.reduce((n, b) => n + b.parts.length, 0), live: this.batches.reduce((n, b) => n + b.live.reduce((a, x) => a + x, 0), 0) }; }
    dispose() { this.drop(); const i = S.live.indexOf(this); if (i >= 0) S.live.splice(i, 1); }
}
const shownIn = r => { for (let p = r; p; p = p.parent) if (!p.visible) return false; return true; };

export function oneDraw(root) { return USED ? new OneDraw(root) : null; }
/** Parts that never change ({ geometry, material, local, cast }) → what can stand together, painted into the vertices: [{ geometry, material, cast }]
 *  + the parts that can't. */
export function onePaint(parts) {
    if (NO_PAINT) return { ones: [], rest: parts };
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
export function oneDrawOn(on) { S.on = !!on && USED && !S.failed; }
/** Tests: the next look's shader is broken on purpose. */
export function oneDrawSpoil() { S.spoil = true; for (const l of S.live) { l.drop(); l.t = 0; } }
export function oneDrawInfo() { return { on: S.on, failed: S.failed, sent: S.sent, rows: table.used.reduce((n, u) => n + u.n, 0), of: table.rows, roots: S.live.length, stats: S.live.map(l => l.stats()) }; }

/** app.js, once: the game's own renders (the public renderer.render) draw the roots in one go. */
export function installOneDraw(renderer) {
    if (!USED) return;
    const render = renderer.render; S.r = renderer;
    const real = fn => {          // (the sun's pass, a picture taken inside this one: the real parts)
        for (const p of S.hidden) p.layers.mask = 1; for (const m of S.shown) m.visible = false;
        try { return fn(); } finally { for (const p of S.hidden) p.layers.mask = 0; for (const m of S.shown) m.visible = true; }
    };
    renderer.render = function (scene, camera) {
        if (AB && !S.hidden.length) abTick();
        if (S.hidden.length) return real(() => render.call(this, scene, camera));
        if (!S.on || !S.live.length) return render.call(this, scene, camera);
        const auto = scene.matrixWorldAutoUpdate;
        try {
            // (everything's place is worked out here, once, instead of inside render: the table needs it before the first draw)
            if (auto) { scene.updateMatrixWorld(); scene.matrixWorldAutoUpdate = false; } if (camera.parent === null && camera.matrixWorldAutoUpdate) camera.updateMatrixWorld();
            _f.setFromProjectionMatrix(_pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
            for (const l of S.live.slice()) if (S.on && !l.broken) try { l.prepare(scene, camera); } catch (e) { l.broken = true; l.drop(); console.warn("[onedraw] its real parts are drawn:", e); }
            if (S.shown.length) { table.value.needsUpdate = true; renderer.initTexture(table.value); S.sent++; }
            return render.call(this, scene, camera);
        } finally { scene.matrixWorldAutoUpdate = auto; for (const p of S.hidden) p.layers.mask = 1; for (const m of S.shown) m.visible = false; S.hidden.length = S.shown.length = 0; }
    };
    roundShadows(renderer, shadows => function () { return S.hidden.length ? real(() => shadows.apply(this, arguments)) : shadows.apply(this, arguments); });
}

// ── ?onedraw=ab: five seconds each way, both averages in a corner (for a real phone; core/quality.js holds still meanwhile) ──
const T = { side: 0, since: 0, last: 0, n: [0, 0], ms: [0, 0], el: null };
function abTick() {
    const now = performance.now(), dt = now - T.last; T.last = now; if (!T.since) T.since = now;
    if (now - T.since > 5000) { T.side ^= 1; T.since = now; }
    else if (now - T.since > 700 && dt > 1 && dt < 1000) { T.n[T.side]++; T.ms[T.side] += dt; }          // (the first moment after a change doesn't count)
    oneDrawOn(T.side === 1);
    if (!T.el) { T.el = document.createElement("div"); T.el.id = "oneDrawAB"; T.el.style.cssText = "position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:99999;background:rgba(20,12,24,.85);color:#fff;font:700 15px sans-serif;padding:6px 12px;border-radius:10px;pointer-events:none;white-space:pre"; document.body.appendChild(T.el); }
    const f = i => T.n[i] ? Math.round(1000 * T.n[i] / T.ms[i]) + " fps" : "…", s = `${T.side ? "" : "▶ "}BEFORE ${f(0)}     ${T.side ? "▶ " : ""}AFTER ${f(1)}`; if (s !== T.text) T.el.textContent = T.text = s;
}

// ── 🛞 A WHEEL IS ONE DRAW (ci/glowup6). A car driving by had its tire, its rim and its cap drawn one by one, four times over: 8-12 of its 13-21 draws.
// A wheel turns as one piece and nobody paints the wheel of a passing car, so onePaint does it once a model, for every copy of it. Not while the whole car is
// one draw (SWITCH above), which takes the wheels in as they are. ?onewheel=0 off.
const WHEELS = !(typeof location !== "undefined" && /[?&]onewheel=0\b/.test(location.search)), DONE = new Map(), FROM = new WeakMap();
/** What a merged wheel was made of → [{ geometry, material, local }] (lod.js: the far copy takes each part in its own paint), or undefined. */
export const madeOf = g => FROM.get(g);
export function oneWheels(wheels) {
    if (!WHEELS || USED) return;
    for (const w of wheels) {
        const L = []; let ok = true; w.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(w.matrixWorld).invert();
        w.traverse(o => { if (o === w && !o.isMesh) return; if (o.isMesh ? (Array.isArray(o.material) || !o.visible || o.isInstancedMesh || o.isSkinnedMesh) : o.children.length === 0) ok = false; else if (o.isMesh) L.push(o); });
        if (!ok || w.isMesh || L.length < 2) continue;
        const key = L.map(o => o.geometry.uuid + ":" + o.material.uuid).join(); let made = DONE.get(key);
        if (!made) { const parts = L.map(o => ({ geometry: o.geometry, material: o.material, cast: o.castShadow, local: new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld) })), P = onePaint(parts);
            made = P.ones.length === 1 && !P.rest.length ? P.ones[0] : 0; if (made) { keep(made.geometry, "wheels"); keep(made.material, "wheels"); FROM.set(made.geometry, parts); } DONE.set(key, made); }
        if (!made) continue;
        const m = new THREE.Mesh(made.geometry, made.material); m.name = "OneWheel"; m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow;
        for (const c of [...w.children]) w.remove(c); w.add(m);
    }
}
