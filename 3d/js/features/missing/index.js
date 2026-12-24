// ─────────────────────────────────────────────────────────────────────────
//  features/missing — 🔎 WHERE IS EVERYBODY? (roadmap 119, ci/missing; the owner 2026-12-24: "have the town get increasingly aware of people
//  disappearing. Make it more of like a mystery"). Plan, lines, HOOKS: 3d/docs/next/ci-missing.md. It keeps what the TOWN knows about ctx.gone's people: one number
//  (the talk), the facts behind it, whom it suspects. The town is nosy, never grieving; nobody was hurt; every theory is wrong.
//    rules.js pure (Node test `missingrules`) · data.js every word + place · state.js her save · this: the events, the day, the talk, the paper, ctx.missing
//    street.js what stands on Avenue J at each step (the chair, the order, Kalman, the watch, the meeting) · look.js THE LOOKALIKE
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
import { ctx, emit, saveSoon, R, L, fill, S, F, LOG, ERR, note, oops, roll, live, holy, solo, inTown, next, anybody } from "./state.js";

// ── what it hears ──
function noticed(e) { if (!live()) return; const g = ctx.gone && ctx.gone.get ? ctx.gone.get(e.id) : null, f = R.gone(S, Object.assign({}, e, g || {})); if (!f) return; note("gone", { id: e.id }); saveSoon(); }
on("gone:add", e => { try { if (e && e.id) noticed(e); } catch (x) { oops("add", x); } });
on("gone:back", e => { try { if (e && live() && R.back(S, e.id, e.how)) saveSoon(); } catch (x) { oops("back", x); } });
/** An older save: people who went before the town was listening (quietly: the newest three). */
function catchUp() { if (!live() || S.v2 || !ctx.gone || !ctx.gone.all) return; S.v2 = 1; for (const g of ctx.gone.all().slice(-3)) R.gone(S, g); saveSoon(); }

// ── the day ──
const dkey = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
const stepped = was => { if (S.step === was) return; note("step", { step: S.step, was }); emit("missing:step", { step: S.step, was }); if (S.step === 5) S.meet = 0; };
export const DAY = [];                                          // (look.js: what happens to him overnight)
export function newDay() { const was = S.step; R.day(S); S.mins = 0; S.dkey = dkey(); for (const f of DAY) try { f(); } catch (e) { oops("night", e); } saveSoon(); stepped(was); return S.day; }
let t5 = 0;
hook("hud", dt => {
    if ((t5 += dt || 0.016) < 5) return; const sec = t5; t5 = 0; if (!live() || ctx.paused || !/^(footRun|playing|interior)$/.test(ctx.state || "")) return;
    try { if (S.dkey == null) S.dkey = dkey(); S.mins += sec / 60; if (S.step === 0 && S.talk >= R.T.up[1] && S.mins >= TUNE.wake) { R.settle(S); saveSoon(); stepped(0); } if (S.mins >= TUNE.day || (S.dkey !== dkey() && S.mins > 1)) newDay(); } catch (e) { oops("clock", e); }
});

// ── what people say ──
const EXTRA = [];
/** One line for `where`: street · hi · door · chat (or "": nothing to say). */
export function line(where) {
    if (!live() || !solo() || holy() || !(S.facts.length || S.solved)) return ""; const f = anybody(), O = [], put = (k, l, w = 1) => { for (let i = 0; i < w; i++) O.push([k, l]); };
    if (where === "door") return S.step >= 4 ? next("door", L.door) : "";
    if (S.omen && f) { S.omen = 0; saveSoon(); const o = S.facts.find(x => x.id === (S.look && S.look.of.id)) || f; return fill(K.omen, o); }       // (he's coming: said once, and she can know it)
    if (S.better) { const b = S.better.how; S.better = null; saveSoon(); return fill(L.better, f, "", { b }); }
    if (S.step < 2 && !(S.solved && S.day - S.solved.d < 4)) return ""; if (f) { put("talk", L.talk, 2); put("tr" + f.t, [L.traitQ[f.t]]); } if (S.solved && S.day - S.solved.d < 4) return fill(next("solved", B.solvedSay), S.solved); const c = S.facts.filter(x => x.k === "clue" && S.day - x.d < 6).pop();
    if (c) put("clue", [L.they.replace("{w}", c.what)], 2); if (S.step >= 3) put("theory", L.theory.concat(EXTRA), 4); if (R.sheIs(S) >= 2) put("her", L.her, 2);
    let t = ""; for (let i = 0; i < 4; i++) { const p = O[Math.floor(roll() * O.length) % O.length]; if (!p) return ""; t = fill(next(p[0], p[1]), f); if (t !== S.said.last) break; } S.said.last = t; saveSoon(); return t;
}
on("boot", () => {
    setTimeout(() => {
        const prev = CROWD.sayHi; CROWD.sayHi = (p, town) => { try { if (town === TUNE.town && p.look !== "kid" && (S.omen || S.solved || S.step >= 2) && roll() < TUNE.line + S.step * 0.04) { const t = line("hi"); if (t) { p.chatT = Math.max(p.chatT || 0, t.length / 17); return t; } } } catch (e) { oops("hi", e); } return prev ? prev(p, town) : null; };
        const rd = ctx.hustle && ctx.hustle.radio; if (rd && rd.topical) rd.topical(st => { const id = (st && st.id) || st; if (S.step < 2 || !live() || !solo() || !/kvetch|talk/i.test(String(id)) || roll() > 0.3) return null; const f = anybody(); return f ? fill(next("radio", L.radio), f) : null; });
        catchUp();
    }, 80);
    try { if (ctx.react && ctx.react.addLine) ctx.react.addLine({ get line() { return line("street"); }, when: () => live() && solo() && !holy() && inTown() && !!S.facts.length && !!(S.omen || S.step >= 2 || (S.solved && S.day - S.solved.d < 4)) }); } catch (e) { oops("street", e); }          // (asked is not said: only the line itself uses a word up)
});
CHAT_EXTRA.push(d => { const f = R.open(S)[0]; return live() && f && S.step >= 2 ? [{ day: d, who: ["grossman", "feldman", "gold"][S.day % 3], text: fill(L.chat[S.day % L.chat.length], f) }] : []; });

