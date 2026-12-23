// features/apps/sdk.js — 📲 the CODE behind each row of the SDK table (sdktable.js). Roadmap 63.
//
// Every function here READS the game through a feature's public `ctx.<feature>` API and hands back a plain copy; a feature
// that is off / absent gives an empty list or nothing (`safe` catches everything). The three `act` rows are the only ones
// that change anything, and the Runtime only lets them run from her own press (lang.js › sdkCall).
// NEVER add a row that moves coins, items or the save — scripts/tests3d/appscoins.js runs every app and compares.
//
// Another feature adds its own rows:  ctx.apps.sdk.add({ name: "market.specials", min: 0, max: 0, gives, doc, eg, fn })
import { ctx } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { hourNow } from "../../core/daytime.js";
import { ui as uiSound } from "../../core/uisfx.js";
import { SDK_ROWS, PERMS } from "./sdktable.js";
import { PRICE as FUEL_PRICE } from "../fuel/data.js";
import { STOPS as COACH_STOPS, FARE as COACH_FARE } from "../coach/data.js";
import { STATIONS, JOBS } from "../hustle/data.js";

const safe = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
const num = (v, d = null) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const pct = v => (typeof v === "number" && Number.isFinite(v) ? Math.round(Math.max(0, Math.min(1, v)) * 100) : null);
const clean = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, 120);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbos"];
const SOUNDS = new Set(["pick", "tick", "coin", "ping", "reward", "nope", "msg", "start"]);
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");

