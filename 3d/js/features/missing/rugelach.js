// features/missing/rugelach.js — 🥐 ONE PARTICULAR RUGELACH. Every Friday somebody phones the bakery and wants one rugelach sent far away: not any rugelach, THAT one. It's this week's somebody (rules.js › whoIs), homesick
// for one thing only. Tzirel from the bakery stands outside with the tray and can't work out which. Lulu listens to the voice and picks it off the tray by hand (three things are true of only one of the nine), then writes the
// box: a kind nobody can read anything into, or the name, out loud. Sent right, a postcard comes back the next played day (ctx.missing.letters(): her computer's mailbox; Tzirel reads it to her too).
// The tray, the voice and Tzirel are the same for everybody that Friday; what Lulu sent is her own.
import { on, hook, css } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { Kit } from "../decor/props.js";
import { RU } from "./data.js";
import { ctx, emit, saveSoon, R, S, fill, note, oops, out, inTown, me, free, dist, at, next, shared, town, who, wday } from "./state.js";
import { Somebody } from "./street.js";
import { DAY } from "./index.js";

export const Y = { a: null, busy: false, card: null, sayT: 4, err: "" };
const friday = () => out() && town() > 0 && R.weekOf(wday()).d === 5, sent = () => S.rug && S.rug.w === who().w;
const run = fn => { if (Y.busy) return; Y.busy = true; Promise.resolve().then(fn).catch(e => { Y.err = Y.err || String((e && e.stack) || e).slice(0, 400); oops("rugelach", e); shut(-1); }).finally(() => { Y.busy = false; }); };

css("missing-rug", `.mr-w { width: min(460px, 100%); margin: 0 auto; } .mr { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 12px; border-radius: 14px; background: #B0BEC5; box-shadow: inset 0 0 0 5px #90A4AE; } .mr button { border: 0; border-radius: 10px; background: #ECEFF1; padding: 4px; min-height: 58px; cursor: pointer; } .mr button svg { display: block; width: 100%; height: auto; max-height: 96px; } .mr button:focus-visible, .mr button.focus { outline: 3px solid #EC407A; outline-offset: 1px; } .mr-say { margin: 0 4px 10px; font-weight: 600; text-align: center; } .mr-say b { display: block; margin-bottom: 4px; }
@media (orientation: portrait) { #screen .card.mr-card { display: block; } .mr-card .menu { margin-top: 8px; } } @media (max-height: 480px) { .mr { gap: 5px; padding: 7px; } .mr button { min-height: 44px; } .mr button svg { max-height: 11vh; } .mr-say { margin-bottom: 5px; font-size: 13px; } }`);
/** One rugelach: dark or golden, curling left or right, with sugar or without. */
export function pastry(o) { const c = o.dark ? ["#6B3E1D", "#4A2810"] : ["#D9A05B", "#A86C2E"], s = o.sugar ? [...Array(9)].map((_, i) => `<circle cx="${34 + (i * 17) % 44}" cy="${28 + (i * 11) % 26}" r="2.2" fill="#fff"/>`).join("") : ""; return `<svg viewBox="0 0 100 66"><g ${o.left ? "" : 'transform="translate(100 0) scale(-1 1)"'}><path d="M8 13c10-6 22 2 30 9 9-7 27-8 38 2 13 12 12 30-3 35-14 5-34 5-46-3-10-7-9-18-5-25C16 27 9 22 8 13z" fill="${c[0]}"/><path d="M38 22c-3 8-3 20 2 33M54 18c-3 10-2 26 3 41M71 22c-1 10 1 22 4 33" stroke="${c[1]}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M12 14c5 1 11 6 15 12" stroke="${c[1]}" stroke-width="2.6" fill="none" stroke-linecap="round"/>${s}</g></svg>`; }
/** The nine on the tray: she can only find the one by listening. */
function pick(week) {
    const t = R.tray(week), g = t.all[t.is]; return new Promise(res => {
        const el = H.showScreen(`<div class="mr-w"><div class="mr-say"><b>${RU.voice}</b>${RU.hints(g).join(" ")}</div><div class="mr">${t.all.map((o, i) => `<button class="mr-c" data-i="${i}" aria-label="${RU.name(o)}">${pastry(o)}</button>`).join("")}</div></div>`, [{ id: "mrOut", label: RU.out, action: () => shut(-1) }], { onBack: () => shut(-1), focus: "mrOut", cls: "mr-card" });
        const c = Y.card = { res, el }; el.querySelectorAll(".mr-c").forEach(b => b.addEventListener("click", () => shut(+b.dataset.i))); const go = { update: () => Y.card === c, abort() { shut(-1); } }; if (ctx.foot && ctx.foot.script) ctx.foot.script(go);
    });
}
function shut(i) { const c = Y.card; if (!c) return; Y.card = null; H.hideScreen(); c.res(i); }
async function tzirel() {
    const w = RU.who, a = Y.a, o = { emoji: w.emoji, color: w.color, person: a && a.p }, f = who(), T = t => say(w.name, fill(t, f), o); if (sent()) return void await T(next("tz" + S.rug.how, RU.after[S.rug.how])); if (S.rug && S.rug.how === "right" && S.rug.card === 1) { S.rug.card = 2; saveSoon(); if (await T(RU.came) < 0) return; if (await T(`“${S.rug.text}”`) < 0) return; }
    if (await T(RU.ask[0]) < 0 || await T(RU.ask[1]) < 0) return; const j = await choose(w.name, RU.q, RU.opts, o); if (j !== 0) { if (j === 1) await T(RU.no); return; }
    const t = R.tray(f.w), i = await pick(f.w); note("rug", { i, is: t.is }); if (i < 0) return void await T(RU.no); const ok = i === t.is; if (a) a.act(ok ? "clap" : "shrug"); await T(ok ? RU.yes : RU.wrong); const l = await choose(w.name, RU.label, RU.labels.map(x => fill(x, f)), o); if (l < 0) return;
    const how = l === 1 ? "name" : ok ? "right" : "wrong"; S.rug = { w: f.w, how, id: f.id, d: S.day }; if (how === "name") R.suspect(S, "lulu", 2); if (how === "right") { R.learn(S, "mail", f); S.rug.text = fill(RU.card[R.where(f)], f); } saveSoon(); emit("missing:rugelach", { how }); await T(RU.end[how]);
}
/** The postcard, the next day she plays. */
DAY.push(() => { const r = S.rug; if (!r || r.how !== "right" || r.card || S.day <= r.d) return; r.card = 1; S.letters.push({ id: "rug:" + r.w, from: "A postcard, no name", subject: "One rugelach", body: r.text }); while (S.letters.length > 6) S.letters.shift(); emit("missing:postcard", { id: r.id }); });

