// features/fivemin/flock.js — A FEW SHEEP ASLEEP in the grass beside the road (chapter 5: above.js). When the lamp's light passes over them they lift their heads, and look after it; then they lay them down again.
//   const F = flock(S, LIGHT)   then once a frame   F.tick(dt, t, th, high)     th: where the light points (rad), high: 0 down here … 1 from far above (there they're larger, or one wouldn't see them)
// Two draws, one shader (built with the scene's others): the bodies with their long shadows, and the heads.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { END } from "./storm.js";
/** [x (metres into the grass), how far from the tower, which way it lies (rad), how large] */
const WHERE = [[19, 88, 0.5, 1], [23.5, 91, 2.3, 1.06], [16.5, 94, -0.9, 0.94], [27, 87, 3.6, 0.9], [21, 97.5, 1.4, 1.1], [28, 96, -0.3, 1], [17.2, 100.5, 2.8, 0.62], [18.6, 102, 2.5, 1.04], [25, 103, 0.1, 0.96], [15.5, 74, 1.0, 1], [18.5, 121, -0.6, 1.05], [20.6, 123.5, 2.0, 0.64], [15.5, 138, 0.3, 1]];
export function flock(S, LIGHT) {
    const paint = (g, c, a = 1) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, k = new THREE.Color(c), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) b.set([k.r, k.g, k.b, a], i * 4); g.setAttribute("c", new THREE.BufferAttribute(b, 4)); g.deleteAttribute("uv"); return g; };
    const ball = (x, y, z, w, h, d, c, a = 9, b = 6, f = null) => { const g = new THREE.SphereGeometry(1, a, b); g.scale(w, h, d); g.translate(x, y, z); if (f) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) f(p, i); } g.computeVertexNormals(); return paint(g, c); };
    // (the shadow lies away from the sun, long and soft: dark in the middle, nothing at its rim)
    const shade = () => { const g = new THREE.CircleGeometry(1, 18).toNonIndexed(), p = g.attributes.position, n = p.count, b = new Float32Array(n * 4); for (let i = 0; i < n; i++) b.set([0, 0, 0, Math.hypot(p.getX(i), p.getY(i)) < 0.5 ? 0.98 : 0], i * 4); g.rotateX(-Math.PI / 2); g.setAttribute("c", new THREE.BufferAttribute(b, 4)); g.deleteAttribute("uv"); return g; };
    const wool = "#e9e0cf", body = ball(0, 0.36, 0.04, 0.44, 0.40, 0.66, wool, 18, 12, (p, i) => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = 1 + 0.09 * Math.sin(x * 13 + z * 5) * Math.sin(z * 11 - y * 9); p.setXYZ(i, x * w, Math.max(0.02, y * w), z * w); });
    const bodyG = mergeGeometries([shade(), body, ball(0.20, 0.07, -0.52, 0.07, 0.06, 0.20, "#3a322c"), ball(-0.20, 0.07, -0.52, 0.07, 0.06, 0.20, "#3a322c")]);
    // (the neck's at 0, 0, 0; it looks toward −z)
    const headG = mergeGeometries([ball(0, 0.02, -0.02, 0.17, 0.19, 0.20, wool), ball(0, 0.05, -0.29, 0.125, 0.14, 0.24, "#2a231f"), ball(0, 0.16, -0.17, 0.12, 0.08, 0.12, wool, 8, 5), ball(0.17, 0.10, -0.17, 0.13, 0.035, 0.065, "#2a231f", 6, 4), ball(-0.17, 0.10, -0.17, 0.13, 0.035, 0.065, "#2a231f", 6, 4)]);
    const mat = S.shader({ transparent: true, side: THREE.DoubleSide, vertexShader: "uniform vec3 uSun;attribute vec4 c;varying vec4 vC;varying vec3 vN,vW;void main(){vC=c;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);if(c.a<.99){vec2 d=-normalize(uSun.xz+1e-4);float s=length(instanceMatrix[0].xyz);w=modelMatrix*vec4(instanceMatrix[3].xyz,1.);w.y=.12;w.xz+=s*(d*(.85+1.35*position.z)+vec2(-d.y,d.x)*position.x*.74);}vN=normalize(mat3(instanceMatrix)*normal);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec4 vC;varying vec3 vN,vW;uniform float uDay,uDawn;uniform vec3 uSun;
${LIGHT}
void main(){vec3 n=normalize(vN);float u=.5+.5*n.y,L=min(1.,lying(vW.xz));vec3 c=vC.rgb*(.020+.05*u+L*vec3(1.,.93,.78)*(.25+.60*u)+uDay*uDawn*(vec3(.20,.16,.20)+vec3(.42,.27,.24)*u+vec3(1.3,.66,.28)*max(0.,dot(n,normalize(vec3(uSun.x,.25,uSun.z))))));gl_FragColor=vec4(c,vC.a>.99?1.:smoothstep(0.,.55,vC.a)*(.30+.55*uDay));${END}}` });
    const N = WHERE.length, inst = g => { const m = S.add(new THREE.InstancedMesh(g, mat, N)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; }, bodies = inst(bodyG), heads = inst(headG);
    const M = new THREE.Matrix4(), T = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YXZ"), at = new THREE.Vector3(), sc = new THREE.Vector3(), up = new Float32Array(N), till = new Float32Array(N).fill(-9);
    const F = {
        up,
        tick(dt, t, th, high = 0) {
            for (let i = 0; i < N; i++) {
                const [x, d, a, k] = WHERE[i], s = k * (1.25 + 1.35 * high), off = Math.atan2(x, d) - th; if (Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < 0.10) till[i] = t + 2.4 + (i * 0.7 % 1.6);
                // (each a moment after the other, and slower down than up)
                const to = t < till[i] ? 1 : 0; up[i] += (to - up[i]) * (1 - Math.exp(-dt * (to ? 5 - i * 1.3 % 2.4 : 1.1))); const w = up[i], br = 1 + 0.018 * Math.sin(t * 1.5 + i * 2.1);
                M.compose(at.set(x, 0, -d), q.setFromEuler(e.set(0, a, 0)), sc.set(s, s * br, s)); bodies.setMatrixAt(i, M);
                T.compose(at.set(0, 0.30 + 0.34 * w, -0.62 + 0.03 * w), q.setFromEuler(e.set(-0.34 * (1 - w) + 0.10 * w, (0.55 + 0.25 * Math.sin(i * 4.1)) * (1 - w) - 0.35 * w * Math.sin(t * 0.8 + i), 0)), sc.set(1, 1, 1)); heads.setMatrixAt(i, T.premultiply(M));
            }
            bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
        },
    };
    F.tick(0, 0, 9, 0); return F;
}
