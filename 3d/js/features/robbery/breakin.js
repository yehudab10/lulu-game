// features/robbery/breakin.js — 🌙 AFTER HOURS: what she takes inside a dark shop (L2). ci/freedom built the way in — the
// back door, the alarm, the cop on the step, BURGLARY (storefronts/backdoor.js › ctx.storefronts.breakIn); this file is
// the take. The shop's counter gets the register (till.js › buildRegister) and ONE ✋ "🧾 The drawer", which ASKS:
//   🤫 work the drawer open quietly   what the owner left tonight (the float + the late sales); a small chance it trips
//                                     the alarm anyway
//   🔨 force the cash box (loud)      the drawer + the box under the counter — and the alarm, always
// Once a shop a day (he banked the rest). Nobody is in a closed shop — the no-child rule is checked anyway.
import { ctx, on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { BREAKIN, SWITCH, LINES, CASE, HANDS } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, pick, fill, townId, record, status, log } from "./index.js";
import { buildRegister, kidsHere } from "./till.js";
import { dark } from "./tillplay.js";

// (storefronts/room.js: the counter spans x −1.15…1.15, its top at 1.05, z 1.1…1.7 — the owner's side is +z, the door −z)
const AT = { x: -0.45, y: 1.05, z: 1.4, ry: Math.PI, hx: 0.2, hz: 0.62 };
const keyOf = id => `store:${id}@${townId() || "town"}`;
const on_ = () => live() && SWITCH.breakin !== false;

on("boot", () => {
    const B = ctx.storefronts && ctx.storefronts.breakIn;
    if (!B || !B.onEnter) return;
    B.onEnter((rt, info) => { try { dress(rt, info || {}); } catch (e) { console.error("[robbery] breakin", e); } });
});

function dress(rt, info) {
    if (!on_() || rt.data.robTill) return;
    const id = info.id || "shop";
    rt.data.robTill = Object.assign(buildRegister(rt, AT), { place: "store", store: id, since: ctx.time || 0 });
    rt.hot({ id: "robDrawer", x: AT.hx, z: AT.hz, r: 0.75,
        label: () => (on_() ? BREAKIN.btn : null),
        enabled: () => on_() && !RB.job,
        action: () => { drawerMenu(rt, id).catch(e => console.error("[robbery] drawer", e)); } });
    log("breakinRoom", { id });
}

/** The ✋ at the dark counter. → "quiet" | "force" | "empty" | "kid" | "" */
export async function drawerMenu(rt, id, force = null) {
    const i = force != null ? force : await rt.choose("🧾 The drawer", "", BREAKIN.opts, {});
    if (rt.disposed || i < 0 || i === 2) return "";
    if (kidsHere(rt)) { rt.bubble(pick(LINES.notKid), rt.lulu.obj, 2.6); return "kid"; }
    const key = keyOf(id), today = R.dayKey(), T = rt.data.robTill;
    RB.job = { place: key, way: "breakin", t: Date.now() }; rt.onGone(() => { RB.job = null; });
    try {
        const loud = i === 1, looked = RB.force.watched != null ? RB.force.watched : !!T && (ctx.time || 0) - (T.since || 0) >= CASE.tail * 2;      // (she stood in the dark and listened first)
        rt.bubble(pick(loud ? BREAKIN.forceHer : BREAKIN.quietHer), rt.lulu.obj, 2);
        const done = S.robbed[key] && S.robbed[key].day === today;
        if (done) { if (rt.lulu.act) rt.lulu.act("reach"); await rt.wait(1); if (!rt.disposed) rt.bubble(pick(BREAKIN.empty), rt.lulu.obj, 2.6); return "empty"; }
        const d = R.drawerOf(`${id}@${townId()}`, today);
        const B = ctx.storefronts && ctx.storefronts.breakIn;
        // the quiet way may trip it anyway; the loud way always does
        const p = R.clamp(BREAKIN.quiet + BREAKIN.perStatus * status() - (looked ? CASE.off : 0), 0.05, 0.9);
        // (🫳 played, a few bills at a time: tillplay.js. She may stop with a part of it; the rest is banked by the morning)
        const G = await dark(rt, { T, at: AT, p, loud, trip: () => { if (B && B.alarm) B.alarm(loud ? "cashbox" : "drawer"); } });
        if (rt.disposed || !G.n) return "";
        S.robbed[key] = { at: Date.now(), day: today };
        const trip = G.trip, take = Math.round(d.drawer * Math.min(1, G.n / HANDS.n)) + (loud ? d.box : 0);
        const inside = B && B.inside ? B.inside() : null;
        log("breakinTake", { id, loud, trip, take, alarm: !!(inside && inside.alarm) });
        if (take <= 0) { await rt.wait(trip ? 1.6 : 0.1); if (!rt.disposed) rt.bubble(pick(BREAKIN.empty), rt.lulu.obj, 2.6); return "empty"; }
        const got = record({ place: key, way: "breakin", take, seen: false, alarm: !!(inside && inside.alarm), charge: BREAKIN.charge });
        await rt.wait(trip ? 1.2 : 0.1);
        if (rt.disposed) return loud ? "force" : "quiet";
        rt.bubble(fill(pick(BREAKIN.ok), { n: got }), rt.lulu.obj, 2.4);
        H.toast(`🔥 +${got} hot money`, "gold", { prio: 3, key: "robHot" });
        rt.burst({ x: rt.lulu.obj.position.x, y: 1.3, z: rt.lulu.obj.position.z }, ["#FF7043", "#FFD54F", "#FFAB91"], 10, 1.4, 0.05);
        return loud ? "force" : "quiet";
    } finally { RB.job = null; }
}

export const breakinDebug = { AT, keyOf, drawerMenu };
