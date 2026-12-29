// ─────────────────────────────────────────────────────────────────────────
//  features/ilhotel — 🛎️ A PLACE TO STAY IN ISRAEL (roadmap 49 · Israel stage 4, ci/ilhotel; brief 3d/docs/next/ISRAEL.md).
//  The owner (2026-12-06): "Lulu likely needs a hotel to stay in Israel as well".
//
//  A town abroad DECLARES where she can sleep, as data (town/towns/<id>.js):
//    hotel: { id, style ("grand" | "tower"), view ("walls" | "sea"), shabbos, lot: { x0, x1, z0, z1 }, door: { x, z, ry },
//             rooms: [{ id: "room" | "suite", price, name?, perks? }] }        (one, or a list)
//    beds:  [{ id, kind: "hostel" | "couch", price, door: { x, z, ry } }]
//  and this feature does the rest from that alone (names + lines in data.js when it has an entry, its style's otherwise):
//    outside.js  the fronts on the lot / at the door (merged: 3 draw calls a hotel), the colliders, the ✋ door
//    rooms.js    ilLobby · ilRoom (the window / the balcony: view.js) · ilHostel · ilCouch on the interiors engine
//    stays.js    booking through THE ONE STAYS ENGINE (features/hotel/stay.js — the TKA's too), sleeping, Shabbos, the lift
//  Where she sleeps is where her next run abroad starts: ctx.abroad.addBed (features/abroad) — a stay in the city she's in
//  starts her IN her room / bunk / on Ruchie's couch (the morning after a night), out of the door into that city.
//  A stay abroad is this feature's own save: it never touches the TKA's stay (ctx.hotel) or a home; the flight home or a
//  deport ends it. Dina's mode: nothing. `?ilhotel=0` turns it off for a page.
//
//  ctx.ilhotel = { open, places(townId?), stay(), guest(), at(), debug }
//  Events: ilhotel:checkin / checkout (the engine's) · ilhotel:sleep · ilhotel:fed · ilhotel:lobby · ilhotel:room ·
//          ilhotel:hostel · ilhotel:couch · ilhotel:lift {up, shabbos} · ilhotel:view · ilhotel:tip · ilhotel:wake · ilhotel:out
//  Stats: ilhotelStays · ilhotelNights
// ─────────────────────────────────────────────────────────────────────────
import { bigThing } from "../../core/bigthings.js";
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { PL, toWorld } from "../town/plan.js";
import { TOWNS } from "../town/towns/index.js";
import { cardShow, cardHide, enterRoom } from "../abroad/kit.js";
import { drop } from "../jerusalem/geo.js";
import { buildFront, toLot } from "./outside.js";
import * as ST from "./stays.js";
import { RM, roomViewMix, lookOut, stopLook } from "./rooms.js";
import * as VIEW from "./view.js";
import { PLACES } from "./data.js";

/** How far out of its door she stands when she comes out: the King Dovid's front + portico stand 6 m into the street (she came out INSIDE the stone). */
const OUT = P => (P.kind !== "hotel" ? 2.4 : P.style === "grand" ? 6.6 : 3.6);
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
export const OPEN = { on: Q.get("ilhotel") !== "0" };
const W = { group: null, town: null, places: [], wins: [], tris: 0, near: null, waking: null, wakes: 0, last: "" };

// ── the fronts: built on town:enter of a town whose data says where to sleep ──
function build(def) {
    unbuild();
    const places = ST.placesOf(def);
    if (!places.length || !OPEN.on) return;
    const g = new THREE.Group();
    g.name = "ILHotel";
    g.position.set(PL.ORIGIN.x, 0, PL.ORIGIN.z); g.rotation.y = PL.ROT;
    const owned = [], own = x => { owned.push(x); return x; };
    for (const P of places) {
        const d = P.data.door, sub = new THREE.Group();
        sub.position.set(d.x, 0, d.z); sub.rotation.y = d.ry || 0;
        g.add(sub);
        if (!P.data.owner) try {            // (a bed another feature owns: it builds its own front + door — features/sem)
            const r = buildFront(sub, P, own);
            W.wins.push(r.win); W.tris += r.tris;
            for (const [u, n, rad] of r.cols) { const l = toLot(d, u, n), w = toWorld(l.x, l.z, {}); if (ctx.town.addCollider) ctx.town.addCollider({ x: w.x, z: w.z, r: rad, kind: "wall", ilhotel: true }); }
        } catch (e) { console.error("[ilhotel] front", P.id, e); }
        // the door in the world: where it is, which way is out, where she stands when she comes back out
        const w = toWorld(d.x, d.z, {}), h = (d.ry || 0) + PL.ROT, nx = Math.sin(h), nz = Math.cos(h);
        P.world = { x: w.x, z: w.z, nx, nz, ux: nz, uz: -nx };
        P.out = { x: w.x + nx * OUT(P), z: w.z + nz * OUT(P), h };
    }
    ctx.scene.add(g);
    g.updateMatrixWorld(true);
    W.group = g; W.owned = owned; W.town = def.id; W.places = places;
    emit("ilhotel:built", { town: def.id, places: places.map(p => p.id), tris: W.tris });
}
function unbuild() {
    if (W.group) { drop(W.group); for (const x of W.owned || []) { try { x.dispose(); } catch (e) { /* */ } } }
    for (const m of W.wins) { try { m.dispose(); } catch (e) { /* */ } }
    W.group = null; W.owned = null; W.town = null; W.places = []; W.wins = []; W.tris = 0; W.near = null;
}
on("town:enter", e => {
    const def = ctx.town && (ctx.town.def || (ctx.town.towns && ctx.town.towns[e && e.town]));
    if (!def || (e && e.town && def.id !== e.town)) return;
    if (ST.dina()) return;
    build(def);
});
on("town:leave", () => unbuild());
on("title", () => unbuild());
hook("hud", () => {
    if (!W.group) return;
    const night = ST.isNight();
    for (const m of W.wins) m.emissiveIntensity = night ? 0.9 : 0;
    // warm the room she's walking up to (the step inside is then a soft cut)
    const p = ctx.foot && ctx.foot.active && ctx.foot.pos;
    if (!p) return;
    for (const P of W.places) if (P.world && !P.data.owner && Math.hypot(p.x - P.world.x, p.z - P.world.z) < 22) { const I = ctx.interiors[ST.roomOf(P)]; if (I && I.warm) I.warm(); }
});

