// ─────────────────────────────────────────────────────────────────────────
//  features/impound — 🚗 GETTING AN IMPOUNDED CAR BACK (roadmap 30, ci/impound; the owner 2026-11-27: "when a car is
//  impounded - we need a way for the player to get their car back … for cost. Also add a way for a player to break
//  into the impounding thing and attempt to get their car back illegally.")
//
//  Her car is IMPOUNDED when the law walks her out of a precinct on foot (features/places: walkOut(impound) shows her own
//  car behind the impound lot's fence; ctx.foot.ownCar === "gone"). Before: the gate only said a line and the car came
//  back with the next run at home. Now:
//   • THE LEGAL WAY — one fee (data.js FEE: 120, the very first time 60; a coin SINK, never below 0), paid at ONE of:
//       the impound lot's own window (✋ at its gate — "the desk of the place holding it") · City Hall's PERMITS window
//       (features/cityhall addWindowHook: "vehicle release, in triplicate") · 📞 Contacts › City Hall (CONTACT_EXTRAS,
//       two taps). City Hall / the phone hand her a release slip; ✋ at the gate with it (or paying right there) → the
//       gate rattles open and her car rolls out to the kerb: she gets in and drives off. Can't afford it → told so, and
//       today's fallback stands: the car is back at her house next time she's home (a new run) — nobody is ever stuck.
//   • THE ILLEGAL WAY — breakin.js: the loose fence panel, Bruno the night guard + a sweeping camera (view cones), ✋
//       hotwire her OWN car, out through the gate. Seen → his ⚠️ look, seen again → a foot chase → caught = GRAND THEFT
//       AUTO (HER OWN CAR) in court (law.addCharge) and the car stays in (the fee still owed). One try a REAL day: after
//       it Bruno is "extra awake" (wider light, no breaks).
//  Where the car is held = the town she walked out of (ctx.civic decides — any `impound` spot a place registers works:
//  the town precincts now, ci/roadside's trooper yards when they give ctx.civic an impound spot).
//  Finding it: the objective line's LOWEST slot (H.OBJ.info) — "🚗 Your car is impounded · City Hall or the precinct";
//  the 📱 Map through ctx.pins when it exists (ci/hud). No toasts or texts beyond the one payment line.
//  ctx.impound { held, released, fee(), pay(where), gate(), gateLabel(), release(how), debug } · events impound:<ev>.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { kerbAt } from "../places/out.js";
import { addWindowHook } from "../cityhall/lobby.js";
import { CONTACT_EXTRAS } from "../cityhall/pay.js";
import { ID, FEE, CHARGE, AID, L, TOW, TL, TUNE } from "./data.js";
import { registerTow, registerShow, SHOW, shareAt } from "./tow.js";
import { BRG, bringTick, cancelBring, land, stage, dropSpot } from "./bring.js";
import { BR, breakTick, breakReset, panelSpot, startBreakIn, breakApi, rollGate } from "./breakin.js";
import { TOW_FEE, L as CL } from "../cars/data.js";
import { SKINS } from "../../car.js";
import { lapPlaces } from "../world/lapmap.js";

export const SAVE = store(ID, { paid: 0, breakDay: "", breaks: 0, clean: 0, slip: null, bring: null, slips: {}, more: [] });
if (!SAVE.slips || typeof SAVE.slips !== "object") SAVE.slips = {};
if (!Array.isArray(SAVE.more)) SAVE.more = [];
/** Paid for, car by car (`slip` = the newest; two cars held: the second payment used to wipe the first one out), and the ones Tuvia brings
 *  after the one he is on (`more`). */
