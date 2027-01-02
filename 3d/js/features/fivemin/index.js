// features/fivemin/index.js — STORY MODE: its title, its run, the way in and out (engine.md). Only storymode.html loads this; the regular game's side is door.js.
import { ctx, on, setState, addMenuItem, registerState } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import { pause } from "../../core/screens.js";
import { saveSoon } from "../../core/save.js";
import { lighten } from "../../core/kept.js";
import { gamePage } from "../../core/far.js";
import { S, facts, begin, again, aside, back, borrow, mark, season, seasonOf, turnTo, FIRST, SOUP, soup, curb } from "./state.js";
import { Run, whereIs } from "./run.js";
import * as stage from "./stage.js";
import * as talk from "./talk.js";
import { tower } from "./tower.js";
import { CH1 } from "./ch1.js";
import { wanted, start } from "./try.js";
import { finish } from "./door.js";
import "./held.js";
import { soon } from "./ahead.js";
import { again as anew, reload, renew, resumes, script, afresh } from "./loading.js";
borrow();
const CH = { 1: CH1 }, LATER = { 2: () => import("./ch2.js"), 3: () => import("./ch3.js"), 4: () => import("./ch4.js"), 5: () => import("./ch5.js"), 6: () => import("./ch6.js"), 7: () => import("./ch7.js"), 8: () => import("./ch8.js"), 9: () => import("./ch9.js"), 10: () => import("./ch10.js"), 11: () => import("./ch11.js"), 12: () => import("./ch12.js"), 13: () => import("./ch13.js") };      // (a chapter comes when she gets there)
let OPEN = 13;      // (the last chapter there is. Whoever wants to look further: &open=14)
{ const n = +new URLSearchParams(location.search).get("open"); if (LATER[n]) OPEN = n; }
const LAST = 6;      // (season one is over after this one: the regular game is told how, door.js › finish)
const JOINS = new Set([3]);      // (3.1 is 2.6's last picture)
const chapter = async n => { if (!CH[n]) { const m = await anew(LATER[n]); stage.extend(m); CH[n] = m["CH" + n]; } return CH[n]; };
let run = null;
const api = { get chapter() { return CH[S.ch] || CH1; }, setup: stage.setup, act: stage.act, cond: stage.cond, over, lost };
/** Play from where she is (or a beat by name). dark: it's black already, and stays black until the first picture. */
export function play(beat = S.beat, dark = false) {
    stop(dark); const n = S.ch, mine = turn; if (!CH[n] && LATER[n]) return chapter(n).then(() => { if (S.ch === n && !run && mine === turn) play(beat, dark); }, e => { if (S.ch === n && !run && mine === turn) lost(e); });
    const c = CH[S.ch] || CH1; if (!CH[S.ch]) begin(1); run = new Run(c, api); stage.world.run = run; run.play(beat || c.beats[0].id, true);
}
/** Something she needs here didn't come, not the third time either (loading.js). It stays dark, the page loads itself again and goes on right here; if that has happened already: the first page, and a line that says so. What she has done is all kept. */
let sorry = false, coming = false, stale = false;      // (stale: a script has failed on this page)
async function lost(e) { console.warn("[story] didn't come:", S.ch, S.beat, e); if (script(e)) stale = true; stop(true); stage.fade(1, 0); const mine = turn; if (await reload(S.ch, S.beat, () => mine === turn) || mine !== turn) return; coming = false; sorry = true; setState("title"); }
/** From the first page. Where a script has failed, the page is loaded anew first, or it would fail again; it's always her who asked for it, so that's no circle. */
async function onward() { if (!stale) return play(); H.hideScreen(); stage.fade(1, 0); if (await renew(S.ch, S.beat)) return; stage.fade(0, 0); sorry = true; page(); }
/** (which time she begins: a chapter still on its way when she goes back to the first page doesn't begin there by itself) */
let turn = 0;
function stop(dark = false) { turn++; if (run) run.stop(); run = stage.world.run = null; stage.clear(dark); }
/** A chapter is over: into the next one, by way of the dark. After the last scene there is: the dark, and then the first page. */
async function over(n) {
    const mine = run, more = n < OPEN && seasonOf(n + 1) === seasonOf(n);      /* (a season ends on the first page, and the next one begins there) */ if (!S.done.includes(n)) S.done.push(n); if (n === LAST) finish(facts().went); if (more && JOINS.has(n + 1)) return joined(n + 1, mine); S.after = more ? null : [n, mine.beat.id]; if (!more) S.kept = null; S.beat = ""; S.ch = more ? n + 1 : 0; saveSoon(); let bad = null;
    await Promise.all([stage.rest(), more ? chapter(n + 1).catch(e => { bad = e; }) : 0]); if (run !== mine) return;      // (she went to the first page meanwhile)
    if (bad) return lost(bad);
    if (more) return void play("", true); setState("title"); stage.fade(1, 0); lighten(ctx.renderer, 10); stage.fade(0, 1.8);
}
/** The next one begins on this one's last picture: nothing is cleared away, and its first beat takes over the place she's in (the beat's `enter`). Written down first, so that a reload comes back here and not to the last scene. */
async function joined(n, mine) { let c; try { c = await chapter(n); } catch (e) { if (run === mine) { mark(n, ""); lost(e); } return; } if (run !== mine) return; mark(n, c.beats[0].id); mine.stop(); run = new Run(c, api); stage.world.run = run; run.play(c.beats[0].id, false); }
/** She had played as far as there was, and since then there's more: she goes on there. */
async function further() {
    if (S.ch || !(S.after || S.done.length)) return false; const [n, id] = S.after || [Math.max(...S.done), null]; let b = null; if (id) { const c = await chapter(n), i = whereIs(c, id), next = i < 0 || c.beats[i].id === id ? i + 1 : i /* (that scene is gone: the one in its place she hasn't seen) */, last = c.upto ? whereIs(c, c.upto) : c.beats.length - 1; b = i < 0 || next > last ? null : c.beats[next]; }
    if (S.ch || !b && (n >= OPEN || seasonOf(n + 1) !== seasonOf(n))) return false; S.ch = b ? n : n + 1; S.beat = b ? b.id : ""; S.after = null; saveSoon(); return true;
}
const door = () => { location.href = gamePage(new URLSearchParams(location.search).has("storymode") ? "?storymode=1" : ""); };

