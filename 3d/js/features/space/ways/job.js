// features/space/ways/job.js: 🧹 THE JOB, from the floor up. One careers row (`space`), registered from here as corporate does. A shift is three pieces of work at the place where each is done; from Crew on it is one flight.
// Nobody counts points at her: whoever is in charge of the next door has seen her work, or hasn't yet (rules.js › next).
import { ctx, on, emit } from "../../../core/ctx.js";
import { ROLES } from "../../careers/roles/index.js";
import { SWITCH as CSWITCH } from "../../careers/data.js";
import { PIECES } from "../../clothes/data.js";
import * as EN from "../../careers/engine.js";
import { saveSoon } from "../../../core/save.js";
import { SWITCH } from "../data.js";
import * as R from "./rules.js";
import { RANKS, PAY, SHIFT, PLACES, SCREW as SCREW$, UP } from "./ways-data.js";
import { JOB, NOTYET, WORK } from "./ways-lines.js";
import { tell } from "./talk.js";
import { soon } from "./load.js";

export const JB = { S: null, seat: null, busy: false };
/** Every piece of work: who asks for it, where, from which rank to which (what she does there: shift.js › RUN). */
export const PIECE = {
    sweep: { who: "besen", at: "sweep", min: 1, max: 1 }, pane: { who: "besen", at: "pane", min: 1, max: 1 }, cow: { who: "faivish", at: "cow", min: 1, max: 2 },
    hoses: { who: "faivish", at: "hoses", min: 2, max: 2 }, check: { who: "tzenner", at: "check", min: 2, max: 2 }, count: { who: "tzenner", at: "count", min: 2, max: 3 },
    spin: { who: "springer", at: "spin", min: 3, max: 3 }, soup: { who: "springer", at: "soup", min: 3, max: 3 }, wall: { who: "springer", at: "wall", min: 3, max: 3 }, suit: { who: "springer", at: "suit", min: 3, max: 3 },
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
export const rec = () => EN.S().roles.space || null;
export const step = (id, s, more) => emit("space:way", Object.assign({ id, step: s }, more));
export const rank = () => (rec() ? rec().rank : 0);

/** What is played comes with play.js: here in a moment, or whoever she's talking to says come back. */
const play = async (who, fn) => { const m = await soon(who); return m ? fn(m) : null; };

/** What each of them has about the job. */
export function offers(at, who) {
    if (!SWITCH.on || !EN.live("space")) return []; const r = rank(), S = JB.S, L = []; const add = (id, label, act) => L.push({ id, label, act });
    const by = who => { L[L.length - 1].who = who; };      // (site/folk.js shows everybody only their own)
    if (at === "hangar") {
        if (!r) for (const w of ["besen", "faivish"]) { add("apply", JOB.row, () => play(w, m => m.Shift.apply(w))); by(w); } else if (r <= 2) { const w = r === 1 ? "besen" : "faivish"; add("shift", "Start my shift", () => play(w, m => m.Shift.shift(w))); by(w); }
        if (S.screw === "kept") { add("screw", "Give him the screw", () => play("faivish", m => m.Shift.giveScrew())); by("faivish"); } if (r) { add("quit", "Quit the job", () => play("besen", m => m.Shift.quit("besen"))); by("besen"); }
    }
    if (at === "yard" || at === "tower") { if (r === 3) add("shift", "Start training", () => play("springer", m => m.Shift.shift("springer"))); else if (r === 2 || r === 1) add("ask", "Ask about training", () => tell("springer", r === 2 ? NOTYET.ground(Math.max(1, UP.ground - S.ground)) : JOB.yardNo, "no")); else if (r > 3) add("again", "Sit in the chair again", () => play("springer", m => m.SCENES.spin())); if (r) by("springer"); }
    if (at === "control") { if (r >= 4) add("shift", "Start my flight", () => play("tzenner", m => m.Shift.shift("tzenner"))); else if (r === 2) add("shift", "Start my shift", () => play("tzenner", m => m.Shift.shift("tzenner"))); if (r === 2 || r >= 4) by("tzenner"); } if (at === "fence" && S.screw === "kept") add("sell", `Sell the screw · ${SCREW$.souvenir} 💰`, () => play("getsh", m => m.Shift.sellScrew()));
    if (at === "yitta" && r >= 3) add("yitta", "Ask how it's going", () => play("yitta", m => m.Shift.yitta(r)));
    return L;
}
on("careers:role", e => { if (e && e.role === "space" && e.rank === 0 && e.how === "fired" && JB.S) { JB.S.floors = JB.S.ground = 0; JB.S.flown = []; saveSoon(); step("job", "fired"); } });
