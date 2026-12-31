// features/athome/living.js — LULU LIVES IN IT, by herself: she goes to things, tries them, looks out of the window (that's where the lens is). Whatever is put down she tries next; whoever points at the
// floor sends her there. Lift what she sits on, and she goes up with it and holds on. She's the story's own Lulu (fivemin/lulu.js), so she wears what the player wears.
import * as THREE from "three";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** What she does with a kind of thing: where she stands or sits (in the thing's own meters, +z = in front of it), for how long, what it looks like. seat: how high. */
export const USE = {
    couch: { at: [0, 0.06], sit: true, seat: 0.44, secs: [5, 9], up: 0.62 }, chair: { at: [0, 0.04], sit: true, seat: 0.44, secs: [5, 8], up: 0.62 }, bed: { at: [0, 0.55], sit: true, seat: 0.5, secs: [4, 7], up: 0.62 },
    lamp: { at: [0.1, 0.55], back: true, act: "reach", secs: [1.6, 2.4] }, shelf: { at: [0, 0.62], back: true, act: "reach", secs: [2.5, 4] }, art: { at: [0, 0.85], back: true, look: true, secs: [2.5, 4.5] }, rug: { at: [0, 0], pose: "dance", mood: "laugh", secs: [3, 4.5] }, window: { secs: [3, 5.5], mood: "warm" }, spot: { secs: [1.2, 2] },
};
export const SPEED = 1.35;
export class Living {
    constructor({ L, still, bounds, floorY = 0, on = {} }) { Object.assign(this, { L, still, bounds, on }); this.p = L.obj.position; this.y0 = floorY; this.h = L.obj.rotation.y; this.path = []; this.use = null; this.phase = "idle"; this.t = 0; this.wait = 0.6; this.last = []; this.next = null; this.v = 0; this.y = 0; this.sat = 0; this.mood = "calm"; }
    /** the feet of everything that stands on the floor, a body's half width wider */
    blocks() { const r = []; for (const T of this.still.things) { if (T.flat || T.wall || T.person || T.off) continue; const c = Math.abs(Math.cos(T.ryTo)) > 0.7, b = T.box, w = (c ? b.max.x - b.min.x : b.max.z - b.min.z) / 2, d = (c ? b.max.z - b.min.z : b.max.x - b.min.x) / 2; r.push({ T, x0: T.to.x - w - 0.2, x1: T.to.x + w + 0.2, z0: T.to.z - d - 0.2, z1: T.to.z + d + 0.2 }); } return r; }
    go(x, z, then) {
        const b = this.bounds; x = clamp(x, b.x0, b.x1); z = clamp(z, b.z0, b.z1); const K = this.blocks(), skip = then && then.T, out = (x, z) => { for (const k of K) if (k.T !== skip && x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1) { const o = [[k.x0 - x, 0], [k.x1 - x, 0], [0, k.z1 - z]].sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0]; x += o[0]; z += o[1]; } return [x, z]; }; if (!(then && then.U && then.U.sit)) [x, z] = out(x, z);
        // (straight there, unless something stands in the way: then along the free strip before the window)
        const hit = (ax, az, bx, bz) => { for (let i = 1; i < 24; i++) { const q = i / 24, X = ax + (bx - ax) * q, Z = az + (bz - az) * q; for (const k of K) if (k.T !== skip && X > k.x0 && X < k.x1 && Z > k.z0 && Z < k.z1) return true; } return false; }, w = this.walls(this.p.x, x); this.path = []; let ax = this.p.x, az = this.p.z; const lane = 1.0; for (const d of w) { this.path.push([d, 0.6]); ax = d; az = 0.6; }
        if (hit(ax, az, x, z)) { if (!w.length) this.path.push([ax, lane]); this.path.push([x, Math.max(lane, z)]); } this.path.push([x, z]); if (this.U && this.U.pose && this.phase === "use") this.L.pose("stand", 0.3); this.then = then; this.phase = "walk"; if (this.sat > 0) this.leaving = true; this.L.look(null);
    }
    /** the doorways between here and there (rooms.js: 6.2 wide, the gap at z -0.1 … 1.3) */
    walls(a, b) { const r = []; for (const x of [-3.1, 3.1]) if ((a - x) * (b - x) < 0) r.push(x); return a < b ? r : r.reverse(); }
    want(T) { this.next = T; if (this.phase === "use" && !(this.on_ === T)) this.t = Math.min(this.t, 0.5); if (this.phase === "idle") this.wait = Math.min(this.wait, 0.35); }
    send(x, z) { this.next = null; this.go(x, z, { U: USE.spot, near: true }); }
    try(T) { const U = USE[T.kind]; if (!U) return; const a = T.ryTo, c = Math.cos(a), s = Math.sin(a), [dx, dz] = U.at || [0, 0.6], front = U.sit ? T.box.max.z + 0.18 : dz, w = (x, z) => [T.to.x + x * c + z * s, T.to.z - x * s + z * c]; const [x, z] = T.wall ? [T.to.x, -2.8 + dz] : w(dx, front); this.go(x, z, { T, U }); }
    choose() { if (this.next) { const T = this.next; this.next = null; return this.try(T); } if (Math.random() < 0.3 && this.last[0] !== "window") { this.last.unshift("window"); return this.go(this.still.x + (Math.random() - 0.5) * 0.9, 1.35, { U: USE.window, window: true }); } const near = this.still.things.filter(T => USE[T.kind] && !T.off && Math.abs(T.to.x - this.still.x) < (this.still.wide ? 3 : 2.2) && !this.last.slice(0, 2).includes(T.id)), L = near.length ? near : this.still.things.filter(T => USE[T.kind] && !T.off && T.kind !== "bed"); const T = L[Math.floor(Math.random() * L.length)]; if (!T) return; this.last.unshift(T.id); this.last.length = Math.min(3, this.last.length); this.try(T); }
    turn(h, dt, r = 7) { this.h += wrap(h - this.h) * (1 - Math.exp(-dt * r)); }
    update(dt) {
        const L = this.L, m = { walk: 0, sit: false, mood: this.mood }, T = this.on_, person = this.me;
        if (person && person.y > 0.02 && person.up) { this.fly = true; } if (this.fly) { m.mood = "surprised"; this.y = person.y; if (!person.up && person.y <= 0) { this.fly = false; this.wait = 0.7; this.phase = this.phase === "use" ? "use" : "idle"; L.act("laugh"); } L.obj.position.y = this.y0 + this.y + this.seat(); L.obj.rotation.set(0, this.h, person.wob * Math.sin(person.ph) * 1.4, "YXZ"); return L.update(dt, { walk: 0, sit: this.sat > 0.5, mood: "surprised" }); }
        if (this.phase === "idle") { this.wait -= dt; if (this.wait <= 0) this.choose(); }
        else if (this.phase === "walk") {
            if (this.sat > 0) { this.sat = Math.max(0, this.sat - dt / 0.4); if (this.sat <= 0.5) this.off(); }
            else { const q = this.path[0]; if (!q) this.arrive(); else { const dx = q[0] - this.p.x, dz = q[1] - this.p.z, d = Math.hypot(dx, dz), last = this.path.length === 1; if (d < (last ? 0.05 : 0.18)) { this.path.shift(); if (!this.path.length) this.arrive(); } else { const h = Math.atan2(dx, dz); this.turn(h, dt, 9); const k = clamp(1.2 - Math.abs(wrap(h - this.h)) * 0.9), v = SPEED * (this.quick || 1) * k * (last ? clamp(d / 0.35, 0.35, 1) : 1); this.v += (v - this.v) * (1 - Math.exp(-dt * 8)); const s = Math.min(d, this.v * dt); this.p.x += dx / d * s; this.p.z += dz / d * s; m.walk = this.v; } } }
        } else if (this.phase === "use") {
            const U = this.U; this.t -= dt; m.mood = U.mood || (U.sit ? "smile" : this.mood); if (U.sit) { this.sat = Math.min(1, this.sat + dt / 0.45); m.sit = !this.lying; if (T) { this.turn(T.ry, dt, 9); this.place(T, U); if (T.up || T.y > 0.04 || T.follow) { m.mood = "surprised"; this.t = Math.max(this.t, 1.5); this.rode = true; } else if (this.rode) { this.rode = false; L.act("laugh"); } } }
            else if (T && T.wall) this.turn(Math.PI, dt); else if (T && U.back) this.turn(Math.atan2(T.p.x - this.p.x, T.p.z - this.p.z), dt); else this.turn(0, dt, 5);
            if (this.t <= 0 && !(T && (T.up || T.y > 0))) { if (U.sit && (this.next || Math.random() < 0.85)) { this.choose(); if (this.phase === "use") this.phase = "idle", this.wait = 0.2; } else { this.done(); } }
        }
        this.y = 0; L.obj.position.y = this.y0 + this.seat(); L.obj.rotation.set(this.sat > 0.5 && T ? T.wob * 0.7 * Math.sin(T.ph * 0.83 + 1) : 0, this.h, this.sat > 0.5 && T ? T.wob * Math.sin(T.ph) : 0, "YXZ"); if (this.me) { this.me.p.set(this.p.x, 0, this.p.z); this.me.to.copy(this.me.p); } L.update(dt, m);
    }
    /** how high she is because of what she sits on (and of how far that is in the air) */
    seat() { const T = this.on_, U = this.U; if (!(this.sat > 0) || !U || !U.sit) return 0; return ((T && T.look && T.look.userData.seat || U.seat) - 0.44) * this.sat + (T ? T.y : 0); }
    place(T, U) { const a = T.ry, k = this.sat, [dx, dz] = U.at, x = T.p.x + dx * Math.cos(a) + dz * Math.sin(a), z = T.p.z - dx * Math.sin(a) + dz * Math.cos(a), f = 1 - (1 - k) ** 2; this.p.x += (x - this.p.x) * Math.max(f, k >= 1 ? 1 : 0); this.p.z += (z - this.p.z) * Math.max(f, k >= 1 ? 1 : 0); }
    off() { const T = this.on_; if (!T || !this.leaving) return; const a = T.ry, d = T.box.max.z + 0.2; this.p.x = T.p.x + d * Math.sin(a); this.p.z = T.p.z + d * Math.cos(a); this.leaving = false; this.on_ = null; this.sat = 0; }
    arrive() { const w = this.then || { U: USE.spot }; this.U = w.U; this.on_ = w.T || null; this.v = 0; this.quick = 1; this.t = w.U.secs[0] + Math.random() * (w.U.secs[1] - w.U.secs[0]); this.phase = "use"; this.sat = 0; if (w.near) { let b = null, d = 1.5; for (const T of this.still.things) { if (T.person || T.off || !USE[T.kind]) continue; const e = Math.hypot(T.to.x - this.p.x, T.to.z - this.p.z); if (e < d) { d = e; b = T; } } if (b) { this.next = b; this.t = 0.5; } } if (w.U.act) this.L.act(w.U.act); if (w.U.pose) this.L.pose(w.U.pose, 0.35); if (w.U.look && w.T) { const q = w.T; this.L.look(new V(q.p.x, q.p.y, -2.7)); } if (this.on.use && w.T) this.on.use(w.T); }
    done() { if (this.U && this.U.pose) this.L.pose("stand", 0.4); this.L.look(null); this.phase = "idle"; this.wait = 0.4 + Math.random() * 1.2; if (this.sat <= 0) this.on_ = null; }
}
