// features/market/room.js — 🛒 INSIDE GLATT MAHAL: one room on the interiors engine (`marketStore`), built in code (the
// static set through interiors/dress.js: merged clusters + one painted atlas), the same room in both towns, named per town.
//
//   the front (+z)   the sliding doors (right), the cart corral, the sample lady's table, three checkout lanes — lanes 1 + 2
//                    "philosophical" (closed), lane 3 open with THE LINE that never moves; the self-checkout kiosk
//   the middle       five gondolas → four aisles (signs overhead: kugel mixes · cereal · DISPOSABLE EVERYTHING · Pesach),
//                    the end-cap special (the shop kit: mktFront), freezers along the left wall, produce + the bakery rack
//                    on the right
//   the back (−z)    the deli counter (Shimmy + the take-a-number machine on 37, NOW SERVING 12: mktDeli), the sushi bar
//                    (Yanky: mktSushi), the back-room door (📦 wholesale: player shops' stock runs), the can pyramid at the
//                    end of aisle 3 (the cart joyride's finish line) + Mr. Pinter
// Shoppers push carts round the aisles (on the world clock in a shared room: friends see the same ones); Thursday night +
// the Friday rush fill it (data.js › WEEK). Every counter is the shop kit's one buy card (kit.js), food = a ✨ boost.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { defineInterior, sliced, pool, pick } from "../interiors/engine.js";
import { sfx, tone } from "../interiors/fx.js";
import { dresser, text, rrect, lowTier } from "../interiors/dress.js";
import { worldNow } from "../storefronts/hours.js";
import { wallet } from "../../core/save.js";
import * as kit from "../shops/kit.js";
import { shelf, serve } from "../shops/goods.js";
import { handOver } from "../../core/handover.js";
import { openCard, cardTick, cardOpen, closeCard } from "../shops/card.js";
import { ROOM, CAST, SHOPPERS, AISLES, LINES, TUNE, WEEK, TOWNS, LIST, STOCKRUN, SEASONS } from "./data.js";
import { cartParts } from "./models.js";
import * as SL from "./list.js";

const { W, D, H: HT } = ROOM;
const DOOR = ROOM.door;
// ── the "set": two empties (the room is built in build()) ───────────────
function roomKit() {
    const g = new THREE.Group();
    g.name = "MarketRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); d.rotation.y = Math.PI; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z - 1.0); l.rotation.y = Math.PI; g.add(l);
    return g;
}
models.market_roomkit = models.market_roomkit || roomKit();

const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || "lakewood";
export const townOf = () => TOWNS[townId()] || TOWNS.lakewood;

// ── the layout (metres, room-local) ─────────────────────────────────────
export const GONDOLAS = [-10, -5.5, -1, 3.5, 8];            // x of each shelf run (1.1 deep, z G_Z0 … G_Z1)
export const G_Z0 = -6.6, G_Z1 = 1.0, G_HALF = 0.55;
export const AISLE_X = [-7.75, -3.25, 1.25, 5.75];          // the four aisles between them (aisle 3 = the joyride)
export const JOY = { x: AISLE_X[2], z0: 2.4, z1: -7.0 };     // the ride: from the front of aisle 3 to the pyramid
export const PYRAMID = { x: AISLE_X[2], z: -8.05 };
export const LANES = [-10.5, -7, -3.5];                     // checkout belts (x), z 5.2 … 7.8; lane 3 = the open one
const LANE_Z0 = 5.2, LANE_Z1 = 7.8;
export const DELI = { x0: -12.3, x1: -5.4, z: -9.45 }, SUSHI = { x0: -3.6, x1: 2.0, z: -9.45 };
export const SAMPLE = { x: 4.4, z: 6.2 }, CORRAL = { x: 11.6, z: 7.8 }, BACKROOM = { x: 11.4, z: -10.6 }, KIOSK = { x: -0.6, z: 6.9 };
export const ENDCAP = { x: GONDOLAS[1], z: G_Z1 + 0.75 };

/** The busy-ness right now: "friday" (the rush) · "thursday" (Thursday night) · "quiet". The date + the world clock's hour. */
export function rushNow(at = null) {
    try {
        const t = at || worldNow();
        const wd = t.getDay(), h = t.getHours();
        if (wd === 5 && h < WEEK.fridayTo) return "friday";
        if (wd === 4 && h >= WEEK.thursdayFrom) return "thursday";
    } catch (e) { /* the quiet default */ }
    return "quiet";
}

// ── a route a shopper walks on a loop (the shared clock in a shared room — rt.pathAt — else her own) ──
function localPathAt(t, path, speed, wait, out) {
    const pts = path.concat([path[0]]);
    let total = 0;
    const legs = [];
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); legs.push({ a, b, len, t: len / speed }); total += wait + len / speed; }
    let u = ((t % total) + total) % total;
    for (const L of legs) {
        if (u < wait) { out.x = L.a[0]; out.z = L.a[1]; out.h = Math.atan2(L.b[0] - L.a[0], L.b[1] - L.a[1]); out.moving = false; return out; }
        u -= wait;
        if (u < L.t) { const f = u / L.t; out.x = L.a[0] + (L.b[0] - L.a[0]) * f; out.z = L.a[1] + (L.b[1] - L.a[1]) * f; out.h = Math.atan2(L.b[0] - L.a[0], L.b[1] - L.a[1]); out.moving = true; return out; }
        u -= L.t;
    }
    out.x = path[0][0]; out.z = path[0][1]; out.h = 0; out.moving = false; return out;
}
/** The shoppers' loops (never aisle 3: the joyride's lane): round an aisle and back along a cross aisle. */
const FRONT_Z = 2.7, BACK_Z = -7.6;

// ── 📅 the season (data.js › SEASONS; features/seasons' calendar day) ──
/** The store's season for a calendar day's ids (ctx.seasons.day().ids) → a SEASONS key or null. Pure (tests). */
export function seasonOf(ids = []) {
    for (const k of Object.keys(SEASONS)) if (SEASONS[k].when.some(id => ids.includes(id))) return k;
    return null;
}
/** Tests pin a season here (undefined = the calendar's). */
export const SEASON = { force: undefined };
/** Today's season (the host's day in a 🎉 party — features/seasons decides) → a SEASONS key or null. */
export function seasonNow() {
    if (SEASON.force !== undefined) return SEASON.force;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return d ? seasonOf(d.ids || []) : null; } catch (e) { return null; }
}
const ROUTES = [
    [[AISLE_X[0], FRONT_Z], [AISLE_X[0], BACK_Z], [AISLE_X[1], BACK_Z], [AISLE_X[1], FRONT_Z]],
    [[AISLE_X[3], FRONT_Z], [AISLE_X[3], BACK_Z + 0.4], [10.6, BACK_Z + 0.4], [10.6, FRONT_Z]],
    [[AISLE_X[1], FRONT_Z + 0.3], [AISLE_X[1], -4], [AISLE_X[1], BACK_Z + 0.2], [AISLE_X[0], BACK_Z + 0.2], [AISLE_X[0], FRONT_Z + 0.3]],
    [[-11.35, FRONT_Z - 0.2], [-11.35, BACK_Z], [AISLE_X[0], BACK_Z], [AISLE_X[0], FRONT_Z - 0.2]],
    [[10.6, -1], [10.6, BACK_Z + 0.6], [AISLE_X[3], BACK_Z + 0.6], [AISLE_X[3], 2.2], [7.6, 3.4]],
    [[-2, 3.6], [6.5, 3.6], [6.5, 2.4], [-2, 2.4]],
    [[AISLE_X[3], 2.0], [AISLE_X[3], -5], [AISLE_X[3], 2.0], [9.5, 3.2]],
    [[AISLE_X[0], -2], [AISLE_X[0], BACK_Z + 0.4], [-11.35, BACK_Z + 0.4], [-11.35, -2]],
    [[AISLE_X[1], 2.6], [AISLE_X[1], -6], [AISLE_X[1], 2.6], [-6.5, 3.8]],
];