const paid = k => !!k && (SAVE.slip === k || !!SAVE.slips[k]);
const addSlip = k => { if (SAVE.slip) SAVE.slips[SAVE.slip] = 1; SAVE.slips[k] = 1; SAVE.slip = k; };
const dropSlip = k => { delete SAVE.slips[k]; if (SAVE.slip === k) SAVE.slip = Object.keys(SAVE.slips)[0] || null; };
const coming = k => !!k && (SAVE.bring === k || SAVE.more.includes(k));
/** That order is done (or off): on to the next car she paid to have brought. */
function nextBring(k) {
    SAVE.more = SAVE.more.filter(q => q !== k);
    if (SAVE.bring !== k) return;
    SAVE.bring = SAVE.more.shift() || null; BRG.due = null; BRG.away = false;
}
/** Per run: where her car is held + whether the release is paid. */
export const IM = { held: null, released: false, log: [], chip: null, chipTxt: "", pinRm: null };
export function log(ev, d = {}) { IM.log.push(Object.assign({ ev, t: +ctx.time.toFixed(2) }, d)); if (IM.log.length > 60) IM.log.shift(); emit("impound:" + ev, d); }
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const pick = a => a[Math.floor(Math.random() * a.length)];
const carName = k => (k && SKINS[k] ? SKINS[k].name : "car");
const inTown = () => !!(ctx.town && ctx.town.active);
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun");
export const fee = () => (IM.held && IM.held.why === "tow" ? TOW_FEE : SAVE.paid > 0 ? FEE.normal : FEE.first);
/** The release of car `key` (a tow: TOW_FEE; an arrest: the first-time / normal price). */
export function feeFor(key) {
    const r = key && ctx.cars && ctx.cars.where ? ctx.cars.where(key) : null;
    return r && r.why === "tow" ? TOW_FEE : SAVE.paid > 0 ? FEE.normal : FEE.first;
}
/** features/cars keeps where every car is: then the impound holds whichever cars ctx.cars says (any number, kept across
 *  runs and reloads — no auto-return), a paid slip is saved per car, and a tow (not an arrest) costs TOW_FEE. */
const carsOn = () => !!(ctx.cars && ctx.cars.held && ctx.enabled("cars"));
/** Where she is, as an impound's key: the town's id, or (on the highway, by a roadside place's yard — ci/roadside's Trooper
 *  Post 7 / the Weigh Station) "hw:<its id>" — the same key a car impounded there is held under. */
function hereKey() {
    if (inTown()) return ctx.town.id;
    const sp = ctx.civic && ctx.civic.spot ? ctx.civic.spot("impound") : null;
    return sp && sp.hw ? "hw:" + sp.hw : null;
}
/** The car it is about: behind this fence first (a paid one: its slip opens the gate), and not one that's on Tuvia's list while another isn't. */
function pickHeld() {
    const here = hereKey(), all = ctx.cars.list().filter(c => c.kind === "impound");
    const at = here ? all.filter(c => c.town === here) : [], pool = at.length ? at : all, free = pool.filter(c => !coming(c.key)), from = free.length ? free : pool;
    const c = at.length ? from.find(q => paid(q.key)) || from[0] : from.find(q => !paid(q.key)) || from[0];
    return c ? { key: c.key, town: c.town, why: c.why || "arrest" } : null;
}
function syncHeld() {
    if (!carsOn()) return;
    const h = pickHeld();
    if (!h) { IM.held = null; IM.released = false; return; }
    if (!IM.held || IM.held.key !== h.key || IM.held.town !== h.town) {
        IM.held = { town: h.town, key: h.key, why: h.why, at: ctx.time };
        if (heldHere() && !carObj() && ctx.civic && ctx.civic.impound && ctx.civic.ready && ctx.civic.ready()) ctx.civic.impound.show(true);
    }
    IM.released = paid(h.key);
}
const brokeLine = () => fill(carsOn() ? CL.brokeKeep : L.broke, { fee: fee(), have: wallet.coins });
const carObj = () => (ctx.civic && ctx.civic.impound ? ctx.civic.impound.car() : null);
/** Is her car held where she is (behind THIS fence — a town's, or a roadside yard's)? (A roadside yard's used to be keyed
 *  null and never matched: its gate never opened — the car stayed in for good.) */
const heldHere = () => !!(IM.held && IM.held.town && hereKey() === IM.held.town);
const live = () => ctx.enabled(ID);

