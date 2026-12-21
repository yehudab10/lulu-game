// features/careers/bent.js — 💼 CORRUPTION PER ROLE (golden rule 5 › Corruption may pay; golden rule 14; ci/careers-world).
// Every role with a crooked way has it AS A PICK, offered by a person on a call (the role file's opts with `bent: true`, its
// `bent` row for the words; the numbers in data.js › BENT): the cop's envelope on a stop and the family's envelope to look
// away, the nurse who bills for what she didn't do, the reporter paid to kill a story, the clerk's "expediting fee".
//   • a take PAYS through the career cap (payCareer: never past the 500 a day);
//   • the chance it's found out starts small and GROWS with every take still counted (rules.js › bentRisk; one falls off
//     every few real days) — a reload never re-rolls (seeded by the call);
//   • found out = said by a person (I.A., the hospital board, the editor, the city auditor): every counted take clawed
//     back + a fine (a sink, never below 0) + strikes (3 = the badge / the job) + law's charge where there is one; the town
//     hears (react: crooked).
// careersworld7 runs the long simulations (always take / sometimes take): it never comes out as an income.
import { ctx } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { BENT } from "./data.js";
import * as R from "./rules.js";
import { S, K, now, payCareer, strike, BENT_HOOK } from "./engine.js";

export const BT = { force: {}, stats: { takes: 0, caught: 0, paid: 0, lost: 0 } };
const dayNo = t => Math.floor(t / 864e5);
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const keys = role => ({ n: ("bent" + cap1(role)).slice(0, 16), d: ("bentD" + cap1(role)).slice(0, 16) });
/** Her record in `role`: takes still counted + the day of the last. */
export function record(role) { const n = S().n, k = keys(role); return { count: n[k.n] | 0, last: n[k.d] | 0 }; }
/** What a take would risk right now. */
export function riskNow(role) { const B = BENT[role]; if (!B) return null; const r = record(role); return R.bentRisk(B, r.count, r.last, dayNo(now())); }

/** A crooked pick, taken: → { caught, paid, lost }. `roll` (0..1) decides; `who` + the role's `bent` row say it. */
export async function take(role, r, roll, sayFn = null) {
    const B = BENT[role], W = (r && r.bent) || {};
    if (!B) return { caught: false, paid: 0, lost: 0 };
    const s = S(), k = keys(role), day = dayNo(now());
    const { count, risk } = R.bentRisk(B, s.n[k.n] | 0, s.n[k.d] | 0, day);
    s.n[k.n] = count; s.n[k.d] = day;
    BT.stats.takes++;
    // (tests: BT.force.caught; the old envelope's K.force.sting still decides the cop's envelope)
    const caught = BT.force.caught != null ? !!BT.force.caught : K.force.sting != null ? !!K.force.sting : roll < risk;
    K.log.push({ ev: "bent", role, count, risk, caught, at: now() });
    const talk = sayFn || ((who, text) => (K.quiet ? Promise.resolve() : say(who, text)));
    if (!caught) {
        const p = payCareer(B.coins, "careers:bent:" + role);
        BT.stats.paid += p.n;
        if (p.n) H.toast(`${W.icon || "✉️"} +${p.n} 💰`, "", { key: "careers:bent" });
        saveSoon();
        return { caught: false, paid: p.n, lost: 0 };
    }
    // found out: said by a person, then the bill
    BT.stats.caught++;
    const lost = Math.min(wallet.coins, R.bentCost(B, count));
    if (lost > 0) wallet.spend(lost);
    BT.stats.lost += lost;
    s.n[k.n] = 0;
    try { await talk(W.who || "🕵️ Internal Affairs", (W.caught || "We know about the envelopes.") + (lost ? ` −${lost} 💰` : "")); } catch (e) { /* */ }
    if (B.charge && ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant([B.charge]); } catch (e) { /* */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("careers:bent", { crooked: 1 }, [], "trade"); } catch (e) { /* */ }
    strike(role, B.strikes, "bent");
    saveSoon();
    return { caught: true, paid: 0, lost };
}
// (a call's crooked pick: seeded by the call — a reload never re-rolls)
BENT_HOOK.take = async (sh, r, c, o) => {
    const roll = R.rng(((c && c.pick) ^ 0x2f6b8e1d) >>> 0)();
    const res = await take(sh.role, r, roll);
    return res.caught && !S().roles[sh.role];
};
export const bentDebug = { BT, record, riskNow, take };
