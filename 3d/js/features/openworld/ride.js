// features/openworld — 🚗 RIDE ALONG: hop into a friend's car (a 🎉 Free Roam).
// The rider's own car vanishes and her camera rides the friend's car as THIS screen
// draws it (the party's interpolated remote car); she publishes `d.x.rd = <driver uid>`,
// so every screen hides her car and sits a Lulu in her place in the driver's car instead
// (the driver's own screen too; `d.x.rs` = which place: seats.js, who fits where · aboard.js, drawing them). Cross a zone (the driver takes the exit) and she warps along.
// ✕ / E (or the 👯 app) hops out: slow → on her feet at the passenger door (her own car parked right there —
// it comes along on every ride, so it's never lost); moving → into her own car alongside, rolling at its speed.
// On foot a friend's car is a ✋ HOP IN spot (features/together/car.js). As many as the car looks like it holds (seats.js): first come,
// first served, and nobody moves up when somebody gets out. Fair by design: the driver can't keep her in (✋ always works, and a driver who parks and walks off
// lets her out); she can't steer, brake or honk for them (her honk = a wave); she's never ticketed or chased for the
// driver's driving (law holds while she rides). Strangers never: only party members (Free Roam, not mid-game).
import { ctx, hook, emit, on } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import { tone } from "../parking/sfx.js";
import { roomIn, placesOf, doorOf, sort } from "./seats.js";
import { drawAboard } from "./aboard.js";

/** Farther than this is another place (a warp): a cut. Nearer, the picture glides. (It was 40 m: a driver who stopped dead while her screen heard
 *  nothing for two seconds was 45 – 60 m behind her by then, and she was snapped back in one frame — qafriends 3b.) */
const FAR = 90;
export const RIDE = { uid: null, seat: 1, kind: null, t: 0, lost: 0, hidden: null, gap: false, ox: 0, oz: 0 };
/** The rider's own car out of sight (its children: core rewrites car.obj.visible every frame for the i-frame blink). */
function hideCar(on) {
    const o = ctx.car.obj;
    if (on && !RIDE.hidden) { RIDE.hidden = o.children.filter(c => c.visible); for (const c of RIDE.hidden) c.visible = false; }
    else if (on) { for (const c of RIDE.hidden) c.visible = false; }
    else if (RIDE.hidden) { for (const c of RIDE.hidden) c.visible = true; RIDE.hidden = null; }
}
// on a phone: one 🚪 button while she rides (the ✋ button is a walking thing)
addTouchButton({ id: "owHopOut", emoji: "🚪", label: "HOP OUT", action: "interact", visible: () => !!RIDE.uid && ctx.state === "playing" });
let E = null;
export function initRide(engine) { E = engine; }

const roam = () => E && E.roam();
/** Am I riding with someone (their uid) — or null. */
export const riding = () => RIDE.uid;

