// features/space/moon/shared-shade.js: 🌑 the shadows of what isn't in the ground's own shadow maps: everybody's flags, the others' ships, whoever is further off. The sun stands low and never moves, so what stands still is laid on the
// ground once, point by point along the light, over every hill it crosses: a flag's shadow begins at the foot of its pole and has its cloth's shape. One draw for all that stands, one for all who walk.
// Where two lie on each other, or on the shadow of a hill, nothing gets darker twice (the darker of the two stays: MinEquation).
import * as THREE from "three";

const _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _n = { x: 0, y: 1, z: 0 }, _m = new THREE.Matrix4();
/** What the ground gives where no sun comes (linear) */
const DARK = "vec3(0.0085, 0.0090, 0.0115)";
const mat = (name, vert, frag) => new THREE.ShaderMaterial({ name, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    // (pulled a hand's breadth toward the eye: it lies on the ground, never under it)
    vertexShader: `varying vec3 vE; ${vert} vec4 q = modelViewMatrix * vec4(p, 1.0); q.xyz *= 1.0 - min(0.5, 0.14 + 0.008 * length(q.xyz)) / max(1.0, length(q.xyz)); gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying vec3 vE; void main() { float a = 1.0; ${frag} gl_FragColor = vec4(${DARK} * exp2((1.0 - a) * 11.0), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
/** The hem, as in shared-flags.js: vE = metres along, metres up, which hem (-1: no cloth) */
const HEM = `if (vE.z > -0.5) { float d = min(vE.y, 1.16 - vE.x), al = vE.y < 1.16 - vE.x ? vE.x : vE.y; if (vE.z > 2.5) { if (d < 0.055 && abs(fract(al / 0.064) - 0.5) > 0.27) discard; } else if (vE.z > 1.5) { if (d < 0.055 * abs(fract(al / 0.10) - 0.5) * 2.0) discard; } else if (vE.z > 0.5) { float s = abs(fract(al / 0.09) - 0.5) * 0.09; if (d < 0.055 && length(vec2(s, d - 0.055)) > 0.043) discard; } }`;
/** From a point in the air along the light to the ground (over hills: a step is never longer than it is high) */
export function lay(G, p, S) { for (let i = 0; i < 18; i++) { const c = p.y - G.h(p.x, p.z); if (c < 0.02) break; const t = Math.min(6, Math.max(0.06, c * 1.35)); p.x -= S.x * t; p.y -= S.y * t; p.z -= S.z * t; } p.y = G.h(p.x, p.z) + 0.025; return p; }

/** Pieces of a silhouette: points in the air, triangles between them, e = what the hem needs */
export class Cut {
    constructor() { this.p = []; this.i = []; this.e = []; }
    v(x, y, z, e = null) { this.p.push(x, y, z); if (e) this.e.push(e[0], e[1], e[2]); else this.e.push(0, 0, -1); return this.p.length / 3 - 1; }
    /** A strip from a to b, w wide, facing the light */
    strip(a, b, w, S, n = 3) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]; _v.set(y * S.z - z * S.y, z * S.x - x * S.z, x * S.y - y * S.x).setLength(w / 2); const X = _v.x, Y = _v.y, Z = _v.z; let l = -1; for (let k = 0; k <= n; k++) { const u = k / n, q = [a[0] + x * u, a[1] + y * u, a[2] + z * u], c = this.v(q[0] - X, q[1] - Y, q[2] - Z); this.v(q[0] + X, q[1] + Y, q[2] + Z); if (l >= 0) this.i.push(l, l + 1, c, c, l + 1, c + 1); l = c; } return this; }
    /** A ball: the disc of it that the light sees */
    disc(c, r, S, n = 14, m = 3) { _a.set(S.z, 0, -S.x).normalize(); _b.set(S.x, S.y, S.z).cross(_a).normalize(); const o = this.v(c[0], c[1], c[2]); let was = null; for (let j = 1; j <= m; j++) { const row = []; for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2, x = Math.cos(t) * r * j / m, y = Math.sin(t) * r * j / m; row.push(this.v(c[0] + _a.x * x + _b.x * y, c[1] + _a.y * x + _b.y * y, c[2] + _a.z * x + _b.z * y)); } for (let k = 0; k < n; k++) { const q = (k + 1) % n; if (!was) this.i.push(o, row[k], row[q]); else this.i.push(was[k], row[k], was[q], was[q], row[k], row[q]); } was = row; } return this; }
    /** All of it down on the ground */
    down(G, S) { for (let k = 0; k < this.p.length; k += 3) { _v.set(this.p[k], this.p[k + 1], this.p[k + 2]); lay(G, _v, S); this.p[k] = _v.x; this.p[k + 1] = _v.y; this.p[k + 2] = _v.z; } return this; }
}

/** Everything that stands: set(kind, [{ key, make() → Cut on the ground }]) ; what was laid once is kept */
export class Shade {
    constructor(G) { this.G = G; this.S = G.L.uRSun.value.clone().normalize(); this.kinds = new Map(); this.kept = new Map(); this.m = mat("moonshade", "attribute vec3 aE; void main() { vE = aE; vec3 p = position;", HEM); this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.m); Object.assign(this.mesh, { name: "Moon_shade", frustumCulled: false, visible: false, renderOrder: 2 }); G.obj.add(this.mesh); this.tris = 0; }
    /** Is there sun at all where it stands? */
    sunny(x, z, y = 1.2) { return !this.G.lit || this.G.lit(x, this.G.h(x, z) + y, z) > 0.45; }
    set(kind, L) {
        const key = L.map(q => q.key).join(); if (this.kinds.has(kind) && this.kinds.get(kind).key === key) return; this.kinds.set(kind, { key, L }); const p = [], e = [], ix = [], has = new Set();
        for (const { L: l } of this.kinds.values()) for (const q of l) { has.add(q.key); let c = this.kept.get(q.key); if (!c) this.kept.set(q.key, c = q.make()); const b = p.length / 3; for (const v of c.p) p.push(v); for (const v of c.e) e.push(v); for (const v of c.i) ix.push(b + v); } for (const k of [...this.kept.keys()]) if (!has.has(k)) this.kept.delete(k);
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(e, 3)); g.setIndex(ix); this.mesh.geometry.dispose(); this.mesh.geometry = g; this.mesh.visible = ix.length > 0; this.tris = ix.length / 3;
    }
    dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.m.dispose(); this.kept.clear(); }
}

/** Those who walk: a long soft figure each, away from the sun, from under their boots. set([{ x, z, h (metres over the ground), tall }]) */
export class Shadows {
    constructor(G, max) {
        this.G = G; this.S = G.L.uRSun.value.clone().normalize(); const g = this.g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 0, 0.5, 0.5, 0, 0.5, -0.5, 0, 1, 0.5, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]);
        this.m = mat("moonwalkers", "void main() { vE = position; vec3 p = (instanceMatrix * vec4(position, 1.0)).xyz;", "float v = vE.z, x = abs(vE.x) * 2.0, w = v < 0.42 ? 0.42 + 0.35 * v : v < 0.80 ? 0.84 - 0.30 * smoothstep(0.6, 0.8, v) : 0.54 * sqrt(max(0.0, 1.0 - pow((v - 0.86) / 0.14, 2.0))), s = 0.05 + 0.16 * v; a = 1.0 - smoothstep(w - s, w + s * 0.4, x); if (a < 0.02) discard;");
        this.mesh = new THREE.InstancedMesh(g, this.m, max); Object.assign(this.mesh, { name: "Moon_walkers_shade", frustumCulled: false, visible: false, renderOrder: 2, count: 0 }); G.obj.add(this.mesh); this.max = max;
    }
    set(L) {
        const S = this.S, G = this.G; let c = 0; for (const o of L) {
            if (c >= this.max) break; const g = G.h(o.x, o.z); if (G.lit && G.lit(o.x, g + 0.9, o.z) < 0.45) continue; G.n(o.x, o.z, _n, 2); const d = Math.max(0.10, S.x * _n.x + S.y * _n.y + S.z * _n.z), f = o.h * _n.y / d, k = o.tall * _n.y / d;
            _a.set(-S.x * k, o.tall - S.y * k, -S.z * k); _b.set(S.z, 0, -S.x).setLength(0.62); _m.makeBasis(_b, _v.set(0, 1, 0), _a).setPosition(o.x - S.x * f, g + o.h - S.y * f + 0.03, o.z - S.z * f); this.mesh.setMatrixAt(c++, _m); }
        this.mesh.count = c; this.mesh.visible = c > 0; if (c) this.mesh.instanceMatrix.needsUpdate = true;
    }
    dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.m.dispose(); this.mesh.dispose(); }
}