// ── the ✋ door (one spot for every place: the nearest door) ──
function nearDoor() {
    if (!W.places.length || ST.dina() || ctx.state !== "footRun") return null;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return null;
    const p = ctx.foot && ctx.foot.pos;
    if (!p) return null;
    const O = ST.outCool();
    let best = null, bd = 8.5;
    for (const P of W.places) {
        if (!P.world || P.data.owner) continue;
        const dd = Math.hypot(p.x - P.world.x, p.z - P.world.z);
        if (dd < bd) { bd = dd; best = P; }
    }
    if (best && O.at && (ctx.time || 0) < O.t && Math.hypot(p.x - O.at.x, p.z - O.at.z) < 1.2) return null;
    W.near = best;
    return best;
}
const _dp = { x: 0, z: 0 };
function doorPos() { const P = nearDoor(); if (!P) return null; if (P.style !== "grand" || !P.out) return P.world; _dp.x = P.world.x + Math.sin(P.out.h) * 3.8; _dp.z = P.world.z + Math.cos(P.out.h) * 3.8; return _dp; }       // (the King Dovid's doors: under the portico, on the middle's front)
const LABEL = { hotel: P => `GO INTO ${P.name.toUpperCase()}`, hostel: () => "GO INTO THE HOSTEL", couch: P => `KNOCK AT ${P.name.toUpperCase()}` };
/** In through P's door (the ✋, or walking straight in). */
export function enter(P, opts = {}) {
    if (!P || ST.dina()) return false;
    const I = ctx.interiors[ST.roomOf(P)];
    if (!I) return false;
    emit("stat", { id: "footInteriors", n: 1 });
    return I.enter(Object.assign({ from: "foot", place: P, exit: ST.toStreet(P) }, opts));
}
on("boot", () => {
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: () => doorPos(), r: 3.0, door: true, short: "GO IN",
        walkIn: { id: () => (W.near ? ST.ROOM_OF[W.near.kind] : "ilLobby"), n: 0.4 },
        label: () => (W.near ? LABEL[W.near.kind](W.near) : ""), act: () => enter(W.near) });
    // where she sleeps abroad: the next run there starts in her bed (features/abroad › startAbroad asks)
    if (ctx.abroad && ctx.abroad.addBed) ctx.abroad.addBed(bedStart);
    // 📍 on the 📱 Map, in their town, with what each gives
    if (ctx.pins && ctx.pins.add) {
        for (const def of Object.values(TOWNS)) {
            for (const P of ST.placesOf(def)) {
                if (P.data.owner) continue;                // (its owner puts it on the Map)
                const pid = "ilhotel:" + P.id;
                if (ctx.pins.get && ctx.pins.get(pid)) continue;
                try {
                    const d = P.data.door, out = toLot(d, 0, 2);
                    ctx.pins.add({ id: pid, name: P.name, icon: P.kind === "hotel" ? "🛎️" : P.kind === "hostel" ? "🛏️" : "🛋️", cat: "town", town: def.id, local: [out.x, out.z], essential: true,
                        hidden: () => !(ctx.town && ctx.town.active && ctx.town.id === def.id) || ST.dina() });
                    if (ctx.pins.good) ctx.pins.good(pid, ST.goodLine(P));
                } catch (e) { console.warn("[ilhotel] pin", e); }
            }
        }
    }
});

