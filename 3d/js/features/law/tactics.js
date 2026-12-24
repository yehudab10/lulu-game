// features/law — what the cruisers do as a TEAM (cops.js drives each one; this is about where they stand and each other):
//
//   untangle()     two cruisers are two cars: they never drive through each other, or through a wreck. A slow touch shoves
//                  them apart; a fast one spins them both out (a cop pile-up: hers for the taking)
//   post(kind)     a K9 dog and a cop missile come from SOMEWHERE: a cruiser waiting on the shoulder up the road, lights on,
//                  that lets it go when she's close (they used to appear in the middle of an empty road). Once she's past, the
//                  waiting cruiser joins the chase if they're a car short, or stays behind.
import { ctx } from "../../core/ctx.js";
import { addScore } from "../../core/driving.js";
import * as UI from "./ui.js";
import { L, addUnit, toChase, travelDir, spawnK9, fireMissile, endChase } from "./cops.js";
import { rand, pick } from "./rules.js";
import { RADIO } from "./data.js";

/** ahead: where a waiting cruiser stands when it's sent (m up her road) · at: how close she is when it lets go · side: the
 *  shoulder (|d|) · near: a chasing cruiser already ahead of her within this does it instead · crash: m/s apart that spins both. */
export const TEAM = { ahead: [250, 280], at: { k9: 88, missile: 122 }, side: 7.9, near: { k9: [20, 140], missile: [20, 160] }, crash: 13 };
const RELEASE = { k9: spawn => spawnK9(spawn), missile: spawn => fireMissile(spawn) };

const chasing = () => L.units.filter(u => u.car && u.mode === "chase");
/** A cruiser that's already ahead of her, near enough to send it from. */
export function leadFor(kind) {
    const car = ctx.car, D = travelDir(), [a, b] = TEAM.near[kind];
    return L.units.find(u => u.car && !u.car.hit && u.mode === "chase" && (u.car.s - car.s) * D > a && (u.car.s - car.s) * D < b) || null;
}
/** Is she on the highway itself (its lanes or shoulders)? In a rest area's lot, on a ramp, at JFK "up her road" is a road she isn't on:
 *  a roadblock, a waiting cruiser, a dog, a missile or a spike strip there would stand on the highway, for nobody. (A town: its own rules.) */
export const onHighway = () => !(ctx.town && ctx.town.active) && !!ctx.car && Math.abs(ctx.car.d) < 10.5;
/** Send a dog / a missile: from the cruiser ahead of her, else from one waiting up the road. → the unit it comes from. */
export function send(kind) {
    if (!onHighway()) return null;
    const lead = leadFor(kind);
    if (lead) { RELEASE[kind](lead); return lead; }
    const waiting = L.units.find(u => u.post && !u.post.done && u.car);
    if (waiting) { if (!waiting.post.kinds.includes(kind)) waiting.post.kinds.push(kind); return waiting; }
    return post(kind);
}
/** A cruiser on her side's shoulder up the road, lights on, with a dog (or a launcher) waiting for her. */
export function post(kind) {
    const car = ctx.car, D = travelDir(), s = car.s + D * rand(TEAM.ahead[0], TEAM.ahead[1]);
    const u = addUnit(s, D * TEAM.side, D, 0, { mode: "park", k9: kind === "k9" });
    u.siren = true; u.post = { kinds: [kind], D, done: false };
    u.car.keep = true;
    if (u.rig) for (const q of [u.rig.sr, u.rig.sb]) q.scale.setScalar(5);       // (lights you see from far down the road)
    u.car.ai = (dt, c) => { c.speed = 0; };
    return u;
}
function updatePosts() {
    const car = ctx.car;
    for (const u of L.units.slice()) {
        const p = u.post;
        if (!p || !u.car) continue;
        const gap = (u.car.s - car.s) * p.D;
        const live = L.chase ? !L.chase.searching : !!L.fug;
        for (const k of p.kinds.slice()) if (gap < TEAM.at[k] && gap > 25) {
            p.kinds.splice(p.kinds.indexOf(k), 1);
            if (live && !u.car.hit) RELEASE[k](u);           // (they've lost her meanwhile: nothing to let go at)
        }
        if (gap < -4 && !p.done) {
            p.done = true;
            if (u.rig) for (const q of [u.rig.sr, u.rig.sb]) q.scale.setScalar(2.4);
            if (L.chase && !u.car.hit && chasing().length < L.chase.want) { u.post = null; u.car.ai = null; toChase(u, "rear2"); continue; }
        }
        // (called off, left behind, or she turned back: it's traffic's to clear away)
        if (!L.chase && !L.fug) u.siren = false;
        if (gap < -120 || gap > 420) u.car.keep = false;
    }
}

