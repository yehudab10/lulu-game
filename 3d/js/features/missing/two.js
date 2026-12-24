// features/missing/two.js — 👯 TWO OF THEM FIND OUT: one asks Kalman, the other watches his face. He answers every question with the same straight voice; only somebody standing where his hands are
// can see when he's fibbing, and she has to say so. Each right call is a clue for BOTH (street.js + quiet.js: the same three of four), and each tells Kalman herself: nobody uses up the other's.
// Offered from 👯 › Missions (ctx.group.invitable). Nothing is typed or sent but small numbers in my party state: x.mz = [key, round, question | verdict]. Whether it's a fib comes from the shared seed.
// The friend is gone in the middle: whoever stays goes on alone and guesses.
import { on } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { AT, WHO, D2 } from "./data.js";
import { ctx, emit, saveSoon, R, S, fill, note, oops, live, out, inTown, me, dist, at, town, who } from "./state.js";
import { V } from "./street.js";

export const P2 = { on: false, key: "", role: "", friend: "", seed: 0, round: 0, right: 0, wait: 0, err: "" };
export const fib = (seed, r, q) => (R.hash(`${seed}:${r}:${q}`) >>> 3) % 2 === 1;
const kal = () => V.ppl.kalman || V.ppl.m_kalman || null, sleep = ms => new Promise(r => setTimeout(r, ms));
const put = (r, v) => { try { ctx.party.setX("mz", r == null ? null : [P2.key, r, v]); } catch (e) { /* no group */ } };
/** What the friend has said for round r: a number, or null (not yet) — undefined: she's gone. */
function got(r) { const p = ctx.party; if (!p || !p.active || !p.members().includes(P2.friend)) return undefined; const q = p.peer(P2.friend), x = q && q.x && q.x.mz; return Array.isArray(x) && x[0] === P2.key && x[1] === r && Number.isInteger(x[2]) ? x[2] : null; }
async function until(r, max) { for (let t = 0; t < max * 5; t++) { const v = got(r); if (v !== null) return v; if (!P2.on) return undefined; await sleep(200); } return undefined; }
export const why = () => (!live() ? "This is off right now." : !out() || town() < 1 ? "Nobody's out on Avenue J right now." : !inTown() || !me() ? "Walk over to Avenue J first." : P2.on ? "You're already asking." : "");
let CH = null;
function chip(t) { if (!t) { if (CH) { CH.textContent = ""; CH.classList.add("hidden"); } return; } if (!CH || !CH.isConnected) { CH = document.createElement("div"); CH.className = "day-chip"; H.hudSlot("left").appendChild(CH); } CH.classList.remove("hidden"); CH.textContent = t; H.objective(CH, { prio: H.OBJ.errand + 1, id: "missingtwo", icon: "🔎", badge: false, label: t, at: () => (kal() && kal().pos) || at(town() >= 5 ? AT.meet : AT.kalman) }); }
const K_ = t => say("Kalman", fill(t, who()), { emoji: WHO.kalman.emoji, color: WHO.kalman.color, person: kal() && kal().p });
const near = () => { const m = me(), k = kal(); return !!(m && k && k.p && inTown() && dist(m, k.pos) < 6); };

function start({ members, me: my, by, seed }) { if (P2.on) return; const f = members.find(u => u !== my); if (!f) return; Object.assign(P2, { on: true, key: (seed >>> 0).toString(36), role: my === by ? "ask" : "watch", friend: f, seed, round: 0, right: 0 }); play().catch(e => { P2.err = String((e && e.stack) || e).slice(0, 400); oops("two", e); }).finally(stop); }
function stop() { if (!P2.on) return; P2.on = false; V.busy = false; chip(""); setTimeout(() => { if (!P2.on) put(null); }, 4000); note("two", { right: P2.right, role: P2.role }); emit("missing:two", { right: P2.right }); }
async function play() {
    chip(D2.goal[P2.role]); put(-1, 0); for (let t = 0; !near() || V.busy || ctx.dialogOpen; t++) { if (!P2.on || !live() || t > 900) return; await sleep(200); } V.busy = true; put(-1, 1); chip("");
    { const v = got(-1); if (v !== 1) { chip(D2.wait); for (let t = 0; t < 600; t++) { const w = got(-1); if (w === undefined || w === 1 || got(0) != null || !P2.on || !near()) break; await sleep(200); } chip(""); } }
    await say("Lulu", D2.brief[P2.role], { emoji: "🔎", color: "#E91E63", auto: 6 });
    for (let r = 0; r < 3 && P2.on; r++) { P2.round = r; if (!near()) return; const ok = P2.role === "ask" ? await askRound(r) : await watchRound(r); if (ok == null) return; if (ok) { P2.right++; const f = who(), k = ["stool", "mail", "chair", "kalman"].find(x => !(S.truth && S.truth.id === f.id && S.truth.have.includes(x))); if (k && R.learn(S, k, f)) { saveSoon(); note("truth", { k, two: 1 }); } } const a = kal(); if (a) a.act(ok ? "nod" : "laugh"); await K_(ok ? D2.yes[r % D2.yes.length] : D2.no[r % D2.no.length]); }
    if (P2.on) await say("Lulu", R.canTell(S, who()) ? D2.know : D2.some, { emoji: "🔎", color: "#E91E63" });
}
async function askRound(r) {
    const left = D2.qs, i = await choose("Kalman", D2.ask[r], left.map(x => fill(x.q, who())), { emoji: WHO.kalman.emoji, color: WHO.kalman.color, person: kal() && kal().p }); if (i < 0) return null; const real = fib(P2.seed, r, i); put(r, i); P2.q = i; await K_(left[i].a); const f = got(r); chip(f === null ? D2.look : ""); let v = f === null ? await until(r, 30) : f; chip("");
    if (v === undefined) { const g = await choose("Kalman", D2.alone, D2.call, { emoji: WHO.kalman.emoji, color: WHO.kalman.color }); if (g < 0) return null; v = g; } else await say("Lulu", D2.said[v === 1 ? 1 : 0], { emoji: "👀", color: "#E91E63" }); P2.last = v; return (v === 1) === real;
}
async function watchRound(r) {
    chip(D2.watch); const q = await until(r, 60); chip(""); if (q === undefined || q < 0 || q >= D2.qs.length) { await say("Lulu", D2.left, { emoji: "🤷", color: "#E91E63" }); return null; } P2.q = q; const real = fib(P2.seed, r, q), a = kal(), tell = real ? D2.fib[(r + q) % D2.fib.length] : D2.true[(r + q) % D2.true.length]; if (a) a.act(real ? "fiddle" : "nod");
    const g = await choose("Kalman", `${fill(D2.qs[q].a, who())} ${tell}`, D2.call, { emoji: WHO.kalman.emoji, color: WHO.kalman.color, person: a && a.p }); if (g < 0) { put(r, 0); return !real; } put(r, g); P2.last = g; return (g === 1) === real;
}
on("boot", () => { const reg = () => { if (ctx.group && ctx.group.invitable) ctx.group.invitable({ id: "missing.two", icon: "🔎", title: "Where is everybody?", blurb: "One of you asks Kalman, the other watches his face.", max: 2, canStart: why, start }); }; reg(); Object.assign(ctx.missing.debug, { P2, two: { start, stop, why, fib } }); });
on("town:leave", stop); on("title", stop);
