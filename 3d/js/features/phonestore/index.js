// ─────────────────────────────────────────────────────────────────────────
//  features/phonestore — 📱 KUMQUAT, THE PHONE STORE (roadmap 59 (a), ci/phonestore; behind SWITCH.on / ?phonestore=1)
//
//  The owner (2026-12-06): "apple parody store with options to upgrade the users phone for better features." A parody store
//  with its OWN name + look (a kumquat — never a real mark) at Midwood's Kings Hwy, in the storefront that already said
//  "NOW A PHONE STORE — coming soon"; her 📱 becomes a thing she OWNS:
//   data.js     THE ONE TABLE `PHONES` (Kumquat Mini → 7 → 7 Pro → 7 Pro Max Ultra), what each adds (`ADDS`), CASES, TUNE, lines
//   rules.js    the money, pure: the trade-in (a discount, never coins), what a model can do, a sane save
//   state.js    her phone (the save) + the two things that change it — every coin through garage/buy.js (never below 0)
//   front.js    the storefront: the claim (storefronts' NAMED row `reserved: "phonestore"`), the lit windows + logo, the pin
//   room.js     inside: the white glass box, the phones table (the card), the Maven Bar (Dovi ASKS: a phone / a case)
//   phonefx.js  what her phone does: 📷 speed cameras · 🚓 cops near her · 🚗 Find My Car on the 📱 Map; the handset's
//               finish + notch + her case; the case on her 3D phone in the car (journey/phone.js asks caseHex())
//   hack.js     landing 2 (roadmap 59 b): 📡 the Kumquat Remote — a 📱 app on a 7 and up: tamper's city things from across
//               the street, each with a LOCK her phone's tier must meet; a drawn timing ring + City Hall's trace bar (a better
//               phone traces slower: SECURITY); in → tamper's flag (`ctx.tamper.raise(id, { via: "phone" })`), traced → its bill
//  Nothing she has today is taken away: the Mini is the phone she had (every app), always hers. Coin sink only (golden
//  rule 5). Off in Dina's mode. Her model + case are hers alone (nothing sent — nobody sees inside her pocket); the store
//  is the world's (everyone sees it).
//
//  ctx.phonestore = { on, live, model() → PHONES row, can(k) (cams | cops | car), caseHex(), owned(), buy(id), case(id),
//    priceOf(id), tradeIn(id), debug }
//  events phonestore:remote { kind, site } · phonestore:traced { kind, site } · phonestore:buy { id, price, off, from } · phonestore:case { id, price } · phonestore:model { id } · phonestore:enter
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import { SWITCH, ID, PHONES, BY_ID, CASES, TUNE } from "./data.js";
import * as R from "./rules.js";
import { SV, LIVE, live, buyPhone, getCase, model, can, caseHex, reset } from "./state.js";
import { FS, claimTown, drop, frontHere, enter, shopOpen } from "./front.js";
import { ROOM_ID, phonesCard, casesCard } from "./room.js";
import { FX, syncCars, dressHandset } from "./phonefx.js";
import { HK, targets, begin, settle, quit, hasRemote } from "./hack.js";

// ── the switch (the tamper / bank way) ──
const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get(ID);
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bphonestore\b/.test(Q);

const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
LIVE.fn = () => SWITCH.on && !dina();

// (the front: claimed as the town builds — and again if storefronts' list came after us)
let t = 0;
hook("hud", dt => {
    t -= dt || 0.033;
    if (t > 0) return;
    t = 1;
    if (SWITCH.on && ctx.town && ctx.town.active && !FS.f) claimTown();
    else if (!live() && FS.f) drop();
});

ctx.phonestore = {
    get on() { return SWITCH.on; },
    get live() { return live(); },
    /** The phone in her hand: its PHONES row. */
    model: () => Object.assign({}, model()),
    /** Can her phone do k now? (cams | cops | car) */
    can: k => live() && can(k),
    /** Her case's colour (or null). */
    caseHex: () => (live() ? caseHex() : null),
    owned: () => SV.owned.slice(),
    /** Buy phone `id` (its price less the trade-in). → { ok, why?, paid?, off? } */
    buy: id => (live() ? buyPhone(id) : { ok: false, why: "off" }),
    /** Buy / put on case `id`. → { ok, why?, paid? } */
    case: id => (live() ? getCase(id) : { ok: false, why: "off" }),
    priceOf: id => R.priceFor(SV, id),
    tradeIn: id => R.tradeIn(SV, id),
    on_(v = true) { SWITCH.on = !!v; },
    /** 📡 the Remote: the city things in reach [{ id, kind, street, d, why }] · is the app on her phone */
    remote: { targets: () => targets(), get has() { return hasRemote(); } },
    debug: { HK, begin, settle, quit, SV, R, FS, FX, SWITCH, PHONES, BY_ID, CASES, TUNE, ROOM_ID, claimTown, drop, frontHere, enter, shopOpen, phonesCard, casesCard, syncCars, dressHandset, reset },
};
on("boot", () => { try { syncCars(); } catch (e) { /* */ } });
