// features/pickup/index.js: 🔖 WHERE SHE WAS (owner 2026-12-26: "imagine someone buys a seat … and then like their game freezes and they refresh the page and
// then they're back at home … it's a hard balance, because I know sometimes if someone's game is glitchy, they refresh and it brings them back to normal").
//
//   • The place. While she's out in the world on her own feet or in her own car, a small mark says where (its own tiny key in this browser, every few seconds
//     and as the page goes away). Quitting to the title on purpose, or being home, wipes it: so a mark on the title means the page ended under her.
//   • ▶ PLAY goes back there ("Go on in Lakewood." / "Back to your trip to space…"), a small tile beside it says 🏠 Start at home. It is a NEW run at the last clean
//     spot (features/unstuck › normal), never the exact second: whatever was broken is gone, and so is whoever was chasing her, as on every new run.
//   • Refreshing still fixes things: back there and refreshed again within GUARD ms → home by itself.
//   • Paid is hers. What is kept anyway (tickets, orders, a seat to space) stays kept; a short ride that ended with the page gives its price back, ONCE (receipts):
//     ctx.pickup.paid(id, n, { what, secs }) when it's paid, ctx.pickup.done(id) when it's over in any way. After `secs` of it she has had it: closed. Never for a bet,
//     a fine, a bribe, stock, or anything that can pay coins (golden rule 5: at most her own coins, never a coin more).
//
//   ctx.pickup = { wanted(), about(id, def), paid(id, n, opts), done(id), home(), debug }
//     about(id, { when() → bool, line, at() → a place | null }): a bigger thing she was in the middle of (features/space): its line under PLAY, and where to put her
//     a place = { town, lx, lz, lh } (a town's own metres) or { ls, d, h } (a metre of the lap; d from the middle line, h off the road's own heading) + car: true in her car
//   • Overseas (features/abroad starts every run there itself) the mark works too: the street she stood in, or the door she went in by, instead of the city's first corner
//     (overseas(at) + the bed below). Her own bed there comes first when it is the bed she was in (features/ilhotel).
// Not in a party's games, not in Dina's mode, not held by the police / the ER (they come back by themselves).
import { ctx, on, emit, hook, setState, addMenuItem } from "../../core/ctx.js";
import { ownSave, saveSoon, store, wallet } from "../../core/save.js";
import { addPlaySub } from "../../core/screens.js";
import { startRun } from "../../core/driving.js";
import { LAP, lapS } from "../../world.js";
import { toLocal, toWorld, PL } from "../town/plan.js";
import { loadHomeModels } from "../../models.js";
import { current as room } from "../interiors/engine.js";
import { cardShow } from "../abroad/kit.js";
import * as H from "../../hud.js";
import * as T from "./rules.js";

export const ID = "pickup";
const KEY = "lulu3dPickup", S = store(ID, { due: {} });
const P = { rec: null, line: "", tick: 0, wrote: 0, n: 0, last: null, used: 0, why: "", beat: 0 }, ABOUT = [];
const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && typeof o === "object" ? o : null; } catch (e) { return null; } };
const write = o => { if (!ownSave()) return; try { if (o) localStorage.setItem(KEY, JSON.stringify(o)); else localStorage.removeItem(KEY); } catch (e) { /* no room: she starts at home, as always */ } };
const fin = Number.isFinite;

