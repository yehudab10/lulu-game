// THE HOUSE FROM AFAR, in place of the painted picture: from the baker's roof and from the steps in the lane. The same House she walks up to (3d/blender/story/mikdash/dress.py far), a third of the size and a third as far (farplace.json); its back and southern side, nobody up there.
// Behind it stays the sky of look/hill.js with its glow and smoke.
//   const f = await makeFarHouse("sunrise" | "night" | "siege" | "burning" | "steps", { base, low }); scene.add(f.obj); f.light(0…1); f.dispose()
// Burning: tall slow fires out of the roof and between the walls, sparks, the stones red from below. Terrible, and without anybody in it.
import * as THREE from "three";
import { U } from "./light.js";
import { need } from "../net.js";
// colors of the four lights: the open sky, the sun, the lamps behind it, the fire; the haze between (as thick as `haze[3]`)
const LIGHT = {
    sunrise: { sky: [.40, .42, .55], sun: [4.6, 3.05, 1.72], lamp: [0, 0, 0], fire: [0, 0, 0], haze: [.70, .52, .42, .20] },
    night: { sky: [.026, .034, .078], sun: [0, 0, 0], lamp: [2.9, 1.45, .46], fire: [0, 0, 0], haze: [.20, .11, .06, .16] },
    siege: { sky: [.66, .60, .47], sun: [.62, .50, .33], lamp: [0, 0, 0], fire: [0, 0, 0], haze: [.52, .45, .32, .46], dir: [-.72, .42, .55] },
    steps: { sky: [.66, .60, .47], sun: [.75, .60, .40], lamp: [0, 0, 0], fire: [0, 0, 0], haze: [.52, .45, .32, .40], dir: [-.72, .42, .55] },
    // (an afternoon of Sukkos, over the roofs; the sun where town.js has it)
    day: { sky: [.50, .54, .64], sun: [2.7, 2.1, 1.35], lamp: [0, 0, 0], fire: [0, 0, 0], haze: [.70, .68, .64, .26], dir: [.80, .44, .41] },
    burning: { sky: [.020, .011, .020], sun: [0, 0, 0], lamp: [0, 0, 0], fire: [1.02, .33, .105], haze: [.13, .040, .015, .17] },
};
const VERT = `attribute vec4 light, kind; varying vec4 vL; varying vec3 vN, vP; varying vec2 vU; flat varying vec2 vK; void main() { vL = light * light; vL.zw *= 2.5; vP = position * SC + vec3(MID); vN = normal; vU = uv / 50.; vK = vec2(kind.x, kind.y / 255.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const FRAG = `precision highp float; varying vec4 vL; varying vec3 vN, vP; varying vec2 vU; flat varying vec2 vK; uniform vec3 uSky, uSun, uLamp_, uFire_, uDir; uniform vec4 uHaze_; uniform float uK, uTime, uGrain;
float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float no(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
void main() { int k = int(vK.x + .5); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float px = max(fwidth(vU.x), fwidth(vU.y)), al = abs(n.x) > abs(n.z) ? vP.z : vP.x; vec2 b = vec2(al / 4.6 + .5 * mod(floor(vP.y / 2.46), 2.), vP.y / 2.46); float id = hs(floor(b));
    vec3 a = k == 1 ? vec3(.68, .73, .77) : k == 2 ? vec3(.69, .74, .66) : k == 4 || k == 11 ? vec3(.80, .56, .20) : k == 6 ? vec3(.07) : k == 9 ? vec3(.03) : k == 5 ? vec3(.30, .17, .09) : vec3(.84, .80, .73); if (k < 4) a *= .90 + .16 * id; a *= mix(1., .90 + .2 * no(vec2(al * .5, vP.y * .12)), .8);
    /* (dust rises from the floor, rain runs down) */ vec3 L = uSky * vL.x;
#ifdef RISING
    float edge = mix(62., -6., smoothstep(0., .9, uK)); L *= mix(.42, 1., uK); L += uSun * vL.y * smoothstep(edge - 3., edge + 5., vP.y + 1.5 * no(vec2(al * .2, 3.)));
#else
    L += uSun * max(dot(n, uDir), 0.) * vL.x;
#endif
    L += uLamp_ * vL.z * uK * (1. + .05 * sin(uTime * 5.1) + .04 * sin(uTime * 8.3 + 1.));
#ifdef BURNING
    float T = uTime, f = .62 + .75 * no(vec2(al * .07 + T * .35, vP.y * .06 - T * .8)) + .22 * sin(T * 1.9 + al * .1) * no(vec2(T * .9, al * .05)); /* from below and from the roof; what is baked only breaks it up */ float up_ = 1.25 * exp(-max(vP.y - 14., 0.) / 13.) + .75 * exp(-max(57. - vP.y, 0.) / 5.) + .16; L += uFire_ * up_ * (.35 + .65 * min(vL.w * 1.1, 1.)) * f * 1.35 * uK; float jo = abs(fract((vP.y - 10.82) / 2.46 + .5) - .5) * 2.46; a = mix(a, vec3(.84, .80, .73), .6) * mix(1., .80, (1. - smoothstep(.05, .12 + px, jo)) * step(vP.y, 58.)); /* soot, where it has come out */ float so = smoothstep(.42, .75, no(vec2(al * .16, vP.y * .05 + 4.))) * smoothstep(6., 30., vP.y); a *= mix(1., .55, so * .8); if (k == 5) a = vec3(.42, .36, .30); /* (a wooden door mustn't draw the eye here) */
#endif
    vec3 c = a * L; if (k == 4 || k == 11) c += vec3(1., .7, .3) * uSun * vL.y * .5; float h = uHaze_.w * (1. + .9 * exp(-max(vP.y - 10., 0.) / 9.)); c = mix(c, uHaze_.rgb * mix(.45, 1., uK), min(h, .75)); c = pow(c / (1. + .30 * c), vec3(1. / 2.2)) + (hs(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; gl_FragColor = vec4(c, 1.); }`;
const FIRE_V = `uniform vec4 uA, uB; varying vec2 v; varying float vW; void main() { vW = length(uB.xz - uA.xz); v = vec2(position.x * vW, position.y * uA.w); gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(uA.x, uB.x, position.x), uA.y + v.y, mix(uA.z, uB.z, position.x), 1.); }`;
/* metres all the way: the smallest curl is as large as a man, and a flame needs seconds to climb the wall. That is what makes it large */
const FIRE_F = `precision highp float; uniform vec4 uA, uB; uniform float uTime, uK; varying vec2 v; varying float vW; float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float no(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
float fb(vec2 p) { float a = .5, s = 0.; for (int i = 0; i <
#ifdef LOW
4
#else
5
#endif
; i++) { s += a * no(p); p = p * mat2(1.6, 1.2, -1.2, 1.6) + 5.1; a *= .5; } return s; }
void main() { float t = uTime, sd = uB.y, y = v.y / uA.w; vec2 p = vec2(v.x * .19 + sd * 9., v.y * .088 - t * .27); vec2 w = vec2(no(p * 1.5 + 3.), no(p * 1.5 + 17.)) - .5; p += w * vec2(.75, .55); float d = fb(p * vec2(1.9, 1.5)), ed = smoothstep(0., .16, v.x / vW) * smoothstep(1., .84, v.x / vW), pro = (no(vec2(v.x * .085 + sd, t * .11)) - .5) * .75, b = (d - .47) * 2.5 + pro + .52 * uB.w - y * 1.75 - (1. - ed) * .9; b *= smoothstep(0., .4, uK + .1);
    float I = smoothstep(-.02, .95, b); vec3 c = vec3(.62, .060, .006) * I * 1.4 + vec3(1., .27, .030) * I * I * 1.05 + vec3(1., .66, .26) * pow(I, 6.) * .75; float a = smoothstep(-.02, .32, b) * .94;
    /* what doesn't burn goes up black */ float s2 = smoothstep(-1.1, -.10, b + (d - .5) * .9) * smoothstep(1., .5, y) * (1. - a) * .62; vec3 sm = vec3(.030, .012, .010) + vec3(.30, .055, .012) * exp(-y * 3.) * d; float al = a + s2; c = (c * a + sm * s2) / max(al, .001); c = pow(c / (1. + .30 * c), vec3(1. / 2.2)); gl_FragColor = vec4(c * al, al) * smoothstep(0., .25, uK); }`;
export async function makeFarHouse(kind, { base = "assets/story/", low = false } = {}) {
    const P = LIGHT[kind], buf = await (await need(base + "mountwalk/mount_far.bin")).arrayBuffer(), n = new DataView(buf).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), g = new THREE.BufferGeometry(), obj = new THREE.Group(); let o = 4 + n; const put = (k, T, s, b, no) => { g.setAttribute(k, new THREE.BufferAttribute(new T(buf, o, M.n * s), s, no)); o += M.n * s * b; };
    put("position", Int16Array, 4, 2, true); put("normal", Int8Array, 4, 1, true); put("kind", Uint8Array, 4, 1, false); put("uv", Int16Array, 2, 2, false); put("light", Uint8Array, 4, 1, true); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o, M.t * 3), 1)); const v = a => ({ value: new THREE.Vector3(...a) }), w = M.place[kind === "steps" ? "steps" : "roof"], burning = kind === "burning";
    const u = { uSky: v(P.sky), uSun: v(P.sun), uLamp_: v(P.lamp), uFire_: v(P.fire), uDir: { value: new THREE.Vector3(...(P.dir || [0, 1, 0])).normalize() }, uHaze_: { value: new THREE.Vector4(...P.haze) }, uK: { value: 1 }, uTime: U.uTime, uGrain: U.uGrain }, mat = new THREE.ShaderMaterial({ vertexShader: VERT.replace("SC", M.scale.toFixed(4)).replace("MID", M.mid.map(q => q.toFixed(3)).join()), fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide, defines: { ...(kind === "sunrise" ? { RISING: 1 } : {}), ...(burning ? { BURNING: 1 } : {}) } }), stone = new THREE.Mesh(g, mat);
    stone.scale.setScalar(M.scale); stone.position.set(...M.mid); stone.frustumCulled = false; const house = new THREE.Group(); house.add(stone); house.scale.setScalar(w.scale); house.rotation.y = w.turn * Math.PI / 180; house.position.set(...w.position); house.updateMatrixWorld(true); obj.add(house); obj.name = "hill_far"; stone.name = "hill_house"; obj.userData.noShadow = stone.userData.noShadow = true;
    const sheets = []; let sparks = null; const at = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(house.matrix);
    if (burning) {          // walls of fire: [from x, z, to x, z, foot, height, how strong, seed]. The stones before them hide their feet
        for (const [x0, z0, x1, z1, y, h, q, sd] of [[-9.5, 5, 25, -5, 52, 46, 1.75, 1.3], [29, -22, 31, 21, 52, 34, 1.45, 7.7], [-26, 25, 40, 25, 14, 30, 1.35, 4.1], [-30, -27, -30, 27, 13, 30, 1.45, 9.2], [50, -20, 52, 24, 14, 34, 1.5, 3.3]]) { const G = new THREE.PlaneGeometry(1, 1).translate(.5, .5, 0), M_ = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, defines: low ? { LOW: 1 } : {}, uniforms: { uTime: U.uTime, uK: u.uK, uA: { value: new THREE.Vector4(x0, y, z0, h) }, uB: { value: new THREE.Vector4(x1, sd, z1, q) } }, vertexShader: FIRE_V, fragmentShader: FIRE_F }), m = new THREE.Mesh(G, M_); m.frustumCulled = false; m.renderOrder = 13; m.name = "hill_fire"; m.userData.noShadow = true; house.add(m); sheets.push(m); }
        const N = low ? 70 : 150, A = new Float32Array(N * 3), B = new Float32Array(N * 2); for (let k = 0; k < N; k++) { const f = M.fires[k % M.fires.length], q = Math.sin(k * 91.7) * 43758.5, e = q - Math.floor(q), p = at(f[0] + (e - .5) * 14, f[1], f[2] + ((e * 7.3) % 1 - .5) * 14); A.set([p.x, p.y, p.z], k * 3); B.set([e, (e * 13.7) % 1], k * 2); } const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(A, 3)); G.setAttribute("who", new THREE.BufferAttribute(B, 2));
        sparks = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uK: u.uK }, vertexShader: "attribute vec2 who; uniform float uTime, uK; varying float vA; void main() { float t = fract(uTime * (.045 + .05 * who.y) + who.x); vec3 p = position; p.y += 14. * t * (.5 + who.y); p.x += 3.2 * t * t + sin(uTime * .9 + who.x * 40.) * .5 * t; vA = smoothstep(0., .06, t) * smoothstep(1., .35, t) * (.5 + .5 * sin(uTime * (3. + 5. * who.x) + who.y * 30.)) * uK; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); gl_PointSize = 1. + 1.1 * who.x; }", fragmentShader: "precision highp float; varying float vA; void main() { gl_FragColor = vec4(vec3(1., .38, .10) * vA * .8, 1.); }" })); sparks.frustumCulled = false; sparks.renderOrder = 15; sparks.name = "hill_sparks"; obj.add(sparks);
    }
    return { obj, kind, u, triangles: M.t, light(k) { u.uK.value = Math.max(0, Math.min(1, k)); return this; }, dispose() { obj.removeFromParent(); g.dispose(); mat.dispose(); for (const f of [...sheets, sparks]) if (f) { f.geometry.dispose(); f.material.dispose(); } } };
}