// ── when she's walked out on foot and her car stays behind the fence ────
on("places:out", e => {
    if (!live() || !e || e.car || !(ctx.foot && ctx.foot.ownCar === "gone") || !carObj()) return;
    const where = e.town || (e.hw ? "hw:" + e.hw : null);          // (a roadside place's yard: "hw:trooper" / "hw:weigh")
    if (carsOn()) {
        // (the car she was using; in a borrowed ride her own cars are wherever they are — nothing to hold)
        ctx.cars.impounded(where); IM.held = null; syncHeld();
        if (IM.held && IM.held.town === where) log("held", { town: where, key: IM.held.key });
        else if (!heldHere() && ctx.civic.impound) ctx.civic.impound.show(false);
        return;
    }
    IM.held = { town: where, at: ctx.time }; IM.released = false;
    log("held", { town: where });
});
on("run:start", () => { breakReset(); if (carsOn()) { IM.held = null; syncHeld(); return; } IM.held = null; IM.released = false; });   // (without features/cars: a new run = the car is home again)
on("title", () => { breakReset(); if (carsOn()) return; IM.held = null; IM.released = false; });
on("town:enter", () => { if (heldHere() && !carObj() && ctx.civic.impound) ctx.civic.impound.show(true); });
on("town:leave", () => breakReset());
// (she got into her own car some other way — a new run, the knock-out's tow…: nothing held any more)
on("state", ({ to }) => { if (!carsOn() && IM.held && to === "playing" && ctx.foot && !ctx.foot.active && ctx.foot.ownCar !== "gone") { IM.held = null; IM.released = false; } });

// ── paying ────────────────────────────────────────────────────────────────
/** Pay the release (where: gate | cityhall | phone | map; bring: Tuvia brings it to her). → "paid" | "broke" | "none". */
export function pay(where, bring = false) {
    if (!IM.held || IM.released) return "none";
    const f = fee();
    if (wallet.coins < f || !wallet.spend(f)) { log("broke", { where, fee: f, have: wallet.coins }); return "broke"; }
    IM.released = true;
    if (carsOn() && IM.held.key) addSlip(IM.held.key);
    if (IM.held.why !== "tow") SAVE.paid++;
    saveSoon();
    emit("stat", { id: "impoundPaid", n: 1 });
    log("paid", { where, fee: f, bring: !!bring });
    if (bring && carsOn() && IM.held.key) orderBring(IM.held.key);
    return "paid";
}
/** Pay for car `key` (the 📱 Map's row names it — it may not be the one IM.held picked). */
export function payFor(key, where, bring = true) {
    if (!carsOn()) return pay(where, bring);
    const r = ctx.cars.where(key);
    if (!r || r.kind !== "impound") return "none";
    if (paid(key)) { if (bring && !coming(key)) orderBring(key); return "none"; }
    IM.held = { town: r.town, key, why: r.why || "arrest", at: ctx.time }; IM.released = false;
    return pay(where, bring);
}

// ── 🚛 "Bring it to me" (bring.js + tow.js: Tuvia's truck brings the paid-for car to where she is) ──
function orderBring(key) {
    addSlip(key);
    if (SAVE.bring && SAVE.bring !== key) { if (!SAVE.more.includes(key)) SAVE.more.push(key); saveSoon(); log("order", { key, after: SAVE.bring }); return; }      // (one truck, one car at a time)
    SAVE.bring = key; saveSoon();
    BRG.due = null; BRG.away = false;
    log("order", { key });
}
/** The car is down beside her: nothing held any more (its lot shows no car), the slip + the order spent. */
function delivered(key) {
    nextBring(key); dropSlip(key);
    saveSoon();
    if (IM.held && IM.held.key === key) { IM.held = null; IM.released = false; }
    try { if (ctx.civic && ctx.civic.impound && carObj() && !(ctx.cars.held(hereKey()))) ctx.civic.impound.show(false); } catch (e) { /* no lot here */ }
    emit("stat", { id: "impoundDelivered", n: 1 });
    log("delivered", { key });
}
/** Where car `key` is and what to do, in one line (the Map, the objective line, the lot, City Hall, 📞 — the same words). */
export function whereLine(key, short = false) {
    const r = key && ctx.cars && ctx.cars.where ? ctx.cars.where(key) : IM.held;
    if (!r) return "";
    if (coming(key)) return TL.comingRow;
    const sk = key && SKINS[key], car = sk ? sk.name : "Your car";
    const t = String(r.town || ""), where = t.startsWith("hw:") ? yardName(t) : `the ${ctx.town && ctx.town.towns && ctx.town.towns[t] ? ctx.town.towns[t].name : t} impound`;
    return fill(short ? TL.whereShort : TL.where, { car, where, fee: feeFor(key) });
}
// a car of hers towed while she's near (features/cars: the 3-day rule, a no-parking spot): she SEES Tuvia hook it
on("cars:tow", e => {
    if (!live() || !e || !e.at || !ctx.repairs || !ctx.repairs.note || !ctx.enabled("repairs")) return;
    // (at = it was drawn near her — features/cars builds her parked cars inside ~230 m: the truck comes for it there; the
    //  crew scene draws when she's within the repairs engine's range, so walking back toward it she catches Tuvia at it)
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (!me || Math.hypot(e.at.x - me.x, e.at.z - me.z) > TOW.near) return;
    const t = ctx.repairs.now(), since = t - 2000, key = `towaway:${e.key}:${Math.round(t).toString(36)}`;
    SHOW.add(key);
    ctx.repairs.note({ kind: "towaway", key, since, until: since + TOW.dur * 1000, at: shareAt({ x: e.at.x, z: e.at.z, h: e.at.h }), data: { skin: e.key } });
    log("towaway", { key: e.key });
});
on("boot", () => {
    try { if (ctx.repairs && ctx.repairs.add) registerTow(ctx.repairs, land); } catch (e) { console.error("[impound] tow recipes", e); }
    try { registerShow(ctx.mp); } catch (e) { console.error("[impound] tow shown", e); }      // (🌐 other players see Tuvia's truck)
});