const peer = uid => (ctx.party ? ctx.party.peer(uid) : null);
/** What uid drives: its model key (a friend's says it herself, d.x.v — or, once she's on her feet, d.x.pc, where she left it), null = her own car. */
export function kindOf(uid) {
    const F = ctx.foot;
    if (uid === E.me()) { const pk = F && F.active ? F.parkedCar : null; return F && F.active ? (pk && pk.key !== "lulu" ? pk.key : null) : (F && F.vehicle ? F.vehicle.kind : null); }
    const x = (peer(uid) || {}).x, k = x && Array.isArray(x.v) ? x.v[0] : x && Array.isArray(x.f) && Array.isArray(x.pc) ? x.pc[3] : null;
    return typeof k === "string" ? k : null;
}
/** A copy of the game from before seats.js (it says g2: 1). Nothing heard yet = not one. */
const oldCopy = p => !!(p && p.x && !(p.x.g2 >= 2));
/** How many passengers uid's car holds. */
export const roomOf = uid => (uid !== E.me() && oldCopy(peer(uid)) ? Math.min(1, roomIn(kindOf(uid))) : roomIn(kindOf(uid)));
/** Everybody who says she rides with uid, me included → [{ uid, rs, old, stale }] (seats.js › sort). */
function ridersOf(uid) {
    const out = [];
    for (const u of E.members()) {
        if (u === E.me()) { if (RIDE.uid === uid) out.push({ uid: u, rs: RIDE.seat }); continue; }
        const p = peer(u); if (u !== uid && ridingWith(p) === uid) out.push({ uid: u, rs: Number.isInteger(p.x.rs) ? p.x.rs : null, old: oldCopy(p), stale: !ctx.party.fresh(p, 6000) });
    }
    return out;
}
/** Who sits where in uid's car: Map rider → place (1…; 0 = none left for her). The same on every screen. */
export const seating = uid => sort(ridersOf(uid), roomOf(uid));
/** uid's car: { n (passengers it holds), riders: [uid by place], free: [places nobody has] }. */
export function seatsIn(uid) {
    const L = ridersOf(uid), n = L.some(r => r.old) ? Math.min(1, roomOf(uid)) : roomOf(uid), M = sort(L, n), quiet = new Set(L.filter(r => r.stale).map(r => r.uid));
    const riders = [...M].filter(([u, i]) => i && !quiet.has(u)).sort((a, b) => a[1] - b[1]), used = new Set(riders.map(r => r[1])), free = [];
    for (let i = 1; i <= n; i++) if (!used.has(i)) free.push(i);
    return { n, riders: riders.map(r => r[0]), free };
}
/** Place i of a car standing at (x, z) heading h, in the world: the spot on the ground by its door. */
function byDoor(kind, i, x, z, h, out = 0.45, back = 0, side = 0) {
    const d = doorOf(kind, i), s = side || d.side, lx = s * (d.w + out), lz = d.z + back, c = Math.cos(h), n = Math.sin(h);
    return { x: x + lx * c + lz * n, z: z - lx * n + lz * c };
}
/** The free place she takes: beside the driver first, then the one whose door is nearest to her (a middle one last). → 0 = it's full */
export function placeFor(uid, at = null) {
    const { free } = seatsIn(uid), rc = ctx.party.remoteCar(uid), k = kindOf(uid);
    if (!free.length || free[0] === 1 || !at || !rc) return free[0] || 0;
    const far = i => { const q = byDoor(k, i, rc.x, rc.z, rc.h); return Math.hypot(q.x - at.x, q.z - at.z) + (placesOf(k).at[i][0] ? 0 : 1.5); };
    return free.reduce((a, b) => (far(b) < far(a) - 0.05 ? b : a));
}
/** Why there's no place for her in uid's car. */
const fullLine = uid => { const S = seatsIn(uid); return !S.n ? `There's only one seat on that, and ${E.nameOf(uid)} is on it` : S.n === 1 ? `💺 Seat's taken — ${E.nameOf(S.riders[0] || uid)} called shotgun` : `💺 Every seat's taken in ${E.nameOf(uid)}'s car`; };
export function startRide(uid, want = 0) {
    if (!roam() || RIDE.uid || !uid || uid === E.me()) return "Can't hop in right now";
    const S0 = seatsIn(uid), seat = S0.free.includes(want) ? want : placeFor(uid, ctx.foot && ctx.foot.active ? ctx.foot.pos : null);
    if (!seat) return fullLine(uid);
    const dp = ctx.party.peer(uid);
    if (ridingWith(dp)) return `${E.nameOf(uid)} is a passenger right now`;
    const g = E.getG();
    if (g && g.ph === "go" && g.ps.includes(E.me())) return "Not in the middle of a game!";
    const p = ctx.party.peer(uid);
    if (!p || !ctx.party.fresh(p)) return "📶 Can't see them right now";
    // (a friend who's walking, or in a house, has no car around her: she sat down in nothing, driving controls and all, and was put out seconds later)
    const drawn = ctx.party.remoteCar(uid);
    if (p.m === 7) return `${E.nameOf(uid)} isn't in their car right now`;
    if (p.x && Array.isArray(p.x.f) && drawn && drawn.foot) return `${E.nameOf(uid)} is on foot right now`;
    // (after the checks: a "no" leaves her on her feet)
    // (ci/friendsfix — the owner: "having to be on a car to join a friend": on foot she just hops in; her own car comes
    //  along out of sight — the same as joining a friend — and is beside the driver when she hops out)
    if (ctx.foot && ctx.foot.active) {
        if (ctx.state !== "footRun" || (ctx.foot.phase && ctx.foot.phase !== "walk") || !ctx.foot.drive) return "Can't hop in right now";
        const fp = ctx.foot.pos;
        try { ctx.foot.drive({ own: true, x: fp.x, z: fp.z, h: ctx.foot.facing || 0 }); } catch (e) { console.error("[ride] on foot → seat", e); }
        if (ctx.foot.active) return "Can't hop in right now";
    }
    if (E.zoneOfPeer(p) !== E.zone()) E.warpToFriend(uid);
    RIDE.uid = uid; RIDE.seat = seat; RIDE.kind = kindOf(uid); RIDE.t = 0; RIDE.sat = false; RIDE.lost = 0; RIDE.clash = 0; RIDE.gap = false; RIDE.ox = RIDE.oz = 0; RIDE.last = null; RIDE.vx = RIDE.vz = 0; RIDE.rcPrev = null;
    E.setRide(uid, seat);
    // (into her friend's car: the picture glides over to it, too — it jumped 8–10 m in one frame; ci/polish-road)
    if (ctx.cam && ctx.cam.blend && ctx.state === "playing") ctx.cam.blend(0.6, seenAt);
    hideCar(true);
    H.banner(`<b>🚗 Riding with ${E.nameOf(uid)}</b><small>${glyph("interact")} hop out · honk to wave</small>`, 2600, { key: "ow", prio: 2 });
    tone(523, 0.1, "triangle", 0.14, 784);
    emit("stat", { id: "owRides", n: 1 });
    return "";
}
/** Her camera as she's let out: the picture GLIDES behind her own car / her — never a cut in one frame. (She may have got in half a second ago,
 *  the camera still swinging round behind the driver's car: a snap finished that half-turn at once, 6–22 m — the driver arrested mid-ride,
 *  qafriends.) Set down far from where she was looking from (a warp): a cut, as anywhere. */
