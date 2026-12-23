// features/bigshot — 🕴️ DO YOU KNOW WHO I AM? (roadmap 99, ci/bigshot; the owner 2026-12-23). Plan + hand-over 3d/docs/next/ci-bigshot.md.
//   1  THE ENTOURAGE   koppel.js (hired from a man, one at a time) · crew.js (they walk with her) · car.js (the second car) · talk.js + beats.js
//      (what they have to say) · spoons.js (not paid: the silverware) · rules.js (pure) · data.js (numbers, lines) · props.js (cup, glasses…)
//   2  A WHOLE RESTAURANT FOR ONE FRENCH FRY   fry.js + fry-data.js (the pizza shop: "Do you know who I am?")
//   3  BUYING THE PLACE THAT ANNOYED HER   shop.js + shop-data.js (the storefronts' one-joke shops: an insult, a haggle, a contract, a rule)
//   4  SUING EVERYBODY   suits.js + suit-data.js (Gimpel, Esq. by the courthouse; the hearings are places/courts.js cases)
// Wages are a line on THE BILLS (ctx.highlife.addBill: Mr. Zeitlin pays, or doesn't); with highlife off they leave her pocket day by day.
// Nothing here pays a coin. Dina's mode: none. Shabbos / Yom Tov: they're home. `?bigshot=0` off; tests &enable=…bigshot.
//
// ctx.bigshot = { on, people(), hide(key, on), say(id), sees(at), parts(rt), open, debug } · events bigshot:hire / gone / beat / spoons / foil
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { TUNE, PEOPLE, SWITCH, BILL, UNPAID, CHAT, FOIL, PARTS, KOPPEL } from "./data.js";
import { S, FORCE, LOG, live, holy, crew, along, today, drop, hire, note, pick, roll, fmt, herPos, nameOf, saveSoon, wallet, reset } from "./state.js";
import { GIMPEL } from "./suit-data.js";
import * as R from "./rules.js";
import { C, say as sayAs, figOf, clear, want } from "./crew.js";
import { V, dropCar } from "./car.js";
import { KP, spot as koppelSpot, clearStand, talk as koppelTalk } from "./koppel.js";
import { T, tick as talkTick, spot as talkSpot, offer, talk, doOne } from "./talk.js";
import { F as FR, tick as friendsTick, read as readWire, mine as myWire } from "./friends.js";
import { FR as FRY_, line as fryLine } from "./fry.js";
import { SH, canBuy, asks, tries, backFor, worth, rudeNow, mine as myShops } from "./shop.js";
import { SU, spot as gimpelSpot, benchSpot, talk as gimpelTalk, goodOf, costOf, clearSuits } from "./suits.js";
import { SP, spot as spoonSpot, took, clearSpoons, talk as spoonTalk } from "./spoons.js";

// ── a played day: the wage, and what happens when nobody pays it ──
const bills = () => !!(ctx.highlife && ctx.highlife.on && ctx.highlife.addBill);
export function newDay(d = today()) {
    if (S.day === d) return false;
    const first = S.day == null; S.day = d; S.played++;
    if (!first && crew().length && !holy()) dayTick();
    saveSoon(); return true;
}
function dayTick() {
    const n = R.wages(crew()); let behind = 0;
    if (bills()) { S.owed += n; S.days++; behind = ctx.highlife.behind | 0; }
    else { S.owed += n; if (wallet.spend(S.owed)) { S.owed = 0; S.short = 0; } else S.short = (S.short | 0) + 1; behind = Math.floor((S.short | 0) / 2); }
    const u = R.unpaid(S.crew, behind);
    if (u.grumble) { for (const id of crew()) S.crew[id].mood = Math.max(1, S.crew[id].mood - 1); S.grumble = pick(crew()); }
    if (u.leave) { const last = crew().length === 1; drop(u.leave, "unpaid"); if (last) { bye(u.leave); took(u.leave); } }
}
function bye(id) { try { ctx.phone.text({ from: `${PEOPLE[id].emoji} ${PEOPLE[id].short}`, emoji: PEOPLE[id].emoji, color: PEOPLE[id].color, msg: UNPAID.bye, thread: "bigshot", title: "Your people", need: true, dur: 5 }); } catch (e) { /* no phone */ } }

let slow = 0;
hook("tick", dt => {
    if (ctx.paused) return;
    talkTick(dt); C.koppel = KP.at; C.others.length = 0; if (KP.p) C.others.push(KP.p.obj.position); if (KP.guy) C.others.push(KP.guy.obj.position); if (SP.p) C.others.push(SP.p.obj.position);
    if ((slow -= dt) > 0) return; slow = 1;
    if (!live() || !(ctx.state === "playing" || ctx.state === "footRun")) return;
    newDay();
    if (S.grumble && S.crew[S.grumble]) { const f = figOf(S.grumble); if (f && !C.rt && !ctx.dialogOpen && C.t > 6) { sayAs(f, UNPAID.grumble[S.grumble], 4); S.grumble = ""; saveSoon(); } }
});

