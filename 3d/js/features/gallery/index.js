// ─────────────────────────────────────────────────────────────────────────
//  features/gallery — 🖼️ NU., THE OVERPRICED ART GALLERY (roadmap 96, ci/gallery; the plan + the contract: 3d/docs/next/ci-gallery.md)
//  A white, silent gallery on Broadway in Manhattan; terrible art drawn by us; she buys it, two men bring it upside down, and she hangs it where she likes.
//
//  data.js every word, price, artist · paint.js the pictures · solids.js the objects + frames · make.js a room's art in a few draws · own.js what she owns + the places
//  walls.js where it fits (found by rays) · lens.js the camera square to a piece · hang.js carrying, hanging, the parcel, the movers · homes.js her places
//  rules.js what it's worth (pure) · market.js the news + 🔑 My stuff · sell.js Mr. Nu's card, Plotz, eating the kugel · visitors.js opinions · pals.js a friend's walls
//  room.js the gallery · opening.js an evening there · slip.js the folded card · crook.js Zlata's copies, the swap, the envelope · theft.js the clean square, Nebech Mutual · hum.js the one that hums · model.js the building · street.js its window
//
//  ctx.art = { on, addPlace(p), places(), owned(), at(key), worth(key?), mount(group, key), again(), enter(), debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, setState } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { holyNow, worldNow } from "../storefronts/hours.js";
import { SWITCH, ROOM, SPOT, HOURS, PIECE, L } from "./data.js";
import * as Own from "./own.js";
import * as Hang from "./hang.js";
import * as Walls from "./walls.js";
import * as Room from "./room.js";
import { ArtSet } from "./make.js";
import "./homes.js";
import * as Street from "./street.js";
import * as Market from "./market.js";
import * as Rules from "./rules.js";
import * as Sell from "./sell.js";
import "./visitors.js";
import { HUM } from "./hum.js";
import * as Pals from "./pals.js";
import * as Opening from "./opening.js";
import * as Crook from "./crook.js";
import * as Theft from "./theft.js";

const F = { shut: null }, pick = a => a[Math.floor(Math.random() * a.length)];
export const shut = () => { if (F.shut != null) return F.shut; if (holyNow()) return "holy"; const d = worldNow(), h = d.getHours() + d.getMinutes() / 60; return h < HOURS[0] || (h >= HOURS[1] && !Opening.tonight()) ? "late" : false; };
const spot = () => (Own.artOn() && ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot(SPOT) : null);
const door = () => { const s = spot(); if (!s) return null; const d = s.door || s, nx = s.nx || 0, nz = s.nz || 0; return { x: d.x, z: d.z, ux: s.ux != null ? s.ux : nz, uz: s.uz != null ? s.uz : -nx, nx, nz }; };
export function enter(from = "foot") { const I = ctx.interiors[ROOM]; if (!I || !Own.artOn() || shut()) return false; if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(ROOM, null); return true; } I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: ROOM, from }); return true; }
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    const s = { r: 2.6, door: true, room: ROOM, short: "ENTER", pos: door, label: () => (shut() ? L.shut : Opening.tonight() ? L.openLabel : L.door), act: () => { const w = shut(); if (w) { const o = ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu; if (o && ctx.foot.say) ctx.foot.say(o.obj, w === "holy" ? L.holySay : pick(L.shutSay), 3); return; } enter(); } };
    Object.defineProperty(s, "walkIn", { get: () => (Own.artOn() && !shut() ? { id: ROOM } : null) }); ctx.foot.addSpot(s);
});
ctx.art = {
    get on() { return Own.artOn(); },
    /** THE CONTRACT: a room of yours has walls she owns — 3d/docs/next/ci-gallery.md. → remover */
    addPlace: Own.addPlace, places: Own.places,
    owned: () => Own.S.own.filter(o => !o.gone).map(o => { const p = PIECE[o.id]; return { uid: o.u, id: o.id, title: p.title, artist: p.by, kind: p.kind, w: p.w, h: p.h, paid: o.paid, worth: Own.worthOf(o), place: o.k }; }),
    at: key => ctx.art.owned().filter(o => o.place === key),
    worth: (key = null) => Own.S.own.filter(o => !o.gone && (!key || o.k === key)).reduce((n, o) => n + Own.worthOf(o), 0),
    /** The alarm over the door is asleep (features/computer: the Nudnik): good for her next swap. */
    lull: Crook.lull, get lulled() { return !!Own.S.lull; },
    /** Draw what hangs under `key` into any group (its own metres): → { refresh(), tick(dt, her), dispose() } */
    mount(group, key) { let set = null; const api = { refresh() { if (set) set.dispose(); set = null; const l = Own.artOn() ? Own.at(key) : []; if (l.length) { set = new ArtSet(l.map(o => ({ id: o.id, x: o.x, y: o.y, z: o.z, ry: o.ry, flip: !!o.f, eaten: !!o.e, lamp: true }))); group.add(set.group); } }, tick(dt, her) { if (set) set.tick(dt, her); }, dispose() { if (set) set.dispose(); set = null; } }; api.refresh(); return api; },
    /** Who owns the room she's in changed: look again. */
    again: Hang.again, enter,
    /** Somebody takes a piece of hers off that place's wall (another feature's story): → { uid, id } | null. It opens ours: a clean square, the calls, and a way back. */
    steal(key, o = {}) { const q = Theft.steal(key, o.by === "plotz" ? "plotz" : "van"); return q ? { uid: q.u, id: q.id } : null; },
    /** ☂️ window 2 (features/insure): the pictures Nebech would take, and all of them at once, at theft.js's price and terms */
    insurable: () => Own.S.own.filter(o => !o.gone && !PIECE[o.id].post && Own.real(o) && o.paid >= 500 && !(o.ins > Own.S.steps)).map(o => ({ id: o.u, premium: Theft.premium(o) })),
    insureAll() { for (const x of ctx.art.insurable()) Own.byU(x.id).ins = (Own.S.steps | 0) + Rules.CROOK.ins.steps; saveSoon(); },
    debug: { SWITCH, F, Rules, S: Own.S, Own, Hang, Walls, Room, Market, Sell, Pals, Opening, Crook, Theft, HUM, HG: Hang.HG, R: Room.R, spot, door, shut, err: () => Hang.HG.err || Room.R.err || Street.W.err },
};