// ── the Shmooze ──
/** What the paper has to say about it today: { head, by, body } | null. What the lookalike did is news for two days. */
export function paper() {
    if (!live() || holy()) return null; const f = R.open(S)[0], n = S.news && S.day - S.news.d <= 1 ? S.news : null; if (!n && (S.step < 3 || !f)) return null; const of = f || (n && n.of), list = L.paper[S.step] || L.paper[3];
    return { head: n ? fill(K.news[n.how], n.of) : fill(list[S.day % list.length], of), by: L.by, body: fill(L.col, of || {}) };
}
if (NB.FRONT) NB.FRONT.unshift(() => { const p = paper(); return p && ((S.news && S.day - S.news.d <= 1) || S.day % 2 === 0) ? { head: p.head, by: p.by, column: false } : null; });          // (every other day the front page is somebody else's)
const letters = () => { const p = paper(), A = S.letters.map(x => Object.assign({}, x)); if (p) A.push({ id: "paper:" + S.day, from: "The Avenue J Shmooze", subject: p.head, body: p.body }); return A; };

ctx.missing = {
    get on() { return live(); }, get step() { return live() ? S.step : 0; }, get talk() { return live() ? Math.round(S.talk) : 0; }, facts: () => JSON.parse(JSON.stringify(S.facts)), suspects: () => (live() ? R.suspects(S) : []), sheIs: () => (live() ? R.sheIs(S) : 0),
    clue(what, o = {}) { if (!live()) return null; const f = R.clue(S, what, o); if (!f) return null; saveSoon(); note("clue", { what }); emit("missing:clue", { what: f.what, w: f.w, on: f.on }); return Object.assign({}, f); },
    calm(how, w = 1) { if (!live()) return 0; const was = S.step; R.calm(S, how, w); R.settle(S, false); saveSoon(); stepped(was); return S.talk; },
    theory(t) { if (typeof t === "string" && t.trim() && !EXTRA.includes(t)) EXTRA.push(t.trim().slice(0, 160)); }, paper, letters, line,
    /** Seconds longer a front door takes to open (homes' knock). */ doorWait: () => (live() && solo() && inTown() && S.step >= 4 ? 1.4 : 0),
    debug: { S, F, R, LOG, SWITCH, TUNE, newDay, err: () => ERR.last, reset() { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, R.blank()); S.v2 = 1; saveSoon(); },
        days(n = 1) { for (let i = 0; i < n; i++) newDay(); return S.step; },
        /** Stage a moment for a page or a film: small · talk · paper · watch · meeting · look. */
        stage(what) { if (!R.open(S).length && ctx.gone) ctx.gone.add({ id: "stage:herschel", name: "Herschel Pomerantz", key: "npcMan", colors: { Top: "#8E24AA", Hair: "#5D4037" }, by: "stage", place: "tlv-corn" }); const k = { small: 1, talk: 2, paper: 3, watch: 4, meeting: 5, look: 1 }[what] || 1, was = S.step; S.talk = R.T.up[k] + 6; S.step = k; S.meet = 0; if (what === "look") { S.look = null; S.looks = []; S.lookDay = -99; S.day += 2; ctx.missing.debug.come(); } saveSoon(); stepped(was); return S.step; } },
};