// ── the gate (places' ✋ at the impound lot asks us first) ─────────────────
/** The car rolls out to the kerb in front of the gate; she's beside it, on foot, ready to get in. */
export function release(how) {
    const sp = ctx.civic && ctx.civic.spot("impound");
    if (!sp || !ctx.foot || !ctx.foot.start) return false;
    if (ctx.civic.impound) ctx.civic.impound.show(false);
    const c = ctx.car, k = sp.kerbAt ? sp.kerbAt(3) : kerbAt(sp, 3);      // (a roadside yard: its own stalls — the town kerb rule put it in a highway lane)
    const face = Math.atan2(sp.nx, sp.nz);
    const at = { x: sp.x + sp.nx * 1.2, z: sp.z + sp.nz * 1.2 };
    if (carsOn() && IM.held && IM.held.key) ctx.cars.fromImpound(IM.held.key);     // (that car; the one she came in stays parked)
    if (ctx.foot.active) ctx.foot.end("impound");
    c.place(k.x, k.z, k.h); c.s = k.s; c.d = k.d; c.vx = c.vz = 0; if ("vF" in c) c.vF = 0;
    const ok = ctx.foot.start("droveOff", { at, face, noIntro: true, drivable: true, line: how === "breakin" ? pick(L.out) : undefined }) !== false;     // ("keys": breakin.js hops her straight in)
    const key = IM.held && IM.held.key;
    IM.held = null; IM.released = false;
    if (how !== "breakin" && how !== "keys") { try { rollGate(); } catch (e) { console.error("[impound] gate", e); } }    // (🎞️ the gate rolls open + shut; a break-in drives it itself)
    if (key) { dropSlip(key); if (SAVE.bring === key) { nextBring(key); cancelBring(); } else nextBring(key); saveSoon(); }
    else { SAVE.slip = null; SAVE.slips = {}; SAVE.more = []; if (SAVE.bring) { SAVE.bring = null; cancelBring(); } saveSoon(); }      // (Tuvia was on his way: she collected it herself after all)
    log("release", { how, ok });
    emit("stat", { id: how === "breakin" || how === "keys" ? "impoundBreakOuts" : "impoundReleases", n: 1 });
    return ok;
}
export async function gate() {
    if (!live() || !heldHere()) return false;
    if (IM.released) { await say(L.gateWho, L.rolled, { emoji: L.gateEmoji }); release("slip"); return true; }
    const f = fee();
    // (the car she's after by name — it used to say "Pink convertible" whatever she drives)
    const sk = IM.held.key && SKINS[IM.held.key], car = sk ? sk.name : "Pink convertible";
    const i = await choose(L.gateWho, fill(L.gateAsk, { fee: f, car }), [fill(L.gatePay, { fee: f }), L.gateCityHall, L.gateLeave], { emoji: L.gateEmoji });
    if (i !== 0) return true;
    const r = pay("gate");
    if (r === "broke") { await say(L.gateWho, brokeLine(), { emoji: L.gateEmoji }); return true; }
    if (r === "paid") { await say(L.gateWho, L.paid, { emoji: L.gateEmoji }); release("gate"); }
    return true;
}
export const gateLabel = () => (live() && heldHere() ? (IM.released ? L.gateReady : L.gateLabel) : null);

