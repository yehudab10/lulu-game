// THE LIGHT OF A MOMENT. One set of numbers every surface of the story shares: the sky all round, one far light (low sun, moon), up to four lamps,
// the haze, and the grade over the whole picture. A chapter names its moments (dusk, lamplight, before dawn) and glides from one to the next.
import * as THREE from "three";
const C = h => new THREE.Color(h), V = (x, y, z) => new THREE.Vector3(x, y, z);
export const LAMPS = 4;
export const U = {
    uTime: { value: 0 }, uSkyUp: { value: C("#4a5c86") }, uSkyLow: { value: C("#c98a6a") }, uGround: { value: C("#4a3a30") }, uGlowDir: { value: V(-1, .15, .2).normalize() }, uGlow: { value: C("#000000") },
    uKeyDir: { value: V(-.5, .6, .5).normalize() }, uKey: { value: C("#ffb27a") }, uShadowM: { value: new THREE.Matrix4() }, uShadow: { value: null }, uShadowOn: { value: 0 }, uShadowPx: { value: 1 / 1024 },
    uLampP: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -99, 0, 1)) }, uLampC: { value: Array.from({ length: LAMPS }, () => C(0)) }, uLampM: { value: new THREE.Matrix4() }, uLampShadow: { value: null }, uLampShadowOn: { value: 0 },
    uFog: { value: C("#56607f") }, uFogD: { value: new THREE.Vector3(.012, 0, 0) }, uExpo: { value: 1 }, uLift: { value: V(0, 0, 0) }, uGain: { value: V(1, 1, 1) }, uSat: { value: 1 }, uContrast: { value: 1 }, uGrain: { value: .02 },
};
export const MOMENTS = {
    // colours are light, not paint: linear strength is colour × number
    dusk: { up: ["#5b6fa6", .62], low: ["#e0a184", .50], ground: ["#6b5140", .34], glow: ["#ff9a62", .55], glowDir: [-.9, .28, .5], key: ["#ffa468", 1.15], keyDir: [-.72, .42, .55], fog: ["#8d7f95", .55], fogD: .016, expo: 1.0, lift: [.012, .010, .022], gain: [1.03, 1, .97], sat: 1.02, con: 1.04 },
    late: { up: ["#41558f", .50], low: ["#8d7ba3", .34], ground: ["#443a40", .24], glow: ["#d97f63", .30], glowDir: [-.9, .18, .5], key: ["#8fa0d6", .22], keyDir: [.45, .75, .45], fog: ["#4d5479", .42], fogD: .02, expo: 1.18, lift: [.010, .011, .026], gain: [1.02, 1, 1], sat: 1.0, con: 1.05 },
    night: { up: ["#2c3c6e", .34], low: ["#2e3a60", .20], ground: ["#221f2a", .16], glow: ["#000000", 0], glowDir: [-.9, .2, .5], key: ["#8ea6e8", .30], keyDir: [.5, .72, .42], fog: ["#1c2440", .30], fogD: .026, expo: 1.45, lift: [.006, .009, .024], gain: [1.02, 1, .98], sat: .96, con: 1.06 },
    noon: { up: ["#7d9fd0", .85], low: ["#c9c3b4", .62], ground: ["#b09878", .55], glow: ["#000000", 0], glowDir: [0, 1, 0], key: ["#fff0d2", 2.3], keyDir: [-.42, .82, .38], fog: ["#c8d0d8", .9], fogD: .006, expo: .82, lift: [.006, .006, .010], gain: [1, 1, 1], sat: 1, con: 1.03 },
};
/* (a shadow picture always has to be there, or the chip draws nothing at all) */
const blank = () => { const t = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.needsUpdate = true; return t; };
U.uShadow.value = blank(); U.uLampShadow.value = blank();
const lin = ([h, k]) => C(h).multiplyScalar(k), lerp = (a, b, t) => a + (b - a) * t;
/** the light of moment a, t of the way to moment b */
export function moment(a, b = a, t = 0) {
    const A = MOMENTS[a] || a, B = MOMENTS[b] || b, c = (u, k) => u.value.copy(lin(A[k]).lerp(lin(B[k]), t)), d = (u, k) => u.value.set(...A[k]).lerp(V(...B[k]), t);
    c(U.uSkyUp, "up"); c(U.uSkyLow, "low"); c(U.uGround, "ground"); c(U.uGlow, "glow"); c(U.uKey, "key"); c(U.uFog, "fog"); d(U.uGlowDir, "glowDir"); d(U.uKeyDir, "keyDir"); U.uGlowDir.value.normalize(); U.uKeyDir.value.normalize(); d(U.uLift, "lift"); d(U.uGain, "gain");
    U.uFogD.value.x = lerp(A.fogD, B.fogD, t); U.uExpo.value = lerp(A.expo, B.expo, t); U.uSat.value = lerp(A.sat, B.sat, t); U.uContrast.value = lerp(A.con, B.con, t);
}
const lamps = [];
/** a flame: place, colour, strength, how far it reaches; it breathes by itself */
export function lamp(p, { color = "#ffab54", k = 2.2, reach = 6, flicker = 1 } = {}) { const l = { p: V(...p), c: C(color), k, reach, flicker, s: Math.random() * 99, on: 1, out() { lamps.splice(lamps.indexOf(l), 1); } }; lamps.push(l); return l; }
export function tick(dt, still) {
    const t = U.uTime.value = still != null ? still : U.uTime.value + dt;
    for (let i = 0; i < LAMPS; i++) {
        const l = lamps[i], P = U.uLampP.value[i], c = U.uLampC.value[i]; if (!l) { P.set(0, -99, 0, .01); c.setRGB(0, 0, 0); continue; }
        const f = 1 + l.flicker * (.05 * Math.sin(t * 9.1 + l.s) + .04 * Math.sin(t * 14.7 + l.s * 2) + .05 * Math.sin(t * 2.3 + l.s * 3)); P.set(l.p.x, l.p.y, l.p.z, l.reach); c.copy(l.c).multiplyScalar(l.k * f * l.on);
    }
}
export const lampList = lamps;
