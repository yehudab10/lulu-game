// features/buzz/habit.js — LANDING 4: OVERDOING IT, THE HABIT, THE WAY BACK (the owner 2026-12-06: "What about addiction and
// stuff? Or overdoing something?"). Same switch, same rules; every number in data.js (CEIL · HABIT · LICENCE · GOOD · WITHOUT).
//
//  (A) THE CEILINGS — one go too far ends the evening, never the game, never a reward (TAKE.before takes the dose over):
//      🍺 the CEIL.drink-th drink in a row → Sol cuts her off → a blackout: she wakes at home (Ima's couch, or a bench) with a
//         receipt of daft buys (a coin SINK, CEIL.receipt, never below 0) + the hangover. CEIL.drinkER in a row → the ER.
//      ⚡ the CEIL.shvitz-th Shvitz in CEIL.shvitzWindow min → her heart races → the ER (cameos' own flow) + the doctor's text.
//      🍫 a 2nd brownie while still Mellow → she falls asleep where she is → wakes at home in the morning (the evening's gone).
//      💊 a 2nd real Zoom while one is on → the ER, and the police find the rest (a warrant: POSSESSION).
//      (All of them happen once she's out of the room: a ceiling in a shop/bar walks her out first.)
//  (B) THE HABIT — rules.js' meter per substance by real day (up with use on days in a row, down with days off):
//      stage 1 "likes it": nothing. Stage 2 "a habit": a dose gives HABIT.give, costs HABIT.price × (the regulars' price);
//      without it a little under normal at the thing it helped (WITHOUT); people notice — Ima at dinner, Sol's "the usual?",
//      the Fixer's "regulars pay more". Stage 3 "hooked": 🌀 Craving in the ✨ Boosts row (quiet — no nag, no pop-up).
//  (C) THE WAY BACK — days off wind it down; faster with help (HABIT.help, once a real day each): Ima at dinner (a sober
//      night), the urgent-care check-up (features/goodfor's desk), a call to Hatzalah ("I just need to talk"), and the weekly
//      meeting in Room 4B at City Hall (the notice board; folding chairs, terrible coffee, good people — once a week).
//      HABIT.clean played days clean after stage 2+ → Ima's text + the 🪑 "Folding Chair" badge (no coins). Relapse just
//      moves the meter.
//  (D) DUI ESCALATES (law's own court): 1st in LICENCE.window days = the fine; 2nd = the licence suspended LICENCE.suspend
//      PLAYED days (driving anyway → stopped → the car goes to the impound; ⚡ AUTO is fine: the Tushla "has its own
//      licence"); 3rd = the judge sends her to the meetings instead of the clink (court.js asks ctx.buzz.courtOrder).
//  (E) TOO MUCH OF A GOOD THING: a GOOD.coffee-th coffee in GOOD.window min → 🫨 jitters; eating while still Fed → 🥱 a food coma.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { CEIL, HABIT, LICENCE, GOOD, HL, BOOSTS, SUBS, DUI, POSS, CHARGES } from "./data.js";
import * as R from "./rules.js";
import { S, BZ, live, now, today, has, give, clear, stageOf, TAKE, TICK, WO, note, fill, sayLulu, auto } from "./index.js";

const rand = (a, b) => a + Math.random() * (b - a);
/** The boost that says "it's in her" for each substance. */
const MAIN = { drink: "tipsy", shvitz: "shvitz", brownie: "mellow", zoom: "zoom" };
export const HB = { pend: null, msg: [], coffees: [], fedUntil: 0, lic: { t: LICENCE.first }, receipt: null, last: null };

