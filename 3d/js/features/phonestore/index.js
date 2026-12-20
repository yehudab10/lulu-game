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
//   phonefx.js  what her phone does: 📷 speed cameras · 🚓 cops near her on the 📱 Map · 📡 the radar buzz; the handset's
//               finish + notch + her case; the case on her 3D phone in the car (journey/phone.js asks caseHex())
//   remote.js   📡 THE REMOTE (stage 2, its own switch REMOTE.on / ?remote=1): tampering from her phone, inside the 📱 Map
//               (a reach ring + the city boxes, rows, a tap game, Gary's trace) — ctx.tamper.raise(via phone) / traced()
//   bureaurules.js + bureau.js  🕴️ THE BUREAU OF BEEPS (stage 3, its own switch BUREAU.on / ?bureau=1): a big NEW record →
//               a 💬 row, the flower van down her block, the knock at home in the morning (it ASKS) → a fine, a day's hold
//               on her cards, a short fed stay (out at her own door) — never her phone, homes, cars or save; nothing pays
//  Nothing she has today is taken away: the Mini is the phone she had (every app), always hers. Coin sink only (golden
//  rule 5). Off in Dina's mode. Her model + case are hers alone (nothing sent — nobody sees inside her pocket); the store
//  is the world's (everyone sees it).
//
//  ctx.phonestore = { on, live, model() → PHONES row, can(k) (cams | cops | radar | needs), glowNear(fn), caseHex(), owned(), buy(id), case(id),
//    priceOf(id), tradeIn(id), remote { on, has, targets(), begin(id), press(), step(dt), quit(), hacks(), traced() },
//    bureau() → { step } (0 quiet · 1 the line clicks · 2 the van), bureauOn, debug }
//  events phonestore:bureau { step, … } · phonestore:knock { where } · phonestore:buy { id, price, off, from } · phonestore:case { id, price } · phonestore:model { id } · phonestore:enter · phonestore:remote { kind, site } · phonestore:traced { kind, site }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import { SWITCH, ID, PHONES, BY_ID, CASES, TUNE } from "./data.js";
import * as R from "./rules.js";
import { SV, LIVE, live, buyPhone, getCase, model, can, caseHex, reset } from "./state.js";
import { FS, claimTown, drop, frontHere, enter, shopOpen } from "./front.js";
import { ROOM_ID, phonesCard, casesCard, effLine } from "./room.js";
import { FX, GLOW, radarScan, dressHandset } from "./phonefx.js";
import { RM, has as remoteHas, targets as remoteTargets, begin as remoteBegin, press as remotePress, step as remoteStep, quit as remoteQuit } from "./remote.js";
import { REMOTE, BUREAU } from "./data.js";
import { BU, B as bureauCase, knock as bureauKnock, dropVan as bureauDrop, scoreNow as bureauScore, bureauInfo, on_ as bureauLive, tick as bureauTick, windowSpot as bureauWindow } from "./bureau.js";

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
    /** Can her phone do k now? (cams | cops | radar | needs — "needs": features/purpose's errands on the Map, from the 7 Pro) */
    can: k => live() && can(k),
    /** Her case's colour (or null). */
    caseHex: () => (live() ? caseHex() : null),
    owned: () => SV.owned.slice(),
    /** Buy phone `id` (its price less the trade-in). → { ok, why?, paid?, off? } */
    buy: id => (live() ? buyPhone(id) : { ok: false, why: "off" }),
    /** Buy / put on case `id`. → { ok, why?, paid? } */
    case: id => (live() ? getCase(id) : { ok: false, why: "off" }),
    /** The phones + cases cards for ANOTHER room on the interiors engine (features/campus: Kumquat's flagship store — one
     *  catalogue, the same prices): cards.phones(rt) / cards.cases(rt) — rt.byId.maven (+ maven2) bubble, rt.data.phones spin. */
    cards: { phones: rt => phonesCard(rt), cases: rt => casesCard(rt) },
    priceOf: id => R.priceFor(SV, id),
    tradeIn: id => R.tradeIn(SV, id),
    /** The Max's radar also glows when fn(x, z) (her car's spot) is true — another feature's places (features/purpose: a
     *  place on her list). Cops + cameras first; one rumble as it starts, nothing else. */
    glowNear(fn) { if (typeof fn === "function" && !GLOW.includes(fn)) GLOW.push(fn); },
    on_(v = true) { SWITCH.on = !!v; },
    /** 📡 the Remote (stage 2; inside the Map): has · targets() · begin(siteId) · press() · step(dt) · quit() */
    remote: {
        get on() { return REMOTE.on; },
        get has() { return remoteHas(); },
        targets: () => remoteTargets(),
        begin: id => remoteBegin(id),
        press: () => remotePress(),
        step: dt => remoteStep(dt),
        quit: why => remoteQuit(why),
        hacks: () => SV.hacks | 0,
        traced: () => SV.traced | 0,
        on_(v = true) { REMOTE.on = !!v; },
    },
    /** 🕴️ The Bureau's case on her: { step } (0 quiet · 1 the line clicks · 2 the van down her block). */
    bureau: () => bureauInfo(),
    get bureauOn() { return bureauLive(); },
    bureauOn_(v = true) { BUREAU.on = !!v; },
    debug: { BU, BUREAU, bureauCase, bureauKnock, bureauDrop, bureauScore, bureauTick, bureauWindow, SV, R, FS, FX, SWITCH, PHONES, BY_ID, CASES, TUNE, ROOM_ID, claimTown, drop, frontHere, enter, shopOpen, phonesCard, casesCard, radarScan, dressHandset, reset, RM, REMOTE, GLOW, effLine },
};
