// features/athome/ground.js — THE GROUND THAT GIVES WAY (chapter 6, 6.4): a hump under a town, the small one on the table and the big one in the window. One and the same for both: only the measures are different.
//     const G = new Ground(frame)     frame: whose meters are used here (the board · the street) · G.takes(root, own): everything under root stands on it from now on (own: a material that others use, too, gets a twin) · G.hill(x, z, h, r) · G.up(x, z): how high it is there · G.at(x, y, z, v): where that is now, in the world · G.dispose()
//     G.asks(mesh, (x, y, z) => null | [x, z, what, which])     point by point: a house rises by what's under its middle and stays upright, and its walls go down as far as the ground does (HOUSE, WALL); a tree by its foot, and its LEAFs can come out; a LAMP can nod
//     splits(mesh, L, inside)     ground that's drawn in big pieces can't arch: every edge longer than L is halved, on both its sides alike, so there's no crack
//     G.squeeze(x, k, tall): the houses with a `which` close up toward x · G.bloom[i], G.nod[i]: 0 … 1 …
// It's all done where the points are drawn: nothing's rebuilt while a finger's waiting.
import * as THREE from "three";
const V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), MANY = 24;
export const HOUSE = 1, LEAF = 2, LAMP = 3, WALL = 4, FOOT = 5;
const HEAD = `attribute vec4 aAsk; uniform mat4 gIn, gOut; uniform vec4 gHill, gSq; uniform vec3 gSun; uniform float gBloom[${MANY}], gNod[${MANY}]; uniform vec2 gEdge;
float gUp(vec2 p) { float s = max(0.0, 1.0 - distance(p, gHill.xy) / gHill.w); s = s * s * (3.0 - 2.0 * s); return gHill.z * s + gEdge.x * smoothstep(gEdge.y, gEdge.y * 1.35, p.y); }`;
const BODY = `{
    vec4 q = vec4(transformed, 1.0); float k = aAsk.z; int n = int(aAsk.w + 0.5);
#ifdef USE_INSTANCING
    q = instanceMatrix * q;
#endif
    q = gIn * modelMatrix * q; vec3 was = q.xyz; vec2 ask = k > 0.5 ? aAsk.xy : q.xz;
#ifdef USE_INSTANCING
    ask = (gIn * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz; k = 0.0;
#endif
    if (n > 0 && (k > 0.5 && k < 1.5 || k > 3.5 && k < 4.5)) { q.x = gSq.x + (q.x - gSq.x) * (1.0 - gSq.y); ask.x = gSq.x + (ask.x - gSq.x) * (1.0 - gSq.y); q.y *= 1.0 + gSq.z; }
    if (k > 1.5 && k < 2.5) { float b = gBloom[n]; q.xyz += (q.xyz - vec3(ask.x, gSq.w, ask.y)) * vec3(0.16, 0.10, 0.16) * min(b, 1.0);
#ifdef USE_COLOR
        vec3 c = mod(float(n), 2.0) > 0.5 ? vec3(1.02, 0.60, 0.72) : vec3(1.02, 0.93, 0.92); vColor.rgb = mix(vColor.rgb, c * (0.62 + 0.62 * dot(vColor.rgb, vec3(0.33))), min(b, 1.0));
#endif
    }
    if (k > 2.5 && k < 3.5) { float a = gNod[n] * smoothstep(0.0, 1.0, q.y / gSq.w), y = q.y; q.z += sin(a) * y; q.y = cos(a) * y; }
    if (k > 3.5 && k < 4.5) { ask = q.xz; q.y -= 0.10 * gUp(ask); }
    float up = gUp(ask); q.y += up; moved = mat3(gOut) * (q.xyz - was); mvPosition.xyz += mat3(viewMatrix) * moved; gl_Position = projectionMatrix * mvPosition;
#ifndef USE_INSTANCING
    if (k < 0.5) { float e = gHill.w * 0.02; vec2 d = vec2(gUp(ask + vec2(e, 0.0)) - gUp(ask - vec2(e, 0.0)), gUp(ask + vec2(0.0, e)) - gUp(ask - vec2(0.0, e))) / (2.0 * e);
#ifdef STANDARD
        vNormal = normalize(vNormal - mat3(viewMatrix) * mat3(gOut) * vec3(d.x, 0.0, d.y) * max(0.0, dot(normal, vec3(0.0, 1.0, 0.0))));
#elif defined(USE_COLOR)
        vColor.rgb *= clamp(1.0 - dot(gSun.xz, d) * gSun.y, 0.55, 1.35);
#endif
    }
#endif
}`;
const patch = (m, U) => { const own = Object.prototype.hasOwnProperty, prev = own.call(m, "onBeforeCompile") ? m.onBeforeCompile : null, key = own.call(m, "customProgramCacheKey") ? m.customProgramCacheKey() : ""; m.onBeforeCompile = (s, r) => { if (prev) prev(s, r); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + HEAD).replace("#include <project_vertex>", "#include <project_vertex>\nvec3 moved = vec3(0.0);\n" + BODY).replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\n    worldPosition.xyz += moved;\n#endif"); }; m.customProgramCacheKey = () => "ground" + key; m.needsUpdate = true; return m; };
export class Ground {
    constructor(frame) {
        this.f = frame; this.bloom = new Float32Array(MANY); this.nod = new Float32Array(MANY); this.U = { gIn: { value: new THREE.Matrix4() }, gOut: { value: new THREE.Matrix4() }, gHill: { value: new THREE.Vector4(0, 0, 0, 1) }, gSq: { value: new THREE.Vector4(0, 0, 0, 1) }, gSun: { value: new V3(-0.6, 1.0, 0.8) }, gBloom: { value: this.bloom }, gNod: { value: this.nod }, gEdge: { value: new THREE.Vector2(0, 1) } }; this.twins = new Map(); this.deep = null; this.looks();
    }
    /** (the frame's been moved) */
    looks() { this.f.updateWorldMatrix(true, false); this.U.gOut.value.copy(this.f.matrixWorld); this.U.gIn.value.copy(this.f.matrixWorld).invert(); return this; }
    takes(root, own = false) { root.traverse(o => { if (!o.isMesh || !o.material || o.material.isShaderMaterial) return; let t = this.twins.get(o.material); if (!t) { t = o.material; if (own) { t = t.clone(); if (o.material.color) t.color = o.material.color; } patch(t, this.U); this.twins.set(o.material, t); this.twins.set(t, t); } o.material = t; if (o.castShadow) { this.deep = this.deep || patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), this.U); o.customDepthMaterial = this.deep; } }); return this; }
    asks(mesh, f) { const g = mesh.geometry, p = g.attributes.position, a = g.attributes.aAsk || new THREE.BufferAttribute(new Float32Array(p.count * 4), 4), m = new THREE.Matrix4().multiplyMatrices(this.U.gIn.value, (mesh.updateWorldMatrix(true, false), mesh.matrixWorld)), v = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); const q = f(v.x, v.y, v.z, i); if (q) a.setXYZW(i, q[0], q[1], q[2], q[3] || 0); } a.needsUpdate = true; g.setAttribute("aAsk", a); return this; }
    /** tall: how high something of this town is, about as high as a tree's crown: that's what trees grow round, and where a lamp's bent */
    tall(h) { this.U.gSq.value.w = h; return this; }
    hill(x, z, h, r) { this.U.gHill.value.set(x, z, h, r); return this; }
    /** the front edge, lifted: everything beyond this z, so high */
    edge(h, z) { this.U.gEdge.value.set(h, z); return this; }
    squeeze(x, k, tall) { const q = this.U.gSq.value; q.x = x; q.y = k; q.z = tall; return this; }
    closes(x) { const q = this.U.gSq.value; return q.x + (x - q.x) * (1 - q.y); }
    up(x, z) { const h = this.U.gHill.value, s = cl(1 - Math.hypot(x - h.x, z - h.y) / h.w); return h.z * s * s * (3 - 2 * s); }
    at(x, y, z, v) { return v.set(x, y + this.up(x, z), z).applyMatrix4(this.U.gOut.value); }
    dispose() { const S = new Set(this.twins.values()); for (const [a, t] of this.twins) if (a !== t) t.dispose(); S.clear(); if (this.deep) this.deep.dispose(); this.twins.clear(); }
}
export function splits(mesh, L, inside) {
    const g = mesh.geometry, ix = g.index ? [...g.index.array] : [...Array(g.attributes.position.count).keys()], names = Object.keys(g.attributes), D = {}, S = {}; for (const n of names) { D[n] = Array.from(g.attributes[n].array); S[n] = g.attributes[n].itemSize; } const P = D.position, mids = new Map(), out = [], todo = [];
    const mid = (a, b) => { const k = a < b ? a + "_" + b : b + "_" + a; let m = mids.get(k); if (m === undefined) { m = P.length / 3; for (const n of names) for (let c = 0; c < S[n]; c++) D[n].push((D[n][a * S[n] + c] + D[n][b * S[n] + c]) / 2); mids.set(k, m); } return m; };
    const len = (a, b) => { const dx = P[a * 3] - P[b * 3], dy = P[a * 3 + 1] - P[b * 3 + 1], dz = P[a * 3 + 2] - P[b * 3 + 2], l = Math.hypot(dx, dy, dz); return l > L && inside([P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]]) ? l : 0; };
    for (let i = 0; i < ix.length; i += 3) todo.push(ix[i], ix[i + 1], ix[i + 2]);
    while (todo.length) { const c = todo.pop(), b = todo.pop(), a = todo.pop(), l = [len(a, b), len(b, c), len(c, a)], m = Math.max(...l); if (!m) { out.push(a, b, c); continue; } if (m === l[0]) { const n = mid(a, b); todo.push(a, n, c, n, b, c); } else if (m === l[1]) { const n = mid(b, c); todo.push(a, b, n, a, n, c); } else { const n = mid(c, a); todo.push(a, b, n, n, b, c); } }
    const q = new THREE.BufferGeometry(); for (const n of names) q.setAttribute(n, new THREE.BufferAttribute(new Float32Array(D[n]), S[n])); q.setIndex(out); mesh.geometry = q; g.dispose(); return q;
}
