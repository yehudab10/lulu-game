// features/secretary/doors.js — 🗂️ MORE SECRETARIES AT DOORS (roadmap 66, ci/scandal part 2). Each is a PERSON in the way
// with a character (data.js › DOORS: leak = loyal ↔ leaky, sharp = sloppy ↔ sharp), an official road and a crooked one that
// can go wrong (golden rule 14). Their rows join the person's own ONE menu (rule 13) through the owner's small hook:
//   • MR. GORNISHT at the Fairness Commission's window (features/wallst › rooms.js CLERK_ROWS): 🗞️ his drawer about CEOs
//     (a leaky one → features/scandal › learn) · 👀 the file on the counter (he's sloppy: he rarely notices) · and, while she
//     has a listing ban (features/finance › commission.banned), 📝 an appeal (form 7-B: in a few played days it's cut in
//     half) or 📂 "the bottom of the pile" (a price, its odds said, growing with use: the ban is gone — or BRIBING A PUBLIC
//     SERVANT + her name in the paper through power's door).
//   • THE RECEPTIONISTS at every company's front desk (features/corporate › DESK_EXTRA; Shaindy, Chavi, Gitty, Raizy — the
//     companies' own people, wrapped, never replaced): 🗞️ / 👀 the boss's way, and 📅 a meeting with the boss — his next
//     opening in a day or two, or 🌷 tulips for her vase today (a gamble: it comes out as a story about HER). The meeting: if
//     she works there, a good word toward her next title (careers' points); if not, he'll keep her in mind.
// Shut on Shabbos / Yom Tov. Her patience: what she's said today, she's said (people's patience — not a counter).
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { CLERK_ROWS } from "../wallst/rooms.js";
import { DESK_EXTRA } from "../corporate/index.js";
import { addSp } from "../careers/engine.js";
import { dayIndex } from "../finance/rules.js";
import { DOORS, DOOR_LINES as DL } from "./data.js";