// ── (A) the ceilings ─────────────────────────────────────────────────────
function ceiling(id, res) {
    const t = now(), times = S.doses[id] || [];
    let over = "";
    if (id === "drink" && R.overDrink(res.n)) over = res.n >= CEIL.drinkER ? "drinkER" : "blackout";
    else if (id === "shvitz" && R.within(times, t, CEIL.shvitzWindow) + 1 >= CEIL.shvitz) over = "heart";
    else if (id === "brownie" && has("mellow")) over = "sleep";
    else if (id === "zoom" && has("zoom") && !S.fake) over = "zoomER";
    if (!over) return undefined;
    if (id === "zoom") S.pills = Math.max(0, S.pills - 1);
    res.ceiling = over;
    if (id === "drink") res.cut = true;
    overdo(over);
    return "stop";
}
function overdo(kind) {
    HB.pend = kind;
    S.stats.over = (S.stats.over | 0) + 1;
    saveSoon();
    note("ceiling", { kind });
    // in a room: walk her out first (the bar's own cut line plays first — places.js leaves after it)
    const rt = current();
    if (rt && !rt.disposed && kind !== "blackout" && kind !== "drinkER") rt.wait(1.2).then(() => { if (!rt.disposed) rt.leave(); });
}
const outside = () => (ctx.state === "playing" || ctx.state === "footRun") && !current();
/** Runs the pending ceiling (TICK, once she's back in the world). */
export function runPending() {
    const k = HB.pend;
    if (!k || !outside()) return false;
    HB.pend = null;
    const sober = ids => { for (const b of ids) clear(b); };
    if (k === "blackout" || k === "drinkER") {
        sober(["drunk", "tipsy", "charm", "nerve"]);
        S.after.hangover = false;
        give("hangover", BOOSTS.hangover.mins, "last night");
        if (k === "drinkER") { HB.msg.push(["the ER", "🏥", HL.erDrink]); er(); }
        else {
            const r = receipt();
            const where = Math.random() < 0.6 ? HL.blackout.couch : HL.blackout.bench;
            home(where + (r ? " " + fill(HL.receipt, { items: r.items.join(", "), n: r.n }) : ""));
        }
    } else if (k === "heart") {
        sober(["shvitz"]); S.after.crash = false;
        give("crash", BOOSTS.crash.mins, "the ER");
        HB.msg.push(["the ER", "🏥", HL.shvitzHeart]); er();
    } else if (k === "sleep") {
        sober(["mellow", "hungry"]); S.after.sleepy = false;
        home(HL.brownieSleep);
    } else if (k === "zoomER") {
        sober(["zoom"]);
        S.pills = 0; S.fake = false;
        try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([POSS.charge]); } catch (e) { console.error("[buzz] warrant", e); }
        HB.msg.push(["the ER", "🏥", HL.zoomER]); er();
    }
    saveSoon();
    note("overdid", { kind: k });
    emit("buzz:overdid", { kind: k });
    return true;
}
/** The blackout's receipt: daft buys she doesn't remember (a sink: ≤ cap, never more than she has). */
export function receipt() {
    const want = Math.round(rand(CEIL.receipt.min, CEIL.receipt.max));
    const n = Math.max(0, Math.min(CEIL.receipt.cap, want, wallet.coins | 0));
    if (n > 0) wallet.spend(n);
    const pool = HL.daft.slice(), items = [];
    for (let i = 0; i < CEIL.receiptItems && pool.length; i++) items.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    HB.receipt = { n, items };
    return n > 0 ? HB.receipt : null;
}
function home(line) {
    HB.last = { how: "home", line };
    try { if (ctx.onegame && ctx.onegame.home) { ctx.onegame.home({ via: "buzz", line }); return; } } catch (e) { console.error("[buzz] home", e); }
    sayLulu(line);
}
function er() {
    HB.last = { how: "er" };
    try { if (ctx.er && ctx.er.admit) ctx.er.admit("buzz", { force: { intro: false } }); } catch (e) { console.error("[buzz] er", e); }
}
function textOut() {
    if (!HB.msg.length || !outside() || !ctx.phone || !ctx.phone.text) return;
    const [from, emoji, msg] = HB.msg.shift();
    try { ctx.phone.text({ from, emoji, color: "#455A64", msg, dur: 5 }); note("text", { from, msg }); } catch (e) { /* no phone */ }
}
const ima = msg => { HB.msg.push(["Ima", "👩", msg]); };

// ── (B) the habit: what it does without it + people notice ─────────────
/** The ids she has a habit with (stage ≥ min). */
export const habits = (min = 2) => Object.keys(SUBS).filter(id => S.rec[id] && stageOf(id) >= min);
const anyH = () => Object.keys(S.rec).some(id => S.rec[id] && (R.settle(S.rec[id], today()), S.rec[id].H > 0));
function habitTick() {
    for (const id of Object.keys(MAIN)) WO[id] = stageOf(id) >= 2 && !has(MAIN[id]);
    // stage 3 without it: 🌀 craving (a row in ✨ Boosts — quiet)
    const want = habits(3).filter(id => !has(MAIN[id]));
    const B = ctx.perks && ctx.perks.BOOSTS && ctx.perks.BOOSTS.craving;
    if (want.length) {
        if (B) B.does = fill(HL.craving, { what: want.map(id => HL.what[id]).join(" + ") });
        if (!has("craving")) { give("craving", BOOSTS.craving.mins, "the habit"); note("craving", { ids: want }); }
    } else clear("craving");
    // (C) a lasting mark: HABIT.clean played days clean after a habit
    for (const id of Object.keys(S.rec)) {
        const r = S.rec[id];
        if (!r || (r.peak | 0) < 2 || S.marks[id]) continue;
        const n = R.cleanDays(r, S.played);
        if (n < HABIT.clean) continue;
        S.marks[id] = today();
        S.stats.clean = (S.stats.clean | 0) + 1;
        saveSoon();
        emit("stat", { id: "buzzClean", n: 1 });
        ima(fill(HL.clean, { n }));
        note("clean", { id, n });
    }
}

