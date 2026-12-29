// features/finance/regulator.js — 🕵️ THE REGULATOR (landing 4): the Fairness Commission — a parody agency of our own.
// A shift is two or three NPC CASES. Each: THE CASE FILE on the sheet (the day's news line + a tape of four lines on a real
// ticker, ctx.stocks' price; rules.js › buildCase, seeded by the call), she picks the funny line (or "clean"); then THE
// KNOCK: the suspect comes to the door (here: walks up to the desk) — the subpoena, a warning, or "wrong door". Paid by careers
// by the worse of the two. Every case is an NPC's (SUSPECTS) — never another player. The crooked side (the envelope he
// slides across, landing 5) is offered only with SWITCH.crook.
import { ctx, emit } from "../../core/ctx.js";
import { S as CS, K as CK, endShift, pushResult, INDOOR } from "../careers/engine.js";
import { PATTERNS, SUSPECTS, AGENCY, L4 } from "./data.js";
import * as R from "./rules.js";
import { listing } from "./trader.js";
import { movers } from "./links.js";
import { offered, crooked } from "./crook.js";
import { L5 } from "./data.js";
import { walkIn, walkOut, seatHer, standHer, sheet, hideSheet, paper, stamp, act } from "./stage.js";

export const RG = { force: {}, stats: { cases: 0, found: 0, missed: 0, subpoenas: 0 }, cur: null, log: [], hooks: { knockOpts: null } };

function drawCase(c) {
    return (g, w, h) => {
        paper(g, w, h, `${L4.tapeHead} · ${AGENCY.abbr}`, "#B71C1C");
        g.fillStyle = "#37474F"; g.font = "800 12px Fredoka, Arial, sans-serif"; g.textAlign = "center";
        const news = PATTERNS[c.pattern].news(c.short);
        g.fillText(news.length > 36 ? news.slice(0, 35) + "…" : news, w / 2, 62);
        const L = "ABCD";
        c.rows.forEach((r, i) => {
            const y = 96 + i * 44;
            if (c.circled === i) { g.strokeStyle = "#D32F2F"; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2, y + 6, w / 2 - 8, 20, 0, 0, Math.PI * 2); g.stroke(); }
            g.textAlign = "left"; g.fillStyle = "#B71C1C"; g.font = "900 16px Fredoka, Arial, sans-serif"; g.fillText(L[i], 14, y + 4);
            g.fillStyle = "#263238"; g.font = "800 12px Fredoka, Arial, sans-serif"; g.fillText(`${r.who} · ${r.time}`, 34, y);
            g.fillStyle = "#5D4037"; g.font = "700 11px Fredoka, Arial, sans-serif"; g.fillText(`${r.side} ${r.n} ${c.t} @ ${r.price.toFixed(2)}${r.note ? "  (" + r.note + ")" : ""}`, 34, y + 15);
        });
        g.fillStyle = "#9E9E9E"; g.font = "700 9px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.fillText("A MADE-UP CASE · PLAY MONEY · A PARODY OFFICE", w / 2, h - 12);
        if (c.stamp) stamp(g, c.stamp, w / 2 + 14, 292, c.stampC || "#B71C1C");
    };
}

