// features/space/ways/job.js: 🧹 THE JOB, from the floor up. One careers row (`space`), registered from here as corporate does. A shift is three pieces of work at the place where each is done; from Crew on it is one flight.
// Nobody counts points at her: whoever is in charge of the next door has seen her work, or hasn't yet (rules.js › next).
import { ctx, on, emit } from "../../../core/ctx.js";
import { ROLES } from "../../careers/roles/index.js";
import { SWITCH as CSWITCH } from "../../careers/data.js";
import { PIECES } from "../../clothes/data.js";
import * as EN from "../../careers/engine.js";
import { beacon, hideBeacon } from "../../openworld/marks.js";
import * as H from "../../../hud.js";
import { wallet, saveSoon } from "../../../core/save.js";
import { SWITCH } from "../data.js";
import * as R from "./rules.js";
import { RANKS, PAY, SHIFT, PLACES, SCREW as SCREW$, UP } from "./ways-data.js";
import { JOB, NOTYET, EXN, SCREW, YITTA, WORK } from "./ways-lines.js";
import { X, tell, ask, snd, need } from "./stage.js";
import * as Floor from "./floor.js";
import * as Ground from "./ground.js";
import * as Train from "./training.js";

export const JB = { S: null, seat: null, busy: false };
/** Every piece of work: who asks for it, where, the game, from which rank to which. */
export const PIECE = {
    sweep: { who: "besen", at: "sweep", run: o => Floor.sweep(o), min: 1, max: 1 }, pane: { who: "besen", at: "pane", run: Floor.pane, min: 1, max: 1 }, cow: { who: "faivish", at: "cow", run: Floor.cow, min: 1, max: 2 },
    hoses: { who: "faivish", at: "hoses", run: Ground.hoses, min: 2, max: 2 }, check: { who: "tzenner", at: "check", run: Ground.check, min: 2, max: 2 }, count: { who: "tzenner", at: "count", run: Ground.count, min: 2, max: 3 },
    spin: { who: "springer", at: "spin", run: Train.spin, min: 3, max: 3 }, soup: { who: "springer", at: "soup", run: Train.soup, min: 3, max: 3 }, wall: { who: "springer", at: "wall", run: Train.wall, min: 3, max: 3 }, suit: { who: "springer", at: "suit", run: Train.suit, min: 3, max: 3 },
    flight: { who: "tzenner", at: "tower", min: 4, max: 5 },
};
export const ROW = {
    id: "space", name: "SCHLEP-X", icon: "🚀", color: "#2F8F8B", home: { spot: "space", room: "_none", hot: "_none", place: "hangar", who: "Mrs. Besen", name: "SCHLEP-X" },
    region: ["us"], adult: false, public: false, indoor: true, noRank: true, quietIn: true, ways: ["apply"], need: {}, ranks: RANKS.map(name => ({ name, title: "" })), shift: SHIFT, pay: PAY, unit: "jobs",
    uniform: [
        { id: "space_top", slot: "top", color: "#2F8F8B", name: "SCHLEP-X work shirt", icon: "👚", line: "Teal, long sleeves, a pocket for a screw. It always has a screw in it." }, { id: "space_skirt", slot: "skirt", color: "#23303A", name: "SCHLEP-X work skirt", icon: "👗", line: "Long and dark. It has swept as much floor as she has." },
        { id: "space_shoes", slot: "shoes", color: "#D8432E", name: "SCHLEP-X clogs", icon: "👟", line: "Red, so they can find you. On the floor, not up there." },
    ],
    strikes: { convicted: 2 }, players: { look: false, light: [], heavy: [] }, L: Object.assign({}, JOB), calls: Object.keys(PIECE).map(id => ({ id, kind: id, emoji: WORK[id].e, name: WORK[id].n, min: PIECE[id].min, max: PIECE[id].max })), stage: "space",
};
/** On the site's own ground, on foot, no chase: careers asks where a shift can be. */
const here = () => { try { const p = ctx.foot.debug.F.pos; return ctx.state === "footRun" && ctx.space.live() && ctx.space.inside(p.x, p.z, 20); } catch (e) { return false; } };
export function register(S) {
    JB.S = S; if (!SWITCH.on || ROLES.space) return; CSWITCH.space = true; ROLES.space = ROW;
    for (const p of ROW.uniform) if (!PIECES.some(q => q.id === p.id)) PIECES.push(Object.assign({ shop: "work", prize: true, price: 0, brand: "SCHLEP-X", style: "uniform", role: "space" }, p));
    const was = EN.K.placeOk; EN.K.placeOk = () => (was && was()) || here();
}
const rec = () => EN.S().roles.space || null, step = (id, s, more) => emit("space:way", Object.assign({ id, step: s }, more));
export const rank = () => (rec() ? rec().rank : 0);

