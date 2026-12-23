// features/gallery/own.js — 🗃️ WHAT SHE OWNS + THE PLACES THAT HAVE WALLS FOR IT (the contract: 3d/docs/next/ci-gallery.md).
// A piece of hers: { u: its number, id, paid, v: worth ÷ paid, k: the place it hangs in (null = in storage: hers, waiting), van: on its way,
// x, y, z, ry, f: upside down }. A place = { id, room, key(rt), list(), edit?(rt), crate?(rt), avoid?(rt), guest?(rt) }.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { PIECE, SWITCH } from "./data.js";

export const S = store("gallery", { own: [], n: 0, visits: 0, nods: 0, sat: 0, met: 0, hung: 0 });
if (!Array.isArray(S.own)) S.own = [];
S.own = S.own.filter(o => o && PIECE[o.id] && Number.isFinite(o.u));
export const dina = () => !!(ctx.G && ctx.G.mode === "dina"), artOn = () => SWITCH.on && !dina();
export const PLACES = [];

export function addPlace(p) {
    if (!p || !p.id || !p.room || typeof p.key !== "function") { console.warn("[gallery] addPlace needs { id, room, key(rt) }", p && p.id); return () => { }; }
    const i = PLACES.findIndex(q => q.id === p.id); if (i >= 0) PLACES.splice(i, 1); PLACES.push(p); return () => { const j = PLACES.indexOf(p); if (j >= 0) PLACES.splice(j, 1); };
}
const roomsOf = p => (Array.isArray(p.room) ? p.room : typeof p.room === "function" ? [].concat(p.room() || []) : [p.room]);
/** The place she is in: { p, key, edit, guest } | null (a room that isn't hers has no key). */
export function placeOf(rt) {
    if (!rt || !rt.def || !artOn()) return null;
    for (const p of PLACES) if (roomsOf(p).includes(rt.def.id)) try { const g = p.guest && p.guest(rt); if (g && g.key) return { p, key: g.key, edit: false, guest: g }; const key = p.key(rt); if (key) return { p, key: String(key), edit: p.edit ? !!p.edit(rt) : true, guest: null }; } catch (e) { console.error("[gallery] place", p.id, e); }
    return null;
}
/** Every place that is hers today: [{ key, name }] (a place whose list() fails says nothing about what it holds). */
export function places() { const out = []; for (const p of PLACES) if (p.list) try { for (const q of p.list() || []) if (q && q.key) out.push(q); } catch (e) { console.error("[gallery] list", p.id, e); } return out; }

/** Bought and paid for: not a copy, not one she swapped. */
export const real = o => !o.fake && !o.hot;
export const byU = u => S.own.find(o => o.u === u) || null;
export const at = key => S.own.filter(o => o.k === key && !o.gone);
/** Hers, and on nobody's wall. (On Shabbos / Yom Tov the movers rest: what is still on its way stays on its way.) */
export const HOLY = { force: null }, holy = () => (HOLY.force != null ? HOLY.force : holyNow());
export const loose = () => S.own.filter(o => !o.k && !o.gone && !(o.van && holy()));
export const has = id => S.own.some(o => o.id === id && real(o));
export const worthOf = o => (PIECE[o.id].post || !real(o) ? 0 : Math.round(o.paid * (o.v || 1)));
export function take(id, paid, more = {}) { const o = Object.assign({ u: ++S.n, id, paid, v: 1, k: null, van: 1, f: PIECE[id].kind === "wall" ? 1 : 0 }, more); S.own.push(o); saveSoon(); emit("gallery:bought", { id, price: paid, uid: o.u }); emit("stat", { id: "artBought", n: 1 }); return o; }
const cm = v => Math.round(v * 100) / 100;
/** An insured piece leaves its wall: the nail stays, and where it was is remembered (o.was = [key, x, y, z, ry]; theft.js: "it was stolen"). */
const left = o => { if (o.k && o.ins && real(o)) o.was = [o.k, o.x, o.y, o.z, o.ry]; };
export function hang(o, key, s) { const from = o.k; if (from !== key) left(o); if (o.was && o.was[0] === key) delete o.was; Object.assign(o, { k: key, van: 0, x: cm(s.x), y: cm(s.y || 0), z: cm(s.z), ry: Math.round(s.ry * 1000) / 1000 }); if (from !== key) S.hung = (S.hung | 0) + 1; saveSoon(); emit("gallery:hung", { uid: o.u, id: o.id, key }); }
export function down(o) { left(o); o.k = null; saveSoon(); emit("gallery:down", { uid: o.u, id: o.id }); }
export function lose(o) { const i = S.own.indexOf(o); if (i >= 0) S.own.splice(i, 1); saveSoon(); }

/** A home she sold, a lease that ended, a shop she gave back: what hung there goes to storage (always hers). Only a place's OWN feature decides: its list() no longer
 *  names the key. A key nobody answers for (a feature switched off for a page) is left alone. */
export function sweep() {
    const live = new Map(); for (const p of PLACES) if (p.list) try { live.set(p.id, new Set((p.list() || []).map(q => q.key))); } catch (e) { /* it can't say */ }
    const moved = {}; for (const o of S.own) { if (!o.k) continue; const p = PLACES.find(q => q.list && o.k.startsWith(q.id + ":")); if (!p || !live.has(p.id) || live.get(p.id).has(o.k)) continue; moved[o.k] = (moved[o.k] || 0) + 1; o.k = null; }
    const keys = Object.keys(moved); if (keys.length) { saveSoon(); for (const key of keys) emit("gallery:storage", { key, n: moved[key] }); } return moved;
}
