// THE WAY IN, CLOSE UP: a stone on a kitchen table, a hand that turns it, and what's under it changing (script/1-the-way-in.md, part 3).
//   const w = await makeWayIn(renderer, { tier, base });  w.spin();  w.frame(dt);  w.on = (what, how) => …;  w.turns  w.deep  w.down()  w.lift()  w.dispose();
// Every spin runs longer than the one before, whatever she does; the fifth doesn't stop. on("tk", loudness) each time an edge touches the table, on("falls"), on("runs") when it goes by itself, on("there") when it's all wood and lamplight.
import * as THREE from "three";
import { makeLook } from "./index.js";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { picture } from "./pack.js";
import { loadThings, surfaces } from "./world.js";
const v = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, TOP = .76, R = .017, H = .0085, TAU = Math.PI * 2;
// the bulb over the kitchen table, and a room in Spain with one lamp
const BULB = { up: ["#dfe6ee", .16], low: ["#cfd3da", .13], ground: ["#b9ad98", .16], glow: ["#000000", 0], glowDir: [0, 1, 0], key: ["#000000", 0], keyDir: [.2, .9, .3], fill: ["#eef0f2", .05], fog: ["#05060a", 0], fogD: 0, expo: 1.12, lift: [.004, .005, .010], gain: [.99, 1, 1.01], sat: .96, con: 1.06 };
const LAMP = { up: ["#4a4a66", .10], low: ["#6a4a3a", .10], ground: ["#5a3a26", .13], glow: ["#000000", 0], glowDir: [0, 1, 0], key: ["#000000", 0], keyDir: [.2, .9, .3], fill: ["#7c6a78", .03], fog: ["#05060a", 0], fogD: 0, expo: 1.30, lift: [.010, .007, .014], gain: [1.02, 1, .97], sat: .92, con: 1.10 };
const TV = `varying vec3 vW; varying vec2 vU; varying float vD; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vU = uv; vec4 m = viewMatrix * w; vD = -m.z; gl_Position = projectionMatrix * m; }`;
const TF = `precision highp float; ${COMMON} uniform sampler2D aC, aN, bC, bN; uniform float uDeep; uniform vec4 uStone; uniform vec3 uTilt; varying vec3 vW; varying vec2 vU; varying float vD;
void main() {
    vec2 q = vU, e = abs(q - .5) * 2.; float n = vnoise(q * vec2(26., 20.)) * .6 + vnoise(q * vec2(90., 70.)) * .4, far = length((q - vec2(.5)) * vec2(1.33, 1.));
    /* first the flowers go, then the shine, then it was never plastic. From the edges in: nobody looks there */
    float fl = smoothstep(.0, 1., (uDeep - .10) * 2.6 + (far - .30) * 1.1 + (n - .5) * .35), wo = smoothstep(.0, 1., (uDeep - .46) * 2.4 + (far - .30) * 1.1 + (n - .5) * .30);
    vec3 a = texture2D(aC, q).rgb, b = texture2D(bC, q).rgb, cream = vec3(.86, .80, .66) * (.97 + .06 * n); a = mix(a, cream, fl); vec3 na = texture2D(aN, q).xyz * 2. - 1., nb = texture2D(bN, q).xyz * 2. - 1.; vec3 c = mix(a, b, wo), t = normalize(mix(na, nb, max(wo, fl * .35))); c = c * c * (c * .3 + .7);
    vec3 N = normalize(vec3(t.x, t.z, t.y)), V = normalize(cameraPosition - vW), S = vec3(0.), L = around(N) + uFill; float shine = mix(1., .16, max(wo, fl * .55)), pw = mix(120., 26., max(wo, fl * .6));
    /* the dark right under the stone: always, or it floats */
    vec2 d0 = (vW.xz - uStone.xz); float hh = uStone.w, touch = 1. - .72 * exp(-dot(d0, d0) / (.00006 + hh * hh * .25)) * exp(-hh * 26.);
    for (int i = 0; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float d = length(r), RR = uLampP[i].w; if (d > RR * 2.) continue; r /= d; float sh = i == 0 ? lampShade(vW, vec3(0., 1., 0.)) : 1.; vec3 k = uLampC[i] / (1. + d * d * 1.6) * smoothstep(RR * 2., RR * .3, d) * sh; L += k * max(dot(N, r), 0.); S += k * pow(max(dot(N, normalize(r + V)), 0.), pw) * shine * 1.3; }
    { vec2 g = vW.xz - vec2(.02, -.05); L *= mix(1., .16 + .84 * exp(-dot(g, g) * 34.), smoothstep(.35, .9, uDeep)); } vec3 col = c * L * touch + S * .5; gl_FragColor = vec4(develop(col), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
const SV = `attribute vec3 normal2; varying vec3 vW, vN, vO; varying vec2 vU; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal2; vO = position; vU = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SF = `precision highp float; ${COMMON} uniform sampler2D mC, mN; uniform mat3 uRot; varying vec3 vW, vN, vO; varying vec2 vU;
void main() { vec4 t = texture2D(mC, vU); vec3 c = t.rgb * t.rgb * (t.rgb * .3 + .7), g = normalize(vN), N = normalize(mix(g, normalize(uRot * (texture2D(mN, vU).xyz * 2. - 1.)), .8)), V = normalize(cameraPosition - vW); float ao = t.a, near = smoothstep(${TOP.toFixed(3)}, ${(TOP + .02).toFixed(3)}, vW.y); vec3 L = (around(N) * mix(.45, 1., near) + uFill) * ao, S = vec3(0.);
    for (int i = 0; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float d = length(r), R = uLampP[i].w; if (d > R * 2.) continue; r /= d; float sh = i == 0 ? lampShade(vW, g * .25) : 1.; vec3 k = uLampC[i] / (1. + d * d * 1.6) * smoothstep(R * 2., R * .3, d) * sh; L += k * smoothstep(-.12, 1., dot(N, r)) * mix(.5, 1., ao); S += k * pow(max(dot(N, normalize(r + V)), 0.), 18.) * .10; }
    /* light thrown up from the table */ L += (uLampC[0] + uLampC[1]) * max(-N.y, 0.) * .10 * mix(1., .4, near);
    gl_FragColor = vec4(develop(c * L + S * ao), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
/** a waxed thread: heavy enough to lie down, stiff enough to keep a curl; one end in the boot, the other loose on the table */
function makeThread(n = 34, seg = .0042) {
    const P = Array.from({ length: n }, (_, i) => v(-.1 + i * .004, TOP + .03, -.05 + i * .003)), O = P.map(p => p.clone()), D = P.map(p => p.clone()), S5 = 5, pos = new Float32Array(n * S5 * 3), nor = new Float32Array(n * S5 * 3), I = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < S5; k++) { const a = i * S5 + k, b = i * S5 + (k + 1) % S5; I.push(a, a + S5, b, b, a + S5, b + S5); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal2", new THREE.BufferAttribute(nor, 3)); g.setIndex(I); const m = new THREE.ShaderMaterial({ uniforms: { ...U, uK: { value: 0 } }, vertexShader: "attribute vec3 normal2; varying vec3 vW, vN; void main() { vW = position; vN = normal2; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: `precision highp float; ${COMMON} uniform float uK; varying vec3 vW, vN; void main() { vec3 n = normalize(vN), V = normalize(cameraPosition - vW), L = around(n) * .8 + uFill, S = vec3(0.); for (int i = 0; i < 2; i++) { vec3 r = uLampP[i].xyz - vW; float d = length(r); r /= d; vec3 k = uLampC[i] / (1. + d * d * 1.6); L += k * smoothstep(-.4, 1., dot(n, r)); S += k * pow(max(dot(n, normalize(r + V)), 0.), 24.) * .35; } gl_FragColor = vec4(develop((vec3(.40, .29, .17) * L + S * .5) * uK), 1.); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; mesh.userData.noShadow = true; let first = true; const d = v(0, 0, 0), a = v(0, 0, 0), b = v(0, 0, 0), t = v(0, 0, 0), UP = v(0, 1, 0);
    return { mesh, P, step(dt, at, pull, k) {
        m.uniforms.uK.value = k; if (first) { first = false; P.forEach((p, i) => { const s = i / n; p.set(at.x + .055 * s + .018 * Math.sin(s * 5), Math.max(TOP + .001, at.y - i * seg * .9), at.z + .050 * s + .022 * Math.sin(s * 7)); O[i].copy(p); }); }
        const h = Math.min(dt, 1 / 30) / 2; for (let z = 0; z < 2 && h > 0; z++) { for (let i = 1; i < n; i++) { const p = P[i], o = O[i], low = p.y < TOP + .0018, f = low ? .80 : .985; d.copy(p).sub(o).multiplyScalar(f); o.copy(p); p.add(d); p.y -= 6.5 * h * h; }
            for (let r = 0; r < 18; r++) { P[0].copy(at); for (let i = 0; i < n - 1; i++) { d.copy(P[i + 1]).sub(P[i]); const l = d.length() || 1e-6, c = (l - seg) / l; if (i) { P[i].addScaledVector(d, c * .5); P[i + 1].addScaledVector(d, -c * .5); } else P[1].addScaledVector(d, -c); } for (let i = 0; i < n - 2; i++) { d.copy(P[i + 2]).sub(P[i]); const l = d.length() || 1e-6, w = seg * 1.86; if (l < w) { const c = (l - w) / l * .25; if (i) P[i].addScaledVector(d, c); P[i + 2].addScaledVector(d, -c); } } for (const p of P) if (p.y < TOP + .0010) p.y = TOP + .0010; } }
        for (let i = 0; i < n; i++) D[i].copy(P[i]); for (let r = 0; r < 3; r++) { t.copy(D[0]); for (let i = 1; i < n - 1; i++) { a.copy(D[i]); D[i].multiplyScalar(2).add(t).add(D[i + 1]).multiplyScalar(.25); t.copy(a); } }                    // (drawn rounder than it's reckoned)
        for (let i = 0; i < n; i++) { t.copy(D[Math.min(n - 1, i + 1)]).sub(D[Math.max(0, i - 1)]).normalize(); a.crossVectors(t, UP); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); b.crossVectors(a, t); const r = .00062 * (i > n - 3 ? .55 : 1); for (let k5 = 0; k5 < S5; k5++) { const w = k5 / S5 * TAU, c = Math.cos(w), s = Math.sin(w), j = (i * S5 + k5) * 3; for (const [q, e] of [["x", 0], ["y", 1], ["z", 2]]) { nor[j + e] = a[q] * c + b[q] * s; pos[j + e] = D[i][q] + nor[j + e] * r; } } } g.attributes.position.needsUpdate = g.attributes.normal2.needsUpdate = true;
    }, dispose() { g.dispose(); m.dispose(); mesh.removeFromParent(); } };
}
/** how long the first four turns run, seconds; the fifth doesn't stop */
export const RUNS = [2.2, 3.6, 5.4, 7.6];
export async function makeWayIn(renderer, { tier = "medium", base = "assets/story/", people = true, ...rest } = {}) {
    const L = await makeLook(renderer, { tier, base, ...rest }), S = L.scene, at = base + "wayin/"; L.sky.visible = false; S.background = new THREE.Color("#050507"); const small = { low: 1 / 3, medium: 2 / 3 }[tier] || 1, P = f => picture(at + f, { size: small, plain: true });
    const got = await Promise.allSettled([fetch(at + "stone.stone").then(r => r.arrayBuffer()), picture(at + "stone_c", { size: 1, plain: true }), picture(at + "stone_n", { size: 1, plain: true }), P("table_a_c"), P("table_a_n"), P("table_b_c"), P("table_b_n")]), lost = got.find(g => g.status === "rejected"); if (lost) { got.forEach(g => g.value && g.value.dispose && g.value.dispose()); await L.dispose(); throw lost.reason; } const [sb, sC, sN, aC, aN, bC, bN] = got.map(g => g.value);
    const own = [sC, sN, aC, aN, bC, bN]; for (const t of own.slice(2)) { t.anisotropy = 4; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
    // ---- the table: 72 × 54 cm of it is painted, round that it goes on mirrored (an upright phone sees farther)
    const TW = 1.08, TD = 1.08, tg = new THREE.PlaneGeometry(TW, TD).rotateX(-Math.PI / 2), uDeep = { value: 0 }, uStone = { value: new THREE.Vector4(0, 0, 0, 0) }, tm = new THREE.ShaderMaterial({ vertexShader: TV, fragmentShader: TF, defines: L.T.soft ? { SOFT: 1 } : {}, uniforms: { ...U, aC: { value: aC }, aN: { value: aN }, bC: { value: bC }, bN: { value: bN }, uDeep, uStone, uTilt: { value: v(0, 0, 0) } } }), table = new THREE.Mesh(tg, tm); { const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - .5) * TW / .72 + .5, (uv.getY(i) - .5) * TD / .54 + .5); } table.position.set(0, TOP, .02); S.add(table); table.userData.noShadow = true;
    // ---- the stone
    const n = new DataView(sb).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(sb, 8, n))), f = new THREE.InterleavedBuffer(new Float32Array(sb.slice(8 + n, 8 + n + meta.n * 32)), 8), sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.InterleavedBufferAttribute(f, 3, 0)); sg.setAttribute("normal2", new THREE.InterleavedBufferAttribute(f, 3, 3)); sg.setAttribute("uv", new THREE.InterleavedBufferAttribute(f, 2, 6)); sg.setIndex(new THREE.BufferAttribute(new Uint16Array(sb.slice(8 + n + meta.n * 32)), 1)); sg.boundingSphere = new THREE.Sphere(v(0, 0, 0), 3);
    const uRot = { value: new THREE.Matrix3() }, sm = new THREE.ShaderMaterial({ vertexShader: SV, fragmentShader: SF, defines: L.T.soft ? { SOFT: 1 } : {}, uniforms: { ...U, mC: { value: sC }, mN: { value: sN }, uRot } }), stone = new THREE.Mesh(sg, sm); stone.scale.setScalar(.01); S.add(stone);
    stone.userData.depth = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    // ---- light: the bulb, then the lamp
    const bulb = L.lamp([.06, 1.62, -.10], { color: "#fff4df", k: 2.6, reach: 4, flicker: .10 }), candil = L.lamp([.20, 1.00, -.24], { color: "#ffa65e", k: 2.6, reach: 3, flicker: 1.3 }); candil.on = 0; L.shadowLamp = bulb; L.lampAt = v(0, TOP, 0);
    // ---- whose hand it is
    let her = null, him = null, boots = null, boot = null, thread = null; const sleeve = [new THREE.Color("#4f8fc0"), new THREE.Color()], skin = [new THREE.Color(1.42, 1.24, 1.16), new THREE.Color(1, 1, 1)];      // Lulu's own, then Oro's
    if (people) {
        her = await L.person("orohand", { close: true }); her.place(-.02, .53, Math.PI); her.sitOn(.42); her.lean = .12; her.p.mesh.material.uniforms.uFloor.value = -1; sleeve[1].copy(her.p.mesh.material.uniforms.uTint.value[1]); const c = sleeve[0], l = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(1.7); her.arm("L", "own", { at: v(.24, .70, .16), grip: .4, thumb: .3 });
        him = await L.person("mosehand", { gait: "man", close: true }); him.place(-.46, -.42, .95); him.sitOn(.44); him.lean = .20; him.arm("L", "own", { at: v(.16, .74, .22), grip: .4, thumb: .3 }); him.obj.visible = false; boots = await loadThings(at + "boot.things", surfaces(base + "surf/surf", Math.min(.25, L.T.surf)), { defines: L.T.soft ? { SOFT: 1 } : {} }); boot = boots.make("boot", him); boot.visible = false; S.add(boot); thread = makeThread(); S.add(thread.mesh);
    }
    const w = { L, turns: 0, deep: 0, on: null, her, him, stone, table, state: "lies", hand: "rests" }; let t = 0, T = 0, roll = 0, head = .6, lean = Math.PI / 2, wob = 0, away = v(0, 0, 0), push = 0, last = 0, flat = 0, want = 0; const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), X = v(1, 0, 0), Y = v(0, 1, 0), m = new THREE.Matrix4(), tell = (a, b) => w.on && w.on(a, b);
    /** she gives it a turn. While it runs by itself: a little push */
    w.spin = () => { if (w.hand === "flat") return; if (w.state === "runs") { push = 1; wob *= .4; return; } if (w.state === "turns" && t < T * .45) { push = 1; return; } const i = w.turns++; t = 0; T = i < RUNS.length ? RUNS[i] : 1e9; w.state = i < RUNS.length ? "turns" : "runs"; push = 1; if (w.state === "runs") tell("runs"); };
    /** a hand comes down flat on it */
    w.down = () => { w.hand = "flat"; w.state = "held"; t = 0; }; w.lift = () => { w.hand = "rests"; w.state = "lies"; };
    /** nobody at the controller: her finger pushes it */
    w.nudge = () => { if (w.state === "lies") w.spin(); };
    function turn(dt) {
        t += dt; const up = Math.PI / 2; if (w.state === "turns" || w.state === "runs") {
            const s = w.state === "runs" ? .38 + .10 * Math.sin(t * .7) : clamp(t / T), sp = (w.state === "runs" ? 1.9 : 2.3) * (1 - .62 * s); head += dt * sp * TAU; roll += dt * sp * .9; const rise = ease(0, .22, t); const limp = .05 + .16 * s; wob += (limp * (1 + .5 * Math.sin(head * .5)) - wob) * Math.min(1, dt * 5);
            const fall = w.state === "runs" ? 0 : ease(.74, 1, s) ** 2; lean = up * (1 - rise) + rise * (wob * Math.sin(head + .8) + (fall * up)); away.x += Math.cos(head * .11) * dt * .006; away.z += Math.sin(head * .13) * dt * .005; away.multiplyScalar(1 - dt * .25);
            const beat = Math.floor(head / TAU + (fall > .2 ? t * 6 * fall : 0)); if (beat !== last) { last = beat; if (s > .25) tell("tk", .15 + .8 * Math.max(fall, (s - .25) * .5)); }
            if (s >= 1) { w.state = "falls"; t = 0; tell("falls"); }
        } else if (w.state === "falls") { const k = clamp(t / .62); lean = up - .16 * (1 - k) ** 1.5 * Math.abs(Math.cos(t * (16 + 30 * k))); head += dt * 4 * (1 - k); const b = Math.floor(t * (5 + 9 * k)); if (b !== last && k < 1) { last = b; tell("tk", .7 * (1 - k)); } if (k >= 1) { w.state = "lies"; t = 0; tell("lies"); } }
        else if (w.state === "held") { const k = ease(0, .16, t); lean += (up - lean) * k; } else lean = up;
        want = clamp((w.turns - 1.6) / 3.2 + (w.state === "runs" ? t * .10 : 0)); w.deep += (want - w.deep) * Math.min(1, dt * (.28)); if (want - w.deep < .02 && want >= 1 && !w.told) { w.told = true; tell("there"); }
        const c = Math.cos(lean), s = Math.sin(lean), y = R * Math.abs(c) + H * Math.abs(s); q0.setFromAxisAngle(Y, -head); q1.setFromAxisAngle(X, Math.PI / 2 - lean); stone.quaternion.copy(q0).multiply(q1).multiply(q1.setFromAxisAngle(Y, roll * TAU + .7)); stone.position.set(away.x, TOP + y + .0004, away.z); stone.updateMatrixWorld(); uRot.value.setFromMatrix4(m.makeRotationFromQuaternion(stone.quaternion)); uStone.value.set(stone.position.x, 0, stone.position.z, y);
    }
    /** her hand: where the wrist is, seen from the stone, when it has let go / when it turns it; how far the fingers close: just let go, turning, resting; curl: first finger, middle, ring, little (a right hand from above: thumb nearest, then the first finger, the others behind it) */
    w.hers = { off: [.100, .046, .086], on: [.090, .047, .080], grip: [.14, .34, .18], thumb: [.0, .30, .05], f: [.32, -.20, .92], p: [.38, -.92, -.06], curl: [-.08, .55, .75, .85] };
    const _h = v(0, 0, 0);
    function hands(dt) {
        if (!her) return; push = Math.max(0, push - dt * 2.2); const p = Math.sin(clamp(push) * Math.PI), near = w.state === "lies" ? 1 : w.state === "runs" ? .55 : .35, s = stone.position; her.obj.updateMatrixWorld(); if (w.hand === "flat") { _h.set(s.x + .012, TOP + .033, s.z + .088); her.arm("R", "own", { at: her.obj.worldToLocal(_h.clone()), grip: -.12, thumb: .10, slow: .16, elbow: [-1, -.3, -.2], q: her.handTurn("R", [.10, .02, 1], [0, -1, .02]) }); return; }
        const H = w.hers, lie = w.state === "lies" && p < .01, e = p, mix = (a, b) => a + (b - a) * e; _h.set(s.x + mix(H.off[0], H.on[0]), TOP + mix(H.off[1], H.on[1]), s.z + mix(H.off[2], H.on[2])); const a = her.arms.R, q = her.obj.worldToLocal(_h.clone()); if (a.mode !== "own" || !a.at || w.rehand) { w.rehand = false; her.arm("R", "own", { at: q, grip: H.grip[0], thumb: H.thumb[0], elbow: [-1, -.35, -.2], q: her.handTurn("R", H.f, H.p) }); } else a.at.lerp(q, 1 - Math.exp(-dt * 11)); a.grip += (mix(lie ? H.grip[2] : H.grip[0], H.grip[1]) - a.grip) * (1 - Math.exp(-dt * 14)); a.thumb += (mix(lie ? H.thumb[2] : H.thumb[0], H.thumb[1]) - a.thumb) * (1 - Math.exp(-dt * 14)); a.each = H.curl.map((c, i) => c + (i ? .06 : 1) * (a.grip - H.grip[0]));
    }
    /** at the edge of the picture: a hand, half a boot, and now and then he pulls the thread through */
    let pt = 1.2; const PO = w.pose = { boot: [-.118, .070, -.078], turn: [0, .95, 0], hand: [-.060, -.020, -.030], f: [.25, -.10, 1], p: [.75, .6, -.1], grip: .25, thumb: .5, sew: [-.024, -.030, .090] }, _b = v(0, 0, 0), _q = new THREE.Vector3();
    function his(dt, k) {
        const on = k > .01, u = him.p.mesh.material.uniforms; him.obj.visible = boot.visible = thread.mesh.visible = on; if (!on) return; u.uSeen.value.set(k, k); for (const e of u.uPr.value) e.set(.55 * k, 0, .16 * k, .22 * k);
        pt += dt; const c = pt % 4.6, pull = ease(0, .7, c) * (1 - ease(.95, 1.9, c)), br = Math.sin(pt * 1.4) * .0012; boot.position.set(PO.boot[0] - .010 * pull, TOP + PO.boot[1] + .004 * pull + br, PO.boot[2] - .004 * pull); boot.rotation.set(PO.turn[0] - .05 * pull, PO.turn[1] + .05 * pull, PO.turn[2] + .04 * pull); boot.updateMatrixWorld();
        boot.localToWorld(_b.set(...PO.hand)); him.obj.updateMatrixWorld(); him.obj.worldToLocal(_b); const a = him.arms.R; if (a.mode !== "own" || w.repose) { w.repose = false; him.arm("R", "own", { at: _b.clone(), grip: PO.grip, thumb: PO.thumb, elbow: [-1, -.5, -.4], slow: .01, q: him.handTurn("R", PO.f, PO.p) }); } else a.at.copy(_b);
        boot.localToWorld(_q.set(...PO.sew)); thread.step(dt, _q, pull, k);
    }
    /** one picture. The light is hers to change: nothing cuts */
    w.frame = (dt, dry) => {
        turn(dt); hands(dt); const d = w.deep, li = ease(.30, .86, d), stop = ease(.18, .34, d); L.moment(BULB, LAMP, li); bulb.flicker = .10 * (1 - stop) + (d < .2 && Math.sin(U.uTime.value * 2.7) > .985 ? 3 : 0); bulb.on = 1 - li; candil.on = li * (li > .02 ? 1 : 0); uDeep.value = d; if (L.shadowLamp !== (li > .5 ? candil : bulb)) L.shadowLamp = li > .5 ? candil : bulb;
        if (her) { const u = her.p.mesh.material.uniforms; u.uTint.value[1].copy(sleeve[0]).lerp(sleeve[1], ease(.42, .92, d)); u.uTint.value[0].copy(skin[0]).lerp(skin[1], ease(.36, .90, d)); u.uSeen.value.set(1, 1); for (const e of u.uPr.value) e.set(.5, 0, .10, .10); }
        if (him) his(dt, ease(.55, .95, d));
        L.frame(dt, dry); };
    const cam = L.camera; w.look = (asp = cam.aspect) => { cam.aspect = asp; cam.position.set(.035, TOP + .27, .30); cam.fov = asp < 1 ? 34 : 21; cam.lookAt(.012, TOP + .008, -.004); cam.updateProjectionMatrix(); }; w.look(); L.center = v(0, TOP, 0); L.blur = .8; if (L.post) L.post.u.focus.value.set(.385, .10, .8);
    /** straight to a point of it, for a test or somebody who comes back */
    w.at = (turns, deep) => { w.turns = turns; w.deep = deep; w.state = "lies"; };
    w.warm = async () => { if (him) him.obj.visible = true; w.frame(0, true); if (renderer.compileAsync) await renderer.compileAsync(S, cam); w.frame(0); };
    const end = L.dispose; w.dispose = async () => { for (const o of own) o.dispose(); tg.dispose(); tm.dispose(); if (thread) thread.dispose(); if (boots) boots.dispose(); sg.dispose(); sm.dispose(); stone.userData.depth.dispose(); await end.call(L); }; return w;
}