/** 📍 She walks there herself: a light over the place, one line on the screen. → she's there | not (she left, somebody's after her) */
export function goTo(at, what) {
    return new Promise(done => {
        const P = PLACES[at] || at, f = ctx.space.frame(), w = f.w(P.x, 0, P.z), me = () => ctx.foot.debug.F.pos, far = () => Math.hypot(me().x - w.x, me().z - w.z); if (X.quick || far() < 7) return done(true);
        const el = document.createElement("div"); el.className = "earn-chip day-chip"; el.textContent = `🚀 ${what}`; H.hudSlot("left").appendChild(el); H.objective(el, { prio: H.OBJ.timed, id: "space:way", icon: "🚀", at: () => ({ x: w.x, z: w.z }) }); let t = 0; const d0 = far();
        const id = setInterval(() => { t += 0.1; const out = v => { clearInterval(id); el.remove(); hideBeacon("space:way"); done(v); }; if (ctx.state !== "footRun") { if (ctx.state === "paused" || ctx.dialogOpen) return; return out(false); } const l = far(); if (JB.skip) { JB.skip = false; ctx.foot.debug.F.pos.set(w.x, 0, w.z); return; } if (l < 4.2) return out(true); if (l > d0 + 70 || !ctx.space.live() || (ctx.foot.chasing && ctx.foot.chasing())) return out(false); beacon("space:way", w.x, w.z, "#2F8F8B", 1.2, 18); }, 100);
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
            const c = sh.calls[sh.i], P = PIECE[c.id]; if (!P) { EN.pushResult("okay"); continue; }
            if (c.id === "flight") { const g = await fly(r); if (!mine()) break; if (g == null) { left = true; break; } EN.pushResult(R.word(g)); continue; }
            if (!(await goTo(P.at, WORK[c.id].go))) { left = true; break; } if (!mine()) break;
            const find = c.id === "sweep" && !S.screw && S.floors >= 1, out = await P.run({ screw: find }); if (!mine()) break; if (!out) { left = true; await tell(P.who, JOB.early, "shrug"); break; }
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
    const S = JB.S, out = await JB.seat({ way: "job", role: "crew", job: "antenna" }); if (!out) return null; if (out.how !== "home") return null; const g = out.job && typeof out.job.grade === "number" ? out.job.grade : 0.3; S.flown.push(Math.round(g * 100) / 100); while (S.flown.length > 6) { const i = S.flown.indexOf(Math.min(...S.flown)); S.flown.splice(i, 1); } saveSoon(); emit("space:way", { id: "job", step: "flown", grade: g, rank: r }); await tell("tzenner", WORK.flight.say[R.word(g)], g >= 0.66 ? "clap" : "nod"); return g;
}

// ── 🔩 the screw that's always left over ──
export async function screw() {
    const S = JB.S; S.screw = "found"; S.screwAt = Date.now(); step("screw", "found"); const j = await ask("faivish", SCREW.ask, [SCREW.give, SCREW.keep]); if (j === 0) await giveScrew(); else { S.screw = "kept"; saveSoon(); step("screw", "kept"); await tell("faivish", SCREW.kept, "shrug"); }
}
export async function giveScrew() { const S = JB.S; S.screw = "faivish"; saveSoon(); step("screw", "faivish"); snd.good(); await tell("faivish", SCREW.faivish, "clap"); if (ctx.react && ctx.react.did) try { ctx.react.did("space:screw", { nice: 1 }, [], "gave the screw back"); } catch (e) { /* */ } if (rank() === 1) await tell("faivish", SCREW.faivish2, "give"); }
export async function sellScrew() { const S = JB.S; if (S.screw !== "kept") return; const j = await ask("getsh", `${SCREW.getsh} ${SCREW$.souvenir} 💰.`, [`Sell it · ${SCREW$.souvenir} 💰`, "‹ Not now"]); if (j !== 0) return; S.screw = "sold"; wallet.add(SCREW$.souvenir, "space:screw"); saveSoon(); snd.good(); step("screw", "sold"); await tell("getsh", SCREW.sold, "show"); }

/** What each of them has about the job. */
export function offers(at, who) {
    if (!SWITCH.on || !EN.live("space")) return []; const r = rank(), S = JB.S, L = []; const add = (id, label, act) => L.push({ id, label, act });
    const by = who => { L[L.length - 1].who = who; };      // (site/folk.js shows everybody only their own)
    if (at === "hangar") {
        if (!r) for (const w of ["besen", "faivish"]) { add("apply", JOB.row, () => apply(w)); by(w); } else if (r <= 2) { const w = r === 1 ? "besen" : "faivish"; add("shift", "Start my shift", () => shift(w)); by(w); }
        if (S.screw === "kept") { add("screw", "Give him the screw", giveScrew); by("faivish"); } if (r) { add("quit", "Quit the job", () => quit("besen")); by("besen"); }
    }
    if (at === "yard" || at === "tower") { if (r === 3) add("shift", "Start training", () => shift("springer")); else if (r === 2 || r === 1) add("ask", "Ask about training", () => tell("springer", r === 2 ? NOTYET.ground(Math.max(1, UP.ground - S.ground)) : JOB.yardNo, "no")); else if (r > 3) add("again", "Sit in the chair again", () => Train.spin()); if (r) by("springer"); }
    if (at === "control") { if (r >= 4) add("shift", "Start my flight", () => shift("tzenner")); else if (r === 2) add("shift", "Start my shift", () => shift("tzenner")); if (r === 2 || r >= 4) by("tzenner"); } if (at === "fence" && S.screw === "kept") add("sell", `Sell the screw · ${SCREW$.souvenir} 💰`, sellScrew);
    if (at === "yitta" && r >= 3) add("yitta", "Ask how it's going", async () => { S.rival = Math.max(S.rival, 1); await tell("yitta", r === 3 ? YITTA.nice : YITTA.up, "sigh"); });
    return L;
}
on("careers:role", e => { if (e && e.role === "space" && e.rank === 0 && e.how === "fired" && JB.S) { JB.S.floors = JB.S.ground = 0; JB.S.flown = []; saveSoon(); step("job", "fired"); } });
