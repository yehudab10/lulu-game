// ─────────────────────────────────────────────────────────────────────────
//  features/missing — 🔎 WHERE IS EVERYBODY? (roadmap 119, ci/missing; the owner 2026-12-24: "have the town get increasingly aware of people
//  disappearing. Make it more of like a mystery"). Plan, lines, HOOKS: 3d/docs/next/ci-missing.md. It keeps what the TOWN knows about ctx.gone's people: one number
//  (the talk), the facts behind it, whom it suspects. The town is nosy, never grieving; nobody was hurt; every theory is wrong.
//    rules.js pure (Node test `missingrules`) · data.js every word + place · state.js her save · this: the events, the day, the talk, the paper, ctx.missing
//    THE WEEK IS EVERYBODY'S (rules.js › townStep / whoIs, from the world's date: who the town talks about, how far it has got, the lookalike, the agents; 0 messages); HERS is what
//    the town makes of her (S.talk, the facts, whom it suspects), what she found out and did. In a group only the shared half speaks.
//    street.js what stands on Avenue J at each step (the free spot, the order, Kalman, the watch, the meeting) · look.js THE LOOKALIKE
//  ctx.missing = { on, step, talk, facts(), suspects(), sheIs(), clue(what, o), calm(how, w), theory(t), paper(), letters(), line(where), debug }
//    quiet.js the Bureau looking into it, the board, and solving it
//  events missing:bureau { how } · missing:solved { id, how } · missing:step { step, was } · missing:clue { what, w, on } · missing:look { phase, how }
//  Solo; Midwood; quiet on Shabbos / Yom Tov; nothing in Dina's mode; pays twice, once ever each (rules.js › Q). `?missing=0` off; tests &enable=…missing.
// ─────────────────────────────────────────────────────────────────────────
import { on, hook } from "../../core/ctx.js";
import { HOOKS as CROWD } from "../homes/crowd.js";
import { CHAT_EXTRA } from "../react/index.js";
import * as NB from "../careers/newsboard.js";
import { SWITCH, TUNE, K, B } from "./data.js";
import { ctx, emit, saveSoon, R, L, fill, S, F, LOG, ERR, note, oops, roll, live, holy, grouped, inTown, next, shared, anybody, town, who, wday } from "./state.js";

// ── what it hears ──
function noticed(e) { if (!live()) return; const g = ctx.gone && ctx.gone.get ? ctx.gone.get(e.id) : null, f = R.gone(S, Object.assign({}, e, g || {})); if (!f) return; note("gone", { id: e.id }); saveSoon(); }
on("gone:add", e => { try { if (e && e.id) noticed(e); } catch (x) { oops("add", x); } });
on("gone:back", e => { try { if (e && live() && R.back(S, e.id, e.how)) saveSoon(); } catch (x) { oops("back", x); } });
// The other stories that lose people without ctx.gone, heard by their own events (none of them is needed here).
/** Seconds: a dinner loses a dozen; the avenue notices the first two of an evening, and that somebody came home hungry. */
let evening = [];
on("hungry:begin", () => { evening = []; });
on("hungry:gone", e => { try { if (!live() || !e || !e.id || !e.name || evening.length >= 2) return; evening.push(e.id); noticed({ id: "hungry:" + e.id, name: e.name, by: "hungry" }); } catch (x) { oops("dinner", x); } });
on("hungry:done", e => { try { if (live() && e && e.n > 0 && R.clue(S, L.feeds.dinner, { w: 1, by: "hungry" })) { saveSoon(); note("clue", { what: L.feeds.dinner }); } evening = []; } catch (x) { oops("dinner", x); } });
/** Tunkel's: ONE of them comes up the stairs, and wants a table. */
on("kugel:freed", e => { try { if (!live() || !e) return; const f = R.open(S).find(f => f.id === "kugel:" + e.id || (e.name && f.name === e.name)); if (f) R.back(S, f.id, "home"); ctx.missing.calm(L.feeds.dishes, 1); } catch (x) { oops("dishes", x); } });
/** The late Lulu (ci/latelulu): while the town thinks she's gone, it tells the stranger with the mustache all about her. */
const late = () => { try { return !!(ctx.late && ctx.late.gone); } catch (e) { return false; } };
/** An older save: people who went before the town was listening (quietly: the newest three). */
function catchUp() { if (!live() || S.v2 || !ctx.gone || !ctx.gone.all) return; S.v2 = 1; for (const g of ctx.gone.all().slice(-3)) R.gone(S, g); saveSoon(); }

