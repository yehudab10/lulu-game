// features/athome/below.js — 5.4 FROM BELOW (season 2, chapter 5; docs/next/home/downthehall.md): storymode.html?storymode=1&athome=below (&pic=down: from the picture down there on)
import * as THREE from "three";
import { Nine, need as needNine } from "./nine.js";
import { Down, needDown, LAMPS } from "./belowset.js";
import { isWide } from "./still.js";
import { gfx } from "../../core/quality.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), V3 = THREE.Vector3, PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k;
export const need = () => Promise.all([needNine(), needDown()]);
export const open = async o => { await need(); return new Below(o); };
/** From down there, once: [upright, sideways] = [at, to, fov]. near: over her shoulder · far: the whole house, and she's the smallest thing in the picture */
export const LENS = { near: [[[1.12, 1.62, 46.9], [1.4, 9.5, 20], 62], [[1.55, 1.55, 46.9], [2.2, 7.4, 20], 50]], far: [[[2.3, 0.70, 60.0], [0.95, 17.2, 20], 56], [[3.4, 0.62, 55.5], [-1.5, 15.6, 20], 50]] };
export class Below extends Nine {
    constructor(o = {}) { super({ ...o, board: 8 }); this.room = this.set; if (Q.get("pic") === "down") this.goesDown(1); }
    async run() { }
    goesDown(k) { this.D = this.D || new Down({ low: gfx.tier === "low" }); this.set = this.D.set; this.k = k; this.set.show && this.set.show(); }
    update(dt, P) {
        if (this.set === this.room) return super.update(dt, P); this.t += dt; const D = this.D, c = this.set.camera, w = +isWide(), [a, A, f] = LENS.near[w], [b, B, g] = LENS.far[w], k = this.k; D.update(dt); this.Z.tick(dt); c.position.set(...a.map((v, i) => lerp(v, b[i], k))); c.fov = lerp(f, g, k); c.updateProjectionMatrix(); c.lookAt(...A.map((v, i) => lerp(v, B[i], k))); c.updateMatrixWorld(); void LAMPS; void V3; void PI;
    }
    free() { const s = this.set; this.set = this.room; super.free(); if (this.D) this.D.dispose(); void s; }
}
