// ─────────────────────────────────────────────────────────────────────────
//  features/bossnap — 💤 THE BOSS WON'T WAKE UP (roadmap 115, ci/drlulu; the owner 2026-12-24: "10. Lol also could be good").
//  He hasn't slept in four days; he says so, and he's out, snoring, and he's fine. In the elevator: the biggest meeting of the company's life. Lulu sits down behind him with her
//  arms in his sleeves and a lampshade on her head, and what she makes him say is what the company does (ctx.corp.effect: the books; never a coin of it hers, never a tip).
//    words.js every word · rules.js the arithmetic, pure · play.js the scene: the arms, the table, the elevator
//  The three offices of features/corporate with a boss who's a "he" (Gold Star, Nebech Mutual, Feldstein Paving), each every four real days or so: he has to have been up that long. For two: duo.js. Not in
//  Dina's mode; the offices are shut on Shabbos / Yom Tov. `?bossnap=0` off. Event bossnap:done { co, how, picks, dinner } · stat bossNaps
//  ctx.bossnap = { on, sponsor (the company whose name is on the napkins, or null), debug { S, T, N, start(rt, co) } }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import "../corporate/index.js";
import { store, saveSoon } from "../../core/save.js";
import { BOSS, L } from "./words.js";
import * as R from "./rules.js";
import { play, N } from "./play.js";
import * as DUO from "./duo.js";
import * as CARRY from "./carry.js";
import { V as SEEN } from "./seen.js";

const OFF = /^(0|off)$/.test(new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("bossnap") || "");
/** co → { day, n, how, picks } · dinner: who put their name on the napkins · letter: what he says when he has read it: { co, day, good } */
export const S = store("bossnap", { co: {}, dinner: "", letter: null }); if (!S.co || typeof S.co !== "object") S.co = {};
const today = () => { try { return ctx.realestate.today(); } catch (e) { return Math.floor(Date.now() / 864e5); } };
export const live = () => !OFF && ctx.enabled("bossnap") && !!(ctx.corp && ctx.corp.on) && !(ctx.G && (ctx.G.mode === "dina" || ctx.G.tutorial)) && !(ctx.party && ctx.party.active && !(ctx.group && ctx.group.roaming));
export const asleep = co => live() && !!BOSS[co] && R.due(S.co[co], today());
export function finish(co, how, picks, dinner) {
    const was = S.co[co] || {}, fx = R.sum(picks); S.co[co] = { day: today(), n: (was.n | 0) + 1, how, good: R.good(fx) >= 0 ? 1 : 0 };
    if (how !== "caught") { ctx.corp.effect(co, fx, "the big meeting"); if (dinner) S.dinner = co; S.letter = { co, day: today(), good: R.good(fx) >= 150 ? 1 : 0 }; } else ctx.corp.effect(co, { rep: -9 }, "the lamp"); saveSoon();
}
on("interior:enter", e => { if (!e || e.id !== "corpOffice" || !live()) return; const rt = current(); if (rt) try { arrive(rt); } catch (x) { console.error("[bossnap]", x); } });
/** Is she here because a friend asked her to be a voice? (Her own turn with this boss isn't touched.) */
const helper = co => { const q = DUO.asked(co); return !!q && q.by !== ctx.party.uid; };
DUO.bind(() => (N.mode === "chair" && !N.on && N.rt && !N.rt.disposed ? N.co : ""));
/** The friend's side starts by itself when the one who asked sits down behind him. */
const W = { rt: null, co: "", t: 0 }; export function watch(rt, co) { W.rt = rt; W.co = co; }
hook("hud", dt => {
    const q = W.rt; if (!q || (W.t -= dt) > 0) return; W.t = 0.3; if (q.disposed || ctx.state !== "interior") { if (q.disposed) W.rt = null; return; }
    const a = DUO.asked(W.co); if (!a || a.by === ctx.party.uid || q.busy || q.mode || N.on || ctx.dialogOpen || q.data.napOver) return; const s = ctx.party.peer(a.uid)?.x?.bn; if (!Array.isArray(s) || s[0] !== ctx.party.uid || s[1] !== W.co) return;
    W.rt = null; q.busy = true; play(q, W.co, { S, finish, duo: { role: "voice", uid: a.uid } }).catch(e => console.error("[bossnap] voice", e)).finally(() => { q.busy = false; });
});
export function arrive(rt) {
    const co = rt.data.co; if (rt.disposed || rt.data.nap || !live() || !BOSS[co] || !(asleep(co) || helper(co)) || (!helper(co) && ctx.corp.job()?.rung >= 5)) return; rt.data.nap = true; N.prepare(rt, co);
    if (helper(co)) { watch(rt, co); return; }
    rt.hot({ id: "bossnap", x: 3.55, z: 4.0, r: 1.35, enabled: () => !rt.data.napOver && N.mode !== "seen", label: `💤 ${BOSS[co].name}`, action: r => { const a = DUO.asked(co); return play(r, co, { S, finish, duo: a && a.by === ctx.party.uid && DUO.near(a.uid, co) ? { role: "arms", uid: a.uid } : null }); } });
}
/** What he thinks of it when he has read the papers: a day later, from himself. */
let t = 0; on("town:enter", () => { t = 0; });
export function letter() { const q = S.letter; if (!q || !live() || today() <= q.day) return; const B = BOSS[q.co]; S.letter = null; saveSoon(); try { ctx.phone.text({ from: `💼 ${B.name}`, emoji: "💼", color: "#37474F", thread: "bossnap:" + q.co, title: B.name, need: true, dur: 5, msg: q.good ? L.good : L.bad }); } catch (e) { /* no phone */ } }
on("town:enter", () => setTimeout(letter, 9000));
ctx.bossnap = { get on() { return live(); }, get sponsor() { return S.dinner ? ctx.corp.company(S.dinner)?.name || null : null; }, debug: { S, R, N, L, BOSS, DUO, CARRY, SEEN, asleep, arrive, letter, play: (rt, co) => play(rt, co, { S, finish }) } };