// ── the counters (the shop kit's one buy card, its keeper reacting) ──────
const TITLES = { mktDeli: "🥪 THE DELI COUNTER", mktSushi: "🍣 THE SUSHI BAR", mktFront: "⭐ THE END-CAP SPECIAL" };
function openCounter(rt, place, keeperId, focus) {
    const kp = rt.byId[keeperId], o = kp ? kp.p.obj : rt.lulu.obj;
    const say = (t, sec = 2.6) => { if (!rt.disposed) rt.bubble(t, o, sec); };
    const react = ev => kit.react(kp && kp.p, place, ev, t => say(t));
    const goods = rt.data.shelves[place];
    const tiles = kit.goodsTiles(place, {
        act: (id, why) => { if (why === "full") rt.bubble("One snack a run. My stomach has a policy.", rt.lulu.obj, 2.4); else if (why === "sold") react("sold"); },
        onBuy: r => {
            const gd = r.gd;
            rt.data.bought = (rt.data.bought | 0) + 1;
            if (goods) { goods.pop(gd.id); goods.refresh(); }
            H.toast(`${gd.icon} ${gd.name}${r.free ? " — FREE (punch card)" : ""}`, "gold", { prio: 3, key: "marketBuy" });
            rt.burst({ x: rt.lulu.obj.position.x, y: 1.4, z: rt.lulu.obj.position.z }, ["#FFD54F", "#66BB6A", "#FFFFFF"], 12, 1.6, 0.05);
            react(r.free ? "free" : "buy");
            if (!kp || !serve(kp.p, rt.lulu, gd.id, { then: "eat", low: 1.16, step: 0.12 })) rt.timers.push({ once: true, t: 0.9, gate: false, fn: () => { if (!rt.disposed && rt.lulu.act) rt.lulu.act("eat"); } });
            emit("market:buy", { place, id: gd.id, price: r.price });
        },
        onFail: r => { if (r.why === "poor") react("poor"); else if (r.why === "sold") react("sold"); },
    });
    const head = () => {
        const sp = kit.special(place, (kit.kitDebug.stock(place))), gd = sp && kit.goodOf(sp.id), off = gd && kit.offer(place, gd);
        return `${kit.punchRow(place)}${gd ? (off.special ? `<span class="sp-today"> · ⭐ Today: <b>${gd.icon} ${gd.name} −${sp.pct}%</b></span>` : `<span class="sp-today"> · ⭐ today's special (${gd.icon}) is gone</span>`) : ""} · <small>🕐 ${kit.todayLine(place)}</small>`;
    };
    return rt.runMode({
        orbit: true,       // (a price card, not a mini-game: the lens stays by the counter)
        start() {
            openCard({ title: TITLES[place], tiles, focus: tiles.some(t => t.id === focus) ? focus : tiles[0].id, head,
                onFocus: id => { if (goods) goods.focus(id); }, onPoor: () => react("poor") });
        },
        update(r, dt, P) { return !cardTick(P); },
        stop() { if (cardOpen()) closeCard(true); if (goods) goods.focus(null); },
    });
}
/** Stand a counter's goods on its top (the kit's shelf) + one ✋ per good → the card on it. */
function counterGoods(rt, place, keeperId, x, y, z, ry, gap, hz) {
    const ids = kit.stockToday(place);
    const goods = shelf({ ids, place, gap });
    goods.group.position.set(x, y, z); goods.group.rotation.y = ry;
    rt.add(goods.group);
    rt.data.shelves[place] = goods;
    rt.own({ dispose: () => goods.dispose() });
    const n = ids.length, c = Math.cos(ry), s = Math.sin(ry);
    ids.forEach((id, i) => {
        const gd = kit.goodOf(id), lx = (i - (n - 1) / 2) * gap;
        rt.hot({ id: `${place}:${id}`, x: x + lx * c + hz * s, z: z - lx * s + hz * c, who: keeperId, r: 0.62,
            label: () => { const o = kit.offer(place, gd); return o.sold ? `${gd.icon} ${gd.name} — sold out` : gd.def && gd.def.heal && ctx.G && ctx.G.shopsSnack ? `${gd.icon} ${gd.name} — you're full` : `${gd.icon} ${gd.name} · ${o.price ? o.price + " 💰" : "FREE"}${o.special ? " ⭐" : ""}`; },
            action: () => openCounter(rt, place, keeperId, id) });
    });
    return goods;
}

