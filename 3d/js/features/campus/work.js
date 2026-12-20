// features/campus/work.js — 💼 WORKING AT KUMQUAT (roadmap 72 B on ci/corporate's ladder): one played-work row per rung of
// Kumquat's ladder (corp.js › KUMQUAT.ladder: Maven · Campus guide · Keynote crew · Engineer · CEO), registered with
// ctx.corp.addWork. Corporate's careers runner does the rest (the shift plan, pay inside CAREER_DAY, ranks, quitting);
// each row here is staged in the park's room she's in: a person from the room asks, she picks, the books move
// (api.effect). Returns "well" | "okay" | "bad"; anything else = "Not now" (the shift ends, paid for what's done).
import { ctx, on, emit } from "../../core/ctx.js";
import { corpReady, KUMQUAT } from "./corp.js";
import { showAt, keyClock } from "./keynote.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
/** Someone in the room to speak (the room's own people first), else a voice from the next desk. */
function who(rt, ids) {
    for (const id of ids) { const r = rt && rt.byId && rt.byId[id]; if (r) return { name: r.name, person: r }; }
    const any = rt && rt.people && rt.people.find(p => p && p.p);
    return any ? { name: any.name, person: any } : { name: "a colleague", person: null };
}
/** A three-way pick: [good, okay, bad] lines shuffled on screen; → "well" | "okay" | "bad" | null (not now). */
async function three(rt, api, speaker, ask, [good, okay, bad], fx) {
    const opts = [good, okay, bad].map((t, q) => ({ t, q })).sort(() => Math.random() - 0.5);
    const i = await api.choose(speaker.name, ask, [...opts.map(o => o.t), "Not now"], { emoji: "🍊", color: "#FF8A3D", person: speaker.person });
    if (i < 0 || i >= opts.length) return null;
    const q = ["well", "okay", "bad"][opts[i].q];
    if (fx && fx[q]) api.effect(fx[q], "kumquat:" + q);
    return q;
}
export const WORK = [
    // 1 · Maven — a customer at the bar
    { rung: 1, id: "kq_maven", emoji: "📱", name: "A customer at the Maven Bar", run: async (rt, api) => {
        const s = who(rt, ["tourist", "maven2", "staff1", "eat1"]);
        const need = pick(["my mother keeps losing her phone", "I drive Ocean Parkway every day", "I just want it to be orange"]);
        const q = await three(rt, api, s, `Hi. I need a phone — ${need}. Which one?`,
            ["Ask what she uses it for, then show the one that fits — and the case.", "Show the newest one. It's the newest!", "\"They're all the same, honestly.\""],
            { well: { income: 220, rep: 1 }, okay: { income: 120 }, bad: { rep: -2 } });
        if (q) await api.say(s.name, q === "well" ? "Oh, that's perfect. You're good at this." : q === "okay" ? "Huh. Okay. Orange, at least." : "…I'll think about it. At the OTHER store.", { person: s.person });
        return q;
    } },
    // 2 · Campus guide — a tour group on the lawn
    { rung: 2, id: "kq_tour", emoji: "🚩", name: "The campus tour", run: async (rt, api) => {
        const s = who(rt, ["tourist", "staff2", "eat2"]);
        const q = await three(rt, api, s, "Our tour group wants to know: why is there a giant kumquat on the lawn?",
            ["\"It's where the first Kumquat was sketched — on a napkin, under a kumquat tree.\"", "\"Marketing.\"", "\"Don't touch it. People touch it. Security will tackle you.\""],
            { well: { rep: 2 }, okay: { rep: 0 }, bad: { rep: -1 } });
        if (q) await api.say(s.name, q === "well" ? "*the group goes 'awww'* — five stars, writing it now." : q === "okay" ? "*the group nods politely*" : "*the group backs away from the kumquat*", { person: s.person });
        return q;
    } },
    // 3 · Keynote crew — the slides on cue
    { rung: 3, id: "kq_crew", emoji: "🎤", name: "Running the keynote's slides", run: async (rt, api) => {
        const s = who(rt, ["crew", "usher", "tova"]), sh = showAt(keyClock());
        const q = await three(rt, api, s, sh.on ? "He's about to say 'one more thing' — when do we hit the reveal?" : "Rehearsal. He's about to say 'one more thing' — when do we hit the reveal?",
            ["On the pause after 'thing'. Let the room breathe.", "Right on 'one'. Faster is better.", "Early. Before he says it. Surprise!"],
            { well: { rep: 2, income: 150 }, okay: { rep: 0 }, bad: { rep: -3 } });
        if (q) await api.say(s.name, q === "well" ? "PERFECT. Listen to that ooh." : q === "okay" ? "A little early. They still oohed." : "He hasn't said it yet. The screen says it. He's looking at us.", { person: s.person });
        return q;
    } },
    // 4 · Engineer — the drop test
    { rung: 4, id: "kq_drop", emoji: "🔧", name: "The drop-test report", run: async (rt, api) => {
        const s = who(rt, ["eng2", "eng1", "staff1"]);
        const q = await three(rt, api, s, "Prototype cracked on drop 4,113. Ship date's Thursday. What goes in the report?",
            ["The truth: a bracket fix, a week late.", "\"Minor cosmetic variance.\"", "Lose the report. Thursday is Thursday."],
            { well: { costs: 300, rep: 3 }, okay: { rep: -1 }, bad: { income: 400, rep: -6, owes: 200 } });
        if (q) await api.say(s.name, q === "well" ? "A week late and it doesn't crack. I'll take it." : q === "okay" ? "Cosmetic. Sure. It's a VERY cosmetic crack." : "…The reviewers are going to drop it. They always drop it.", { person: s.person });
        return q;
    } },
    // 5 · CEO — the board
    { rung: 5, id: "kq_board", emoji: "📈", name: "The board meeting", run: async (rt, api) => {
        const b = ctx.corp && ctx.corp.books ? ctx.corp.books(KUMQUAT.id) : null;
        const s = who(rt, ["tova", "staff1", "staff2"]);
        const ask = b ? `The board's on the line. Profit this week: ${Math.round(b.profit)}. Reputation: ${Math.round(b.rep)}. What's the plan?` : "The board's on the line. What's the plan?";
        const q = await three(rt, api, s, ask,
            ["Fix the battery, keep the price. Earn it back next year.", "A new colour. Same phone.", "Raise the price and call it 'Pro'."],
            { well: { costs: 500, rep: 4 }, okay: { income: 300 }, bad: { income: 900, rep: -7 } });
        if (q) await api.say(s.name, q === "well" ? "The board is… applauding? On a call? That's new." : q === "okay" ? "They'll buy it. They always buy it." : "The Shmooze has a headline already: KUMQUAT GOUGES. Also: KUMQUAT PRO.", { person: s.person });
        return q;
    } },
];
let added = false;
export function addWorkRows() {
    if (added || !corpReady() || !ctx.corp.addWork) return false;
    for (const w of WORK) { const { rung, ...call } = w; ctx.corp.addWork(KUMQUAT.id, rung, call); }      // (from its rung up: a CEO still does the earlier work)
    added = true;
    emit("campus:work", { rows: WORK.length });
    return true;
}
on("boot", () => { addWorkRows(); });
