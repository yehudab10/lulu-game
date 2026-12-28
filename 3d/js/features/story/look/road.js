// PEOPLE ON THE MOVE, on the engine's stage: a crowd that takes the words of figure.js › grayCrowd ({ n, path, speed, wide, y }), with its dust, straw, bundles and long shadows (tread.js); and a street of plain boxes
// in the chapter's surfaces. Plugged in by engine.js: lookFor({ road: { … } }), K.crowd, K.plain(piece).
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { surfaces } from "./world.js";
import { makeTread } from "./tread.js";
const rnd = s => { const x = Math.sin(s * 91.7 + 4.1) * 9999; return x - Math.floor(x); }, LINEN = ["#cbbfa0", "#b9ab8a", "#d6ccb2", "#a8987a", "#c2ae86", "#8f7a5c"], /* (their bundles: coarser and duller than what they wear) */ SACK = ["#8f8067", "#7a6a54", "#9a8b72", "#6e5f4c", "#85745c", "#94866f"], HAIR = ["#1c1512", "#231a14", "#3a2c22", "#8c8279"];
const MANY = { low: { puffs: 40, straw: 1200, bits: 50 }, medium: { puffs: 80, straw: 2600, bits: 110 }, high: { puffs: 140, straw: 4600, bits: 180 } };
/** kinds: who walks, in turn: [kind, small?] · linen: false = the file has its own colors · shod: sandals on bare feet · cloth: kinds whose head gets a wound cloth here (every man's head is covered) · old: kinds that go slower · along, wide: where straw lies */
export async function makeRoad(L, { file = "crowd", kinds, cloth = [], old = [], linen = true, shod = false, max = 80, along, wide = 3.6 } = {}) {
    const C = await L.crowd({ max, shadow: L.tier !== "low", file, shod }), E = await L.crowd({ max: 4, shadow: L.tier !== "low", file, shod }), D = makeTread({ get all() { return E.all.length ? [...C.all, ...E.all] : C.all; } }, { ...MANY[L.tier], along, wide, strip: L.tier === "low" }), at = new THREE.Vector3(), dir = new THREE.Vector3(); L.scene.add(D); let now = null; for (const k of ["straw", "load"]) D.userData.parts[k].material.defines = { ...C.mesh.material.defines }; if (L.tier === "low") D.userData.parts.load.userData.noShadow = true;
    return {
        C, D,
        crowd({ n = 40, path, speed = .7, wide = 2.4, y = () => 0, bare = false }) {
            const legs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), all = legs.reduce((a, b) => a + b, 0), wait = speed < .2, W = []; C.clear(); let t = 0, eye = null; n = Math.min(n, max);
            const on = w => { let s = w.s, k = 0; while (k < legs.length - 1 && s > legs[k]) s -= legs[k++]; const a = path[k], b = path[k + 1], q = s / legs[k], dx = (b[0] - a[0]) / legs[k], dz = (b[1] - a[1]) / legs[k]; return [a[0] + (b[0] - a[0]) * q - dz * w.off, a[1] + (b[1] - a[1]) * q + dx * w.off, dx, dz]; };
            for (let i = 0; i < n; i++) {          // in households: four or five together, then a gap
                const h = Math.floor(i / 5), [kind, small] = kinds[i % kinds.length], w = { s: ((h + .5 + .62 * (rnd(i + 50) - .5)) / Math.ceil(n / 5) * all + all) % all, off: (rnd(i + 9) - .5) * wide, v: .9 + .2 * rnd(h + 3), ry: null, i, t0: rnd(i + 31) * 9 }, f = w.f = C.add(kind, { seed: i * 3.3 + 1, size: !small ? 1 : linen ? .62 + .28 * rnd(i) : .8 + .2 * rnd(i), tints: !linen ? undefined : { main: LINEN[i * 7 % 6], second: LINEN[i * 5 % 6], hair: HAIR[old.includes(kind) ? 3 : i % 3] } }); f.led = true; f.sp = 0;
                if (!small && i % 3 && !bare) f.load = { side: i % 2 ? 1 : -1, y: !linen ? C.shoulder(kind) + .085 : old.includes(kind) ? 1.24 : cloth.includes(kind) ? 1.4 : 1.36, r: .105 + .045 * rnd(i + 2), dye: (linen ? LINEN : SACK)[(i * 3 + 1) % 6] }; if (cloth.includes(kind)) f.cloth = LINEN[(i * 5 + 2) % 6]; W.push(w);
            }
            const put = dt => { for (const w of W) { const f = w.f, [x, z, dx, dz] = on(w), hid = eye && Math.hypot(x - eye.x, z - eye.z) < 2.3, r = Math.atan2(dx, dz) + (wait ? .5 * Math.sin(w.i * 2.4) + .25 * Math.sin(t * .3 + w.i) : 0); f.x = x; f.z = z; f.y = hid ? -60 : y(x, z, 0); if (w.ry == null) w.ry = r; w.ry += Math.atan2(Math.sin(r - w.ry), Math.cos(r - w.ry)) * Math.min(1, dt * 3); f.ry = w.ry; } }; put(0);
            const me = now = { obj: new THREE.Group(), n, eye(p) { eye = p; put(0); }, update(dt) { t += dt; for (const w of W) { /* waiting: everybody stands, and now and then moves up two steps */ const go = wait ? ((t * .16 + w.t0) % 1 < .17 ? speed / .17 : 0) : speed * w.v; w.f.sp += (go - w.f.sp) * Math.min(1, dt * 5); w.s = (w.s + w.f.sp * dt) % all; } put(dt); },
                near(x, z) { let best = null; for (const w of W) { const [a, b, dx, dz] = on(w), d = Math.hypot(a - x, b - z); if (!best || d < best.d) best = { d, dx, dz }; } return best; }, dispose() { me.obj.removeFromParent(); if (now === me) { now = null; C.clear(); } } }; return me;
        },
        /** somebody of the script who has no file of their own yet: one of the crowd, in the stage's words for a person. Their mouth doesn't move, so not for close by */
        figure({ kind, tints = {}, cloth = null, size = 1, seed = 5 }) {
            const f = E.add(kind, { seed, size, tints }), obj = new THREE.Group(); let px = null, pz = 0, held = null; f.led = true; if (cloth) f.cloth = cloth; f.y = -60; obj.userData.standIn = true;
            return { obj, posed: "stand", pose(n) { this.posed = n; }, talk() { }, look() { }, hold(t) { if (held) held.removeFromParent(); held = t || null; if (t) { t.position.set(0, 0.98, 0.3); obj.add(t); } },
                update(dt) { const p = obj.position; if (px !== null && dt > 0) f.sp += (Math.min(2, Math.hypot(p.x - px, p.z - pz) / dt) - f.sp) * Math.min(1, dt * 6); px = p.x; pz = p.z; f.x = p.x; f.z = p.z; f.ry = obj.rotation.y; f.y = obj.visible ? p.y : -60; }, dispose() { if (held) held.removeFromParent(); f.gone(); obj.removeFromParent(); } };
        },
        /** the far light's picture lies where the camera looks */
        draw(cam) { cam.getWorldDirection(dir).setY(0).normalize(); at.copy(cam.position).addScaledVector(dir, 6.5).setY(0); L.center = at; D.userData.step(0, cam); D.visible = U.uTread.value.x > 0; },
        dispose() { L.center = null; D.removeFromParent(); D.userData.dispose(); },
    };
}
const V = `#ifdef USE_INSTANCING
#define HERE instanceMatrix
#else
#define HERE mat4(1.)
#endif
varying vec3 vW, vN, vC; varying float vD; void main() { mat4 M = modelMatrix * HERE; vec4 w = M * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(M) * normal); vC = vec3(1.);
#ifdef USE_INSTANCING_COLOR
    vC = instanceColor;
#endif
    vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`;
