// features/fivemin/drwalk.js — LULU ON FOOT IN THE TOWN, in this story (chapter 3.3, 3.4): the stick or the keys, relative to the picture; she runs. Houses, posts, trees and parked cars are where they are, and the yards behind the houses are open: the town
// closes a block with a ring of its own, for cars; she only minds what really stands there. The picture follows behind her and turns after her; whoever turns it by hand has it for a while.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { toLocal, wx, wz } from "../town/plan.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _p = {};
/** Metres a second at full stick · her own width · how far behind her the picture is and how high (upright: farther) · how fast it turns after her. */
export const FEET = { run: 5.4, r: 0.3, back: 3.5, tall: 4.3, high: 2.5, turn: 1.5, own: 3.5 };
export class Walker {
    /** L: Lulu (people.js) · at: [x, z, looking toward] in the town's metres · skip(x, z): this doesn't stand there · more(x, z, fn): what else does · zone(x, z): the part of town she's in */
    constructor(L, town, at, { skip = null, more = null, zone = null } = {}) {
        this.L = L; [this.x, this.z, this.h] = at; this.y = 0.05; this.v = 0; this.cy = this.h; this.own = 0; this.dist = FEET.back; this.hop = -1; this.moved = 0; this.still = 0; this.more = more; this.eye = new THREE.Vector3(); this.to = new THREE.Vector3(); this.fresh = true; this.way = null;
        this.C = []; this.S = []; const near = zone || ((x, z) => Math.abs(x + 205) < 75 && z > -30 && z < 262); for (const c of town.colliders) { if (c.off || c.kind === "house" || c.kind === "car") continue; const p = toLocal(c.x, c.z, _p); if (near(p.x, p.z) && c.r < 3 && !(skip && skip(p.x, p.z))) this.C.push([p.x, p.z, c.r]); } if (town.posts) for (const c of town.posts.list) { if (c.off || c.top < 0.35) continue; const p = toLocal(c.x, c.z, _p); if (near(p.x, p.z) && !(skip && skip(p.x, p.z))) this.C.push([p.x, p.z, 0.05]); }
        if (town.walls) for (const b of town.walls.all) { if (!near(b.x, b.z)) continue; const f = (x, z) => [b.x + (x * b.c + z * b.s) * b.k, b.z + (-x * b.s + z * b.c) * b.k]; for (const s of b.W.cuts[0]) { const a = f(s[0], s[1]), e = f(s[2], s[3]); if (skip && skip((a[0] + e[0]) / 2, (a[1] + e[1]) / 2)) continue; this.S.push([a[0], a[1], e[0], e[1], Math.min(a[0], e[0]), Math.max(a[0], e[0]), Math.min(a[1], e[1]), Math.max(a[1], e[1])]); } }
        this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { this.lbl = l.textContent; l.textContent = ""; } this.put();
    }
    put() { const o = this.L.obj; o.position.set(this.x, this.y, this.z); o.rotation.set(0, this.h, 0); }
    keep() {
        const out = (x, z, r) => { const dx = this.x - x, dz = this.z - z, R = r + FEET.r, d = dx * dx + dz * dz; if (d < R * R && d > 1e-8) { const l = Math.sqrt(d); this.x = x + dx / l * R; this.z = z + dz / l * R; } };
        for (const c of this.C) if (Math.abs(c[0] - this.x) < 3.4 && Math.abs(c[1] - this.z) < 3.4) out(c[0], c[1], c[2]); if (this.more) this.more(this.x, this.z, out);
        for (const s of this.S) { if (this.x < s[4] - 0.4 || this.x > s[5] + 0.4 || this.z < s[6] - 0.4 || this.z > s[7] + 0.4) continue; const ux = s[2] - s[0], uz = s[3] - s[1], l = ux * ux + uz * uz || 1, k = cl(((this.x - s[0]) * ux + (this.z - s[1]) * uz) / l); out(s[0] + ux * k, s[1] + uz * k, 0.02); }
    }
    /** mine: the player's hands count. talk: she's speaking. → metres a second */
    tick(dt, { mine = true, talk = false } = {}) {
        const mx = input.moveX || 0, my = -(input.moveY || 0), l = Math.min(1, Math.hypot(mx, my)); let want = 0, to = this.h; const lx = input.lookX || 0; if (Math.abs(lx) > 0.12) { this.cy -= lx * 2.6 * dt; this.own = FEET.own; } else this.own = Math.max(0, this.own - dt);
        if (this.way) { const g = this.way.pts[0], dx = g[0] - this.x, dz = g[1] - this.z, d = Math.hypot(dx, dz); want = this.way.v; to = Math.atan2(dx, dz); if (d < Math.max(0.12, want * dt * 1.2)) { this.way.pts.shift(); if (!this.way.pts.length) { const f = this.way.then; this.way = null; want = 0; if (f) f(); if (this.gone) return 0; } } }          // (she may sit in the car by now)
        else if (mine && l > 0.18) { const n = Math.hypot(mx, my), s = Math.sin(this.cy), c = Math.cos(this.cy); to = Math.atan2((s * my - c * mx) / n, (c * my + s * mx) / n); want = FEET.run * (0.35 + 0.65 * l); }
        const go = want > 0; if (go) { this.moved += dt; this.still = 0; } else this.still += dt; this.v += (want - this.v) * tau(dt, go ? 7 : 12); if (this.v < 0.05) this.v = 0; if (go) this.h += wrap(to - this.h) * tau(dt, 11); this.x += Math.sin(this.h) * this.v * dt; this.z += Math.cos(this.h) * this.v * dt; if (!this.way) this.keep();
        if (this.hop >= 0) { this.hop += dt / 0.62; this.y = 0.05 + (this.hop < 1 ? 0.78 * Math.sin(this.hop * Math.PI) : 0); if (this.hop >= 1) this.hop = -1; } this.put(); this.L.update(dt, { walk: this.hop >= 0 ? 0.4 : this.v, talk, wind: this.v });
        if (go && !this.own) this.cy += wrap(this.h - this.cy) * tau(dt, FEET.turn * (this.v / FEET.run)); return this.v;
    }
    /** Is there a house between her and a lens d metres behind? → how far it may go */
    free(dx, dz, d) { let b = d; for (const s of this.S) { const wx_ = s[2] - s[0], wz_ = s[3] - s[1], det = dx * wz_ - dz * wx_; if (Math.abs(det) < 1e-9) continue; const rx = s[0] - this.x, rz = s[1] - this.z, t = (rx * wz_ - rz * wx_) / det; if (t < 0.02 || t > b + 0.3) continue; const u = (rx * dz - rz * dx) / det; if (u < 0 || u > 1) continue; b = Math.max(0.7, t - 0.3); } return b; }
    look(dt, cam) {
        const tall = cam.aspect < 1, dx = -Math.sin(this.cy), dz = -Math.cos(this.cy), d = this.free(dx, dz, tall ? FEET.tall : FEET.back); this.dist += (d - this.dist) * (this.fresh ? 1 : tau(dt, d < this.dist ? 14 : 2.5)); const X = this.x + dx * this.dist, Z = this.z + dz * this.dist, high = FEET.high + (1 - this.dist / FEET.back) * 0.35; this.eye.set(wx(X, Z), high + this.y * 0.4, wz(X, Z)); this.to.set(wx(this.x, this.z), 1.22 + this.y * 0.3, wz(this.x, this.z)); this.fresh = false;
        cam.position.copy(this.eye); cam.lookAt(this.to); const f = tall ? 62 : 52; if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
    }
    dispose() { this.gone = true; input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && this.lbl != null) l.textContent = this.lbl; }
}