function outCam() {
    const cam = ctx.cam, c = ctx.camera && ctx.camera.position, P = ctx.car.pos;
    if (!cam) return;
    if (cam.blend && c && Math.hypot(c.x - P.x, c.z - P.z) < FAR) cam.blend(0.6, seenAt); else cam.snap();
}
/** Room for her own car: which stretch of the shoulder beside (x, z) nobody stands on. Everybody who gets out of one car at the same moment has a place of
 *  her own there (by the seat she had), behind it if she can, else ahead. → where to put it */
function ownCarAt(x, z, h) {
    const road = ctx.world.road, n = road.nearest(x, z, ctx.car.s, {}), at = (s, o) => road.point(s, 8, o), P = [], k = RIDE.seat || 1;
    const put = (a, b, c) => { if (Number.isFinite(a) && Number.isFinite(b)) P.push([a, b, c || 0]); };
    put(x, z, placesOf(RIDE.kind).w > 1.2 ? 3 : 0);
    for (const u of E.members()) { if (u === E.me() || u === RIDE.uid) continue; const p = peer(u), rc = ctx.party.remoteCar(u), pc = p && p.x && p.x.pc; if (rc && rc.shown && !rc.foot) put(rc.x, rc.z); if (Array.isArray(pc)) put(pc[0] / 10, pc[1] / 10); }
    for (const c of ctx.traffic.cars) put(c.x, c.z);
    const T = ctx.town && ctx.town.active ? ctx.town.built : null; let solid = [];
    const free = q => {
        const fx = Math.sin(q.h), fz = Math.cos(q.h), hit = (a, b, l, w) => { const dx = a - q.x, dz = b - q.z; return Math.abs(dx * fx + dz * fz) < l && Math.abs(dx * fz - dz * fx) < w; };
        try { solid = T && T.near ? T.near(q.x, q.z) : ctx.world.activeChunks ? ctx.world.activeChunks().flatMap(c => (c.colliders ? [...c.colliders] : [])) : []; } catch (e) { solid = []; }
        return !P.some(p => hit(p[0], p[1], 4.9 + p[2], 2.05)) && !solid.some(c => c && !c.off && c.r != null && hit(c.x, c.z, 2.3 + c.r, 0.95 + c.r));
    };
    const q0 = at(n.s, {}), side = Math.abs((q0.x - x) * Math.cos(q0.h) - (q0.z - z) * Math.sin(q0.h)) < 2.05 + (placesOf(RIDE.kind).w || 0.95) - 0.95 ? 1 : 0;      // (the driver stands on the shoulder herself: from behind her car on)
    for (let j = 0; j < 3; j++) for (const s of [n.s - 6.2 * (k - 1 + side + 7 * j), n.s + 6.2 * (k + 7 * j)]) {
        const q = at(s, {}), m = road.nearest(q.x, q.z, s, {});
        if (Math.abs(m.s - s) < 2 && Math.abs(m.d - 8) < 1.5 && free(q)) return q;
    }
    return at(n.s - 6.2 * (k - 1), {});
}
let seenV = null;
/** Where she is this frame: the car she's in, her feet. */
function seenAt() {
    const F = ctx.foot && ctx.foot.active && ctx.foot.pos, p = F || ctx.car.pos;
    seenV = seenV || ctx.camera.position.clone();
    return seenV.set(p.x, 1.2, p.z);
}
export function stopRide(quiet = false, opts = {}) {
    const uid = RIDE.uid, seat = RIDE.seat || 1, kind = RIDE.kind;
    if (!uid) return false;
    // (her friend has it up in the air — features/roadster: nobody steps out from there; down first)
    if (!quiet) { const r0 = ctx.party && ctx.party.remoteCar(uid); if (r0 && r0.shown && !r0.foot && r0.v.root.position.y > 0.8) { H.toast("Not from up HERE.", "", { key: "owUp" }); return false; } }
    RIDE.uid = null;
    E.setRide(null);
    H.prompt("");
    const car = ctx.car, rc = ctx.party && ctx.party.remoteCar(uid), p = ctx.party && ctx.party.peer(uid);
    hideCar(false);
    // (tests: which way everything faced as she was let out — car, the driver's car as drawn, the camera from the car)
    { const c = ctx.camera && ctx.camera.position, d = a => (a == null ? "-" : Math.round(a * 57.3)); rlog("stop", `car ${d(car.h)} driver ${rc ? d(rc.h) + (rc.shown ? "" : " hidden") : "-"} cam ${c ? d(Math.atan2(car.pos.x - c.x, car.pos.z - c.z)) : "-"} state ${p ? p.m : "-"} pc ${p && p.x && Array.isArray(p.x.pc) ? d(p.x.pc[2] / 1000) : "-"}`); }
    // the driver parked + walked off (or went inside): out at the kerb by their parked car, on her feet
    const pc = p && p.x && Array.isArray(p.x.pc) ? p.x.pc : null;
    let slow = rc && rc.shown && !rc.foot && Math.abs(rc.speed) < 4;
    if (ctx.TEST && opts.moving != null && rc && rc.shown && !rc.foot) slow = !opts.moving;    // (tests: a crawling page's party-time speeds are tiny)
    if ((pc && (!rc || !rc.shown || rc.foot)) || slow) {
        const x = pc && !slow ? pc[0] / 10 : rc.x, z = pc && !slow ? pc[1] / 10 : rc.z, h = pc && !slow ? pc[2] / 1000 : rc.h;
        const Q = ownCarAt(x, z, h), d = doorOf(kind, seat), v = { x, z, h };
        car.place(Q.x, Q.z, Q.h);
        const n = ctx.world.road.nearest(car.pos.x, car.pos.z, car.s, {});
        car.s = n.s; car.d = n.d;
        car.vx = car.vz = 0; car.vF = 0;
        car.syncObject();
        outCam();
        if (ctx.party) ctx.party.respawned();
        if (ctx.foot && ctx.foot.start && ctx.state === "playing") { try { ctx.foot.start("parked", { line: quiet ? "" : `Thanks for the lift, ${E.nameOf(uid)}! 👋`,
            // (out of HER door of the car she sat in, onto her own spot beside it; the other side when a wall or the traffic is there)
            outOf: { v, side: d.side, code: d.code, seat: [d.x, d.y, d.z], obj: slow && rc.v ? (kind ? rc.v.ride : rc.v.model) : null, to: [byDoor(kind, seat, x, z, h), byDoor(kind, seat, x, z, h, 1.15, -0.4, -d.side)] } }); } catch (e) { console.error("[ride] out", e); } }
        if (!quiet) { tone(784, 0.1, "triangle", 0.14, 523); rumble(0.2, 0.3, 120); }
        emit("openworld:hopout", { uid, how: "foot" });
        return true;
    }
    if (rc && rc.shown) {
        // out on the passenger side, rolling at the car's speed
        // (beside where her seat is drawn — the driver's car + the glide offset her seat still carries after a gap / a
        //  town line — not beside the driver's newest position: that was up to ~16 m from where the camera was, one-frame
        //  jump on hopping out moving — qafriends; sweep-health2)
        const rx = -Math.cos(rc.h), rz = Math.sin(rc.h);
        const bx = rc.x + (RIDE.ox || 0), bz = rc.z + (RIDE.oz || 0);
        // (several at once, the driver gone or in a game: one behind the other, in the road they have just come along)
        const b = seat > 1 ? 1.5 + 6.5 * (seat - 1) : 0, sx = seat > 1 ? 0 : 3.4;
        car.place(bx - rx * sx - Math.sin(rc.h) * b, bz - rz * sx - Math.cos(rc.h) * b, rc.h);
        RIDE.ox = RIDE.oz = 0;
        const n = ctx.world.road.nearest(car.pos.x, car.pos.z, car.s, {});
        car.s = n.s; car.d = n.d;
        car.vx = rc.vx; car.vz = rc.vz; car.vF = Math.max(0, rc.speed);
    } else if (seat > 1) {
        const b = 6.5 * (seat - 1), vx = car.vx, vz = car.vz, vF = car.vF; car.place(car.pos.x - Math.sin(car.h) * b, car.pos.z - Math.cos(car.h) * b, car.h);
        const n = ctx.world.road.nearest(car.pos.x, car.pos.z, car.s, {}); car.s = n.s; car.d = n.d; car.vx = vx; car.vz = vz; car.vF = vF;
    }
    outCam();
    if (ctx.party) ctx.party.respawned();
    if (!quiet) { H.toast(`👋 Thanks for the lift, ${E.nameOf(uid)}!`, "pink"); tone(784, 0.1, "triangle", 0.14, 523); rumble(0.2, 0.3, 120); }
    emit("openworld:hopout", { uid, how: "car" });
    return true;
}

