// features/together — 🚗 RIDE WITH A FRIEND BY WALKING UP TO HER CAR (ci/friendsfix; the owner, 2026-11-29: "should be easier
// to join a friend's car by just tapping on it near it rather going through the phone"). Out in the everyone world, NOT in a
// group yet: on foot right beside a FRIEND's car (her car as drawn on this screen — parked, at a light, crawling ≤ CRAWL m/s)
// → ✋ "🚗 RIDE WITH <name>" (a tap on the car itself does the same) → the friends' one-tap join (her own "who can join me"
// decides: always = in at once · ask me = ONE quiet chip on her screen · nobody = a one-line no on mine), and the moment we're
// in her group she's in a free place of the car (openworld.ride: as many as it holds, exactly as in a group, since she is in it by then). Inside a group the passenger-door spot (car.js) does it.
// Strangers' cars: nothing new (today's behaviour). A friend's car is never one to borrow / hotwire — that's RIDE, always.
import { ctx, on } from "../../core/ctx.js";
import { fidByMp, byMp } from "../friends/bell.js";

const CRAWL = 3;        // m/s: a car slower than this can be hopped into (nobody is teleported into a car at speed)
const REACH = 3.4;      // m from the car's middle (anywhere around it, like her own car)
const S = { near: null, want: null, wantT: 0, last: new Map() };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Friends' cars drawn near her right now (not in a group): [{ id, fid, name, x, z, v }] */
function friendCars() {
    const M = ctx.mp, MP = M && M._debug;
    if (!MP || !M.connected || !MP.peers) return [];
    const out = [], t = performance.now();
    for (const k in MP.peers) {
        const p = MP.peers[k];
        if (!p || !p.onScreen || p.m === 1 || p.ws == null || p.in) continue;      // (drawn · a car, not on foot · not inside)
        const id = p.id || k, fid = fidByMp(id, p.sid);
        if (!fid) continue;
        const L = S.last.get(k);
        let v = 0;
        if (L && t > L.t) v = Math.hypot(p.ws - L.x, p.wd - L.z) / Math.max(0.05, (t - L.t) / 1000);
        if (!L || t - L.t > 300) S.last.set(k, { x: p.ws, z: p.wd, t });
        out.push({ id, fid, name: (byMp(id, p.sid) || p.name || "your friend").replace(/^👯\s*/, ""), x: p.ws, z: p.wd, v: L ? v : 0 });
    }
    return out;
}
const free = () => !(ctx.party && ctx.party.active) && ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.pos && ctx.foot.phase === "walk";

const spot = {
    r: REACH, short: "RIDE",
    pos() {
        S.near = null;
        if (!free() || S.want) return null;
        const f = ctx.foot.pos;
        let best = null, bd = REACH;
        for (const c of friendCars()) {
            if (c.v > CRAWL) continue;
            const d = Math.hypot(c.x - f.x, c.z - f.z);
            if (d < bd) { bd = d; best = c; }
        }
        S.near = best;
        return best ? { x: best.x, z: best.z } : null;
    },
    label() { return S.near ? `🚗 RIDE WITH ${S.near.name}` : null; },
    act() { if (S.near) ride(S.near); },
};

/** Ask to ride with friend car c: the one-tap join, then the passenger seat once we're in her group. */
async function ride(c) {
    if (S.want || !ctx.friends || !ctx.friends.joinFriend) return false;
    S.want = c.fid; S.wantT = performance.now();
    const say = line => { try { if (ctx.foot && ctx.foot.active && ctx.foot.bubble && ctx.foot.obj) ctx.foot.bubble(ctx.foot.obj, line, 2.4); } catch (e) { /* off foot */ } };
    say(`${c.name}! Wait up! 🙋‍♀️`);
    let msg = "";
    try { msg = await ctx.friends.joinFriend(c.fid); } catch (e) { msg = ""; }
    if (!/^🚀/.test(msg || "")) { S.want = null; if (msg) say(msg); return false; }
    // in her group: seat her (the join's own cut puts her by the friend first) — up to ~60 s for the group + her car to show
    // (25 s wasn't enough on a slow phone: she ended up in the group, standing next to the car)
    for (let i = 0; i < 300; i++) {
        await sleep(200);
        const P = ctx.party;
        if (!P || !P.active) continue;
        const uid = P.players.map(p => p.uid).find(u => { const q = P.peer(u); return q && q.x && q.x.fid === c.fid; });
        if (!uid || !ctx.openworld || !ctx.openworld.ride) continue;
        if (ctx.state !== "playing" && ctx.state !== "footRun") continue;
        const why = ctx.openworld.ride(uid);
        if (!why) { S.want = null; return true; }
        if (/taken|passenger|game/i.test(why)) { S.want = null; say(why); return false; }
    }
    S.want = null;
    return false;
}

/** A tap on a friend's car (multiplayer's tap handler asks first): beside it on foot → ride. → true = handled. */
export function tapCar(e) {
    if (!free() || S.want) return false;
    const cam = ctx.camera, cv = ctx.renderer && ctx.renderer.domElement;
    if (!cam || !cv || !e) return false;
    const R = cv.getBoundingClientRect(), f = ctx.foot.pos;
    for (const c of friendCars()) {
        if (c.v > CRAWL || Math.hypot(c.x - f.x, c.z - f.z) > REACH + 1.5) continue;
        const v = { x: c.x, y: 0.8, z: c.z };
        const p = new cam.position.constructor(v.x, v.y, v.z).project(cam);
        if (p.z > 1 || p.z < -1) continue;
        const sx = R.left + (p.x + 1) / 2 * R.width, sy = R.top + (1 - p.y) / 2 * R.height;
        if (Math.hypot(e.clientX - sx, e.clientY - sy) < Math.max(70, R.height * 0.12)) { ride(c); return true; }
    }
    return false;
}

on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
on("title", () => { S.want = null; S.near = null; });
export const rideDebug = { S, friendCars, ride: c => ride(c) };
