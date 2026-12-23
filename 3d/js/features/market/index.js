// ────────────────────────────────────────────────────────────────────────────
//  features/market — 🛒 GLATT MAHAL, THE BIG KOSHER SUPERMARKET (roadmap 52, ci/supermarket): a parody Thursday-night
//  mega-store in each town (Lakewood: Route 9 · Midwood: Avenue L) you walk into.
//
//   models.js  the building (code-built, merged into the town like City Hall) + the cart (also the room's)
//   place.js   town data: `uses.market` + the face kind (only while THE SWITCH is on — off, the towns keep their old face)
//   room.js    inside: aisles, carts + the cart joyride, samples, the sushi bar, the deli + its number, the line that never
//              moves, the self-checkout, the end-cap special, the back room (📦 player shops' stock runs), the Friday rush
//   list.js    📝 Ima's shopping (a features/day list item): today's three things glow on the shelves → the cart → the till
//   data.js    every number, name and line (+ THE SWITCH)
//  Buying: the shop kit (features/shops/kit.js — one buy card, special, rare, punch card, hours, keeper lines); food gives a
//  ✨ boost (ctx.perks). Coins only go out (golden rule 5): the samples and the joyride pay nothing.
//  Closed on Shabbos / Yom Tov (the kit's hours: storefronts/hours.js). Not in Dina's mode. In a 🎉 party it's a SHARED room
//  (together/rooms.js: one per town): the shoppers walk on the world clock; what she buys + her list stay hers.
//  ctx.market = { on, enter(), rush(), debug }. Events market:enter / buy / cart / joyride / sample / number / list /
//  shopping / stockrun. Stats marketShops, marketJoyrides, marketSamples.
// ────────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, setState } from "../../core/ctx.js";
import "./models.js";
import { SWITCH, GOODS as MGOODS, STOCK as MSTOCK, HOURS, KEEPER, FROM as MFROM, LIST, TOWNS, LINES, SEASONS } from "./data.js";
import { GOODS, STOCK, KIT } from "../shops/data.js";
import { LOOKS } from "../shops/goods.js";
import * as kit from "../shops/kit.js";
import { FROM } from "../perks/data.js";
import { SHARED } from "../together/rooms.js";
import { ROOM_MUSIC } from "../../score.js";
import { pick } from "../interiors/engine.js";
import { marketDef, roomDebug, rushNow, seasonNow } from "./room.js";
import * as SL from "./list.js";

// ── the shop kit learns the store's counters (goods, stock, hours, keepers) ──
Object.assign(GOODS, MGOODS);
Object.assign(STOCK, MSTOCK);
for (const k of Object.keys(MSTOCK)) { KIT.hours[k] = HOURS; KIT.keeper[k] = KEEPER[k]; }
Object.assign(FROM, MFROM);
// how the new goods stand on a counter (goods.js LOOKS: a few parts, ~0.4 m)
{
    const MAT = new Map(), mat = c => { if (!MAT.has(c)) MAT.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 })); return MAT.get(c); };
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), SPH = new THREE.SphereGeometry(0.5, 10, 8);
    const part = (g, geo, c, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat(c)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); };
    Object.assign(LOOKS, {
        sushi: g => { part(g, BOX, "#212121", 0.36, 0.03, 0.2, 0, 0.015, 0); for (let i = 0; i < 4; i++) { part(g, CYL, "#263238", 0.08, 0.06, 0.08, -0.12 + i * 0.08, 0.06, 0); part(g, CYL, "#FAFAFA", 0.06, 0.062, 0.06, -0.12 + i * 0.08, 0.062, 0); part(g, CYL, "#FF7043", 0.03, 0.064, 0.03, -0.12 + i * 0.08, 0.064, 0); } },
        platter: g => { part(g, CYL, "#212121", 0.5, 0.03, 0.5, 0, 0.015, 0); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i ? 0.15 : 0; part(g, CYL, i % 2 ? "#FF8A65" : "#FAFAFA", 0.07, 0.06, 0.07, Math.cos(a) * r, 0.06, Math.sin(a) * r); } part(g, BOX, "#E3F2FD", 0.5, 0.01, 0.5, 0, 0.12, 0); },
        deli: g => { part(g, BOX, "#D7A86E", 0.3, 0.05, 0.18, 0, 0.025, 0); part(g, BOX, "#C62828", 0.28, 0.05, 0.16, 0, 0.07, 0); part(g, BOX, "#D7A86E", 0.3, 0.05, 0.18, 0, 0.115, 0); part(g, BOX, "#FFFFFF", 0.34, 0.01, 0.22, 0, 0.0, 0); },
        cholent: g => { part(g, CYL, "#5D4037", 0.32, 0.18, 0.32, 0, 0.09, 0); part(g, CYL, "#8D4E2A", 0.29, 0.02, 0.29, 0, 0.18, 0); for (let i = 0; i < 4; i++) part(g, SPH, "#E0B070", 0.06, 0.04, 0.06, Math.cos(i * 1.6) * 0.08, 0.2, Math.sin(i * 1.6) * 0.08); },
        kugel: g => { part(g, BOX, "#C99A4B", 0.22, 0.1, 0.22, 0, 0.05, 0); part(g, BOX, "#8D5A2B", 0.22, 0.02, 0.22, 0, 0.105, 0); },
        gallon: g => { part(g, BOX, "#F5F5F5", 0.2, 0.32, 0.2, 0, 0.16, 0); part(g, BOX, "#6D4C41", 0.205, 0.12, 0.205, 0, 0.12, 0); part(g, CYL, "#1565C0", 0.07, 0.05, 0.07, 0.04, 0.345, 0); },
        pickle: g => { part(g, SPH, "#7CB342", 0.09, 0.22, 0.09, 0, 0.11, 0, 0, 0, 0.25); part(g, CYL, "#8D6E63", 0.24, 0.02, 0.24, 0, 0.01, 0); },
    });
}
// ── the room is one per town for friends (together/rooms.js) + the shops' music ──
SHARED.marketStore = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : null);
if (!ROOM_MUSIC.marketStore) ROOM_MUSIC.marketStore = ROOM_MUSIC.shopsPizza;

