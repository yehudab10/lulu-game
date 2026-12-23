// features/apps/tryout.js — 📲 A FINGER THAT TRIES EVERY BUTTON (roadmap 63 stage 4, ci/appdescribe). Pure: no DOM, no ctx.
//
// An app can be written right and still trip when somebody presses something. This opens it in the ordinary box (lang.js › Runtime),
// with a pretend game behind the SDK table (`sample()`: every row answers in its own shape), presses what is on its screens, types,
// lets time pass, and says what tripped, where. The relay asks it before a described app goes to her phone; tests may ask it too.
//
//   tryOut(src, sdk?)  → { ok, ln, w, how, presses, screens }     how: "pip" | "opens" | "press" | "time" | "blank" | "empty"
//
// Always the same answer for the same text (its own dice), and it costs at most `BUDGET.steps` steps of the language.
import { compile, Runtime, MemStore } from "./lang.js";
import { SDK_ROWS } from "./sdktable.js";

export const BUDGET = { steps: 500000, runs: 90, deep: 4 };

/** One pretend answer for every row of the table, in the shape sdktable.js › gives promises. */
export const SAMPLE = {
    "world.time": { hour: 14, minute: 5, text: "2:05 PM", night: false },
    "world.weather": "rain",
    "world.date": { day: 3, month: 5, year: 2026, weekday: 1, weekdayName: "Sunday", hebrew: "16 Iyar 5786", shabbos: false, yomtov: false, friday: false, holiday: "Lag BaOmer" },
    "world.fuel": [{ place: "fuel:1", name: "Gas & Go", kind: "gas", far: 420, fits: true, full: 30, fill: 12 }, { place: "charge:1", name: "Zap Stop", kind: "charge", far: 90, fits: false, full: 0, fill: 0 }],
    "world.coach": { running: true, why: "", price: 6, stops: [{ town: "midwood", name: "Avenue J", to: "Lakewood", leavesIn: 95, boarding: false }, { town: "lakewood", name: "Clifton", to: "Midwood", leavesIn: 20, boarding: true }] },
    "world.flights": [{ no: "TKA 18", from: "JFK", to: "TLV", time: "7:40 PM", gate: "B4", note: "On time" }],
    "phone.model": { name: "Kumquat 7", tier: 1 },
    "radio.stations": [{ id: "simcha", name: "Simcha FM", tag: "Weddings", on: true }, { id: "talk", name: "Kvetch Radio", tag: "Talk", on: false }],
    "me.place": { town: "midwood", townName: "Midwood", street: "Avenue J", region: "us", onFoot: true, driving: false, inside: "Home", home: "midwood" },
    "map.places": [{ id: "shop:1", name: "Glatt Mahal", kind: "shops", about: "Supermarket", area: "Midwood", far: 120 }, { id: "town:2", name: "City Hall", kind: "town", about: "Bills and permits", area: "Midwood", far: 640 }, { id: "help:3", name: "Hospital", kind: "help", about: "Open all day", area: "Lakewood", far: 2100 }, { id: "mine:4", name: "Home", kind: "mine", about: "Yours", area: "Midwood", far: 60 }],
    "map.far": 120, "map.pinged": "shop:1",
    "cars.list": [{ id: "van", name: "The Minivan", where: "At home", kind: "home", town: "midwood", fuel: 62, dirt: 30, dents: 2, impounded: false, driving: true }, { id: "bug", name: "Old Bug", where: "Impound lot", kind: "impound", town: "lakewood", fuel: 5, dirt: 90, dents: 0, impounded: true, driving: false }],
    "wallet.coins": 137, "wallet.bank": { open: true, balance: 250, owed: 40 },
    "day.errands": [{ id: "e1", text: "Buy milk", done: false, progress: 0, total: 1 }, { id: "e2", text: "Visit Bubbe", done: true, progress: 2, total: 2 }],
    "day.jobs": [{ id: "cab", name: "Cab", about: "Drive people home", on: false }, { id: "delivery", name: "Delivery", about: "Hot kugel", on: true }],
    "record.stars": 2, "record.points": { points: 4, limit: 11, suspended: false, daysLeft: 0 },
    "record.tickets": [{ where: "Ocean Parkway", fine: 25, stage: "new", mph: 48, limit: 25, owed: true }],
    "record.bills": [{ what: "Property tax", amount: 30, kind: "tax" }],
    "property.homes": [{ id: "h1", address: "12 Avenue J", town: "midwood", kind: "House", rooms: 4, owed: 200 }], "property.shops": [{ id: "s1", name: "Lulu's Kugel", town: "midwood", kind: "Bakery", how: "Busy", missed: 1 }],
    "me.progress": { badges: 12, badgesTotal: 80, standing: "Neighbor", rung: 2 },
    "job.roles": [{ role: "emt", name: "Medic", rank: 2, rankName: "Medic II", place: "help:3", days: 9, onShift: true }],
    "job.shift": { role: "emt", place: "help:3", calls: 4, done: 1, endsIn: 300 },
    "job.calls": [{ id: "c1", kind: "house", name: "Mrs. Klein", done: false, now: true, far: 300, place: "shop:1" }],
    "job.ledger": { shifts: 1, paid: 40, cap: 120, capLeft: 80 },
    "map.ping": true, "map.clear": null, "radio.play": true, "sound.play": null,
};
/** The table with the pretend game behind it. */
export const sample = () => new Map(SDK_ROWS.map(r => [r.name, Object.assign({}, r, { fn: () => (r.name in SAMPLE ? SAMPLE[r.name] : null) })]));

