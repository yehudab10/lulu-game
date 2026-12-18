// features/arcade/tickets.js — 🎟️ THE PAPER TICKETS: a game's tickets really come out of the machine — a strip folding out of
// its slot onto the floor, then she tears it off and it goes in her hand (her LOOSE tickets) — and Bubbe's counting machine,
// the TICKET MUNCHER, eats them (they fly in, its screen counts up, a receipt prints) and puts them on her card.
// Every ticket strip in the room (hers and the other players') is ONE instanced mesh.
import * as THREE from "three";
import { tone, noise } from "../interiors/fx.js";
import { near } from "./machine.js";

const CAP = 180, SHOW = 36, SEG = 0.022;
export class Tickets {
    constructor(rt) {
        this.rt = rt;
        const g = rt.own(new THREE.BoxGeometry(0.075, 0.004, 0.034));
        const m = rt.own(new THREE.MeshStandardMaterial({ roughness: 0.8, emissive: "#401000", emissiveIntensity: 0.25 }));
        this.mesh = new THREE.InstancedMesh(g, m, CAP); this.mesh.frustumCulled = false; this.mesh.name = "arcade_tickets";
        const C = new THREE.Color();
        for (let i = 0; i < CAP; i++) { this.mesh.setColorAt(i, C.set(i % 2 ? "#FF9F1C" : "#FFB74D")); this.mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); }
        rt.add(this.mesh);
        this.streams = []; this.free = []; for (let i = CAP - 1; i >= 0; i--) this.free.push(i);
        this.M4 = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(1, 1, 1);
    }
    /** A strip of n tickets out of a machine's slot (cab-local `slot`). mine: she tears it off and keeps it. → a promise (done) */
    stream(cab, slot, n, mine = false) {
        return new Promise(res => {
            const vis = Math.min(SHOW, Math.max(1, n)), ids = [];
            for (let i = 0; i < vis && this.free.length; i++) ids.push(this.free.pop());
            const s = { cab, slot, n, vis, ids, t: 0, out: 0, rate: Math.max(10, Math.min(30, n / 1.6)), mine, res, phase: "out", buzz: 0 };
            this.streams.push(s);
        });
    }
    place(s, j, k, hand) {
        const sl = s.slot, hang = Math.max(0, Math.floor((sl.y - 0.04) / SEG));
        let x, y, z, rx = 0, ry = 0;
        if (j < hang) { x = sl.x; y = sl.y - j * SEG; z = sl.z + 0.02 + (j % 2 ? 0.006 : 0); rx = Math.PI / 2 + (j % 2 ? 0.35 : -0.35); }
        else { const p = j - hang; x = sl.x + ((p % 5) - 2) * 0.004; y = 0.004 + p * 0.0045; z = sl.z + 0.1 + (p % 2 ? 0.01 : -0.01); ry = p % 2 ? 0.25 : -0.2; }
        const w = s.cab.w(x, y, z);
        if (hand) { w.x += (hand.x - w.x) * k; w.y += (hand.y - w.y) * k; w.z += (hand.z - w.z) * k; }
        this.E.set(rx, s.cab.ry + ry, 0); this.Q.setFromEuler(this.E);
        this.M4.compose(this.P.set(w.x, w.y, w.z), this.Q, this.S.setScalar(hand ? 1 - k * 0.7 : 1));
        this.mesh.setMatrixAt(s.ids[j], this.M4);
    }
    tick(dt, handAt) {
        if (!this.streams.length) return;
        for (const s of this.streams) {
            s.t += dt;
            if (s.phase === "out") {
                s.out = Math.min(s.n, s.out + s.rate * dt);
                const shown = Math.min(s.vis, Math.ceil(s.out / s.n * s.vis));
                for (let j = 0; j < s.vis; j++) { if (j < shown) this.place(s, j, 0); else this.M4.makeScale(0, 0, 0), this.mesh.setMatrixAt(s.ids[j], this.M4); }
                if ((s.buzz -= dt) <= 0) { s.buzz = 0.07; const k = near(this.rt, s.cab); if (k > 0.05) tone(1800 + Math.random() * 300, 0.03, "square", 0.012 * k); }
                if (s.out >= s.n) { s.phase = "wait"; s.t = 0; }
            } else if (s.phase === "wait") {
                if (s.t > (s.mine ? 0.5 : 2.6)) { s.phase = "take"; s.t = 0; if (s.mine) noise(0.18, 0.06, 2600); }
            } else if (s.phase === "take") {
                const k = Math.min(1, s.t / 0.45), hand = s.mine && handAt ? handAt() : null;
                for (let j = 0; j < s.vis; j++) { if (hand) this.place(s, j, k, hand); else { this.place(s, j, 0); this.mesh.getMatrixAt(s.ids[j], this.M4); this.M4.scale(this.S.setScalar(1 - k)); this.mesh.setMatrixAt(s.ids[j], this.M4); } }
                if (k >= 1) { s.done = true; for (const id of s.ids) { this.M4.makeScale(0, 0, 0); this.mesh.setMatrixAt(id, this.M4); this.free.push(id); } s.res(s.n); }
            }
        }
        this.streams = this.streams.filter(s => !s.done);
        this.mesh.instanceMatrix.needsUpdate = true;
    }
    get busy() { return this.streams.length > 0; }
    /** Tickets flying from her hand into the muncher's mouth (n shown ≤ 24) over `secs`. */
    feed(from, to, secs) {
        const ids = []; for (let i = 0; i < 24 && this.free.length; i++) ids.push(this.free.pop());
        const f = { ids, t: 0, secs, from, to };
        const step = dt => {
            f.t += dt;
            ids.forEach((id, j) => {
                const u = Math.max(0, Math.min(1, (f.t - j * secs / ids.length * 0.8) / 0.35));
                if (u <= 0 || u >= 1) { this.M4.makeScale(0, 0, 0); this.mesh.setMatrixAt(id, this.M4); return; }
                this.P.set(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u + Math.sin(u * Math.PI) * 0.12, from.z + (to.z - from.z) * u);
                this.E.set(u * 6, j, 0); this.Q.setFromEuler(this.E);
                this.M4.compose(this.P, this.Q, this.S.setScalar(1)); this.mesh.setMatrixAt(id, this.M4);
            });
            this.mesh.instanceMatrix.needsUpdate = true;
            if (f.t >= secs + 0.4) { for (const id of ids) { this.M4.makeScale(0, 0, 0); this.mesh.setMatrixAt(id, this.M4); this.free.push(id); } return true; }
            return false;
        };
        return step;
    }
}
