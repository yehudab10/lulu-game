// features/earn/deliveries.js — 📦 DELIVERIES (ci/earn stage 3). At a rest area's 📦 Feldman's depot (features/
// playershops/depot.js asks here first), anyone can take a box to a shop in the next town up the road: one chip (the
// exit → in town, the shop's door + how far) and a beacon over the door in town. On foot or in the car, reaching the
// door pays DELIVERY.pay by how quickly. DELIVERY.perDay a real day. A run ending / a chase doesn't lose it; a new day does.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { DELIVERY } from "./data.js";
import { E, dayLedger, live, inTown, townId, onFoot, herPos, payBy, dist, chip, dayKey, payJob, thin } from "./common.js";

const TOWN_NAME = { midwood: "Midwood", lakewood: "Lakewood" };
const DV = { c: { el: null, text: "" } };
const L = () => dayLedger("dv");
/** Full-pay deliveries left today (past them Feldman still has boxes — the small ones, for less: ci/limits). */
export const left = () => Math.max(0, DELIVERY.perDay - L().n);
/** The town whose exit comes next up the road (the one she'd reach first). */
function nextTown() {
    if (!ctx.town || !ctx.town.exitOf) return "midwood";
    const s = ctx.car ? ctx.car.s : 0;
    const c = Object.keys(TOWN_NAME).map(id => ({ id, s: ctx.town.exitOf(id) })).filter(x => x.s != null).sort((a, b) => (a.s - s) - (b.s - s));
    return c.length ? c[0].id : "midwood";
}
/** Take a delivery (Mr. Feldman's ✋). → the town name, or null. */
export function take() {
    if (!live() || cur()) return null;
    const town = inTown() ? townId() : nextTown();
    E.dv = Object.assign(L(), { job: { town, shop: null, t: 0, day: dayKey() } });
    saveSoon();
    emit("earn:job", { kind: "delivery", phase: "start", town });
    return TOWN_NAME[town] || town;
}
const cur = () => { const j = E.dv && E.dv.job; return j && j.day === dayKey() ? j : null; };
/** The shop it's for, once she's in its town: an open storefront (stable for the job). */
function shopFor(j) {
    if (!inTown() || townId() !== j.town || !ctx.storefronts || !ctx.storefronts.fronts) return null;
    const fr = ctx.storefronts.fronts().filter(f => f.door && f.st && ctx.storefronts.stateOf(f) === "open");
    if (!fr.length) return null;
    let f = j.shop && fr.find(x => x.id === j.shop);
    if (!f) { f = fr[Math.floor(Math.random() * fr.length)]; j.shop = f.id; j.name = f.name; saveSoon(); }
    return f;
}
function finish(j) {
    const led = L(), m = thin(led.n, DELIVERY.perDay);
    const pay = Math.round(payBy(DELIVERY.pay, j.t, DELIVERY.quick, DELIVERY.slow) * m);
    led.n++; led.coins += pay; led.job = null;
    saveSoon();
    hideBeacon("earn:dv");
    const extra = payJob(pay, "earn:delivery");
    emit("stat", { id: "earnDeliveries", n: 1 });
    emit("earn:job", { kind: "delivery", phase: "done", pay });
    H.toast(`📦 Delivered to ${j.name || "the shop"} +${pay} ${extra} ${m < 1 ? " · one of Feldman's small boxes" : ""} 💰`, "gold", { key: "earn:dv", prio: 3 });
}
hook("hud", dt => {
    const j = live() ? cur() : null;
    if (!j) { chip(DV.c, "delivery", "📦", null); hideBeacon("earn:dv"); if (E.dv && E.dv.job && E.dv.job.day !== dayKey()) { E.dv.job = null; saveSoon(); } return; }
    const def = ctx.states[ctx.state];
    if (def && def.hud && !ctx.dialogOpen) j.t += dt;
    const nm = TOWN_NAME[j.town] || j.town;
    if (!inTown() || townId() !== j.town) {
        hideBeacon("earn:dv");
        const es = ctx.town && ctx.town.exitOf ? ctx.town.exitOf(j.town) : null;
        const far = !inTown() && es != null && ctx.car ? es - ctx.car.s : null;
        chip(DV.c, "delivery", "📦", `📦 Delivery to ${nm}<small>${inTown() ? "back to the highway" : `the ${nm} exit${far != null ? " · " + dist(Math.abs(far)) : ""}`}</small>`);
        return;
    }
    const f = shopFor(j), p = herPos();
    if (!f || !p) { chip(DV.c, "delivery", "📦", `📦 Delivery in ${nm}<small>finding the shop…</small>`); return; }
    const d = Math.hypot(f.door.x - p.x, f.door.z - p.z);
    beacon("earn:dv", f.door.x, f.door.z, "#8D6E63", 1.2, 16);
    chip(DV.c, "delivery", "📦", `📦 Delivery: ${f.name}<small>${dist(d)}</small>`);
    if (d < (onFoot() ? DELIVERY.reach : DELIVERY.carReach)) finish(j);
});

ctx.earnDeliveries = { take, left, get cur() { const j = cur(); return j ? Object.assign({}, j) : null; }, debug: { DV, L, shopFor, finish } };
