// features/cinema/friends.js — 👯 THE SEAT NEXT TO HERS: popcorn goes hand to hand, a laugh jumps over the armrest (and two who laugh at the same moment can't stop), and the
// friend beside her sees all of it. Nothing is sent for it: her place in the room is shared anyway (together/rooms.js) and a room may add a few bits of its own to that.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Bag } from "../broadway/kit.js";
import { babble } from "../broadway/sound.js";
import { XS, rowZ, floorAt } from "./data.js";
import { SFX } from "./score.js";
/** The room's own bits (64 … 8192): what she's doing (3 bits) · she holds the tub out · there's popcorn in her lap · what she is in the film (2 bits: film.js › recast) · she's working here (with it, when she isn't in a seat: 1 behind the counter · 2 up with the projector or down in the studio: not in this room at all). */
export const ACT = ["", "laugh", "eat", "throw", "clap", "shush", "take", "giggle"], OFFER = 512, CUP = 1024, ROLE = 2048, WORK = 8192, AWAY = WORK | 2 << 6;
const POSE = { laugh: ["laugh", 1.4], giggle: ["laugh", 1.1], eat: ["eat", 1.2], throw: ["toss", 0.8], clap: null, shush: ["whisper", 1], take: ["reachOut", 0.9] };
export const T = { reach: 1.0, offer: 7, hand: 3, catch: 0.45, fit: 2.6, fitD: 3.8, two: 2.6 };
/** People this screen draws in here → { code, bits, at (s since it changed), cup }. */
export const M = new Map();
const near = new THREE.Vector3();
export const clear = () => M.clear();

export function shareBits(rt) {
    const B = rt.data.dent, S = rt.data.seatS; if (!B) return 0; if (B.fixing) return AWAY; const role = (B.role | 0) & 3; let b = role * ROLE | (B.job ? WORK | 1 << 6 : 0); if (!S || !B.seated) return b;
    const c = B.took > 0 ? "take" : S.pose === "laugh" ? "laugh" : B.giggle > 0 ? "giggle" : S.pose; return b | Math.max(0, ACT.indexOf(c || "")) << 6 | (B.offer > 0 ? OFFER : 0) | (B.corn() > 0 ? CUP : 0);
}
/** A tub of popcorn: red stripes, a heap on top. */
export function tub(own) { const b = new Bag(); b.cyl("#FFF6E4", 0, 0, 0, 0.075, 0.19, { r2: 0.1, seg: 18 }); for (let k = 0; k < 7; k++) { const a = k * 0.8976; b.slab("#D32F3A", Math.sin(a) * 0.0885, 0, Math.cos(a) * 0.0885, 0.036, 0.188, 0.006, 0.13, a); } for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 0.088 * Math.sqrt(k / 26); b.ball(k % 3 ? "#FFF3CC" : "#FFDF8A", Math.sin(a) * r, 0.105 + (1 - k / 26) * 0.035, Math.cos(a) * r, 0.026, { seg: 6 }); } return b.mesh(own); }
/** The tub in the lap of a sitting person (local to her). */
export const lap = m => { m.position.set(0.02, 0.86, 0.34); m.scale.setScalar(1.25); return m; };

/** The room's own word about another player (interiors › def.mate): after her usual pose. */
export function mate(rt, person, bits, dt, who) {
    const B = rt.data.dent; if (!B) return; let m = M.get(person); if (!m) { for (const p of M.keys()) if (!p.obj.parent) M.delete(p); M.set(person, m = { bits: 0, code: "", at: 9, cup: null }); }
    if (!(bits & 1) && (bits & AWAY) === AWAY) { person.obj.position.y = -60; m.away = true; m.work = false; return; } if (m.away) { m.away = false; person.obj.position.y = floorAt(0, person.obj.position.z); } m.who = who; const code = ACT[bits & WORK ? 0 : (bits >> 6) & 7]; if (code !== m.code) { m.code = code; m.at = 0; m.fresh = true; const p = POSE[code]; if (p) person.act(p[0], p[1]); } m.bits = bits; m.role = (bits >> 11) & 3; m.work = !!(bits & WORK);
    if (!!(bits & CUP) !== !!m.cup) { if (m.cup) { m.cup.removeFromParent(); m.cup = null; } else person.obj.add(m.cup = lap(tub((...x) => rt.own(...x)))); } if (m.cup) m.cup.visible = !(bits & OFFER) || !B.seated || !beside(B, person);
    if (code === "clap") person.over = { clap: true, sit: !!(bits & 1) || undefined };
}
const beside = (B, p) => { const o = p.obj; return B.seat && !B.seat.balcony && o.visible && Math.abs(o.position.z - B.seat.z) < 0.35 && Math.abs(o.position.x - B.seat.x) < T.reach; };
/** Who sits next to her (the nearer one, the one holding something out first), or null. */
export function neighbour(B) { let r = null, bd = 9; for (const [p, m] of M) { if (!p.obj.parent || !beside(B, p)) continue; const d = Math.abs(p.obj.position.x - B.seat.x) - (m.bits & OFFER ? 1 : 0); if (d < bd) { bd = d; r = { p, m, side: Math.sign(p.obj.position.x - B.seat.x) || 1 }; } } return r; }
export const nameOf = p => { const L = ctx.together && ctx.together.mates ? ctx.together.mates() : [], o = p.obj.position, q = L.find(w => Math.abs(w.x - o.x) < 0.2 && Math.abs(w.z - o.z) < 0.2); return (q && q.name) || "Your friend"; };

