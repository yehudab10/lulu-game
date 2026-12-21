// features/trade/farm.js — 🧺 FARM-TO-TABLE (slice 4, ci/trade; numbers + lines: farmdata.js, maths: rules.js).
//   KUGEL ACRES  a row in Farmer Yankel's own ✋ menu (farm's YANKEL_ROWS — rule 13): crates for town, by the crate, into her
//                trunk (route's trunk size by her car); his price climbs a little as she clears him, restocked every played day
//   TOWN         Chef Baruch (the Gevaldik Grill) and Mr. Pinter (Glatt Mahal) buy them through trade's own buyer menu — the
//                same appetite that refills, the same Feldman's floor: one more crate never pays nothing
//   THE STANDING ORDER  the first crate she sells Chef Baruch, he texts: so many egg crates a played day at a better price;
//                kept → it grows (each growth a day longer), missed → a crate less (never below STANDING.min, never cancelled);
//                Shabbos / Yom Tov count neither way
// Nothing on Shabbos / Yom Tov. Coins only from NPC buyers. Nothing in Dina's mode (trade's live()).
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import { YANKEL_ROWS } from "../farm/live.js";
import * as R from "./rules.js";
import { FARM_GOODS, FARM_WANTS, STANDING, FL } from "./farmdata.js";

let T = null;          // trade's own api (install) — { S, live, today, holy, STALL, text, note, BUYERS }
const F = () => { const S = T.S; if (!S.farm || typeof S.farm !== "object") S.farm = {}; const f = S.farm;
    if (!Array.isArray(f.crates)) f.crates = []; if (!f.stall || typeof f.stall !== "object") f.stall = {}; return f; };
/** Her trunk, in crates (route's TRUNK by the car she's driving; a wagon takes more, the Kugeltruck twenty). */
export const trunkCap = () => { try { const n = ctx.route && ctx.route.debug && ctx.route.debug.trunkCases && ctx.route.debug.trunkCases(); return n > 0 ? n : 8; } catch (e) { return 8; } };
/** Yankel's price for the next crate today. */
export const yankelPrice = id => R.buyPrice(FARM_GOODS[id], R.glut(F().stall, id, T.today(), 1), T.STALL.cap);
/** The standing order today → { n, left } | null. */
export const order = () => { const so = F().so; return so ? { n: so.n, left: Math.max(0, so.left | 0) } : null; };

/** Buy a crate at Yankel's → "" | "poor" | "full" | "shut". */
export function buyCrate(id) {
    const g = FARM_GOODS[id], f = F();
    if (!T.live() || !g) return "off";
    if (T.holy()) return "shut";
    if (f.crates.length >= trunkCap()) return "full";
    const p = yankelPrice(id);
    if (!wallet.spend(p)) return "poor";
    R.bump(f.stall, id, 1, T.today(), 1);
    f.crates.push({ g: id, paid: p, day: T.today() });
    T.S.spent += p; saveSoon(); T.note("crate", { id, p });
    emit("trade:crate", { id, p });
    return "";
}
async function yankelMenu() {
    const o = { emoji: "🧑‍🌾", color: "#6D4C41" }, who = "Farmer Yankel";
    if (T.holy()) return FL.shut;
    for (let k = 0; k < 30; k++) {
        const ids = Object.keys(FARM_GOODS);
        const opts = ids.map(id => FL.buyRow(FARM_GOODS[id], yankelPrice(id))).concat([FL.done]);
        const i = await choose(who, FL.yankelQ(F().crates.length, trunkCap()), opts, o);
        if (i < 0 || i >= ids.length) return null;
        const why = buyCrate(ids[i]);
        if (why === "poor") await say(who, FL.poor, o);
        else if (why === "full") await say(who, FL.full, o);
        else if (why === "shut") return FL.shut;
    }
    return null;
}

/** Played-day tick (trade's dayTick calls it): the standing order is kept or missed; Yankel restocks. */
export function farmDay() {
    if (!T || !T.live()) return;
    const f = F(); f.stall = {};
    const so = f.so;
    if (so) {
        if (!so.skip) {
            if ((so.left | 0) <= 0) { if (++so.streak >= so.need) { so.n++; so.need++; so.streak = 0; T.text("Chef Baruch", STANDING.up(so.n), "📝"); } }
            else { const was = so.n; so.n = Math.max(STANDING.min, so.n - 1); so.streak = 0; if (so.n < was || was === STANDING.min) T.text("Chef Baruch", STANDING.down(so.n), "📝"); }
        }
        so.left = so.n; so.skip = T.holy();
    }
    // farm food goes off in the trunk
    for (let i = f.crates.length - 1; i >= 0; i--) { const g = FARM_GOODS[f.crates[i].g]; if (g && R.spoiled(g, f.crates[i].day, T.today())) f.crates.splice(i, 1); }
    saveSoon();
}
/** A crate sold (trade's sell): the standing order counts it, and the first crate to Chef Baruch starts one. */
export function soldCrate(bid, id) {
    const f = F();
    if (bid === STANDING.who && id === STANDING.good) {
        if (!f.so) { f.so = { n: STANDING.n0, left: STANDING.n0, streak: 0, need: STANDING.grow, skip: false }; T.text("Chef Baruch", STANDING.ask, "📝"); T.note("standing", {}); }
        if ((f.so.left | 0) > 0) f.so.left--;
    }
}
/** The standing order's bonus on the next crate of `id` to `bid` (× mul while today's order lasts). */
export const orderMul = (bid, id) => { const so = F().so; return so && bid === STANDING.who && id === STANDING.good && (so.left | 0) > 0 ? STANDING.mul : 1; };

/** Plug into trade (index.js calls this once, at the end of its own setup). */
export function install(api) {
    T = api;
    // the kitchens' first prices for farm goods (the same buyers, the same appetite rules)
    for (const [bid, w] of Object.entries(FARM_WANTS)) if (T.BUYERS[bid]) Object.assign(T.BUYERS[bid].wants, w);
    YANKEL_ROWS.push(() => (T.live() && !T.holy() ? [{ label: FL.yankelRow + (F().crates.length ? ` · ${F().crates.length} in the trunk` : ""), run: yankelMenu }] : []));
}
export const farm = { F, trunkCap, yankelPrice, buyCrate, order, farmDay, soldCrate, orderMul, FARM_GOODS, STANDING };
