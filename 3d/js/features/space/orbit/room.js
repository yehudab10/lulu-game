// features/space/orbit/room.js: 💡 one light for everything that flies: the cabin, the station, the suit, her face. It is worked out in the ROOM's own metres (sun through the round windows, a glow from each of them,
// one warm lamp, the fire under them), never from the lights of the scene. So the same people in the same cabin look the same to the last dot in the world and in space, and the change in the cloud cannot be seen.
// Outside (open = 1) the same function is the bare sun and the blue light that comes up from Earth.
import * as THREE from "three";

export const newLight = () => ({
    uVR: { value: new THREE.Matrix4() }, uRSun: { value: new THREE.Vector3(0, 1, 0) }, uRSunC: { value: new THREE.Vector3() }, uRAmb: { value: new THREE.Vector3(0.3, 0.28, 0.26) }, uRLamp: { value: new THREE.Vector3(0.9, 0.7, 0.45) }, uRLampP: { value: new THREE.Vector3(0, 2, 0) },
    uRWin: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, -1e3, 0.01)) }, uRWinN: { value: [0, 1, 2].map(() => new THREE.Vector3(0, 0, -1)) }, uRWinC: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, uROpen: { value: 0 }, uREarth: { value: new THREE.Vector3() }, uRFire: { value: new THREE.Vector3() },
});
const GLSL = `
uniform mat4 uVR; uniform vec3 uRSun, uRSunC, uRAmb, uRLamp, uRLampP, uREarth, uRFire, uRWinN[3], uRWinC[3]; uniform vec4 uRWin[3]; uniform float uROpen;
vec3 roomLight(vec3 p, vec3 n) {
    vec3 L = uRAmb * (0.64 + 0.36 * n.y), l = uRLampP - p; float d2 = dot(l, l), sun = 0.0; L += uRLamp * max(0.0, dot(n, l) * inversesqrt(d2) * 0.78 + 0.22) / (1.0 + d2 * 0.22);
    for (int i = 0; i < 3; i++) { vec3 w = uRWin[i].xyz - p, N = uRWinN[i]; float r = uRWin[i].w, dn = dot(uRSun, N), wn = dot(w, N), dd = dot(w, w);
        if (dn > 0.03 && wn > -0.02) { float t = max(0.0, wn) / dn; vec3 q = uRSun * t - w; sun = max(sun, smoothstep(r, r - 0.05 - 0.03 * t, length(q))); }
        L += uRWinC[i] * (max(0.0, dot(n, w) * inversesqrt(dd) * 0.72 + 0.28) * max(0.0, wn) * inversesqrt(dd) * r * r / (dd + 0.7)); }
    sun = mix(sun, 1.0, uROpen); L += uRSunC * sun * max(0.0, dot(n, uRSun)); L += uREarth * (0.5 - 0.5 * n.y); L += uRFire * max(0.0, 0.25 - n.y) * (0.6 + 0.4 * smoothstep(-1.0, 2.5, p.y)); return L;
}`;
/** A material of three's own (Lambert or Standard) lit by the room: its colors, its picture and its bones stay, only the light is ours. Changes the material it is given. o.fx: it has aFx (x glow, y gloss) */
export function roomMat(m, U, o = {}) {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : ""; m.fog = false;
    m.onBeforeCompile = function (s, r) {
        if (was) was.call(m, s, r); Object.assign(s.uniforms, U, o.uniforms || {});
        if (o.fx) s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aFx; varying vec2 vFx; varying vec3 vOwn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFx = aFx; vOwn = position;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + (o.fx ? "varying vec2 vFx; varying vec3 vOwn;\n" : "") + (o.head || "") + GLSL)
            .replace("#include <lights_fragment_begin>", "").replace("#include <lights_fragment_maps>", "")
            .replace("#include <lights_fragment_end>", `{ vec3 rp = (uVR * vec4(-vViewPosition, 1.0)).xyz, rn = normalize(mat3(uVR) * normal); ${o.body || ""} vec3 RL = roomLight(rp, rn);
                reflectedLight.directDiffuse = diffuseColor.rgb * RL; reflectedLight.indirectDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);
                ${o.fx ? "vec3 V0 = normalize(mat3(uVR) * vViewPosition), R0 = reflect(-V0, rn); float fr = pow(1.0 - clamp(dot(rn, V0), 0.0, 1.0), 4.0); reflectedLight.directSpecular = vFx.y * (0.05 + 0.3 * fr) * roomLight(rp, R0) + vFx.y * uRSunC * pow(max(0.0, dot(R0, uRSun)), 40.0) * 0.5 * uROpen; totalEmissiveRadiance += diffuseColor.rgb * max(0.0, vFx.x);" : ""} ${o.tail || ""} }`);
    };
    m.customProgramCacheKey = () => key + "|room" + (o.fx ? "f" : "") + (o.id || ""); m.needsUpdate = true; return m;
}
export const paint = (U, o = {}) => roomMat(new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, o.mat || {})), U, Object.assign({ fx: true }, o));

const _r = new THREE.Matrix4();
/** Every frame, before the picture: where the camera is in the room. room = the group whose metres these are */
export function eye(U, camera, room) { room.updateWorldMatrix(true, false); _r.copy(room.matrixWorld).invert(); U.uVR.value.multiplyMatrices(_r, camera.matrixWorld); }
/** The light of one place on a person who is in it (k < 1: on the way there). */
export function under(U, S, k = 1) {
    for (const n of ["uRSun", "uRSunC", "uRAmb", "uRLamp", "uRLampP", "uREarth", "uRFire"]) U[n].value.lerp(S[n].value, k); U.uROpen.value += (S.uROpen.value - U.uROpen.value) * k; if (k > 0.5 || U.uRWin.value[0].z < -900) for (let i = 0; i < 3; i++) { U.uRWin.value[i].copy(S.uRWin.value[i]); U.uRWinN.value[i].copy(S.uRWinN.value[i]); } for (let i = 0; i < 3; i++) U.uRWinC.value[i].lerp(S.uRWinC.value[i], k);
}
