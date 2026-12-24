// ─────────────────────────────────────────────────────────────────────────
//  features/bigjobs — 💼 SOMEBODY HAS A VERY BIG PROBLEM (roadmap 104, ci/bigjobs; the owner 2026-12-23: "increase more potential for more money
//  else where"). About once a played week a person comes up to Lulu on the street with one enormous silly contract. She does it with her own
//  hands, 12–25 minutes, in steps; how well it goes is the pay. Plan + hand-over: 3d/docs/next/ci-bigjobs.md.
//    data.js words + places · rules.js the maths, pure (supply, pay, the three players) · state.js her save, the played day, the line, the end
//    street.js who comes up to her, people at places, ✋ · room.js in and out, the beat, the lens · music.js the piano's song
//    🎹 piano.js + tow.js + stairs.js · 👩‍🏫 teachers.js · 📄 pages.js + printer.js · 🥘 wedding.js + serve.js
//  ctx.bigjobs = { on, job, offer, done, debug } · events bigjobs:start { id } · bigjobs:done { id, g (flop | so | good | great), q, n, who, … } · bigjobs:drop
//  Never by itself: she says yes to a person. Nothing in Dina's mode, on Shabbos / Yom Tov, abroad. `?bigjobs=0` off; tests: &enable=…bigjobs.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import { SWITCH, JOBS, L } from "./data.js";
import * as R from "./rules.js";
import { S, F, LOG, err, live, holy, line, pin, PIN, finish, drop, begin, newDay, offerNow, askOf, oops, saveSoon, inTown } from "./state.js";
import * as Street from "./street.js";
import * as Piano from "./piano.js";
import * as Teachers from "./teachers.js";
import * as Pages from "./pages.js";
import { PX } from "./printer.js";
import * as Wedding from "./wedding.js";
import { SV } from "./serve.js";
import "./stairs.js";
import { RT } from "./room.js";
import { ST } from "./stairs.js";
import { T as TOW } from "./tow.js";

/** Each job: { start(job), tick(dt), clear(), wire() } */
export const PARTS = { piano: Piano, teachers: Teachers, pages: Pages, wedding: Wedding };
for (const id in PARTS) Street.STARTS[id] = PARTS[id].start;

on("boot", () => {
    if (!SWITCH.on) return; Street.boot(); for (const id in PARTS) PARTS[id].wire(); let t = 0, was = "";
    hook("hud", dt => {
        if ((t -= dt || 0.016) > 0) return; t = 0.2;
        try {
            const id = live() && S.job && !holy() ? S.job.id : ""; if (was && was !== id) { PARTS[was].clear(); line(""); pin(null); } was = id;          // (Shabbos, Yom Tov: everybody has gone home; it keeps)
            if (id && PARTS[id]) PARTS[id].tick(0.2);
        } catch (e) { oops("job", e); }
    });
    hook("prerender", dt => { const p = live() && S.job && PARTS[S.job.id]; if (p && p.frame && !holy()) try { p.frame(Math.min(0.05, dt || 0.016)); } catch (e) { oops("frame", e); } });
    // (the job she's on, from anywhere: what's next, and a way to give it back)
    try {
        ctx.phone.add({ kind: "notice", id: "bigjob", visible: () => live() && !!S.job, row() { const j = S.job, w = askOf(j.id, j.ed); return { icon: JOBS[j.id].emoji, color: w.color, title: w.name + ": " + JOBS[j.id].name.toLowerCase(), sub: holy() ? L.row.holy : L.row.sub }; },
            render(el, api) { const j = S.job; el.textContent = ""; if (!j) return; const p = document.createElement("p"); p.textContent = document.querySelector(".bj-chip") ? document.querySelector(".bj-chip").dataset.t || "" : ""; const b = document.createElement("button"); b.className = "btn alt"; b.textContent = "Give the job back"; b.onclick = () => { drop(); if (api && api.back) api.back(); }; el.append(p, b); } });
    } catch (e) { /* no phone */ }
});
/** Is she AT it? (one activity at a time: a robbery at the pizza shop took the goal line while the car was backing up to the piano.) With the job itself, or within
 *  110 m of where it goes on; a job she has only said yes to doesn't quiet the whole world for a week. */
const PROG = { j: null, k: "", t: -1e9 }, FRESH = 240;          // (s: she has just done a piece of it and is on her way to the next one, however far)
function atIt() {
    const j = live() && !holy() && S.job; if (!j || !(ctx.state === "playing" || ctx.state === "footRun")) return false;
    if (j.step === "tow") return ctx.state === "playing" && !!TOW.g;          // (at the wheel with it behind her)
    if (j.id === "teachers" && j.step === "find" && inTown("coney")) return true;          // (all over Coney with a line of teachers behind her: four pickpockets in a quarter of an hour, each with the goal line)
    const at = j.step + Object.keys(j.t || {}).length + Object.keys(j.got || {}).length + (j.have || []).length; if (PROG.j !== j) { PROG.j = j; PROG.k = at; PROG.t = -1e9; } if (at !== PROG.k) { PROG.k = at; PROG.t = ctx.time; } if (ctx.time - PROG.t < FRESH) return true;          // (a step she MADE: having said yes, or a game just loaded, is only carrying it around)
    const p = ctx.state === "footRun" && ctx.foot && ctx.foot.pos ? ctx.foot.pos : ctx.car && ctx.car.pos; if (!p) return false;
    const q = (j.id === "pages" && j.step === "chase" && Pages.W.point) || (ctx.pins && ctx.pins.target && ctx.pins.target(PIN)); return !!q && Number.isFinite(q.x) && Math.hypot(q.x - p.x, q.z - p.z) < 110;
}
ctx.addActivity("bigjob", atIt);

on("title", () => { for (const id in PARTS) try { PARTS[id].clear(); } catch (e) { /* */ } });

ctx.bigjobs = {
    get on() { return live(); }, get job() { return S.job; }, get offer() { return S.offer; }, get done() { return S.done; },
    debug: { atIt, S, F, LOG, R, RT, ST, PX, SV, TOW, Street, PARTS, JOBS, A: Street.A, SWITCH, holy, newDay, offerNow, begin, finish, drop, saveSoon, err: () => err.last,
        /** Tests + pictures: she has said yes to job `id`. */
        take(id, ed = 0) { S.job = null; S.offer = null; const j = begin(id, ed); PARTS[id].start(j); return j; },
        days(n = 1) { for (let i = 0; i < n; i++) newDay((S.day == null ? 0 : S.day) + 1); return S.played; } },
};
