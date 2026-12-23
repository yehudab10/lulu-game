// features/chopper/own.js — 🔑 HERS: the helicopter bought (a sink: nothing comes back), the fuel a trip, the hangar every played day. Two days owing and the
// man with the clipboard takes the blades. Pure but for her purse and her save.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { OWN, PRICE, GOLD, L } from "./data.js";

/** What a trip costs her: the fare, or only the fuel. */
export const cost = (S, id) => (S.mine ? OWN.fuel[id] ?? 60 : PRICE[id] ?? PRICE.manhattan);
/** → his line */
export function buy(S) { if (S.mine) return L.own.have; if (wallet.coins < OWN.price || !buyExtra("chopper", "helicopter", OWN.price).ok) return L.own.broke; S.mine = 1; S.owing = 0; S.day = today(); S.spent += OWN.price; saveSoon(); emit("chopper:bought", { n: OWN.price }); return L.own.bought; }
/** In gold. → his line */
export function gild(S) { if (!S.mine || S.gilt) return L.own.gilded; if (wallet.coins < OWN.gold || !buyExtra("chopper", "goldcopter", OWN.gold).ok) return L.own.broke; S.gilt = 1; S.spent += OWN.gold; saveSoon(); emit("chopper:gilded", {}); return L.own.gilded; }
/** Its paint now: [color, gold] */
export const paint = S => (S.mine ? (S.gilt ? [GOLD.hex, true] : [OWN.color, false]) : [undefined, false]);
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
/** Once a played day: the hangar. → "" | "paid" | "owes" | "gone" */
export function day(S, d = today()) {
    if (!S.mine || S.day === d) return ""; S.day = d; const due = OWN.hangar * (1 + (S.owing || 0)); if (wallet.coins >= due && wallet.spend(due)) { S.owing = 0; S.spent += due; saveSoon(); return "paid"; }
    S.owing = (S.owing || 0) + 1; let how = "owes"; if (S.owing >= OWN.lapse) { S.mine = 0; S.gilt = 0; S.owing = 0; how = "gone"; emit("chopper:lost", {}); } saveSoon(); text(how === "gone" ? L.own.gone : L.own.owes(OWN.hangar * (1 + S.owing))); return how;
}
export function text(msg) { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "HOCH AIR", emoji: "🚁", color: "#1F7A78", msg, thread: "Hoch Air", need: true, dur: 5 }); } catch (e) { /* no phone */ } }
/** The row among the things she owns (📱 › My stuff). */
export function phone(S) { if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "chopper", order: 56, visible: () => !!S.mine, row: () => ({ icon: "🚁", color: "#E4572E", title: "Your helicopter", sub: S.owing ? L.own.rowOwes : L.own.row(OWN.hangar) }) }); }
