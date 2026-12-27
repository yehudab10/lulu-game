// ─────────────────────────────────────────────────────────────────────────
//  features/sherut — 🚐 THE SHERUT SHE REALLY RIDES (roadmap 110 part 13, ci/il-road; plan 3d/docs/next/ci-il-road.md)
//  City to city in Israel was a black card for a second and a half. Now it's a van with ten seats and nine opinions.
//    data.js     numbers, the people of the line, signs, what is said       scenes.js   what they argue about (she takes a side; they remember)
//    cabin.js    the room: seats, fares hand to hand + the change (played), scenes, the nap, the lens      outside.js  the land going by, in 3D
//    street.js   the driver's "where to?", the tenth passenger to find      model.js    the yellow minibus
//  The ways in stay features/abroad's: intercity(to), sherut() (→ Ben Gurion), the kerb at Ben Gurion → each calls ctx.sherut.ride().
//
//  ctx.sherut = { on, go(to), ask(name?), stop({ id, name, emoji, line, land, secs, near, go | at, start, fare }), stops(), ride(o), label(), riding, debug }
//  Events: sherut:ride { phase: "on" | "off", from, to } · sherut:scene · sherut:side · sherut:fares · sherut:nap · sherut:ten · sherut:rest
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { transit as card, enterRoom, arrive } from "../abroad/kit.js";
import { region, S as AB } from "../abroad/region.js";
import { friends } from "../together/where.js";
import { SWITCH, ROOM, RIDE, CITY, ROUTES, PEOPLE, L, REST } from "./data.js";
import { S, R, castOf, newness, nap, deal, rest } from "./cabin.js";
import { ask, label, HUNT, drop, streetDebug } from "./street.js";
const transit = (next, line, sub, hold, mark = "road") => card(next, line, sub, hold, mark);

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams("");
if (Q.get("sherut") === "0") SWITCH.on = false;
const isOn = () => SWITCH.on && ctx.enabled("sherut") && region.abroad;
const pick = a => a[Math.floor(Math.random() * a.length)];
/** The other places on the line (Kilometer 101, the Dead Sea…): id → what stop() was given. */
export const STOPS = new Map();
const nameOf = id => (CITY[id] || STOPS.get(id) || {}).name || id;

