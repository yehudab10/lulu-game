// features/space/ways/power.js: 🏛️ the light half of being somebody: what she may ask when people return her calls (ctx.power's rung), who minds, how it's made good. Anybody may ask; a person says why not. What is played: powerplay.js.
import { ctx } from "../../../core/ctx.js";
import { FAVOR } from "./ways-data.js";
import { POWER } from "./ways-lines.js";
import { SHADY } from "./crook-lines.js";
import { tell } from "./talk.js";
import { soon } from "./load.js";
import { saveSoon } from "../../../core/save.js";

export const PW = { S: null, note: () => {}, board: null, rung: null };
export const rung = () => (PW.rung != null ? PW.rung : ctx.power && ctx.power.on ? ctx.power.rung | 0 : 0);
/** Who is sore at her now, and since when she could make it good: S.minds[id] = 1 + how many times she had been up then. */
export const minds = id => { const S = PW.S; return !!(S && S.minds && S.minds[id]); };
export const mind = (id, way) => { const S = PW.S; S.minds[id] = 1 + ups(); saveSoon(); PW.note(way, "minds", { who: id }); };
export const ups = () => { const S = PW.S; return S.up | 0; };
const has = id => ups() >= PW.S.minds[id];
export function offers(at, who) {
    const S = PW.S, L = [], add = (id, w, label, act) => L.push({ id, who: w, label, act }), play = (w, fn) => () => soon(w).then(m => (m ? fn(m) : null)), k = rung();
    if (at === "zev" && !S.ribbon) add("ribbon", "zev", POWER.ribbon, k >= FAVOR.ribbon ? play("zev", m => m.Power.ribbonDay()) : () => tell("zev", POWER.ribbonNo, "shrug"));
    if (at === "control") add("photo", "tzenner", POWER.photo, S.photo ? () => tell("tzenner", POWER.photoDone, "nod") : k >= FAVOR.photo ? play("tzenner", m => m.Power.photoDay()) : () => tell("tzenner", POWER.photoNo, "shrug"));
    if (at === "shaya" && !S.nephew) add("nephew", "shaya", POWER.seat, k >= FAVOR.nephew ? play("shaya", m => m.Power.tapeDay()) : () => tell("shaya", POWER.seatNo, "no"));
    if (minds("besen") && at === "hangar") add("sorry", "besen", POWER.sorry.besen, play("besen", m => m.Power.sweepUp()));
    for (const id of ["yitta", "shaya"]) if (minds(id) && at === id && !(id === "yitta" && S.bill)) add("sorry", id, has(id) ? POWER.sorry[id] : POWER.say, () => (has(id) ? even(id) : tell(id, POWER.notYet[id], "no")));
    return L;
}
export async function even(id) { PW.S.minds[id] = 0; saveSoon(); PW.note("favor", "even", { who: id }); await tell(id, POWER.made[id], "nod"); }
/** The first word somebody sore has for her instead of hello. */
export const sore = id => (minds(id) ? (id === "yitta" && PW.S.bill ? SHADY.cakeMind : POWER.mind[id]) : null);