// ── the static set ───────────────────────────────────────────────────────
const PRODUCT = ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#FB8C00", "#8E24AA", "#F4F1EA", "#6D4C41", "#00ACC1", "#C2185B", "#FFB300", "#5C6BC0"];
function* dressStore(rt) {
    const T = townOf(), D2 = dresser(rt), low = D2.low;
    const band = T.signBg;
    // the floor: big pale tiles with a darker border lane
    D2.floor(-W / 2, W / 2, -D / 2, D / 2, 1.6, (g, w) => {
        const h = w;
        g.fillStyle = "#ECE7DC"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(120,110,95,0.35)"; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2);
        g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(6, 6, w * 0.4, h * 0.12);
    });
    yield "dress";
    // ── the shell: walls (pale), a band in the store's colour, the front glass ──
    D2.cluster("shell", { wall: true });
    D2.box(W, HT, 0.2, "#EFEBE2", 0, HT / 2, -D / 2 - 0.1);
    D2.box(0.2, HT, D, "#EFEBE2", -W / 2 - 0.1, HT / 2, 0);
    D2.box(0.2, HT, D, "#EFEBE2", W / 2 + 0.1, HT / 2, 0);
    for (const [x0, x1] of [[-W / 2, DOOR.x - 1.4], [DOOR.x + 1.4, W / 2]]) {
        D2.box(x1 - x0, 0.6, 0.2, "#CFC8BA", (x0 + x1) / 2, 0.3, D / 2 + 0.1);
        D2.box(x1 - x0, HT - 3.2, 0.2, "#EFEBE2", (x0 + x1) / 2, 3.2 + (HT - 3.2) / 2, D / 2 + 0.1);
    }
    D2.box(2.8, HT - 3.2, 0.2, "#EFEBE2", DOOR.x, 3.2 + (HT - 3.2) / 2, D / 2 + 0.1);
    D2.box(W + 0.2, 0.7, 0.06, band, 0, HT - 0.55, -D / 2 + 0.02);
    D2.box(0.06, 0.7, D, band, -W / 2 + 0.02, HT - 0.55, 0); D2.box(0.06, 0.7, D, band, W / 2 - 0.02, HT - 0.55, 0);
    D2.box(W, 0.12, 0.06, "#B0A898", 0, 0.06, -D / 2 + 0.02);
    yield "dress";
    // the front windows (lit: the parking lot at night / by day — a painted view) + the doors' frame
    const lot = D2.paint("lot", 512, 200, (g, w, h) => {
        const hr = worldNow().getHours(), night = hr < 6 || hr >= 19;      // (the sky's hour: it was night in the window at noon)
        const sky = g.createLinearGradient(0, 0, 0, h * 0.55); sky.addColorStop(0, night ? "#0D1B3E" : "#8EC5E8"); sky.addColorStop(1, night ? "#33406B" : "#D8ECF6");
        g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.55);
        g.fillStyle = "#6E6E6E"; g.fillRect(0, h * 0.55, w, h * 0.45);
        g.strokeStyle = "#F5F5F5"; g.lineWidth = 3; for (let x = 20; x < w; x += 60) { g.beginPath(); g.moveTo(x, h * 0.62); g.lineTo(x - 18, h); g.stroke(); }
        const vans = ["#B0BEC5", "#ECEFF1", "#37474F", "#8D6E63", "#1E88E5"];
        for (let i = 0; i < 6; i++) { g.fillStyle = vans[i % vans.length]; rrect(g, 30 + i * 80, h * 0.6, 62, 34, 10); g.fill(); g.fillStyle = "rgba(20,30,40,0.6)"; g.fillRect(40 + i * 80, h * 0.62, 40, 12); }
        if (night) { g.fillStyle = "#FFE082"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(60 + i * 130, h * 0.25, 7, 0, 7); g.fill(); } }
    });
    for (const x of [-11, -6, -1, 4, 12]) D2.decal(lot, 3.6, 2.4, x, 1.95, D / 2 - 0.02, { ry: Math.PI, lit: true });
    D2.cluster("doorframe", { wall: true, ray: false });
    for (const sx of [-1, 1]) D2.box(0.16, 3.2, 0.24, "#455A64", DOOR.x + sx * 1.4, 1.6, D / 2);
    D2.box(3.0, 0.2, 0.24, "#455A64", DOOR.x, 3.15, D / 2);
    D2.glass(2.6, 3.0, 0.04, DOOR.x, 1.5, D / 2 + 0.05);

    // ── the gondolas: a base, a back panel, shelves, products (merged boxes in the product colours) ──
    const R = (() => { let a = 1234567; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
    GONDOLAS.forEach((gx, gi) => {
        D2.cluster("gondola" + gi);
        const len = G_Z1 - G_Z0, zc = (G_Z0 + G_Z1) / 2;
        D2.box(1.1, 0.14, len, "#455A64", gx, 0.07, zc);
        D2.box(0.08, 1.9, len, "#B0BEC5", gx, 0.95 + 0.07, zc);
        D2.box(1.14, 0.06, len + 0.04, "#CFD8DC", gx, 1.98, zc);
        for (const y of [0.45, 0.9, 1.35]) D2.box(1.1, 0.04, len, "#CFD8DC", gx, y, zc);
        // the products: facings along both sides (fewer, wider on LOW)
        const step = low ? 0.62 : 0.3;
        for (const side of [-1, 1]) for (const y of [0.16, 0.47, 0.92, 1.37]) {
            for (let z = G_Z0 + 0.12; z < G_Z1 - 0.12; z += step) {
                const c = PRODUCT[Math.floor(R() * PRODUCT.length)], h = 0.18 + R() * 0.2, w = step * (0.7 + R() * 0.2);
                D2.box(0.36, h, w, c, gx + side * 0.3, y + 0.04 + h / 2, z + step / 2);
            }
            // a price strip on the shelf's edge
            if (!low) D2.box(0.02, 0.05, G_Z1 - G_Z0, "#FFF59D", gx + side * 0.56, y + 0.02, zc);
        }
        // overstock on top: cardboard cases (the room camera looks down on the tops — bare, they read as white planks)
        D2.cluster("overstock" + gi, { cast: false });
        for (let z = G_Z0 + 0.4; z < G_Z1 - 0.3; z += low ? 1.1 : 0.72) {
            const h = 0.3 + R() * 0.25, w = 0.5 + R() * 0.15, c = ["#C8A27A", "#B98D5F", "#D4B48C"][Math.floor(R() * 3)];
            D2.box(0.9, h, w, c, gx + (R() - 0.5) * 0.1, 2.01 + h / 2, z, { ry: (R() - 0.5) * 0.12 });
            if (!low) D2.box(0.92, 0.08, w + 0.01, PRODUCT[Math.floor(R() * PRODUCT.length)], gx, 2.01 + h * 0.6, z);
        }
        D2.col(gx - G_HALF, gx + G_HALF, G_Z0, G_Z1, "gondola" + gi);
    });
    yield "dress";
    // the aisle signs (hung over each aisle's front end, both sides painted)
    const SZ = SEASONS[rt.data.season] || null;
    AISLES.forEach((A0, i) => {
        const A = SZ && SZ.aisle4 && A0.no === 4 ? Object.assign({}, A0, { a: SZ.aisle4[0], b: SZ.aisle4[1] }) : A0;
        const r = D2.paint("aisle" + A.no + (A === A0 ? "" : rt.data.season), 360, 220, (g, w, h) => {
            g.fillStyle = band; rrect(g, 0, 0, w, h, 18); g.fill();
            g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(58, h / 2, 42, 0, 7); g.fill();
            text(g, String(A.no), 58, h / 2 + 3, 54, band);
            text(g, A.a, w * 0.6, h * 0.36, 30, "#FFFFFF", { maxW: w * 0.68 });
            text(g, A.b, w * 0.6, h * 0.68, 26, "#FFE082", { maxW: w * 0.68, weight: 700 });
        });
        const x = AISLE_X[i];
        D2.decal(r, 1.9, 1.15, x, 3.55, G_Z1 - 0.2, { lit: true });
        D2.decal(r, 1.9, 1.15, x, 3.55, G_Z1 - 0.24, { ry: Math.PI, lit: true });
        D2.cluster("hangers", { ray: false, cast: false });
        for (const sx of [-0.8, 0.8]) D2.box(0.02, HT - 4.1, 0.02, "#90A4AE", x + sx, 4.12 + (HT - 4.1) / 2 - 0.05, G_Z1 - 0.22);
    });
    yield "dress";
    // ── the freezers along the left wall (glowing doors) ──
    D2.cluster("freezers", { wall: true });
    D2.box(0.9, 2.2, 13.6, "#ECEFF1", -W / 2 + 0.45, 1.1, -2.6);
    D2.box(0.95, 0.3, 13.6, band, -W / 2 + 0.47, 2.32, -2.6);
    for (let i = 0; i < 8; i++) {
        const z = -8.9 + i * 1.7;
        D2.glow(0.04, 1.7, 1.5, -W / 2 + 0.92, 1.12, z);
        D2.box(0.06, 1.76, 0.06, "#90A4AE", -W / 2 + 0.94, 1.12, z + 0.82);
        if (!low) for (let k = 0; k < 4; k++) D2.box(0.3, 0.26, 0.3, PRODUCT[(i * 3 + k) % PRODUCT.length], -W / 2 + 0.7, 0.4 + k * 0.42, z - 0.4 + (k % 2) * 0.5);
    }
    D2.col(-W / 2, -W / 2 + 0.95, -9.4, 4.2, "freezers");
    const frozen = D2.paint("frozen", 400, 110, (g, w, h) => { g.fillStyle = "#E3F2FD"; rrect(g, 0, 0, w, h, 14); g.fill(); text(g, "❄ FROZEN · ICE CREAM (PAREVE TOO)", w / 2, h / 2 + 2, 30, "#0D47A1", { maxW: w * 0.92 }); });
    D2.decal(frozen, 3.4, 0.9, -W / 2 + 0.06, 3.0, -2.6, { ry: Math.PI / 2, lit: true });
    yield "dress";
    // ── produce on the right: three slanted bins of fruit + veg, the bakery rack against the right wall ──
    D2.cluster("produce");
    const FRUIT = [["#E53935", "#C62828"], ["#FDD835", "#F9A825"], ["#43A047", "#2E7D32"], ["#FB8C00", "#EF6C00"], ["#8E24AA", "#6A1B9A"], ["#7CB342", "#558B2F"]];
    [[10.6, -4.6], [10.6, -1.4]].forEach(([x, z], bi) => {
        D2.box(1.6, 0.8, 2.6, "#6D4C41", x, 0.4, z);
        for (let k = 0; k < 3; k++) {
            const [a, b] = FRUIT[(bi * 3 + k) % FRUIT.length];
            D2.box(1.5, 0.12, 0.8, b, x, 0.86, z - 0.86 + k * 0.86, { rx: 0.12 });
            if (!low) for (let i = 0; i < 6; i++) D2.sph(0.09, i % 2 ? a : b, x - 0.55 + (i % 3) * 0.55, 0.98, z - 1.05 + k * 0.86 + Math.floor(i / 3) * 0.32);
        }
        D2.col(x - 0.85, x + 0.85, z - 1.35, z + 1.35, "produce" + bi);
    });
    D2.cluster("bakery", { wall: true });
    D2.box(0.7, 2.0, 3.6, "#8D6E63", W / 2 - 0.4, 1.0, -7.2);
    for (const y of [0.55, 1.05, 1.55]) {
        D2.box(0.72, 0.04, 3.6, "#A1887F", W / 2 - 0.4, y, -7.2);
        if (!low) for (let i = 0; i < 5; i++) D2.cyl(0.1, 0.4, "#C68B3E", W / 2 - 0.45, y + 0.12, -8.6 + i * 0.7, { rx: Math.PI / 2, seg: 8 });
    }
    D2.col(W / 2 - 0.8, W / 2, -9.1, -5.3, "bakery");
    const prodSign = D2.paint("produce", 360, 110, (g, w, h) => { g.fillStyle = "#2E7D32"; rrect(g, 0, 0, w, h, 14); g.fill(); text(g, "PRODUCE · CHECKED FOR BUGS", w / 2, h * 0.42, 30, "#FFFFFF", { maxW: w * 0.92 }); text(g, "(the bugs were not consulted)", w / 2, h * 0.76, 20, "#C8E6C9", { maxW: w * 0.9, weight: 600 }); });
    D2.decal(prodSign, 2.8, 0.85, W / 2 - 0.06, 3.0, -3.0, { ry: -Math.PI / 2, lit: true });

    // ── the deli + the sushi bar along the back ──
    D2.cluster("deli", { wall: false });
    const counter = (c, x0, x1, top, glassOn) => {
        const xc = (x0 + x1) / 2, w = x1 - x0;
        D2.box(w, 1.0, 0.9, c, xc, 0.5, DELI.z);
        D2.box(w + 0.1, 0.06, 1.0, "#ECEFF1", xc, 1.03, DELI.z);
        if (glassOn) D2.glass(w - 0.3, 0.5, 0.04, xc, 1.32, DELI.z + 0.38, { rx: -0.25 });
        D2.box(w, 0.08, 0.6, top, xc, 1.62, DELI.z - 0.2);
        D2.col(x0, x1, DELI.z - 0.5, DELI.z + 0.46, "counter" + x0);
    };
    counter("#B71C1C", DELI.x0, DELI.x1, "#CFD8DC", true);
    D2.cluster("deliBack", { wall: true });
    D2.box(DELI.x1 - DELI.x0, 1.4, 0.5, "#ECEFF1", (DELI.x0 + DELI.x1) / 2, 0.7, -D / 2 + 0.25);
    if (!low) for (let i = 0; i < 6; i++) D2.cyl(0.13, 0.5, ["#BF360C", "#D84315", "#8D6E63"][i % 3], DELI.x0 + 0.6 + i * 1.05, 1.6, -D / 2 + 0.3, { rz: Math.PI / 2, seg: 10 });   // salamis hanging
    D2.box(0.5, 0.42, 0.5, "#B0BEC5", DELI.x1 - 1.0, 1.24, DELI.z - 0.15);       // the slicer
    D2.cyl(0.18, 0.04, "#ECEFF1", DELI.x1 - 1.0, 1.5, DELI.z - 0.1, { rx: Math.PI / 2, seg: 14 });
    D2.cluster("sushi");
    counter("#212121", SUSHI.x0, SUSHI.x1, "#8D6E63", true);
    D2.cluster("sushiBack", { wall: true });
    D2.box(SUSHI.x1 - SUSHI.x0, 1.2, 0.5, "#3E2723", (SUSHI.x0 + SUSHI.x1) / 2, 0.6, -D / 2 + 0.25);
    if (!low) for (let i = 0; i < 4; i++) D2.box(0.5, 0.06, 0.3, "#FAFAFA", SUSHI.x0 + 0.8 + i * 1.3, 1.1, DELI.z - 0.1);
    yield "dress";
    // their signs: DELI (+ NOW SERVING 12) · SUSHI BAR
    const deliSign = D2.paint("deliSign", 512, 150, (g, w, h) => {
        g.fillStyle = "#B71C1C"; rrect(g, 0, 0, w, h, 16); g.fill();
        text(g, "SHIMMY'S DELI", w * 0.36, h * 0.42, 52, "#FFFFFF", { maxW: w * 0.62 });
        text(g, "SLICED THIN · SINCE BEFORE THIN", w * 0.36, h * 0.78, 22, "#FFCDD2", { maxW: w * 0.62, weight: 700 });
        g.fillStyle = "#1B1B1B"; rrect(g, w * 0.7, 14, w * 0.27, h - 28, 12); g.fill();
        text(g, "NOW SERVING", w * 0.835, h * 0.33, 20, "#FFAB91", { maxW: w * 0.25 });
        text(g, "12", w * 0.835, h * 0.68, 56, "#FF5252");
    });
    D2.decal(deliSign, 4.2, 1.23, (DELI.x0 + DELI.x1) / 2, 3.0, -D / 2 + 0.04, { lit: true });
    const sushiSign = D2.paint("sushiSign", 420, 130, (g, w, h) => {
        g.fillStyle = "#212121"; rrect(g, 0, 0, w, h, 16); g.fill();
        g.fillStyle = "#E53935"; g.beginPath(); g.arc(56, h / 2, 34, 0, 7); g.fill();
        text(g, "SUSHI BAR", w * 0.6, h * 0.42, 46, "#FFFFFF", { maxW: w * 0.7 });
        text(g, "FRESH · FROM THE TRUCK", w * 0.6, h * 0.78, 22, "#FFCC80", { maxW: w * 0.7, weight: 700 });
    });
    D2.decal(sushiSign, 3.4, 1.05, (SUSHI.x0 + SUSHI.x1) / 2, 3.0, -D / 2 + 0.04, { lit: true });
    yield "dress";
    // the take-a-number machine on its post (red), its ticket tongue
    D2.cluster("number");
    D2.cyl(0.04, 1.2, "#9E9E9E", -4.7, 0.6, -8.4, { seg: 8 });
    D2.box(0.32, 0.36, 0.22, "#D32F2F", -4.7, 1.36, -8.4);
    D2.box(0.12, 0.08, 0.02, "#FFFFFF", -4.7, 1.24, -8.28);
    yield "dress";
    // ── the back-room door (wholesale: player shops' stock runs) + its pallets ──
    D2.cluster("backroom", { wall: true });
    D2.box(1.8, 2.6, 0.1, "#78909C", BACKROOM.x, 1.3, -D / 2 + 0.06);
    D2.box(0.5, 0.4, 0.04, "#B3E5FC", BACKROOM.x, 1.9, -D / 2 + 0.12);
    D2.cluster("pallets");
    for (const [x, z, h] of [[9.2, -9.9, 1.0], [9.2, -8.7, 0.7]]) { D2.box(1.1, 0.14, 1.0, "#A1887F", x, 0.07, z); D2.box(1.0, h, 0.9, "#C8A27A", x, 0.14 + h / 2, z); D2.box(1.02, 0.04, 0.92, "#EF6C00", x, 0.14 + h * 0.6, z); }
    D2.col(8.6, 9.8, -10.5, -8.2, "pallets");
    const back = D2.paint("backroom", 300, 120, (g, w, h) => { g.fillStyle = "#FFC107"; rrect(g, 0, 0, w, h, 12); g.fill(); text(g, "EMPLOYEES ONLY", w / 2, h * 0.38, 30, "#1B1B1B", { maxW: w * 0.9 }); text(g, "(+ shop owners: WHOLESALE)", w / 2, h * 0.72, 20, "#3E2723", { maxW: w * 0.92, weight: 700 }); });
    D2.decal(back, 1.6, 0.64, BACKROOM.x, 2.95, -D / 2 + 0.05, { lit: true });

    // ── the checkout lanes: belts, registers, lane lights ──
    D2.cluster("lanes");
    LANES.forEach((x, i) => {
        const zc = (LANE_Z0 + LANE_Z1) / 2, len = LANE_Z1 - LANE_Z0;
        D2.box(0.9, 0.9, len, "#37474F", x, 0.45, zc);
        D2.box(0.7, 0.04, len - 0.6, "#212121", x, 0.92, zc - 0.2);
        D2.box(0.4, 0.3, 0.4, "#ECEFF1", x + 0.15, 1.08, LANE_Z1 - 0.4);
        D2.box(0.34, 0.24, 0.04, "#263238", x + 0.15, 1.32, LANE_Z1 - 0.3, { rx: -0.3 });
        D2.cyl(0.03, 1.5, "#B0BEC5", x + 0.4, 1.65, LANE_Z0 + 0.2, { seg: 6 });
        D2.col(x - 0.46, x + 0.46, LANE_Z0, LANE_Z1, "lane" + i);
        // the impulse rack at the lane's mouth (gum, candy — the kids' trap)
        if (!low) for (let k = 0; k < 4; k++) D2.box(0.3, 0.16, 0.08, PRODUCT[(i + k * 5) % PRODUCT.length], x - 0.2 + (k % 2) * 0.25, 0.6 + Math.floor(k / 2) * 0.22, LANE_Z0 - 0.06);
    });
    LANES.forEach((x, i) => {
        const open = i === 2;
        const r = D2.paint("lane" + i, 200, 140, (g, w, h) => {
            g.fillStyle = open ? "#2E7D32" : "#5D4037"; rrect(g, 0, 0, w, h, 16); g.fill();
            text(g, String(i + 1), w / 2, h * 0.42, 70, "#FFFFFF");
            text(g, open ? "OPEN" : i === 0 ? "OPENING SOON" : "CLOSED", w / 2, h * 0.82, open ? 28 : 20, open ? "#C8E6C9" : "#FFCCBC", { maxW: w * 0.9 });
        });
        D2.decal(r, 0.55, 0.38, x + 0.4, 2.6, LANE_Z0 + 0.2, { ry: Math.PI, lit: true });
        D2.decal(r, 0.55, 0.38, x + 0.4, 2.6, LANE_Z0 + 0.24, { lit: true });
    });
    yield "dress";
    // lanes 1 + 2: a chain across (closed)
    D2.cluster("chains", { ray: false });
    for (const x of [LANES[0], LANES[1]]) { D2.box(0.04, 0.04, 0.9, "#FFC107", x - 0.95, 0.75, LANE_Z0 + 0.1, { rz: 0.1 }); D2.cyl(0.04, 0.9, "#FFC107", x - 1.4, 0.45, LANE_Z0, { seg: 6 }); }
    yield "dress";
    // the self-checkout kiosk (it has opinions)
    D2.cluster("kiosk");
    D2.box(0.7, 1.1, 0.5, "#ECEFF1", KIOSK.x, 0.55, KIOSK.z);
    D2.box(0.6, 0.06, 0.6, "#37474F", KIOSK.x, 1.13, KIOSK.z);
    D2.col(KIOSK.x - 0.4, KIOSK.x + 0.4, KIOSK.z - 0.3, KIOSK.z + 0.3, "kiosk");
    const scr = D2.paint("kiosk", 200, 150, (g, w, h) => { g.fillStyle = "#0D47A1"; g.fillRect(0, 0, w, h); text(g, "SELF", w / 2, h * 0.3, 34, "#FFFFFF"); text(g, "CHECKOUT", w / 2, h * 0.58, 30, "#FFFFFF"); text(g, "(theoretically)", w / 2, h * 0.84, 18, "#BBDEFB", { weight: 600 }); });
    D2.decal(scr, 0.5, 0.38, KIOSK.x, 1.42, KIOSK.z + 0.02, { lit: true, rx: -0.25 });
    D2.cluster("kioskPole"); D2.box(0.08, 0.3, 0.08, "#90A4AE", KIOSK.x, 1.3, KIOSK.z - 0.12);
    yield "dress";
    // the sample lady's table (a cloth in the store's colour) + the toothpick tray
    D2.cluster("sample");
    D2.box(1.3, 0.76, 0.7, "#FFFFFF", SAMPLE.x, 0.38, SAMPLE.z);
    D2.box(1.34, 0.3, 0.74, band, SAMPLE.x, 0.62, SAMPLE.z);
    D2.box(0.5, 0.04, 0.35, "#B0BEC5", SAMPLE.x, 0.79, SAMPLE.z);
    if (!low) for (let i = 0; i < 6; i++) D2.box(0.08, 0.05, 0.08, "#E0B070", SAMPLE.x - 0.18 + (i % 3) * 0.18, 0.84, SAMPLE.z - 0.08 + Math.floor(i / 3) * 0.16);
    D2.col(SAMPLE.x - 0.7, SAMPLE.x + 0.7, SAMPLE.z - 0.4, SAMPLE.z + 0.4, "sample");
    yield "dress";
    // the cart corral by the door (rails; the carts themselves are real meshes — she takes one)
    D2.cluster("corral");
    for (const sx of [-0.45, 0.45]) { D2.box(0.05, 0.05, 3.0, "#78909C", CORRAL.x + sx, 0.95, CORRAL.z); D2.cyl(0.035, 0.95, "#78909C", CORRAL.x + sx, 0.47, CORRAL.z - 1.5, { seg: 6 }); }
    D2.col(CORRAL.x - 0.55, CORRAL.x + 0.55, CORRAL.z - 1.6, CORRAL.z + 1.6, "corral");
    yield "dress";
    // the end-cap's display stand (its goods are the kit's shelf: real, priced, ✋)
    D2.cluster("endcap");
    D2.box(1.3, 0.9, 0.5, band, ENDCAP.x, 0.45, ENDCAP.z);
    const ec = D2.paint("endcap" + (SZ && SZ.endcap ? rt.data.season : ""), 300, 110, (g, w, h) => { g.fillStyle = "#FFEB3B"; rrect(g, 0, 0, w, h, 12); g.fill(); text(g, SZ && SZ.endcap ? SZ.endcap[0] : "★ END-CAP SPECIAL ★", w / 2, h * 0.4, 30, "#C62828", { maxW: w * 0.92 }); text(g, SZ && SZ.endcap ? SZ.endcap[1] : "(it's the same stuff, but on the end)", w / 2, h * 0.74, 18, "#5D4037", { maxW: w * 0.92, weight: 600 }); });
    dressSeason(D2, rt.data.season, low);
    D2.decal(ec, 1.3, 0.48, ENDCAP.x, 0.5, ENDCAP.z + 0.26, { lit: true });
    yield "dress";
    // a banner over the front: THURSDAY NIGHT CHOLENT
    const ban = D2.paint("banner", 640, 120, (g, w, h) => { g.fillStyle = "#FFF8E1"; rrect(g, 0, 0, w, h, 10); g.fill(); g.strokeStyle = "#C62828"; g.lineWidth = 8; rrect(g, 6, 6, w - 12, h - 12, 8); g.stroke(); text(g, "THURSDAY NIGHT: HOT CHOLENT AT THE DELI", w / 2, h * 0.42, 34, "#C62828", { maxW: w * 0.92 }); text(g, "bring a container · bring a friend · bring an antacid", w / 2, h * 0.75, 22, "#6D4C41", { maxW: w * 0.92, weight: 600 }); });
    D2.decal(ban, 5.0, 0.94, -4, 4.3, 4.8, { ry: 0, lit: true });
    D2.decal(ban, 5.0, 0.94, -4, 4.3, 4.76, { ry: Math.PI, lit: true });
    yield "dress";
    // ceiling lights (long fixtures) + their pools on the floor
    D2.cluster("lights", { ray: false, cast: false });
    for (const x of [-8, -3, 2, 7]) for (const z of [-7, -2.5, 2, 6.5]) D2.glow(0.3, 0.06, 2.2, x, HT - 0.1, z);
    for (const x of [-8, -3, 2, 7]) for (const z of [-7, -2.5, 2, 6.5]) D2.pool(x, z, 1.7);
    D2.clock(-W / 2 + 4, 3.9, -D / 2 + 0.05, 0);
    yield "dress";
    return D2.finish();
}

// ── the pyramid of cans at the end of aisle 3 (the joyride knocks it over) ──
/** 📅 What the season stands in the store: the Pesach pallets in aisle 4 (+ the LIMIT sign), the end-cap's treats. */
function dressSeason(D2, key, low) {
    const SZ = SEASONS[key];
    if (!SZ) return;
    const R = (() => { let a = 4242; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
    if (SZ.pallets) {
        // two pallets against gondola 4's right face, the aisle's middle (the shoppers' path) left clear
        const px = GONDOLAS[3] + G_HALF + 0.62;
        D2.cluster("pesachPallets", { cast: false });
        for (const pz of [-2.6, -5.0]) {
            D2.box(1.0, 0.12, 1.2, "#A1887F", px, 0.06, pz);
            const rows = low ? 2 : 3;
            for (let y = 0; y < rows; y++) for (let ix = 0; ix < 2; ix++) for (let iz = 0; iz < 3; iz++) {
                const c = ["#1565C0", "#F5F5F5", "#1E88E5", "#E3F2FD"][Math.floor(R() * 4)];
                D2.box(0.46, 0.36, 0.38, c, px - 0.24 + ix * 0.48, 0.12 + 0.18 + y * 0.37, pz - 0.4 + iz * 0.4, { ry: (R() - 0.5) * 0.08 });
            }
            D2.col(px - 0.52, px + 0.52, pz - 0.62, pz + 0.62, "pallet" + pz);
        }
        const lim = D2.paint("pesachLimit", 220, 150, (g, w, h) => {
            g.fillStyle = "#D7B98E"; rrect(g, 0, 0, w, h, 6); g.fill();
            text(g, "LIMIT 40", w / 2, h * 0.38, 44, "#B71C1C", { maxW: w * 0.9 });
            text(g, "PER CUSTOMER", w / 2, h * 0.72, 28, "#4E342E", { maxW: w * 0.9, weight: 700 });
        });
        D2.decal(lim, 0.7, 0.48, px + 0.53, 1.45, -2.6, { ry: Math.PI / 2 });
    }
    if (SZ.treats) {
        // beside the end-cap: a stack of pink doughnut boxes (Chanukah) or cellophane baskets (Purim)
        const tx = ENDCAP.x + 0.95, tz = ENDCAP.z;
        D2.cluster("seasonTreats", { cast: false });
        D2.box(0.6, 0.5, 0.5, "#8D6E63", tx, 0.25, tz);
        if (SZ.treats === "donuts") {
            for (let i = 0; i < (low ? 3 : 5); i++) D2.box(0.42, 0.12, 0.34, i % 2 ? "#F8BBD0" : "#F48FB1", tx + (R() - 0.5) * 0.05, 0.56 + i * 0.125, tz, { ry: (R() - 0.5) * 0.2 });
            if (!low) for (let i = 0; i < 4; i++) { D2.sph(0.07, "#E0A050", tx - 0.12 + (i % 2) * 0.24, 1.19, tz - 0.06 + Math.floor(i / 2) * 0.12); D2.sph(0.025, "#C62828", tx - 0.12 + (i % 2) * 0.24, 1.25, tz - 0.06 + Math.floor(i / 2) * 0.12); }
        } else {
            for (let i = 0; i < (low ? 2 : 4); i++) {
                const bx = tx - 0.15 + (i % 2) * 0.3, bz = tz - 0.1 + Math.floor(i / 2) * 0.2;
                D2.box(0.26, 0.14, 0.18, "#C9A26B", bx, 0.57, bz);
                D2.box(0.27, 0.22, 0.19, ["#E1F5FE", "#FCE4EC", "#FFF9C4", "#E8F5E9"][i], bx, 0.75, bz);
                D2.sph(0.04, "#E53935", bx, 0.88, bz);
            }
        }
        D2.col(tx - 0.32, tx + 0.32, tz - 0.27, tz + 0.27, "seasonTreats");
    }
}

function buildPyramid(rt, M) {
    const lowN = rt.data.low;
    const rows = lowN ? [4, 3, 2, 1] : [5, 4, 3, 2, 1];
    const n = rows.reduce((a, b) => a + b, 0);
    const geo = rt.own(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 10));
    const im = new THREE.InstancedMesh(geo, M("#ECEFF1", { metalness: 0.45, roughness: 0.35 }), n);
    const labels = ["#C62828", "#1565C0", "#2E7D32", "#F9A825"], col = new THREE.Color();
    const cans = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1);
    let i = 0;
    rows.forEach((k, r) => {
        for (let j = 0; j < k; j++) {
            const p = new THREE.Vector3(PYRAMID.x + (j - (k - 1) / 2) * 0.23, 0.13 + r * 0.26, PYRAMID.z + (r % 2 ? 0.03 : 0));
            cans.push({ p, home: p.clone(), v: new THREE.Vector3(), rot: new THREE.Vector3(), rv: new THREE.Vector3() });
            im.setColorAt(i, col.set(labels[(i + r) % labels.length]));
            m4.compose(p, q.setFromEuler(e.set(0, 0, 0)), s); im.setMatrixAt(i, m4);
            i++;
        }
    });
    im.instanceColor.needsUpdate = true;
    rt.add(im);
    const P = rt.data.pyramid = { im, cans, fall: false, t: 0 };
    rt.cols.push({ id: "pyramid", x0: PYRAMID.x - 0.62, x1: PYRAMID.x + 0.62, z0: PYRAMID.z - 0.2, z1: PYRAMID.z + 0.2, on: true });
    P.knock = (fromZ) => {
        P.fall = true; P.t = 0;
        const c = rt.cols.find(x => x.id === "pyramid"); if (c) c.on = false;
        for (const cn of P.cans) {
            cn.v.set((Math.random() - 0.5) * 3.2, 1.2 + Math.random() * 2.2, -1.5 - Math.random() * 3 + (fromZ ? 0 : 0));
            cn.rv.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
        }
    };
    P.tick = dt => {
        if (!P.fall) return;
        P.t += dt;
        let i2 = 0;
        for (const cn of P.cans) {
            if (cn.p.y > 0.11 || cn.v.y > 0) {
                cn.v.y -= 9.8 * dt;
                cn.p.addScaledVector(cn.v, dt);
                cn.rot.addScaledVector(cn.rv, dt);
                if (cn.p.y < 0.11) { cn.p.y = 0.11; cn.v.y *= -0.3; cn.v.x *= 0.6; cn.v.z *= 0.6; cn.rv.multiplyScalar(0.5); if (Math.abs(cn.v.y) < 0.4) cn.v.y = 0; }
                cn.p.z = Math.max(-D / 2 + 0.6, Math.min(D / 2 - 0.4, cn.p.z)); cn.p.x = Math.max(-W / 2 + 0.4, Math.min(W / 2 - 0.4, cn.p.x));
            } else if (cn.v.lengthSq() > 0.001) {           // rolling along the floor
                cn.p.x += cn.v.x * dt; cn.p.z += cn.v.z * dt; cn.v.multiplyScalar(Math.max(0, 1 - dt * 1.4)); cn.rot.x += cn.v.z * dt * 4;
                cn.rot.z = Math.PI / 2;
            }
            m4.compose(cn.p, q.setFromEuler(e.set(cn.rot.x, cn.rot.y, cn.rot.z)), s); P.im.setMatrixAt(i2++, m4);
        }
        P.im.instanceMatrix.needsUpdate = true;
    };
    return P;
}

// ── build ────────────────────────────────────────────────────────────────
function* build(rt) {
    const T = townOf();
    if (ctx.G) ctx.G.hint = null;
    rt.data.shelves = {}; rt.data.bought = 0; rt.data.low = false;
    const M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o)));
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    // the room's walls for the camera + her (the front, either side of the doors)
    rt.cols.push({ id: "back", x0: -W, x1: W, z0: -D / 2 - 0.5, z1: -D / 2 + 0.1, on: true });
    rt.cols.push({ id: "f1", x0: -W, x1: DOOR.x - 1.4, z0: D / 2 - 0.12, z1: D / 2 + 1, on: true });
    rt.cols.push({ id: "f2", x0: DOOR.x + 1.4, x1: W, z0: D / 2 - 0.12, z1: D / 2 + 1, on: true });
    rt.data.low = lowTier();
    rt.data.season = seasonNow();
    try { yield* dressStore(rt); } catch (e) { console.error("[market] dress", e); }
    const cm = { wire: M("#B8C2C8", { metalness: 0.5, roughness: 0.4 }), dark: M("#78848C", { metalness: 0.6, roughness: 0.4 }), handle: M(T.signBg), wheel: M("#263238"), goods: PRODUCT.map(c => M(c)) };
    rt.data.cm = cm;

    // ── the counters' goods (the shop kit) ──
    counterGoods(rt, "mktDeli", "deli", (DELI.x0 + DELI.x1) / 2 - 0.4, 1.06, DELI.z + 0.18, 0, 0.62, 0.95);
    counterGoods(rt, "mktSushi", "sushi", (SUSHI.x0 + SUSHI.x1) / 2, 1.06, DELI.z + 0.18, 0, 0.62, 0.95);
    counterGoods(rt, "mktFront", "cashier", ENDCAP.x, 0.92, ENDCAP.z, 0, 0.42, 0.75);

    // ── people ──
    const rush = rt.data.rush = rushNow();
    rt.person("deli", CAST.deli.key, { x: (DELI.x0 + DELI.x1) / 2 - 0.4, z: DELI.z - 0.75, ry: 0 }, { name: CAST.deli.name, colors: CAST.deli.colors });
    rt.person("sushi", CAST.sushi.key, { x: (SUSHI.x0 + SUSHI.x1) / 2, z: DELI.z - 0.75, ry: 0 }, { name: CAST.sushi.name, colors: CAST.sushi.colors });
    rt.person("sample", CAST.sample.key, { x: SAMPLE.x, z: SAMPLE.z - 0.75, ry: 0 }, { name: CAST.sample.name, colors: CAST.sample.colors });
    rt.person("cashier", CAST.cashier.key, { x: LANES[2] + 0.85, z: LANE_Z1 - 0.5, ry: -Math.PI / 2 }, { name: CAST.cashier.name, colors: CAST.cashier.colors });
    rt.person("manager", CAST.manager.key, { x: PYRAMID.x + 1.4, z: PYRAMID.z - 0.6, ry: -0.6 }, { name: CAST.manager.name, colors: CAST.manager.colors });
    // a cart in front of someone (their child: it walks with them) + arms out on its handle
    const push = (p, extra = 0) => { const c = cartParts(p.obj, cm, 0, TUNE.cart.ahead, 0); if (extra) fillCart(c, extra, cm); return c; };
    const pushPost = p => { const L = p.limbs; if (L) { if (L.Arm_L) L.Arm_L.rotateX(-1.05); if (L.Arm_R) L.Arm_R.rotateX(-1.05); } };
    // THE LINE at lane 3: it never moves (faces the till: +z; their carts in front)
    const nLine = WEEK.line[rush] || 3, lx = LANES[2] - 0.95;
    rt.data.line = [];
    for (let i = 0; i < nLine; i++) {
        const s = SHOPPERS[(i * 5 + 2) % SHOPPERS.length];
        const rec = rt.person("line" + i, s.key, { x: lx, z: LANE_Z1 - 1.2 - i * 1.75, ry: 0 }, { name: "a shopper in line", colors: s.colors, faceLulu: false, post: pushPost });
        push(rec.p, 5 + (i % 3) * 2);
        rt.data.line.push(rec);
    }
    // shoppers walking the aisles with carts
    const nWalk = WEEK.shoppers[rush] || 4;
    rt.data.walkers = [];
    for (let i = 0; i < Math.min(nWalk, ROUTES.length); i++) {
        const s = SHOPPERS[i % SHOPPERS.length], route = ROUTES[i];
        const rec = rt.person("walker" + i, s.key, { x: route[0][0], z: route[0][1], ry: 0 }, { name: "a shopper", colors: s.colors, faceLulu: false, collide: false, post: pushPost });
        push(rec.p, 2 + (i % 4));
        rt.data.walkers.push({ rec, route, speed: 0.8 + (i % 3) * 0.15, phase: i * 7.3, at: {} });
    }

    // ── her cart (in the corral until she takes it), the corral's other carts ──
    rt.data.corral = [];
    for (let i = 0; i < 3; i++) { const c = cartParts(rt.set, cm, CORRAL.x, CORRAL.z - 0.9 + i * 0.36, Math.PI); rt.data.corral.push(c); }
    rt.data.cart = rt.data.corral[2];
    rt.data.pushing = false;

    // ── the pyramid of cans + its sign ──
    buildPyramid(rt, M);

    // ── somebody's shopping: today's three things glow on the shelves (list.js) ──
    rt.data.listMarks = [];
    if (SL.onList()) {
        const things = SL.things(), spots = SL.SPOTS;
        things.forEach((th, i) => {
            const sp = spots[i % spots.length];
            const g = new THREE.Group(); g.position.set(sp.x, 1.25, sp.z);
            const ring = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.22, 0.04, 8, 20)), M("#FFD54F", { emissive: "#FFC107", emissiveIntensity: 1.4 }));
            ring.rotation.y = sp.ry; g.add(ring);
            const arrow = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.12, 0.26, 4)), M("#FFD54F", { emissive: "#FFB300", emissiveIntensity: 1.2 }));
            arrow.position.y = 0.9; arrow.rotation.x = Math.PI; g.add(arrow);
            rt.add(g);
            rt.data.listMarks.push({ th, g, arrow, ring });
            rt.hot({ id: "list:" + th.id, x: sp.hx, z: sp.hz, r: 0.75,
                enabled: () => SL.onList() && !SL.got(th.id),
                label: () => `${th.icon} ${th.name} — into the cart (${SL.whose()}'s list)`,
                action: () => grab(rt, th) });
        });
    }

    // ── ✋ hotspots ──
    rt.hot({ id: "cart", x: CORRAL.x - 1.0, z: CORRAL.z + 0.6, r: 1.1,
        label: () => rt.data.pushing ? "🛒 Put the cart back" : "🛒 Take a cart",
        action: () => toggleCart(rt) });
    rt.hot({ id: "joyride", x: JOY.x, z: JOY.z0, r: 1.0,
        enabled: () => rt.data.pushing && !rt.data.joyDone && !(ctx.party && ctx.party.active && rt.shared),
        label: "🛒 Ride the cart down aisle 3!", action: () => joyride(rt) });
    rt.hot({ id: "sample", x: SAMPLE.x, z: SAMPLE.z + 0.9, r: 0.9, who: "sample",
        label: () => rt.data.sampled ? "💬 Mrs. Ehrenfeld (samples)" : "🍮 Take a sample (free)", action: () => sample(rt) });
    rt.hot({ id: "number", x: -4.7, z: -7.7, r: 0.8, who: "deli",
        label: () => rt.data.ticket ? (rt.data.called ? "🎟️ Step up: thirty-seven, that's you!" : "🎟️ Wait with number 37 (now serving 12)") : "🎟️ Take a number (the deli)",
        action: () => takeNumber(rt) });
    rt.hot({ id: "line", x: LANES[2] - 0.95, z: LANE_Z1 - 1.2 - nLine * 1.75 + 0.4, r: 1.2, who: "cashier",
        label: () => SL.owed() ? `🛒 Pay for ${SL.whose()}'s shopping · ${SL.total()} 💰` : "💬 Ask the line how long",
        action: () => checkout(rt, "line") });
    rt.hot({ id: "kiosk", x: KIOSK.x, z: KIOSK.z + 0.8, r: 0.8,
        label: () => SL.owed() ? `🖥️ Self-checkout · ${SL.total()} 💰` : "🖥️ Try the self-checkout",
        action: () => checkout(rt, "kiosk") });
    rt.hot({ id: "backroom", x: BACKROOM.x, z: BACKROOM.z + 1.1, r: 0.9, who: "manager",
        label: "📦 Buy for your shop in the back room", action: () => stockRun(rt) });
    rt.hot({ id: "manager", x: PYRAMID.x + 1.4, z: PYRAMID.z + 0.3, r: 0.8, who: "manager",
        label: "💬 Mr. Pinter (the manager)", action: () => rt.bubble(pick(["Welcome to Glatt Mahal! If it's not here, you don't need it. If you need it, it's on aisle three.", "Please don't touch the pyramid. It took me since Sukkos.", "Thursday night, everybody's 'just running in.' Nobody has ever just run in."]), rt.byId.manager.p.obj, 3.2) });

    // ── the room talks: the deli calls numbers, the line kvetches, the cashier asks for a price check ──
    const SZL = (SEASONS[rt.data.season] || {}).lines;
    const LINE = pool(SZL ? LINES.line.concat(SZL, SZL) : LINES.line), CASH = pool(LINES.cashier), WAIT = pool(LINES.numberWait);
    rt.every(7, 12, () => { const q = rt.data.line && rt.data.line[1]; if (q && !rt.busy) rt.bubble(LINE(), q.p.obj, 3); });
    rt.every(9, 15, () => { const c = rt.byId.cashier; if (c && !rt.busy) rt.bubble(CASH(), c.p.obj, 3); });
    rt.every(10, 16, () => { const d = rt.byId.deli; if (d && !rt.busy) rt.bubble(WAIT(), d.p.obj, 2.6); });
    // the bell on the doors; the greeting (the store's mood today)
    kit.bell();
    rt.timers.push({ once: true, t: 1.3, gate: false, fn: () => {
        if (rt.disposed) return;
        const who = rt.byId.sample;
        const line = rush === "friday" ? pick(LINES.rush) : SZL ? pick(SZL) : rush === "thursday" ? pick(LINES.thursday) : pick(KIT_FRONT_ENTER);
        if (who) rt.bubble(line, who.p.obj, 3);
        if (SL.onList() && !SL.paid()) rt.timers.push({ once: true, t: 3.4, gate: false, fn: () => { if (!rt.disposed) rt.bubble(`${SL.whose()}'s list: ${SL.things().map(t => t.name.replace(/ \(.*\)$/, "").toLowerCase()).join(", ")}. Look for the yellow rings.`, rt.lulu.obj, 3.4); } });
    } });
    emit("market:enter", { town: townId(), rush, season: rt.data.season });
}
const KIT_FRONT_ENTER = ["Welcome to Glatt Mahal! Carts by the door. Lane three. Lanes one and two are… philosophical.", "Hello hello! Try the kugel! It's free! The kugel is free! Everything else is not!"];