// ── the day ──
const dkey = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
const stepped = was => { if (S.step !== was) note("step", { step: S.step, was }); };
let seenStep = null;
export const DAY = [];
export function newDay() { const was = S.step; R.day(S); S.mins = 0; S.dkey = dkey(); for (const f of DAY) try { f(); } catch (e) { oops("night", e); } saveSoon(); stepped(was); return S.day; }
let t5 = 0;
hook("hud", dt => {
    if ((t5 += dt || 0.016) < 5) return; const sec = t5; t5 = 0; if (!live() || ctx.paused || !/^(footRun|playing|interior)$/.test(ctx.state || "")) return;
    try { const n = town(); if (seenStep !== n) { const was = seenStep; seenStep = n; if (was != null) emit("missing:step", { step: n, was }); } if (S.dkey == null) S.dkey = dkey(); S.mins += sec / 60; if (S.step === 0 && S.talk >= R.T.up[1] && S.mins >= TUNE.wake) { R.settle(S); saveSoon(); stepped(0); } if (S.mins >= TUNE.day || (S.dkey !== dkey() && S.mins > 1)) newDay(); } catch (e) { oops("clock", e); }
});

// ── what people say ──
const EXTRA = [];
/** The town's talk of the week: the same words for everybody at the same moment. */
function talkOf(key) { const n = town(), f = who(); if (R.omenDay(wday()) && n) { const t = shared(key + "o", [K.omen, ...L.talk]); return fill(t, f); } if (n < 2) return ""; const O = L.talk.concat([L.traitQ[f.t]], n >= 3 ? L.theory : []); return fill(shared(key, O), f); }
/** What it says to HER: about people of hers, what was left behind, how they look at her. */
function hers() {
    const f = anybody(), O = []; if (S.better) { const b = S.better.how; S.better = null; saveSoon(); return fill(L.better, f, "", { b }); } if (S.solved && S.day - S.solved.d < 4 && roll() < 0.5) return fill(next("solved", B.solvedSay), S.solved);
    const c = S.facts.filter(x => x.k === "clue" && S.day - x.d < 6).pop(); if (c) O.push(["clue", [L.they.replace("{w}", c.what)]]); if (f && S.step >= 1) O.push(["mine", L.talk], ["mt" + f.t, [L.traitQ[f.t]]]); if (EXTRA.length) O.push(["extra", EXTRA]); if (R.sheIs(S) >= 2) O.push(["her", L.her], ["her", L.her]);
    for (let i = 0; i < 4 && O.length; i++) { const p = O[Math.floor(roll() * O.length) % O.length], t = fill(next(p[0], p[1]), f); if (t !== S.said.last) { S.said.last = t; saveSoon(); return t; } } return "";
}
/** One line for `where`: street · hi · door (or "": nothing to say). */
export function line(where) {
    if (!live() || holy()) return ""; if (where === "door") return doorSlow() ? next("door", L.door) : ""; if (late() && !grouped() && roll() < 0.6) return next("late", L.late); const h = grouped() || roll() < 0.45 ? "" : hers(); return h || talkOf(where) || (grouped() ? "" : hers());
}
const doorSlow = () => live() && inTown() && !holy() && (town() >= 4 || (!grouped() && R.sheIs(S) >= 2));
const talks = () => live() && !holy() && inTown() && (town() >= 2 || (R.omenDay(wday()) && town() > 0) || (!grouped() && (late() || S.step >= 1 || !!S.better || R.sheIs(S) >= 2)));
on("boot", () => {
    setTimeout(() => {
        const prev = CROWD.sayHi; CROWD.sayHi = (p, id) => { try { if (id === TUNE.town && p.look !== "kid" && talks() && roll() < TUNE.line) { const t = line("hi"); if (t) { p.chatT = Math.max(p.chatT || 0, t.length / 17); return t; } } } catch (e) { oops("hi", e); } return prev ? prev(p, id) : null; };
        const rd = ctx.hustle && ctx.hustle.radio; if (rd && rd.topical) rd.topical(st => { const id = (st && st.id) || st; if (!live() || holy() || town() < 2 || !/kvetch|talk/i.test(String(id)) || roll() > 0.3) return null; return fill(shared("radio", L.radio), who()); });
        catchUp();
    }, 80);
    try { if (ctx.react && ctx.react.addLine) ctx.react.addLine({ get line() { return line("street"); }, when: talks }); } catch (e) { oops("street", e); }          // (asked is not said: only the line itself uses a word up)
});
CHAT_EXTRA.push(d => { const w = wday(); return live() && !holy() && town() >= 2 ? [{ day: d, who: ["grossman", "feldman", "gold"][w % 3], text: fill(L.chat[w % L.chat.length], who()) }] : []; });