// ── the mark ─────────────────────────────────────────────────────────────
const away = () => !!(ctx.region && ctx.region.abroad);
/** May this moment be marked at all? (her own run, in the open world) */
function markable() {
    const G = ctx.G; if (!ctx.enabled(ID) || !G || !G.started || G.ended || G.mode !== "cruise" || G.tutorial) return false;
    const A = ctx.party && ctx.party.active; return !(A && !/^(lobby|roam|trip)$/.test((ctx.party.activity || {}).k || "lobby"));
}
/** Where she is now, if it's a spot to come back to → a place | null (inside a building, on a ride, in the air: the last one stands: the door she went in by). */
function here() {
    const F = ctx.foot, foot = ctx.state === "footRun" && F && F.active; if (!foot && ctx.state !== "playing") return null;
    if (foot && F.phase !== "walk") return null; const own = !foot && !(F && F.vehicle), p = foot ? F.pos : ctx.car.pos; if (!p || !fin(p.x) || !fin(p.z) || (p.y || 0) > 1.2 || (ctx.car.aloft && !foot)) return null;
    if (ctx.unstuck && ctx.unstuck.normal && ctx.unstuck.normal(p.x, p.z, "foot", { ignore: foot ? null : ctx.car })) return null;
    const h = foot ? F.facing || 0 : ctx.car.h, car = own ? 1 : 0;
    if (ctx.town && ctx.town.active) { const q = toLocal(p.x, p.z, {}); return { town: ctx.town.id, lx: +q.x.toFixed(1), lz: +q.z.toFixed(1), lh: +(h - PL.ROT).toFixed(2), car }; }
    if (ctx.world.road !== ctx.world.highway) return null;
    const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); if (Math.abs(n.d) > 260) return null; return { ls: Math.round(lapS(n.s)), d: +n.d.toFixed(1), h: +(h - n.h).toFixed(2), car };
}
/** The room she's in ("" = none). */
const roomNow = () => { const r = ctx.state === "interior" && room(); return (r && r.def && r.def.id) || ""; };
/** At home already? (Ima's street, or the house of her own her days start at) */
function atHome() {
    if (away()) return false; const p = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car.pos, a = ctx.home && ctx.home.startAt, W = ctx.places && ctx.places.home && ctx.places.home.park; if (!p) return true;
    if (a && a.door) return !!(ctx.town && ctx.town.active && ctx.town.id === (a.town || "midwood") && Math.hypot(p.x - a.door.x, p.z - a.door.z) < T.HOME); return !!(W && Math.hypot(p.x - W.x, p.z - W.z) < T.HOME);
}
function mark(w = true) {
    if (!markable()) return false; const big = ABOUT.find(a => { try { return a.now && a.now(); } catch (e) { return false; } }), at = here();
    if (!at) { if (P.last && (big || ctx.state === "interior")) stamp(P.last, big); return false; }
    if (atHome() && !big) { if (P.last) { P.last = null; write(null); } return false; }
    P.last = at; if (w) stamp(at, big); return true;
}
function stamp(at, big) { P.wrote++; write({ v: 1, at, big: big ? big.id : "", t: Date.now(), up: P.used, home: 0, room: roomNow() }); }
// (looked at every second, written every third one: whoever steps through a door right after she got there comes back to THAT door)
setInterval(() => { try { const w = ++P.beat % 3 === 0; if (w || ctx.state !== "interior") mark(w); if (w) served(); } catch (e) { console.error("[pickup] mark", e); } }, 1000);
const bye = () => { try { if (ctx.state !== "title") mark(); } catch (e) { /* the page is going */ } };
window.addEventListener("pagehide", bye); document.addEventListener("visibilitychange", () => { if (document.hidden) bye(); });
// (she ended it herself: the title, a new day at home, a court's door. The run that PICKS UP the mark ends nothing)
on("run:end", ({ reason }) => { if (reason === "quit") forget(); });
on("onegame:home", () => forget());
on("region", () => forget());          // (over the ocean: the last corner of the other side is nowhere to come back to)
function forget() { P.last = null; P.rec = null; write(null); }

// ── the title: back there, or home ───────────────────────────────────────
/** What the page that ended left behind → P.rec | null (once, as this page starts). */
function load() {
    P.rec = null; const o = read(), why = T.judge(o, Date.now()); P.why = why; if (why) { if (o) write(null); return null; }
    const d = o.at.town && ctx.town && ctx.town.towns[o.at.town]; if (o.at.town ? !d || ((d.region || "us") !== "us") !== away() : away()) return null; P.rec = o; return o;
}
const about = r => (r && r.big ? ABOUT.find(a => a.id === r.big) : null);
/** The place ▶ PLAY goes to now | null: home, as always. { town, exitS, far } while it's a town (onegame/playgate.js waits for that one's streets). */
function wanted() {
    const r = P.rec; if (!r || ctx.state !== "title" || !ctx.enabled(ID) || away() || (ctx.party && ctx.party.active)) return null;
    const at = place(r), def = at.town && ctx.town.towns[at.town]; if (!at.town) return { hw: true, at }; if (!def) return null;
    const exitS = def.attach ? ctx.town.exitOf(at.town, 0) : null; return def.attach && exitS == null ? null : { town: at.town, exitS, far: !def.attach, at };
}
function place(r) { const a = about(r); let p = null; if (a && a.at) try { p = a.at(); } catch (e) { console.error("[pickup] about", e); } return p || r.at; }
function sub() {
    if (!ctx.enabled(ID) || ctx.state !== "title") return ""; const w = wanted(); if (!w) return P.line; const a = about(P.rec); if (a && a.line) return typeof a.line === "function" ? a.line() : a.line;
    if (w.town) return T.L.town(ctx.town.towns[w.town].name || w.town); return w.at.car ? T.L.road : T.L.roadFoot;
}
addPlaySub(sub, 15);
/** 🏠 the other way: a plain start at home. What she paid for stays hers. */
function home() { P.rec = null; P.line = ""; write(null); try { loadHomeModels(ctx.homeModelKeys ? ctx.homeModelKeys() : null); } catch (e) { console.error("[pickup] home", e); } if (ctx.resumeUpdatedPlay) ctx.resumeUpdatedPlay(); else startRun({ mode: "cruise" }); }
addMenuItem("title", { id: "playHome", order: 6, group: "play", label: `🏠 ${T.L.home}`, sub: () => T.L.homeSub, visible: () => !!wanted(), action: home });

