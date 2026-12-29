// features/atmos/lights.js — NIGHT LIGHTS, all cheap:
//   · Glows: every light flare (car head/tail lights, lamp bulbs, balloon burners)
//     is one instance of ONE billboard mesh (1 draw call, additive).
//   · Pools: every pool of light on the road (Lulu's beams, oncoming cars' beams,
//     the street lamps) is one instance of ONE ground-decal mesh (1 draw call).
//   · Lulu's headlights: the fake beam pool + flares on every quality, plus one
//     real SpotLight on medium/high (added once at boot so no shader recompiles).
//   · Street lamps along the Cruise road (per chunk, instanced) with glowing bulbs.
//   · Windows of every house model glow warm at night (shared materials → free).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { models } from "../../models.js";
import { facingRoad, worldMaterials } from "../../world.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { S, clamp, smooth, lerp, quality, M4, Q4, V1, V2, V3, UP, P0 } from "./common.js";

// ── Glows: camera-facing additive flares ─────────────────────────────────
class Glows {
    constructor(max) {
        this.max = max; this.n = 0;
        const g = new THREE.InstancedBufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        this.p = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
        this.c = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
        g.setAttribute("iPos", this.p); g.setAttribute("iCol", this.c);
        g.instanceCount = 0;
        this.geo = g;
        this.mat = new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
            uniforms: { uFogNear: { value: 100 }, uFogFar: { value: 600 } },
            vertexShader: `attribute vec4 iPos; attribute vec4 iCol; uniform float uFogNear; uniform float uFogFar;
                varying vec2 vUv; varying vec4 vC;
                void main() {
                    vec4 mv = viewMatrix * vec4(iPos.xyz, 1.0);
                    float d = -mv.z;
                    mv.z += min(0.6, d * 0.5);                 // pull toward the camera a touch (don't clip into the car)
                    mv.xy += position.xy * iPos.w * (1.0 + d * 0.012);   // grow a little with distance so far lights still read
                    vUv = position.xy;
                    vC = iCol; vC.a *= 1.0 - smoothstep(uFogNear, uFogFar * 1.1, d) * 0.85;
                    gl_Position = projectionMatrix * mv;
                }`,
            fragmentShader: `varying vec2 vUv; varying vec4 vC;
                void main() { float r = dot(vUv, vUv); if (r > 1.0) discard;
                    float e = 1.0 - r, a = exp(-r * 5.5) * 0.85 * e * e + exp(-r * 40.0) * 1.2;      // (exactly 0 at the rim: on HIGH, which draws in linear light, what was left there made every lamp's halo a ball with an edge)
                    gl_FragColor = vec4(vC.rgb * a * vC.a, 1.0); }`,
        });
        this.mesh = new THREE.Mesh(g, this.mat);
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = 6;
        this.mesh.visible = false;
    }
    begin() { this.n = 0; }
    add(x, y, z, size, r, g, b, a) {
        if (this.n >= this.max || a < 0.004) return;
        const i = this.n++ * 4;
        const P = this.p.array, C = this.c.array;
        P[i] = x; P[i + 1] = y; P[i + 2] = z; P[i + 3] = size;
        C[i] = r; C[i + 1] = g; C[i + 2] = b; C[i + 3] = a;
    }
    end() {
        this.geo.instanceCount = this.n;
        this.p.needsUpdate = this.c.needsUpdate = true;
        this.mesh.visible = this.n > 0;
        const F = ctx.scene.fog;
        if (F) { this.mat.uniforms.uFogNear.value = F.near; this.mat.uniforms.uFogFar.value = F.far; }
    }
}

