// THE STONE: a spindle weight of pale limestone, the same one through the whole story (states: blender/story/wayin.py › STATE). loadStone(base + "things/new", L) → { mesh, uRot, dispose }
import { need } from "../net.js";
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
import { picture } from "./pack.js";
const SV = `attribute vec3 normal2; varying vec3 vW, vN, vO; varying vec2 vU; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal2; vO = position; vU = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SF = `precision highp float; ${COMMON} uniform sampler2D mC, mN; uniform mat3 uRot; uniform float uBase; varying vec3 vW, vN, vO; varying vec2 vU;
void main() { vec4 t = texture2D(mC, vU); vec3 c = t.rgb * t.rgb * (t.rgb * .3 + .7), g = normalize(vN), N = normalize(mix(g, normalize(uRot * (texture2D(mN, vU).xyz * 2. - 1.)), .8)), V = normalize(cameraPosition - vW); float ao = t.a, near = smoothstep(uBase, uBase + .02, vW.y); vec3 L = (around(N) * mix(.45, 1., near) + uFill) * ao, S = vec3(0.);
    for (int i = 0; i < 4; i++) { vec3 r = uLampP[i].xyz - vW; float d = length(r), R = uLampP[i].w; if (d > R * 2.) continue; r /= d; float sh = i == 0 ? lampShade(vW, g * .25) : 1.; vec3 k = uLampC[i] / (1. + d * d * 1.6) * smoothstep(R * 2., R * .3, d) * sh; L += k * smoothstep(-.12, 1., dot(N, r)) * mix(.5, 1., ao); S += k * pow(max(dot(N, normalize(r + V)), 0.), 18.) * .10; }
    /* light thrown up from the table */ L += (uLampC[0] + uLampC[1]) * max(-N.y, 0.) * .10 * mix(1., .4, near);
    gl_FragColor = vec4(develop(c * L + S * ao), 1.); gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain; }`;
/** files already fetched → the stone; `top` = how high the thing it lies on is (light thrown up from there), scale 1 = 3.4 cm across */
export function makeStone(sb, sC, sN, { soft = false, top = 0, scale = 1 } = {}) {
    const n = new DataView(sb).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(sb, 8, n))), f = new THREE.InterleavedBuffer(new Float32Array(sb.slice(8 + n, 8 + n + meta.n * 32)), 8), sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.InterleavedBufferAttribute(f, 3, 0)); sg.setAttribute("normal2", new THREE.InterleavedBufferAttribute(f, 3, 3)); sg.setAttribute("uv", new THREE.InterleavedBufferAttribute(f, 2, 6)); sg.setIndex(new THREE.BufferAttribute(new Uint16Array(sb.slice(8 + n + meta.n * 32)), 1)); sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
    const uRot = { value: new THREE.Matrix3() }, sm = new THREE.ShaderMaterial({ vertexShader: SV, fragmentShader: SF, defines: soft ? { SOFT: 1 } : {}, uniforms: { ...U, mC: { value: sC }, mN: { value: sN }, uRot, uBase: { value: top } } }), stone = new THREE.Mesh(sg, sm); stone.scale.setScalar(.01 * scale);
    stone.userData.depth = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    return { mesh: stone, uRot, uBase: sm.uniforms.uBase, dispose() { sg.dispose(); sm.dispose(); stone.userData.depth.dispose(); stone.removeFromParent(); } };
}
export async function loadStone(url, { soft, top, scale } = {}) { const [b, c, n] = await Promise.all([need(url + ".stone").then(r => r.arrayBuffer()), picture(url + "_c", { size: 1, plain: true }), picture(url + "_n", { size: 1, plain: true })]), s = makeStone(b, c, n, { soft, top, scale }), d = s.dispose; s.dispose = () => { d(); c.dispose(); n.dispose(); }; return s; }
