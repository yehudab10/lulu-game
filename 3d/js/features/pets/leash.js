// features/pets/leash.js — 🦮 THE LEASH (ci/glowup4): a dog out walking is on one. From the hand on the dog's side to its collar:
// it hangs in a bow while there is slack, lifts as the dog gets ahead, and is a straight line when it pulls — and the hand that
// holds it comes up with it. One small mesh a leash (one draw, 13 × 3 points, rewritten in place: nothing is made a frame).
// HERS (world.js) and other players' (net.js: their walker, their dog; nothing new on the wire). Gone — not hidden by a rule she
// has to know — while she throws the ball, drives, or stands inside.
import * as THREE from "three";

export const LEASH = { len: 2.55, max: 3.9, r: 0.011, col: 0xE5396F, hand: 0.62, fade: 6 };
const N = 13, S = 3;
let mat = null, index = null;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
const COS = [], SIN = []; for (let j = 0; j < S; j++) { COS.push(Math.cos(j / S * Math.PI * 2)); SIN.push(Math.sin(j / S * Math.PI * 2)); }

export class Leash {
    constructor() {
        if (!mat) {
            mat = new THREE.MeshLambertMaterial({ color: LEASH.col, emissive: LEASH.col, emissiveIntensity: 0.18 });
            const ix = [];
            for (let i = 0; i < N - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; ix.push(a, a + S, b, b, a + S, b + S); }
            index = new THREE.BufferAttribute(new Uint16Array(ix), 1);
        }
        const g = new THREE.BufferGeometry(), n = new Float32Array(N * S * 3);
        g.setIndex(index); g.setAttribute("position", this.pos = new THREE.BufferAttribute(new Float32Array(N * S * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
        for (let i = 1; i < n.length; i += 3) n[i] = 1;          // (lit from above, all along: it is a line on the screen)
        this.pos.setUsage(THREE.DynamicDrawUsage);
        this.mesh = new THREE.Mesh(g, mat); this.mesh.name = "PetLeash"; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.matrixAutoUpdate = false;
        this.w = 0; this.left = false; this.who = null; this.sag = 0.3;
        this.hold = { x: 0, y: 0, z: 0, w: 0, lean: 0, left: false, soft: true };          // (soft: anything else she does with a hand takes over)
    }
    /** One frame. person: who holds it (core/people.js, any rig) · comp: the dog's Companion · on: it's on the leash now. */
    update(person, comp, on, dt) {
        if (this.who && this.who !== person) this.drop();
        const scene = comp.group.parent;
        if (!person || !scene) { this.drop(); this.mesh.visible = false; return; }
        const neck = comp.animal.bone("neck"), O = person.obj;
        O.getWorldPosition(_a);
        const dx = comp.x - _a.x, dz = comp.z - _a.z, d = Math.hypot(dx, dz);
        if (!neck || d > LEASH.max) on = false;
        this.w += ((on ? 1 : 0) - this.w) * Math.min(1, dt * LEASH.fade);
        if (!on && this.w < 0.03) { this.w = 0; this.drop(); this.mesh.visible = false; return; }
        this.who = person;
        // the hand on its side (it changes over only when the dog is clearly on the other one)
        const y = O.rotation.y + (O.parent && O.parent !== scene ? O.parent.rotation.y : 0), side = dx * Math.cos(y) - dz * Math.sin(y);
        if (Math.abs(side) > 0.35) this.left = side > 0;
        // her hand: a little out to the dog, up and forward as it pulls
        const H = this.hold, pull = Math.min(1, Math.max(0, (d - 1.3) / 1.4)), out = 0.2 + 0.24 * pull, k = d > 0.01 ? out / d : 0;
        person.shoulder(_b, this.left);
        H.x = _b.x + dx * k; H.z = _b.z + dz * k; H.y = _b.y - 0.5 + 0.16 * pull; H.left = this.left;
        H.w = LEASH.hand * this.w * (0.7 + 0.3 * pull);
        // (a gesture, a door, something handed to her: that hand goes first, the leash hangs from it meanwhile)
        if (person.action) { if (person.hand === H) person.hand = null; } else if (person.hand === null) person.hand = H;
        // the line itself
        if (this.mesh.parent !== scene) scene.add(this.mesh);
        this.mesh.visible = true;
        person.palm(_a, this.left); neck.getWorldPosition(_b); _b.y += 0.03;
        // (it walks away from her: the line comes in over its back, held short — a slack one would run through its body)
        const away = Math.min(1, Math.max(0, ((_b.x - _a.x) * Math.sin(comp.h) + (_b.z - _a.z) * Math.cos(comp.h)) / Math.max(0.2, Math.hypot(_b.x - _a.x, _b.z - _a.z)) * 1.6));
        this.away = (this.away || 0) + (away - (this.away || 0)) * Math.min(1, dt * 6); _b.y += 0.09 * this.away;
        const L = _a.distanceTo(_b), want = (1 - 0.9 * this.away) * (L < LEASH.len ? Math.min(0.36, Math.sqrt(Math.max(0, LEASH.len * LEASH.len - L * L)) * 0.2) : 0);
        this.sag += (want - this.sag) * Math.min(1, dt * 9);
        _d.subVectors(_b, _a).normalize(); _r.set(-_d.z, 0, _d.x).normalize(); _u.crossVectors(_r, _d).normalize();
        const P = this.pos.array, w = Math.min(1, this.w * 1.2);
        for (let i = 0; i < N; i++) {
            const t = i / (N - 1) * w, bow = 4 * t * (1 - t) * this.sag;
            const x = _a.x + (_b.x - _a.x) * t, z = _a.z + (_b.z - _a.z) * t, yy = Math.max(0.03, _a.y + (_b.y - _a.y) * t - bow);
            for (let j = 0; j < S; j++) { const c = COS[j] * LEASH.r, s = SIN[j] * LEASH.r, o = (i * S + j) * 3; P[o] = x + _r.x * c + _u.x * s; P[o + 1] = yy + _r.y * c + _u.y * s; P[o + 2] = z + _r.z * c + _u.z * s; }
        }
        this.pos.needsUpdate = true;
    }
    /** Her hand is her own again. */
    drop() { if (this.who && this.who.hand === this.hold) this.who.hand = null; this.who = null; }
    dispose() { this.drop(); this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}