/** A few groceries in a cart (merged-looking boxes, the cart's child). */
function fillCart(c, n, cm) {
    const g = new THREE.Group(); g.position.set(0, 1.02, 0.05); c.add(g);
    for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(BOXG, cm.goods[i % cm.goods.length]);
        m.scale.set(0.16 + (i % 3) * 0.04, 0.16 + (i % 2) * 0.1, 0.16);
        m.position.set(-0.17 + (i % 3) * 0.17, (i % 2) * 0.05, -0.25 + Math.floor(i / 3) * 0.2);
        g.add(m);
    }
    return g;
}
const BOXG = new THREE.BoxGeometry(1, 1, 1);

// ── her cart ─────────────────────────────────────────────────────────────
function toggleCart(rt) {
    const c = rt.data.cart;
    if (!c) return;
    if (!rt.data.pushing) {
        rt.data.pushing = true;
        tone(220, 0.08, "square", 0.05, 160); tone(180, 0.12, "square", 0.04, 120, 0.06);
        rt.bubble(pick(LINES.cart), rt.lulu.obj, 2.6);
        emit("market:cart", { on: true });
        // her list things already in it (she picked them earlier today)
        refillHerCart(rt);
    } else {
        rt.data.pushing = false;
        c.position.set(CORRAL.x, 0, CORRAL.z - 0.9 + 2 * 0.36); c.rotation.set(0, Math.PI, 0);
        rt.bubble(pick(LINES.cartBack), rt.lulu.obj, 2.2);
        tone(160, 0.1, "square", 0.05, 120);
        emit("market:cart", { on: false });
    }
}
function refillHerCart(rt) {
    const c = rt.data.cart;
    if (rt.data.inCart) { c.remove(rt.data.inCart); rt.data.inCart = null; }
    const n = SL.gotList().length;
    if (n) rt.data.inCart = fillCart(c, n * 2, rt.data.cm);
}
/** luluPost: her cart in front of her, her hands on its handle. */
function luluPost(rt, dt) {
    if (!rt.data.pushing || !rt.data.cart) return;
    const o = rt.lulu.obj, c = rt.data.cart, a = o.rotation.y, k = TUNE.cart.ahead;
    c.position.set(o.position.x + Math.sin(a) * k, rt.data.riding ? 0 : 0, o.position.z + Math.cos(a) * k);
    c.rotation.set(0, a, 0);
    const L = rt.lulu.limbs;
    if (L) { if (L.Arm_L) L.Arm_L.rotateX(-1.05); if (L.Arm_R) L.Arm_R.rotateX(-1.05); }
    if (rt.data.riding) { o.position.y = 0.32; if (L) { if (L.Leg_L) L.Leg_L.rotateX(0.2); if (L.Leg_R) L.Leg_R.rotateX(-0.3); } }
}

