// core/onedraw.js — A MODEL OF MANY PLAIN-PAINTED PARTS, DRAWN IN ONE GO.
//
// Lulu's car is ~44 meshes (body, chrome, seats, four wheels of four parts, her head, arms, hair…): 44 draws a frame for one
// car. Here their triangles stand once in ONE mesh; a small table on the graphics card holds, for each part, where it is and
// its paint (colour, roughness, metalness, glow), read from the REAL parts every frame. So a wheel turns, she waves, a brake
// light comes on, the garage paints it, all exactly as before: the features keep working on the real parts and know nothing.
//
//   oneDraw(root) → { stats(), dispose() }       (car.js: her car)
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
const _i = new THREE.Matrix4(), _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _c = new THREE.Color();
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const NO_RAY = () => { };

/** The parts that can stand in one mesh together have the same key; null = this one is drawn by itself. */
function keyOf(m) {
    const a = m.material;
    if (!a || a.type !== "MeshStandardMaterial" || !m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.isBatchedMesh || m.morphTargetInfluences && m.morphTargetInfluences.length) return null;
    if (a.transparent || a.opacity !== 1 || a.alphaTest || a.alphaHash || a.vertexColors || a.wireframe || !a.visible || !a.fog || !a.toneMapped || !a.depthTest || !a.depthWrite || !a.colorWrite || a.polygonOffset || a.stencilWrite || a.blending !== THREE.NormalBlending || a.dithering || (a.clippingPlanes && a.clippingPlanes.length)) return null;
    for (const k of MAPS) if (a[k]) return null;
    if (own(a, "onBeforeCompile") || own(a, "customProgramCacheKey") || own(m, "onBeforeRender") || own(m, "onAfterRender") || m.renderOrder || m.layers.mask !== 1) return null;
    return a.side + (a.flatShading ? "f" : "") + (m.receiveShadow ? "r" : "") + (a.envMap ? "e" + a.envMap.uuid + a.envMapIntensity : "");
}
const seen = (m, root) => { for (let p = m; p; p = p.parent) { if (!p.visible) return false; if (p === root) return true; } return false; };

function material(key, first, table) {
    const a = first.material, m = new THREE.MeshStandardMaterial({ side: a.side, flatShading: a.flatShading });
    m.name = "OneDraw"; m.envMap = a.envMap; m.envMapIntensity = a.envMapIntensity;
    m.onBeforeCompile = sh => {
        sh.uniforms.oneTable = { value: table };
        const put = (s, a, b) => { if (!s.includes(a)) console.warn("[onedraw] shader: no", a); return s.replace(a, b); };
        let v = sh.vertexShader, f = sh.fragmentShader;
        v = put(v, "#include <common>", "#include <common>\nattribute float onePart;\nuniform highp sampler2D oneTable;\nflat varying vec4 vOneA;\nflat varying vec4 vOneB;\n#define ONE(k) texelFetch(oneTable, ivec2(k, int(onePart + 0.5)), 0)");
        v = put(v, "#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal = vec3(dot(ONE(3).xyz, objectNormal), dot(ONE(4).xyz, objectNormal), dot(ONE(5).xyz, objectNormal));\nvOneA = ONE(6); vOneB = ONE(7);");
        v = put(v, "#include <begin_vertex>", "#include <begin_vertex>\n{ vec4 oneP = vec4(transformed, 1.0); transformed = vec3(dot(ONE(0), oneP), dot(ONE(1), oneP), dot(ONE(2), oneP)); }");
        f = put(f, "#include <common>", "#include <common>\nflat varying vec4 vOneA;\nflat varying vec4 vOneB;");
        f = put(f, "vec4 diffuseColor = vec4( diffuse, opacity );", "vec4 diffuseColor = vec4( vOneA.rgb, opacity );");
        f = put(f, "vec3 totalEmissiveRadiance = emissive;", "vec3 totalEmissiveRadiance = vOneB.rgb;");
        f = put(f, "#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = vOneA.w;");
        f = put(f, "#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = vOneB.w;");
        sh.vertexShader = v; sh.fragmentShader = f;
    };
    m.customProgramCacheKey = () => "onedraw";
    return m;
}