// ── the start ────────────────────────────────────────────────────────────
// (before the hotel's morning, −90, and world's day at home, −100, which both step aside for a `quick` start)
const starts = (G, opts) => (opts && !opts.quick && !opts.restart && !opts.home && opts.s == null && G.mode === "cruise" && !G.tutorial ? wanted() : null);
hook("runStart", (G, opts) => {
    const w = G.introStart ? null : starts(G, opts); if (!w) return;
    opts.quick = true; opts.pickup = true; const r = P.rec; P.rec = null; G.introStart = () => { const ok = put(w, r, opts.pickupCar !== false); if (!ok) { P.why = "no place"; setTimeout(() => ctx.onegame && ctx.onegame.home && ctx.onegame.home({ via: "pickup", line: "" }), 0); } return ok; };
}, -85);
/** Her down there. → false: it couldn't (the caller takes her home). */
function put(w, r, mine) {
    try {
        const at = w.at, car = ctx.car, tn = ctx.town; let x, z, h;
        if (w.town) {
            const go = p => (tn.active && tn.id === w.town ? true : w.far ? tn.enter({ town: w.town, at: p, speed: 0, quiet: true }) : tn.warp({ town: w.town, exitS: w.exitS, at: p, speed: 0, quiet: true }));
            // (its streets have their own place in the world only once it's the town she's in: in by the front, then to her spot)
            go(undefined); if (!(tn.active && tn.id === w.town)) return false; const q = toWorld(at.lx, at.lz, {}); x = q.x; z = q.z; h = at.lh + PL.ROT;
            if (!at.car || !mine) { const c = mine && tn.curbSpot, near = { x, z }, k = c && (tn.curbSpot({ near, minD: 5, maxD: 60, len: 6, closest: true }) || tn.curbSpot({ near, minD: 5, maxD: 200, len: 6, closest: true, edge: true })); if (k) { car.place(k.x, k.z, k.h); car.s = k.s; car.d = k.d; } else mine = false; }
            else { const n = ctx.world.road.nearest(x, z, null, {}), c = ctx.world.road.point(n.s, n.d >= 0 ? 1.75 : -1.75, {}); car.place(c.x, c.z, n.d >= 0 ? n.h : n.h + Math.PI); car.s = n.s; car.d = n.d >= 0 ? 1.75 : -1.75; }
        } else {
            if (tn && tn.active) tn.leave("reset"); const hw = ctx.world.highway, s = at.ls < 60 ? at.ls + LAP : at.ls, p = hw.point(s, at.d, {}), side = at.d < 0 ? -1 : 1, d = at.car ? side * 1.75 : side * 8, c = hw.point(s, d, {});
            x = p.x; z = p.z; h = p.h + (at.h || 0); car.place(c.x, c.z, side < 0 ? c.h + Math.PI : c.h); car.s = s; car.d = d; ctx.world.prebuild(s);
        }
        if (!mine) { const c = ctx.cars && ctx.cars.withAgain && ctx.cars.withAgain(x, z); if (c) { const n = ctx.world.road.nearest(c.x, c.z, car.s, {}); car.place(c.x, c.z, c.h); car.s = n.s; car.d = n.d; mine = true; } }
        car.vx = car.vz = car.vF = 0; const G = ctx.G; G.lastS = G.startS = car.s; P.used = Date.now(); P.n++; P.line = "";
        if (at.car && mine) { car.showDriver(true); setState("playing"); if (ctx.cam) ctx.cam.snap(); }
        else { car.showDriver(false); if (!ctx.foot.start("droveOff", { at: { x, z }, face: h, noIntro: true, noCar: !mine, drivable: mine, line: T.pick(T.L.lines) })) return false; if (ctx.foot.faceClear) ctx.foot.faceClear({ x, z }, h); if (ctx.cam) ctx.cam.snap(); }
        G.invT = Math.max(G.invT || 0, 2); G.invSoft = true; if (ctx.law && ctx.law.debug && ctx.law.debug.L) ctx.law.debug.L.grace = Math.max(ctx.law.debug.L.grace || 0, 6);
        H.setBoost(G.boost, ""); P.last = r.at; stamp(r.at, about(r)); emit("pickup:back", { town: w.town || "", big: r.big || "", car: !!(at.car && mine) }); return true;
    } catch (e) { console.error("[pickup] back there", e); return false; }
}

