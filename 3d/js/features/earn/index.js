// features/earn — 💰 MORE WAYS TO EARN (ci/earn; the owner: "2× as easy to make money on average, through more
// opportunities that don't mess up the UI"). Stage 1: FIRSTS — the first time she walks into a place (PLACE coins) or
// does a thing (FIRSTS) she gets a small one-time reward, a gold toast like any other coin line. No button, no pop-up.
// Every number in data.js. Golden rule 5: each first pays ONCE for good — no day cap any more (ci/limits, the coordinator
// for the owner 2026-12-21: a once-ever reward can't be a faucet; she gets it the day she earns it). Never in Dina's mode; asleep in ?test unless &enable=earn.
//
// Stage 2 (shifts.js): 🕐 short paid shifts at real places — ctx.earnShifts. Stage 3: 📦 deliveries from Feldman's depot
// (deliveries.js — ctx.earnDeliveries), 🙋 rides in town (rides.js — ctx.earnRides).
//
// Service: ctx.earn { firsts(), today(), debug }. Events: earn:first { key, pay }, earn:shift { id, phase, why, pay }, earn:job { kind, phase, pay }.
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import * as H from "../../hud.js";
import { PLACE, FIRSTS, DAY_CAP, SKIP_ROOMS, SMALL_FIRST, SMALL_DAY, FIRST_JOB, SHIFT, DELIVERY, TOWN_RIDE, LOST, CREW, PHOTO, FAMILY, VALET } from "./data.js";
import { dayLedger } from "./common.js";
import "./shifts.js";            // 🕐 stage 2: short paid shifts at real places in town (HELP WANTED signs + 📱 💼 Jobs)
import "./deliveries.js";        // 📦 stage 3: Feldman's depot → a box to a shop in town
import "./rides.js";             // 🙋 stage 3: someone on the pavement waves for a ride in town
import "./valet.js";             // 🔑 the wedding valet at the Avenue M Ballroom (its evenings)
import "./odd.js";
import "./shown.js";             // 🎭 her earn business shown to players nearby (ctx.mp.showMine — boxes, a lost item, the valet's car)               // 👛 🔧 📸 stage 4: lost & found, a hand for the repair crew, photos for the local paper

const E = store("earn", { seen: {}, d: "", paid: 0, since: 0 });
if (!E.since) { E.since = Date.now(); saveSoon(); }
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function ledger() { const k = dayKey(); if (E.d !== k) { E.d = k; E.paid = 0; E.small = 0; } return E; }
const live = () => ctx.enabled("earn") && ctx.G && ctx.G.mode !== "dina";
const townId = () => (ctx.town && ctx.town.active && ctx.town.id) || "road";

/** Pay a first once: → coins paid (0 = already had it / today's cap is spent / not now). */
function first(key, pay, line) {
    if (!live() || !key || E.seen[key]) return 0;
    const L = ledger();
    E.seen[key] = Date.now(); L.paid += pay;
    saveSoon();
    addCoins(pay, "earn:first");
    emit("earn:first", { key, pay });
    // (ci/polish4: ONE title, then the toast — walking into a room, the "first time here" waited for nobody and sat beside
    //  the room's name plaque at the top; it waits for the plaque to go, ≤ 7 s)
    if (!ctx.skipping) {
        const show = () => H.toast(`${line} +${pay} 💰`, "gold", { prio: 3, key: "earn:first" });
        const up = () => { try { return !!(H.roomSignUp && H.roomSignUp()); } catch (e) { return false; } };
        // (the plaque goes up a moment after interior:enter: look after ~0.7 s of drawn frames — ctx.time stands still in a
        //  room — then until it's gone, ≤ ~7 s)
        const f0 = ctx.frames || 0, wait = () => { const t = ((ctx.frames || 0) - f0) / 60; if (t < 0.7 && t >= 0) return setTimeout(wait, 100); if (!up() || t > 7 || t < 0) show(); else setTimeout(wait, 100); };
        setTimeout(wait, 100);
    }
    return pay;
}

on("interior:enter", e => { if (e && e.id && !SKIP_ROOMS.has(e.id)) first(`room:${townId()}:${e.id}`, PLACE, e.id === "luluHome" || (e.id === "realestateHouse" && window.__interiors && window.__interiors.room && window.__interiors.room.data.V && window.__interiors.room.data.V.owner && !window.__interiors.room.data.V.tenant) ? "🏠 Home sweet home" : "📍 First time here"); });
on("storefronts:enter", e => { if (e && e.shop) first(`shop:${e.town || townId()}:${e.shop}`, PLACE, "📍 First time here"); });
on("world:visit", e => { if (e && e.id) first(`stop:${e.id}`, PLACE, "📍 First time here"); });
on("stat", e => { const F = e && FIRSTS[e.id]; if (F && (e.n || 1) > 0) first(`do:${F.key || e.id}`, F.pay, `⭐ ${F.text}`); });

/** 🪑 A small first from another feature: once for good per id, SMALL_FIRST coins, ≤ SMALL_DAY of them a real day. */
function small(id, text) {
    if (typeof id !== "string" || !/^[a-z0-9_.:-]{1,40}$/i.test(id) || !live()) return 0;
    const L = ledger();
    const pay = first(`use:${id}`, SMALL_FIRST, `⭐ ${String(text || "A first").slice(0, 60)}`);
    if (pay) { L.small = (L.small | 0) + pay; saveSoon(); }
    return pay;
}

ctx.earn = {
    /** 🪑 For other features: the first time she does `id` (e.g. "bench", "stoneSkip", "hoop", "piano") → SMALL_FIRST coins
     *  once for good, a gold "⭐ <text> +12 💰" toast (text = "Your first sit on a bench"). → coins paid (0 = had it / today's
     *  cap / earn off / Dina's mode). No registering: call it, that's all. */
    first: small,
    /** The firsts she's had: [{ key, at }] */
    firsts: () => Object.entries(E.seen).map(([key, at]) => ({ key, at })),
    /** Today's firsts so far: { paid, cap } */
    today: () => ({ paid: ledger().paid, cap: DAY_CAP }),
    /** 🌅 Has today's first-job bonus been paid? */
    firstJobPaid: () => dayLedger("fj").n > 0,
    debug: { E, first, PLACE, FIRSTS, DAY_CAP, FIRST_JOB, PAY: { SHIFT: SHIFT.pay, DELIVERY: DELIVERY.pay, TOWN_RIDE: TOWN_RIDE.pay, LOST: LOST.pay, CREW: CREW.pay, PHOTO: PHOTO.pay, FAMILY: FAMILY.pay, VALET: VALET.pay },
        /** (tests) spend / give back today's first-job bonus */ firstJob(used) { const L = dayLedger("fj"); L.n = used ? 1 : 0; L.coins = used ? FIRST_JOB : 0; return true; } },
};