// ── Pools: soft additive light decals lying on the road ──────────────────
// Every pool fades smoothly to nothing at its rim, is warm-white, peaks low
// (additive ≈0.3 — a lit patch of asphalt, never a painted disc) and is clipped to
// the road + shoulder (|d| ≤ 8.8 m), so light never floats out over the grass.
const POOL_PEAK = 0.42;   // a safety cap only — the intensities below peak around 0.25–0.3 on their own
class Pools {
    constructor(max) {
        this.max = max; this.n = 0;
        const g = new THREE.InstancedBufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3));
        g.setIndex([0, 2, 1, 0, 3, 2]);
        this.p = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);   // x, z, heading, kind
        this.s = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);   // half width, half length, intensity, _
        this.c = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage);
        this.r = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2).setUsage(THREE.DynamicDrawUsage);   // road d of the centre, heading − road heading
        g.setAttribute("iPos", this.p); g.setAttribute("iSize", this.s); g.setAttribute("iCol", this.c); g.setAttribute("iRoad", this.r);
        g.instanceCount = 0;
        this.geo = g;
        this.mat = new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
            polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
            uniforms: { uWet: { value: 0 }, uFogNear: { value: 100 }, uFogFar: { value: 600 }, uPeak: { value: POOL_PEAK } },
            vertexShader: `attribute vec4 iPos; attribute vec4 iSize; attribute vec3 iCol; attribute vec2 iRoad; uniform float uFogNear; uniform float uFogFar;
                varying vec2 vUv; varying vec3 vC; varying float vK; varying float vF; varying float vD;
                void main() {
                    vec2 l = vec2(position.x * iSize.x, position.z * iSize.y);
                    float c = cos(iPos.z), s = sin(iPos.z);
                    // heading h: local +z → forward (sin h, cos h), local +x → (cos h, -sin h) — a proper
                    // rotation (det +1) so the quad keeps facing up
                    vec3 w = vec3(iPos.x + l.y * s + l.x * c, 0.07, iPos.y + l.y * c - l.x * s);
                    // how far right of the road's centre line this corner is (the road is ~straight over a pool)
                    vD = iRoad.x - cos(iRoad.y) * l.x - sin(iRoad.y) * l.y;
                    vUv = position.xz; vC = iCol * iSize.z; vK = iPos.w;
                    vec4 mv = viewMatrix * vec4(w, 1.0);
                    vF = 1.0 - smoothstep(uFogNear, uFogFar, -mv.z) * 0.9;
                    gl_Position = projectionMatrix * mv;
                }`,
            fragmentShader: `uniform float uWet; uniform float uPeak; varying vec2 vUv; varying vec3 vC; varying float vK; varying float vF; varying float vD;
                void main() {
                    float a;
                    if (vK < 0.5) {      // a lamp's pool: gaussian-ish core, exactly 0 at the rim
                        float r = length(vUv);
                        a = exp(-r * r * 3.0) * (1.0 - smoothstep(0.55, 1.0, r));
                    } else {             // a headlight beam: brightest a few metres ahead, spreading + fading down the road
                        float t = vUv.y * 0.5 + 0.5;
                        float x = abs(vUv.x) / mix(0.4, 1.0, t);
                        a = (1.0 - smoothstep(0.25, 1.0, x)) * smoothstep(0.0, 0.18, t) * pow(1.0 - t, 1.5);
                    }
                    a *= 1.0 - smoothstep(8.2, 9.0, abs(vD));       // only on the asphalt + shoulder
                    vec3 col = min(vC * a * vF * (1.0 + uWet * 0.4), vec3(uPeak));
                    gl_FragColor = vec4(col, 1.0);
                }`,
        });
        this.mesh = new THREE.Mesh(g, this.mat);
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = 2;
        this.mesh.visible = false;
    }
    begin() { this.n = 0; }
    /** A pool at (x, z) facing heading h; dc = its centre's road offset d, dh = h − the road's heading there. */
    add(x, z, h, kind, hw, hl, r, g, b, k, dc = 0, dh = 0) {
        if (this.n >= this.max || k < 0.004) return;
        const i = this.n++;
        const P = this.p.array, Sz = this.s.array, C = this.c.array, R = this.r.array;
        P[i * 4] = x; P[i * 4 + 1] = z; P[i * 4 + 2] = h; P[i * 4 + 3] = kind;
        Sz[i * 4] = hw; Sz[i * 4 + 1] = hl; Sz[i * 4 + 2] = k;
        C[i * 3] = r; C[i * 3 + 1] = g; C[i * 3 + 2] = b;
        R[i * 2] = dc; R[i * 2 + 1] = dh;
    }
    end() {
        this.geo.instanceCount = this.n;
        this.p.needsUpdate = this.s.needsUpdate = this.c.needsUpdate = this.r.needsUpdate = true;
        this.mesh.visible = this.n > 0;
        this.mat.uniforms.uWet.value = S.wet;
        const F = ctx.scene.fog;
        if (F) { this.mat.uniforms.uFogNear.value = F.near; this.mat.uniforms.uFogFar.value = F.far; }
    }
}

