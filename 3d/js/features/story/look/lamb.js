// TOMORROW, a lamb (script/1-egypt.md): stands, looks, walks on four legs that really stand where they stand, nibbles, pushes with his head, follows, gives a little jump for no reason. He is never frightened.
//   const t = await L.lamb();  t.place(x, z, ry);  t.lookAt = naama;  t.follow(naama);  t.nibble(() => point);  t.push(() => point);  t.skip();  t.rest()  t.up()   (made by 3d/blender/story/lamb.py)
import * as THREE from "three";
import { loadPerson } from "./person.js";
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2, _a = v(), _b = v();
const ang = (z, y) => Math.atan2(z, -y);          // 0 = straight down, + = forward
/** two bones in the plane of the walk: → their angles. bend +1: the joint in the middle goes forward */
function two(z, y, a, b, bend) { const d = clamp(Math.hypot(z, y), Math.abs(a - b) + .001, a + b - .0005), q = ang(z, y), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), B = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)); return [q + bend * A, q - bend * B]; }
export class Lamb {
    constructor(p, { seed = Math.random() * 50 } = {}) {
        this.p = p; this.obj = p.obj; this.t = seed; this.s = seed; this.k = 1; this.isLamb = true; const B = this.B = p.bones, J = p.meta.J; this.r = {}; for (const n in B) this.r[n] = { z: 0 }; const D = (a, b) => [(J[b][2] - J[a][2]) * .01, (J[b][1] - J[a][1]) * .01], len = d => Math.hypot(...d);
        const F = D("fuL", "flL"), G = D("flL", "ffL"), H = D("buL", "blL"), I = D("blL", "bfL"), M = D("bfL", "bhL"); this.g = { f: [len(F), len(G)], fa: [ang(...F), ang(...G)], b: [len(H), len(I), len(M)], ba: [ang(...H), ang(...I), ang(...M)], fz: J.ffL[2] * .01, bz: J.bhL[2] * .01, fy: J.ffL[1] * .01, by: J.bhL[1] * .01, sf: [J.fuL[2] * .01, J.fuL[1] * .01], sb: [J.buL[2] * .01, J.buL[1] * .01] };
        this.ph = 0; this.sp = 0; this.target = null; this.lookAt = null; this.yaw = this.pit = 0; this.low = 0; this.lie = 0; this.ear = [0, 0]; this.earT = 1; this.wag = 0; this.jump = 0; this.butt = 0; this.chew = 0; this.drive = null; this.lean = 0; this.drag = 0;
    }
    place(x, z, ry = 0) { this.obj.position.set(x, 0, z); this.obj.rotation.y = ry; return this; }
    go(x, z, { speed = .5, face = null } = {}) { return new Promise(r => this.target = { x, z, speed, face, r }); }
    /** stays near somebody, a little behind, loses interest, catches up */
    follow(who, { near = .75 } = {}) { this.friend = who; this.near = near; return this; }
    /** the head goes down (or up) to something and he chews at it. null = enough */
    nibble(at) { this.at = at; this.mode = at ? "nibble" : null; return this; }
    /** puts his forehead against something and pushes */
    push(at) { this.at = at; this.mode = at ? "push" : null; return this; }
    /** has something in his mouth and pulls back as hard as he is pulled (0…1). 0 = he stops at once */
    tug(k) { this.drag = k; return this; }
    // ---- the same in the stage's words (features/story/egypt/lamb.js, figure.js), so he can stand in for the gray one
    get animal() { return true; } get posed() { return this._pose || "stand"; }
    pose(n) { this._pose = n; this.lieT = n === "lie" ? 1 : 0; if (n !== "pull") this.drag = 0; return this; }
    talk(on) { this.says = on; } hold() { }
    look(x, y, z) { this.lookAt = x == null ? null : (this._eye || (this._eye = v())).set(x, y, z); }
    hop(h) { this.hopAt = h; }
    /** something between his lips, or null */
    bite(thing) { if (this._bit && this._bit.parent === this.B.head) this._bit.removeFromParent(); this._bit = thing; if (thing) { this.B.head.add(thing); thing.position.set(0, -.040, .142); thing.rotation.set(.5, 0, 0); } }
    /** k 0…1: how hard he pulls back, all four feet braced; slip: how far they have slid */
    pull(k, slip = 0) { this.drag = k; this.slipped = slip; }
    dispose() { this.bite(null); this.p.dispose(); }
    skip() { if (!this.jump) this.jump = .001; return this; }
    rest() { this.lieT = 1; return this; }
    up() { this.lieT = 0; return this; }
    nose(out = v()) { this.B.head.updateWorldMatrix(true, false); return this.B.head.localToWorld(out.set(0, -.018, .150)); }
    /** between his lips */
    mouth(out = v()) { this.B.head.updateWorldMatrix(true, false); return this.B.head.localToWorld(out.set(0, -.044, .138)); }
    back(out = v()) { this.B.body.updateWorldMatrix(true, false); return this.B.body.localToWorld(out.set(0, .095, .06)); }
    eyes(out = v()) { this.B.head.updateWorldMatrix(true, false); return this.B.head.localToWorld(out.set(0, .024, .058)); }
    update(dt) { dt = Math.max(0, dt || 0);
        const o = this.obj, B = this.B, g = this.g, t = this.t += dt, n = (f, s) => Math.sin(t * f + this.s * s) * .6 + Math.sin(t * f * 1.7 + this.s * s * 2.3) * .4; let want = 0, tr = null;
        if (this.friend) { const q = this.friend.obj.position, dx = q.x - o.position.x, dz = q.z - o.position.z, d = Math.hypot(dx, dz); if (d > this.near + (this.walking ? 0 : .45)) { this.walking = true; tr = Math.atan2(dx, dz); want = clamp((d - this.near) * 1.6, .25, 1.15); } else this.walking = false; if (!this.lookAt || this.lookAt === this.friend) this.lookAt = this.friend; }
        if (this.target) { const T = this.target, dx = T.x - o.position.x, dz = T.z - o.position.z, d = Math.hypot(dx, dz); if (d < .05) { this.target = null; if (T.face != null) this.turnTo = T.face; T.r(); } else { tr = Math.atan2(dx, dz); want = T.speed * clamp(d / .25, .35); } } else if (this.turnTo != null) { tr = this.turnTo; if (Math.abs(wrap(tr - o.rotation.y)) < .04) this.turnTo = null; }
        if (this.drive != null) want = this.drive; if (tr != null) { const a = wrap(tr - o.rotation.y); o.rotation.y += clamp(a, -1, 1) * Math.min(1, dt * 4); if (Math.abs(a) > .7) want *= .4; this.turning = Math.abs(a) > .06 ? 1 : 0; } else this.turning = 0;
        this.lie = damp(this.lie, this.lieT || 0, 2.4, dt); const li = ease(this.lie); if (li > .2) want = 0; const led = o.userData.speed; this.sp = damp(this.sp, led ?? want, led == null ? 6 : 14, dt); if (led != null) { want = led; this.turning = Math.abs(wrap(o.rotation.y - (this.ry0 ?? o.rotation.y))) > .3 * dt ? 1 : 0; this.ry0 = o.rotation.y; }          /* (the stage moves him: he only walks) */ if (this.sp < .015 && !want) this.sp = 0; if (led == null) o.position.x += Math.sin(o.rotation.y) * this.sp * dt; if (led == null) o.position.z += Math.cos(o.rotation.y) * this.sp * dt;
        const run = clamp(this.sp / .16), ST = .64, stride = .10 + .11 * clamp(this.sp / .9), f = this.sp > .015 ? this.sp * ST / stride : this.turning * 1.3; this.ph = (this.ph + f * dt) % 1; const mv = Math.max(run, this.turning * .5); if (mv < .02) this.ph = damp(this.ph, Math.round(this.ph), 5, dt);
        // ---- the jump for no reason: all four at once, straight up, and a twist
        let hop = 0, tw = 0; if (this.jump) { this.jump += dt; const q = this.jump; hop = q < .16 ? -.035 * Math.sin(q / .16 * Math.PI / 2) : q < .52 ? .16 * Math.sin((q - .16) / .36 * Math.PI) - .035 * (1 - (q - .16) / .36) : q < .72 ? -.030 * Math.sin((q - .52) / .20 * Math.PI) : 0; tw = q > .16 && q < .52 ? .22 * Math.sin((q - .16) / .36 * TAU) : 0; if (q > .72) { this.jump = 0; this.wag = 1; } }
        if (this.hopAt > 0) hop = Math.sin(Math.min(1, this.hopAt / .35) * Math.PI) * .16; const air = hop > 0 ? hop : 0, tug = this.drag, slip = tug > .05 ? tug * (.5 + .5 * Math.sin(this.slipped != null ? this.slipped * 3 : t * 9)) : 0; this.lean = damp(this.lean, tug * .10 - (this.mode === "push" ? .05 : 0), 5, dt);
        const br = Math.sin(t * 2.6) * .0025, bob = -.006 * Math.cos(this.ph * TAU * 2) * run, bodyY = (hop < 0 ? hop : air) + br + bob - li * .205 - .010 - .014 * run - (.022 + .045 * (this.kneel || 0) + .055 * (this.flat || 0)) * Math.max(this.low, 0) * (1 - li) - Math.abs(this.lean) * .22, sway = 0; B.root.position.set(sway, 0, 0); B.root.rotation.set(0, 0, 0); B.body.position.set(0, B.body.userData.rest.y + bodyY, B.body.userData.rest.z - this.lean * .35); const dip = Math.max(this.low, 0) * (1 - li), pit = this.lean * .5 + .05 * tw + (.20 + .17 * (this.kneel || 0) + .26 * (this.flat || 0)) * dip; B.body.rotation.set(pit, tw, li * .10); B.chest.rotation.set(-pit * .4, -tw * .6, 0);
        // ---- legs: planted while they carry
        const leg = (s, ph) => { ph = (ph % 1 + 1) % 1; if (ph < ST) return [stride * (.5 - ph / ST), 0]; const u = (ph - ST) / (1 - ST), e = u * u * (3 - 2 * u); return [stride * (-.5 + e), Math.sin(u * Math.PI) * (.035 + .02 * run)]; };
        for (const [s, sg, pf, pb] of [["L", 1, .25, 0], ["R", -1, .75, .5]]) {
            let [z, y] = leg(s, this.ph + pf); z *= mv * (this.sp > .03 ? 1 : .25); y *= mv; const by = bodyY - Math.sin(pit) * .19, FZ = z + g.fz - g.sf[0] + this.lean * .35 + slip * .025 * sg - li * .02, FY = -(g.sf[1] + by - g.fy) + y + air * .55, [a1, a2] = two(FZ + (li ? li * .03 : 0), Math.min(FY, -.055), g.f[0], g.f[1], .98); const fa = lerp3(a1, 1.15, li), fb = lerp3(a2, -1.75, li); B["fu" + s].rotation.set(-(fa - g.fa[0]) - B.body.rotation.x - B.chest.rotation.x, 0, -.03 * sg * (1 - li) + li * .10 * sg); B["fl" + s].rotation.x = -(fb - g.fa[1]) + (fa - g.fa[0]); B["ff" + s].rotation.x = (fb - g.fa[1]) * (1 - .4 * li) + (air ? .5 : 0) - y * 6;
            [z, y] = leg(s, this.ph + pb); z *= mv * (this.sp > .03 ? 1 : .25); y *= mv; const m = g.ba[2] - z * 1.6 - y * 5 + slip * .1, hz = z + g.bz - g.sb[0] - g.b[2] * Math.sin(m) + this.lean * .35 - slip * .03 * sg, hy = -(g.sb[1] + bodyY + Math.sin(pit) * .06 - g.by) + g.b[2] * Math.cos(m) + y + air * .55, [b1, b2] = two(hz, Math.min(hy, -.04), g.b[0], g.b[1], 1), c1 = lerp3(b1, 1.25, li), c2 = lerp3(b2, -1.35, li), c3 = lerp3(m, 1.35, li); B["bu" + s].rotation.set(-(c1 - g.ba[0]) - B.body.rotation.x, 0, -.02 * sg * (1 - li) + li * .16 * sg); B["bl" + s].rotation.x = -(c2 - g.ba[1]) + (c1 - g.ba[0]); B["bf" + s].rotation.x = -(c3 - g.ba[2]) + (c2 - g.ba[1]); B["bh" + s].rotation.x = (c3 - g.ba[2]) * (1 - .3 * li) + (air ? .4 : 0);
        }
        // ---- the head: what he looks at, or eats, or pushes
        let ty = .25 * n(.31, 3), tp = -.05 + .10 * n(.23, 5), far = 0; const at = this.at ? (typeof this.at === "function" ? this.at() : this.at.nose ? this.at.nose() : this.at) : null, look = at || (this.lookAt ? (this.lookAt.eyes ? this.lookAt.eyes() : typeof this.lookAt === "function" ? this.lookAt() : this.lookAt) : null);
        if (look) { B.neck.getWorldPosition(_a); _b.copy(look).sub(_a); const d = Math.hypot(_b.x, _b.z); ty = clamp(wrap(Math.atan2(_b.x, _b.z) - o.rotation.y), -1.5, 1.5); tp = Math.atan2(_b.y - .10, d); far = Math.hypot(d, _b.y); if (!at) { ty = ty * .9 + .06 * n(.4, 2); tp = clamp(tp, -.5, .9); } }
        const low = this.mode === "nibble" && look ? clamp((.36 - (look.y - o.position.y)) / .34, -.4, 1) : this.mode === "push" ? .32 : 0; this.low = damp(this.low, low, 4.5, dt); this.yaw = damp(this.yaw, ty, 5, dt); this.pit = damp(this.pit, tp, 5, dt); const L = this.low, ch = this.mode === "nibble" && far < .42 ? 1 : 0; this.chew = damp(this.chew, ch, 6, dt); const cw = Math.sin(t * 13) * this.chew;
        this.butt = this.mode === "push" ? Math.pow(Math.max(0, Math.sin(t * 2.1)), 3) : damp(this.butt, 0, 6, dt); const nod = .05 * Math.sin(this.ph * TAU * 2 + .6) * run; const wob = Math.sin(this.ph * TAU) * run; B.neck.rotation.set(L * (1.86 + .10 * (this.kneel || 0)) - this.pit * .42 * (1 - Math.abs(L)) + nod + this.butt * .25 - tug * .25 + li * .05, this.yaw * .50 + .05 * wob, -this.yaw * .10 + .05 * wob); B.head.rotation.set(-L * (.70 + (this.flatHead ?? .85) * (this.flat || 0)) - this.pit * .5 * (1 - Math.abs(L)) - nod * .8 + cw * .035 - this.butt * .10 + (this.mode === "push" ? .55 : 0) + tug * .30 - (this.says ? .35 : 0), this.yaw * .42, .10 * n(.27, 9) - this.yaw * .08 + (this.tilt || 0)); if (B.jaw) B.jaw.rotation.x = 0;
        // ---- ears and tail say how he is
        this.earT -= dt; if (this.earT < 0) { this.earT = 1.2 + 3.5 * Math.abs(Math.sin(t * 5.1)); this.flick = [Math.random() < .6 ? 1 : 0, Math.random() < .5 ? 1 : 0]; this.fl = 0; } this.fl = (this.fl ?? 9) + dt; const fk = this.fl < .45 ? Math.sin(this.fl * 28) * (1 - this.fl / .45) : 0; for (const [s, sg, i] of [["L", 1, 0], ["R", -1, 1]]) B["ear" + s].rotation.set(.12 * n(.5, 7 + i), sg * (.10 + .25 * fk * (this.flick ? this.flick[i] : 0) - .15 * run), sg * (-.10 + .30 * fk * (this.flick ? this.flick[i] : 0) + .10 * Math.sin(this.ph * TAU * 2) * run - air * 3));
        this.wag = damp(this.wag, this.mode === "nibble" && ch ? 1 : 0, this.wag > .5 ? .7 : 2, dt); this.wob = wob; const wg = .16 * wob + this.wag * Math.sin(t * 19) * .55 + .10 * n(.8, 6); B.tail.rotation.set(-.10 - .35 * this.wag - air * 2, wg * .8, wg); B.tail2.rotation.set(-.05, wg * .4, wg * .7);
    }
}
const lerp3 = (a, b, k) => a + (b - a) * k;
export async function loadLamb(url, opts = {}) { return new Lamb(await loadPerson(url, opts), opts); }
