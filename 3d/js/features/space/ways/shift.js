// features/space/ways/shift.js: 🧹 a day's work at SCHLEP-X: getting hired, walking to each thing, doing it, what is paid, moving up, the screw, letting go. (The careers row and what people offer: job.js. This part comes with play.js, when she's on the site.)
import { ctx, emit } from "../../../core/ctx.js";
import * as EN from "../../careers/engine.js";
import { beacon, hideBeacon } from "../../openworld/marks.js";
import * as H from "../../../hud.js";
import { wallet, saveSoon } from "../../../core/save.js";
import * as R from "./rules.js";
import { PLACES, SCREW as SCREW$ } from "./ways-data.js";
import { JOB, NOTYET, EXN, WORK } from "./ways-lines.js";
import { SCREW, YITTA } from "./scene-lines.js";
import { X, tell, ask, snd, need } from "./talk.js";
import { JB, PIECE, rank, rec, step } from "./job.js";
import * as Floor from "./floor.js";
import * as Ground from "./ground.js";
import * as Train from "./training.js";

/** What she does with her hands, by the piece's name. */
export const RUN = { sweep: o => Floor.sweep(o), pane: Floor.pane, cow: Floor.cow, hoses: Ground.hoses, check: Ground.check, count: Ground.count, spin: Train.spin, soup: Train.soup, wall: Train.wall, suit: Train.suit };

/** 📍 She walks there herself: a light over the place, one line on the screen. → she's there | not (she left, somebody's after her) */
export const WALK = { on: 0 };
export function goTo(at, what) {
    return new Promise(done => {
        const P = PLACES[at] || at, f = ctx.space.frame(), w = f.w(P.x, 0, P.z), me = () => ctx.foot.debug.F.pos, far = () => Math.hypot(me().x - w.x, me().z - w.z); if (X.quick || far() < 7) return done(true);
        const el = document.createElement("div"); el.className = "earn-chip day-chip"; el.textContent = `🚀 ${what}`; H.hudSlot("left").appendChild(el); H.objective(el, { prio: H.OBJ.timed, id: "space:way", icon: "🚀", at: () => ({ x: w.x, z: w.z }) }); let t = 0; const d0 = far(); WALK.on++;
        const id = setInterval(() => { t += 0.1; const out = v => { WALK.on--; clearInterval(id); el.remove(); hideBeacon("space:way"); done(v); }; if (ctx.state !== "footRun") { if (ctx.state === "paused" || ctx.dialogOpen) return; return out(false); } const l = far(); if (JB.skip) { JB.skip = false; ctx.foot.debug.F.pos.set(w.x, 0, w.z); return; } if (l < 4.2) return out(true); if (l > d0 + 70 || !ctx.space.live() || (ctx.foot.chasing && ctx.foot.chasing())) return out(false); beacon("space:way", w.x, w.z, "#2F8F8B", 1.2, 18); }, 100);
    });
}

/** Can she, and if not, somebody says why. → true */
async function may(who) {
    if (ctx.space.clock.rest()) { await tell(who, JOB.notYet.rest, "no"); return false; } const why = EN.blocked("space"); if (!why || why === "none") return true; const T = JOB.notYet; await tell(who, T[why] || T.busy, "no"); return false;
}
export async function apply(who = "besen") {
    const S = JB.S; if (ctx.space.clock.rest()) return void await tell(who, JOB.notYet.rest, "no"); const past = EN.S().past && EN.S().past.space, r0 = EN.hire("space");
    if (!r0) { const s = EN.S(), p = past && past.firedAt; return void await tell(who, p ? JOB.notYet.fired : JOB.notYet.max, "no"); }
    if (past && past.firedAt) { S.floors = 0; S.ground = 0; S.flown = []; } saveSoon(); step("job", "hired"); snd.good(); await tell(who, past ? JOB.back : JOB.hired, "give"); return shift(who);
}
export async function quit(who = "besen") { const j = await ask(who, JOB.quitAsk, [JOB.quitYes, "‹ Not now"]); if (j !== 0) return; EN.quit("space"); step("job", "quit"); await tell(who, JOB.quitSaid, "wave"); }

/** Nobody stands under it with a hose while it goes up, or just before, or while it's still warm. */
export function goesUp() { const C = ctx.space.clock, T = C.now(), n = C.next(T).t0 - T; return n < 130 || C.SLOT - n < 60; }

