// ─────────────────────────────────────────────────────────────────────────
//  features/purpose — 🧭 PLACES AND THINGS WORTH GOING FOR (ci/purpose; the owner, 2026-12-07: "a player doesn't have much
//  reason to say go shopping at the moment or to fly to israel"; plan + audit + the owner's 10 decisions:
//  3d/docs/next/ci-purpose.md). The GLUE between features: it owns no place; it adds to theirs through their public
//  ctx APIs + events, each addition labelled (golden rule 13).
//
//  Stage 1 — WHAT SHE OWNS DOES SOMETHING (switch data.js › SWITCH.s1):
//    look.js     👗 her outfit's LOOK (dressy points + a style): 🥸 a change of clothes unseen while wanted = a new face to
//                the cops · 💬 people's lines read it · 🚪 fancy doors (below) · the look said after every change
//    kitchen.js  🍲 groceries (Glatt Mahal's end-cap) → ✋ Cook at the stove of a home she owns → Home cooked (perks engine);
//                her hands or the trunk of her car parked by the store decide how many bags; a car's seats + trunk on its card
//  Stage 2 — PEOPLE NEED THINGS (switch SWITCH.s2):
//    week.js     📅 Ima's list names the weekday's errand (Thu: the big shop · Fri: challah + flowers · Sun: the dry cleaning)
//    simcha.js   🎉 a family simcha one afternoon a real week at the Avenue M Ballroom (family's HALL_HOOKS): the first door
//                that says no (not dressed for it), a gift from a shop in town, its own room (Fed from the smorgasbord)
//    needs.js    📍 from the Kumquat 7 Pro her open errands are pins on the 📱 Map + a row; the Max's radar glows near one
//  Stage 2c — THE BLOCK ASKS (switch SWITCH.s2c; react situations, ctx.react.add):
//    asks.js     🙋 the rows (pure): Mrs. Fruchter's shop at Glatt Mahal · Mrs. Birnbaum's babka · Ezzy to the simcha
//    errands.js  what she did about each yes (only what she does after it counts) → their next beat; the open ones pinned
//  Service: ctx.purpose { on(stage), needsOn, look(), lookKey(), carKey(), dressed(code), townLook(town), lineFor(town), meals(),
//    trunkOf(car), seatsOf(car), debug }
//  Events: purpose:disguise {how} · purpose:groceries {servings} · purpose:cooked {from, left} · purpose:serve
//  Save: store("purposeKitchen") (kitchen.js). Never in Dina's mode; nothing here pays coins (golden rule 5).
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook } from "../../core/ctx.js";
import { HOOKS as CROWD_HOOKS } from "../homes/crowd.js";
import { enterStore, groceriesHot, GROC } from "./groceries.js";
import { placeNear } from "../goodfor/index.js";
import { current } from "../interiors/engine.js";
import { CUR as RE_CUR } from "../realestate/house.js";
import { SWITCH, STYLE_NAME, L, IL_WEAR } from "./data.js";
import { PIECES } from "../clothes/data.js";
import { LOOK, look, dressed, townLook, lineFor, onEnter, onChange, toastLook } from "./look.js";
import { KITCHEN, meals, trunkOf, seatsOf, stoveHot, served } from "./kitchen.js";
import { initWeek, WEEK_DBG } from "./week.js";
import { initNeeds, NEEDS_DBG } from "./needs.js";
import { initSimcha, SIMCHA_DBG } from "./simcha.js";
import { initErrands, openAsks, ERRANDS_DBG } from "./errands.js";
import { initCase, suitcase, CASE_DBG } from "./suitcase.js";
import { initGoods, GOODS_DBG } from "./goods.js";
import { initGifts, giftsApi, GIFTS_DBG } from "./gifts.js";
import { initTourJob, TOURJOB_DBG } from "./tourjob.js";
import { initImported, importedApi, IMPORTED_DBG } from "./imported.js";
import { initSemYear, reference, SEMYEAR_DBG } from "./semyear.js";

export const ID = "purpose";
// ── THE SWITCHES ──
const Q = (typeof location !== "undefined" && location.search) || "";
const QP = (Q.match(/[?&]purpose=([^&]*)/) || [])[1];
const force = QP === "1" || QP === "on" ? true : QP === "0" || QP === "off" ? false : null;
if (force != null) for (const k of Object.keys(SWITCH)) SWITCH[k] = force;
if (ctx.TEST && force == null) { const t = /[?&]enable=[^&]*\bpurpose\b/.test(Q); for (const k of Object.keys(SWITCH)) SWITCH[k] = t; }

const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
/** Is stage `n` on for her right now? */
export const live = (n = 1) => !!SWITCH["s" + n] && ctx.enabled(ID) && !dina();

