// features/careers/mafia.js — 🕴️ THE SHPILKIS FAMILY's door (plan §6.8; the role is roles/mafia.js).
//
// SHPILKIS APPETIZING: careers TAKES one FOR LEASE front in Midwood (ctx.storefronts.claim — nothing edited there; the
// first leasable front on the town's shopping list, by id, so it's the same door every visit and for every friend) and
// it opens on storefronts' one-joke shop room DRESSED as a herring shop (its `dress`): Don Zalman behind the counter
// (the desk careers wraps: the family's row among his own lines), the herring on the table. `home.at` → that door (the
// round's clock-out), `home.when` → she's in THIS shop (not any shop the room is dressed as).
// Aunt Frumie texts ONCE when the Fixer's jobs + the heat say she's ready ("someone wants to meet you") — a row in 📱
// Messages like the Fixer's own texts; no pop-up.
import { ctx, on, emit, setState } from "../../core/ctx.js";
import { dress, ROOM_ID } from "../storefronts/room.js";
import { ROLES } from "./roles/index.js";
import { S, K, live } from "./engine.js";
import { uwJobs } from "./desks.js";
import { saveSoon } from "../../core/save.js";

const R = ROLES.mafia;
export const MF = { town: null, claimed: null, front: null, inside: false, texted: 0 };
const on_ = () => live("mafia");
const HOME_TOWN = "midwood";

/** The shop's row for storefronts' room (its `dress`): the sign, the Don, the colours, his lines, her ONE thing. */
export const ROW = {
    sign: ["SHPILKIS APPETIZING", "herring · lox · no questions"], emoji: "🐟",
    who: { key: "npcMan", name: "Don Zalman", colors: { Top: "#263238", Bottom: "#212121", Hair: "#BDBDBD" } },
    pal: ["#f3ead8", "#5d4037", "#4a148c"],
    hi: ["The herring's fresh. Everything else, we don't discuss.", "Schmaltz, matjes, in cream, in wine. Herring is a family business. So is everything.",
        "You want lox? We have lox. You want to know who's in the back room? Have some lox."],
    act: { label: "🐟 Try the herring", lines: ["In cream sauce. The Don watches her chew. \"Good, right?\" It is. It really is.",
        "Matjes. Aunt Frumie's recipe. She won't say what's in it. \"Love,\" she says. \"And onions.\"",
        "A toothpick of schmaltz herring. The Don nods slowly, like she just passed a test. Maybe she did."] },
};

// ── the door: one FOR LEASE front in Midwood, claimed while the family's switch is on ──
function enter(f) {
    const reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!reg || !f || !f.door) return false;
    dress("shpilkis", ROW);
    const dr = f.door, n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {});
    const ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    MF.inside = true;
    emit("stat", { id: "footInteriors", n: 1 });
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); };
    return reg.enter({ exit, door: ROOM_ID, from: "foot" });
}
function claim() {
    const SF = ctx.storefronts, T = ctx.town, id = T && T.active ? T.id : null;
    if (MF.claimed && (!on_() || MF.town !== id)) { try { SF && SF.release && SF.release(MF.claimed); } catch (e) { /* */ } MF.claimed = null; MF.front = null; }
    MF.town = id;
    if (id !== HOME_TOWN || !on_() || !SF || !SF.claim || !SF.leasable || MF.claimed) return;
    const list = SF.leasable().slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const f = list.find(x => x.list === "avej") || list[0];
    if (!f) return;
    SF.claim(f.id, { label: "🐟 SHPILKIS APPETIZING", walkIn: { id: ROOM_ID }, enter: () => enter(SF.fronts().find(x => x.id === f.id) || f) });
    MF.claimed = f.id; MF.front = { x: f.x, z: f.z };
}
on("town:enter", () => setTimeout(claim, 0));
on("town:built", () => setTimeout(claim, 0));
on("town:leave", () => setTimeout(claim, 0));
on("boot", () => setTimeout(claim, 0));
on("interior:exit", () => { MF.inside = false; });
on("interior:enter", e => { if (e && e.id !== ROOM_ID) MF.inside = false; });

// the role's home is this door (pure data can't know where it is)
R.home.at = () => (MF.front ? { x: MF.front.x, z: MF.front.z } : null);
R.home.when = () => MF.inside;

// ── Aunt Frumie's text: once, when the deeds are done and the street is cool ──
function ready() {
    if (!on_() || S().roles.mafia) return false;
    const heat = K.force.heat != null ? K.force.heat : (ctx.underworld && ctx.underworld.heat) || 0;
    return uwJobs() >= R.need.uwJobs && heat < R.need.heatMax;
}
export function frumie(force = false) {
    const s = S();
    s.n = s.n || {};
    if (!force && (s.n.frumie || !ready())) return false;
    s.n.frumie = 1; saveSoon();
    MF.texted++;
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "AUNT FRUMIE", emoji: "🧶", color: "#6A1B9A", msg: "Someone wants to meet you. Shpilkis Appetizing, in Midwood. Ask about the back room. Wear a sweater.", thread: "frumie", dur: 6 }); } catch (e) { /* no phone */ }
    emit("careers:role", { role: "mafia", rank: 0, how: "invited" });
    return true;
}
on("stat", e => { if (e && e.id === "uwJobs") setTimeout(() => frumie(), 1500); });
on("town:enter", () => setTimeout(() => frumie(), 4000));

export const mafiaDebug = { MF, ROW, claim, enter, frumie, ready };
