// ─────────────────────────────────────────────────────────────────────────
//  features/wallst — 💹 GELT STREET (roadmap 74 B, ci/wallst; the owner, 2026-12-21: "a parody of Wall Street somewhere off
//  the highway… the stock market should start being built and should have the usual stuff of careers, retail investing for
//  newbs… hedge funds, corruption, etc"). What stands on ci/tunnel's lower-Manhattan lots (`ctx.manhattan.plots()`) and who
//  walks there. Four sessions build row 74: A `manhattan` (the tunnel, the toll, the streets + lots), B THIS (the buildings,
//  the rooms, the people), C `stocks` (the market: ctx.stocks — the board shows its prices), D `finance` (careers + crooks).
//
//  Files: data.js (THE SWITCH, the hours, names, lines) · clock.js (the market's day, THE BELL, THE BOARD) · kit.js (the room
//  kit) · exchange.js (the trading floor) · rooms.js (the brokerage, the fund's lobby + floor, the regulator, the bank tower) ·
//  hooks.js (what the others plug in) · who.js (who she is, to the street) · street.js (the buildings on the lots, the
//  statue, the carts, the walkers' routes) · outside.js (built on manhattan:built: colliders, doors, carts, the crowd by the hour)
//  ctx.wallst = { on, name, rooms, room(key), spots(key), board(), bell(T), open(), shut(), enter(key, door?),
//                 addDesk(key, def), addRoomHook(key, fn), gate(key, fn), addStand(fn), debug }
//  Events: wallst:enter { room, who } · wallst:bell { ring } · wallst:upstairs { room } · wallst:buy { id, price }
//  Parody names + our own looks only; no real prices; never advice; nothing in Dina's mode; Shabbos / Yom Tov the street rests.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, emit, setState } from "../../core/ctx.js";
import { SWITCH, ROOMS, NAMES, NAME, MKT } from "./data.js";
import { bell, board, busy, isShut, hourNow } from "./clock.js";
import { addDesk, addRoomHook, gate, addStand, SPOTS, DESKS, ROOM_HOOKS, GATES, STANDS } from "./hooks.js";
import { exchangeDebug } from "./exchange.js";
import { roomsDebug } from "./rooms.js";
import { whoIs } from "./who.js";
import { boilerApi } from "./boiler.js";
import { grillDebug } from "./grill.js";
import { penthouseDebug } from "./penthouse.js";
import { outsideDebug, doorsOpen, paperLine } from "./outside.js";
import { STREET, walkerAt, LOT_ROOM, CART_AT } from "./street.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const inApp = () => !!(typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
/** Our switch (+ the app's), and ci/tunnel's: no Manhattan on, no Gelt Street outside (the rooms themselves still open). */
export const wallstSwitch = () => SWITCH.on && (SWITCH.app || !inApp());
export const wallstOn = () => wallstSwitch() && !dina() && (!ctx.manhattan || ctx.manhattan.on !== false);

/** Walk into a room from the street: ctx.foot's soft step in (a door ref from the road for the way back out). */
function enter(key, door = null) {
    const id = ROOMS[key] || key, R = ctx.interiors && ctx.interiors[id];
    if (!R || !wallstOn()) return false;
    emit("wallst:enter", { room: id, who: whoIs() });
    if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(id, door); return true; }
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door }); };
    R.enter({ exit, door: id, from: "foot" });
    return true;
}

ctx.wallst = {
    get on() { return wallstOn(); },
    name: NAME, names: NAMES,
    /** The rooms (interior ids) by key: exchange · broker · fund · fundFloor · regulator · bank · boiler. */
    get rooms() { return Object.assign({}, ROOMS); },
    /** A room's interior id by key (or null). */
    room: key => ROOMS[key] || null,
    /** A room's named spots (room-local metres; the door at z = −D/2): { desk: { x, z, ry }, … } — for addDesk / a hook. */
    spots: key => Object.assign({}, SPOTS[key] || {}),
    /** What the exchange's big board shows now: { live (ci/stocks' real prices), rows: [{ sym, name, price, chg }] }. */
    board: () => board(),
    /** THE BELL at world hour T (default now): { open, ring: "open" | "close" | null, phase, inH }. */
    bell: T => bell(T),
    open: () => bell().open, shut: () => isShut(),
    /** How busy the street is now (0 … 1). */
    busy: () => busy(),
    enter,
    /** Are the rooms' street doors open now (7 am – 9 pm on the world's hour; shut on Shabbos / Yom Tov)? */
    doorsOpen,
    addDesk, addRoomHook, gate, addStand,
    /** 📞 the boiler room (Shtick & Sons): board(rows) writes the sales board, ring() rings its bell. */
    boiler: boilerApi,
    debug: { SWITCH, MKT, SPOTS, DESKS, ROOM_HOOKS, GATES, STANDS, hourNow, ex: exchangeDebug, rooms: roomsDebug, grill: grillDebug, penthouse: penthouseDebug, whoIs, out: outsideDebug, STREET, walkerAt, LOT_ROOM, CART_AT, paperLine },
};
