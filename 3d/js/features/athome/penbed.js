// features/athome/penbed.js — TWO FIFTY-EIGHT (season 2, chapter 4: 4.5, the first seven seconds): black; then a finger. Lulu asleep on the back seat, under the blanket, the plant in her arm (fivemin/backseat.js has the two of them); one eye, both; the clock on the dashboard; "Shoes."
// A small set of its own, in front of the street (pennight.js): made behind the black, thrown away at the cut.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import * as talk from "../fivemin/talk.js";
import { platzCar } from "../fivemin/platzcar.js";
import { settle, readyPlatz } from "../fivemin/platz.js";
import { needBackseat, wakesUp } from "../fivemin/backseat.js";
import "./penlines.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, V = THREE.Vector3;
/** seconds: black until light · the finger begins · Platz says what time it is (only when the clock is there: sideways the line would lie across her eyes) · the clock · over */
export const BED = { light: 0.35, wakes: 0.4, says: 4.85, clock: 5.2, secs: 7.2 };
export const needBed = () => Promise.all([needBackseat(), readyPlatz("all")]);
/** the clock: how far from it the lens is, how wide, how much higher than the clock it looks (upright, lying down) */
const CLOCK = [[0.46, 38, 0.05], [0.42, 29, 0.008]];
export async function bed() { await needBed(); const car = platzCar(), T = settle(car), W = await wakesUp(car, { T }); return new Bed(car, T, W); }
class Bed {
    constructor(car, T, W) {
        this.car = car; this.T = T; this.W = W; this.did = new Set(); this.s = 0; const R = this.set = makeSet({ light: "indoor", shadows: false, sky: "#171b2e" }); R.sun.color.set("#ffc988"); R.sun.position.set(-1.6, 3.2, 1.8); R.hemi.color.set("#7f8cc0"); R.hemi.groundColor.set("#3a2f2c"); R.sun.intensity = 0.85; R.hemi.intensity = 0.75;
        car.clock(2, 58).lights(0, 0.5).sky({ top: "#10142a", low: "#38324a", ground: "#14131a", gloss: 0.6 }).glazed(false); R.add(car.obj); this.warm = new THREE.PointLight("#ffd9a4", 0.9, 2.6, 1.2); this.warm.position.set(0.02, 1.34, -0.15); R.add(this.warm);
        // (the black: a cloth right before the lens. Turning the lamps down isn't enough, her face shines a little by itself)
        this.black = new THREE.Mesh(R.own(new THREE.PlaneGeometry(2, 2)), R.own(new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 1 } }, vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: "uniform float k; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, k); }" }))); this.black.frustumCulled = false; this.black.renderOrder = 99; R.add(this.black);
        W.on = (n, i) => { if (this.on) this.on(n, i); }; car.update(0); car.obj.updateMatrixWorld(true); const B = car.B, a = B.hourhand.getWorldPosition(new V()), n = new V(0, 0, 1).applyQuaternion(B.hourhand.getWorldQuaternion(new THREE.Quaternion())); if (n.z > 0) n.negate(); this.face = [a, n]; this.lens();
    }
    once(k, f) { if (this.did.has(k)) return; this.did.add(k); f(); }
    /** s: seconds since the black began */
    update(dt, s) { this.s = s; const E = BED; const k = 1 - ease((s - E.light) / 0.8); this.black.material.uniforms.k.value = k; this.black.visible = k > 0; if (s > E.wakes) this.once("wakes", () => this.W.wakes()); if (s > E.says) this.once("says", () => { void talk.say("itstwofiftyeight"); }); this.car.update(dt); this.W.update(dt); this.lens(); }
    lens() {
        const c = this.set.camera, w = innerWidth > innerHeight ? 1 : 0, asp = innerWidth / innerHeight; let f; if (this.s < BED.clock) { const q = this.W.lens(w); c.position.set(q[0], q[1], q[2]); c.lookAt(q[3], q[4], q[5]); f = q[6]; } else { const [a, n] = this.face, [d, g, up] = CLOCK[w], k = (this.s - BED.clock) * 0.012; c.position.copy(a).addScaledVector(n, d - k); c.position.y += up + 0.03; c.lookAt(a.x, a.y + up, a.z); f = g; }
        if (c.fov !== f || c.aspect !== asp) { c.fov = f; c.aspect = asp; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    }
    free() { this.W.free(); for (const k in this.T) if (this.T[k] && this.T[k].removeFromParent) this.T[k].removeFromParent(); this.car.dispose(); this.set.dispose(); }
}
