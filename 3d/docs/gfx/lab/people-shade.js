// PROOF A, STORY MODE: faces with bones. A patch over look/person.js; that file isn't touched.
//   import { shadePerson } from "./people-shade.js"; const p = await loadPerson(url, …); await shadePerson(p, url, { data });
// 1 · SELF: a body's own shadow from its corners. Baked by 3d/blender/gfx/horizon.py, 8 bytes a corner; worked out per corner (vertex shader): no picture, no read.
// 2 · FILM: as a cameraman would, the main light on a person is swung round them until it comes from three quarters, never from behind the lens. One small matrix a person a frame.
// 3 · DEEP: less of the lamp spread evenly over everybody, so the side turned away is really darker.
import * as THREE from "three";
import { U } from "../../../js/features/story/look/light.js";
export const FILM = { side: 66, high: 26, spread: .06, squash: .13, fill: .35 };        // degrees off the lens, least height in degrees · the share of a lamp that comes from everywhere (.30 before) · how much a lit face is held back (.34 before)
{ const q = new URLSearchParams(location.search).get("film"); if (q) q.split(",").map(Number).forEach((v, i) => { FILM[Object.keys(FILM)[i]] = v; }); }      // ?film=66,26,.06,.13,.35 to try
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("people-shade: person.js changed, not found: " + a.slice(0, 60)); return s.replace(a, b); };
const VS = `
attribute vec4 hz0, hz1; varying vec4 vSelf; uniform vec4 uLampP[4]; uniform vec3 uKeyDir; uniform mat3 uFilm;
float hzAt(int i) { i = i & 7; return i < 4 ? hz0[i] : hz1[i - 4]; }
/* 1 = this light gets to this corner past the body itself. l: toward the light, in the space the body was cut in; s: how soft */
float hzSee(vec3 l, vec3 n, vec3 t, vec3 b, float s) { float el = clamp(dot(l, n), -1., 1.), a = atan(dot(l, b), dot(l, t)) * 1.2732395, f = floor(a); int i = int(f) + 8; float h = mix(hzAt(i), hzAt(i + 1), a - f); return mix(1., smoothstep(h - s, h + s, el), clamp(h * 7., 0., 1.)); }
`, SEE = `{ vec3 n = normalize(nrm4.xyz), u = abs(nrm4.y) < .8937 ? vec3(0., 1., 0.) : vec3(1., 0., 0.), t = normalize(cross(u, n)), b = cross(n, t); mat3 im = transpose(m);
    vSelf.x = hzSee(normalize(im * uKeyDir), n, t, b, .16); for (int i = 0; i < 3; i++) vSelf[i + 1] = uLampP[i].y < -50. ? 1. : hzSee(normalize(im * (uFilm * (uLampP[i].xyz - w.xyz))), n, t, b, .22); }`;
export function patchShade(mat) {
    const nf = x => x.toFixed(3); mat.uniforms.uFilm = { value: new THREE.Matrix3() }; mat.vertexShader = swap(swap(mat.vertexShader, "void main() {", VS + "void main() {"), "vM = m; vN", SEE + " vM = m; vN");
    let f = swap(mat.fragmentShader, "varying vec3 vW, vN;", "uniform mat3 uFilm; varying vec4 vSelf; varying vec3 vW, vN;"); f = swap(f, "* smoothstep(.0, .55, ao + .25); vec3 k;", "* smoothstep(.0, .55, ao + .25) * vSelf.x; vec3 k;"); f = swap(f, "sh *= smoothstep(0., .5, ao + .25);", "sh *= smoothstep(0., .5, ao + .25) * (i == 0 ? vSelf.y : i == 1 ? vSelf.z : i == 2 ? vSelf.w : 1.);");
    f = swap(f, "q /= r; float at", "q = uFilm * q / r; float at"); f = swap(f, "* pr.w) * .30 + uFill", `* pr.w) * ${nf(FILM.spread)} + ${nf(FILM.fill)} * uFill`); f = swap(f, "(1. + .34 * y)", `(1. + ${nf(FILM.squash)} * y)`);
    if (/[?&]show=self/.test(location.search)) f = f.replace("c = haze(c, vW, vD);", "gl_FragColor = vec4(vec3(vSelf.y), 1.); return; c = haze(c, vW, vD);"); mat.fragmentShader = f; mat.needsUpdate = true;
}
/** PROOF B: eyes. The white of an eye is never white (lids, lashes and the room lie on it); the iris has a dark rim and lights up on the side AWAY from the lamp, since the light goes through it;
 *  and one catch-light, on the bulge of the cornea, big enough to be two pixels in a talk. Only the eyes' own pixels pay. */