// ── 🏛️ City Hall: the PERMITS window, in triplicate ───────────────────────
addWindowHook("permits", async (rt, who, name, how) => {
    if (!IM.held || IM.released) return false;
    const f = fee(), o = { emoji: "📝", person: who };
    // (the choice is one plain line at the moment she pays — "bring it to me" first; ci/towhome)
    const bringOk = carsOn() && !!IM.held.key;
    const opt = bringOk ? [`${fill(L.winYes, { fee: f })} · ${TL.bring}`, `${fill(L.winYes, { fee: f })} · ${TL.collect}`, L.winNo] : [fill(L.winYes, { fee: f }), L.winNo];
    const i = await rt.choose(name, bringOk ? `${fill(L.winAsk, { fee: f })} ${whereLine(IM.held.key)}` : fill(L.winAsk, { fee: f }), opt, o);
    if (rt.disposed) return true;
    if (i === opt.length - 1 || i < 0) return !(how && how.picked);       // ("not now" at the window's menu → back to the menu)
    const car = IM.held.key && SKINS[IM.held.key] ? SKINS[IM.held.key].name : "car";
    const r = pay("cityhall", bringOk && i === 0);
    await rt.say(name, r === "paid" ? (bringOk && i === 0 ? fill(TL.paidBring, { car }) : L.winDone) : brokeLine(), o);
    return true;
}, 30, () => (IM.held && !IM.released ? `🚗 Vehicle release, in triplicate · ${fee()} 💰` : null));

// ── 📞 Contacts › City Hall: two taps ─────────────────────────────────────
const PH = { armed: false };
CONTACT_EXTRAS.push({
    html() {
        const lead = SAVE.bring ? `<p class="lp-note">${fill(TL.coming, { car: carName(SAVE.bring) })}</p>` : "";
        if (lead && (!IM.held || IM.released)) return lead;      // (another car still in: its row under the line)
        if (!IM.held || IM.released) return IM.released ? `<p class="lp-note">${L.phoneDone}</p>` : "";
        const f = fee(), bringOk = carsOn() && !!IM.held.key;
        // (ci/towhome: the same one line as the Map; two taps = pay + Tuvia brings it; the small row under it = collect)
        const sub = bringOk ? whereLine(IM.held.key) : fill(L.phoneSub, { fee: f });
        return lead + `<button class="btn lp-row" id="imPay"><span class="lp-av">🚗</span><span class="lp-tx"><b>${PH.armed ? fill(bringOk ? TL.phoneBring : L.phoneArm, { fee: f }) : L.phoneRow}</b><small>${sub}</small></span></button>`
            + (bringOk && PH.armed ? `<button class="btn lp-row im-collect" id="imCollect"><span class="lp-tx"><small>${TL.phoneCollect}</small></span></button>` : "");
    },
    bind(el, rerender) {
        const b = el.querySelector("#imPay");
        if (!b) return;
        const go = bring => {
            PH.armed = false;
            const r = pay("phone", bring && carsOn());
            if (r === "broke") { const p = el.querySelector("#imPay small"); if (p) p.textContent = brokeLine(); return; }
            if (r === "paid" && !(bring && carsOn())) { try { if (ctx.phone && ctx.phone.inbox) ctx.phone.inbox.post({ from: "City Hall", emoji: "🏛️", color: "#455A64", msg: L.phoneDone, thread: "City Hall", need: true }); } catch (e) { /* no phone */ } }
            rerender();
        };
        const c = el.querySelector("#imCollect");
        if (c) c.addEventListener("click", () => go(false));
        b.addEventListener("click", () => {
            if (!PH.armed) { PH.armed = true; rerender(); const nb = el.querySelector("#imPay"); if (nb) nb.focus(); return; }
            go(true);
        });
    },
});
on("phone:close", () => { PH.armed = false; });