// ── (C) the way back ─────────────────────────────────────────────────────
/** Help of `kind` for every substance with a meter > 0 (once a real day each; the meeting once a week). → total wound down */
export function helpAll(kind) {
    let n = 0;
    for (const id of Object.keys(S.rec)) if (S.rec[id] && S.rec[id].H > 0) n += R.help(S.rec[id], kind, today());
    if (n) { saveSoon(); note("help", { kind, n }); }
    return n;
}
// 👩 Ima at dinner: notices a habit; a sober night with her is help
on("boot", () => { if (ctx.houseHours) ctx.houseHours.words.unshift(() => {
    if (!live() || has("drunk") || has("hangover") || (ctx.buzz && ctx.buzz.drinks && ctx.buzz.drinks() >= 3)) return "";   // (places.js' line)
    const tonight = habits(2).filter(id => S.rec[id].days[today()]);
    if (tonight.length) return HL.imaHabit[tonight[0]];
    return anyH() && helpAll("ima") > 0 ? HL.imaHelp : "";
}); });
// 🩺 the urgent-care desk (features/goodfor's check-up): the doctor asks; that's help
// 🪑 City Hall's notice board: Room 4B, the weekly meeting
on("interior:enter", e => {
    if (!e || !live()) return;
    setTimeout(() => {
        const rt = current();
        if (!rt || rt.disposed || !rt.hots) return;
        try {
            const ck = rt.hots.find(h => h.id === "gf:checkup");
            if (ck && !ck.__buzz) {
                ck.__buzz = true;
                const was = ck.action;
                ck.action = async r => {
                    const top = Object.keys(S.rec).filter(id => S.rec[id].H > 0).sort((a, b) => S.rec[b].H - S.rec[a].H)[0];
                    if (live() && top && helpAll("clinic") > 0) await r.say("Doctor", fill(HL.clinic, { what: HL.what[top] }), { emoji: "🩺", color: "#00838F" });
                    return was(r);
                };
            }
            const bd = e.id === "cityhall" && rt.hots.find(h => h.id === "board");
            if (bd && !bd.__buzz) {
                bd.__buzz = true;
                const was = bd.action;
                bd.action = async r => {
                    if (!meetingOpen()) return was(r);
                    const i = await r.choose("📌 The notice board", "A flyer: \"Room 4B. Every week. Folding chairs. Everyone welcome.\"", ["📌 Read the board", meetingLabel(), "‹ Nothing"], { emoji: "📌", color: "#6D4C41" });
                    if (i === 0) return was(r);
                    if (i === 1) return meeting(r);
                };
            }
        } catch (err) { console.error("[buzz] way back", err); }
    }, 0);
});
const week = () => Math.floor(today() / 7);
/** The meeting's on the board when she has anything on a meter, a court order, or ever had a habit. */
export const meetingOpen = () => live() && (S.ordered || anyH() || Object.values(S.rec).some(r => (r.peak | 0) >= 2));
const meetingLabel = () => (S.meetWeek === week() ? HL.meetingDone : HL.meetingHot);
/** Sit in on the meeting (a short scene of lines; once a week). */
export async function meeting(r) {
    if (S.meetWeek === week()) return r ? r.say("Chair lady", "Next week, hon. The coffee needs a week to get this bad.", { emoji: "🪑", color: "#5D4037" }) : false;
    S.meetWeek = week();
    S.ordered = false;
    S.stats.meetings = (S.stats.meetings | 0) + 1;
    const n = helpAll("meeting");
    saveSoon();
    note("meeting", { n });
    if (r) for (const [who, text] of HL.meeting) { if (r.disposed) break; await r.say(who, text, { emoji: "🪑", color: "#5D4037" }); }
    return true;
}
// ☎️ Hatzalah: "I just need to talk"
on("boot", () => {
    try {
        const cm = ctx.community;
        if (cm && cm.addReason) cm.addReason("hatzalah", () => (live() && anyH() ? Object.assign({ id: "buzzTalk", run: talkLine }, HL.lineRow) : null));
    } catch (e) { console.warn("[buzz] line", e); }
    try {
        if (live() && ctx.meta && ctx.meta.addBadge) ctx.meta.addBadge(Object.assign({ test: M => ((M.stats && M.stats.buzzClean) || 0) >= 1 }, HL.badge));
    } catch (e) { console.warn("[buzz] badge", e); }
    if (ctx.buzz) Object.assign(ctx.buzz, { courtOrder, meeting, habits, helpAll, get licence() { return S.licence; } });
    if (ctx.buzz && ctx.buzz.debug) Object.assign(ctx.buzz.debug, { HB, runPending, receipt, habitTick, licenceStop, licBlocked });
});
export function talkLine() {
    const n = helpAll("line");
    if (ctx.phone && ctx.phone.text) try { ctx.phone.text({ from: "Hatzalah", emoji: "🚑", color: "#F9A825", msg: HL.line, dur: 6 }); } catch (e) { /* */ }
    return n;
}

