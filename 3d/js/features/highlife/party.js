// features/highlife/party.js — 🥂 LANDING 3 (C): THE AFTER-PARTY in her suite at the TKA + THE MORNING AFTER.
// The night of a dinner (evening.js sets `S.eve.night`) — or a bonus week — when she walks into her SUITE (hotel's
// `hotel:room` with `suite`), the suite is full: the floor from Shtick & Sons, Mr. Bupkis making a speech to a lamp, a
// guest in sunglasses offering ctx.buzz's made-up "Shvitz" (her choice; "No thanks" always; buzz's own effects + costs),
// and Mr. Bupkis with a napkin: SIGN A DEAL — while she's had something, she can't read the odds. The party's bill (room
// service + the damage, drawn when it starts) goes on Mr. Zeitlin's statement. THE MORNING AFTER (she sleeps, or the next
// played day): a hangover (buzz's own boost), the bill's line, the napkin deal arriving as a letter (a deal she now OWNS —
// good or bad, its cost on the statement), and the Shmooze's line. Cartoon; nothing sexual; no child at the party; shut
// on Shabbos / Yom Tov; nothing in Dina's mode.
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { ROOM, RX } from "../hotel/room.js";
import { PARTY, EVE_LINES as E } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, roll, letter, note, tab } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const PX = { force: {}, rt: null, offered: 0 };          // tests: force.offer (row), force.napkin (row), force.quiet
const pt = () => (S.party && typeof S.party === "object" ? S.party : (S.party = { at: -99, napkin: null, morning: false, took: false }));
/** Is tonight a party night (a dinner tonight, or a bonus week) and it hasn't happened yet? */
export function due() {
    if (!live() || holy()) return false;
    const e = S.eve || {}, P = pt();
    if (P.at === S.played) return false;
    return e.night === S.played || (S.bonusTo | 0) > S.played;
}
const fuzzy = () => { try { const B = ctx.buzz; return !!(B && B.has && (B.has("tipsy") || B.has("drunk") || B.has("shvitz") || B.has("mellow"))); } catch (e) { return false; } };
const SPOTS = [[-1.0, 1.6, Math.PI * 0.9, "npcMan", "#1a237e"], [1.2, 1.2, -Math.PI * 0.8, "npcWoman", "#ad1457"], [0.4, -1.8, 0.2, "npcMan", "#ff8f00"], [-0.6, -0.6, Math.PI * 0.4, "npcWoman", "#00695c"]];
/** The party starts: the bill is drawn now and goes on the statement; the guests fill the suite. */
export function start(rt, at = null) {
    const P = pt();
    P.at = S.played; P.morning = true; P.took = false; P.napkin = null;
    const f = R.partyFate(roll(), roll());
    P.bill = f.bill; P.damage = f.damage;
    tab(E.billLine, f.bill);
    saveSoon();
    note("party", { bill: f.bill, damage: f.damage }); emit("highlife:party", { bill: f.bill });
    if (rt && !rt.disposed) guests(rt, at);
    return f;
}
/** The guests fill a room: her TKA suite (hotel room coords), or `at` = { x, z } room-local (the penthouse: ci/highlife). */
export function guests(rt, at = null) {
    PX.rt = rt;
    const bx = at ? at.x : RX, bz = at ? at.z : 0;
    SPOTS.forEach(([dx, dz, ry, key, top], i) => { try { rt.person("hlParty" + i, key, { x: bx + dx, z: bz + dz, ry }, { name: "a party guest", faceLulu: false, collide: false, colors: { Top: top, Bottom: "#212121" } }); } catch (e) { /* */ } });
    try { rt.person("hlShades", "npcMan", { x: bx + 2.2, z: bz + 2.2, ry: -Math.PI * 0.75 }, { name: E.offer, faceLulu: true, colors: { Top: "#212121", Bottom: "#212121", Hair: "#212121" } }); } catch (e) { /* */ }
    try { rt.person("hlBupkisP", "npcMan", { x: bx - 2.6, z: bz - 2.4, ry: Math.PI * 0.25 }, { name: "Mr. Bupkis (making a speech to a lamp)", colors: { Top: "#33691E", Bottom: "#212121" } }); } catch (e) { /* */ }
    rt.timers.push({ once: true, t: 1.2, gate: false, fn: () => { if (!rt.disposed && rt.lulu) rt.bubble(pick(E.partyHello), rt.lulu.obj, 3.4); } });
    rt.every(6, 11, r2 => { const p = r2.byId["hlParty" + Math.floor(Math.random() * SPOTS.length)]; if (p && !r2.busy && pt().at === S.played) r2.bubble(pick(E.partyGuests), p.p.obj, 2.6); });
    const inRoom = () => { if (at) return true; try { const o = rt.lulu.obj.position; return o.x > ROOM.x0 - 0.5 && o.x < ROOM.x1 + 0.5; } catch (e) { return false; } };
    rt.hot({ id: "hlShadesT", x: bx + 1.6, z: bz + 1.6, r: 1.0, who: "hlShades", label: "🕶️ Talk to the guest in sunglasses", enabled: () => live() && inRoom() && pt().at === S.played, action: r2 => offer(r2) });
    rt.hot({ id: "hlNapkin", x: bx - 2.0, z: bz - 1.8, r: 1.0, who: "hlBupkisP", label: "🧻 Talk to Mr. Bupkis and a napkin", enabled: () => live() && inRoom() && pt().at === S.played && !pt().napkin, action: r2 => napkin(r2) });
}
export async function offer(rt) {
    const P = { emoji: "🕶️", color: "#212121", person: rt.byId.hlShades };
    const i = PX.force.offer != null ? PX.force.offer : await rt.choose(E.offer, E.offerAsk, E.offerRows, P);
    if (rt.disposed) return;
    PX.offered++;
    if (i === 0) {
        let ok = false;
        try { const r = ctx.buzz && ctx.buzz.on && ctx.buzz.take ? ctx.buzz.take("shvitz", { from: "the party" }) : null; ok = !!(r && r.ok); } catch (e) { ok = false; }
        pt().took = pt().took || ok; saveSoon();
        note("offer", { took: ok });
        if (!PX.force.quiet) await rt.say(E.offer, ok ? "\"Enjoy. Tomorrow's tomorrow's problem.\"" : "\"…I'm out. Have a seltzer. It's very fizzy.\"", P);
        return;
    }
    if (i === 1 && !PX.force.quiet) await rt.say(E.offer, "\"A seltzer. Responsible. Very… responsible.\" He looks disappointed in a way that's not your problem.", P);
}
export function sign() {
    const P = pt();
    if (P.napkin || P.at !== S.played) return "";
    const deal = PARTY.deals[Math.floor(roll() * PARTY.deals.length) % PARTY.deals.length], f = R.napkinFate(roll());
    P.napkin = { deal, good: f.good, back: f.back, fuzzy: fuzzy() };
    saveSoon(); note("napkin", { good: f.good }); emit("highlife:deal", { kind: "napkin" });
    return E.signed;
}
export async function napkin(rt) {
    const P = { emoji: "🧻", color: "#33691E", person: rt.byId.hlBupkisP };
    const deal = "Something wonderful", odds = E.napkinRisk(PARTY.napkin.good, fuzzy());
    const i = PX.force.napkin != null ? PX.force.napkin : await rt.choose("Mr. Bupkis", E.napkinAsk(deal, `${odds} It costs ${PARTY.napkin.cost.toLocaleString("en-US")} — Mr. Zeitlin pays it in the morning.`), E.napkinRows, P);
    if (rt.disposed || i !== 0) return;
    const line = sign();
    if (!PX.force.quiet) await rt.say("Mr. Bupkis", line, P);
}
/** THE MORNING AFTER (she slept in the suite, or the next played day came first). */
export function morning() {
    const P = pt();
    if (!P.morning) return false;
    P.morning = false;
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give("hangover", { mins: PARTY.hangover, from: "last night", quiet: true }); } catch (e) { /* */ }
    letter("Mr. Zeitlin", `${E.morning} The party: ${(P.bill | 0).toLocaleString("en-US")} on this week's statement${P.damage ? ` (${P.damage.toLocaleString("en-US")} of it was a lamp)` : ""}.`, "🧮", "#37474F", "Mr. Zeitlin");
    if (P.napkin) {
        const N = P.napkin;
        tab(`The napkin deal (${N.deal})`, PARTY.napkin.cost);
        wallet.add(N.back);
        letter("Mr. Bupkis", N.good ? E.napkinGood(N.deal, N.back) : E.napkinBad(N.deal, N.back), "🧻", "#33691E");
    }
    letter("The Midwood Shmooze", pick(E.shmooze), "🗞️", "#37474F");
    saveSoon(); note("morning", { napkin: !!P.napkin }); emit("highlife:morning", {});
    return true;
}
on("hotel:room", e => {
    try {
        if (!e || !e.suite || e.day) return;
        const rt = current();
        if (!rt || rt.disposed) return;
        if (due()) start(rt);
        else if (pt().at === S.played && !rt.byId.hlShades) guests(rt);
    } catch (x) { console.warn("[highlife] party", x); }
});
// (she slept: the hotel's stay is marked slept → the morning comes with the wake-up)
if (typeof setInterval === "function") setInterval(() => {
    try { if (!live() || !pt().morning) return; const s = ctx.hotel && ctx.hotel.stay ? ctx.hotel.stay() : null; if (s && s.slept && pt().at >= S.played - 1) morning(); } catch (e) { /* */ }
}, 2000);
export const api = { PX, due, start, guests, offer, sign, napkin, morning, get state() { return JSON.parse(JSON.stringify(pt())); } };