export const can = { share: (B, corn) => corn > 0 && !(B.offer > 0) && !!B.nb && !(B.nb.m.bits & OFFER), take: B => !!B.nb && !!(B.nb.m.bits & OFFER) && B.tookAt !== B.nb.m.offerN };
const ha = (n, f, v) => { for (let i = 0; i < n; i++) setTimeout(() => babble("ha", { f: f - i * 12, size: 1.2, d: 0.12 }, 0.18 * v), i * 140); };
export function act(rt, B, id, S) {
    if (id === "share") { B.offer = T.offer; SFX.crinkle(); }
    if (id === "take" && B.nb) { B.tookAt = B.nb.m.offerN; B.took = 1.2; S.corn += T.hand; SFX.crinkle(); setTimeout(() => SFX.chomp(), 700); twoShot(B, B.nb.p); B.cap.say(nameOf(B.nb.p), WORDS.give[Math.floor(Math.random() * WORDS.give.length)], 2.2, "#FFD27A"); }
    if (id === "laugh") { ripple(B, rt.lulu.obj.position, 1); B.laughAt = 0; }
}
const WORDS = { give: ["Take. TAKE. Not the whole thing.", "I got the big one. For both of us. Mostly me.", "Take from the middle. The bottom's all salt."], took: ["Mmm! It's free when it's yours.", "One more. For the road. We're not going anywhere.", "I wasn't hungry. Give me another."], fit: ["What did they SAY? I missed it!", "It's not even the funny part!", "Those two. Every week, those two."] };
/** She laughs: it rolls away over the rows. */
export const ripple = (B, at, k) => { B.rip = { x: at.x, z: at.z, t: 0, k }; };
const twoShot = (B, p) => { B.two = { t: T.two, p }; };

export function tick(rt, B, dt, save) {
    B.laughAt = (B.laughAt == null ? 9 : B.laughAt) + dt; for (const [p, m] of M) { m.at += dt; if (!p.obj.parent) { M.delete(p); continue; } const of = !!(m.bits & OFFER); if (of && !m.of) m.offerN = (m.offerN || 0) + 1; m.of = of; }
    if (B.rip && (B.rip.t += dt) > 3) B.rip = null; for (const k of ["offer", "took", "giggle", "fit"]) if (B[k] > 0) B[k] -= dt; if (B.two && ((B.two.t -= dt) <= 0 || !B.two.p.obj.parent)) B.two = null;
    if (B.corn() <= 0) B.offer = 0; const lapped = B.seated && B.corn() > 0; if (lapped && !B.cup) rt.lulu.obj.add(B.cup = lap(tub((...x) => rt.own(...x)))); if (B.cup) B.cup.visible = lapped;
    if (!B.seated) { B.nb = null; B.offer = B.fit = B.giggle = 0; B.two = null; for (const m of M.values()) m.fresh = false; return; }
    const nb = B.nb = neighbour(B), me = rt.lulu; if (nb && (B.nbT = (B.nbT || 0) + dt) > 40 && !B.withWho) B.withWho = nameOf(nb.p); if (!nb) B.nbT = 0;
    for (const [p, m] of M) { if (!m.fresh) continue; m.fresh = false; const d = Math.hypot(p.obj.position.x - B.seat.x, p.obj.position.z - B.seat.z);
        if (m.code === "laugh") { ripple(B, p.obj.position, 0.9); ha(3, 380, Math.max(0.15, 1 - d / 7)); }
        if (d > 1.5) continue;
        // (a hand in my tub)
        if (m.code === "take" && B.offer > 0 && nb && nb.p === p) { B.offer = 0; save.corn = Math.max(0, save.corn - T.hand); B.gave = (B.gave || 0) + 1; SFX.crinkle(); twoShot(B, p); B.cap.say(nameOf(p), WORDS.took[Math.floor(Math.random() * WORDS.took.length)], 2.2, "#FFD27A"); }
        // (a laugh: it's catching. Both at once: that's it, they're gone)
        if (m.code === "laugh") { if (B.laughAt < T.fit) fit(B, p); else if (!(B.giggle > 0)) B.catchT = T.catch; } }
    if (B.catchT > 0 && (B.catchT -= dt) <= 0) { B.giggle = 1.4; me.act("laugh", 1.2); ha(4, 340, 0.8); }
    // (she laughs while the other one still is)
    if (nb && nb.m.code === "laugh" && nb.m.at < T.fit && B.laughAt < 0.1 && !(B.fit > 0)) fit(B, nb.p);
    if (B.fit > 0 && (B.hahaT = (B.hahaT || 0) - dt) <= 0) { B.hahaT = 0.75; ha(4, 350 + Math.random() * 40, 0.8); me.act("laugh", 0.8); ripple(B, me.obj.position, 1); }

}
function fit(B, p) { if (B.fit > 0) return; B.fit = T.fitD; B.giggle = T.fitD; B.fits = (B.fits || 0) + 1; B.hahaT = 0; B.two = { t: T.fitD - 0.4, p }; setTimeout(() => { if (B.seated) B.cap.say("The man behind you", WORDS.fit[Math.floor(Math.random() * WORDS.fit.length)], 2.4, "#C5E3A0"); }, 1700); }