/**
 * She's tucked away and a searching cruiser comes by: it slows down, rolls past, stops just ahead of her, somebody has a look, and it drives on. Only from
 * further off than they could make her out (TUNE.hideClose), once each time she hides. → the speed it may do, or null.
 */
export function lookAround(u, c, dt, close) {
    const ch = L.chase;
    u.passing = false;
    if (!ch || !ch.searching || !ch.hiding) { u.lookT = 0; u.looked = false; return null; }
    if (u.lookT > 0) { u.lookT -= dt; if (u.lookT <= 0) u.looked = true; u.passing = true; return 0; }
    if (u.looked) return null;
    const p = ctx.car.pos, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), ahead = dx * Math.sin(c.h) + dz * Math.cos(c.h), side = Math.sqrt(Math.max(0, d * d - ahead * ahead));
    if (d > 60 || side < close + 2 || ahead < -24) return null;
    u.passing = true;          // (LOST 'EM waits for this one: cops.js)
    if (ahead > -9) return 11 + Math.max(0, ahead) * 0.4;          // (slower and slower… past her… and the brakes: where she can see him do it)
    if (c.speed > 3) return 0;
    u.lookT = 1.7;
    UI.bubble("look" + (u.id || (u.id = Math.random())), c.obj, pick(RADIO.look), { y: 2.3, sec: 1.8 });
    return 0;
}

/** Is one of them just coming by to have a look? */
export const comingBy = () => L.units.some(u => u.car && !u.car.hit && u.passing && u.mode === "chase");

/**
 * This pursuit ends HERE, or somebody else takes it over: a line on the map the local cops don't cross, another agency's case. They
 * lift off, lights out, and stay behind (no LOST 'EM, no score: she didn't shake them). "cop:chase" goes out with `result` as for
 * any other ending. say: one short line, said by the nearest of them. → what they had on her { reason, charges, heat, t, seen, last },
 * for whoever carries on; null when nobody was chasing. The warrants are the caller's business.
 */
export function handOver(result = "handedOver", { say = "", grace = 4 } = {}) {
    const ch = L.chase;
    if (!ch) return null;
    const p = ctx.car.pos, dist = u => Math.hypot(u.car.x - p.x, u.car.z - p.z);
    const near = chasing().filter(u => !u.car.hit).sort((a, b) => dist(a) - dist(b))[0];
    const file = { reason: ch.reason, charges: ch.charges.slice(), heat: ch.heat, t: ch.t, seen: !!ch.seen, last: ch.last ? { ...ch.last } : null };
    endChase(result);
    L.grace = Math.max(L.grace, grace);
    if (say && near) UI.bubble("line" + (near.id || (near.id = Math.random())), near.car.obj, say, { y: 2.3, sec: 2.6 });
    return file;
}

