// features/openworld — 🚗 RIDE ALONG: hop into a friend's passenger seat (a 🎉 Free Roam).
// The rider's own car vanishes and her camera rides the friend's car as THIS screen
// draws it (the party's interpolated remote car); she publishes `d.x.rd = <driver uid>`,
// so every screen hides her car and sits a Lulu in the driver's passenger seat instead
// (the driver's own car too). Cross a zone (the driver takes the exit) and she warps along.
// ✕ / E (or the 👯 app) hops out: slow → on her feet at the passenger door (her own car parked right there —
// it comes along on every ride, so it's never lost); moving → into her own car alongside, rolling at its speed.
// On foot a friend's passenger door is a ✋ HOP IN spot (features/together/car.js). One passenger a car: first come,
// first served. Fair by design: the driver can't keep her in (✋ always works, and a driver who parks and walks off
// lets her out); she can't steer, brake or honk for them (her honk = a wave); she's never ticketed or chased for the
// driver's driving (law holds while she rides). Strangers never: only party members (Free Roam, not mid-game).
import { ctx, hook, emit, on } from "../../core/ctx.js";
import { models, findNodes } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import { tone } from "../parking/sfx.js";
import { shared } from "../../core/save.js";
import { personKey } from "../party/remote.js";

/** Farther than this is another place (a warp): a cut. Nearer, the picture glides. (It was 40 m: a driver who stopped dead while her screen heard
 *  nothing for two seconds was 45 – 60 m behind her by then, and she was snapped back in one frame — qafriends 3b.) */
const FAR = 90;
export const RIDE = { uid: null, t: 0, seats: new Map(), lost: 0, hidden: null, gap: false, ox: 0, oz: 0 };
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