const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || !!G.dina || /^dina/.test(ctx.state || ""); };
export const live = () => SWITCH.on && !dina();
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || "lakewood";
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
const OPEN = "mktFront";
/** 📅 Closed for the season (all eight days of Pesach — data.js › SEASONS) → the season's entry, or null. */
const shutFor = () => { const z = SEASONS[seasonNow()]; return z && z.closed ? z : null; };
const isOpen = () => kit.open(OPEN) && !shutFor();

function canWalkIn() {
    if (!live() || !inTown() || ctx.state !== "footRun" || !ctx.interiors) return false;
    if (!TOWNS[ctx.town.id]) return false;
    const party = !!(ctx.party && ctx.party.active), roam = party && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
    if (party && !roam) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return true;
}
const OUT = { at: null, t: 0 };
function doorPos() {
    if (!canWalkIn()) return null;
    const sp = ctx.town.spot("market"), p = herPos();
    if (!sp || !p) return null;
    if (OUT.at && ctx.time < OUT.t && Math.hypot(p.x - OUT.at.x, p.z - OUT.at.z) < 4) return null;
    const d = Math.hypot(sp.x - p.x, sp.z - p.z);
    if (d < 26) { const I = ctx.interiors[marketDef.id]; if (I && I.warm) I.warm(); }
    return d < 30 ? sp : null;
}
/** Walk into this town's Glatt Mahal (a soft cut through its doors). → the engine's enter() promise, or false. */
export function enter() {
    const sp = inTown() && ctx.town.spot("market");
    if (!live() || !sp || !ctx.interiors[marketDef.id]) return false;
    if (!isOpen()) { const z = shutFor(); if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(z ? z.closedLines : LINES.closed), 2.6); return false; }
    const T = TOWNS[townId()] || TOWNS.lakewood;
    marketDef.title = T.title; marketDef.name = "Glatt Mahal"; ctx.interiors[marketDef.id].name = "Glatt Mahal";
    const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {});
    const dr = { id: "market", s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 });
    emit("shops:open", { place: "market", town: townId() });
    SL.visit();
    const exit = () => { setState("footRun", { resume: "interior", door: dr }); OUT.at = { x: sp.x, z: sp.z }; OUT.t = ctx.time + 8; };
    return ctx.interiors[marketDef.id].enter({ exit, door: "market", from: "foot" });
}

on("boot", () => {
    if (!SWITCH.on) return;
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: () => doorPos(), r: 2.6, door: true, walkIn: { id: marketDef.id }, short: "GLATT MAHAL",
        label: () => `🛒 ${isOpen() ? "GO INTO GLATT MAHAL" : "GLATT MAHAL — " + (shutFor() ? "CLOSED FOR PESACH" : kit.closedLine(OPEN))}`, act: () => enter() });
    // 📍 on the 📱 Map (features/pins), both towns: the doors' spot
    if (ctx.pins && ctx.pins.add) for (const t of Object.keys(TOWNS)) {
        try { ctx.pins.add({ id: `${t}:market`, town: t, spot: "market", cat: "shops", icon: LIST.icon, name: "Glatt Mahal", sub: `the supermarket · ${TOWNS[t].street}` }); } catch (e) { /* (the map without it) */ }
    }
    // 📝 Ima's list: the Thursday-night shopping (once a day like every item; done when she pays at a till)
    if (ctx.day && ctx.day.addItem) ctx.day.addItem("errand", { id: LIST.id, kind: "event", ev: "market:shopping", icon: LIST.icon, short: LIST.short, place: "market", text: LIST.text, get ima() { return LIST.ima; }, can: () => !shutFor() });
});

ctx.market = {
    get on() { return live(); },
    enter, rush: () => rushNow(), season: () => seasonNow(),
    debug: { SWITCH, SL, room: roomDebug, def: marketDef, canWalkIn, doorPos, OUT },
};
