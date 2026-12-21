// features/finance/commission.js — 📜 THE FAIRNESS COMMISSION AS A SERVICE (for ci/ipo: players' shops go public through it).
//   ctx.finance.commission = { name, boss, room(), open(), charges, file(def) → off(), case(def) → { charges }, banned(ticker?) }
//   • file(def): a row at THE FILING WINDOW — Inspector Gittel's desk (ci/wallst's "regulator" room, or the bank stand-in) shows
//     ONE row "📜 The filing window" while any filing's when() is true; Gittel asks which. def = { id, label, when?, run(rt, g) }
//     where g = { who, o, say(text), choose(text, opts) }; run → true = stay at the window, false = leave.
//   • case(def): a caught fraud on HER listed shop (never another player's money from here): law's charge on file (the court
//     lines are registered in crook.js), the subpoena letter in 📱, react's crooked deed, page one of the Shmooze for a week,
//     a listing ban Gittel says (recorded; ci/ipo decides what it bars), `finance:case`. Money stays with the relay (restitution).
// Shut on Shabbos / Yom Tov / at night like every desk here (the window's open() is the desk's).
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { CHAT_EXTRA } from "../react/index.js";
import { AGENCY, HOSTS } from "./data.js";
import { CR } from "./crook.js";
import * as R from "./rules.js";

export const CHARGES = ["SECURITIES FRAUD", "MARKET MANIPULATION", "INSIDER TRADING"];
export const CM = { filings: [], stats: { cases: 0, filed: 0 }, log: [], force: {} };
const di = () => R.dayIndex(Date.now());
const S = () => CR.SAVE;
const box = () => { const s = S(); if (!s) return null; if (!s.cm || typeof s.cm !== "object") s.cm = { bans: {}, page: null }; if (!s.cm.bans) s.cm.bans = {}; return s.cm; };

/** Register a filing row → off(). */
export function file(def) {
    if (!def || typeof def.run !== "function") throw new Error("commission.file: def.run(rt, g) is required");
    const d = Object.assign({ id: "filing" + CM.filings.length, label: "📜 A filing" }, def);
    CM.filings = CM.filings.filter(x => x.id !== d.id).concat([d]);
    return () => { CM.filings = CM.filings.filter(x => x !== d); };
}
const live = () => CM.filings.filter(d => { try { return !d.when || !!d.when(); } catch (e) { return false; } });
export const hasFilings = () => live().length > 0;

/** THE FILING WINDOW (Gittel asks: one row a filing). → true = stay at the desk. */
export async function window_(rt) {
    const o = { emoji: "📜", color: "#B71C1C", name: AGENCY.boss, person: (rt.data.finAt && rt.data.finAt.key === "regulator" && rt.byId.finHost) || null };
    const g = { who: AGENCY.boss, o, say: t => rt.say(AGENCY.boss, t, o), choose: (t, opts) => rt.choose(AGENCY.boss, t, opts, o) };
    for (let n = 0; n < 6; n++) {
        const rows = live();
        if (!rows.length || rt.disposed) return true;
        const i = CM.force.pick != null ? CM.force.pick : await rt.choose(AGENCY.boss, "The filing window. Forms in triplicate, pens on a chain. What are we filing?", rows.map(d => d.label).concat(["Not now"]), o);
        if (CM.force.pick != null) CM.force.pick = null;
        if (i == null || i < 0 || i >= rows.length) return true;
        CM.stats.filed++; CM.log.push({ ev: "file", id: rows[i].id });
        let stay = false;
        try { stay = !!(await rows[i].run(rt, g)); } catch (e) { console.error("[finance] filing", e); }
        if (!stay) return false;
    }
    return true;
}

/** A caught fraud on her listed shop → { charges }. */
export function openCase(def = {}) {
    let charges = [].concat(def.charge || "SECURITIES FRAUD").filter(c => CHARGES.includes(c) || c === "BRIBERY");
    if (!charges.length) charges = ["SECURITIES FRAUD"];
    const t = String(def.ticker || "").slice(0, 8);
    CM.stats.cases++; CM.log.push({ ev: "case", charges, t });
    try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(charges); } catch (e) { /* */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("financeCrooked", { crooked: 2 }, ["kvetchman"], "street"); } catch (e) { /* */ }
    const letter = def.why || `📜 A subpoena from ${AGENCY.name}: "Your listing${t ? " (" + t + ")" : ""}. Your books. Your tape. Thursday, nine sharp. Bring all three."`;
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: AGENCY.short, emoji: "📜", color: "#B71C1C", msg: letter, thread: AGENCY.short, dur: 5 }); } catch (e) { /* */ }
    const b = box();
    if (b) {
        b.page = { at: di(), text: def.page || `${t ? t + ": " : ""}THE LISTING THAT WASN'T WHAT IT SAID. Trading halted. Page one.` };
        if (def.ban && def.ban.days > 0) b.bans[t || "*"] = { until: di() + Math.round(def.ban.days), line: def.ban.line || "Not in this building. Not for a year." };
        saveSoon();
    }
    emit("finance:case", Object.assign({}, def, { charges }));
    return { charges };
}
/** The recorded listing ban → { until, line } | null. */
export function banned(ticker) {
    const b = box(); if (!b) return null;
    const x = (ticker && b.bans[ticker]) || b.bans["*"] || null;
    return x && x.until > di() ? x : null;
}
// page one of the Shmooze, the week of the case (react's group chat)
CHAT_EXTRA.push(day => {
    const b = box();
    if (!b || !b.page || di() - b.page.at > 7) return [];
    return [{ day: Math.max(0, day | 0), who: "kvetchman", text: b.page.text, paper: true }];
});
export const GITTEL = HOSTS.gittel;