/** The driver crossed an ATTACHED town's line (it stands at its interchange, right here): she crosses with them at once,
 *  right where she sits — the same seamless line as driving it herself. (A warp after the 0.8 s wait below froze her car
 *  and then jumped it the ~12 m the driver had gone on — qafriends.) → true when she's on their side of the line now. */
function crossWith(p) {
    const T = ctx.town, z = E.zoneOfPeer(p), car = ctx.car;
    if (!T || !T.enter) return false;
    try {
        if (z && !T.active) {
            const b = (T.standing || []).find(x => x.town === z && x.ready && (!p.x || !p.x.ex || Math.abs(x.exitS - p.x.ex) < 1));
            if (!b) return false;
            T.enter({ town: z, exitS: b.exitS, at: { x: car.pos.x, z: car.pos.z, h: car.h }, speed: car.vF, quiet: true });
        } else if (!z && T.active && T.attached) {
            const hint = T.highwayS != null ? T.highwayS : car.s;     // (a town s is 500 km down the highway)
            T.leave("warp");                              // (nothing moves: the highway's road under her again)
            const n = ctx.world.highway.nearest(car.pos.x, car.pos.z, hint, {});
            car.s = n.s; car.d = n.d;
        } else return false;
    } catch (e) { console.warn("[openworld] ride: across the line", e); return false; }
    return E.zoneOfPeer(p) === E.zone();
}
/** The driver's car isn't drawn this frame (its track refilling — a town line, a respawn): her seat rolls on at its speed
 *  rather than standing still (a frozen picture, then a jump to where the driver got to — qafriends). */