// ── 👯 friends / other players in the same Glatt Mahal (together/rooms.js): who has a cart rides in the pose bits ──
const CART_BIT = 64;
/** My extra bits for the others: 64 = I'm pushing a cart (riding it too). */
const shareBits = rt => (rt.data.pushing ? CART_BIT : 0);
/** Draw another player's cart: a cart in front of her (a child of her figure, like the shoppers'), her hands on it. */
function mate(rt, person, bits) {
    const o = person && person.obj;
    if (!o || !rt.data.cm) return;
    const has = !!(bits & CART_BIT);
    let c = o.userData.mktCart;
    if (has && !c) c = o.userData.mktCart = cartParts(o, rt.data.cm, 0, TUNE.cart.ahead, 0);
    else if (!has && c) { c.removeFromParent(); o.userData.mktCart = null; }
    const L = person.limbs;
    if (has && L) { if (L.Arm_L) L.Arm_L.rotateX(-1.05); if (L.Arm_R) L.Arm_R.rotateX(-1.05); }
}

// ── 🛒 THE CART JOYRIDE (once a visit; nothing paid) ─────────────────────
function joyride(rt) {
    if (rt.data.joyDone) { rt.bubble(pick(LINES.joyNot), rt.lulu.obj, 2.4); return; }
    rt.data.joyDone = true;
    const o = rt.lulu.obj;
    return rt.runMode({
        start(r) {
            o.position.set(JOY.x, 0, JOY.z0); o.rotation.y = Math.PI;
            // (the lens flies over the aisles, above the ceiling lights: one lay across the whole picture)
            const lamps = r.set.scene.getObjectByName("Dress_glow"); if (lamps) { lamps.visible = false; r.data.joyLamps = lamps; }
            r.data.riding = true; r.data.joyV = 0; r.data.joyT = 0; r.vel.x = r.vel.z = 0;
            r.bubble(pick(LINES.joyStart), o, 2.2);
            tone(330, 0.12, "triangle", 0.08, 660);
            emit("market:joyride", { phase: "start" });
        },
        update(r, dt) {
            r.data.joyT += dt;
            if (r.data.joyPhase === "crash") {
                r.data.joyCrashT += dt;
                if (r.data.joyCrashT > 2.4) return true;
                return false;
            }
            r.data.joyV = Math.min(TUNE.joy.speed, r.data.joyV + TUNE.joy.accel * dt);
            o.position.z -= r.data.joyV * dt;
            o.position.x = JOY.x + Math.sin(r.data.joyT * 9) * 0.04;     // (the wobbly wheel — it pulls left, they ALL pull left)
            o.rotation.y = Math.PI + Math.sin(r.data.joyT * 9) * 0.05;
            if (Math.random() < dt * 9) r.burst({ x: o.position.x, y: 0.15, z: o.position.z + 0.3 }, ["#FFFFFF", "#CFD8DC"], 2, 0.6, 0.03);
            if (o.position.z <= JOY.z1 || r.data.joyT > TUNE.joy.secs) {
                r.data.joyPhase = "crash"; r.data.joyCrashT = 0;
                if (r.data.pyramid) r.data.pyramid.knock(o.position.z);
                o.position.z = Math.max(o.position.z, JOY.z1);
                for (let i = 0; i < 6; i++) tone(900 + Math.random() * 900, 0.05, "square", 0.05, 400 + Math.random() * 300, i * 0.07);
                r.burst({ x: PYRAMID.x, y: 0.8, z: PYRAMID.z }, ["#ECEFF1", "#C62828", "#1565C0", "#F9A825"], 18, 2.6, 0.06);
                const mg = r.byId.manager;
                if (mg) { if (mg.p.act) mg.p.act("flinch"); r.timers.push({ once: true, t: 0.6, gate: false, fn: () => { if (!r.disposed) r.bubble(pick(LINES.joyEnd), mg.p.obj, 3.2); } }); }
                emit("stat", { id: "marketJoyrides", n: 1 });
                emit("market:joyride", { phase: "crash" });
            }
            return false;
        },
        stop(r) {
            r.data.riding = false; r.data.joyPhase = null;
            if (r.data.joyLamps) r.data.joyLamps.visible = true;
            o.position.y = 0; o.position.z = Math.max(o.position.z, JOY.z1 + 0.05);
            r.bubble(pick(LINES.joyLulu), o, 2.4);
        },
    });
}

