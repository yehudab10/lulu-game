// features/market/list.js — 📝 IMA'S SHOPPING at Glatt Mahal (features/day's list item `glattmahal`): today's three things
// (picked from the DATE — two friends on one date get the same three), which ones are in her cart, paid or not. Saved per
// real day (store "market"): walking out and back in keeps what she picked; tomorrow starts clean.
import { ctx } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { seed, dayKey } from "../shops/kit.js";
import { LIST, SWITCH } from "./data.js";

export const S = store("market", { day: "", got: [], paid: false, visits: 0, joy: 0 });
/** Whose shopping it is: a neighbor's she said yes to (features/purpose › errands: Mrs. Fruchter's car is in the shop AGAIN), else Ima's list's. */
const errand = () => { try { return !!(SWITCH.on && ctx.purpose && ctx.purpose.askOpen && ctx.purpose.askOpen("shop")); } catch (e) { return false; } };
export const whose = () => (errand() ? "Mrs. Fruchter" : "Ima");
function today() { const k = dayKey(), w = errand() ? "shop" : ""; if (S.day !== k || (S.who || "") !== w) { S.day = k; S.who = w; S.got = []; S.paid = false; saveSoon(); } return S; }

/** Where a list thing glows (room-local): a ring on a gondola's face, and the ✋ in the aisle in front of it. */
export const SPOTS = [
    { x: -9.35, z: -3.0, ry: Math.PI / 2, hx: -8.3, hz: -3.0 },
    { x: -1.65, z: -1.5, ry: Math.PI / 2, hx: -2.6, hz: -1.5 },
    { x: 7.35, z: -4.0, ry: Math.PI / 2, hx: 6.4, hz: -4.0 },
    { x: 4.15, z: -0.5, ry: Math.PI / 2, hx: 5.0, hz: -0.5 },
    { x: -6.15, z: -5.0, ry: Math.PI / 2, hx: -7.0, hz: -5.0 },
    { x: -4.85, z: 0.0, ry: Math.PI / 2, hx: -4.0, hz: 0.0 },
];

/** Is Ima's shopping on today's list, not done, and the day running (the store's switch on)? `ctx.day.active` is false when
 *  she said "not today", is home for dinner, or the day never started — then paying would tick nothing (the list only
 *  pays while it runs), so the rings, the bubble and the till's list total stay off too. */
export function onList() {
    if (errand()) return true;
    if (!SWITCH.on || !ctx.day || !ctx.day.list || !ctx.day.active) return false;
    try { return ctx.day.list().some(x => x.id === LIST.id && !x.done); } catch (e) { return false; }
}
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
/** Everything on the list is in her cart and not paid yet. */
export const owed = () => onList() && !paid() && things().every(t => got(t.id));
export const total = () => things().reduce((a, t) => a + t.price, 0);
export function pay() { const s = today(); s.paid = true; saveSoon(); }
export function visit() { S.visits = (S.visits | 0) + 1; saveSoon(); }
