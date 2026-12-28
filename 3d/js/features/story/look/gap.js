// THE GAP IN THE WALL: a piece has come out at the rim of the filled-in hole, as big as a hand. Voices come through it, a little of the light of the other room, and once a hand (egypt/real.js › SETS.wall).
// Whoever is over there is never seen: she kneels behind the wall, and only what reaches through it is on this side.
import * as THREE from "three";
import { U } from "./light.js";
import { COMMON } from "./glsl.js";
export const GAP = [-0.122, 0.385, -3.765];
export async function makeGap(L, ready) {
    const root = new THREE.Group(), u = { uLit: { value: 1 } }, g = new THREE.PlaneGeometry(0.30, 0.26).rotateY(-Math.PI / 2), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...U, ...u }, vertexShader: `varying vec2 q; varying vec3 vW; void main() { q = position.zy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `precision highp float; ${COMMON} varying vec2 q; varying vec3 vW; uniform float uLit; void main() { float a = atan(q.y, q.x), r = length(q * vec2(1., 1.12)) / (.058 + .016 * vnoise(vec2(a * 1.6 + 9., 2.)) + .010 * vnoise(vec2(a * 5. + 3., 7.))), hole = smoothstep(1.04, .96, r), rim = smoothstep(1.55, 1., r) * (1. - hole), crack = smoothstep(.0045, .0015, abs(q.y - .35 * q.x - .010 * sin(q.x * 60.) - .012)) * smoothstep(.15, .06, abs(q.x)) * (1. - hole); if (max(max(hole, rim), crack) < .02) discard;
            /* (colours of the picture itself, already printed) the wall is as thick as two hands: below and on the far side one sees into its clay, in the middle the light of over there */ float deep = smoothstep(.85, .25, length(q + vec2(.010, .012)) / .055); vec3 clay = vec3(.115, .066, .034) * (.6 + .8 * vnoise(q * 90.)), over = vec3(.60, .38, .18) * (.30 + .5 * vnoise(q * 22.)) * uLit; vec3 c = mix(clay, over, deep); c = mix(vec3(.075, .042, .022), c, hole); gl_FragColor = vec4(c, max(hole, max(rim * .55, crack * .8))); }` })); m.position.set(...GAP); m.userData.noShadow = true; m.renderOrder = 5; root.add(m); L.scene.add(root);
    // (a hand on a wall darkens it all around: without that it hangs in the air)
    const shade = (y, z, h, w) => { const g2 = new THREE.PlaneGeometry(w, h).rotateY(-Math.PI / 2), t = new THREE.Mesh(g2, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { k: { value: 0 } }, vertexShader: "varying vec2 q; void main() { q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "precision mediump float; varying vec2 q; uniform float k; void main() { float r = length(q); if (r > 1.) discard; r = 1. - r; gl_FragColor = vec4(.035, .018, .008, k * r * r * (3. - 2. * r)); }" })); t.position.set(GAP[0] - 0.001, y, z); t.userData.noShadow = true; t.renderOrder = 6; root.add(t); return t; };
    const his = shade(GAP[1] + 0.07, GAP[2] - 0.155, 0.27, 0.19), hers = shade(GAP[1] - 0.065, GAP[2] + 0.005, 0.13, 0.17); let flat = 0, near = false;
    const a = ready.get("meryt"), V = (x, y, z) => new THREE.Vector3(x, y, z), out = { k: 0 }; let on = false, gone = 0; a.led = true; a.obj.position.set(0.44, -0.20, GAP[2] + 0.085); a.obj.rotation.y = -Math.PI / 2; a.kneel = 1; a.lean = 0.95; ready.get("atara").onUpdate = dt => { gone += dt; };
    return {
        things: {}, over: a, get out() { return out.k; },
        /** Her hand: comes through as far as the wrist and lies on the lower edge. */
        hand() { if (on) return; on = true; a.arm("R", "reach", { slow: 0.7, grip: 0.18, thumb: 0.12, elbow: [-0.4, -1, 0.1], q: a.handTurn("R", [0, -0.12, 1], [0, -1, -0.1]), to: () => V(0.10 - 0.228 * out.k, GAP[1] - 0.020, GAP[2]) }); },
        /** (his, a hand's breadth away, flat on the wall) */
        beside(o) { near = true; o.arm("R", "reach", { slow: 0.5, grip: 0.04, thumb: 0.05, elbow: [-0.7, -0.6, -0.1], q: o.handTurn("R", [0.12, 0.99, 0.02], [0, -0.02, 1]), to: () => V(-0.140, GAP[1] - 0.005, GAP[2] - 0.165) }); },
        draw() { const dt = Math.min(0.2, gone); gone = 0; if (on) out.k = Math.min(1, out.k + dt * 0.45); if (near) flat = Math.min(1, flat + dt * 0.7); his.material.uniforms.k.value = 0.62 * flat; hers.material.uniforms.k.value = 0.7 * out.k; a.hidden = !on; a.obj.visible = on; if (on) a.update(Math.max(dt, 1 / 60)); u.uLit.value = 1 - 0.75 * out.k; },
        dispose() { root.removeFromParent(); g.dispose(); m.material.dispose(); for (const t of [his, hers]) { t.geometry.dispose(); t.material.dispose(); } },
    };
}
