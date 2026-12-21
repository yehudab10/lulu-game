// features/secretary/work.js — 🗂️ LULU AS THE SECRETARY (roadmap 66 on roadmap 72's ladder: corporate's FRONT DESK rung).
// Two pieces of played work added to every company's front desk through corporate's own door — ctx.corp.addWork(co, 1,
// { run }) — so they come up in a normal shift beside the phone, the door and the calendar (corporate's work.js stages
// them; pay, ranks and the shift's count are corporate's + careers'). What she sees on the desk is LEVERAGE:
//   📂 THE BOSS'S FILE — file it unread (trusted: the boss's nod, react trusted, a "well" toward the next rung) · keep a copy
//      (features/scandal › learn: the 🗞️ notice — Yenta / the rival / hush money / keep it; a listed company: stocks.know,
//      so trading on it is finance's insider trading) · ring the number on the sticky note (the rival's man buys it NOW —
//      scandal's "rival" gamble, its odds said)
//   ✉️ THE VISITOR WITH AN ENVELOPE — the honest slot · the envelope + straight in (corporate's own crooked "kick": its heat,
//      clawback, BRIBERY on file — no second money rule) · coffee while she asks
import { ctx, on } from "../../core/ctx.js";
import { LINES as SL } from "../scandal/data.js";

/** The boss of each company and the official he is in features/scandal (dirt lives there). */
export const BOSSES = { aba: "gelt", nebech: "plotkin", shtark: "shtark", paving: "feldstein" };
export const WORK = {
    file: {
        id: "sec_file", kind: "door", emoji: "📂", name: "The boss's file",
        ask: () => "(On his way out:) \"File this. The blue cabinet. Don't — you know. Don't.\"",
        opts: [
            { t: "📎 File it. Don't read it.", q: "well", say: b => `${b} comes back for his hat and sees the cabinet shut. A nod. From him, that's a medal.` },
            { t: "📄 Read it — and keep a copy", q: "okay", say: () => "The copier is loud. Nobody looks up. Nobody ever looks up here." },
            { t: "📞 Ring the number on the sticky note", q: "bad", say: () => "\"Who is this? …Oh. OH. Yes. I'll buy whatever's in that folder.\"" },
        ],
    },
    door: {
        id: "sec_envelope", kind: "door", emoji: "✉️", name: "The visitor with an envelope",
        who: "a man in a very shiny suit",
        ask: b => `"I need five minutes with ${b}. No appointment. I have, eh, a letter of introduction." (The letter is an envelope. It's thick.)`,
        opts: [
            { t: "📅 'He's free Thursday at four.'", q: "well", say: () => "\"Thursday. Thursday is very far.\" He takes the card. He keeps the envelope." },
            { t: "✉️ Take the envelope, wave him in", q: "bad", crook: "kick", say: () => "(The envelope disappears into your drawer. He disappears into the corner office.)" },
            { t: "☕ Coffee, and a seat while you ask", q: "okay", say: () => "\"Coffee. Lovely. I'll wait.\" He waits. Loudly." },
        ],
    },
};

const bossName = co => { try { return (ctx.corp.company(co) || {}).boss || "the boss"; } catch (e) { return "the boss"; } };
const pickQ = (opts, f) => (f ? opts.findIndex(o => o.q === f || (f === "crook" && (o.crook || o.q === "bad"))) : -1);

async function fileRun(rt, api) {
    const W = WORK.file, co = api.co, who = BOSSES[co], b = bossName(co);
    const labels = W.opts.map(o => o.t).concat(["Not now"]);
    let i = pickQ(W.opts, api.force);
    if (i < 0) i = await api.choose(b, W.ask(b), labels, { emoji: W.emoji });
    if (i < 0 || i >= W.opts.length) return null;
    const o = W.opts[i];
    if (!api.force) await api.say(b, o.say(b), { emoji: W.emoji });
    const S = ctx.scandal;
    if (o.q === "well") {
        try { ctx.react && ctx.react.did && ctx.react.did("secretary:filed", { trusted: 1 }, [], "trade"); } catch (e) { /* */ }
        api.effect({ rep: 1 }, "sec:filed");
    } else if (S && S.on && who) {
        const h = S.learn(who, "job");
        if (h && o.q === "bad") {
            const r = S.use(h.key, "rival");
            if (r && r.line && !api.force) await api.say("📞", r.line, { emoji: "📞" });
        } else if (h && !api.force) await api.say("Lulu", `"${h.what}." …Huh.`, { emoji: "📄" });
        else if (!h && !api.force) await api.say("Lulu", "Lunch receipts. A coupon. Nothing anyone would print.", { emoji: "📄" });
    }
    return o.q;
}
async function doorRun(rt, api) {
    const W = WORK.door, co = api.co, b = bossName(co);
    let i = pickQ(W.opts, api.force);
    if (i < 0) i = await api.choose(W.who, W.ask(b), W.opts.map(o => o.t).concat(["Not now"]), { emoji: W.emoji });
    if (i < 0 || i >= W.opts.length) return null;
    const o = W.opts[i];
    if (!api.force) await api.say(W.who, o.say(), { emoji: W.emoji });
    if (o.q === "well") api.effect({ rep: 1 }, "sec:door");
    if (o.crook) {
        const res = api.crooked(o.crook);
        if (res && res.line && !api.force) await api.say(res.who || b, res.line, { emoji: "🗂️" });
    }
    return o.q;
}
/** Plug both pieces into every company's front desk (rung 1 — the secretary's — and rung 2 still answers the door). */
export function plug() {
    const C = ctx.corp;
    if (!C || !C.addWork || !C.companies) return 0;
    let n = 0;
    for (const c of C.companies()) {
        const co = c.id || c;
        if (!BOSSES[co]) continue;
        if (C.addWork(co, 1, { id: WORK.file.id, kind: WORK.file.kind, emoji: WORK.file.emoji, name: WORK.file.name, max: 2, run: fileRun })) n++;
        if (C.addWork(co, 1, { id: WORK.door.id, kind: WORK.door.kind, emoji: WORK.door.emoji, name: WORK.door.name, max: 2, run: doorRun })) n++;
    }
    return n;
}
export const DBG = { fileRun, doorRun, SL };