// ── 🍮 the sample (free, once a visit: flavour only) ─────────────────────
let cupGeo = null, cupMat = null;
function sampleCup() {
    if (!cupGeo) { cupGeo = new THREE.CylinderGeometry(0.045, 0.032, 0.08, 10); cupMat = new THREE.MeshLambertMaterial({ color: 0xFFE0B2 }); }
    return new THREE.Mesh(cupGeo, cupMat);
}
function sample(rt) {
    const s = rt.byId.sample;
    if (rt.data.sampled) { if (s) rt.bubble(pick(LINES.sampleAgain), s.p.obj, 2.6); return; }
    rt.data.sampled = true;
    if (s) { rt.bubble(pick(LINES.sample), s.p.obj, 2.8); handOver({ from: s.p, to: rt.lulu, thing: sampleCup, then: "eat", low: 1.16, step: 0.12 }); }
    rt.timers.push({ once: true, t: 1.2, gate: false, fn: () => { if (rt.disposed) return; rt.bubble(pick(LINES.sampleYum), rt.lulu.obj, 2.4); } });
    emit("stat", { id: "marketSamples", n: 1 });
    emit("market:sample", {});
}

// ── 🎟️ the deli number (a gag: she can shop while it counts; the deli guy calls her) ──
function takeNumber(rt) {
    if (!rt.data.ticket) {
        rt.data.ticket = true; rt.data.ticketT = 0; rt.data.called = false;
        tone(1400, 0.04, "square", 0.05); tone(1000, 0.05, "square", 0.05, 0, 0.05);
        rt.bubble(pick(LINES.number), rt.lulu.obj, 3);
        emit("market:number", { phase: "take" });
        return;
    }
    if (!rt.data.called) { rt.bubble(pick(LINES.numberGone), rt.lulu.obj, 2.4); rt.data.ticket = false; return openCounter(rt, "mktDeli", "deli", "deli"); }
    rt.data.ticket = false; rt.data.called = false;
    const d = rt.byId.deli; if (d) rt.bubble("Thirty-seven! FINALLY. What'll it be, sweetheart?", d.p.obj, 2.4);
    return openCounter(rt, "mktDeli", "deli", "deli");
}