/** The day's work: three things, or one flight. */
export async function shift(who) {
    if (JB.busy || EN.K.indoor || !(await may(who))) return false; const S = JB.S, r = rank(); if (!EN.startShift("space")) { await tell(who, JOB.notYet.busy, "no"); return false; }
    const sh = EN.S().shift; EN.K.indoor = true; JB.busy = true; let left = false;
    // (what hasn't been seen of her yet comes first; a flight is a day's work by itself)
    if (r >= 4) sh.calls.length = 1; else if (r === 3) { const miss = ["spin", "soup", "wall", "suit"].sort((a, b) => (S.ex[a] || 0) - (S.ex[b] || 0)); sh.calls.forEach((c, i) => { c.id = miss[i]; }); } else if (r === 1 && !S.screw && S.floors >= 1) sh.calls[0].id = "sweep";
    const mine = () => EN.S().shift === sh;
    try {
        await need("npcWoman", "npcMan");
        if (r <= 3) await tell(who, r === 1 ? JOB.clockIn : JOB.clockIn2, "point");
        while (mine() && sh.i < sh.calls.length) {
            const c = sh.calls[sh.i]; if (c.id === "hoses" && goesUp()) { const o = sh.calls.slice(sh.i + 1).find(q => q.id !== "hoses" && PIECE[q.id]); if (o) { c.id = o.id; o.id = "hoses"; } else c.id = sh.calls.some(q => q.id === "check") ? "count" : "check"; await tell("faivish", JOB.notHoses, "no"); }
            const P = PIECE[c.id]; if (!P) { EN.pushResult("okay"); continue; }
            if (c.id === "flight") { const g = await fly(r); if (!mine()) break; if (g == null) { left = true; break; } EN.pushResult(g >= 0.66 ? "well" : "okay"); continue; }          // (a flight is never paid less than the short end)
            if (!(await goTo(P.at, WORK[c.id].go))) { left = true; break; } if (!mine()) break;
            const find = c.id === "sweep" && !S.screw && S.floors >= 1, out = await RUN[c.id]({ screw: find }); if (!mine()) break; if (!out) { left = true; await tell(P.who, JOB.early, "shrug"); break; }
            const g = out.grade, q = R.word(g); if (q !== "bad") { if (r === 1) S.floors++; else if (r === 2) S.ground++; } if (r === 3 && EXN[c.id]) { S.tries[c.id] = (S.tries[c.id] || 0) + 1; S.ex[c.id] = Math.max(S.ex[c.id] || 0, Math.round(g * 100) / 100); }
            EN.pushResult(q); saveSoon(); step("job", c.id, { grade: Math.round(g * 100) / 100 }); if (out.screw) await screw();
        }
    } catch (e) { console.error("[space] shift", e); } finally { if (mine()) EN.endShift(EN.S().shift.back ? "done" : "walked"); EN.K.indoor = false; JB.busy = false; }
    if (!left && rec()) await rise(who); return !left;
}
/** Has somebody at the next door seen enough? Then they come and say so. */
export async function rise(who) {
    const S = JB.S, rc = rec(); if (!rc) return false; const r = rc.rank, n = R.next(S, r); if (r >= 5) return false;
    if (n) { const s = n.what === "floors" ? NOTYET.floors(n.left) : n.what === "ground" ? NOTYET.ground(n.left) : n.what === "flights" ? NOTYET.flights(n.left) : NOTYET.ex(n.left, n.which.map(k => EXN[k]).join(n.left > 2 ? ", " : " and ")); await tell({ floors: "besen", ground: "faivish", ex: "springer", flights: "tzenner" }[n.what] || who, s, "nod"); return false; }
    rc.rank = r + 1; rc.rankAt = EN.now(); saveSoon(); emit("careers:role", { role: "space", rank: r + 1, how: "up" }); step("job", "promoted", { rank: r + 1 }); snd.done(); await tell(["", "faivish", "springer", "tzenner", "tzenner"][r], JOB.promoted(r + 1), "clap");
    if (r + 1 === 3) await tell("yitta", YITTA.hello, "show"); if (r + 1 === 4) { S.rival = Math.max(S.rival, 2); await tell("yitta", YITTA.won, "sigh"); await tell("yitta", YITTA.up, "wave"); } return true;
}
/** 🚀 A crew's day: the ride itself, the antenna, home. → 0…1 | null (it didn't leave, she stayed) */
export async function fly(r) {
    const S = JB.S, out = await JB.seat({ way: "job", role: "crew", job: "antenna" }); if (!out) return null; if (out.how !== "home") return null; const done = !!(out.job && typeof out.job.grade === "number"), g = done ? out.job.grade : 0;          // (up and down without the antenna: a ride, the short end, and it's nobody's reason to make her captain)
     S.flown.push(Math.round(g * 100) / 100); while (S.flown.length > 6) { const i = S.flown.indexOf(Math.min(...S.flown)); S.flown.splice(i, 1); } saveSoon(); emit("space:way", { id: "job", step: "flown", grade: g, rank: r }); await tell("tzenner", done ? WORK.flight.say[R.word(g)] : WORK.flight.say.none, g >= 0.66 ? "clap" : "nod"); return g;
}

// ── 🔩 the screw that's always left over ──
export async function screw() {
    const S = JB.S; S.screw = "found"; S.screwAt = Date.now(); step("screw", "found"); const j = await ask("faivish", SCREW.ask, [SCREW.give, SCREW.keep]); if (j === 0) await giveScrew(); else { S.screw = "kept"; saveSoon(); step("screw", "kept"); await tell("faivish", SCREW.kept, "shrug"); }
}
export async function giveScrew() { const S = JB.S; S.screw = "faivish"; saveSoon(); step("screw", "faivish"); snd.good(); await tell("faivish", SCREW.faivish, "clap"); if (ctx.react && ctx.react.did) try { ctx.react.did("space:screw", { nice: 1 }, [], "gave the screw back"); } catch (e) { /* */ } if (rank() === 1) await tell("faivish", SCREW.faivish2, "give"); }
export async function yitta(r) { const S = JB.S; S.rival = Math.max(S.rival, 1); await tell("yitta", r === 3 ? YITTA.nice : YITTA.up, "sigh"); }
export async function sellScrew() { const S = JB.S; if (S.screw !== "kept") return; const j = await ask("getsh", `${SCREW.getsh} ${SCREW$.souvenir} 💰.`, [`Sell it · ${SCREW$.souvenir} 💰`, "‹ Not now"]); if (j !== 0) return; S.screw = "sold"; wallet.add(SCREW$.souvenir, "space:screw"); saveSoon(); snd.good(); step("screw", "sold"); await tell("getsh", SCREW.sold, "show"); }