const F = `precision highp float; precision highp sampler2DArray; ${COMMON} uniform sampler2DArray surfC, surfN; uniform vec3 uCol; uniform float uLayer, uIn[4], uInOn; varying vec3 vW, vN, vC; varying float vD;
void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 a = abs(n), T = a.y > .7 ? vec3(1, 0, 0) : normalize(cross(vec3(0, 1, 0), n)), B = a.y > .7 ? vec3(0, 0, -1) : vec3(0, 1, 0), N = n, al = vC * uCol; float cav = 1.;
    if (uLayer > -.5) { vec2 p = vec2(dot(vW, T), dot(vW, B)); vec4 c = texture(surfC, vec3(p * .5, uLayer)), m = texture(surfN, vec3(p * .5, uLayer)); vec3 t = m.xyz * 2. - 1.; N = normalize(T * t.x * .7 + B * t.y * .7 + n * max(t.z, .25)); float tone = dot(al, vec3(.33)); al = c.rgb * c.rgb * (.78 + .44 * vnoise(p * .6 + 3.)) * vec3(1.05, 1., .92) * mix(vec3(1.), al / max(tone, .01), .5) * clamp(tone * 2.9, .45, 1.15); cav = c.a; }
    /* under the roofs of the two open houses it's shade; what comes in, comes in at the door */
    float in_ = uInOn * step(vW.y, 2.5) * smoothstep(uIn[1], uIn[1] - .5, vW.z) * step(uIn[0], vW.z) * step(uIn[2], vW.x) * step(vW.x, uIn[3]), door = smoothstep(4.6, .3, uIn[1] - vW.z); vec3 fo = folk(vW, n); float low = a.y > .7 ? 1. : mix(.55, 1., smoothstep(0., .9, vW.y));
    vec3 L = around(N) * low * mix(.65, 1.05, cav) * fo.x * mix(1., .16 + .34 * door * door, in_) + uFill * .7 + uKey * smoothstep(-.02, 1., dot(N, uKeyDir)) * step(0., dot(n, uKeyDir) + .02) * keyShade(vW, n) * fo.y * (1. - in_);
    for (int i = 0; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float D = length(r), R = uLampP[i].w; if (D > R * 2.) continue; L += uLampC[i] * smoothstep(-.05, 1., dot(N, r / D)) / (1. + D * D * 1.6) * smoothstep(R * 2., R * .3, D); }
    gl_FragColor = vec4(develop(haze(al * L, vW, vD)), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
/** A gray piece's meshes in the look's light: big boxes get the book's plaster (layer 0), the ground its earth (layer 3), small things their own color. inside = [z0, z1, x0, x1] the floor that lies under a roof. → a place, as world.js makes them */
export async function paint(L, root, { inside = null, roof = null } = {}) {
    const book = await surfaces(L.base + L.surf, L.T.surf), mats = [], defines = L.T.soft ? { SOFT: 1 } : L.T.once ? {} : { SHADOWED: 1 }, D = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }), box = inside || [0, 0, 0, 0], out = Array.from({ length: 6 }, () => new THREE.Vector4());
    const make = (color, layer, side) => { const m = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, side, defines, uniforms: { ...U, surfC: { value: null }, surfN: { value: null }, uCol: { value: color }, uLayer: { value: layer }, uIn: { value: box }, uInOn: { value: inside ? 1 : 0 } } }); book.use(m.uniforms); mats.push(m); return m; };
    if (roof) { const [x0, z0, x1, z1, y] = roof, m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .14, z1 - z0), new THREE.MeshStandardMaterial({ color: "#b3a588" })); m.position.set((x0 + x1) / 2, y + .07, (z0 + z1) / 2); m.castShadow = true; m.name = "roof"; root.add(m); }
    root.traverse(o => { if (!o.isMesh || o.material.isShaderMaterial) return; if (o.material.isMeshBasicMaterial) { o.userData.noShadow = true; return; } const a = o.material, big = o.name === "blocks" || o.name === "roof", ground = !o.isInstancedMesh && !big; o.material = make(a.color.clone().multiplyScalar(big || ground ? 1 : .62), big ? 0 : ground ? 3 : -1, ground ? THREE.FrontSide : a.side); a.dispose(); o.userData.depth = D; if (!o.castShadow) o.userData.noShadow = true; });
    return { painted: true, mesh: { material: { uniforms: { uLampFit: { value: 1 } } } }, lamps: [], /** the open sky, or the shade of a room */ at(p, to = out) { const q = inside && p.z < box[1] && p.z > box[0] && p.x > box[2] && p.x < box[3] ? .16 + .34 * Math.max(0, 1 - (box[1] - p.z) / 4.6) ** 2 : 1; for (const v of to) v.set(.42 * q, .3 * q, 0, 0); return to; }, dispose() { for (const m of mats) { book.users.delete(m.uniforms); m.dispose(); } D.dispose(); } };
}