export const glows = new Glows(260);
export const pools = new Pools(90);

// ── where a vehicle model's head / tail lights are (from its Headlight/Taillight meshes) ──
const lightCache = new Map();
function lightPoints(template) {
    if (!template) return null;
    let L = lightCache.get(template);
    if (L) return L;
    L = { head: [], tail: [] };
    template.updateMatrixWorld(true);
    const inv = template.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
    template.traverse(o => {
        if (!o.isMesh || !o.material) return;
        const kind = o.material.name === "Headlight" ? "head" : o.material.name === "Taillight" ? "tail" : null;
        if (!kind) return;
        m.multiplyMatrices(inv, o.matrixWorld);
        const pos = o.geometry.attributes.position;
        const side = { l: [0, 0, 0, 0], r: [0, 0, 0, 0] };
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(m);
            const b = v.x < 0 ? side.l : side.r;
            b[0] += v.x; b[1] += v.y; b[2] += v.z; b[3]++;
        }
        for (const b of [side.l, side.r]) if (b[3]) L[kind].push(new THREE.Vector3(b[0] / b[3], b[1] / b[3], b[2] / b[3]));
    });
    if (!L.head.length && !L.tail.length) L = { head: [new THREE.Vector3(-0.6, 0.75, 2.1), new THREE.Vector3(0.6, 0.75, 2.1)], tail: [new THREE.Vector3(-0.6, 0.8, -2.1), new THREE.Vector3(0.6, 0.8, -2.1)] };
    lightCache.set(template, L);
    return L;
}
function toWorld(p, x, z, h, out) {
    const c = Math.cos(h), s = Math.sin(h);
    return out.set(x + p.x * c + p.z * s, p.y, z - p.x * s + p.z * c);
}

// ── Lulu's real headlight (medium / high quality) ────────────────────────
let spot = null;
function wantSpot() { return quality() !== "low"; }
export function lightsBoot() {
    ctx.scene.add(glows.mesh, pools.mesh);
}
/** Before anything loads (app.js › boot, "lights"). */
export function lightsFirst() { if (ctx.enabled("atmos") && wantSpot()) addSpot(); }
/** The headlight goes and comes WITH the graphics level ("gfx", in the same frame): one light more or less and every shader is made again, so three seconds later was a freeze of its own. */
export function lightsLevel() {
    if (!spot && ctx.enabled("atmos") && wantSpot()) addSpot();   // quality raised in Settings
    else if (spot && !wantSpot()) { ctx.scene.remove(spot, spot.target); spot.dispose(); spot = ctx.lights.spot = null; }   // …or lowered
}
function addSpot() {
    if (spot) return;
    spot = new THREE.SpotLight("#fff1d6", 0, 75, 0.46, 0.6, 1.1);
    spot.castShadow = false;
    ctx.scene.add(spot, spot.target); ctx.lights.spot = spot;          // (app.js › underNext: the number of lights is in every shader's key)
}