// ── 📅 stage 2: the week (Ima's list by weekday) + 📍 her errands on the Map (a 7 Pro and up) ──
initWeek(() => live(2));
initNeeds(() => live(2));
initSimcha(() => live(2));
// ── 🙋 stage 2c: the block's people ask her for errands at real places (react rows; their own switch) ──
initErrands(() => live(2) && live("2c"));
// (stage 3's two earned pieces join clothes' list — never on a rack: `prize`)
for (const p of IL_WEAR) if (!PIECES.some(x => x.id === p.id)) PIECES.push(p);
// ── 🧳 stage 3: Israel gives what home can't — 3a her suitcase ──
initCase(() => live(3) && !!(ctx.abroad && ctx.abroad.on));
// 3b: the things sold only there (a stall in the shuk, a kiosk in Tel Aviv) → into the suitcase
initGoods(() => live(3) && !!(ctx.abroad && ctx.abroad.on), !!SWITCH.s3);
// 3c: what's on her shelf is given by hand (Ima at home, Bubbe at the simcha) + Ima's list asks for it
initGifts(() => live(3) && live("3c"));
// 3c part 2c: the spare packs → her own shop's IMPORTED stand (profit inside playershops' 450-a-day orders ledger)
initImported(() => live(3) && live("3c") && ctx.enabled("playershops") && !!(ctx.G && ctx.G.mode !== "dina"));
// 3d: a little paid work there (the lost tour on Zion Square, the paid courier box) — capped on earn's real-day ledger
initTourJob(() => live(3) && live("3d") && ctx.enabled("earn"));
// 3e: the sem year adds up → a graduation → the reference (careers reads ctx.purpose.reference())
initSemYear(() => live(3) && live("3e") && !!(ctx.abroad && ctx.abroad.on));

// ── 👗 the look ──
on("interior:enter", () => { try { onEnter(live(1)); } catch (e) { console.error("[purpose] enter", e); } });
on("clothes:changed", e => {
    if (!live(1)) return;
    try {
        const cur = current();
        const sayFn = t => { try { if (cur && cur.lulu && cur.bubble) cur.bubble(t, cur.lulu.obj, 2.8); } catch (err) { /* */ } };
        const how = onChange(true, e, sayFn);
        if (how !== "outfit" && how !== "jumpsuit") toastLook();      // (the law's own toast says the disguise)
    } catch (err) { console.error("[purpose] look", err); }
});

// ── 🍲 her own kitchen: the stove's ✋ (realestate's room, built — added from outside like perks' bed) ──
on("interior:enter", e => {
    if (!live(1) || !e || e.id !== "realestateHouse") return;
    try {
        const rt = current(), V = rt && rt.data && rt.data.V;
        if (!rt || !rt.hot || !V || !V.owner || V.tenant || RE_CUR.mode !== "owner") return;
        const n = (V.kinds || []).length, bz = V.bz != null ? V.bz : 0;
        const kx = n === 3 ? V.cx[0] : V.lx - 1.4;
        const sx = n === 3 ? kx - 2.0 : kx - 0.5;
        if (n !== 3 && V.B && V.B.box) { V.B.box(0.34, 0.06, 0.34, "#37474F", sx, 0.93, bz + 0.33); V.B.box(0.26, 0.2, 0.26, "#B0BEC5", sx, 1.06, bz + 0.33); }
        // (free floor in front of the stove / the pot, clear of the room's own ✋ — the window's sits by the counter in a cozy house)
        const at = [{ x: sx, z: bz + 1.05 }, { x: sx - 0.6, z: bz + 1.0 }, { x: sx + 0.5, z: bz + 1.6 }].find(p => rt.hots.every(h => Math.hypot(h.x - p.x, h.z - p.z) >= 1.0))
            || placeNear(rt, { x: sx, z: bz + 1.05 }) || { x: sx, z: bz + 1.05 };
        stoveHot(rt, at.x, at.z);
    } catch (err) { console.error("[purpose] stove", err); }
});

// ── 🛒 groceries at Glatt Mahal (the end-cap's neighbour ✋) ──
on("interior:enter", e => {
    if (!live(1) || !e || e.id !== "marketStore") return;
    try { enterStore(); const rt = current(); if (rt && rt.hot) groceriesHot(rt); } catch (err) { console.error("[purpose] groceries", err); }
});

// ── 👯 a friend at her table gets the meal too: the host says so in her party state for a moment (d.x.pc = "home|t") ──
const SHARE = { clearT: 0, seen: "", t: 0 };
on("purpose:serve", () => {
    const P = ctx.party;
    if (!P || !P.active || !P.setX || RE_CUR.mode !== "owner" || !RE_CUR.rec) return;
    try { P.setX("pc", `${RE_CUR.rec.id}|${Date.now()}`); } catch (err) { /* */ }
    clearTimeout(SHARE.clearT);
    SHARE.clearT = setTimeout(() => { try { P.setX("pc", null); } catch (err) { /* */ } }, SHARE_MS);
});
const SHARE_MS = 20000;
hook("hud", dt => {
    if ((SHARE.t += dt || 0) < 1) return;
    SHARE.t = 0;
    const P = ctx.party;
    if (!live(1) || !P || !P.active || RE_CUR.mode !== "visit" || !RE_CUR.rec || ctx.state !== "interior") return;
    try {
        for (const pl of P.players || []) {
            if (pl.me) continue;
            const pe = P.peer && P.peer(pl.uid), v = pe && pe.x && pe.x.pc;
            if (typeof v !== "string" || v === SHARE.seen) continue;
            const [home, t] = v.split("|");
            if (home !== RE_CUR.rec.id || !(Date.now() - (+t || 0) < SHARE_MS + 5000)) continue;
            SHARE.seen = v;
            served(pl.name || "a friend");
        }
    } catch (err) { console.error("[purpose] share", err); }
});