function clockText(h, m) { const ap = h >= 12 ? "PM" : "AM", hh = h % 12 || 12; return hh + ":" + String(m).padStart(2, "0") + " " + ap; }
function gameTime() {
    let hr = safe(() => hourNow(), null);
    if (typeof hr !== "number") { const d = new Date(); hr = d.getHours() + d.getMinutes() / 60; }
    hr = ((hr % 24) + 24) % 24;
    const hour = Math.floor(hr), minute = Math.floor((hr - hour) * 60);
    return { hour, minute, text: clockText(hour, minute), night: safe(() => !!ctx.atmos.night, hour < 6 || hour >= 19) };
}
function today() {
    const d = new Date();
    const s = safe(() => ctx.seasons.day(), null) || {};
    const wd = typeof s.wd === "number" ? s.wd : d.getDay();
    const hol = safe(() => { const h = ctx.meta.holiday(); return h && h.h ? clean(h.h.name || h.h.id) : null; }, null);
    return {
        day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear(), weekday: wd + 1, weekdayName: WEEKDAYS[wd] || "",
        hebrew: s.heb ? s.heb.d + " " + s.heb.m + (s.heb.y ? " " + s.heb.y : "") : "", shabbos: !!s.shabbos, yomtov: !!s.yomtov, friday: !!s.erev,
        holiday: hol || (s.main ? clean(s.main) : null),
    };
}
const farOf = id => safe(() => { const t = ctx.pins.target(id); return t && typeof t.d === "number" ? Math.round(t.d) : null; }, null);
const pinRow = p => ({ id: String(p.id), name: clean(p.name), kind: clean(p.cat), about: clean(p.sub), area: clean(p.group || p.town), far: farOf(p.id) });
const pinsShown = () => safe(() => ctx.pins.list().filter(p => p && p.id && (!ctx.pins.shown || ctx.pins.shown(p))), []);
function fuelStations() {
    // (the game's rule, fuel/index.js › price: a fill-up's price depends on HER CAR, not on the pump — every gas pump
    //  costs the same; an electric car uses chargers, the others gas pumps)
    const key = safe(() => ctx.fuel.key(), ""), full = key ? num(safe(() => ctx.fuel.debug.price(key), null)) : null;
    const ev = full === FUEL_PRICE.charge, lvl = key ? safe(() => ctx.fuel.level(key), null) : null;
    const fill = full != null && typeof lvl === "number" ? (1 - lvl < 0.01 ? 0 : Math.max(1, Math.ceil((1 - lvl) * full))) : null;
    return pinsShown().filter(p => /fuel|charge/.test(p.id)).map(p => {
        const charge = /charg/i.test(p.id) && !/fuel/.test(p.id), fits = full != null && charge === ev;
        return { place: String(p.id), name: clean(p.name), kind: charge ? "charge" : "gas", far: farOf(p.id), fits, full: fits ? full : null, fill: fits ? fill : null };
    });
}
function coach() {
    const sv = safe(() => ctx.coach.service(), null);
    if (!ctx.coach || !sv) return { running: false, why: "off", price: COACH_FARE.price, stops: [] };
    const names = safe(() => ctx.town.towns, {}) || {};
    const stops = sv !== "ok" ? [] : Object.keys(COACH_STOPS).map(town => {
        const nx = safe(() => ctx.coach.next(town), null); if (!nx) return null;
        const to = Object.keys(COACH_STOPS).find(t => t !== town);
        return { town, name: COACH_STOPS[town].name, to: clean((names[to] && names[to].name) || to), leavesIn: Math.max(0, Math.round(num(nx.in, 0))), boarding: !!nx.boarding };
    }).filter(Boolean);
    return { running: sv === "ok", why: sv === "ok" ? "" : sv, price: COACH_FARE.price, stops };
}
function flights(dir) {
    const list = safe(() => ctx.abroad.onSale(dir === "back" ? "back" : "out"), []) || [];
    return list.slice(0, 12).map(f => ({ no: clean(f.no), from: clean(f.from), to: clean(f.to), time: safe(() => clean(ctx.abroad.clockOf ? ctx.abroad.clockOf(f.dep) : ""), ""), gate: clean(f.gate), note: clean(f.note) }));
}
function place() {
    const T = ctx.town || {}, inside = safe(() => (ctx.state === "interior" && ctx.interiors && ctx.stateData && ctx.interiors[ctx.stateData.id] ? clean(ctx.interiors[ctx.stateData.id].name) : null), null);
    const onFoot = !!(ctx.foot && ctx.foot.active);
    return {
        town: T.active && T.id ? String(T.id) : null, townName: T.active && T.name ? clean(T.name) : "The highway", street: T.active && T.street ? clean(T.street) : null,
        region: safe(() => String(ctx.region.id), "us"), onFoot, driving: ctx.state === "playing" && !onFoot, inside, home: safe(() => String(T.home.town), null),
    };
}
function cars() {
    if (!ctx.cars || ctx.cars.live === false) return [];
    const mine = safe(() => ctx.carcare.mine(), "");
    return (safe(() => ctx.cars.list(), []) || []).slice(0, 40).map(c => {
        const cond = safe(() => ctx.carcare.cond(c.key), null) || {};
        return { id: String(c.key), name: clean(c.name), where: clean(c.where), kind: clean(c.kind), town: c.town ? String(c.town) : null, fuel: pct(safe(() => ctx.fuel.level(c.key), null)), dirt: pct(cond.dirt), dents: num(cond.dents, 0), impounded: c.kind === "impound", driving: !!mine && mine === c.key };
    });
}
function errands() {
    // (what she said yes to when somebody asked: the block's errands + the favors. Saved apps know the name; there is no list of jobs from Ima any more)
    const row = (id, text, done) => ({ id: String(id), text: clean(text), done: !!done, progress: done ? 1 : 0, total: 1 });
    return (safe(() => ctx.purpose.asks(), []) || []).map(a => row(a.id, a.text, false))
        .concat((safe(() => ctx.talk.carrying(), []) || []).map(({ f, did }) => row(f.id, did ? `Tell ${f.by}` : f.name, did))).slice(0, 30);
}
function jobs() {
    const h = ctx.hustle; if (!h) return [];
    const on = safe(() => h.job && h.job.def && h.job.def.id, null);
    const ids = ["cab", "delivery"].concat(ctx.law ? ["getaway"] : []);
    return ids.filter(id => JOBS[id]).map(id => ({ id, name: clean(JOBS[id].name), about: clean(JOBS[id].blurb), on: on === id }));
}
function points() {
    const D = ctx.dmv; if (!D || !safe(() => D.live(), false)) return { points: 0, limit: 11, suspended: false, daysLeft: 0 };
    return { points: num(safe(() => D.points(), 0), 0), limit: safe(() => D.debug.TUNE.limit, 11) || 11, suspended: !!safe(() => D.suspended(), false), daysLeft: num(safe(() => D.daysLeft(), 0), 0) };
}
const tickets = () => (safe(() => ctx.cameras.tickets(), []) || []).slice(0, 40).map(t => ({ where: clean(t.where), fine: num(t.fine, 0), stage: clean(t.stage), mph: num(t.mph, 0), limit: num(t.limit, 0), owed: !!t.owed }));
const bills = () => (safe(() => ctx.cityhall.tax.ledger.bills, []) || []).filter(b => b && !b.paid).slice(0, 40).map(b => ({ what: clean(b.what), amount: num(b.amount, 0), kind: clean(b.kind) }));
const homes = () => (safe(() => ctx.realestate.owned(), []) || []).slice(0, 40).map(h => ({ id: String(h.id), address: clean(h.address), town: clean(h.town), kind: clean(h.label || h.kind), rooms: num(h.rooms, 0), owed: num(safe(() => (ctx.realestate.mortgage(h.id) || {}).owed, 0), 0) }));
const shops = () => (safe(() => ctx.playershops.mine(), []) || []).slice(0, 20).map(s => ({ id: String(s.id), name: clean(s.name || s.address), town: clean(s.town), kind: clean(s.kind), how: clean(s.how), missed: num(s.missed, 0) }));
function progress() {
    const st = safe(() => ctx.power.standing(), null), bt = safe(() => ctx.apps._badges(), null);
    return { badges: bt ? num(bt.got, 0) : 0, badgesTotal: bt ? num(bt.tot, 0) : 0, standing: st ? clean(st.name) : "", rung: st ? num(st.rung, 0) : 0 };
}
function stations() {
    const r = ctx.hustle && ctx.hustle.radio; if (!r) return [];
    const ids = new Set(r.stations || STATIONS.map(s => s.id));
    return STATIONS.filter(s => ids.has(s.id)).map(s => ({ id: s.id, name: clean(s.name), tag: clean(s.tag), on: r.station === s.id }));
}
const phoneModel = () => { const m = safe(() => ctx.phonestore.model(), null); return { name: m ? clean(m.name) : "Kumquat", tier: safe(() => ctx.apps.tier(), 0) }; };