// ── the charge (court lines) ─────────────────────────────────────────────
on("boot", () => { try { if (ctx.law && ctx.law.addCharge) { ctx.law.addCharge(CHARGE); ctx.law.addCharge(AID); } } catch (e) { /* no law */ } });

/** Where the gate is, for the chip: a town's precinct, or a roadside yard by name (ci/roadside). */
function yardName(town = IM.held && IM.held.town) {          // (the one asked about: a car towed to a yard while none is held for her here threw, and the 📱 stood empty)
    const t = String(town || "");
    if (!t.startsWith("hw:")) return "the precinct";
    const p = lapPlaces().find(q => q.addr === t);
    return p ? p.name.replace(/ \+ .*/, "") + "'s yard" : "the yard";
}
// ── the objective line's lowest slot + the 📱 Map (ctx.pins, when ci/hud has it) ──
/** On foot by the lot holding her car (≤ 60 m): the objective line mentions the loose panel (ci/impoundfix). */
function nearLot() {
    if (!inTown() || !heldHere() || !onFoot()) return false;
    const sp = ctx.civic && ctx.civic.spot && ctx.civic.spot("impound"), me = ctx.foot.pos;
    return !!(sp && me && Math.hypot(sp.x - me.x, sp.z - me.z) < 60);
}
function chipTick() {
    // (ci/towhome: on foot with her car impounded — the one line, "pay and Tuvia brings it"; a delivery on its way also
    //  while she drives — "get out anywhere")
    const onWay = !!SAVE.bring && carsOn();
    const want = !ctx.dialogOpen && (onWay ? (ctx.state === "footRun" || ctx.state === "playing") : !!IM.held && ctx.state === "footRun");
    const bringOk = carsOn() && IM.held && IM.held.key;
    const txt = !want ? "" : onWay ? `${fill(TL.coming, { car: carName(SAVE.bring) })}<small>${ctx.state === "footRun" ? TL.comingSub : TL.comingDrive}</small>`
        : IM.released ? `${L.chipReady}<small>${L.chipReadySub}</small>`
        : bringOk ? `${L.chip}<small>${whereLine(IM.held.key, true)}${nearLot() ? ` ${L.panelHint}` : ""}</small>`
        : `${L.chip}<small>${fill(L.chipSub, { fee: fee(), where: yardName() })}${nearLot() ? ` ${L.panelHint}` : ""}</small>`;
    if (!IM.chip && want) {
        IM.chip = document.createElement("div"); IM.chip.className = "day-chip impound-chip";
        H.hudSlot("left").appendChild(IM.chip);
        H.objective(IM.chip, { prio: H.OBJ.info, id: "impound", icon: "🚗" });
    }
    if (IM.chip && IM.chipTxt !== txt) { IM.chipTxt = txt; IM.chip.innerHTML = txt; IM.chip.classList.toggle("hidden", !txt); }
    // the 📱 Map: a pin at the lot holding her car (ci/hud's registry — skipped until it exists)
    try {
        const P = ctx.pins;
        // (another lot now — the one car fetched, the next is in the other town: the pin stood at the empty lot)
        if (IM.pinRm && IM.held && IM.pinTown !== IM.held.town) { if (typeof IM.pinRm === "function") IM.pinRm(); else if (P && P.remove) P.remove("impound"); IM.pinRm = null; }
        if (P && P.add && IM.held && !IM.pinRm) {
            IM.pinTown = IM.held.town;
            const hw = String(IM.held.town || "").startsWith("hw:") ? lapPlaces().find(q => q.addr === IM.held.town) : null;
            IM.pinRm = P.add(hw ? { id: "impound", icon: "🚗", label: "Your impounded car", lap: hw.m, group: "highway" } : { id: "impound", icon: "🚗", label: "Your impounded car", town: IM.held.town, spot: "impound" });
        }
        else if (IM.pinRm && !IM.held) { if (typeof IM.pinRm === "function") IM.pinRm(); else if (P && P.remove) P.remove("impound"); IM.pinRm = null; }
    } catch (e) { /* no pins */ }
}
let acc = 0;
/** 🚗 THE CAR IS THERE (ci/impoundfix — the owner: "the car wasn't appearing there despite it supposedly being there"):
 *  whenever a car of hers is held in the lot of the town she's in, it stands behind the fence, in its own paint. It used
 *  to be put there only on an arrest's walk-out or the moment IM.held changed / she entered the town — before the lot was
 *  built — so a car TOWED there while she was away was never drawn (and the hotwire, which needs it, was unwinnable). */