/** Tests: what the ride did lately (frame, event, detail) — qafriends prints it when a jump shows up. */
export const RLOG = [];
function rlog(ev, x = "") { RLOG.push([ctx.frames, ev, x, Math.round(ctx.car.pos.x * 10) / 10, Math.round(ctx.car.pos.z * 10) / 10]); if (RLOG.length > 24) RLOG.shift(); }
function roll(dt) {
    const car = ctx.car, L = RIDE.last;
    // (from where she was last drawn — the car's own physics step may or may not have moved it this frame)
    // (at her own measured speed — the driver's reported velocity can read 0 on a frame)
    if (L) { car.pos.x = L.x + (RIDE.vx || 0) * dt; car.pos.z = L.z + (RIDE.vz || 0) * dt; car.h = L.h; }
    RIDE.last = { x: car.pos.x, z: car.pos.z, h: car.h };
    RIDE.gap = true;
    car.syncObject();
}
// the rider's car follows the driver's (after physics: hooks.update runs after the car step)
hook("update", (dt, P) => {
    if (!RIDE.uid) return;
    // (the driver's line blinks: the members' list drops her that instant and has her back half a second later. The passenger stays in her seat)
    RIDE.away = roam() && !E.members().includes(RIDE.uid) ? (RIDE.away || 0) + dt : 0;
    if (!roam() || RIDE.away > 4) { RIDE.away = 0; stopRide(true); return; }
    const car = ctx.car, rc = ctx.party.remoteCar(RIDE.uid), p = ctx.party.peer(RIDE.uid);
    RIDE.t += dt;
    if (ctx.law && ctx.law.hold) ctx.law.hold(1);        // (never her ticket / chase: she isn't driving)
    if ((P.interact || P.roll) && RIDE.t > 0.6) { stopRide(); return; }
    // the driver parked and walked off / went inside: she's let out at the kerb
    // (…once they've been seen AT the wheel: hop in the moment they drive off and the last word from them still says "on
    //  foot" — she was thrown out 0.6 s later, her friend gone; three seconds of it and they really are)
    const walks = !!(p && ((p.x && Array.isArray(p.x.f)) || p.m === 7));
    if (p && !walks) RIDE.sat = true;
    if (walks && RIDE.t > (RIDE.sat ? 0.6 : 3)) { stopRide(); return; }
    // two pressed in the same moment, before either had heard of the other: every screen gives the place to the same one of them (the earlier id), the other
    // moves to the next free one, or is let out where she is when there's none. Each in the other's car: there was no car at all — the earlier id rides.
    // And a driver who gets in with somebody else takes nobody along: her car is out of sight then
    const theirs = p && ctx.party.fresh(p, 2500) ? ridingWith(p) : null, place = walks ? RIDE.seat : seating(RIDE.uid).get(E.me());
    if (place && place !== RIDE.seat) { RIDE.seat = place; E.setRide(RIDE.uid, place); }
    if (!walks) RIDE.kind = kindOf(RIDE.uid);
    RIDE.clash = !place || (theirs && (theirs !== E.me() || RIDE.uid < E.me())) ? RIDE.clash + dt : 0;
    if (RIDE.clash > (!theirs && RIDE.seat > 1 ? 1.2 : 0.4)) {          // (from the back a little later: one word from the driver without her car's kind in it isn't a smaller car)
        const why = !theirs ? fullLine(RIDE.uid) : theirs === E.me() ? `🚗 ${E.nameOf(RIDE.uid)} hopped in with you first!` : `🚗 ${E.nameOf(RIDE.uid)} got in with ${E.nameOf(theirs)}`;
        stopRide(true);
        H.toast(why, "", { prio: 2 });
        return;
    }
    H.prompt(`${glyph("interact")} 🚪 Hop out`);
    hideCar(true);
    if (p && E.zoneOfPeer(p) !== E.zone()) {             // they took the exit: come along
        // (only beside the town's line. A driver who left it another way — she caught up with somebody, a game took her along — is far off, and the town took her
        //  passenger back in the next moment: out and in on every frame for good, alone in the seat. Then she is brought after her, below)
        const again = ctx.time - (RIDE.crossT != null ? RIDE.crossT : -9) < 2; if (!again && crossWith(p)) { RIDE.crossT = ctx.time; rlog("cross"); RIDE.lost = 0; roll(dt); return; }
        roll(dt);
        RIDE.lost += dt;
        // (the town on this screen is still building at its interchange: keep rolling with the driver a while longer — a
        //  warp is a visible jump; only a town that isn't there at all warps after 0.8 s)
        const z = E.zoneOfPeer(p), building = !!z && (ctx.town && ctx.town.standing || []).some(b => b.town === z && !b.ready);
        if (RIDE.lost > (building ? 3 : 0.8)) { rlog("warp", building ? "building" : ""); RIDE.lost = 0; E.warpToFriend(RIDE.uid, true); RIDE.last = null; RIDE.gap = false; RIDE.ox = RIDE.oz = 0; RIDE.rcPrev = null; }   // (a warp is a cut: no glide back)
        return;
    }
    if (!rc || !rc.shown) { roll(dt); return; }
    RIDE.lost = 0;
    // (back from a gap: her seat glides onto the driver's car — never snaps — like a friend's car does, party/remote.js)
    if (RIDE.gap) { RIDE.gap = false; RIDE.ox = car.pos.x - rc.x; RIDE.oz = car.pos.z - rc.z; rlog("back", Math.hypot(RIDE.ox, RIDE.oz).toFixed(1)); if (Math.hypot(RIDE.ox, RIDE.oz) > FAR) RIDE.ox = RIDE.oz = 0; RIDE.rcPrev = null; }
    // (the driver's car, as drawn here, can itself hop a few metres when her track changes frames — a town line: her seat
    //  takes the part of the hop the car couldn't have driven into the glide offset instead of jumping with it — qafriends)
    const RP = RIDE.rcPrev;
    if (RP) {
        const jx = rc.x - RP.x, jz = rc.z - RP.z, jl = Math.hypot(jx, jz), lim = Math.max(1.5, Math.abs(rc.speed || 0) * dt * 2 + 0.6);
        if (jl > lim && jl < FAR) { const k = (jl - lim) / jl; RIDE.ox -= jx * k; RIDE.oz -= jz * k; rlog("hop", jl.toFixed(1)); }
    }
    RIDE.rcPrev = { x: rc.x, z: rc.z };
    const om = Math.hypot(RIDE.ox, RIDE.oz);
    if (om > 0.01) { const cut = Math.min(om * (1 - Math.exp(-dt / 0.12)), Math.min(60, 8 + 2 * om) * dt), f = (om - cut) / om; RIDE.ox *= f; RIDE.oz *= f; } else RIDE.ox = RIDE.oz = 0;
    car.pos.set(rc.x + RIDE.ox, 0, rc.z + RIDE.oz); car.h = rc.h;
    const L = RIDE.last;
    if (L && dt > 0) { const k = 0.25, vx = (car.pos.x - L.x) / dt, vz = (car.pos.z - L.z) / dt; if (Math.hypot(vx, vz) < 60) { RIDE.vx = (RIDE.vx || 0) * (1 - k) + vx * k; RIDE.vz = (RIDE.vz || 0) * (1 - k) + vz * k; } }
    RIDE.last = { x: car.pos.x, z: car.pos.z, h: car.h };
    car.vx = rc.vx; car.vz = rc.vz; car.vF = rc.speed;
    const n = ctx.world.road.nearest(rc.x, rc.z, car.s, {});
    car.s = n.s; car.d = n.d;
    car.syncObject();
}, 25);
// 🛸 the driver's car can go up (features/roadster, a ramp): her lens goes along, half as high, so there's air under them to see
let up = 0;
hook("hud", dt => {
    const rc = RIDE.uid && ctx.party && ctx.state === "playing" ? ctx.party.remoteCar(RIDE.uid) : null, y = rc && rc.shown && !rc.foot ? rc.v.root.position.y : 0; if (!y && up < 0.01) { up = 0; return; }
    if (!ctx.paused) up += (y - up) * Math.min(1, dt * 8); ctx.camera.position.y += up * (ctx.cam && ctx.cam.mode === 2 ? 1 : 0.55);
}, -5);
// whatever put her on her feet elsewhere (a door, a scene): she isn't in that car any more
on("foot:start", () => { if (RIDE.uid) { RIDE.uid = null; E.setRide(null); hideCar(false); H.prompt(""); } });
hook("controls", ctl => { if (RIDE.uid) { ctl.throttle = 0; ctl.brake = 0; ctl.steer = 0; ctl.handbrake = false; } });

