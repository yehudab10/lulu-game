// features/campus/keynote.js — 🎤 THE KEYNOTE: a show on the SHARED world clock (pure functions: every screen in the hall
// sees the same slide at the same second — friends in the seats see the same show, 0 messages). A keynote starts every
// `KEY.every` seconds (on the hour, every two hours of the real day), runs `KEY.len` s: the walk-on, the slides of a deck
// picked by the show's number (seeded), the crowd's ooh, "one more thing", the bow. Between shows the screen counts down.
// Shabbos / Yom Tov: no show (the hall is dark).
import { ctx } from "../../core/ctx.js";

export const KEY = { every: 7200, len: 540, walkOn: 18, slide: 38, bow: 24, force: {} };

/** The shared clock in seconds (the world clock online, a party's clock, else the device's — it is "a real day"). */
export function keyClock() {
    if (KEY.force.t != null) return KEY.force.t;
    try {
        if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock) return ctx.worldClock.now() / 1000;
        if (ctx.party && ctx.party.active && ctx.party.synced && ctx.party.clock) return ctx.party.clock() / 1000;
    } catch (e) { /* the device's */ }
    return Date.now() / 1000;
}
const h01 = (s, i) => { let h = 2166136261; const str = s + ":" + i; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };

// ── the decks: each slide { kind, big, small, ooh? } — kinds draw differently (keynote art in rooms.js) ──
const PRODUCTS = ["Kumquat 8", "Kumquat 8 Pro", "Kumquat Pocket", "Kumquat Peel", "Kumquat Zest", "Kumquat 8 Pro Max Ultra Plus"];
const FEATURES = [
    ["A camera that sees round corners", "Mostly round corners. Some corners."],
    ["Battery: three whole days", "Two if you use it. One if you're Avigail."],
    ["Thinner than ever", "We had to take out the part that makes it a phone. Kidding. Mostly."],
    ["Now in Shabbos Mode orange", "It rests when you rest. It does not judge."],
    ["The Kvetch button", "Press it. It agrees with you. That's the feature."],
    ["Find My Bubbe", "She's at Glatt Mahal. She's always at Glatt Mahal."],
    ["A screen you can drop", "Please don't. But you can."],
    ["Ima Mode", "Every app texts your mother you arrived safely."],
    ["Face unlock for your whole family", "Even the cousin nobody can tell apart."],
    ["Pothole radar", "It buzzes before Ocean Parkway does."],
    ["Charges in the time it takes to say 'nu?'", "Faster if you say it with feeling."],
    ["It folds", "Into a smaller phone. Then a smaller phone. Then a kumquat."],
];
const MORE = [
    ["One more thing…", "It also comes in a slightly different orange."],
    ["One more thing…", "The charger is included. We know. We're shocked too."],
    ["One more thing…", "It's a kumquat. An actual kumquat. Eat it. You've earned it."],
    ["One more thing…", "It works in the rain. Lakewood rain, even."],
];
/** The deck of show n (the same deck for everyone at that show). */
export function deckOf(n) {
    const prod = PRODUCTS[Math.floor(h01("prod", n) * PRODUCTS.length)];
    const used = new Set(), feats = [];
    for (let k = 0; feats.length < 8 && k < 40; k++) { const i = Math.floor(h01("feat:" + n, k) * FEATURES.length); if (!used.has(i)) { used.add(i); feats.push(FEATURES[i]); } }
    const more = MORE[Math.floor(h01("more", n) * MORE.length)];
    const price = 600 + Math.floor(h01("price", n) * 12) * 100;
    return [
        { kind: "logo", big: "KUMQUAT", small: "Good morning, everybody." },
        { kind: "title", big: "Introducing", small: prod, ooh: true },
        ...feats.map(([big, small], i) => ({ kind: "feature", big, small, ooh: i % 3 === 1 })),
        { kind: "price", big: `${price} coins`, small: "Trade in your old one. We'll be nice about it.", ooh: true },
        { kind: "more", big: more[0], small: more[1], ooh: true, more: true },
        { kind: "logo", big: "Thank you!", small: "Lunch is in the Pith." },
    ];
}
/** Where the keynote is at shared time T (s): { on, n, phase: "walkon" | "slides" | "bow" | "off", slide, deck, t, next } */
export function showAt(T = keyClock(), holy = false) {
    const n = Math.floor(T / KEY.every), t = T - n * KEY.every;
    const next = (n + 1) * KEY.every;
    if (holy || t >= KEY.len) return { on: false, n, phase: "off", slide: -1, deck: null, t, next, inSec: Math.round(next - T) };
    const deck = deckOf(n);
    if (t < KEY.walkOn) return { on: true, n, phase: "walkon", slide: 0, deck, t, next };
    const k = Math.floor((t - KEY.walkOn) / KEY.slide);
    if (k >= deck.length) return { on: true, n, phase: "bow", slide: deck.length - 1, deck, t, next };
    return { on: true, n, phase: "slides", slide: k, deck, t, next, into: (t - KEY.walkOn) - k * KEY.slide };
}
/** "in 1 h 12 min" / "in 4 min" */
export function inWords(sec) {
    const m = Math.max(1, Math.round(sec / 60));
    return m >= 60 ? `in ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `in ${m} min`;
}