// ── the Shmooze ──
const fresh = () => (!grouped() && S.news && S.day - S.news.d <= 1 ? S.news : null);
/** What the paper has to say about it today: { head, by, body } | null: the week's, for everybody; what SHE did is her own copy's front page for two days. */
export function paper() {
    if (!live() || holy()) return null; const f = who(), n = fresh(), k = town(); if (!n && k < 3) return null; const list = L.paper[k] || L.paper[3];
    return { head: n ? fill(K.news[n.how], n.of) : fill(list[wday() % list.length], f), by: L.by, body: fill(L.col, (n && n.of) || f) };
}
if (NB.FRONT) NB.FRONT.unshift(() => { const p = paper(); return p && (fresh() || wday() % 2 === 0) ? { head: p.head, by: p.by, column: false } : null; });          // (every other day the front page is somebody else's)
const letters = () => { const p = paper(), A = S.letters.map(x => Object.assign({}, x)); if (p) A.push({ id: "paper:" + S.day, from: "The Avenue J Shmooze", subject: p.head, body: `${p.head}. ${p.body}` }); return A; };

ctx.missing = {
    get on() { return live(); }, /** The town's step this week (everybody's), and who it talks about. */ get step() { return live() && !holy() ? town() : 0; }, who: () => (live() ? Object.assign({}, who()) : null), get hers() { return live() ? S.step : 0; }, get talk() { return live() ? Math.round(S.talk) : 0; }, facts: () => JSON.parse(JSON.stringify(S.facts)), suspects: () => (live() ? R.suspects(S) : []), sheIs: () => (live() ? R.sheIs(S) : 0),
    clue(what, o = {}) { if (!live()) return null; const f = R.clue(S, what, o); if (!f) return null; saveSoon(); note("clue", { what }); emit("missing:clue", { what: f.what, w: f.w, on: f.on }); return Object.assign({}, f); },
    /** (features/latelulu) somebody the list doesn't have: the town noticed → the fact | null · and they walked in again. */
    heard(w) { if (!live()) return null; const f = R.gone(S, w); if (f) { note("gone", { id: w.id }); saveSoon(); } return f; }, home(id, how) { if (live() && R.back(S, id, how)) saveSoon(); },
    calm(how, w = 1) { if (!live()) return 0; const was = S.step; R.calm(S, how, w); R.settle(S, false); saveSoon(); stepped(was); return S.talk; },
    theory(t) { if (typeof t === "string" && t.trim() && !EXTRA.includes(t)) EXTRA.push(t.trim().slice(0, 160)); }, paper, letters, line,
    /** This week's three theories, the same for everybody (all wrong) → [{ by, text }]: for a page on her computer. */ theories: () => { if (!live() || holy() || town() < 3) return []; const w = who().w, by = ["Mrs. B., Avenue J", "A man in line", "Nobody, but I live here"]; return by.map((b, i) => ({ by: b, text: fill(L.theory[(w * 5 + i * 5) % L.theory.length], who()) })); },
    /** Seconds longer a front door takes to open (homes' knock). */ doorWait: () => (doorSlow() ? 1.4 : 0),
    debug: { S, F, R, LOG, SWITCH, TUNE, newDay, err: () => ERR.last, reset() { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, R.blank()); S.v2 = 1; saveSoon(); },
        days(n = 1) { for (let i = 0; i < n; i++) newDay(); return S.step; },
        /** The world's day on which the town is at `k` (for a page or a film). */ dayAt(k, look = 0) { let d = wday(); for (let i = 0; i < 80; i++) { const x = d - (((d - 3) % 7) + 7) % 7 + i; if (R.townStep(x) === k && (!look || R.lookDay(x))) return x; } return d; },
        /** Stage a moment for a page or a film: small · talk · paper · watch · meeting · look · omen. */
        stage(what) { const k = { small: 1, talk: 2, paper: 3, watch: 4, meeting: 5, look: 3, omen: 0 }[what]; F.wday = k ? ctx.missing.debug.dayAt(k, what === "look") : ctx.missing.debug.dayAt(5) - 0; if (!k) while (!R.omenDay(F.wday)) F.wday--; S.meet = S.zev = 0; if (what === "look") S.look = null; saveSoon(); return town(); } },
};