// ── (D) DUI escalates ────────────────────────────────────────────────────
/** court.js asks: the judge's line when this sheet is her 3rd DUI in the window (meetings, not the clink) — else "". */
export function courtOrder(charges) {
    if (!live() || !(charges || []).includes(DUI.charge)) return "";
    return R.duiNext(S.dui, today()) === "meetings" ? HL.courtOrder : "";
}
on("law:verdict", e => {
    if (!e || !live() || e.verdict === "dismissed" || !(e.charges || []).includes(DUI.charge)) return;
    const t = today(), what = R.duiNext(S.dui, t);
    S.dui = S.dui.filter(d => t - d < LICENCE.window).concat([t]);
    // (🪪 features/dmv live: the DMV owns her licence — the suspension, the stops, getting it back)
    if (what === "suspend" && dmvLive()) ctx.dmv.suspend("dui");
    else if (what === "suspend") { S.licence = { left: LICENCE.suspend, last: t }; HB.msg.push(["the DMV", "🪪", fill(HL.suspended, { n: LICENCE.suspend })]); }
    if (what === "meetings") S.ordered = true;
    saveSoon();
    note("dui", { what, n: S.dui.length });
});
function licenceTick() {
    const L = S.licence;
    if (!L) return;
    const t = today();
    if (t > L.last) { L.left -= 1; L.last = t; saveSoon(); }
    if (L.left <= 0) { S.licence = null; saveSoon(); HB.msg.push(["the DMV", "🪪", HL.licenceBack]); note("licenceBack", {}); }
}
/** Can a suspended-licence stop happen now? → "" or why not. */
const dmvLive = () => !!(ctx.dmv && ctx.dmv.live && ctx.dmv.live());
export function licBlocked() {
    if (!live()) return "off";
    if (dmvLive()) return "dmv";          // (features/dmv runs the suspended-licence stops while it's live)
    if (!S.licence) return "licensed";
    if (auto()) return "auto";
    if (ctx.state !== "playing" || (ctx.foot && ctx.foot.active)) return "notDriving";
    if (!ctx.law || !ctx.law.stop || !ctx.enabled("law")) return "noLaw";
    if (ctx.town && ctx.town.active) return "town";
    if (ctx.region && ctx.region.abroad) return "abroad";
    if (ctx.law.chasing || ctx.law.fugitive) return "chase";
    if (ctx.engaged && ctx.engaged()) return "busy";
    if (ctx.G && (ctx.G.mode === "party" || ctx.G.mode === "dina")) return "party";
    return "";
}
/** Pull her over for driving on a suspended licence (the car goes to the impound). → bool */
export function licenceStop() {
    if (licBlocked()) return false;
    note("licenceStop", {});
    return ctx.law.stop({ reason: LICENCE.charge, charges: [LICENCE.charge], beat: HL.licenceBeat, impound: true });
}
hook("update", dt => {
    if (licBlocked()) { HB.lic.t = LICENCE.first; return; }
    if ((HB.lic.t -= dt) > 0) return;
    HB.lic.t = rand(LICENCE.every[0], LICENCE.every[1]);
    if (BZ.force.licence === false) return;
    if (BZ.force.licence === true || Math.random() < LICENCE.chance) licenceStop();
});
on("boot", () => { try { if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(CHARGES.licence); } catch (e) { console.warn("[buzz] licence charge", e); } });

// ── (E) too much of a good thing ─────────────────────────────────────────
on("perks:give", e => {
    if (!e || !live()) return;
    const t = now();
    if (e.id === "coffee") {
        HB.coffees = HB.coffees.filter(x => t - x < GOOD.window * 60000).concat([t]);
        if (HB.coffees.length >= GOOD.coffee) { give("jitters", BOOSTS.jitters.mins, "too much coffee"); sayLulu(HL.jitters); note("jitters", {}); }
    }
    if (e.id === "fed") {
        if (t < HB.fedUntil) { give("coma", BOOSTS.coma.mins, "seconds"); sayLulu(HL.coma); note("coma", {}); }
        const P = ctx.perks && ctx.perks.BOOSTS && ctx.perks.BOOSTS.fed;
        HB.fedUntil = t + (P ? P.mins : 45) * 60000;
    }
});

// (TAKE + TICK live in index.js, which runs after this file: hand them over at boot)
on("boot", () => { TAKE.before.push(ceiling); TICK.push(licenceTick, habitTick, runPending, textOut); });
