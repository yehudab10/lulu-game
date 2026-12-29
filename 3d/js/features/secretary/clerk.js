// features/secretary/clerk.js — 🗂️ THE COURTHOUSE CLERK as the judge's secretary (roadmap 66 slice 5, ci/scandal).
// The clerk at the courthouse's window (features/places' own person — never replaced) is the person between Lulu and the
// bench. Her rows join careers' desk menu when a careers role wraps the window (desks.js › EXTRA: the lawyer, the judge),
// else her own small menu with "Something else" → what the window did before.
//   🗞️ "How's the judge?" — a leaky clerk gives away dirt on Judge Pfeffer (features/scandal › learn)
//   📂 "Could a page go missing?" — rugelach + an envelope (a sink, its odds said, growing with use): at her NEXT hearing
//      (alone in the dock, two charges or more) page four is gone — law's own court hook (court.js › EVENT_HOOKS, drop: 1:
//      the lightest charge leaves the sheet). Decided when she pays: found → the judge finds the page in the clerk's drawer:
//      BRIBING A PUBLIC SERVANT on her file (federal — features/fedprison's tag) and her name in the paper (power's door).
import { restWord } from "../seasons/restword.js";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { EVENT_HOOKS } from "../law/court.js";
import { EXTRA as DESK_EXTRA } from "../careers/desks.js";

export const CLERK = {
    name: "The Clerk", leak: 0.45,
    page: { price: 150, p: 0.3, grow: 0.15, cap: 0.85, charge: "BRIBING A PUBLIC SERVANT (A MISSING PAGE)" },
    rows: { talk: "🗞️ \"How's the judge?\"", page: n => `📂 "Could a page go missing?" · ${n}`, other: "Something else", nah: "Not now" },
    loyal: ["\"The judge is fine. The judge is always fine. Next.\"", "\"I stamp. I don't talk. Mostly I stamp.\""],
    spill: w => `The clerk, behind the glass, very low: "You didn't hear it from me — ${w}."`,
    said: "\"I've said too much already. I'm a clerk, not a radio.\"",
    pageAsk: (n, odds) => `The clerk looks left. Looks right. "Rugelach. And something under the rugelach — ${n}. Next time you're in front of the judge, page four of your file has… wandered off. No promises. Pages talk. ${odds}."`,
    pageOpts: ["📂 Slide it under the glass", "Not now"],
    pageDone: "\"What rugelach? I don't see any rugelach.\" (She is eating the rugelach.)",
    pageHeld: "\"It's arranged. Page four is very nervous. Go get arrested — I mean, don't. But if.\"",
    broke: n => `"Rugelach AND ${n}. You have neither."`,
    get shabbos() { return restWord("\"Shabbos. The court is closed. Even the pages rest.\""); },
    // her hearing (law's court event)
    gone: [
        { who: "BAILIFF", p: "bailiff", text: "Your honor — the file. Page four is… not here." },
        { who: "JUDGE", p: "judge", text: d => (d ? `No page four, no ${d}. That count is DROPPED. The rest stands. Somebody find me a stapler.` : "No page four. Noted. The court is VERY annoyed about page four.") },
    ],
    found: [
        { who: "BAILIFF", p: "bailiff", text: "Your honor — page four. It was in the clerk's drawer. Under a rugelach." },
        { who: "JUDGE", p: "judge", text: () => "A RUGELACH. In my court. The clerk is suspended. And YOU — that's a new charge. Bribing a public servant. With PASTRY." },
    ],
};
const S = () => (ctx.secretary && ctx.secretary.debug && ctx.secretary.debug.S) || {};
const pick = a => a[Math.floor(Math.random() * a.length)];
const odds = () => Math.min(CLERK.page.cap, CLERK.page.p + CLERK.page.grow * Math.max(0, S().pages | 0));
const oddsWords = p => (p >= 0.75 ? "3 in 4 you get caught" : p >= 0.5 ? "1 in 2 you get caught" : p >= 0.33 ? "1 in 3 you get caught" : p >= 0.25 ? "1 in 4 you get caught" : "1 in 5 you get caught");