function ensureShown() {
    if (!live() || !IM.held || !heldHere() || !ctx.civic || !ctx.civic.impound || !ctx.civic.spot) return;
    const sp = ctx.civic.spot("impound");
    if (!sp || sp.cx == null && !sp.car) return;
    const o = carObj(), sk = IM.held.key && SKINS[IM.held.key];
    let ok = !!(o && o.parent);
    if (ok && sk) { let col = null; o.traverse(m => { if (!col && m.isMesh && m.material && m.material.name === "Body") col = m.material.color; }); ok = !col || col.getHexString() === sk.body.slice(1).toLowerCase(); }
    if (!ok) { ctx.civic.impound.show(true); log("shown", { key: IM.held.key || null }); }
}
hook("hud", dt => {
    if ((acc += dt) < 0.25) return; acc = 0;
    try { syncHeld(); chipTick(); ensureShown(); } catch (e) { console.error("[impound] chip", e); }
    try { if (live() && carsOn()) { for (const k of [SAVE.bring, ...SAVE.more, SAVE.slip, ...Object.keys(SAVE.slips)]) if (k && (ctx.cars.where(k) || {}).kind !== "impound") { const now = SAVE.bring === k; nextBring(k); dropSlip(k); saveSoon(); if (now) cancelBring(); } bringTick(SAVE.bring, { done: delivered }); } } catch (e) { console.error("[impound] bring", e); }
});
on("state", ({ to }) => { if (to === "footRun" || to === "playing") return; if (IM.chip && IM.chipTxt) { IM.chipTxt = ""; IM.chip.innerHTML = ""; IM.chip.classList.add("hidden"); } });

// ── the break-in's per-frame tick (on foot, in the town that holds her car) ──
// (towns only: the loose panel + Bruno are built round a town lot — a roadside yard is paid at its gate)
// (the lot's people + props also stand for anyone on foot by it — a friend outside keeps Bruno talking: ci/impoundfix (e))
const byLot = () => { const sp = ctx.civic && ctx.civic.spot && ctx.civic.spot("impound"), me = ctx.foot && ctx.foot.pos; return !!(sp && me && Math.hypot(sp.x - me.x, sp.z - me.z) < TUNE.chat.lotNear); };
hook("hud", dt => { try { breakTick(dt, live() && inTown() && onFoot() && (heldHere() || byLot())); } catch (e) { console.error("[impound] break-in", e); } });
on("mp:event", e => {
    if (!e || !live()) return;
    try { if (e.k === "imp_chat") breakApi.chatHeard(e); else if (e.k === "imp_bust") breakApi.bustHeard(e); } catch (err) { console.error("[impound] mp", err); }
});

ctx.impound = {
    get held() { return IM.held ? Object.assign({}, IM.held) : null; },
    get released() { return IM.released; },
    fee, pay, gate, gateLabel, release,
    /** 🚛 ci/towhome: the car Tuvia's bringing her (its key) · a car's release · pay for car `key` (+ have it brought) ·
     *  the one line "where it is + what to do" · start the truck now (tests) · where the car would go down (tests). */
    get bringing() { return SAVE.bring || null; },
    /** Is Tuvia bringing her car `key` (now, or after the one he is on)? */
    coming,
    feeFor, payFor, whereLine, stage, dropSpot,
    /** The break-in (breakin.js): the loose panel's spot (world) · start it now (tests). */
    panel: panelSpot, breakIn: startBreakIn,
    debug: { IM, SAVE, BR, BRG, brk: breakApi, get log() { return IM.log; } },
};
