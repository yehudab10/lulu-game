// features/careers/fronts.js — a role's own SHOPFRONT (the family's herring shop, the guru's seminar room): careers TAKES
// one FOR LEASE front in a town (ctx.storefronts.claim; kept + signed as the town builds through storefronts'
// addClaimSign — the first FOR LEASE front on the town's list in build order, so it is the same door every visit and for
// every friend, and its sign band carries the role's own name) and its door opens on storefronts' one-joke shop room
// DRESSED as the role's place (storefronts' `dress`: the sign, the person behind the counter, her one thing).
// claimFront(spec) → F { claimed, front: { x, z }, inside, claim(), enter(f) }; the role row's `home.at` / `home.when` are
// set from it (the clock-out spot, "she's in THIS dressing of the shared room").
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { dress, ROOM_ID } from "../storefronts/room.js";
import { addClaimSign } from "../storefronts/assign.js";
import * as kit from "../shops/kit.js";

/** spec: { id, town, list?, label, row, on(), role?, style? } */
export function claimFront(spec) {
    const F = { town: null, claimed: null, front: null, inside: false, visits: 0 };
    const TAG = "careers:" + spec.id;
    // (its OWN sign on the front: storefronts asks as the town builds — the first FOR LEASE front of the town, on the role's
    //  street list, in build order, that no other role took — so the sign band says the role's name, not the realtor's,
    //  and the front is kept for TAG. Built while the role was off → the old way below: a leasable front, claimed live.)
    addClaimSign((f, memo) => {
        if (f.town !== spec.town || (spec.list && f.list !== spec.list) || !spec.on() || !spec.row || !spec.row.sign) return null;
        const took = memo.careers || (memo.careers = new Set());
        if (took.has(TAG)) return null;
        took.add(TAG);
        return { tag: TAG, lines: spec.row.sign, style: spec.style };
    });
    function enter(f) {
        const reg = ctx.interiors && ctx.interiors[ROOM_ID];
        if (!reg || !f || !f.door || kit.shutSay("careers")) return false;       // (Shabbos / Yom Tov: nobody is at work)
        dress(spec.id, spec.row);
        const dr = f.door, n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {});
        const ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
        F.inside = true; F.visits++;
        emit("stat", { id: "footInteriors", n: 1 });
        const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); };
        return reg.enter({ exit, door: ROOM_ID, from: "foot" });
    }
    function claim() {
        const SF = ctx.storefronts, T = ctx.town, id = T && T.active ? T.id : null;
        if (F.claimed && (!spec.on() || F.town !== id)) { try { SF && SF.release && SF.release(F.claimed); } catch (e) { /* */ } F.claimed = null; F.front = null; }
        F.town = id;
        if (id !== spec.town || !spec.on() || !SF || !SF.claim || !SF.leasable || F.claimed) return;
        const kept = SF.reservedFor ? SF.reservedFor(TAG) : [];
        const list = SF.leasable().slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
        const f = kept[0] || (spec.list && list.find(x => x.list === spec.list)) || list[0];
        if (!f) return;
        SF.claim(f.id, { get label() { return kit.open("careers") ? spec.label : `${spec.label} — ${kit.closedLine("careers")}`; }, walkIn: { id: ROOM_ID }, enter: () => enter(SF.fronts().find(x => x.id === f.id) || f) });
        F.claimed = f.id; F.front = { x: f.x, z: f.z };
    }
    on("town:enter", () => setTimeout(claim, 0));
    on("town:built", () => setTimeout(claim, 0));
    on("town:leave", () => setTimeout(claim, 0));
    on("boot", () => setTimeout(claim, 0));
    // (the town's fronts may be refreshed after the events above: once a second, in the right town, until it's claimed)
    let tick = 0;
    hook("hud", dt => { if ((tick += dt) < 1) return; tick = 0; if (!F.claimed && spec.on() && ctx.town && ctx.town.active && ctx.town.id === spec.town) claim(); else if (F.claimed && !spec.on()) claim(); });
    on("interior:leave", () => { F.inside = false; });
    on("interior:enter", e => { if (e && e.id !== ROOM_ID) F.inside = false; });
    if (spec.role) {
        spec.role.home.at = () => (F.front ? { x: F.front.x, z: F.front.z } : null);
        spec.role.home.when = () => F.inside;
    }
    F.claim = claim; F.enter = enter;
    return F;
}
export { ROOM_ID };