// ── 🛒 somebody's shopping: grab → the cart → pay ─────────────────────────────────
function grab(rt, th) {
    if (!SL.onList() || SL.got(th.id)) return;
    SL.take(th.id);
    if (rt.lulu.act) rt.lulu.act("reach");
    tone(660, 0.06, "triangle", 0.07, 880);
    const mk = rt.data.listMarks.find(m => m.th.id === th.id); if (mk) mk.g.visible = false;
    const left = SL.things().filter(t => !SL.got(t.id));
    rt.bubble(`${th.name} — ${rt.data.pushing ? "into the cart" : "in her arms (a cart would help)"}.${left.length ? ` ${left.length} to go.` : " That's the list! Now: a till. Lane 3, or the self-checkout."}`, rt.lulu.obj, 2.6);
    if (rt.data.pushing) refillHerCart(rt);
    emit("market:list", { id: th.id, left: left.length });
}
/** The till: the line that never moves (wait it out) or the self-checkout (which also never works, then does). Pays for
 *  Mrs. Fruchter's things (golden rule 13: whatever she has, nothing she owes blocks it — "not now" goes back to the store). */
async function checkout(rt, where) {
    const c = rt.byId.cashier;
    if (!SL.owed()) {
        if (where === "line") { const q = rt.data.line && rt.data.line[rt.data.line.length - 1]; rt.bubble(pick(LINES.line), (q || c).p.obj, 3); }
        else rt.bubble(pick(LINES.selfcheck), rt.lulu.obj, 2.6);
        return;
    }
    const total = SL.total();
    if (wallet.coins < total) { if (c) rt.bubble(`That's ${total}, motek. You've got ${wallet.coins}. ${SL.whose()}'s list waits for you — come back!`, c.p.obj, 3.2); return; }
    let i = 0;
    if (where === "line") i = await rt.choose(CAST.cashier.name, `${SL.whose()}'s three things: ${total} coins. The line… is the line. Or the self-checkout's free right now.`,
        [`⏳ Wait in line — ${total} 💰`, `🖥️ Self-checkout — ${total} 💰`, "‹ Not now"], { person: c });
    else i = 1;
    if (i < 0 || i > 1) return;
    rt.busy = true;
    try {
        if (i === 0) {
            const q = rt.data.line && rt.data.line[0];
            for (const t of [0, 2, 4]) rt.timers.push({ once: true, t: t * TUNE.lineSecs / 6, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(LINES.line), (q || c).p.obj, 1.9); } });
            await rt.wait(TUNE.lineSecs);
            if (c && !rt.disposed) rt.bubble("NEXT! …You're not next. You know what — you're next. Come, come.", c.p.obj, 2.4);
            await rt.wait(1.2);
        } else {
            for (let k = 0; k < 2; k++) { rt.bubble(LINES.selfcheck[k], rt.lulu.obj, 1.3); tone(440, 0.08, "square", 0.05, 220); await rt.wait(1.4); }
        }
        if (rt.disposed) return;
        if (!wallet.spend(total)) { if (c) rt.bubble("Hm. The card says no. The card is very sure.", c.p.obj, 2.6); return; }
        kit.till();
        H.toast(`🛒 ${SL.whose()}'s shopping — −${total} 💰`, "gold", { prio: 3, key: "marketPaid" });
        SL.pay();
        rt.bubble(i === 1 ? LINES.selfcheck[2] : "Thank you for shopping at Glatt Mahal! Bag's in the bag.", i === 1 ? rt.lulu.obj : (c ? c.p.obj : rt.lulu.obj), 2.6);
        if (rt.data.inCart) { rt.data.cart.remove(rt.data.inCart); rt.data.inCart = fillCart(rt.data.cart, 8, rt.data.cm); }
        emit("stat", { id: "marketShops", n: 1 });
        emit("market:shopping", { total, town: townId() });       // (features/purpose: she did it)
    } finally { rt.busy = false; }
}