// ── the passengers: a Lulu each, in her own place, on every screen (aboard.js) ──
/** Per frame: who rides with whom (me included) → sit them in that car. */
export function tickSeats(dt) {
    const cars = new Map();                             // driver → Map rider → place
    if (roam()) for (const u of E.members()) {
        const d = u === E.me() ? RIDE.uid : ridingWith(peer(u));
        if (d && d !== u && !cars.has(d) && E.members().includes(d)) cars.set(d, seating(d));
    }
    drawAboard(dt, cars, E.me(), kindOf);
}
/** "Lulu's eyes" from the passenger seat she's in (core/camera.js): [height, forward, look, side]. */
export function seatEye() {
    if (!RIDE.uid) return null;
    const L = placesOf(RIDE.kind), a = L.at[RIDE.seat] || L.at[1] || L.at[0];
    const back = L.at[0][1] - a[1] > 0.5;          // (from the back she leans over a little: between the front seats, not at a headrest)
    return L.own ? [1.62, -0.16, -0.05, a[0]] : [L.y + 1.2 * L.s + (back ? 0.08 : 0), a[1] + 0.16, -0.05, a[0] * (back ? 0.4 : 1)];
}
/** Hide a friend's own car while they ride with someone (show filter). */
export const ridingWith = p => (p && p.x && typeof p.x.rd === "string" && p.x.rd) || null;      // (an older page sends her decorations under this key: a list)

// she rides: the driver's speed past a trap is not her ticket
on("speedTrap", info => { if (RIDE.uid && info) { info.handled = true; info.ticketed = false; } });