// ── the title: three buttons on a dark road ──
const T0 = ctx.states.title;
registerState("title", Object.assign({}, T0, {
    enter() {
        if (wanted) { T0.enter(); return void start(door); } if (coming || S.ch && resumes(S.ch, S.beat)) { T0.enter(); stage.fade(1, 0); if (!coming) setTimeout(() => { if (ctx.state === "title" && coming) play(S.beat, true); }, 0); coming = true; return; }      /* (loaded again by itself: straight on) */
        if ((S.ch || S.after && S.after[0]) > OPEN && season() > seasonOf(OPEN)) turnTo(1);      // (a season that's closed on this page: her place in it stays)
        if (S.kept && S.ch <= FIRST[season()] && !S.beat) back(); ctx.atmos.debug.freeze(false); ctx.atmos.debug.weather("clear", 1); T0.enter(); page(); further().then(y => { if (y && ctx.state === "title") page(); }).catch(() => 0);
    },
    exit(to) { if (to !== "title") coming = false; document.body.classList.remove("title-mode"); H.hideScreen(); },
}));
/** What she gets when she presses the big button: her own place in it, or the beginning (other: in the other season · at: [chapter, beat], if it leads right there). */
const hers = async (other, at) => { if (at) return ((await chapter(at[0])).beats.find(b => b.id === at[1]) || {}).from || {}; if (!other && newer()) return {}; /* (where, further() is finding out) */ const q = other ? S.at && S.at[other] || {} : S, c = await chapter(q.ch || FIRST[other || season()]), i = q.ch && q.beat ? whereIs(c, q.beat) : 0; return c.beats[Math.max(0, i)].from || {}; };
/** There's more since she was here: that's certain from the numbers alone (where exactly she goes on, further() finds out, and it may have to fetch a chapter for it). */
const newer = () => { const n = S.after ? S.after[0] : Math.max(0, ...S.done); return !S.ch && n > 0 && n < OPEN && seasonOf(n + 1) === seasonOf(n); };
const midway = () => S.ch > FIRST[season()] || S.ch > 0 && !!S.beat || newer(), ended = () => S.done.length > 0 && !midway();
/** THE FIRST PAGE KNOWS WHICH SEASON IS NEXT FOR HER: that's the big button, and the other season is a quiet one under it. Season one until she has played it to its end; then season two.
 *  In the middle of a season it's "Go on", whichever season it is; only whoever has looked into season two without ever having finished season one, and is still in its first chapter, gets season one first.
 *  Season two is over and there's still soup: back to the curb is what's next then, the big one; only whoever never finished season one still gets that first, and the curb right below it. */