/** The lands between two places, in order. */
export function landsOf(from, to) {
    const k = ROUTES[from + ">" + to]; if (k) return k; const b = ROUTES[to + ">" + from]; if (b) return b.slice().reverse();
    const land = id => { const s = STOPS.get(id); return s ? [].concat(s.land || "desert") : CITY[id] ? [CITY[id].land] : []; };
    const a = land(from), z = land(to); if (STOPS.has(from) && STOPS.has(to)) return a.slice().reverse().concat(z);
    const mid = [from, to].includes("jerusalem") ? "hills" : [from, to].includes("benGurion") ? null : "plain";
    return STOPS.has(from) ? a.slice().reverse().concat(mid || [], z) : a.concat(mid || [], z);
}
const now = () => Math.floor((ctx.worldClock && ctx.worldClock.now ? ctx.worldClock.now() : Date.now()) / 1000);
/** This ride's own name (≤ 40 letters: it goes over the wire as the room's copy): from.to.when.seed.tenth */
const keyOf = (from, to, t0, seed, ten) => [from, to, t0.toString(36), (+seed).toString(36), ten ? Object.keys(PEOPLE).indexOf(ten).toString(36) : ""].join(".");
/** Somebody's van for the same place that only just left (a friend's first): she gets on that one. → { key, seed, t0, t, tenth } | null */
function someonesVan(from, to, time) {
    const ins = []; for (const u of friends()) { const p = ctx.party.peer(u); if (p && p.x && p.m === 7 && Array.isArray(p.x.in)) ins.push(p.x.in); }
    try { const M = ctx.mpNet && ctx.mpNet.MP; if (M) for (const p of Object.values(M.peers)) if (Array.isArray(p.in) && M.clock - p.lastPacket < 6) ins.push(p.in); } catch (e) { /* offline */ }
    for (const a of ins) {
        if (a[0] !== ROOM) continue; const m = String(a[1] || "").split("."); if (m.length !== 5 || m[0] !== from || m[1] !== to) continue;
        const t0 = parseInt(m[2], 36), t = now() - t0; if (t >= -5 && t < time * RIDE.join) return { key: a[1], seed: String(parseInt(m[3], 36)), t0, t, tenth: m[4] ? Object.keys(PEOPLE)[parseInt(m[4], 36)] || null : null };
    }
    return null;
}
/** A van she was taken out of some other way (a friend's group, the police): that ride is over. It counted as "riding" till the title, and no stop in the country let her on again. */
const over = () => { if (R.cur && R.cur.aboard && (!R.rt || R.rt.disposed) && ctx.state !== "abroadTransit") R.cur = null; };
/** She's getting on: from → to, what she paid. Where she's going is where she is from now on (`S.at`), whoever called: a page closed on the way starts there. The van, then that place. → true when it set off */
function ride({ from, to, pay = 0, tenth = null } = {}) {
    over(); if (!isOn() || R.cur || !to) return false; if (rest()) return quiet(from, to);
    const st = STOPS.get(to) || STOPS.get(from), D = (ctx.abroad.destinations() || []).find(q => q.id === to), bg = to === "benGurion"; if (!D && !bg) return false;
    from = from || "telaviv"; const lands = landsOf(from, to), time = st ? st.secs || RIDE.stop : bg || from === "benGurion" ? RIDE.airport : RIDE.city, t10 = tenth || HUNT.got || null;
    const F = someonesVan(from, to, time); let c;
    if (F) c = Object.assign({}, F);
    else { let best = null; for (let i = 0; i < 14; i++) { const seed = String(Math.floor(Math.random() * 1e6)), n = newness(seed, t10, lands); if (!best || n > best.n) best = { seed, n }; } const t0 = now(); c = { seed: best.seed, t0, t: 0, tenth: t10, key: keyOf(from, to, t0, best.seed, t10) }; }
    drop(); AB.at = to; R.cur = Object.assign(c, { from, to, name: nameOf(to), lands, time, pay, landed: () => (bg || STOPS.has(to) || !ctx.town || !ctx.town.towns || !ctx.town.towns[to] ? true : ctx.town.prebuildFar(to, 4)) });
    S.n++; saveSoon(); emit("sherut:ride", { phase: "on", from, to });
    transit(() => { Promise.resolve(enterRoom(ROOM, { exit: off })).then(ok => { if (ok === false && R.cur) off(); }); }, `🚐 → ${R.cur.name}`, L.card.on, 0.7);
    return true;
}
/** Shabbos, Yom Tov: a short quiet card, and she is where she wanted to be. Free. */
function quiet(from, to) {
    const D = (ctx.abroad.destinations() || []).find(q => q.id === to), bg = to === "benGurion"; if (!D && !bg) return false; drop(); AB.at = to; saveSoon(); const [a, b] = REST.card[ctx.il && ctx.il.yomTovIL && ctx.il.yomTovIL() && ctx.il.ilDay() !== 6 && !R.force.rest ? "yomtov" : "shabbos"]; emit("sherut:rest", { from, to });
    transit(() => { if (bg) return void enterRoom("benGurion", { exit: () => { } }); arrive(() => D.go()).then(ok => { if (!ok) ctx.abroad.startAbroad(); }); }, a, b, 3.4, "stars"); return true;
}
function off() {
    const C = R.cur; if (!C) return; R.cur = null;
    const there = () => { emit("sherut:ride", { phase: "off", from: C.from, to: C.to }); };
    if (C.to === "benGurion") return transit(() => { enterRoom("benGurion", { exit: () => { } }); there(); }, `✈️ ${C.name}`, L.card.off, 0.5, "");
    const D = (ctx.abroad.destinations() || []).find(q => q.id === C.to);
    transit(() => arrive(() => D.go()).then(ok => {
        if (!ok) return void ctx.abroad.startAbroad(); there();
        const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(C.slept ? L.woke.any : L.out), 3);
    }), `${(D && D.emoji) || "🚐"} ${C.name}`, L.card.off, 0.5, "");
}
/** Off to `to` from wherever she is abroad — a street, a place's own scene, a room (she walks out of it first). → true when it set off */
function go(to) {
    over(); if (!region.abroad || R.cur || AB.at === to || !ctx.abroad) return false;
    const set = () => (to === "benGurion" ? ctx.abroad.sherut() : ctx.abroad.intercity(to)), r = current();
    if (!r || r.def.id === ROOM) return set();
    if (to !== "benGurion" && !ctx.abroad.destinations().some(d => d.id === to)) return false;
    r.opts.exit = () => { if (!set()) ctx.abroad.startAbroad(); }; r.leave(); return true;
}
function stop(o) {
    if (!o || !o.id) return false; const put = o.go || o.at; if (typeof put !== "function") return false;
    const st = Object.assign({ emoji: "🚐", line: "", land: "desert", secs: RIDE.stop, near: null }, o, { go: put, start: o.start || put }); STOPS.set(o.id, st);
    const add = () => { if (ctx.abroad && ctx.abroad.addDestination && !ctx.abroad.destinations().some(d => d.id === o.id)) ctx.abroad.addDestination(st); }; add(); if (!ctx.abroad) on("boot", add);
    return true;
}
/** (a new day, the title: a ride broken off is over; she starts where it was going) */
const reset = () => { R.cur = null; drop(); };
on("title", reset); on("run:start", reset);

ctx.sherut = {
    get on() { return isOn(); }, get riding() { over(); return R.cur ? { from: R.cur.from, to: R.cur.to } : null; },
    go, stop, rest, stops: () => [...STOPS.values()], ask, label, ride, nameOf,
    debug: { S, R, STOPS, SWITCH, HUNT, street: streetDebug, castOf, newness, nap, deal, landsOf, off },
};
