// features/together — 🚗 IN THE SAME CAR: on foot by a friend's car (stopped or crawling; her own or one she borrowed), anywhere around it is a ✋
// spot — "🚗 RIDE WITH Dina" (ci/friendsfix) — never their driver's seat (that's theirs: no carjacking a friend). One hop (foot's
// hop-in beat, no cut) through the door of the best free place — beside the driver, else the nearest back door — and she's riding with them
// (openworld/ride.js: the seat, the camera, everyone sees her in it).
// Her own car comes along on every ride — hop out and it's right there (parked on the shoulder if the car was slow, or
// she's back in it alongside if it was moving), so it's never lost. How many fit: openworld/seats.js; a full car says so.
// Friends only (party members in Free Roam); strangers' ghosts are never a car you can get into.
import { ctx, on } from "../../core/ctx.js";
import { specOfModel } from "../../traffic.js";
import { roam, friends } from "./where.js";

const S = { near: null };
const CRAWL = 3;           // m/s: a car slower than this can be hopped into
const REACH = 3.4;         // m from the car's middle — along a bus: from the nearest bit of it

/** The door of place i of a friend's car as this screen draws it (world). */
function doorPoint(uid, rc, i) {
    const d = ctx.openworld.seatDoor(uid, i || 1), lx = d.side * (d.w + 0.5), c = Math.cos(rc.h), n = Math.sin(rc.h);
    return { x: rc.x + lx * c + d.z * n, z: rc.z - lx * n + d.z * c };
}
const FULL = ["Next time — SHOTGUN! 🙋‍♀️", "It's full. We'd need a shoehorn.", "Every seat's taken. I'll take the scenic route."];
const spot = {
    r: REACH, short: "RIDE",       // (ci/friendsfix: reach the car from anywhere around it, not one door)
    pos() {
        S.near = null;
        if (!roam() || !ctx.foot || !ctx.foot.active || !ctx.foot.pos || ctx.state !== "footRun" || !ctx.openworld || !ctx.openworld.seats) return null;
        const g = ctx.openworld.game;
        if (g && g.ph === "go" && (g.ps || []).includes(ctx.party.uid)) return null;          // (mid-game: no rides)
        const f = ctx.foot.pos;
        let best = null, bd = REACH;
        for (const uid of friends()) {
            const rc = ctx.party.remoteCar(uid), p = ctx.party.peer(uid);
            if (!rc || !rc.shown || rc.foot || !p || (p.x && typeof p.x.rd === "string") || Math.abs(rc.speed) > CRAWL || Math.abs(rc.x - f.x) + Math.abs(rc.z - f.z) > 14) continue;
            const kind = ctx.openworld.driveKind(uid), sp = kind ? specOfModel(kind) : null, reach = Math.max(0, ((sp && sp.len) || 4.4) / 2 - 2.2);
            const fx = Math.sin(rc.h), fz = Math.cos(rc.h), a = Math.max(-reach, Math.min(reach, (f.x - rc.x) * fx + (f.z - rc.z) * fz)), x = rc.x + fx * a, z = rc.z + fz * a, dist = Math.hypot(x - f.x, z - f.z);
            if (dist < bd) { bd = dist; best = { uid, rc, x, z, kind }; }
        }
        if (best && best.kind && ctx.carDoors) ctx.carDoors.warm(best.kind);          // (its doors, by the time she presses)
        S.near = best;
        return best ? { x: best.x, z: best.z } : null;
    },
    label() {
        const n = S.near;
        if (!n) return null;
        const Q = ctx.openworld.seats(n.uid), name = u => ctx.party.displayName(u);
        return Q.free.length ? `🚗 RIDE WITH ${name(n.uid)}` : Q.n === 1 && Q.riders.length ? `💺 SEAT'S TAKEN (${name(Q.riders[0])})` : Q.n ? `💺 NO ROOM WITH ${name(n.uid)}` : `💺 ONE SEAT, AND IT'S ${name(n.uid)}'S`;
    },
    act() {
        const n = S.near;
        if (!n) return;
        const { uid, rc } = n, place = ctx.openworld.seatFor(uid, ctx.foot.pos);
        if (!place) { if (ctx.foot.bubble && ctx.foot.obj) ctx.foot.bubble(ctx.foot.obj, FULL[ctx.openworld.seats(uid).n > 1 ? 1 + Math.floor(Math.random() * 2) : 0], 1.8); return; }
        const p = ctx.party.peer(uid), v = p && p.x && Array.isArray(p.x.v) ? p.x.v : null, borrowed = !!(n.kind && rc.v && rc.v.ride);
        ctx.foot.hopInto({ own: true, x: rc.x, z: rc.z, h: rc.h, seat: Object.assign(ctx.openworld.seatDoor(uid, place), { kind: borrowed ? n.kind : null, paint: v && typeof v[1] === "string" ? v[1].slice(0, 9) : null }) }, {
            door: rc.v && (borrowed ? rc.v.ride : rc.v.model) || null,       // (ci/cardoors: her friend's door opens for her, then shuts)
            after() {
                const why = ctx.openworld.ride(uid, place);
                if (!why) return;
                // (it didn't take — they drove off / a game started): her own car pulls up beside theirs instead
                const c = ctx.car, h = c.h;
                c.place(c.pos.x - Math.cos(h) * 3.4, c.pos.z + Math.sin(h) * 3.4, h);
                c.vx = c.vz = 0; c.vF = 0; c.syncObject();
            },
        });
    },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
export const hopDebug = () => { if (!S.near) return null; const { uid, rc } = S.near; return { uid, ...doorPoint(uid, rc, ctx.openworld.seatFor(uid, ctx.foot.pos)) }; };
