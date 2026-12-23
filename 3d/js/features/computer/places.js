// features/computer/places.js — 💻 where a computer stands (data.js › PLACES), and the nearest one: what the phone's one row says, and what goes on her Map.
import { ctx } from "../../core/ctx.js";
import { PLACES, L } from "./data.js";

const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
const abroad = () => !!safe(() => ctx.region.abroad, false);
/** The place whose computer is in room `rt` (null: this room has none, or not this time). */
export const placeOf = rt => PLACES.find(p => p.room === rt.def.id && (!p.when || p.when(rt))) || null;

/** Every computer she could walk to on this side of the ocean: [{ P, pin, d }], nearest first. */
export function around() {
    const out = [], il = abroad(), pins = ctx.pins;
    for (const P of PLACES) {
        if (!!P.il !== il || (P.open && !safe(() => P.open(), true))) continue;          // (the other side of the ocean · a door that is shut today)
        const ids = P.pin === "mine:" ? safe(() => pins.list().filter(p => /^mine:/.test(p.id)).map(p => p.id), []) : P.pins ? safe(() => P.pins(), []) : [].concat(P.pin);
        for (const id of ids) { if (!id || !safe(() => pins.get(id), null)) continue; const t = safe(() => pins.target(id), null); out.push({ P, pin: id, d: t ? t.d : 1e9 }); }
    }
    return out.sort((a, b) => a.d - b.d);
}
/** The one the phone names: { P, pin, near }. */
export function nearest() {
    const a = around()[0], P = a ? a.P : PLACES.find(p => !!p.il === abroad()); return { P, pin: a ? a.pin : "", near: P.near };
}
export const words = (o = {}) => { const n = nearest(); return o.lesson ? L.lesson(n.near) : n.P.id === "home" ? L.home : L.at(n.near); };
