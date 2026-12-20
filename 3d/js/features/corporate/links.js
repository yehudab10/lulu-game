// features/corporate/links.js — 🔗 CONNECTIONS (the owner, 2026-12-20: "We need more connections around the game"; plan §6).
// Hooks of a line or two into features that exist — nothing edited there:
//   • CITY HALL — the Permits window (cityhall/lobby.js › addWindowHook, with an offer: golden rule 13): from manager up, her
//     company's business with the town — a permit, an inspection, a bid's paperwork — once a real week a company, a picked
//     scene with the clerk; it moves the company's books (`owes`, rep)
//   • THE SHMOOZE — react's group chat (react/index.js › CHAT_EXTRA): a line a week about the company she works for, by its
//     reputation (the same seeded week everywhere)
//   • THE MAYOR'S ROAD CONTRACTS → Feldstein Paving: ctx.corp.contract({ town, by, kind, kick, crooked }) — the ONE hook
//     ci/careers-mayor calls (guarded on their side); the paving company's books move and, if she works there, her next
//     shift brings the job up. Nothing is paid to her from here.
import { ctx } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { addWindowHook } from "../cityhall/lobby.js";
import { CHAT_EXTRA } from "../react/index.js";
import { COMPANIES } from "./data.js";
import * as R from "./rules.js";

export const LK = { force: {}, stats: { permits: 0, contracts: 0, chat: 0 } };
let API = null;
/** index.js hands over what links need: { live, job, effect, books, save, now }. */
export function bind(api) { API = api; }

// ── City Hall's Permits window ──
const PERMIT = {
    aba: { label: "a sign permit for Gold Star", ask: "Gold Star's sign. Section 9, paragraph Kugel. Form P-7, in triplicate. Got triplicate?", good: "Triplicate! In order! I'll stamp it. I'll stamp it TWICE.", okay: "Duplicate. I'll take it. I'll sigh, but I'll take it.", bad: "In pencil? We don't do pencil. Come back with pen." },
    nebech: { label: "Nebech Mutual's licence renewal", ask: "Insurance licence renewal. Have you got the twelve signatures and the… the other thing?", good: "The other thing! Nobody has the other thing. Renewed.", okay: "Eleven signatures. Close enough for a Tuesday.", bad: "No other thing? Next week. With the other thing." },
    shtark: { label: "an inspection for the Kugelman Building", ask: "The Kugelman Building's elevator inspection. It's due. It's been due since 1994.", good: "An inspector, Thursday. And a date for the elevator man. A REAL date.", okay: "Pencilled in. Pencil's fine for inspections. Don't ask me why.", bad: "'Next year'? It's been next year since 1994." },
    paving: { label: "the road-contract paperwork for Feldstein", ask: "Feldstein's bid paperwork for the road contract: the bond, the insurance, the list of sons.", good: "All three sons listed. And Leah. Leah's the one who matters. Filed.", okay: "Two sons. We'll assume the third.", bad: "No bond? Then no bid. Old Feldstein knows this. Old Feldstein forgot." },
};
export function offer() {
    if (!API || !API.live()) return null;
    const j = API.job();
    if (!j || j.rung < 3 || !PERMIT[j.co]) return null;
    const S = API.save(), wk = R.weekKey(API.now());
    if (S.tried["p" + j.co.replace(/[^a-z]/g, "").slice(0, 14)] === wk && !LK.force.again) return null;
    return `🏢 ${PERMIT[j.co].label.charAt(0).toUpperCase() + PERMIT[j.co].label.slice(1)}`;
}
export async function permits(rt, who, clerk, { picked } = {}) {
    const label = offer();
    if (!label) return false;
    const j = API.job(), P = PERMIT[j.co], nm = clerk || "the clerk", o = { person: who || null, emoji: "🏛️", color: "#5D4037" };
    if (!picked) {
        const i = await rt.choose(nm, "Permits. What do you need?", [label, "💬 Something else", "Not now"], o);
        if (i === 1) return false;
        if (i !== 0) return true;
    }
    const opts = [["📄 Every form, in pen, in order", "well"], ["📝 Most of the forms", "okay"], ["✏️ Whatever's in the folder", "bad"]];
    const k = LK.force.pick != null ? opts.findIndex(x => x[1] === LK.force.pick) : await rt.choose(nm, P.ask, opts.map(x => x[0]).concat(["Not now"]), o);
    if (k == null || k < 0 || k >= opts.length) return true;
    const q = opts[k][1];
    const S = API.save();
    S.tried["p" + j.co.replace(/[^a-z]/g, "").slice(0, 14)] = R.weekKey(API.now()); saveSoon();
    API.effect(j.co, q === "well" ? { owes: -40, rep: 2 } : q === "okay" ? { owes: -20 } : { owes: 30, rep: -1 }, "cityhall:" + q);
    LK.stats.permits++;
    if (LK.force.pick == null) await rt.say(nm, P[q === "well" ? "good" : q], o);
    return true;
}
addWindowHook("permits", permits, 3, () => offer());

// ── the Shmooze's group chat: a line a week about her company ──
const CHAT = {
    up: name => `Heard ${name} is actually NICE now. Answered the phone. A person. I'm in shock.`,
    down: name => `${name} again. My cousin waited forty minutes. On hold. With the one song.`,
    mid: name => `Somebody we know is working at ${name}. Wears a lanyard now. Very official.`,
};
export function chatFor(day) {
    if (!API || !API.live()) return [];
    const S0 = API.save(), dNow = Math.floor(API.now() / 86400000);
    if (S0.n.caughtAt && dNow - S0.n.caughtAt <= 7 && COMPANIES[S0.tried.caughtco]) { LK.stats.chat++; return [{ day: Math.max(0, day | 0), who: "kvetchman", text: `${COMPANIES[S0.tried.caughtco].short} — WHAT ARE THEY BILLING? Page one. My best headline since the pigeons.`, paper: true }]; }
    const j = API.job();
    if (!j) return [];
    const row = COMPANIES[j.co], b = API.books(j.co);
    if (!row || !b) return [];
    const k = b.rep >= 62 ? "up" : b.rep <= 42 ? "down" : "mid";
    LK.stats.chat++;
    return [{ day: Math.max(0, (day | 0) - ((day | 0) % 7)), who: "kvetchman", text: CHAT[k](row.short), paper: false }];
}
CHAT_EXTRA.push(chatFor);

// ── the mayor's road contracts → Feldstein Paving (the ONE hook ci/careers-mayor calls) ──
/** { town, by: "mayor", kind: "road" | "pothole", kick: coins, crooked } → { co, ok } */
export function contract(c = {}) {
    if (!API || !COMPANIES.paving) return { co: "paving", ok: false };
    const crooked = !!c.crooked || (c.kick | 0) > 0;
    API.effect("paving", { income: c.kind === "pothole" ? 150 : 400, owes: 20, rep: crooked ? -2 : 1 }, `contract:${c.by || "city"}`);
    const S = API.save();
    S.n.contracts = (S.n.contracts | 0) + 1;
    if (crooked) S.n.kicked = (S.n.kicked | 0) + 1;          // (a later audit / the Bureau reads it: a flag on the books)
    saveSoon();
    LK.stats.contracts++;
    return { co: "paving", ok: true };
}
export { ctx };