// ── overseas ─────────────────────────────────────────────────────────────
/** The mark the page left in the place overseas where this run begins, unless she was in the bed she sleeps in there (she wakes in it) → it | null. */
const overseas = at => { const r = P.sea; return r && r.at.town === at && !/^il(Room|Hostel|Couch|Lobby)$/.test(r.room || "") ? r : null; };
hook("runStart", (G, opts) => { P.sea = away() && ctx.enabled(ID) && G.mode === "cruise" && !(opts && opts.restart) ? P.rec : null; }, -121);
/** features/abroad asks who has a place for her: the city's own start, and from there to where she stood, all behind the card. */
function seaStart(at, card) {
    const r = card ? null : overseas(at); P.sea = null; if (!r) return false;
    const A = ctx.abroad, D = A.destinations().find(d => d.id === at); if (!D || typeof D.start !== "function") return false;
    cardShow(`🇮🇱 ${D.name}`, ctx.region.ilTime().label);
    A.arrive(async () => {
        if (await D.start() === false || !(ctx.town.active && ctx.town.id === at) || !ctx.foot.active) return false;
        const q = toWorld(r.at.lx, r.at.lz, {}), h = r.at.lh + PL.ROT, F = ctx.foot.debug.F; if (ctx.unstuck && ctx.unstuck.normal && ctx.unstuck.normal(q.x, q.z, "foot")) return true;
        F.pos.set(q.x, 0, q.z); if (F.hopTo) F.hopTo.set(q.x, 0.05, q.z); if (F.hopFrom) F.hopFrom.copy(F.hopTo); if (F.lulu) { F.lulu.obj.position.set(q.x, 0, q.z); F.lulu.obj.rotation.y = h; } F.h = h;
        if (ctx.foot.faceClear) ctx.foot.faceClear({ x: q.x, z: q.z }, h); if (ctx.cam) ctx.cam.snap();
        P.used = Date.now(); P.n++; P.last = r.at; stamp(r.at, null); emit("pickup:back", { town: at, big: "", car: false }); return true;
    }).then(ok => { if (!ok) A.startAbroad(); });
    return true;
}
on("boot", () => { if (ctx.abroad && ctx.abroad.addBed) ctx.abroad.addBed(seaStart); });

// ── 🧾 receipts ──────────────────────────────────────────────────────────
const live = {};
/** She paid n for a short thing that starts now. what: "your ride" · from: who hands it back · secs: after that much of it she has had it. */
function paid(id, n, { what = "", from = "", secs = 60 } = {}) { if (!(n > 0) || !ctx.enabled(ID)) return; S.due[id] = { n: Math.round(n), what, from, t: Date.now() }; live[id] = secs; saveSoon(); }
function done(id) { delete live[id]; if (S.due[id]) { delete S.due[id]; saveSoon(); } }
function served() { if (!ctx.paused) for (const id of Object.keys(live)) if ((live[id] -= 3) <= 0) done(id); }
/** The coins of what the page cut off, back: once, as the next run starts. */
function giveBack() {
    const L = Object.entries(S.due).filter(([id]) => !(id in live)); if (!L.length || !ownSave()) return 0; let n = 0; const what = [];
    for (const [id, r] of L) { delete S.due[id]; const v = T.back(r); if (v) { n += v; what.push(r); } } saveSoon(); if (!n) return 0;
    wallet.add(n); H.setCoins(wallet.coins); emit("pickup:refund", { n, ids: L.map(q => q[0]) });
    setTimeout(() => { try { const r = what[0]; ctx.phone.text({ from: r.from || "The lady at the till", emoji: "🧾", color: "#00897B", msg: what.length > 1 ? T.L.backMany(n) : T.L.back(r.what || "it", n), dur: 6 }); } catch (e) { console.warn("[pickup] text", e); } }, 3500); return n;
}
on("run:start", e => { P.rec = null; if (!(e && e.opts && e.opts.pickup)) P.used = 0; try { giveBack(); } catch (e) { console.error("[pickup] receipts", e); } });

on("boot", () => { load(); if (P.why === "again") P.line = T.L.again; });
ctx.pickup = {
    wanted, starts, home, paid, done, overseas,
    /** Something bigger she can be in the middle of. now(): she is, this moment (marked with it) · line under PLAY · at(): where she goes back to | null = where she stood. */
    about(id, def) { ABOUT.push(Object.assign({ id }, def)); },
    debug: { P, S, KEY, live, mark, here, load, read, write, giveBack, forget, T, atHome },
};
