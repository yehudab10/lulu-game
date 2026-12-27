// THE WAY IN, CLOSE UP: a stone on a kitchen table, a hand that turns it, and what's under it changing (script/1-the-way-in.md, part 3).
//   const w = await makeWayIn(renderer, { tier, base });  w.spin();  w.frame(dt);  w.on = (what, how) => …;  w.turns  w.deep  w.down()  w.lift()  w.dispose();
// Every spin runs longer than the one before, whatever she does; the fifth doesn't stop. on("tk", loudness) each time an edge touches the table, on("falls"), on("runs") when it goes by itself, on("there") when it's all wood and lamplight.
import * as THREE from "three";
import { makeLook } from "./index.js";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { picture } from "./pack.js";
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
/** how long the first four turns run, seconds; the fifth doesn't stop */
export const RUNS = [2.2, 3.6, 5.4, 7.6];
export async function makeWayIn(renderer, { tier = "medium", base = "assets/story/", people = true, ...rest } = {}) {
    const L = await makeLook(renderer, { tier, base, ...rest }), S = L.scene, at = base + "wayin/"; L.sky.visible = false; S.background = new THREE.Color("#050507"); const small = tier === "low" ? .5 : 1, P = f => picture(at + f, { size: small, plain: true });
    const [sb, sC, sN, aC, aN, bC, bN] = await Promise.all([fetch(at + "stone.stone").then(r => r.arrayBuffer()), picture(at + "stone_c", { size: 1, plain: true }), picture(at + "stone_n", { size: 1, plain: true }), P("table_a_c"), P("table_a_n"), P("table_b_c"), P("table_b_n")]);
    const own = [sC, sN, aC, aN, bC, bN]; for (const t of own.slice(2)) t.anisotropy = 4;
    // ---- the table: 72 × 54 cm of it is painted, the rest is dark
    const tg = new THREE.PlaneGeometry(.72, .54).rotateX(-Math.PI / 2), uDeep = { value: 0 }, uStone = { value: new THREE.Vector4(0, 0, 0, 0) }, tm = new THREE.ShaderMaterial({ vertexShader: TV, fragmentShader: TF, defines: L.T.soft ? { SOFT: 1 } : {}, uniforms: { ...U, aC: { value: aC }, aN: { value: aN }, bC: { value: bC }, bN: { value: bN }, uDeep, uStone, uTilt: { value: v(0, 0, 0) } } }), table = new THREE.Mesh(tg, tm); table.position.set(0, TOP, .02); S.add(table); table.userData.noShadow = true;
    // ---- the stone
    const n = new DataView(sb).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(sb, 8, n))), f = new THREE.InterleavedBuffer(new Float32Array(sb.slice(8 + n, 8 + n + meta.n * 32)), 8), sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.InterleavedBufferAttribute(f, 3, 0)); sg.setAttribute("normal2", new THREE.InterleavedBufferAttribute(f, 3, 3)); sg.setAttribute("uv", new THREE.InterleavedBufferAttribute(f, 2, 6)); sg.setIndex(new THREE.BufferAttribute(new Uint16Array(sb.slice(8 + n + meta.n * 32)), 1)); sg.boundingSphere = new THREE.Sphere(v(0, 0, 0), 3);
    const uRot = { value: new THREE.Matrix3() }, sm = new THREE.ShaderMaterial({ vertexShader: SV, fragmentShader: SF, defines: L.T.soft ? { SOFT: 1 } : {}, uniforms: { ...U, mC: { value: sC }, mN: { value: sN }, uRot } }), stone = new THREE.Mesh(sg, sm); stone.scale.setScalar(.01); S.add(stone);
    stone.userData.depth = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    // ---- light: the bulb, then the lamp
    const bulb = L.lamp([.06, 1.62, -.10], { color: "#fff4df", k: 2.6, reach: 4, flicker: .10 }), candil = L.lamp([.20, 1.00, -.24], { color: "#ffa65e", k: 2.6, reach: 3, flicker: 1.3 }); candil.on = 0; L.shadowLamp = bulb; L.lampAt = v(0, TOP, 0);
    // ---- whose hand it is
    let her = null, him = null, shoe = null, thread = null; const sleeve = [new THREE.Color("#4f8fc0"), new THREE.Color()];
    if (people) {
        her = await L.person("orohand", { close: true }); her.place(-.02, .53, Math.PI); her.sitOn(.42); her.lean = .12; her.p.mesh.material.uniforms.uFloor.value = -1; sleeve[1].copy(her.p.mesh.material.uniforms.uTint.value[1]); const c = sleeve[0], l = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(new THREE.Color(l, l, l), .12).multiplyScalar(1.7); her.arm("L", "own", { at: v(.24, .70, .16), grip: .4, thumb: .3 });
        him = await L.person("mose", { gait: "man" }); him.place(-.40, -.44, .85); him.sitOn(.44); him.lean = .22; shoe = (await L.things()).make("shoe", him); him.hold("L", shoe, { turn: [0, -Math.PI / 2, 0] }); const th = thread = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(-.004, .004, -.066), v(.008, .006, -.102), v(.016, -.018, -.114), v(.010, -.040, -.116), v(.014, -.058, -.115)]), 14, .0007, 5), new THREE.MeshBasicMaterial({ color: "#8a6a48" })); shoe.add(th); th.userData.noShadow = true; him.obj.visible = false;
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
    const _h = v(0, 0, 0);
    function hands(dt) {
        if (!her) return; push = Math.max(0, push - dt * 2.2); const p = Math.sin(clamp(push) * Math.PI), near = w.state === "lies" ? 1 : w.state === "runs" ? .55 : .35, s = stone.position; her.obj.updateMatrixWorld(); if (w.hand === "flat") { _h.set(s.x + .012, TOP + .033, s.z + .088); her.arm("R", "own", { at: her.obj.worldToLocal(_h.clone()), grip: -.12, thumb: .10, slow: .16, elbow: [-1, -.3, -.2], q: her.handTurn("R", [.10, .02, 1], [0, -1, .02]) }); return; }
        const out = 1 - p, idle = w.state === "lies" && p < .01; _h.set(s.x + .050 + .040 * out, TOP + .046 + .012 * p, s.z + .068 + .042 * out + (idle ? .006 : 0)); const a = her.arms.R, q = her.obj.worldToLocal(_h.clone()); if (a.mode !== "own" || !a.at) her.arm("R", "own", { at: q, grip: .32, thumb: .45, elbow: [-1, -.35, -.2], q: her.handTurn("R", [.55, -.42, .9], [.55, -.72, -.35]) }); else a.at.lerp(q, 1 - Math.exp(-dt * 11)); a.grip = .30 + .26 * p; a.thumb = .42 + .35 * p;
    }
    /** one picture. The light is hers to change: nothing cuts */
    w.frame = (dt, dry) => {
        turn(dt); hands(dt); const d = w.deep, li = ease(.30, .86, d), stop = ease(.18, .34, d); L.moment(BULB, LAMP, li); bulb.flicker = .10 * (1 - stop) + (d < .2 && Math.sin(U.uTime.value * 2.7) > .985 ? 3 : 0); bulb.on = 1 - li; candil.on = li * (li > .02 ? 1 : 0); uDeep.value = d; if (L.shadowLamp !== (li > .5 ? candil : bulb)) L.shadowLamp = li > .5 ? candil : bulb;
        if (her) { const u = her.p.mesh.material.uniforms; u.uTint.value[1].copy(sleeve[0]).lerp(sleeve[1], ease(.42, .92, d)); u.uSeen.value.set(1, 1); for (const e of u.uPr.value) e.set(.5, 0, .10, .10); } if (him) { const k = ease(.55, .95, d), u = him.p.mesh.material.uniforms; him.obj.visible = k > .01; u.uSeen.value.set(k, k); for (const e of u.uPr.value) e.set(.30 * k, 0, .05 * k, .08 * k); him.obj.updateMatrixWorld(); const a = him.arms.L, q = him.obj.worldToLocal(_h.set(-.112, TOP + .066 + .003 * Math.sin(U.uTime.value * 1.7), -.128)); if (a.mode !== "own") him.arm("L", "own", { at: q.clone(), grip: .55, thumb: .55, elbow: [1, -.6, -.3], q: him.handTurn("L", [-.2, -.3, .9], [-.9, .1, -.2]) }); else a.at.copy(q); }
        L.frame(dt, dry); };
    const cam = L.camera; w.look = (asp = cam.aspect) => { cam.position.set(.035, TOP + .27, .30); cam.fov = asp < 1 ? 34 : 21; cam.lookAt(.012, TOP + .008, -.004); cam.updateProjectionMatrix(); }; w.look(); L.center = v(0, TOP, 0); L.blur = .8; if (L.post) L.post.u.focus.value.set(.385, .10, .8);
    /** straight to a point of it, for a test or somebody who comes back */
    w.at = (turns, deep) => { w.turns = turns; w.deep = deep; w.state = "lies"; };
    w.warm = async () => { if (him) him.obj.visible = true; w.frame(0, true); if (renderer.compileAsync) await renderer.compileAsync(S, cam); w.frame(0); };
    const end = L.dispose; w.dispose = async () => { for (const o of own) o.dispose(); tg.dispose(); tm.dispose(); if (thread) { thread.geometry.dispose(); thread.material.dispose(); } sg.dispose(); sm.dispose(); stone.userData.depth.dispose(); await end.call(L); }; return w;
}