/** name → the function. (rt = the Runtime calling; arguments arrive as plain Pip data.) */
const FN = {
    "world.time": () => gameTime(),
    "world.weather": () => safe(() => String(ctx.atmos.weather || "clear"), "clear"),
    "world.date": () => today(),
    "world.fuel": () => fuelStations(),
    "world.coach": () => coach(),
    "world.flights": (rt, dir) => flights(dir),
    "phone.model": () => phoneModel(),
    "radio.stations": () => stations(),
    "me.place": () => place(),
    "map.places": (rt, kind) => pinsShown().filter(p => !kind || p.cat === kind).slice(0, 200).map(pinRow),
    "map.far": (rt, id) => (typeof id === "string" ? farOf(id) : null),
    "map.pinged": () => safe(() => (ctx.pins.current ? String(ctx.pins.current) : null), null),
    "cars.list": () => cars(),
    "wallet.coins": () => num(safe(() => wallet.coins, 0), 0),
    "wallet.bank": () => { const B = ctx.bank; if (!B || !B.on) return { open: false, balance: 0, owed: 0 }; return { open: !!safe(() => B.open, false), balance: num(safe(() => B.balance, 0), 0), owed: num(safe(() => B.owed, 0), 0) }; },
    "day.errands": () => errands(),
    "day.jobs": () => jobs(),
    "record.stars": () => num(safe(() => ctx.law.wanted, 0), 0),
    "record.points": () => points(),
    "record.tickets": () => tickets(),
    "record.bills": () => bills(),
    "property.homes": () => homes(),
    "property.shops": () => shops(),
    "me.progress": () => progress(),
    // — the things an app can DO (her own press, one a press: lang.js) —
    "map.ping": (rt, id) => { if (typeof id !== "string" || !ctx.pins || !safe(() => ctx.pins.get(id), null)) return false; const ok = !!safe(() => ctx.pins.ping(id, { from: "apps" }), false); if (ok) rt.acted.push("map.ping " + id); return ok; },
    "map.clear": rt => { safe(() => ctx.pins.clear("clear")); rt.acted.push("map.clear"); return null; },
    "radio.play": (rt, id) => { const r = ctx.hustle && ctx.hustle.radio; if (!r || typeof id !== "string" || !(r.stations || STATIONS.map(s => s.id)).includes(id)) return false; safe(() => r.tune(id)); rt.acted.push("radio.play " + id); return true; },
    "sound.play": (rt, name) => { if (typeof name !== "string" || !SOUNDS.has(name)) return null; const t = Date.now(); if (t - (rt.soundT || 0) > 1000) { rt.soundT = t; rt.soundN = 0; } if (++rt.soundN <= 4) safe(() => uiSound(name)); return null; },
};

/** THE TABLE the Runtime is given: name → row (the table's facts + fn). */
export const SDK = new Map();
for (const r of SDK_ROWS) if (FN[r.name]) SDK.set(r.name, Object.assign({}, r, { fn: FN[r.name] }));

/** Another feature adds a row of its own (read-only unless the coordinator agreed an `act`). → the row, or null. */
export function addRow(row) {
    if (!row || typeof row.name !== "string" || !/^[a-z][a-z0-9]{1,15}\.[a-zA-Z][a-zA-Z0-9]{1,23}$/.test(row.name) || typeof row.fn !== "function" || SDK.has(row.name)) return null;
    if (row.perm && !PERMS[row.perm]) return null;
    const r = { name: row.name, min: row.min | 0, max: row.max == null ? row.min | 0 : row.max | 0, perm: row.perm || undefined, tier: row.tier | 0 || undefined, act: !!row.act || undefined, since: row.since || 1, gives: String(row.gives || ""), doc: String(row.doc || ""), eg: String(row.eg || ""), fn: (rt, ...a) => safe(() => row.fn(...a), null), added: true };
    SDK.set(r.name, r); return r;
}
export { PERMS, dina };
