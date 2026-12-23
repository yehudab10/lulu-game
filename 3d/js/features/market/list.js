// features/market/list.js — 🛒 SOMEBODY ELSE'S SHOPPING at Glatt Mahal (Mrs. Fruchter's: purpose/asks.js › askShop, when she said yes): today's three things
// (picked from the DATE — two friends on one date get the same three), which ones are in her cart, paid or not. Saved per
// real day (store "market"): walking out and back in keeps what she picked; tomorrow starts clean.
import { ctx } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { seed, dayKey } from "../shops/kit.js";
import { LIST, SWITCH } from "./data.js";

export const S = store("market", { day: "", got: [], paid: false, visits: 0, joy: 0 });
/** She said yes to Mrs. Fruchter (features/purpose › errands: her car is in the shop AGAIN) and it is still open. */
const errand = () => { try { return !!(SWITCH.on && ctx.purpose && ctx.purpose.askOpen && ctx.purpose.askOpen(LIST.ask)); } catch (e) { return false; } };
/** Whose shopping it is ("" = nobody's: there is nothing to fetch). */
export const whose = () => (errand() ? LIST.who : "");
/** (who: a cart from before she was asked, in a save of the days of Ima's list, doesn't count as hers) */
function today() { const k = dayKey(), w = errand(); if (S.day !== k || (w && S.who !== LIST.ask)) { S.day = k; S.who = w ? LIST.ask : ""; S.got = []; S.paid = false; saveSoon(); } return S; }

/** Where a list thing glows (room-local): a ring on a gondola's face, and the ✋ in the aisle in front of it. */
export const SPOTS = [
    { x: -9.35, z: -3.0, ry: Math.PI / 2, hx: -8.3, hz: -3.0 },
    { x: -1.65, z: -1.5, ry: Math.PI / 2, hx: -2.6, hz: -1.5 },
    { x: 7.35, z: -4.0, ry: Math.PI / 2, hx: 6.4, hz: -4.0 },
    { x: 4.15, z: -0.5, ry: Math.PI / 2, hx: 5.0, hz: -0.5 },
    { x: -6.15, z: -5.0, ry: Math.PI / 2, hx: -7.0, hz: -5.0 },
    { x: -4.85, z: 0.0, ry: Math.PI / 2, hx: -4.0, hz: 0.0 },
];

/** Is she doing somebody's shopping (she said yes, it isn't done; the store's switch on)? Without it there are no rings, no bubble
 *  and nothing for this at the till. */
export const onList = () => errand();
/** Today's three things (from the date: the same for friends). */
export function things() {
    const k = dayKey(), out = [], pool = LIST.things.slice();
    for (let i = 0; i < LIST.n && pool.length; i++) out.push(pool.splice(Math.floor(seed(`glattmahal|${k}|${i}`) * pool.length) % pool.length, 1)[0]);
    return out;
}
export const got = id => today().got.includes(id);
export const gotList = () => today().got.slice();
export function take(id) { const s = today(); if (!s.got.includes(id)) { s.got.push(id); saveSoon(); } }
export const paid = () => today().paid;
/** Everything she was asked for is in her cart and not paid yet. */
export const owed = () => onList() && !paid() && things().every(t => got(t.id));
export const total = () => things().reduce((a, t) => a + t.price, 0);
export function pay() { const s = today(); s.paid = true; saveSoon(); }
export function visit() { S.visits = (S.visits | 0) + 1; saveSoon(); }
