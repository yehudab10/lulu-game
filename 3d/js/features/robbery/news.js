// features/robbery/news.js — 📰👮 L5c: her jobs in the WORLD's mouth (each through its owner's documented way in):
//   📰 THE SHMOOZE'S BLOTTER — react's world rows (ctx.react.addWorld → ctx.connect): the pizza man reads her latest job out
//      of the paper when she walks in; the desk sergeant notices "a girl in pink" all over it once she's wanted. A line said
//      by a person (the calm budget: no pop-up), once a played day at most (connect's own `cap`).
//   👮 NPC CASES for careers' cop (and, from rank 4, the detective): two call rows spliced into the cop's call table at boot
//      (law's court lines are spliced the same way) — a robbed till, the money truck; when SHE did the latest one, the
//      victim describes… her. Take it straight, vaguely, or "lose" it. Never another player's crime (roadmap 64 decides).
import { ctx, on } from "../../core/ctx.js";
import { BLOTTER, CASES, SWITCH } from "./data.js";
import { S, RB, live, pick, fill, status, log } from "./index.js";

const TOWNS = { midwood: "MIDWOOD", lakewood: "LAKEWOOD", "": "TOWN" };
/** Her latest job the paper would print (in BLOTTER.days): { way, town, place, at } | null. */
export function news(now = Date.now()) {
    const L = S.news;
    if (!L || now - L.at > BLOTTER.days * 86400000) return null;
    return L;
}
/** The headline for a job. */
export function head(j) {
    const pool = BLOTTER.heads[j.way] || BLOTTER.heads.any;
    return fill(pick(pool), { where: TOWNS[j.town] || "TOWN" });
}
// (what's printable: a big job, or anything somebody saw)
on("rob:job", e => {
    try {
        if (!e || (!(e.take > 0) && !e.seen)) return;
        const big = ["truck", "atm", "cage", "envelope"].includes(e.way);
        if (!big && !e.seen) return;
        S.news = { way: big ? e.way : e.way === "stickup" ? "stickup" : "any", town: e.town || "", place: String(e.place || "").split("@")[0], at: Date.now() };
    } catch (er) { /* */ }
});
const PLACES = { pizza: "the pizza place", bakery: "the bakery", makolet: "the makolet", bank: "the bank", truck: "Avenue J", cage: "the casino", claim: "her shop" };
const placeName = j => PLACES[j.place] || "on the avenue";

on("boot", () => {
    // 📰 the blotter (react's world rows; guarded — react / connect may be off)
    try {
        if (SWITCH.blotter !== false && ctx.react && ctx.react.addWorld) {
            ctx.react.addWorld({ id: "robBlotter", who: "pizza", where: "shopsPizza", person: ["server"], cap: { days: 1 }, adult: true,
                when: () => live() && !!news(), line: () => { const j = news(); return j ? fill(BLOTTER.say, { head: head(j) }) : ""; },
                knows: "the Shmooze's blotter — her job in the paper" });
            ctx.react.addWorld({ id: "robBlotterDesk", who: "desk", where: "police", person: ["deskcop"], cap: { days: 1 }, adult: true,
                when: () => live() && status() >= 3 && !!news(), line: () => pick(BLOTTER.desk), knows: "the blotter's full of 'a girl in pink'" });
        }
    } catch (e) { console.warn("[robbery] blotter", e); }
    // 👮 the cop's cases (careers' roles table; guarded)
    if (SWITCH.cases === false) return;
    import("../careers/roles/index.js").then(m => {
        const cop = m.ROLES && m.ROLES.cop;
        if (!cop || !Array.isArray(cop.calls)) return;
        for (const k of Object.keys(CASES)) {
            const C = CASES[k];
            if (cop.calls.some(c => c.id === C.id)) continue;
            const row = { id: C.id, emoji: C.emoji, name: C.name, min: C.min, at: C.at, who: C.who, stage: C.stage, opts: C.opts };
            // (the victim describes HER when her latest printable job is still news — read when the call plays)
            Object.defineProperty(row, "ask", { enumerable: true, get: () => { const j = live() ? news() : null; return j ? fill(C.askHer, { place: placeName(j) }) : C.ask; } });
            C.row = row;
            cop.calls.push(row);
        }
        log("cases", { n: Object.keys(CASES).length });
    }).catch(() => { /* no careers */ });
});

export const newsDebug = { news, head, CASES };
on("boot", () => { if (ctx.rob && ctx.rob.debug) ctx.rob.debug.news = newsDebug; });