const dice = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Everything on a screen that can be pressed or filled, columns and all. */
function touch(items, out = []) { for (const it of items) { if (it.k === "columns") touch(it.items, out); else if (it.id >= 0) out.push(it); } return out; }
const words = (items, out = []) => { for (const it of items) { if (it.k === "columns") words(it.items, out); else for (const k of ["text", "sub", "right"]) if (typeof it[k] === "string" && it[k]) out.push(it[k]); } return out; };
const TYPED = ["milk", "12", ""];

export function tryOut(src) {
    const c = compile(src, sample()); let steps = 0, runs = 0, presses = 0; const seen = new Set();
    const res = (o = {}) => Object.assign({ ok: false, ln: 0, w: "", how: "", presses, screens: seen.size }, o);
    if (!c.ok) return res({ ln: c.error.ln, w: c.error.message, how: "pip" });
    // (`nothing` on a screen when the game answered everything: a part that isn't there was asked for. An app may write the word itself)
    const says = (src.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g) || []).some(x => /\bnothing\b/.test(x));
    let bad = null;
    /** A fresh phone with the app open on it; `path` = what has been pressed so far, one after the other. */
    function start(full, path) {
        runs++; let t = 1e6; const rt = new Runtime(c.ast, { sdk: sample(), allow: () => full, store: new MemStore(null), rng: dice(7), now: () => t });
        const go = (fn, how) => {
            if (bad) return null; t += 1500; rt.win.n = 0; fn(); steps += rt.steps; const v = rt.render(); steps += rt.steps;          // (a second and a half between any two presses, as a person)
            const e = rt.herr || rt.err || v.error; if (rt.dead || e) { bad = res({ how, ln: e ? e.ln : 0, w: rt.dead && !e ? rt.dead : e.message }); return null; }
            seen.add(v.screen);
            if (full && !says) { const n = words(v.items).find(x => /\bnothing\b/.test(x)); if (n) { bad = res({ how: "blank", w: "The screen shows \"" + n.slice(0, 60) + "\": something it reads has no value there." }); return null; } }
            return v;
        };
        let v = go(() => rt.open(), "opens");
        for (const i of path) { const it = v && touch(v.items)[i]; if (!it) return { rt, v: null, go }; v = press(rt, it, go); }
        return { rt, v, go };
    }
    function press(rt, it, go, n = 0) {
        presses++;
        return go(() => {
            switch (it.k) {
                case "input": rt.setBind(it.id, TYPED[n % 3]); break;
                case "toggle": rt.setBind(it.id, !it.value); break;
                case "number": case "slider": rt.setBind(it.id, n % 2 ? it.min : Math.min(it.max, it.value + it.step)); break;
                case "pick": if (it.options.length) rt.setBind(it.id, it.options[n % it.options.length]); break;
                default: rt.fire(it.id);
            }
        }, "press");
    }
    // 1. she says no to everything it asks to see: it still has to open
    start(false, []); if (bad) return bad;
    // 2. it opens; nothing on it at all is not an app
    const first = start(true, []); if (bad) return bad;
    if (!first.v || !first.v.items.length) return res({ how: "empty", w: "Its first screen has nothing on it." });
    // 3. time goes by (its clocks run), alone and after the first presses
    const tick = (S, secs, how) => { for (let i = 0; i < secs * 5 && S.v && !bad; i++) S.go(() => S.rt.tick_(0.2), how); };
    tick(first, 4, "time"); if (bad) return bad;
    // 4. every button of every screen it can reach, each from a fresh start; then one long walk
    const seenAt = new Set(), queue = [[]];
    while (queue.length && runs < BUDGET.runs && steps < BUDGET.steps && !bad) {
        const path = queue.shift(), S = start(true, path); if (bad || !S.v) continue;
        const T = touch(S.v.items), key = S.v.screen + "/" + T.map(i => i.k).join(); if (seenAt.has(key)) continue; seenAt.add(key);
        for (let i = 0; i < T.length && i < 24 && runs < BUDGET.runs && steps < BUDGET.steps && !bad; i++) { const X = start(true, path.concat([i])); if (X.v && path.length < BUDGET.deep) queue.push(path.concat([i])); if (i < 3 && X.v) tick(X, 1, "time"); }
    }
    if (bad) return bad;
    const roll = dice(11), W = start(true, []); let v = W.v;
    for (let i = 0; i < 60 && v && !bad && steps < BUDGET.steps; i++) { const T = touch(v.items); if (!T.length) { if (!W.rt.back()) break; v = W.go(() => { }, "press"); continue; } v = press(W.rt, T[Math.floor(roll() * T.length)], W.go, i); if (v && i % 6 === 5) v = W.go(() => W.rt.tick_(1), "time"); }
    return bad || res({ ok: true });
}