const HL = 2.2, HW = 0.92;      // half a cruiser
const ax = [0, 0, 0, 0, 0, 0, 0, 0];
/** How deep two cars are inside each other (m, ≤ 0 = clear) and the way out in `out` { x, z } (from a to b). */
export function overlap(a, b, out) {
    const dx = b.x - a.x, dz = b.z - a.z;
    if (dx * dx + dz * dz > 25) return -1;
    const as = Math.sin(a.h), ac = Math.cos(a.h), bs = Math.sin(b.h), bc = Math.cos(b.h);
    ax[0] = as; ax[1] = ac; ax[2] = ac; ax[3] = -as; ax[4] = bs; ax[5] = bc; ax[6] = bc; ax[7] = -bs;
    let best = 1e9;
    for (let i = 0; i < 8; i += 2) {
        const x = ax[i], z = ax[i + 1];
        const r = HL * (Math.abs(as * x + ac * z) + Math.abs(bs * x + bc * z)) + HW * (Math.abs(ac * x - as * z) + Math.abs(bc * x - bs * z));
        const p = dx * x + dz * z, d = r - Math.abs(p);
        if (d <= 0) return d;
        if (d < best) { best = d; const k = p < 0 ? -1 : 1; out.x = x * k; out.z = z * k; }
    }
    return best;
}
const _o = {};
const vel = c => (c.hit ? [c.vx, c.vz] : [Math.sin(c.h) * c.speed, Math.cos(c.h) * c.speed]);
function spin(c, vx, vz) { c.hit = true; c.hitT = 0; c.vx = vx; c.vz = vz; c.spinV = (Math.random() < 0.5 ? -1 : 1) * rand(2.5, 4); }
/** Somebody else's cars in the same chase (the Shomrim): fn() → traffic cars. Two of anybody's are two cars. */
export const ALONGSIDE = [];
const pack = [];
function untangle() {
    pack.length = 0;
    for (const u of L.units) if (u.car) pack.push(u);
    for (const fn of ALONGSIDE) { try { for (const c of fn() || []) if (c) pack.push({ car: c }); } catch (e) { console.error("[law] alongside", e); } }
    const U = pack;
    for (let i = 0; i < U.length; i++) {
        const a = U[i].car;
        if (!a) continue;
        for (let j = i + 1; j < U.length; j++) {
            const b = U[j].car;
            if (!b) continue;
            const deep = overlap(a, b, _o);
            if (deep <= 0) continue;
            const [avx, avz] = vel(a), [bvx, bvz] = vel(b), close = (avx - bvx) * _o.x + (avz - bvz) * _o.z;
            // (only a car that drives itself is moved: a parked one, or one on the road's own rails, stays)
            const am = a.free || a.hit, bm = b.free || b.hit, k = am && bm ? 0.5 : 1;
            if (am) { a.x -= _o.x * deep * k; a.z -= _o.z * deep * k; a.obj.position.x = a.x; a.obj.position.z = a.z; }
            if (bm) { b.x += _o.x * deep * k; b.z += _o.z * deep * k; b.obj.position.x = b.x; b.obj.position.z = b.z; }
            if (close < 1) continue;
            const crash = close > TEAM.crash && (!a.hit || !b.hit) && L.chase;
            if (crash) {
                const mx = (avx + bvx) / 2, mz = (avz + bvz) / 2;
                if (!a.hit) spin(a, mx * 0.6, mz * 0.6);
                if (!b.hit) spin(b, mx * 0.7, mz * 0.7);
                if (Math.hypot(a.x - ctx.car.pos.x, a.z - ctx.car.pos.z) < 120) { UI.say(pick(RADIO.pile), "gold"); addScore(200, "copPileup"); }
            } else {        // a bump: the one behind lifts off
                const back = a.speed > b.speed ? a : b, other = back === a ? b : a;
                if (!back.hit) back.speed = Math.max(0, Math.min(back.speed, (other.hit ? 0 : other.speed) + 0.5));
            }
        }
        // …and squeezing past somebody's car he scrapes along it, not through it (a real crash with traffic is cops.js's business)
        if (!a.free || a.hit) continue;
        for (const o of ctx.traffic.cars) {
            if (o.hit || o === a || Math.abs(o.x - a.x) > 5 || Math.abs(o.z - a.z) > 5 || pack.some(q => q.car === o)) continue;
            const deep = overlap(a, o, _o);
            if (deep <= 0) continue;
            const [avx, avz] = vel(a), [ovx, ovz] = vel(o);
            if ((avx - ovx) * _o.x + (avz - ovz) * _o.z > 5) continue;
            a.x -= _o.x * deep; a.z -= _o.z * deep; a.obj.position.x = a.x; a.obj.position.z = a.z;
        }
    }
}
export function update() { updatePosts(); untangle(); }
