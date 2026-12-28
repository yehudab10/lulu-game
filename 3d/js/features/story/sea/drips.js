// features/story/sea/drips.js — what runs off them when the water has gone down: a hundred and twenty short streaks in one draw, around whoever stands nearest (glass.js › uWho).
import * as THREE from "three";
import { U } from "../look/light.js";
import { COMMON } from "../look/glsl.js";
import { W } from "./glass.js";
import { bottom, rnd } from "./way.js";
export function drips(n = 120) {
    const pos = [], a = [], ix = []; for (let i = 0; i < n; i++) { for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { pos.push(x, y, 0); a.push(i % 6, rnd(i * 1.7), rnd(i * 2.9 + 4), rnd(i * 4.3 + 8)); } const k = i * 4; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("a", new THREE.Float32BufferAttribute(a, 4)); g.setIndex(ix);
    const u = { ...U, uWho: W.uWho, uT: { value: 0 }, uMuch: { value: 0 } }, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: `uniform vec4 uWho[10]; uniform float uT, uMuch; attribute vec4 a; varying float vD, vA; varying vec3 vW; void main() { vec4 h = uWho[int(a.x + .5)]; float len = .42 + .5 * a.w, q = uT / (len * 1.7) + a.y * 7., n = floor(q), t = fract(q) * 1.7 * len, r = fract(a.z * 13.7 + n * .618), an = (a.y + n * .381) * 6.283, top = .12 + 1.15 * r * r; float y = top - 4.9 * t * t, on = step(0., h.z) * step(fract(a.w * 9.1 + n * .37), uMuch) * step(.02, y); vec3 p = vec3(h.x + sin(an) * (.13 + .09 * (1. - r)), y, h.y + cos(an) * (.13 + .09 * (1. - r)));
        vec3 side = normalize(cross(cameraPosition - p, vec3(0., 1., 0.))); p += side * position.x * .0028 * on + vec3(0., position.y * (.012 + 9.8 * t * .016) * on, 0.); vW = p; vA = on * (1. - position.y * .7); vec4 mv = viewMatrix * vec4(p, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`, fragmentShader: `precision highp float; ${COMMON} varying float vD, vA; varying vec3 vW; void main() { if (vA < .01) discard; vec3 V = normalize(vW - cameraPosition); vec3 c = around(vec3(0., .6, 0.)) * .55 + uKey * (.10 + .5 * pow(max(dot(V, uKeyDir), 0.), 4.)); gl_FragColor = vec4(develop(haze(c, vW, vD)), vA * .75); }` });
    const o = new THREE.Mesh(g, m); o.name = "drips"; o.frustumCulled = false; o.visible = false; o.renderOrder = 2; o.userData.noShadow = true; return { obj: o, step(t, much) { u.uT.value = t; u.uMuch.value = much; o.visible = much > .01; }, dispose() { g.dispose(); m.dispose(); } };
}