export function patchEyes(mat, rect) {
    mat.uniforms.uEye = { value: new THREE.Vector4(...rect) }; let f = swap(mat.fragmentShader, "uniform vec2 uSeen;", "uniform vec2 uSeen; uniform vec4 uEye;"); if (!mat.uniforms.uFilm) throw new Error("patchShade first");
    f = swap(f, "vec3 V = normalize(cameraPosition - vW);", `vec3 V = normalize(cameraPosition - vW); vec2 ey = vec2(0.); float iris = 0.; vec3 Nc = N; if (eye) { ey = ((vUv - uEye.xy) / uEye.zw - .5) * vec2(4.6, -4.6); float r = length(ey); iris = 1. - smoothstep(.93, 1.05, r); alb *= mix(vec3(.74, .66, .62), vec3(1.25), iris); alb *= 1. - .55 * iris * smoothstep(.72, .98, r); Nc = normalize(N + vM * vec3(ey, 0.) * .42 * smoothstep(1.35, .8, r)); }`);
    f = swap(f, "c = haze(c, vW, vD);", `if (eye) { for (int i = 0; i < 2; i++) { vec3 q = uFilm * (uLampP[i].xyz - vW); float D = length(q); q /= D; float at = 1. / (1. + D * D * 1.6), see = .25 + .75 * (i == 0 ? vSelf.y : vSelf.z); vec2 l2 = (transpose(vM) * q).xy; float r = length(ey);
            c += alb * uLampC[i] * at * see * iris * smoothstep(.36, .60, r) * smoothstep(.0, .9, dot(ey, -normalize(l2 + vec2(0., .001)))) * 1.1; c += uLampC[i] * min(at * 3., .75) * see * smoothstep(.985, .993, dot(Nc, normalize(q + V))) * smoothstep(1.12, .9, r) * 1.4; } }
        c = haze(c, vW, vD);`); mat.fragmentShader = f; mat.needsUpdate = true;
}
const a = new THREE.Vector3(), c = new THREE.Vector3(), h = new THREE.Vector3(), X = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), D = Math.PI / 180;
/** swing the lamps round this person: the one that matters most to them ends up at least FILM.side degrees off the lens */
export function film(p, cam) {
    h.setFromMatrixPosition(p.bones.head.matrixWorld); let best = -1, k = 0; for (let i = 0; i < 4; i++) { const l = U.uLampP.value[i], C = U.uLampC.value[i], d = (l.x - h.x) ** 2 + (l.y - h.y) ** 2 + (l.z - h.z) ** 2, s = (C.r + C.g + C.b) / (1 + d * 1.6); if (s > k) { k = s; best = i; } }
    const M = p.mesh.material.uniforms.uFilm.value; if (best < 0) return M.identity(); const l = U.uLampP.value[best]; a.set(l.x, l.y, l.z).sub(h).normalize(); c.setFromMatrixPosition(cam.matrixWorld).sub(h);
    let t = Math.atan2(a.x, a.z) - Math.atan2(c.x, c.z); t = Math.atan2(Math.sin(t), Math.cos(t)); if (!p.filmSide || Math.abs(t) > 12 * D) p.filmSide = t < 0 ? -1 : 1;          // (it keeps its side when the lamp is right behind the lens, or the face would flicker from left to right)
    const now = Math.max(Math.abs(t), FILM.side * D) * p.filmSide - t, cut = !p.filmAt || p.filmAt.distanceToSquared(cam.position) > .16; (p.filmAt || (p.filmAt = new THREE.Vector3())).copy(cam.position); p.filmTurn = cut ? now : p.filmTurn + (now - p.filmTurn) * .07;      // (a cut may jump; while the lens or the lamp glides, the light glides)
    const el = Math.asin(a.y), up = Math.max(0, FILM.high * D - el); q1.setFromAxisAngle(UP, p.filmTurn); a.applyQuaternion(q1); X.set(-a.z, 0, a.x).normalize(); q2.setFromAxisAngle(X, up); M.setFromMatrix4(m4.makeRotationFromQuaternion(q2.multiply(q1)));
}
export async function shadePerson(p, url, { data = "./data/", eyes = true } = {}) {
    const n = p.g.attributes.pos4.count, b = new Uint8Array(await (await fetch(data + url.split("/").pop() + ".hz")).arrayBuffer()), q = new THREE.InterleavedBuffer(b, 8);
    if (b.length !== n * 8) throw new Error("people-shade: " + url + " was baked for another mesh"); p.g.setAttribute("hz0", new THREE.InterleavedBufferAttribute(q, 4, 0, true)); p.g.setAttribute("hz1", new THREE.InterleavedBufferAttribute(q, 4, 4, true)); patchShade(p.mesh.material); if (eyes) { const r = p.meta.rects.eye; patchEyes(p.mesh.material, [.5 + (r[0] + 3) / 2048, (r[1] + 3) / 1024, (r[2] - r[0] - 6) / 2048, (r[3] - r[1] - 6) / 1024]); }
    p.mesh.onBeforeRender = (r, s, cam) => { film(p, cam); p.mesh.material.uniformsNeedUpdate = true; };
}