// ── 🌅 her day starts where she sleeps there ──
const until = (fn, ms) => new Promise(res => { const t0 = performance.now(); const k = () => { let ok = false; try { ok = !!fn(); } catch (e) { /* */ } if (ok) return res(true); if (performance.now() - t0 > ms) return res(false); setTimeout(k, 100); }; k(); });
function bedStart(at, card) {
    if (!OPEN.on || ST.dina() || W.waking) return false;
    if (!card && ctx.pickup && ctx.pickup.overseas(at)) return false;          // (the page ended under her somewhere else in this town: back there, features/pickup)
    const s = ST.stays.current();
    if (!s || s.town !== at) return false;
    const def = TOWNS[at], P = def && ST.placesOf(def).find(p => p.id === s.place);
    const dest = ctx.abroad.destinations().find(x => x.id === at);
    if (!P || !dest || typeof dest.start !== "function") return false;
    const morning = s.slept > 0 && !s.woke;
    cardShow(card ? card.line : `${(P.info && P.info.emoji) || "🛏️"} ${P.name}`, card ? card.sub : morning ? "good morning · where you're staying" : "where you're staying");
    W.waking = { P, morning };
    (async () => {
        let ok = false;
        try { ok = (await dest.start()) !== false; } catch (e) { console.error("[ilhotel] start", e); }
        if (ok) ok = await until(() => ctx.town && ctx.town.active && ctx.town.id === at && ctx.state === "footRun" && ctx.foot && ctx.foot.phase === "walk" && P.out, 20000);
        if (!ok) { W.last = "no start"; W.waking = null; cardHide(); return; }
        const F = ctx.foot.debug && ctx.foot.debug.F, o = P.out;
        if (F) { F.pos.set(o.x, 0, o.z); if (F.vel) F.vel.set(0, 0, 0); if (F.lulu) F.lulu.obj.position.set(o.x, 0, o.z); }
        if (morning) { s.woke = 1; saveSoon(); }
        const id = P.kind === "hotel" ? "ilRoom" : ST.roomOf(P);
        await enterRoom(id, { from: "wake", place: P, wake: morning, exit: P.kind === "hotel" ? ST.roomExit(P) : ST.toStreet(P) });
        W.wakes++; W.last = "ok"; W.waking = null;
        emit("ilhotel:wake", { place: P.id, morning });
        ST.note("wake", { place: P.id, morning });
    })();
    return true;
}

// ── the stay ends with the trip: the flight home, a deport (features/abroad) ──
on("region", e => { if (e && e.id === "us") ST.endStay("home"); });
on("abroad:deported", () => ST.endStay("deport"));

ctx.ilhotel = {
    get open() { return OPEN.on; },
    /** The places to sleep in a town (its data), or in the town she's in. */
    places: townId => ST.placesOf(townId ? TOWNS[townId] : ctx.town && ctx.town.def).map(P => ({ id: P.id, kind: P.kind, name: P.name, town: P.town, price: P.price, rooms: P.rooms })),
    /** Her stay abroad now ({ place, town, kind, until, room, slept… }) or null. Never the TKA's. */
    stay: () => ST.stays.current(),
    /** Is she a guest at a hotel abroad: { in, tier, kind, until, room, suite, from, place }. */
    guest: () => { const g = ST.stays.guest(), s = ST.stays.current(); return Object.assign(g, { place: s ? s.place : null }); },
    /** The place she's at (a hotel / bed she's standing in, or null). */
    at: () => (RM.room && !RM.room.disposed && RM.room.data.P ? RM.room.data.P.id : null),
    /** Has she ever had the TKA's suite (features/connect's row asks). */
    tkaSuite: () => (ST.SAVE.tka | 0) > 0,
    /** A feature that owns a bed in a town's `beds` (a row with `owner`): own(owner, { room, on(), info? }) — features/sem. */
    own: (owner, spec) => { ST.OWNED[owner] = spec; },
    debug: { W, ST, RM, OPEN, PLACES, VIEW, build, enter, bedStart, roomViewMix, lookOut, stopLook,
        place: id => ST.PL_.byId[id] || null,
        reset() { ST.SAVE.stay = null; ST.SAVE.tips = {}; ST.SAVE.tka = 0; saveSoon(); } },
};
// (the TKA's suite: the King Dovid's doorman hears about it — features/connect)
on("hotel:room", e => { if (e && e.suite) { ST.SAVE.tka = (ST.SAVE.tka | 0) + 1; saveSoon(); } });
if (ctx.TEST) window.__ilhotel = ctx.ilhotel;

// (the King Dovid's middle stands 1.7 m out of the row and takes no lens: she came out of the door and the picture was the inside of the wall)
bigThing(() => {
    if (!ctx.town || !ctx.town.active || !W.group) return null;
    const P = W.places.find(p => p.style === "grand" && p.out && p.world); if (!P) return null;
    const h = P.out.h; return [{ x: P.world.x - Math.sin(h) * 1.6, z: P.world.z - Math.cos(h) * 1.6, h: h + Math.PI / 2, len: 13, half: 3.1, top: 13 }];
});