// ── 💬 people read her look (homes' crowd: now and then, instead of their own line) ──
const HI = { t: -1e9, p: 0.35, gap: 40 };
on("boot", () => {
    CROWD_HOOKS.sayHi = () => {
        if (!live(1) || Math.random() > HI.p || ctx.time - HI.t < HI.gap) return null;
        const line = lineFor(ctx.town && ctx.town.id);
        if (line) HI.t = ctx.time;
        return line;
    };
    // 🏎️ Sal sees money walk in: his haggle opens under the sticker (connect's one waiting offer; a sink's discount, never coins)
    try {
        if (ctx.connect && ctx.connect.add) ctx.connect.add({ id: "purposeSal", who: "sal", where: "greet:sal", cap: { days: 1 }, offer: true,
            when: () => live(1) && dressed("luxury"),
            line: () => L.salLine, effect: (c, A) => A.offer({ kind: "open", where: "sal", pct: SAL_PCT, days: 1, say: L.salSay, wait: L.salWait }),
            knows: () => L.salKnows });
    } catch (err) { console.warn("[purpose] sal", err); }
});
const SAL_PCT = 0.05;

ctx.purpose = {
    get on() { return live(1); },
    /** Stage 2's needs layer is live (the phone store's 7 Pro card line asks this — roadmap 59). */
    get needsOn() { return live(2); },
    /** A short signature of what she's wearing now (the Bureau's van remembers it — roadmap 59 (c)). */
    lookKey: () => { try { return ctx.clothes && ctx.clothes.encode ? String(ctx.clothes.encode(ctx.clothes.current())) : ""; } catch (e) { return ""; } },
    /** …and of the car the cops would describe: her car's skin / the shell she's in + its paint (Paint & Pray changes it). */
    carKey: () => { const sh = ctx.foot && ctx.foot.shellObj, pc = ctx.streets && ctx.streets.paint && ctx.streets.paint.color; return `${(ctx.car && ctx.car.skinKey) || "pink"}|${sh ? sh.uuid : "own"}|${pc ? pc.name : ""}`; },
    stage: n => live(n),
    /** Did she say yes to this neighbor's errand, and is it still open? ("shop": the shelves at Glatt Mahal ask.) */
    askOpen: id => openAsks().some(a => a.id === id),
    look, dressed, townLook, lineFor, meals, trunkOf, seatsOf,
    /** 🧳 Her suitcase (stage 3a): { where, cap, count, left, items(), home(), total(id), cant(), add(id), take(id), fullLine() }. */
    suitcase,
    /** 🎁 Stage 3c: { imaWeek() — Ima's dinners are the full Fed now, given() }. */
    gifts: giftsApi,
    /** 🏷️ her shop's Imported stand: { bag, shelf, sold } (imported.js) */
    imported: importedApi,
    /** 🎓 Stage 3e: the sem's reference letter is hers (careers: one reference in an application). */
    reference,
    /** A car's seats + trunk (its card) → { seats, trunk } | null (stage 1 off). */
    carry: k => (live(1) ? { seats: seatsOf(k), trunk: trunkOf(k) } : null),
    /** …as one plain line ("Seats 4 · Trunk 2 grocery bags") | "". */
    carLine: k => (live(1) ? L.carTrunk(seatsOf(k), trunkOf(k)) : ""),
    /** A clothes piece's tag on the shop's card: "Dressy ★★ · Lakewood classic" | "" (off). */
    pieceTag: id => { if (!live(1)) return ""; const pl = LOOK.pieceLook(id); return `Dressy ${pl.p ? "★".repeat(Math.min(3, pl.p)) : "—"}${pl.kill ? " (casual)" : ""} · ${STYLE_NAME[pl.style] || ""}`; },
    /** The realtor's "what a home gives" (perks' HOME_LINE) with her kitchen first. */
    homeLine: base => L.homeBuy + " " + String(base || "").replace(/^Yours:\s*/, ""),
    debug: { SWITCH, LOOK, KITCHEN, GROC, SHARE, HI, L, WEEK: WEEK_DBG, NEEDS: NEEDS_DBG, SIMCHA: SIMCHA_DBG, ERRANDS: ERRANDS_DBG, CASE: CASE_DBG, GOODS: GOODS_DBG, GIFTS: GIFTS_DBG, TOUR: TOURJOB_DBG, SEM: SEMYEAR_DBG, IMPORTED: IMPORTED_DBG },
};