/** One case → q | null. `seed` = the call's pick. */
export async function runCase(rt, seed, S, o = {}) {
    const f = RG.force.pick, D = Object.assign({}, o, { emoji: "🕵️", color: "#B71C1C" });
    const c = R.buildCase(seed, movers(listing()));      // (landing 6: her cases are on today's real movers)
    RG.cur = c;
    let rec = null;
    try {
        sheet(drawCase(c));
        const L = "ABCD";
        let pick;
        if (RG.force.pattern && c.pattern !== RG.force.pattern) { c.pattern = RG.force.pattern; if (c.k < 0) c.k = 0; }
        if (f) pick = f === "well" ? c.k : c.k < 0 ? 0 : (c.k + 1) % 4;
        else { const i = await rt.choose(AGENCY.boss, L4.findAsk, c.rows.map((r, k) => `${L[k]} · ${r.who}, ${r.time}`).concat([L4.nothing, "Not now"]), D); if (rt.disposed || i == null || i < 0 || i > 4) return null; pick = i === 4 ? -1 : i; }
        const q1 = R.findQ(c, pick);
        c.circled = q1 === "well" ? c.k : c.k >= 0 ? c.k : -1;
        c.stamp = q1 === "well" ? (c.k < 0 ? "CLEAN" : "FOUND") : "MISSED"; c.stampC = q1 === "well" ? "#2E7D32" : "#B71C1C";
        sheet(drawCase(c));
        if (!f) await rt.say(AGENCY.boss, q1 === "well" ? (c.k < 0 ? L4.foundClean : L4.foundWell) : c.k >= 0 ? L4.missed.replace("{k}", L[c.k]) : L4.foundWrong, D);
        if (rt.disposed) return null;
        // THE KNOCK (the suspect of the case; a clean case: the name on the first line)
        const sus = SUSPECTS.find(x => x.id === c.suspect) || SUSPECTS[0];
        rec = await walkIn(rt, "finSuspect", sus.cast, sus.name, sus.colors, S);
        if (rt.disposed) return null;
        const DS = Object.assign({}, o, { person: rec, emoji: "🚪", color: "#B71C1C" });
        if (!f) await rt.say(sus.name, L4.knockHi(sus.name.split(",")[0]), DS);
        const opts = (c.k < 0 ? L4.knockClean : L4.knockOpts).slice();
        const extra = RG.hooks.knockOpts ? RG.hooks.knockOpts(c, sus) : [];      // (landing 5: the envelope he slides across)
        const all = opts.concat(extra.map(x => x.label));
        let i;
        if (f) i = RG.force.envelope && extra.length ? opts.length : f === "well" ? 0 : f === "okay" ? (c.k < 0 ? 2 : 1) : (c.k < 0 ? 1 : 2);
        else i = await rt.choose(sus.name, L4.knockAsk, all.concat(["Not now"]), DS);
        if (rt.disposed || i == null || i < 0 || i >= all.length) return null;
        let q2;
        if (i >= opts.length) { q2 = await extra[i - opts.length].run(rt, c, sus, DS); }
        else {
            q2 = R.knockQ(c, i);
            act(rec, q2 === "well" ? "nod" : q2 === "bad" ? "facepalm" : "shrug");
            if (!f) await rt.say(sus.name, (c.k < 0 ? L4.knockCleanSay : L4.knockSay)[i], DS);
            if (c.k >= 0 && i === 0) RG.stats.subpoenas++;
        }
        const q = R.worse(q1, q2 || "bad");
        RG.stats.cases++; if (q1 === "well" && c.k >= 0) RG.stats.found++; if (q1 !== "well") RG.stats.missed++;
        RG.log.push({ pattern: c.pattern, q1, q2, q }); if (RG.log.length > 30) RG.log.shift();
        emit("finance:case", { pattern: c.pattern, t: c.t, suspect: c.suspect, found: q1 === "well", q });
        return q;
    } finally { hideSheet(); RG.cur = null; if (rec) walkOut(rt, rec, S); }
}

INDOOR.regulator = async function regShift(rt, r, o) {
    const sh = CS().shift;
    if (!sh || sh.role !== "regulator") return;
    const S = o.S;
    rt.lock = true; CK.indoor = true;
    seatHer(rt, S.her);
    try {
        while (sh.i < sh.calls.length && !rt.disposed && CS().shift === sh) {
            const q = await runCase(rt, sh.calls[sh.i].pick, S, Object.assign({}, o, { name: AGENCY.boss }));
            if (rt.disposed) break;
            if (q !== "well" && q !== "okay" && q !== "bad") { await rt.say(AGENCY.boss, r.L.early, o); break; }
            pushResult(q);
        }
    } catch (e) { console.error("[finance] regulator shift", e); }
    finally {
        rt.lock = false; CK.indoor = false;
        standHer(rt);
        const s2 = CS().shift;
        if (s2 && s2.role === "regulator") endShift(s2.back ? "done" : "walked");
    }
};
// 🎩 the envelope he slides across (the crooked side: offered at a real case's knock)
RG.hooks.knockOpts = (c) => (c.k >= 0 && offered("envelope") ? [{ label: L5.envelope, run: async (rt, c2, sus, D) => { if (!RG.force.pick) await rt.say(sus.name, L5.envelopeSay, D); await crooked(rt, "envelope", D); return "bad"; } }] : []);
export const regDebug = { RG };