/** The clerk's rows (rule 13: she asks). env = { live, holy, roll } from secretary/index.js. */
export function rows(rt, env) {
    if (!env.live()) return [];
    const o = { emoji: "🗂️", person: rt.byId.clerk || null, color: "#7E57C2" };
    const sh = fn => async r => { if (env.holy()) { await r.say(CLERK.name, CLERK.shabbos, o); return; } return fn(r, o, env); };
    return [{ label: CLERK.rows.talk, run: sh(talk) }, { label: CLERK.rows.page(CLERK.page.price), run: sh(page) }];
}
async function talk(rt, o, env) {
    const s = S();
    if (s.clerkSaid === s.played) { await rt.say(CLERK.name, CLERK.said, o); return; }
    if (!(env.roll() < CLERK.leak)) { await rt.say(CLERK.name, pick(CLERK.loyal), o); return; }
    const h = ctx.scandal && ctx.scandal.learn ? ctx.scandal.learn("pfeffer", "clerk") : null;
    if (!h) { await rt.say(CLERK.name, "\"Nothing. The judge has been boring. Suspiciously boring.\"", o); return; }
    s.clerkSaid = s.played; saveSoon();
    emit("secretary:spill", { town: "court", key: h.key });
    await rt.say(CLERK.name, CLERK.spill(h.what), o);
}
async function page(rt, o, env) {
    const s = S();
    if (s.page && !s.page.used) { await rt.say(CLERK.name, CLERK.pageHeld, o); return; }
    const p = odds();
    await rt.say(CLERK.name, CLERK.pageAsk(CLERK.page.price, oddsWords(p)), o);
    const i = await rt.choose(CLERK.name, "Well?", CLERK.pageOpts, o);
    if (i !== 0) return;
    if ((wallet.coins | 0) < CLERK.page.price || !wallet.spend(CLERK.page.price)) { await rt.say(CLERK.name, CLERK.broke(CLERK.page.price), o); return; }
    s.page = { found: env.roll() < p, used: false, at: s.played };          // (decided now: a reload can't re-roll it)
    s.pages = (s.pages | 0) + 1; saveSoon();
    emit("secretary:page", { found: s.page.found });
    await rt.say(CLERK.name, CLERK.pageDone, o);
}

// ── her hearing: law's own court asks (one event; alone in the dock; it only drops when two or more are on the sheet) ──
EVENT_HOOKS.unshift((court, info) => {          // (at the front: purpose3court reads Heshy's as the last one; this is null unless a page was bought)
    const s = S(), P = s.page;
    if (!P || P.used || !info || !info.solo || !(ctx.secretary && ctx.secretary.on)) return null;
    if (P.found) {
        return { id: "clerkFound", nudge: "hurt", lines: CLERK.found, played() {
            P.used = true; saveSoon();
            try { ctx.law && ctx.law.addWarrant && ctx.law.addWarrant(CLERK.page.charge); } catch (e) { /* */ }
            try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ size: 2, src: "clerk", head: `RUGELACH IN COURTROOM 2B: ${((ctx.player && ctx.player.name && ctx.player.name()) || "LULU").toUpperCase()}'S MISSING PAGE FOUND UNDER A PASTRY` }); } catch (e) { /* */ }
            emit("secretary:page", { phase: "found" });
        } };
    }
    return { id: "clerkPage", nudge: "help", drop: 1, lines: CLERK.gone, played(d) { P.used = true; saveSoon(); emit("secretary:page", { phase: "gone", dropped: d || null }); } };
});

/** Wrap the window when no careers role does (careers' desk shows these rows itself through EXTRA). */
export function plug(env) {
    DESK_EXTRA.push({ hot: "clerk", room: "courthouse", rows: rt => rows(rt, env) });
    on("interior:enter", e => {
        if (!e || e.id !== "courthouse" || !env.live()) return;
        const rt = current();
        const h = rt && rt.hots && rt.hots.find(x => x.id === "clerk");
        if (!h || h._careers || h._secretary) return;
        const prev = h.action;
        h._secretary = true;
        h.action = async r => {
            if (h._careers || !env.live()) return prev(r);
            const R = rows(r, env), o = { emoji: "🗂️", person: r.byId.clerk || null, color: "#7E57C2" };
            const i = await r.choose(CLERK.name, "\"Window two. What do you need?\"", R.map(x => x.label).concat([CLERK.rows.other, CLERK.rows.nah]), o);
            if (i >= 0 && i < R.length) return R[i].run(r);
            if (i === R.length) return prev(r);
        };
    });
}
export const CLERK_DBG = { CLERK, odds, EVENT_HOOKS };