/** Who sits in driver uid's passenger seat right now (a rider's uid, me included) — or null. */
export function seatOf(uid) {
    if (RIDE.uid === uid) return E.me();
    for (const u of E.members()) { if (u === E.me()) continue; const p = ctx.party.peer(u); if (p && p.x && p.x.rd === uid && ctx.party.fresh(p, 6000)) return u; }
    return null;
}
/** Somebody else who wants the seat I'm in: another passenger of the same driver, or the driver herself, a passenger of mine. → uid | null */
function rivalFor(driver) {
    let r = null;
    for (const u of E.members()) {
        if (u === E.me()) continue;
        const p = ctx.party.peer(u), rd = ridingWith(p);
        if (rd && (rd === driver || (u === driver && rd === E.me())) && ctx.party.fresh(p, 2500) && (!r || u < r)) r = u;
    }
    return r;
}
export function startRide(uid) {
    if (!roam() || RIDE.uid || !uid || uid === E.me()) return "Can't hop in right now";
    const taken = seatOf(uid);
    if (taken && taken !== E.me()) return `💺 Seat's taken — ${E.nameOf(taken)} called shotgun`;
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
    RIDE.uid = uid; RIDE.t = 0; RIDE.sat = false; RIDE.lost = 0; RIDE.clash = 0; RIDE.gap = false; RIDE.ox = RIDE.oz = 0; RIDE.last = null; RIDE.vx = RIDE.vz = 0; RIDE.rcPrev = null;
    E.setRide(uid);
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
let seenV = null;
/** Where she is this frame: the car she's in, her feet. */
function seenAt() {
    const F = ctx.foot && ctx.foot.active && ctx.foot.pos, p = F || ctx.car.pos;
    seenV = seenV || ctx.camera.position.clone();
    return seenV.set(p.x, 1.2, p.z);
}
export function stopRide(quiet = false, opts = {}) {
    const uid = RIDE.uid;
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
        const rx = -Math.cos(h), rz = Math.sin(h);
        car.place(x - rx * 3.4, z - rz * 3.4, h);
        const n = ctx.world.road.nearest(car.pos.x, car.pos.z, car.s, {});
        car.s = n.s; car.d = n.d;
        car.vx = car.vz = 0; car.vF = 0;
        car.syncObject();
        outCam();
        if (ctx.party) ctx.party.respawned();
        if (ctx.foot && ctx.foot.start && ctx.state === "playing") { try { ctx.foot.start("parked", { line: quiet ? "" : `Thanks for the lift, ${E.nameOf(uid)}! 👋` }); } catch (e) { console.error("[ride] out", e); } }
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
        car.place(bx - rx * 3.4, bz - rz * 3.4, rc.h);
        RIDE.ox = RIDE.oz = 0;
        const n = ctx.world.road.nearest(car.pos.x, car.pos.z, car.s, {});
        car.s = n.s; car.d = n.d;
        car.vx = rc.vx; car.vz = rc.vz; car.vF = Math.max(0, rc.speed);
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
    // two pressed in the same moment, before either had heard of the other: one seat, two passengers in each other; or each in the other's
    // car, and then there was no car at all. Every screen gives it to the same one of them (the earlier id), the other is let out where she is
    const rival = rivalFor(RIDE.uid);
    RIDE.clash = rival && rival < E.me() ? RIDE.clash + dt : 0;
    if (RIDE.clash > 0.4) {
        const mutual = rival === RIDE.uid, nm = E.nameOf(rival);
        stopRide(true);
        H.toast(mutual ? `🚗 ${nm} hopped in with you first!` : `💺 Seat's taken — ${nm} called shotgun`, "", { prio: 2 });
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

// ── the passenger: a Lulu in the driver's passenger seat, on every screen ──
function seatFor(riderUid) {
    let s = RIDE.seats.get(riderUid);
    if (!models.luluPerson) return s || null;
    // (her outfit, hair colour and hairdo: mine when I'm the rider, a friend's from her party record — features/clothes. Whatever she looks like
    //  NOW: it was the look of her first ride, and always the brown hair)
    const me = ctx.party && riderUid === ctx.party.uid, q = !me && ctx.party && ctx.party.peer ? ctx.party.peer(riderUid) : null, sh = me ? shared.get() : null;
    const hc = me ? sh.luluHair : q && q.hc, key = personKey(me ? sh.luluHairStyle : q && q.hs), look = `${key}|${hc || ""}|${me ? (ctx.clothes ? ctx.clothes.encode(ctx.clothes.current()) : "") : (q && q.x && q.x.ot) || ""}`;
    if (s && (s.look === look || (q && !q.x))) return s;
    if (s) s.person.obj.removeFromParent();
    const person = spawnPerson(key, { colors: hc ? { Hair: hc } : null, outfit: me ? undefined : (ctx.clothes && q ? ctx.clothes.outfitOf(q) : false) });
    person.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
    person.obj.scale.setScalar(0.86);
    s = { person, host: null, look };
    RIDE.seats.set(riderUid, s);
    return s;
}
function anchorOf(root) { return findNodes(root, "Anchor_passenger")[0] || null; }
/** Per frame: who rides with whom (me included) → sit them in that car. */
export function tickSeats(dt) {
    const want = new Map();                             // rider → driver
    if (roam()) {
        for (const u of E.members()) {
            if (u === E.me()) { if (RIDE.uid) want.set(u, RIDE.uid); continue; }
            const p = ctx.party.peer(u), rd = ridingWith(p);
            if (rd && E.members().includes(rd)) want.set(u, rd);
        }
    }
    for (const [rider, s] of RIDE.seats) if (!want.has(rider)) { s.person.obj.removeFromParent(); s.host = null; }
    for (const [rider, driver] of want) {
        let anchor = null;
        if (driver === E.me()) anchor = ctx.car.anchors && ctx.car.anchors.passenger;
        else {
            const rc = ctx.party.remoteCar(driver);
            if (rc && rc.shown) { if (rc.owAnchorFor !== rc.v.model) { rc.owAnchor = anchorOf(rc.v.model); rc.owAnchorFor = rc.v.model; } anchor = rc.owAnchor; }
        }
        const s = anchor && seatFor(rider);
        if (!s) continue;
        if (s.host !== anchor) { anchor.add(s.person.obj); s.person.obj.position.set(0, -0.33, 0.02); s.person.obj.rotation.set(0, 0, 0); s.host = anchor; }
        const rp = rider === E.me() ? null : ctx.party.peer(rider);
        const em = rider === E.me() ? !!(ctx.emotes && ctx.emotes.active) : !!(rp && rp.x && Array.isArray(rp.x.e));
        s.person.update(dt, { sit: true, wave: !!(rp && (rp.f & 4)) || (rider === E.me() && input.honkHeld) || em });
    }
}
/** Hide a friend's own car while they ride with someone (show filter). */
export const ridingWith = p => (p && p.x && typeof p.x.rd === "string" && p.x.rd) || null;      // (an older page sends her decorations under this key: a list)

// she rides: the driver's speed past a trap is not her ticket
on("speedTrap", info => { if (RIDE.uid && info) { info.handled = true; info.ticketed = false; } });
