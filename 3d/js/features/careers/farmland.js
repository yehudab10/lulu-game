// features/careers/farmland.js — 🚜 THE REALTOR'S FARMLAND (stage 1b, ci/careers-world; the plan §6.10: "buying land through
// the realtor"). At the realtor's desk (realestate/office.js › REALTOR_ROWS — her menu asks, golden rule 13) a row of its own:
// "🚜 Farmland at Kugel Acres" — her beds there for good, no more weekly rent from Yankel (data.js › FARMLAND: a sink of about
// sixteen weeks' rent; the beds she works still grow with her farmer's rank). Anyone may buy it (golden rule 14): someone who
// isn't a farmer yet is one from the deed on (the farmer's "buying in"). After that Yankel's rent row is "work your land"
// (farmwork.js › lease: nothing to pay). Said by the realtor; nothing else changes on the farm.
import { emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { REALTOR_ROWS } from "../realestate/office.js";
import { FARMLAND } from "./data.js";
import * as FM from "./farming.js";
import { S, K, live, now, hire, has } from "./engine.js";

export const FL = { force: {}, stats: { bought: 0 } };
const FOREVER = Date.UTC(2100, 0, 1);
export const owned = () => { try { return (S().n.farmOwned | 0) > 0; } catch (e) { return false; } };
const fmt = n => n.toLocaleString("en-US");
REALTOR_ROWS.push(() => (live("farm") && !owned() ? { label: `🚜 Farmland at Kugel Acres · ${fmt(FARMLAND.coins)} 💰`, run: buy } : null));

/** The deed (the realtor's own words; her menu asked). → bought? */
export async function buy(rt, R, who) {
    const opt = { emoji: R.emoji, person: who };
    if (!K.quiet) await rt.say(R.name, "Farmland! Off the highway, Kugel Acres. Your beds, your dirt, forever. Yankel stops sending you rent bills. He'll miss you.", opt);
    const i = FL.force.row != null ? FL.force.row : await rt.choose(R.name, `Twelve beds' worth of dirt. You work as many as your hands allow. ${fmt(FARMLAND.coins)}.`, [`✍️ Sign the deed · ${fmt(FARMLAND.coins)} 💰`, "Not now"], opt);
    if (i !== 0) return false;
    if (wallet.coins < FARMLAND.coins) { await rt.say(R.name, `${fmt(FARMLAND.coins)}, sweetheart. Dirt isn't free. Well, it is, but the deed isn't.`, opt); return false; }
    if (!has("farmer") && !hire("farmer", "bought")) { await rt.say(R.name, "Three jobs already? Quit one. Then we talk dirt.", opt); return false; }
    if (!wallet.spend(FARMLAND.coins)) return false;
    const s = S();
    s.n.farmOwned = 1;
    if (!s.farm) s.farm = FM.cleanFarm({});
    s.farm.until = Math.max(s.farm.until || 0, FOREVER);
    FL.stats.bought++;
    K.log.push({ ev: "farmland", at: now() });
    saveSoon();
    emit("careers:farm", { a: "lease", until: s.farm.until });
    try { H.toast("🚜 Your land at Kugel Acres", "gold", { key: "careers:farmland" }); } catch (e) { /* */ }
    if (!K.quiet) await rt.say(R.name, "Signed! Kugel Acres, your beds, forever. Wear boots.", opt);
    return true;
}
export const farmlandDebug = { FL, owned, buy };
