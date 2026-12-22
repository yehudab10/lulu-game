// features/purpose/groceries.js — 🛒 GROCERIES FOR THE WEEK at Glatt Mahal (stage 1c): one ✋ beside the end-cap counter
// (goodfor's placeNear: free floor, clear of the room's own ✋), a little stack of bags on the floor there. Paid through
// garage/buy.js (Charm / the debit card / a credit card all work); a bag = GROCERIES.servings meals at HER stove. How many
// bags she takes home this visit: her hands (GROCERIES.hands) or the trunk of her own car parked near the door
// (kitchen.js › trunkOf). No home of her own → the line says so and nothing is sold. A coin sink: nothing is sold back.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { buyExtra } from "../garage/buy.js";
import { placeNear } from "../goodfor/index.js";
import { ENDCAP } from "../market/room.js";
import { GROCERIES, L } from "./data.js";
import { canCarry, addBag, meals } from "./kitchen.js";

const G_ = { visit: 0, car: null, log: [] };
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const ownsHome = () => { try { const hs = (ctx.realestate && ctx.realestate.owned && ctx.realestate.owned()) || []; return hs.some(h => !h.seized && !h.lost); } catch (e) { return false; } };
/** Her own car, parked within GROCERIES.near m of where she walked in (the car she drove here) → its skin key | null. */
function carNear() {
    const pc = ctx.foot && ctx.foot.parkedCar, p = ctx.foot && ctx.foot.pos;
    if (!pc || !p || !pc.drivable || (pc.key !== "lulu" && !/minivan/.test(pc.key || ""))) return null;     // (hers, or Ima's minivan)
    if (Math.hypot(pc.x - p.x, pc.z - p.z) > GROCERIES.near) return null;
    return pc.key === "lulu" ? (ctx.car && ctx.car.skinKey) || "pink" : "town_minivan";
}
/** On walking in (before the room is up): which visit this is + the car she came in. */
export function enterStore() { G_.visit++; G_.car = carNear(); }

/** Today's price (features/bigidea: a law about groceries, or a town where food got dear). */
const today = () => (ctx.bigidea && ctx.bigidea.till ? ctx.bigidea.till(GROCERIES.price, "food") : { n: GROCERIES.price, say: "" });
async function buy(rt) {
    const who = { emoji: "🛒", color: "#2E7D32" };
    if (!ownsHome()) return rt.say("Lulu", L.noHome, who);
    const c = canCarry("v" + G_.visit, G_.car);
    if (c.full) return rt.say("Lulu", L.keepFull(GROCERIES.keep), who);
    if (c.n <= 0) return rt.say("Lulu", L.trunkFull(c.cap, c.by === "trunk" ? "in the trunk" : "in your hands"), who);
    const T = today(), P = T.n, why = T.say;
    const by = c.by === "trunk" ? `the trunk takes ${c.n} more` : `your hands: ${c.n} bag`;
    const k = await rt.choose(L.groceriesGood.name, `${L.groceriesGood.line} ${L.groceriesDoes(GROCERIES.servings)}. (${by}.)${why ? ` The cashier: "${why}"` : ""}`,
        [`🛒 Buy a bag · ${P ? P + " 💰" : "free"}`, "‹ Not now"], who);
    if (k !== 0 || rt.disposed) return;
    const r = buyExtra("groceries", "groceries", P);
    if (!r.ok) return rt.say("Cashier", "That's " + P + " coins, sweetheart. Put something back.", who);
    addBag("v" + G_.visit);
    G_.log.push({ t: Date.now(), car: G_.car });
    return rt.say("Lulu", `🛒 Into the ${c.by === "trunk" ? "trunk" : "bag"}! ${meals()} home-cooked meals waiting at home.`, who);
}
/** The ✋ + the bag stack (called on interior:enter of the market room). */
export function groceriesHot(rt) {
    const at = placeNear(rt, ENDCAP);
    if (!at) return false;
    try {      // (two paper bags on the floor — dressing only)
        const g = rt.own(new THREE.BoxGeometry(0.34, 0.42, 0.24)), m = rt.own(new THREE.MeshStandardMaterial({ color: "#C8A97E", roughness: 0.9 }));
        for (const [dx, dz, ry] of [[-0.25, -0.55, 0.2], [0.18, -0.6, -0.3]]) { const o = new THREE.Mesh(g, m); o.position.set(at.x + dx, 0.21, at.z + dz); o.rotation.y = ry; rt.add(o); }
    } catch (e) { /* */ }
    rt.hot({ id: "purpose:groceries", x: at.x, z: at.z, r: 0.85,
        label: () => (ownsHome() ? `🛒 Groceries for the week · ${today().n || "free"}` : "🛒 Groceries (for your own kitchen)"),
        action: r => buy(r) });
    return true;
}
export const GROC = { G_, carNear, buy };