const quiet = "alt sm-less", NAME = { 1: "Season one", 2: "Season two" };
function page() {
    H.hideScreen(); const on_ = midway(), sad = sorry; sorry = false; afresh(); const two = OPEN >= FIRST[2], now = season(), B = [], had1 = S.done.includes(FIRST[2] - 1), over1 = now === 1 && had1, there = soup() && OPEN >= SOUP[0], peek = two && now === 2 && !had1 && !S.done.some(d => seasonOf(d) === 2) && S.ch <= FIRST[2];
    const other = { label: NAME[3 - now], action: () => { turnTo(3 - now); further().catch(() => 0).then(() => (S.ch ? onward() : page())); } }, first = two && (peek || !on_ && (now === 1 ? had1 : !had1)), put = (b, cls = quiet) => B.push({ ...b, cls: B.length ? cls : "" });
    if (first) put(other);
    if (on_) put({ label: peek ? NAME[2] : "Go on", action: () => (S.ch ? onward() : further().catch(() => { sorry = true; }).then(() => (S.ch ? onward() : page()))) }, peek ? quiet : "alt"); if (on_ && aside()) put({ label: "Back to where you were", action: () => { back(); further().catch(() => 0).then(() => (S.ch ? onward() : page())); } }, "alt");
    if (there) put({ label: "Back to the curb", action: () => { curb(); onward(); } }, "alt");          /* (season two is over, and there's still soup: that's where it goes on for her, once season one is behind her too) */
    if (!(peek && on_)) put({ label: on_ ? "From the beginning" : !two ? (ended() ? "Play it again" : "Begin") : NAME[now] + (ended() ? " again" : ""), action: () => { again(); onward(); } }); if (two && !first) put(other); B.push({ label: "Back to the game", cls: "ghost", action: door });
    H.showScreen(`<h2 class="sm-t">Story Mode</h2>${sad ? `<p class="sm-s">The connection dropped. Go on when you're ready.</p>` : ended() ? `<p class="sm-s">${there ? "There's still soup." : over1 ? "That was season one." : "That's as far as it goes for now."}${two && over1 || there ? "" : " When there's more, it goes on from here."}</p>` : two && on_ && S.ch && !peek ? `<p class="sm-s">${NAME[now]}, chapter ${S.ch - FIRST[now] + 1}</p>` : ""}`, B, { cls: "sm-title" }); soon(() => hers(first ? 3 - now : 0, there && !first ? SOUP : null));
}
addMenuItem("pause", { id: "title", order: 90, group: "exit", label: () => `${icon("home")} Story Mode's first page`, action: () => { ctx.paused = false; H.hideScreen(); setState("title"); } });
addMenuItem("pause", { id: "restart", visible: () => false, label: "", action() { } });
on("state", ({ to }) => { if (to === "title" && !coming) stop(); });
/** After the last scene there is, it's evening on the first page, too. */
const EVENING = 0.492; for (const k of ["titleClock", "titleLook"]) { const was = ctx.atmos[k]; ctx.atmos[k] = () => (ended() ? EVENING : was ? was() : null); }
/** Whoever finished it before the ledger knew of endings: it's written down when the page opens. (Where she was at its end: put aside, or in the season that isn't on.) */
function finished() { if (!S.done.includes(LAST)) return; const one = S.at && S.at[1], q = [S.kept, S, one && one.kept, one].find(q => q && q.facts && q.facts.went); finish(q && q.facts.went); }
on("boot", () => { finished(); stage.hushWorld(); document.body.classList.add("storymode"); });
ctx.five = { S, facts, lost, play, begin, stop, stage, talk, tower, get run() { return run; }, set open(n) { OPEN = n; } };      // (open: only the tests look further than the players)