/** What she sees of it from her seat: a hand with a tub, from the side it's on (theirs held out to her; her own held out to them). */
export function hands(rt, B, dt) {
    const mine = B.offer > 0, his = !mine && B.nb && (B.nb.m.bits & OFFER) && can.take(B), dig = B.took > 0; if (!B.arm) { if (!mine && !his) return; const own = (...x) => rt.own(...x), g = B.arm = new THREE.Group(), s = new Bag(); s.cyl("#F2C49B", 0.05, -0.035, 0.02, 0.045, 0.11, { rz: Math.PI / 2, seg: 12 }).ball("#F2C49B", -0.02, -0.03, 0.075, 0.03, { seg: 8 }).ball("#F2C49B", -0.02, 0.0, 0.08, 0.028, { seg: 8 }); const cuff = new Bag(); cuff.cyl("#FFFFFF", 0.42, -0.06, 0.01, 0.085, 0.66, { rz: Math.PI / 2 - 0.06, r2: 0.062, seg: 14 }); B.cuff = cuff.mesh(own, own(new THREE.MeshStandardMaterial({ roughness: 0.8 }))); const tb = tub(own); tb.material.color.setScalar(1.9); g.add(tb, s.mesh(own), B.cuff); g.visible = false; rt.add(g); B.armK = 0; }
    if (mine || his) { B.armS = mine ? -(B.nb ? B.nb.side : 1) : B.nb.side; B.armMine = mine; B.cuff.material.color.set(mine ? "#4FC3E8" : "#F48FB1"); } B.armK += ((mine || his ? 1 : 0) - B.armK) * (1 - Math.exp(-dt * 7)); const g = B.arm, k = B.armK, c = rt.set.camera; g.visible = k > 0.02 && !B.two && !dig; if (!g.visible) return;
    // (hers goes across toward them; theirs comes in from their edge)
    const s = B.armS, asp = innerWidth / innerHeight, h = Math.tan(c.fov * Math.PI / 360), D = 0.62, x = B.armMine ? -s * h * asp * D * (0.15 + 0.42 * k) : s * h * asp * D * (1.5 - 0.95 * k), bob = Math.sin(performance.now() / 260) * 0.006; near.set(x, -h * D * (1.35 - 0.62 * k) + bob, -D); g.position.copy(near.applyQuaternion(c.quaternion)).add(c.position); g.quaternion.copy(c.quaternion); g.scale.set(B.armMine ? -s : s, 1, 1).multiplyScalar(0.72); g.rotateX(0.35);
}
/** Two friends, one tub: the picture from in front of them, over the heads. */
export function twoCam(rt, B, cam) {
    const a = rt.lulu.obj.position, b = B.two.p.obj.position, x = (a.x + b.x) / 2, y = floorAt(0, a.z), up = innerWidth < innerHeight, u = 1 - B.two.t / T.two, f = up ? 58 : 36; if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); } cam.position.set(x - Math.sign(x) * 0.35 + 0.12 * u, y + 2.0, a.z + 2.35 - 0.15 * u); cam.lookAt(x, y + 1.12, a.z); const L = B.D.spill; L.position.set(x, y + 2.3, a.z + 2.6); L.intensity = 9 + 2 * Math.sin(performance.now() / 170) + 1.5 * Math.sin(performance.now() / 47); return true;
}
/** The same seat, the same moment: whoever isn't first in the alphabet of ids moves over. → the seat to go to, or null */
export function squashed(B, dt, mates) {
    if ((B.sqT = (B.sqT || 0) - dt) > 0 || B.slide || !B.seat || B.seat.balcony) return null; B.sqT = 0.8; const at = (x, z) => mates.find(q => Math.abs(q.x - x) < 0.3 && Math.abs(q.z - z) < 0.4), m = at(B.seat.x, B.seat.z); if (!m || !m.sit) return null; const mine = /^mp:/.test(m.uid) ? "mp:" + (ctx.mp && ctx.mp.myId) : ctx.party && ctx.party.uid; if (!mine || String(m.uid) > String(mine)) return null;
    const s = B.seat, L = XS.map((x, i) => ({ x, z: s.z, r: s.r, i })).filter(q => Math.sign(q.x) === Math.sign(s.x) && !at(q.x, q.z)).sort((p, q) => Math.abs(p.x - s.x) - Math.abs(q.x - s.x)); return L[0] || (s.r ? { x: s.x, z: rowZ(s.r - 1), r: s.r - 1, i: s.i } : null);
}

