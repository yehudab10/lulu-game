// features/gallery/pals.js — 👯 A FRIEND'S WALLS: in a 🎉 group each player's own update carries what hangs in the room of HERS she is standing in (`d.x.ga`, only while she
// is home, ≤ 12 pieces × ~20 bytes, 0 extra messages, no change on the relay: the road realestate's `re` / `rd` and highlife's `hr` take). A friend who walks in sees it.
//   ga = ["<place key>", "<piece number, base 36>,<x cm>,<y cm>,<z cm>,<facing, 1/100 rad>,<1 = upside down, 2 = eaten>", …]
import { ctx, hook } from "../../core/ctx.js";
import { CUR as HOUSE } from "../realestate/house.js";
import { PX } from "../highlife/penthouse.js";
import { ROOM as SHOP } from "../playershops/room.js";
import { PIECES, PIECE } from "./data.js";
import { at, artOn, PLACES } from "./own.js";
import { HG, again } from "./hang.js";
const IDS = PIECES.map(p => p.id).concat(PIECES.filter(p => PIECE["pc_" + p.id]).map(p => "pc_" + p.id));      // (append only: the number is what travels)
const c = v => Math.round((v || 0) * 100);
export const pack = list => list.slice(0, 12).map(o => [IDS.indexOf(o.id).toString(36), c(o.x), c(o.y), c(o.z), c(o.ry), (o.f ? 1 : 0) | (o.e ? 2 : 0)].join(","));
export const unpack = list => (Array.isArray(list) ? list.slice(0, 12) : []).map(s => { const m = typeof s === "string" && /^([0-9a-z]{1,2}),(-?\d{1,5}),(-?\d{1,4}),(-?\d{1,5}),(-?\d{1,4}),([0-3])$/.exec(s), id = m && IDS[parseInt(m[1], 36)]; return id ? { u: s, id, x: m[2] / 100, y: m[3] / 100, z: m[4] / 100, ry: m[5] / 100, f: +m[6] & 1, e: +m[6] >> 1 } : null; }).filter(Boolean);
const party = () => !!(ctx.party && ctx.party.active), P = { sent: "", seen: "", t: 0 };
/** What a friend (uid; null = whoever is home there) tells us hangs in `key`. */
export function theirs(key, uid = null) { if (!party()) return null; for (const u of uid != null ? [uid] : ctx.party.members()) { if (u === ctx.party.uid) continue; const p = ctx.party.peer(u), a = p && p.x && p.x.ga; if (Array.isArray(a) && a[0] === key && (!ctx.party.fresh || ctx.party.fresh(p, 8000))) return a; } return null; }
const visit = { house: () => (HOUSE.mode === "visit" && HOUSE.rec ? ["house:" + HOUSE.rec.id, null] : null), res: () => (PX.guest ? ["res:" + PX.guest.res, PX.guest.owner] : null), shop: () => (SHOP.cur && SHOP.cur.mode !== "owner" && SHOP.cur.id ? ["shop:" + SHOP.cur.id, (SHOP.cur.friend || {}).uid != null ? SHOP.cur.friend.uid : null] : null) };
for (const p of PLACES) if (visit[p.id]) p.guest = () => { const v = visit[p.id](); if (!v) return null; const a = theirs(v[0], v[1]); return { key: v[0], pieces: a ? unpack(a.slice(1)) : [] }; };
hook("hud", dt => { if ((P.t -= dt || 0.016) > 0) return; P.t = 1; if (!party()) { P.sent = P.seen = ""; return; } const h = HG.place, own = artOn() && h && !h.guest && at(h.key).length ? [h.key, ...pack(at(h.key))] : null, k = JSON.stringify(own); if (k !== P.sent) { P.sent = k; try { ctx.party.setX("ga", own); } catch (e) { P.sent = ""; } } if (h && h.guest) { const v = h.p && visit[h.p.id] && visit[h.p.id](), q = v ? JSON.stringify(theirs(v[0], v[1])) : ""; if (q !== P.seen) { P.seen = q; again(); } } });