let t0 = 0;
function stand() { if (Y.busy) return; const m = me(), on_ = m && inTown() && friday() && dist(m, at(RU.at)) < 60; if (on_) { if (!Y.a) Y.a = new Somebody(RU.who, () => at(RU.at), { built: p => { const k = new Kit(); k.box(0.56, 0.025, 0.36, "#90A4AE", 0, 0, 0); for (let i = 0; i < 9; i++) k.torus(0.042, 0.024, i % 4 === 1 ? "#6B3E1D" : "#D9A05B", -0.18 + (i % 3) * 0.18, 0.035, -0.11 + Math.floor(i / 3) * 0.11, { rx: Math.PI / 2 }, Math.PI * 1.2, 8); const o = k.build("Missing_tray"); o.position.set(0, 1.0, 0.42); p.obj.add(o); } }); Y.a.up(); } else if (Y.a && (!m || !inTown() || dist(m, Y.a.pos || at(RU.at)) > 20)) { Y.a.down(); Y.a = null; } }
export function clear() { shut(-1); if (Y.a) Y.a.down(); Y.a = null; Y.busy = false; }
hook("prerender", dt => { dt = Math.min(0.1, dt || 0.016); try { if ((t0 -= dt) <= 0) { t0 = 0.4; stand(); } if (Y.a) Y.a.tick(dt); if ((Y.sayT -= dt) <= 0) { Y.sayT = 3; const m = me(); if (m && free() && !Y.busy && Y.a && Y.a.p && dist(m, Y.a.pos) < 8) { Y.a.say(shared("tzS", RU.say)); Y.sayT = 15; } } } catch (e) { oops("rugelach", e); } });
on("town:leave", clear); on("title", clear);
on("boot", () => { if (!ctx.foot || !ctx.foot.addSpot) return; ctx.foot.addSpot({ id: "missing:tzirel", r: 2.2, first: true, short: "TALK", pos: () => { try { return !Y.busy && free() && Y.a && friday() ? Y.a.pos : null; } catch (e) { return null; } }, label: () => RU.lab, act() { run(tzirel); return true; } }); Object.assign(ctx.missing.debug, { Y, rug: { clear, pick } }); });