const SEC = () => (ctx.secretary && ctx.secretary.debug) || {};
const S = () => SEC().S || {};
const FORCE = () => SEC().FORCE || {};
const live = () => !!(ctx.secretary && ctx.secretary.on);
const roll = () => (FORCE().roll != null ? FORCE().roll : Math.random());
function holy() {
    if (FORCE().holy != null) return !!FORCE().holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
const herName = () => { try { return (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"; } catch (e) { return "Lulu"; } };
const pick = a => a[Math.floor(Math.random() * a.length)];
const h01 = k => { let h = 2166136261; for (const c of String(k)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const oddsWords = p => (p >= 0.75 ? "3 in 4 you get caught" : p >= 0.5 ? "1 in 2 you get caught" : p >= 0.33 ? "1 in 3 you get caught" : p >= 0.2 ? "1 in 4 you get caught" : "1 in 5 you get caught");
/** …and AUNT FRUMIE, the Don's, is frumie.js. */
export const DR = { log: [] };
const log = (ev, d = {}) => { DR.log.push(Object.assign({ ev, t: Date.now() }, d)); if (DR.log.length > 40) DR.log.shift(); };
/** Door state in the secretary's save (made on first use). */
function D() {
    const s = S();
    if (!s.doors || typeof s.doors !== "object") s.doors = {};
    const d = s.doors;
    for (const k of ["meet", "spilled", "cold", "uses"]) if (!d[k] || typeof d[k] !== "object") d[k] = {};
    if (d.day !== s.played) { d.day = s.played; d.spilled = {}; d.cold = {}; }        // (a new played day: her patience is back)
    return d;
}
const crookOdds = (cfg, n) => Math.min(cfg.cap, cfg.p + cfg.grow * Math.max(0, n | 0));
/** A story about HER through power's door (her standing drops there; the scandal engine runs it). */
function storyHer(head) {
    try { if (ctx.power && ctx.power.on && ctx.power.scandal) return ctx.power.scandal({ who: "lulu", size: 1, src: "secretary", head }); } catch (e) { /* */ }
    try { if (ctx.scandal && ctx.scandal.open) return ctx.scandal.open({ who: "lulu", size: 1, src: "secretary", head }); } catch (e) { /* */ }
    return null;
}

// ── the two rows every door has: what she says (a leaky one talks), what's on the counter (a sharp one notices) ──
async function talk(say, id, name, leak, of) {
    const d = D();
    if (d.cold[id]) return say(DL.cold(name));
    if (d.spilled[id]) return say(DL.said(name));
    if (!(roll() < leak)) return say(pick(DL.loyal(name)));
    const h = ctx.scandal && ctx.scandal.learn ? ctx.scandal.learn(of, "secretary") : null;
    if (!h) return say(DL.dry(name));
    d.spilled[id] = 1; saveSoon();
    log("spill", { id, key: h.key }); emit("secretary:spill", { door: id, key: h.key });
    return say(DL.spill(name, h.what));
}
async function peek(say, id, name, sharp, of, caught) {
    const d = D();
    if (d.cold[id]) return say(DL.cold(name));
    if (roll() < sharp * 0.75) {
        d.cold[id] = 1; saveSoon();
        log("caught", { id });
        try { if (ctx.react && ctx.react.did) ctx.react.did("secretary:peek", { crooked: 1, trusted: -1 }, [], "trade"); } catch (e) { /* */ }
        if (caught) caught();
        return say(DL.peekCaught(name));
    }
    const h = ctx.scandal && ctx.scandal.learn ? ctx.scandal.learn(of, "file") : null;
    log("peek", { id, key: h ? h.key : "" });
    return say(h ? `${DL.peekOk} ${h.what}.` : DL.dry(name));
}

// ════ MR. GORNISHT — the Fairness Commission's window ════
const G = DOORS.gornisht;
const gOf = () => G.of[Math.floor(h01(`gornisht:${S().played | 0}`) * G.of.length)];
/** Her listing ban (the Commission's own record) → the live object | null. */
function banNow() {
    const C = ctx.finance && ctx.finance.commission;
    if (!C || !C.banned) return null;
    try {
        let b = C.banned();
        if (!b && ctx.ipo && ctx.ipo.listing) { const m = ctx.ipo.listing(); const t = m && (m.ticker || m.t); if (t) b = C.banned(t); }
        return b || null;
    } catch (e) { return null; }
}
const gWait = () => G.appeal.wait[0] + Math.floor(h01(`appeal:${Math.floor((S().played | 0) / 7)}`) * (G.appeal.wait[1] - G.appeal.wait[0] + 1));
CLERK_ROWS.push(rt => {
    if (!live()) return [];
    const say = t => rt.say(G.name, t, { emoji: "🪟", color: "#6f6f60", person: rt.byId.clerk });
    if (holy()) return [];
    const rows = [
        { label: DL.talk, run: async () => { await talk(say, "gornisht", G.name, G.leak, gOf()); return true; } },
        { label: DL.peek, run: async () => { await peek(say, "gornisht", G.name, G.sharp, gOf()); return true; } },
    ];
    const ban = banNow();
    if (ban) {
        const d = D();
        rows.push({ label: DL.gAppeal, run: async () => { await appeal(rt, say, ban); return true; } });
        rows.push({ label: DL.gPile(G.pile.price, oddsWords(crookOdds(G.pile, d.uses.pile))), run: async () => { await pile(rt, say, ban); return false; } });
    }
    return rows;
});
async function appeal(rt, say, ban) {
    const d = D(), p = S().played | 0;
    if (d.appeal && d.appeal.until === ban.until) {
        const left = d.appeal.day - p;
        if (left > 0) return say(DL.gWaiting(left));
        const today = dayIndex(Date.now());
        ban.until = today + Math.max(0, Math.ceil((ban.until - today) * G.appeal.cut));
        d.appeal = null; saveSoon();
        log("appealCut", { until: ban.until }); emit("secretary:door", { door: "gornisht", how: "appeal" });
        return say(DL.gCut);
    }
    const w = gWait();
    await say(DL.gAppealAsk(w));
    const i = await rt.choose(G.name, "Well?", DL.gAppealOpts, { emoji: "🪟", color: "#6f6f60", person: rt.byId.clerk });
    if (i !== 0) return;
    d.appeal = { day: p + w, until: ban.until }; saveSoon();
    log("appeal", { day: d.appeal.day });
    return say(DL.gFiled(w));
}
async function pile(rt, say, ban) {
    const d = D(), p = crookOdds(G.pile, d.uses.pile);
    await say(DL.gPileAsk(G.pile.price, oddsWords(p)));
    const i = await rt.choose(G.name, "Well?", DL.gPileOpts, { emoji: "🪟", color: "#6f6f60", person: rt.byId.clerk });
    if (i !== 0) return;
    if ((wallet.coins | 0) < G.pile.price || !wallet.spend(G.pile.price)) return say(`Mr. Gornisht: "${G.pile.price}. Under the cooler. You don't have ${G.pile.price}."`);
    d.uses.pile = (d.uses.pile | 0) + 1;
    const out = roll() < p;
    saveSoon();
    log("pile", { out }); emit("secretary:door", { door: "gornisht", how: "pile", out });
    if (!out) { ban.until = dayIndex(Date.now()); d.appeal = null; saveSoon(); return say(DL.gPileOk); }
    try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(G.pile.charge); } catch (e) { /* */ }
    storyHer(DL.gPileHead(herName().toUpperCase()));
    return say(DL.gPileBad);
}

// ════ THE RECEPTIONISTS — every company's front desk ════
const RC = DOORS.recep;
const BOSS = { aba: "gelt", nebech: "plotkin", shtark: "shtark", paving: "feldstein" };
const rWait = co => RC.wait[0] + Math.floor(h01(`boss:${co}:${Math.floor((S().played | 0) / 7)}`) * (RC.wait[1] - RC.wait[0] + 1));
const bossName = co => { try { const c = ctx.corp.company(co); return (c && (Array.isArray(c.boss) ? c.boss[0] : c.boss)) || "the boss"; } catch (e) { return "the boss"; } };
const worksAt = co => { try { const j = ctx.corp && ctx.corp.job ? ctx.corp.job() : null; return !!(j && j.co === co && j.rung < 5); } catch (e) { return false; } };
DESK_EXTRA.push((co, rt, who, o) => {
    const P = RC[co];
    if (!live() || !P || !BOSS[co] || holy()) return [];
    const say = t => rt.say(who, t, o), d = D(), m = d.meet[co], b = bossName(co);
    const ready = m && m.day <= (S().played | 0);
    return [
        { label: ready ? DL.rMeetNow(b) : DL.rMeet(b), run: async () => { await meet(rt, say, co, P, who, o); return true; } },
        { label: DL.talk, run: async () => { await talk(say, "recep:" + co, P.name, P.leak, BOSS[co]); return true; } },
        { label: DL.peek, run: async () => { await peek(say, "recep:" + co, P.name, P.sharp, BOSS[co]); return true; } },
    ];
});
async function meet(rt, say, co, P, who, o) {
    const d = D(), m = d.meet[co], p = S().played | 0, b = bossName(co);
    if (m) {
        if (m.day > p) return say(DL.rNotYet(P.name, m.day - p));
        return audience(say, co, b);
    }
    const w = rWait(co), odds = crookOdds(RC.flowers, d.uses.flowers);
    await say(DL.rAsk(P.name, b, w, RC.flowers.price));
    const i = await rt.choose(who, "Well?", DL.rOpts(w, RC.flowers.price, oddsWords(odds)), o);
    if (i === 0) { d.meet[co] = { day: p + w }; saveSoon(); log("book", { co, day: p + w }); return say(DL.rBooked(P.name, w)); }
    if (i !== 1) return;
    if ((wallet.coins | 0) < RC.flowers.price || !wallet.spend(RC.flowers.price)) return say(`${P.name}: "Tulips cost money. Real money. Not compliments."`);
    d.uses.flowers = (d.uses.flowers | 0) + 1;
    const out = roll() < odds;
    saveSoon();
    log("tulips", { co, out }); emit("secretary:door", { door: "recep", co, how: "tulips", out });
    await say(DL.rTulips(P.name));
    if (out) storyHer(DL.rTulipsHead(herName().toUpperCase()));
    return audience(say, co, b);
}
async function audience(say, co, b) {
    const d = D();
    delete d.meet[co]; saveSoon();
    const u = ctx.scandal && ctx.scandal.under ? ctx.scandal.under(BOSS[co]) : "";
    if (u) return say(u);
    emit("secretary:door", { door: "recep", co, how: "met" });
    if (worksAt(co)) {
        try { addSp("corp", RC.word); } catch (e) { /* */ }
        log("word", { co });
        return say(DL.rWord(b, RC.word));
    }
    try { if (ctx.react && ctx.react.did) ctx.react.did("secretary:met", { trusted: 1 }, [], "trade"); } catch (e) { /* */ }
    log("hi", { co });
    return say(DL.rHi(b));
}
/** For the next door (frumie.js): the same patience, dice, odds and stories. */
export const kit = { D, S, live, holy, roll, pick, h01, oddsWords, crookOdds, storyHer, log, herName };
export const doorsDebug = { DR, D: () => D(), banNow, gOf, worksAt };