// ── street lamps (Cruise): procedural; every chunk's lamps in ONE set of instanced meshes (LB) ──────
let LAMP = null;
function lampKit() {
    if (LAMP) return LAMP;
    const pole = new THREE.CylinderGeometry(0.085, 0.13, 7.2, 8).translate(0, 3.6, 0);
    const base = new THREE.CylinderGeometry(0.2, 0.26, 0.55, 8).translate(0, 0.27, 0);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 7.0, 0), new THREE.Vector3(0, 7.7, 0.5), new THREE.Vector3(0, 7.45, 2.0));
    const arm = new THREE.TubeGeometry(curve, 10, 0.055, 6, false);
    const head = new THREE.CylinderGeometry(0.16, 0.36, 0.32, 10).translate(0, 7.36, 2.08);
    const cap = new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 7.5, 2.08);
    const body = mergeGeometries([pole, base, arm, head, cap]);
    const bulb = new THREE.SphereGeometry(0.2, 10, 6).scale(1, 0.55, 1).translate(0, 7.18, 2.08);
    LAMP = {
        body, bulb,
        bodyMat: new THREE.MeshStandardMaterial({ color: "#3b4250", roughness: 0.55, metalness: 0.5 }),
        bulbMat: new THREE.MeshStandardMaterial({ color: "#fff4d6", emissive: "#ffd98a", emissiveIntensity: 0.25, roughness: 0.3 }),
        // a soft cone of light from the bulb to the road (night / fog / rain only)
        cone: new THREE.CylinderGeometry(0.22, 3.3, 7.0, 18, 1, true).translate(0, 3.6, 2.08),
        coneMat: new THREE.ShaderMaterial({
            transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
            uniforms: { uK: { value: 0 }, uCol: { value: new THREE.Color("#ffd99a") } },
            vertexShader: `varying float vH; varying float vF;
                void main() {
                    vH = clamp((position.y - 0.1) / 7.0, 0.0, 1.0);
                    mat4 m = modelMatrix;
                    #ifdef USE_INSTANCING
                      m = m * instanceMatrix;
                    #endif
                    vec4 wp = m * vec4(position, 1.0);
                    vec3 n = normalize(mat3(m) * normal);
                    vec3 v = cameraPosition - wp.xyz;
                    float d = length(v);
                    vF = pow(abs(dot(n, v / d)), 1.4) * (1.0 - smoothstep(70.0, 240.0, d));
                    gl_Position = projectionMatrix * viewMatrix * wp;
                }`,
            fragmentShader: `uniform float uK; uniform vec3 uCol; varying float vH; varying float vF;
                void main() { float a = uK * vF * mix(0.12, 1.0, vH * vH); gl_FragColor = vec4(uCol * a, 1.0); }`,
        }),
    };
    return LAMP;
}
const lampChunks = new Map();     // chunk → { mats: [Matrix4], lamps: [{x, y, z, px, pz, h}], cols }
const LAMP_GAP = { fall: 48, pool: 48, suburbs: 48, coast: 56, desert: 110 };
function lampsWanted() { return ctx.enabled("atmos") && ctx.G && (ctx.G.mode === "cruise" || typeof ctx.G.atmosClock === "function"); }

function buildLamps(chunk, world) {
    if (lampChunks.has(chunk)) return;
    const biome = chunk.biome || world.biomeAt(chunk.s0 + 100);
    const gap = LAMP_GAP[biome.name] || (biome.name === "dusk" || biome.name === "strip" ? 0 : 52);
    const rec = { mats: [], lamps: [], cols: [] };
    lampChunks.set(chunk, rec);
    if (!gap || chunk.s0 < 100) return;
    const road = world.road, spots = [];
    for (let s = Math.ceil(chunk.s0 / gap) * gap; s < chunk.s1; s += gap) {
        const k = Math.round(s / gap), side = k % 2 ? 1 : -1, d = side * 10.2;
        if (world.isReserved(s, d, 4)) continue;
        if (side > 0 && biome.poles) { const m = ((s % 46) + 46) % 46; if (m < 6 || m > 40) continue; }   // keep clear of the power poles
        spots.push({ s, side, d });
    }
    if (!spots.length) return;
    lampKit();
    spots.forEach(sp => {
        const p = road.point(sp.s, sp.d, P0);
        const rot = facingRoad(p.h, sp.side);
        Q4.setFromAxisAngle(UP, rot);
        rec.mats.push(new THREE.Matrix4().compose(V1.set(p.x, 0, p.z), Q4, V2.set(1, 1, 1)));
        rec.cols.push(chunk.addCollider({ x: p.x, z: p.z, r: 0.22, kind: "pole" }));
        // the bulb hangs 2.08 m toward the road; its pool of light a little further in
        const fx = Math.sin(rot), fz = Math.cos(rot);
        rec.lamps.push({ x: p.x + fx * 2.08, y: 7.12, z: p.z + fz * 2.08, px: p.x + fx * 4.6, pz: p.z + fz * 4.6, h: p.h, dc: sp.d - sp.side * 4.6 });
    });
}
function dropLamps(chunk) {
    if (!lampChunks.has(chunk)) return;
    lampChunks.delete(chunk);
}