// ── 📦 the back room: player shops' stock runs (features/playershops' depot flow, same boxes + prices) ──
async function stockRun(rt) {
    const PS = ctx.playershops;
    const m = rt.byId.manager;
    if (!PS || !PS.stockRun) { if (m) rt.bubble("The back room's being reorganised. Since 1994.", m.p.obj, 2.6); return; }
    rt.busy = true;
    try { await PS.stockRun({ who: STOCKRUN.who, goods: STOCKRUN.goods, intro: STOCKRUN.intro, notOwner: STOCKRUN.notOwner, emoji: "🛒", color: townOf().signBg }); }
    finally { rt.busy = false; }
    emit("market:stockrun", {});
}

// ── tick ─────────────────────────────────────────────────────────────────
const _at = {};
function tick(rt, dt) {
    for (const k in rt.data.shelves) rt.data.shelves[k].tick(dt);
    if (rt.data.pyramid) rt.data.pyramid.tick(dt);
    // the shoppers walk their loops (pushing carts)
    for (const w of rt.data.walkers || []) {
        const at = rt.pathAt("walker" + w.rec.id, w.route, { speed: w.speed, wait: 1.6, loop: true }, w.at) || localPathAt(rt.t + w.phase, w.route, w.speed, 1.6, w.at);
        const o = w.rec.p.obj;
        const dx = at.x - o.position.x, dz = at.z - o.position.z;
        o.position.x = at.x; o.position.z = at.z;
        w.rec.pose.walk = at.moving ? w.speed : 0;
        if (at.moving || Math.hypot(dx, dz) > 0.001) { let d = at.h - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * 6); }
    }
    // the list's rings bob
    for (const m of rt.data.listMarks || []) { m.arrow.position.y = 0.9 + Math.sin(rt.t * 3) * 0.08; m.ring.rotation.z += dt * 1.5; }
    // the deli number: after a while Shimmy calls 37
    if (rt.data.ticket && !rt.data.called) {
        rt.data.ticketT += dt;
        if (rt.data.ticketT > TUNE.numberWait) {
            rt.data.called = true;
            const d = rt.byId.deli; if (d) rt.bubble("THIRTY-SEVEN! …Thirty-seven? Somebody pulled thirty-seven!", d.p.obj, 3);
            tone(880, 0.1, "triangle", 0.08); tone(660, 0.14, "triangle", 0.08, 0, 0.12);
            emit("market:number", { phase: "called" });
        }
    }
    // keepers watch her; walking out: the end-cap's bye / "nothing"
    const L = rt.lulu && rt.lulu.obj.position;
    if (!L) return;
    for (const id of ["deli", "sushi", "cashier"]) { const k = rt.byId[id]; if (k && !rt.busy && !rt.mode && Math.hypot(k.p.obj.position.x - L.x, k.p.obj.position.z - L.z) < 6) kit.watch(k.p, L.x, L.z, dt, 2.5); }
    // the sample lady offers when she walks by (once)
    if (!rt.data.offered && !rt.data.sampled && Math.hypot(L.x - SAMPLE.x, L.z - SAMPLE.z) < 2.6) {
        rt.data.offered = true;
        const s = rt.byId.sample; if (s) { rt.bubble("Try! Try! It's free! Kugel on a toothpick!", s.p.obj, 2.4); if (s.p.act) s.p.act("show"); }
    }
    const d = rt.spots.door;
    if (d && !rt.data.inside && Math.hypot(L.x - d.x, L.z - d.z) > 4) rt.data.inside = true;
    if (d && rt.data.inside && !rt.data.byeSaid && Math.hypot(L.x - d.x, L.z - d.z) < 1.6) {
        rt.data.byeSaid = true;
        const c = rt.byId.cashier;
        kit.react(c && c.p, "mktFront", rt.data.bought || SL.paid() ? "bye" : "nothing", t => { if (c) rt.bubble(t, c.p.obj, 2.4); });
        if (rt.data.pushing) { rt.data.pushing = false; const ct = rt.data.cart; ct.position.set(CORRAL.x, 0, CORRAL.z - 0.9 + 2 * 0.36); ct.rotation.set(0, Math.PI, 0); }
    }
}

export const marketDef = defineInterior({
    id: "marketStore", name: "Glatt Mahal", short: "Glatt Mahal", emoji: "🛒", title: "🛒 GLATT MAHAL", model: "market_roomkit",
    tagline: "if it's not here, you don't need it", models: ["npcMan", "npcWoman", "npcKid", "town_mom"], light: "indoor",
    cam: { dist: 8.4, height: 5.8, lookY: 0.8 }, ceil: 4.9, walkSpeed: 3.6,
    build: sliced(build), tick, luluPost, shareBits, mate,
});

export const roomDebug = { CART_BIT, shareBits, mate, SEASON, seasonOf, seasonNow, GONDOLAS, AISLE_X, JOY, PYRAMID, LANES, DELI, SUSHI, SAMPLE, CORRAL, BACKROOM, KIOSK, ENDCAP, ROUTES, rushNow, toggleCart, joyride, sample, takeNumber, grab, checkout, stockRun, localPathAt };
