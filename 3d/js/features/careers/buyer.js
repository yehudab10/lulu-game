// features/careers/buyer.js — 🥒 GLATT MAHAL'S PRODUCE BUYER (plan §6.10's "Glatt Mahal's produce buyer (market's hook)";
// ci/careers-world). Mr. Pinter, the manager, buys a farmer's crates of FOOD (cucumbers for the pickle aisle, potatoes for
// the kugel, apples, pumpkins, strawberries — not sunflowers: "a supermarket, not a garden centre") at a little more than
// Yankel's stand (BUY.mult × the day's farm price — the same price for everyone on a world date; the Sunday market pays
// more). His ✋ ASKS when she has crates (rule 13): [sell him your crates · something else (his own talk) · not now].
// The coins go through the SAME 500-a-day career cap (payCareer; what the cap can't take stays in her crates), never
// past it (golden rule 5). The crate goes up on the end-cap beside him and he takes it (a gesture), the till rings.
// Nothing edited in features/market: careers wraps the manager's ✋ on interior:enter (like desks.js wraps a desk).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { ui } from "../../core/uisfx.js";
import FARMER from "./roles/farmer.js";
import * as FM from "./farming.js";
import { S, K, now, has, payCareer, ledger } from "./engine.js";
import { CAREER_DAY } from "./data.js";

export const BUY = { room: "marketStore", hot: "manager", who: "Mr. Pinter", mult: 1.1, wants: ["cucumber", "potato", "apple", "pumpkin", "strawberry"], stats: { sold: 0, asked: 0 } };
const LN = {
    ask: "A farmer! Show me. Our produce guy retired to Boca. What've you got?",
    sell: "🥒 Sell him your crates",
    only: "Sunflowers? Motek, this is a supermarket, not a garden centre. The rest I'll take.",
    sold: (u, n) => `${u} crate${u === 1 ? "" : "s"}, ${n} 💰. Beautiful! The pickle aisle thanks you.`,
    some: (u, n) => `${u} crate${u === 1 ? "" : "s"} for ${n} 💰. Payroll's closed for the day. The rest next time.`,
    capped: "Payroll's closed for the day, motek. Come back tomorrow.",
};
const dateKey = () => { const d = K.clock != null || !ctx.worldDate ? new Date(now()) : ctx.worldDate(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const farm = () => S().farm;
/** The crates Mr. Pinter wants: { crop: units } (only what she has). */
export function wanted() {
    const f = farm(), out = {};
    if (!f || !f.crates) return out;
    for (const c of BUY.wants) if ((f.crates[c] | 0) > 0) out[c] = f.crates[c] | 0;
    return out;
}
const anyWanted = () => has("farmer") && Object.keys(wanted()).length > 0;
/** His offer for what he wants: a dry run of the sale on a copy (the day's price × mult a unit, her own dip counted). */
export function offer() {
    const f = farm();
    if (!f) return 0;
    const c = JSON.parse(JSON.stringify(f));
    c.crates = wanted();
    return FM.sell(c, now(), dateKey(), 1e9, BUY.mult).coins;
}
/** Sell him what he wants, inside the cap → { units, coins, left }. The rest (sunflowers, what the cap couldn't take) stays. */
export function sellTo() {
    const f = farm(), t = now(), all = Object.assign({}, f.crates), want = wanted();
    const room = Math.max(0, CAREER_DAY - (ledger().w != null ? ledger().w | 0 : ledger().coins | 0));      // (his cash for the day: the full-pay room — ci/limits)
    f.crates = Object.assign({}, want);
    const r = FM.sell(f, t, dateKey(), room, BUY.mult);
    const leftWanted = f.crates;
    f.crates = {};
    for (const c of Object.keys(all)) { const n = want[c] != null ? (leftWanted[c] | 0) : all[c]; if (n > 0) f.crates[c] = n; }
    if (!r.units) return { units: 0, coins: 0, left: r.left };
    const p = payCareer(r.coins, "careers:farm");
    saveSoon();
    BUY.stats.sold += r.units;
    emit("careers:farm", { a: "sell", to: "market", units: r.units, coins: p.n });
    emit("earn:job", { kind: "career", id: "farmer", phase: "done", pay: p.n });
    return { units: r.units, coins: p.n, left: r.left, by: r.by };
}
// ── the crate on the end-cap beside him (a box of what she sold, a few seconds) ──
const MATS = {};
const mat = hex => MATS[hex] || (MATS[hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 }));
function crate(rt, by, at) {
    const g = new THREE.Group(); g.name = "CareerCrate";
    const wood = mat("#B08550");
    for (const [w, h, d, x, y, z] of [[0.56, 0.04, 0.38, 0, 0.02, 0], [0.56, 0.2, 0.03, 0, 0.12, 0.18], [0.56, 0.2, 0.03, 0, 0.12, -0.18], [0.03, 0.2, 0.38, 0.28, 0.12, 0], [0.03, 0.2, 0.38, -0.28, 0.12, 0]]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, y, z); m.castShadow = true; g.add(m);
    }
    const crops = Object.keys(by || {});
    for (let i = 0; i < 12; i++) {
        const c = FARMER.crops[crops[i % Math.max(1, crops.length)]] || FARMER.crops.cucumber;
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(c.col[1]));
        b.position.set(-0.2 + (i % 4) * 0.13, 0.2, -0.1 + Math.floor(i / 4) * 0.1); if (crops[i % crops.length] === "cucumber") b.scale.set(1, 0.7, 1.9);
        g.add(b);
    }
    g.position.set(at.x, at.y || 0, at.z);
    rt.add(g);
    setTimeout(() => g.removeFromParent(), 4500);
    return g;
}
async function deal(rt, was, h) {
    const pin = rt.byId.manager || null, o = { person: pin, emoji: "🛒", color: "#2E7D32" };
    BUY.stats.asked++;
    const only = (farm().crates.sunflower | 0) > 0;
    const i = await rt.choose(BUY.who, only ? LN.only : LN.ask, [`${LN.sell} · ${offer()} 💰`, "💬 Something else", "Not now"], o);
    if (i === 1) return was ? was(rt, h) : null;
    if (i !== 0) return null;
    const r = sellTo();
    if (!r.units) return rt.say(BUY.who, LN.capped, o);
    try {
        if (pin) { const p = pin.p.obj.position; crate(rt, r.by, { x: p.x + 0.7, y: 0.9, z: p.z + 0.2 }); pin.p.act("take"); }
        ui("reward");
    } catch (e) { /* */ }
    return rt.say(BUY.who, r.left ? LN.some(r.units, r.coins) : LN.sold(r.units, r.coins), o);
}
on("interior:enter", e => {
    if (!e || e.id !== BUY.room) return;
    const rt = current(), h = rt && rt.hots && rt.hots.find(x => x.id === BUY.hot);
    if (!h || h._careersBuy) return;
    h._careersBuy = true;
    const was = h.action, wasLabel = h.label;
    h.label = () => (anyWanted() ? `💬 ${BUY.who} · buys your crates` : typeof wasLabel === "function" ? wasLabel() : wasLabel);
    h.action = (r, hh) => (anyWanted() ? deal(r, was, hh) : was(r, hh));
});

export const buyerDebug = { BUY, wanted, offer, sellTo };