// The lamps of every chunk are drawn by ONE pole / bulb / light-cone InstancedMesh each (they used to be 2–3 draw
// calls PER CHUNK, + one per chunk in the shadow pass). Repacked right before each driving render (core hook
// "prerender"): only lamps in a chunk that's drawn (draw distance / a town hiding the highway) AND either within
// 60 m (anything that can cast a shadow into view) or inside the camera's view — per-lamp culling, finer than the
// old per-chunk boxes, so no more triangles than before.
const LB = { body: null, bulb: null, cone: null, cap: 0, n: -1 };
const _frus = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere(new THREE.Vector3(), 9);
function lampBatch(need) {
    if (LB.body && LB.cap >= need) return LB;
    const K = lampKit(), cap = Math.max(32, need * 2);
    for (const k of ["body", "bulb", "cone"]) if (LB[k]) { LB[k].removeFromParent(); LB[k].dispose(); }
    LB.body = new THREE.InstancedMesh(K.body, K.bodyMat, cap);
    LB.bulb = new THREE.InstancedMesh(K.bulb, K.bulbMat, cap);
    LB.cone = new THREE.InstancedMesh(K.cone, K.coneMat, cap);
    LB.cone.castShadow = false; LB.cone.receiveShadow = false; LB.cone.renderOrder = 4;
    LB.body.castShadow = true; LB.body.receiveShadow = false; LB.bulb.castShadow = false;
    for (const k of ["body", "bulb", "cone"]) { const m = LB[k]; m.name = "streetLamps"; m.frustumCulled = false; m.count = 0; m.visible = false; ctx.scene.add(m); }
    LB.cap = cap; LB.n = -1;
    return LB;
}
function packLamps(camera) {
    let total = 0;
    for (const r of lampChunks.values()) total += r.mats.length;
    if (!total && !LB.body) return;
    const B = lampBatch(total), cp = camera.position;
    _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frus.setFromProjectionMatrix(_pm);
    let n = 0;
    for (const [chunk, r] of lampChunks) {
        if (!r.mats.length || !chunk.group || !chunk.group.visible || !chunk.group.parent) continue;
        for (const m of r.mats) {
            const e = m.elements, dx = e[12] - cp.x, dz = e[14] - cp.z;
            if (dx * dx + dz * dz > 3600) { _sph.center.set(e[12], 4, e[14]); if (!_frus.intersectsSphere(_sph)) continue; }
            B.body.setMatrixAt(n, m); B.bulb.setMatrixAt(n, m); B.cone.setMatrixAt(n, m);
            n++;
        }
    }
    for (const k of ["body", "bulb", "cone"]) { const im = B[k]; im.count = n; im.visible = n > 0; if (n) im.instanceMatrix.needsUpdate = true; }
    B.n = n;
}
hook("prerender", (dt, camera) => { try { if (camera) packLamps(camera); } catch (e) { console.error("[atmos lamps]", e); } });
on("chunk:build", ({ chunk, world }) => { if (lampsWanted()) { try { buildLamps(chunk, world); } catch (e) { console.error("[atmos lamps]", e); } } });
on("chunk:dispose", ({ chunk }) => dropLamps(chunk));
/** Cruise ↔ Story: add lamps to (or strip them from) the chunks that are already built. */
export function syncLamps() {
    const want = lampsWanted();
    if (!ctx.world) return;
    for (const chunk of ctx.world.chunks.values()) {
        if (want && !lampChunks.has(chunk)) { try { buildLamps(chunk, ctx.world); } catch (e) { console.error("[atmos lamps]", e); } }
        else if (!want && lampChunks.has(chunk)) {
            const rec = lampChunks.get(chunk);
            if (rec.cols && rec.cols.length) chunk.colliders = chunk.colliders.filter(c => !rec.cols.includes(c));   // their poles go too
            dropLamps(chunk);
        }
    }
}

