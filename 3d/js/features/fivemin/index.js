// features/fivemin/index.js — STORY MODE: its title, its run, the way in and out (engine.md). Only storymode.html loads this; the regular game's side is door.js.
import { ctx, on, setState, addMenuItem, registerState } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { icon } from "../../core/icons.js";
import { pause } from "../../core/screens.js";
import { saveSoon } from "../../core/save.js";
import { S, facts, begin, borrow } from "./state.js";
import { Run } from "./run.js";
import * as stage from "./stage.js";
import * as talk from "./talk.js";
import { tower } from "./tower.js";
import { CH1 } from "./ch1.js";
borrow();
const CH = { 1: CH1 }, LATER = { 2: () => import("./ch2.js").then(m => { stage.extend(m); return m.CH2; }) };      // (a chapter comes when she gets there)
const OPEN = 1;      // (the last chapter that follows by itself; the next is still being built: begin(2) in a test)
let run = null;
const api = { get chapter() { return CH[S.ch] || CH1; }, setup: stage.setup, act: stage.act, cond: stage.cond, over };
/** Play from where she is (or a beat by name). */
export function play(beat = S.beat) {
    stop(); const n = S.ch; if (!CH[n] && LATER[n]) return LATER[n]().then(c => { CH[n] = c; if (S.ch === n && !run) play(beat); }, e => { console.error("[story] chapter", n, e); setState("title"); });
    const c = CH[S.ch] || CH1; if (!CH[S.ch]) begin(1); run = new Run(c, api); stage.world.run = run; run.play(beat || c.beats[0].id, true);
}
function stop() { if (run) run.stop(); run = stage.world.run = null; stage.clear(); }
function over(n) { if (!S.done.includes(n)) S.done.push(n); S.beat = ""; S.ch = n < OPEN ? n + 1 : 0; saveSoon(); setState("title"); }
const door = () => { location.href = new URLSearchParams(location.search).has("storymode") ? "./?storymode=1" : "./"; };

// ── the title: three buttons on a dark road ──
const T0 = ctx.states.title;
registerState("title", Object.assign({}, T0, {
    enter() {
        T0.enter(); H.hideScreen(); const on_ = S.ch > 0 && !!S.beat, B = [];
        if (on_) B.push({ label: "Go on", action: () => play() }); B.push({ label: on_ ? "From the beginning" : "Begin", cls: on_ ? "alt" : "", action: () => { begin(1); play(); } }); B.push({ label: "Back to the game", cls: "ghost", action: door });
        H.showScreen(`<h2 class="sm-t">Story Mode</h2>${S.done.length && !on_ ? '<p class="sm-s">That\'s as far as it goes for now.</p>' : ""}`, B, { cls: "sm-title" });
    },
    exit() { document.body.classList.remove("title-mode"); H.hideScreen(); },
}));
addMenuItem("pause", { id: "title", order: 90, group: "exit", label: () => `${icon("home")} Story Mode's first page`, action: () => { ctx.paused = false; H.hideScreen(); setState("title"); } });
addMenuItem("pause", { id: "restart", visible: () => false, label: "", action() { } });
on("state", ({ to }) => { if (to === "title") stop(); });
on("boot", () => { stage.hushWorld(); document.body.classList.add("storymode"); });
ctx.five = { S, facts, play, begin, stop, stage, talk, tower, get run() { return run; } };