/** One mesh for the parts of one key. */
class Batch {
    constructor(root, key, parts) {
        this.key = key; this.parts = parts; this.geos = parts.map(p => p.geometry);
        let nv = 0, ni = 0; for (const g of this.geos) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
        const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Uint16Array(nv), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0;
        this.geos.forEach((g, k) => {
            const p = g.attributes.position, n = g.attributes.normal, c = p.count;
            for (let j = 0; j < c; j++) { const o = (v + j) * 3; P[o] = p.getX(j); P[o + 1] = p.getY(j); P[o + 2] = p.getZ(j); N[o] = n.getX(j); N[o + 1] = n.getY(j); N[o + 2] = n.getZ(j); K[v + j] = k; }
            if (g.index) for (let j = 0; j < g.index.count; j++) I[i++] = v + g.index.getX(j); else for (let j = 0; j < c; j++) I[i++] = v + j;
            v += c;
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(N, 3)); geo.setAttribute("onePart", new THREE.BufferAttribute(K, 1)); geo.setIndex(new THREE.BufferAttribute(I, 1));
        this.data = new Float32Array(PX * 4 * parts.length);
        this.table = new THREE.DataTexture(this.data, PX, parts.length, THREE.RGBAFormat, THREE.FloatType);
        const mesh = this.mesh = new THREE.Mesh(geo, material(key, parts[0], this.table));
        mesh.name = "OneDraw"; mesh.raycast = NO_RAY; mesh.visible = false; mesh.castShadow = false; mesh.receiveShadow = parts[0].receiveShadow;
        mesh.matrixAutoUpdate = false; mesh.matrixWorldAutoUpdate = false; mesh.frustumCulled = false;          // (culled with its root: prepare())
        this.live = new Uint8Array(parts.length);
        mesh.onBeforeRender = () => this.fill(root);          // (three has just brought every matrixWorld up to date)
    }
    /** Which parts it draws this frame; → how many. */
    choose(root) {
        let n = 0;
        this.parts.forEach((p, k) => { const on = p.geometry === this.geos[k] && keyOf(p) === this.key && seen(p, root); this.live[k] = on ? 1 : 0; if (on) n++; });
        return n;
    }
    fill(root) {
        const D = this.data; this.mesh.matrixWorld.copy(root.matrixWorld); _i.copy(root.matrixWorld).invert();
        this.parts.forEach((p, k) => {
            const o = k * PX * 4; if (!this.live[k]) { D.fill(0, o, o + 12); return; }          // (all its corners in one point: nothing is drawn)
            const e = _m.multiplyMatrices(_i, p.matrixWorld).elements, a = p.material;
            for (let r = 0; r < 3; r++) { D[o + r * 4] = e[r]; D[o + r * 4 + 1] = e[4 + r]; D[o + r * 4 + 2] = e[8 + r]; D[o + r * 4 + 3] = e[12 + r]; }
            const q = _n.getNormalMatrix(_m).elements; for (let r = 0; r < 3; r++) { D[o + 12 + r * 4] = q[r]; D[o + 13 + r * 4] = q[3 + r]; D[o + 14 + r * 4] = q[6 + r]; }
            D[o + 24] = a.color.r; D[o + 25] = a.color.g; D[o + 26] = a.color.b; D[o + 27] = a.roughness;
            _c.copy(a.emissive).multiplyScalar(a.emissiveIntensity); D[o + 28] = _c.r; D[o + 29] = _c.g; D[o + 30] = _c.b; D[o + 31] = a.metalness;
        });
        this.table.needsUpdate = true;
    }
    dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.table.dispose(); }
}

class OneDraw {
    constructor(root) { this.root = root; this.batches = []; this.t = 0; this.sig = ""; this.broken = false; S.live.push(this); }
    /** Look at what's there; build again when the parts that can join aren't the ones that stand in it. */
    look() {
        const by = new Map(), out = [];
        this.root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || !o.geometry.attributes.normal) return; const k = keyOf(o); if (k && o.matrixWorld.determinant() * this.root.matrixWorld.determinant() > 0) (by.get(k) || by.set(k, []).get(k)).push(o); });
        for (const [k, l] of by) if (l.length >= MIN) out.push([k, l]);
        const sig = out.map(([k, l]) => k + ":" + l.map(m => m.id + "." + m.geometry.id).join()).join("|");
        if (sig === this.sig) return;
        this.drop(); this.sig = sig; this.batches = out.map(([k, l]) => new Batch(this.root, k, l));
    }
    drop() { for (const b of this.batches) b.dispose(); this.batches = []; this.sig = ""; }
    prepare(scene) {
        const r = this.root; let top = r; while (top.parent) top = top.parent;
        if (top !== scene || !shownIn(r)) return;
        if (this.t-- <= 0) { this.t = EVERY; r.updateWorldMatrix(true, false); this.look(); }
        for (const b of this.batches) {
            if (b.choose(r) < MIN) continue;
            if (b.mesh.parent !== scene) { scene.add(b.mesh); b.wait = 3; }          // (its shader is made ready first: core/warm.js)
            if (b.wait-- > 0) continue;
            b.mesh.visible = true; S.shown.push(b.mesh);
            b.parts.forEach((p, k) => { if (b.live[k]) { p.layers.mask = 0; S.hidden.push(p); } });
        }
    }
    stats() { return { batches: this.batches.length, parts: this.batches.reduce((n, b) => n + b.parts.length, 0), live: this.batches.reduce((n, b) => n + b.live.reduce((a, x) => a + x, 0), 0) }; }
    dispose() { this.drop(); const i = S.live.indexOf(this); if (i >= 0) S.live.splice(i, 1); }
}
const shownIn = r => { for (let p = r; p; p = p.parent) if (!p.visible) return false; return true; };

export function oneDraw(root) { return new OneDraw(root); }
export function oneDrawOn(on) { S.on = !!on; }
export function oneDrawInfo() { return { on: S.on, roots: S.live.length, stats: S.live.map(l => l.stats()) }; }

/** app.js, once: the game's own renders (the public renderer.render) draw the roots in one go. */
export function installOneDraw(renderer) {
    const render = renderer.render, sm = renderer.shadowMap, shadows = sm.render;
    renderer.render = function (scene, camera) {
        if (!S.on || !S.live.length || S.hidden.length || S.shown.length) return render.call(this, scene, camera);
        try {
            for (const l of S.live) if (!l.broken) try { l.prepare(scene); } catch (e) { l.broken = true; console.error("[onedraw]", e); }
            return render.call(this, scene, camera);
        } finally { for (const p of S.hidden) p.layers.mask = 1; for (const m of S.shown) m.visible = false; S.hidden.length = S.shown.length = 0; }
    };
    sm.render = function () {
        if (!S.hidden.length) return shadows.apply(this, arguments);
        for (const p of S.hidden) p.layers.mask = 1; for (const m of S.shown) m.visible = false;
        try { return shadows.apply(this, arguments); } finally { for (const p of S.hidden) p.layers.mask = 0; for (const m of S.shown) m.visible = true; }
    };
}