// ── windows glow at night (every house model's shared "Window" material) ──
const WINDOW_MODELS = ["house", "bubbeHouse", "journey_adobe", "journey_beachhouse", "journey_boutique", "journey_casino", "journey_icecream"];
const windowMats = new Map();   // material → original {e, ei}
let windowScanT = 0, windowGlow = -1;
const WARM = new THREE.Color("#ffc46b");
function scanWindows() {
    for (const k of WINDOW_MODELS) {
        const t = models[k];
        if (!t || t.userData.atmosScanned) continue;
        t.userData.atmosScanned = true;
        t.traverse(o => {
            if (!o.isMesh) return;
            for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
                if (m && /^(Window|ShopWindow)$/.test(m.name) && m.emissive && !windowMats.has(m)) windowMats.set(m, { e: m.emissive.clone(), ei: m.emissiveIntensity });
            }
        });
    }
}
function setWindows(g) {
    if (Math.abs(g - windowGlow) < 0.004) return;
    windowGlow = g;
    for (const [m, o] of windowMats) {
        if (g <= 0.001) { m.emissive.copy(o.e); m.emissiveIntensity = o.ei; continue; }
        m.emissive.copy(o.e).lerp(WARM, Math.min(1, g * 1.5));
        m.emissiveIntensity = o.ei + g * 1.5;
    }
}

// ── per-frame ─────────────────────────────────────────────────────────────
const HEAD = [1, 0.93, 0.78], TAIL = [1, 0.12, 0.1];
const WARM_HEAD = [1, 0.95, 0.86], WARM_LAMP = [1, 0.9, 0.76];   // warm WHITE light on the asphalt, not yellow paint
const AMBER = [1, 0.5, 0.06];
/** 🚘 Brake lamps + blinkers (traffic.js › dress says who): flares in the one mesh, by day too — that's when you need to
 *  know the van in front is stopping. A blinker is the side's rear lamp + its headlight, amber. */