on("boot", () => {
    try { for (const s of [koppelSpot, spoonSpot, talkSpot, gimpelSpot, benchSpot]) ctx.foot.addSpot(s); } catch (e) { console.warn("[bigshot] spots", e); }
    try { if (ctx.highlife && ctx.highlife.addBill) ctx.highlife.addBill({ id: "bigshot",
        lines: () => (S.owed > 0 ? [[BILL(S.days), S.owed]] : []),
        rows: () => { const L = live() ? crew() : []; return L.length ? [["The people who follow you", `${fmt(R.wages(L))} a day: ${L.map(id => PEOPLE[id].short).join(", ")}`]] : []; },
        billed: () => { S.owed = 0; S.days = 0; saveSoon(); } }); } catch (e) { console.warn("[bigshot] bills", e); }
    try { for (const town of ["midwood", "lakewood"]) ctx.pins.add({ id: "bigshot:" + town, name: KOPPEL.pin, icon: "🕴️", cat: "town", town, spot: "bank", good: KOPPEL.pinHint, hidden: () => !live() }); for (const town of ["midwood", "lakewood"]) ctx.pins.add({ id: "bigshot:law:" + town, name: GIMPEL.pin, icon: "📎", cat: "town", town, spot: "court", good: GIMPEL.pinHint, hidden: () => !live() }); } catch (e) { console.warn("[bigshot] pin", e); }
});

const herself = id => { const f = figOf(id); return !!(f && f.placed && !C.rt); };
ctx.bigshot = {
    get on() { return live(); },
    /** Who is with her today → [{ id, name, job, color, look: { key, colors, scale } }]: a deck, a hall or a bunker stands them where it likes. */
    people: () => along().map(id => ({ id, name: id === "nobody" ? nameOf(id) : PEOPLE[id].short, job: PEOPLE[id].job, color: PEOPLE[id].color, look: Object.assign({}, PEOPLE[id].look) })),
    /** "I have them now": they aren't drawn on the street (nor their car) until the same key lets go. */
    hide(key, on_) { if (on_) { C.off.add(String(key)); clear(); } else C.off.delete(String(key)); return C.off.size; },
    /** A line of his for a bubble. */
    say: id => { const K = CHAT[id]; return K ? pick(K.any) : ""; },
    /** 🫳 underworld: a pickpocket on his way to her. Berish beside her saw him first? → true (he says so, the thief goes). */
    sees(at) {
        const f = figOf("berish"), h = herPos(); if (!live() || !f || !herself("berish") || !h || Math.hypot(f.x - h.x, f.z - h.z) > 6 || roll() >= TUNE.spot) return false;
        f.h = Math.atan2(at.x - f.x, at.z - f.z); f.p.obj.rotation.y = f.h; f.p.act("stop" in f.p ? "point" : "point", 1.6); sayAs(f, pick(FOIL.berish), 3); note("foil"); emit("bigshot:foil", {}); emit("stat", { id: "bigshotFoils", n: 1 }); return true;
    },
    /** A line she's cutting, with a man in a black suit beside her: how much better it goes (0 = alone). */
    parts(rt) { const f = C.rt === rt ? figOf("berish") : null; if (!f) return 0; try { rt.bubble(pick(PARTS), f.p.obj, 3, { own: true }); } catch (e) { /* */ } return TUNE.dmv; },
    /** The stores she bought because somebody was rude: [{ id, town, rule, deal }]. */
    shops: () => myShops().map(id => ({ id, town: S.shops[id].town, rule: S.shops[id].rule, deal: S.shops[id].deal })),
    get open() { return T.next ? Object.assign({}, T.next) : null; },
    debug: { S, C, V, T, KP, SP, R, FR, FRY: FRY_, fryLine, SU, gimpelTalk, goodOf, costOf, SH, canBuy, asks, tries, backFor, worth, rudeNow, friendsTick, readWire, myWire, FORCE, LOG, TUNE, SWITCH, PEOPLE, hire, drop, crew, newDay, offer, talk, doOne, koppelTalk, spoonTalk, took, want, dropCar, clearStand, clearSpoons,
        days(n = 1) { for (let i = 0; i < n; i++) { S.played++; dayTick(); } saveSoon(); return S.played; }, reset() { reset(); clear(); dropCar(); clearStand(); clearSpoons(); clearSuits(); T.next = null; T.idle = 0; T.first = true; } },
};