function trafficLamps(cam, lights) {
    const on = ctx.time % 0.72 < 0.4;
    for (const c of ctx.traffic.cars) {
        const sig = c.sig || 0, o = c.obj;
        if (!(c.brk > 0.05) && !(sig && on)) continue;
        if (!o.parent || !o.visible || (c.data && c.data.footStub)) continue;
        const dx = o.position.x - cam.x, dz = o.position.z - cam.z;
        if (dx * dx + dz * dz > 190 * 190) continue;
        const L = lightPoints(models[(c.spec && c.spec.model) || c.kind]);
        if (!L) continue;
        const h = o.rotation.y;
        if (c.brk > 0.05) for (const p of L.tail) { toWorld(p, o.position.x, o.position.z, h, V1); glows.add(V1.x, V1.y, V1.z, 0.42, 1, 0.1, 0.06, c.brk * (1.1 + lights * 0.5)); }
        // (local +x is a car's left; sig + = its right, 2 = both: the hazards of a car that was hit)
        if (sig && on) for (const list of [L.tail, L.head]) for (const p of list) if (sig === 2 || (sig > 0) === (p.x < 0)) {
            toWorld(p, o.position.x, o.position.z, h, V1); glows.add(V1.x, V1.y + 0.02, V1.z, 0.42, AMBER[0], AMBER[1], AMBER[2], 1.5);
        }
    }
}
export function lightsTick(dt) {
    const car = ctx.car, cam = S.camPos, upY = (ctx.play && ctx.play.jump && ctx.play.jump.y) || 0;      // (her lamps go up with her: a ramp, features/roadster)
    windowScanT -= dt;
    if (windowScanT <= 0) {
        windowScanT = 3; scanWindows();
        lightsLevel();
    }
    setWindows(smooth(0.3, 0.85, S.night));

    const lights = S.lightsOn, lamp = smooth(0.25, 0.75, Math.max(S.night, S.fog * 0.6, S.rain * 0.45 * S.night));
    glows.begin(); pools.begin();
    const onFoot = !!(ctx.foot && ctx.foot.active);

    // Lulu's car
    if (lights > 0.01 && !onFoot && car.obj.visible) {
        const L = lightPoints(models.lulu);
        const braking = car.taillights && car.taillights[0] ? car.taillights[0].emissiveIntensity > 3 : false;
        for (const p of L.head) { toWorld(p, car.pos.x, car.pos.z, car.h, V1); glows.add(V1.x, V1.y + upY, V1.z, 0.55, HEAD[0], HEAD[1], HEAD[2], lights * 1.1); }
        for (const p of L.tail) { toWorld(p, car.pos.x, car.pos.z, car.h, V1); glows.add(V1.x, V1.y + upY, V1.z, braking ? 0.5 : 0.34, TAIL[0], TAIL[1], TAIL[2], lights * (braking ? 1.6 : 0.8)); }
        // the beam on the road: weaker where the journey's own beams already show (the Strip)
        const beam = lights * (1 - S.baseNight * 0.55) * (S.fp ? 0.75 : 1);
        const fx = Math.sin(car.h), fz = Math.cos(car.h);
        const dh = car.h - ctx.world.road.at(car.s, P0).h;
        pools.add(car.pos.x + fx * 14.5, car.pos.z + fz * 14.5, car.h, 1, 4.6, 13, WARM_HEAD[0], WARM_HEAD[1], WARM_HEAD[2], beam * S.pool * 0.44 / (1 + upY * 0.45),   // (ci/nightlight: 0.36 → 0.44, the road ahead reads)
           
            car.d - Math.sin(dh) * 14.5, dh);
    }
    if (spot) {
        const on = lights > 0.01 && !onFoot && car.obj.visible !== false;
        const fx = Math.sin(car.h), fz = Math.cos(car.h);
        spot.position.set(car.pos.x + fx * 1.9, 1.05 + upY, car.pos.z + fz * 1.9);
        spot.target.position.set(car.pos.x + fx * 24, 0, car.pos.z + fz * 24);
        spot.target.updateMatrixWorld();
        spot.intensity = on ? lights * 55 : 0;
    }

    // traffic: head + tail flares, beams in front of oncoming cars
    if (ctx.traffic) trafficLamps(cam, lights);
    if (lights > 0.01 && ctx.traffic) {
        let beams = 0;
        for (const c of ctx.traffic.cars) {
            const o = c.obj;
            if (!o.parent || (c.data && c.data.footStub)) continue;     // (her parked car on foot stays dark — it has hazards)
            const dx = o.position.x - cam.x, dz = o.position.z - cam.z;
            if (dx * dx + dz * dz > 420 * 420) continue;
            const L = lightPoints(models[(c.spec && c.spec.model) || c.kind]);
            if (!L) continue;
            const h = o.rotation.y, flash = c.flash || 0;
            const headA = lights * (c.hit ? 0.3 : 1) * (1 + flash * (Math.sin(ctx.time * 30) > 0 ? 2.5 : 0.5));
            for (const p of L.head) { toWorld(p, o.position.x, o.position.z, h, V1); glows.add(V1.x, V1.y, V1.z, 0.5, HEAD[0], HEAD[1], HEAD[2], headA); }
            for (const p of L.tail) { toWorld(p, o.position.x, o.position.z, h, V1); glows.add(V1.x, V1.y, V1.z, 0.32, TAIL[0], TAIL[1], TAIL[2], lights * 0.75); }
            if (!c.hit && beams < 14 && L.head.length) {
                beams++;
                const fx = Math.sin(h), fz = Math.cos(h);
                const dh = h - ctx.world.road.at(c.s, P0).h;
                pools.add(o.position.x + fx * 12, o.position.z + fz * 12, h, 1, 3.8, 10, WARM_HEAD[0], WARM_HEAD[1], WARM_HEAD[2], lights * 0.36,
                    (c.d || 0) - Math.sin(dh) * 12, dh);
            }
        }
    }

    // street lamps: bulbs, halos, pools
    const K = LAMP;
    if (K) {
        K.bulbMat.emissiveIntensity = 0.25 + lamp * 4.2;
        const ck = lamp * (0.16 + 0.3 * S.fog + 0.22 * S.rain + 0.12 * S.snow);
        K.coneMat.uniforms.uK.value = ck;
        K.coneMat.visible = ck > 0.005;
    }
    if (lamp > 0.01) {
        for (const rec of lampChunks.values()) {
            for (const l of rec.lamps) {
                const dx = l.x - cam.x, dz = l.z - cam.z;
                if (dx * dx + dz * dz > 360 * 360) continue;
                glows.add(l.x, l.y, l.z, 1.05, 1, 0.84, 0.55, lamp * 0.9);
                pools.add(l.px, l.pz, l.h, 0, 7.4, 7.4, WARM_LAMP[0], WARM_LAMP[1], WARM_LAMP[2], lamp * 0.3, l.dc, 0);
            }
        }
    }
    // a place's own lamps (the campus, the farm, the Kotel plaza…): a flare + a pool each, in the two meshes that are drawn anyway
    if (lamp > 0.01) for (const fn of lampSets) {
        let list = null;
        try { list = fn(); } catch (e) { console.error("[atmos lamps]", e); }
        if (list) for (let i = 0; i < list.length; i++) {
            const l = list[i], dx = l.x - cam.x, dz = l.z - cam.z;
            if (dx * dx + dz * dz > 140 * 140) continue;
            if (l.glow !== 0) glows.add(l.x, l.y, l.z, l.glow || 0.8, 1, 0.82, 0.52, lamp * 0.8);
            pools.add(l.px != null ? l.px : l.x, l.pz != null ? l.pz : l.z, 0, 0, l.r || 6.5, l.r || 6.5, 1, 0.78, 0.48, lamp * (l.k || 0.36), 0, 0);
        }
    }
    for (const fn of extraGlows) { try { fn(glows); } catch (e) { console.error("[atmos glow]", e); } }
    glows.end(); pools.end();
}
/** Other atmos modules add their own flares (balloon burners…). */
const extraGlows = [];
export function addGlowSource(fn) { extraGlows.push(fn); }
/** 💡 Lamps of a place off the lamp-posted road: fn() → [{ x, y, z (world), px?, pz? (its pool), r?, k?, glow? (0 = no flare) }] | null, asked
 *  each frame after dark (keep the list, don't make it anew). No draw call of its own. (A pool is clipped 8 m from its centre.) */
const lampSets = [];
export function addLamps(fn) { lampSets.push(fn); }

export function lightsHide() {
    glows.begin(); glows.end(); pools.begin(); pools.end();
    if (spot) spot.intensity = 0;
    setWindows(0);
    if (LAMP) { LAMP.bulbMat.emissiveIntensity = 0.25; LAMP.coneMat.visible = false; }
}

export function lightsInfo() {
    let lamps = 0;
    for (const r of lampChunks.values()) lamps += r.lamps.length;
    return { glows: glows.mesh.visible ? glows.n : 0, pools: pools.mesh.visible ? pools.n : 0, spot: spot ? spot.intensity : -1,
        lamps, lampChunks: [...lampChunks.values()].filter(r => r.mats.length).length, lampsDrawn: Math.max(0, LB.n), windows: windowMats.size, windowGlow: Math.max(0, windowGlow) };
}
export { worldMaterials };
