// features/clothes/shop.js — 👗 THE CLOTHING SHOP, one per town (a room on the interiors engine, built from boxes):
// racks you walk up to (✋ → one small card: the pieces, a colour dot, the price, one line) · a mannequin in the window
// outfit · the FITTING ROOM (try it on — free: the curtain, a little spin, ~1 s, skippable — then the mirror view) ·
// the COUNTER (buy: the saleswoman hands over a bag, the coins tick down; never below 0). Changing clothes happens
// here (the fitting room) or at a closet — never from a menu. A coin sink only: no resale, nothing pays.
// MIDWOOD: Avenue J'adore (Shayna: everything is "SO you") · LAKEWOOD: Simcha's Classic Clothing (Mrs. Rosenbaum asks
// who her mother is). The JFK luxury house reuses this room with its own stock (stage 3).
import * as THREE from "three";
import { ctx, emit, on, setState } from "../../core/ctx.js";
import { models } from "../../models.js";
import { wallet } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { defineInterior, pool, pick } from "../interiors/engine.js";
import { canvasPlane, drawLines, sfx } from "../interiors/fx.js";
import { openCard, cardTick, closeCard, cardOpen, cardSay, repaint } from "../shops/card.js";
import { buyClothes, canPay } from "../garage/buy.js";
import * as kit from "../shops/kit.js";
import { SHOPS, PIECES, LULU, ANIM, pieceById, SLOTS } from "./data.js";
import { LOOKS } from "./newcuts.js";
import { kindOf, KINDS, lookPic } from "./kinds.js";
import { S, current, owns, wear, addOwned, dress, clean, trying } from "./wear.js";
import { dressClothes } from "./shop-set.js";
import { changeAnim, mirrorOn, setCurtain, walkPath, lastChange } from "./stage.js";
import { isLimited, tagOf as limitedTag, buyLimited, hasAccount, refresh as refreshStock } from "./limited.js";
import { garment } from "./art.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const W = 10, D = 7.2, WALL = 3.0;
const DOOR = { x: 3.2, z: 3.0 };
const FIT = { x: 3.5, z: -2.55 };                 // where she stands in the fitting room (faces +z: the camera = the mirror)
const COUNTER = { x: -2.6, z: -D / 2 + 1.25 };

function roomKit() {
    const g = new THREE.Group();
    g.name = "ClothesRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); d.rotation.y = Math.PI; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z - 0.9); l.rotation.y = Math.PI; g.add(l);
    return g;
}
models.clothes_roomkit = models.clothes_roomkit || roomKit();

/** The counter's lines for a numbered piece (limited.js answers). */
const LIMITED_LINES = {
    account: "The numbered pieces need your username, sweetheart. Pick one on the title screen — then come back.",
    checking: "One moment… I'm checking the world. Paris is slow today.",
    offline: "I can't reach Paris right now. Come back when you're online — everything else, I can sell you now.",
    soldout: "Sold out. All of them. They're out there, somewhere, on somebody's arm.",
    expired: "Ach, your number ran out before it went through. Your coins are back. Try again?",
    busy: "One at a time, darling. Even here.",
    owned: "You have one already! One per person. Even for you.",
};

// which shop the room is dressing as (the door sets it: a town, or "jfk")
let SHOP = "lakewood";
export const shopOf = id => SHOPS[id] || SHOPS.lakewood;
export const stockOf = id => { const l = PIECES.filter(p => p.shop === id); return [...l.filter(p => p.n), ...l.filter(p => !p.n)]; };          // (what's new hangs first)
export const looksOf = id => LOOKS[id] || [];
const lookPieces = l => l.pieces.map(pieceById).filter(Boolean);
/** What a set of pieces costs HER: what she owns already costs nothing again. */
export const priceFor = list => list.reduce((s, p) => s + (owns(p.id) ? 0 : p.price), 0);

// ── the room ─────────────────────────────────────────────────────────────
function build(rt) {
    const R = shopOf(SHOP), stock = stockOf(SHOP);
    rt.data.shop = SHOP;
    if (ctx.G) ctx.G.hint = null;
    const M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o)));
    const geo = g => rt.own(g);
    const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(geo(new THREE.BoxGeometry(w, h, d)), mat); m.position.set(x, y, z); m.receiveShadow = true; rt.add(m); return m; };
    const cyl = (r0, r1, h, mat, x, y, z, seg = 14) => { const m = new THREE.Mesh(geo(new THREE.CylinderGeometry(r0, r1, h, seg)), mat); m.position.set(x, y, z); rt.add(m); return m; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });

    // floor, walls, the cut-away front with the door
    const tile = canvasPlane(rt.set, 2, 2, (g, w) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? R.floor[0] : R.floor[1]; g.fillRect(i * s, j * s, s, s); } }, { px: 256 });
    const ftex = tile.mesh.material.map;
    ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping; ftex.repeat.set(W / 2, D / 2);
    box(W, 0.06, D, M("#ffffff", { map: ftex }), 0, -0.03, 0);
    const wallM = M(R.wall), trim = M(R.trim, { roughness: 0.5, metalness: SHOP === "lakewood" ? 0 : 0.4 });
    box(W, WALL, 0.14, wallM, 0, WALL / 2, -D / 2 - 0.07);
    box(0.14, WALL, D, wallM, -W / 2, WALL / 2, 0);
    box(0.14, WALL, D, wallM, W / 2, WALL / 2, 0);
    box(W, 0.18, 0.16, trim, 0, WALL - 0.12, -D / 2 + 0.02);
    box(DOOR.x - 0.7 + W / 2, 0.55, 0.12, trim, (-W / 2 + DOOR.x - 0.7) / 2, 0.27, D / 2);
    box(W / 2 - DOOR.x - 0.7, 0.55, 0.12, trim, (DOOR.x + 0.7 + W / 2) / 2, 0.27, D / 2);
    col("back", -W, W, -D / 2 - 0.5, -D / 2 + 0.1);
    col("f1", -W, DOOR.x - 0.7, D / 2 - 0.12, D / 2 + 1); col("f2", DOOR.x + 0.7, W, D / 2 - 0.12, D / 2 + 1);

    // the counter (back left) + the saleswoman behind it + the till
    const cx = COUNTER.x, cz = -D / 2 + 0.6;
    box(2.8, 1.0, 0.7, M(R.counterColor), cx, 0.5, cz);
    box(2.95, 0.07, 0.82, trim, cx, 1.03, cz);
    box(0.4, 0.26, 0.32, M("#37474F"), cx + 0.8, 1.2, cz);
    col("counter", cx - 1.45, cx + 1.45, -D / 2, cz + 0.4);
    const sign = canvasPlane(rt.set, 2.6, 1.0, (g, w, h) => {
        g.fillStyle = R.wall; g.fillRect(0, 0, w, h);
        drawLines(g, R.counter.sign, w / 2, h / 2, Math.round(h / 4.4), SHOP === "lakewood" ? "#1D2A5C" : "#B5838D", { maxW: w * 0.94 });
    }, { px: 512 });
    rt.add(sign.mesh); sign.mesh.position.set(cx, 2.05, -D / 2 + 0.02);
    const clerk = rt.person("clerk", R.clerk.key, { x: cx - 0.3, z: -D / 2 + 0.2 + 0.05, ry: 0 }, { name: R.clerk.name, colors: R.clerk.colors });
    clerk.home.z = -D / 2 + 0.25; clerk.p.obj.position.z = -D / 2 + 0.25;

    // the fitting room (back right): two side walls, a back mirror strip, the curtain (it slides)
    const fx0 = FIT.x - 1.05, fx1 = FIT.x + 1.05, fz = -1.6;
    box(0.08, 2.3, D / 2 + fz, M(R.trim), fx0, 1.15, (-D / 2 + fz) / 2);
    col("fitL", fx0 - 0.1, fx0 + 0.1, -D / 2, fz);
    box(2.1, 0.08, 0.08, trim, FIT.x, 2.3, fz);
    const curtain = box(2.1, 2.2, 0.04, M(R.curtain, { roughness: 0.95 }), FIT.x, 1.17, fz);
    rt.data.curtain = { mesh: curtain, x0: fx0, x1: fx1, open: 0.12 };
    setCurtain(rt, 0.12);
    const mirror = box(0.9, 1.8, 0.03, M("#CFE6EE", { roughness: 0.08, metalness: 0.7 }), FIT.x, 1.1, -D / 2 + 0.03);
    mirror.receiveShadow = false;

    // the racks: tops + coats · skirts, tights + shoes · the accessories table
    const groups = [
        { id: "rackA", label: "👚 Look through the tops + coats", slots: ["top", "outer"], x: -3.4, z: 0.7 },
        { id: "rackB", label: stock.some(p => kindOf(p) === "pants") ? "👖 Look through the pants, skirts + shoes" : "👗 Look through the skirts, tights + shoes", slots: ["skirt", "tights", "shoes"], x: -0.9, z: 1.3 },
        { id: "table", label: "👜 Look through the extras", slots: ["acc"], x: 1.1, z: -0.4, table: true },
    ];
    const rackM = M(R.rack, { roughness: 0.45, metalness: 0.5 });
    for (const gr of groups) {
        const items = stock.filter(p => gr.slots.includes(p.slot));
        if (!items.length) continue;
        if (gr.table) {
            box(1.7, 0.08, 0.9, M(R.counterColor), gr.x, 0.82, gr.z);
            box(1.5, 0.78, 0.7, M(R.trim), gr.x, 0.39, gr.z);
            items.forEach((p, i) => {
                const n4 = items.length > 8 ? 5 : 4, x = gr.x - 0.65 + (i % n4) * (1.3 / (n4 - 1)), z = gr.z - 0.26 + Math.floor(i / n4) * 0.26;
                box(0.26, 0.18, 0.18, M(p.color), x, 0.95, z);
                // (a SOLD OUT numbered piece stays on display, behind glass — "all 25 are out there")
                if ((limitedTag(p.id) || {}).sold && !owns(p.id)) box(0.34, 0.3, 0.26, M("#CFE8F2", { transparent: true, opacity: 0.35, roughness: 0.05 }), x, 1.0, z);
            });
            col(gr.id, gr.x - 0.9, gr.x + 0.9, gr.z - 0.5, gr.z + 0.5);
        } else {
            for (const s of [-1, 1]) cyl(0.025, 0.025, 1.6, rackM, gr.x + s * 0.8, 0.8, gr.z, 8);
            const bar = cyl(0.02, 0.02, 1.7, rackM, gr.x, 1.58, gr.z, 8); bar.rotation.z = Math.PI / 2;
            items.forEach((p, i) => {
                const long = p.slot === "outer" || p.slot === "skirt";
                const g = box(Math.min(0.08, 1.1 / items.length), long ? 0.95 : 0.6, 0.46, M(p.color, { roughness: 0.9 }), gr.x - 0.66 + i * (1.32 / Math.max(1, items.length - 1)), long ? 1.05 : 1.26, gr.z);
                g.castShadow = false;
            });
            col(gr.id, gr.x - 0.9, gr.x + 0.9, gr.z - 0.3, gr.z + 0.3);
        }
        rt.hot({ id: gr.id, x: gr.x, z: gr.z + (gr.table ? 0.95 : 0.7), r: 1.25, label: `${gr.label} (${items.length})`, action: () => browse(rt, items, gr.label.replace(/^(\S+) Look through (?:the )?(\S)/u, (m, e, c) => `${e} ${c.toUpperCase()}`), { x: gr.x, y: gr.table ? 0.85 : 1.15, z: gr.z }) });
    }

    // the mannequin in one of the shop's whole looks (another one every day): press her for all of them
    const sets = looksOf(SHOP), today = sets.length ? sets[Math.floor(Date.now() / 86400000) % sets.length] : null, look = {};
    for (const p of today ? lookPieces(today) : stock.filter(p => !look[p.slot])) look[p.slot] = p.id;
    if (models.luluPerson) {
        const man = spawnPerson("luluPerson", { colors: { Skin: "#ECE6DF", Hair: "#ECE6DF", Eye: "#ECE6DF", Cheek: "#ECE6DF", Mouth: "#ECE6DF", EyeShine: "#ECE6DF", Shades: "#ECE6DF" }, outfit: look });
        man.obj.position.set(-3.9, 0.12, 2.4); man.obj.rotation.y = 0.5;
        rt.add(man.obj);
        cyl(0.32, 0.36, 0.12, trim, -3.9, 0.06, 2.4, 18);
        col("mannequin", -4.25, -3.55, 2.05, 2.75);
        rt.data.mannequin = man;
        rt.hot({ id: "mannequin", x: -3.4, z: 1.8, r: 1.15, label: `🧍‍♀️ Whole outfits (${sets.length})`, action: () => browseLooks(rt, today, { x: -3.9, y: 1.1, z: 2.4 }) });
    }

    // somebody else shopping + the clerk's patter
    const o = R.other[0];
    rt.person("shopper", o.key, { x: 0.4, z: 2.0, ry: -2.3 }, { name: o.name, colors: o.colors, faceLulu: false });
    const OTHER = pool(R.other_lines), HELLO = pool(R.hello);
    rt.hot({ id: "shopper", x: 0.4, z: 2.0, who: "shopper", r: 1.1, label: `💬 Talk to ${o.name}`, action: () => rt.bubble(OTHER(), rt.byId.shopper.p.obj, 3) });
    rt.hot({ id: "counter", x: cx, z: cz + 0.95, who: "clerk", r: 1.25, label: R.counter.label, action: () => counterTalk(rt) });
    rt.hot({ id: "fitting", x: FIT.x, z: fz + 0.75, r: 1.1, label: "🚪 Go in the fitting room", action: () => fittingRoom(rt) });
    rt.hot({ id: "wall", x: -4.2, z: -1.3, r: 1.0, label: R.wall2.label, action: () => rt.bubble(pick(R.wall2.lines), rt.lulu.obj, 3.4) });
    useThings(rt, box, cyl, col, M, R);
    // 🏛️ set-dressed (ci/roomdress): damask + wainscot, wall shelves, a print, a window, pendants, a rug — shop-set.js
    try { dressClothes(rt, R); } catch (e) { console.error("[clothes] dress", e); }
    rt.every(9, 15, () => { const s = rt.byId.clerk; if (s && !rt.busy && !cardOpen()) rt.bubble(pick(R.look), s.p.obj, 2.4); });      // (not over the room while she browses a card — lookpass4)
    setTimeout(() => { if (!rt.disposed) rt.bubble(HELLO(), clerk.p.obj, 3.2); }, 700);
    // (ci/shops3 — the shop kit: the bell on the door; tick: the clerk follows her, a word as she heads out)
    kit.bell();
    rt.data.bought = 0;
}

function tick(rt, dt) {
    const m = rt.data.mannequin;
    if (m) m.update(0, {});
    const c = rt.byId.clerk, L = rt.lulu && rt.lulu.obj.position, d = rt.spots.door;
    if (!c || !L) return;
    if (!rt.busy && !rt.mode) kit.watch(c.p, L.x, L.z, dt, 2.5);
    if (d && !rt.data.byeSaid && rt.t > 4 && Math.hypot(L.x - d.x, L.z - d.z) < 1.4) {
        rt.data.byeSaid = true;
        kit.react(c.p, "clothes", rt.data.bought ? "bye" : "nothing", t => rt.bubble(t, c.p.obj, 2.4), CLOTHES_BYE);
    }
}
const CLOTHES_BYE = {
    bye: ["Wear it in good health!", "Come back — the new season's coming. It's always coming."],
    nothing: ["Nothing? Not even a scarf? …I'll put the green one aside. Just in case.", "Just looking! Looking is free. Trying on is ALSO free. Hint."],
};

// ── the card at a rack ───────────────────────────────────────────────────
const wearingNow = () => current();
function stateTag(p) {
    const lt = limitedTag(p.id);
    if (wearingNow()[p.slot] === p.id) return lt && owns(p.id) ? lt.tag : "Wearing";
    if (lt) return lt.tag;
    if (owns(p.id)) return "Yours";
    return "";
}
// (lookpass4: while a rack's card is up the room's camera frames HER at the rack — the room's own focus, as Kumquat's
//  phones table does — instead of pulling out to a doll's-house view of the whole shop over an empty beige half-screen)
// (closer, and aimed low so she + the rack sit ABOVE the card: upright the card takes the bottom third, on its side the
//  bottom half — the numbers are read every frame, so turning the phone re-frames)
const SHAPE = () => (innerWidth <= innerHeight ? 0 : innerHeight > 380 ? 1 : 2);     // upright · on its side · a small phone on its side
const BROWSE_CAM = {
    get dist() { return [3.2, 5.2, 4.4][SHAPE()]; },
    get height() { return [2.2, 2.6, 4.8][SHAPE()]; },
    get lookY() { return [-0.5, -1.5, -3.8][SHAPE()]; },       // (the small one: the card takes ¾ — from higher up, she sits in the strip above it)
    clampX: 0.6,                                                // (the room keeps its lens off the side walls; here it may centre on her by a wall)
};
/** The whole looks on one card: what each costs HER, what's in it; try it all on, or buy it all. */
function browseLooks(rt, first, at) {
    const sets = looksOf(rt.data.shop), rows = sets.map(l => ({ id: l.id, set: l, pieces: lookPieces(l), name: l.name, icon: lookPic(lookPieces(l)) }));
    return browse(rt, rows, "🧍‍♀️ Whole outfits", at, first && first.id);
}
async function browse(rt, items, title, at = null, first = null) {
    let next = null, camWas = null;
    // (features/purpose: what a piece adds to her LOOK — "Dressy ★★ · Lakewood classic")
    const lookTag = p => { const t = ctx.purpose && ctx.purpose.pieceTag ? ctx.purpose.pieceTag(p.id) : ""; return t ? `<br><small>${t}</small>` : ""; };
    const desc = p => { const lt = limitedTag(p.id); return `<b>${p.brand}</b> · ${p.name}<br>${lt ? `<b>${lt.line}</b> ` : ""}${p.line}${lookTag(p)}`; };
    await rt.runMode({
        start() {
            if (at) { const L = rt.lulu.obj.position; rt.focusAt = new THREE.Vector3(L.x + (at.x - L.x) * 0.3, at.y, L.z + (at.z - L.z) * 0.3);      // (mostly her, a little toward the rack: she's framed whole, mid-picture)
                camWas = rt.def; rt.def = Object.assign(Object.create(camWas), { cam: Object.defineProperties(Object.assign({}, camWas.cam), Object.getOwnPropertyDescriptors(BROWSE_CAM)) }); }
            const sets = looksOf(rt.data.shop), setOf = id => { const mine = sets.filter(l => l.pieces.includes(id)); return mine.length ? mine[0] : null; }, by = id => items.find(p => p.id === id);
            const kinds = [...new Set(items.filter(p => !p.set).map(kindOf))].sort((a, b) => Object.keys(KINDS).indexOf(a) - Object.keys(KINDS).indexOf(b)), fresh = items.some(p => p.n) && items.some(p => !p.n && !p.set);
            openCard({
                title,
                filters: items.some(p => p.set) ? null : [{ id: "all", label: "All" }, ...(fresh ? [{ id: "new", label: "✨ New" }] : []), ...kinds.map(k => ({ id: k, label: KINDS[k] }))],
                tiles: items.map(p => (p.set ? { id: p.id, icon: p.icon, name: p.name, price: () => priceFor(p.pieces), state: () => (priceFor(p.pieces) ? "buy" : "owned"), tag: () => "",
                    desc: () => `<b>${p.name}</b> · ${p.pieces.map(q => (owns(q.id) ? `${q.name} <small>(yours)</small>` : q.name)).join(" · ")}`,
                    act: () => { next = { kind: "try", list: p.pieces }; closeCard(true); }, buy: () => { next = { kind: "buy", list: p.pieces }; closeCard(true); return { ok: true }; } }
                : { id: p.id, dot: p.color, icon: garment(p), name: p.name, price: p.price, desc: () => desc(p), kinds: [kindOf(p), ...(p.n ? ["new"] : [])], chip: p.n ? () => (owns(p.id) ? "" : "NEW") : null,
                    state: () => (owns(p.id) ? "owned" : (limitedTag(p.id) || {}).sold ? "na" : "buy"), tag: () => stateTag(p),
                    act: () => { if (!owns(p.id) && (limitedTag(p.id) || {}).sold) { cardSay(limitedTag(p.id).line); return; } next = { kind: "try", list: [p] }; closeCard(true); },
                    buy: () => { next = { kind: "buy", list: [p] }; closeCard(true); return { ok: true }; } })),
                focus: first || items[0].id,
                buttons: [{ id: "try", label: id => (by(id) && by(id).set ? "👗 Try it all on" : "👗 Try it on"), action: id => { const p = by(id); next = { kind: "try", list: p.set ? p.pieces : [p] }; closeCard(true); } },
                    { id: "look", cls: "alt", label: "🧍‍♀️ Whole outfit", visible: id => !!setOf(id), action: id => { next = { kind: "looks", set: setOf(id) }; closeCard(true); } }],
            });
        },
        update(r, dt, P) { return !cardTick(P); },
        stop() { if (cardOpen()) closeCard(true); if (at) { rt.focusAt = null; if (camWas) rt.def = camWas; } },
    });
    if (rt.disposed || !next) return;
    if (next.kind === "looks") return browseLooks(rt, next.set, at);
    if (next.kind === "try") return tryOn(rt, next.list);
    return buyAtCounter(rt, next.list, true);
}

/** The cubicle (room metres): between the divider and the right wall, behind the curtain line. */
export const CUBICLE = { x0: FIT.x - 1.05 + 0.15, x1: W / 2 - 0.2, z0: -D / 2 + 0.2, z1: -1.6 - 0.15 };
export const inCubicle = p => p.x > CUBICLE.x0 && p.x < CUBICLE.x1 && p.z > CUBICLE.z0 && p.z < CUBICLE.z1;
async function intoFitting(rt) {
    // around the racks / the table / the mannequin / people — not a straight line that stops at the first one
    await walkPath(rt, FIT.x, FIT.z + 0.2, 6);
    if (rt.disposed) return false;
    const o = rt.lulu.obj.position;
    if (!inCubicle(o)) {
        // (something was truly in the way: behind the curtain first, THEN the change — never out on the shop floor)
        setCurtain(rt, 1);
        o.set(FIT.x, o.y, FIT.z + 0.2);
        rt.vel && rt.vel.set(0, 0, 0);
    }
    rt.faceTo = { x: FIT.x, z: FIT.z + 5 };
    rt.lulu.obj.rotation.y = 0;
    return true;
}
async function outOfFitting(rt) {
    mirrorOn(rt, false);
    rt.faceTo = null;
    if (!rt.disposed) await walkPath(rt, FIT.x, -0.6, 3);
}

/** ✋ the things to use (ci/roomuse): the waiting bench outside the fitting room (sit — where somebody always waits for
 *  somebody) and the hat stand by the door (try a hat — the stand wobbles). features/usables: one ✋, her pose, friends. */
function useThings(rt, box, cyl, col, M, R) {
    const U = ctx.usables;
    if (!U || !U.attach) return;
    const bx = W / 2 - 0.42, bz = 0.55;
    box(0.5, 0.42, 1.7, M(R.counterColor), bx, 0.21, bz);
    box(0.52, 0.08, 1.74, M(R.curtain, { roughness: 0.95 }), bx, 0.46, bz);
    col("bench", bx - 0.27, bx + 0.27, bz - 0.88, bz + 0.88);
    for (const [k, dz] of [[0, -0.42], [1, 0.42]]) U.attach(rt, { id: "bench" + k, kind: "sit", what: "bench", x: bx - 0.75, z: bz + dz, r: 0.65, seat: { x: bx - 0.02, z: bz + dz, ry: -Math.PI / 2 }, col: "bench" });
    const hs = new THREE.Group(), hx = 1.85, hz = 2.55;
    const pole = cyl(0.03, 0.03, 1.75, M(R.rack, { metalness: 0.5, roughness: 0.4 }), 0, 0.88, 0); hs.add(pole);
    const foot = cyl(0.25, 0.28, 0.05, M(R.rack, { metalness: 0.5, roughness: 0.4 }), 0, 0.03, 0); hs.add(foot);
    for (const [a, c] of [[0, "#1D1D22"], [2.1, "#8D6E63"], [4.2, R.curtain]]) { const h = cyl(0.17, 0.17, 0.03, M(c), Math.sin(a) * 0.16, 1.62 - a * 0.03, Math.cos(a) * 0.16); const cr = cyl(0.1, 0.11, 0.12, M(c), 0, 0.07, 0); h.add(cr); hs.add(h); }
    hs.position.set(hx, 0, hz); rt.add(hs);
    col("hatstand", hx - 0.22, hx + 0.22, hz - 0.22, hz + 0.22);
    U.attach(rt, { id: "hatstand", kind: "coat", what: "hat stand", obj: hs, x: hx - 0.7, z: hz - 0.1, r: 0.7 });
    // 🪞 a standing mirror on the left wall: she checks the outfit — a little twirl
    const mx = -W / 2 + 0.2, mz = -0.2;
    box(0.06, 1.7, 0.7, M(R.trim, { roughness: 0.5 }), mx, 0.95, mz);
    box(0.03, 1.55, 0.58, M("#CFE6EE", { roughness: 0.08, metalness: 0.7 }), mx + 0.05, 0.97, mz);
    col("mirror", mx - 0.1, mx + 0.12, mz - 0.4, mz + 0.4);
    U.attach(rt, { id: "mirror", kind: "mirror", what: "mirror", x: mx + 0.75, z: mz, r: 0.65,
        onUse: (r, u, s, remote) => {
            if (remote) return;
            // (the fitting room's mirror view: she turns to it — the camera IS the mirror — a twirl in what she has on, a
            //  sparkle, then the room's own camera back; stage.js mirrorOn)
            const o = r.lulu.obj;
            o.rotation.y = 0;
            mirrorOn(r, true);
            if (ctx.anim && ctx.anim.to) ctx.anim.to(o, { "rotation.y": Math.PI * 2 }, { dur: 0.8, ease: "inOut", key: "twirl" });
            r.timers.push({ once: true, t: 0.45, gate: false, fn: () => { if (!r.disposed) r.burst({ x: o.position.x, y: 1.2, z: o.position.z + 0.3 }, ["#FFFFFF", "#FFD1E8", "#FFE082"], 10, 1.2, 0.04); } });
            r.timers.push({ once: true, t: 2.0, gate: false, fn: () => { if (!r.disposed) { mirrorOn(r, false); o.rotation.y = -Math.PI / 2; } } });
            if (u.used === 1) r.bubble(pick(["*twirls* …yes. YES. Whoever's looking: you're welcome.", "*checks the mirror* …the outfit works. The hair? Negotiable."]), o, 2.6);
        } });
}

const CLOSED = p => !!(p && (p.shape === "coat" || p.shape === "puffer" || p.shape === "robe"));
/** What she stands there in with these pieces on: a whole look takes the place of all she wears but her tights and her jewelry; a single piece goes with the rest, only never under something that hides it. */
export function withOn(before, list) {
    const t = list.length > 1 ? { tights: before.tights, jw: before.jw } : Object.assign({}, before), has = s => list.some(p => p.slot === s);
    if (has("skirt") && !has("top") && (pieceById(t.top) || {}).whole) delete t.top;
    if ((has("top") || has("skirt")) && !has("outer") && CLOSED(pieceById(t.outer))) delete t.outer;
    for (const p of list) t[p.slot] = p.id;
    for (const k of Object.keys(t)) if (!t[k]) delete t[k];
    return t;
}
const others = rt => (rt.others || []).length > 0;
/** She steps out from behind the curtain in it and turns round for whoever is there. */
async function showOff(rt) {
    mirrorOn(rt, false); rt.faceTo = null; await walkPath(rt, 2.0, 0.9, 5); if (rt.disposed) return;
    const o = rt.lulu.obj, y0 = 0; o.rotation.y = 0; let t = 0;
    await rt.runMode({ update(r, dt, P) { t += dt; if (P.confirm || P.back || P.interact || ctx.skipping) t = 9; const k = Math.min(1, t / 1.5); o.rotation.y = y0 + k * k * (3 - 2 * k) * Math.PI * 2; return t >= 1.7; }, stop() { o.rotation.y = y0; } });
    if (rt.disposed) return; const c = rt.byId.clerk; if (c) rt.bubble(pick(shopOf(rt.data.shop).look), c.p.obj, 2.4);
}
/** Try something on (free): into the fitting room → change → the mirror → step out and show it / buy it / wear it / take it off. `p`: a piece, or the pieces of a whole look. Whoever is in the shop sees her in it
 *  while she has it on (wear.js › trying), and in her own clothes again after. */
async function tryOn(rt, p) {
    const list = [].concat(p).filter(Boolean);
    if (!list.length || rt.disposed) return;
    const R = shopOf(rt.data.shop), before = current(), trial = withOn(before, list);
    if (!await intoFitting(rt)) return;
    await changeAnim(rt, () => { dress(rt.lulu.obj, trial); trying(trial); });
    if (rt.disposed) return;
    mirrorOn(rt, true);
    for (const q of list) emit("clothes:try", { id: q.id, shop: rt.data.shop });
    rt.bubble(pick(LULU.tried), rt.lulu.obj, 2.2);
    const clerk = rt.byId.clerk;
    if (clerk) setTimeout(() => { if (!rt.disposed) rt.bubble(pick(R.look), clerk.p.obj, 2.4); }, 900);
    const mine = list.every(q => owns(q.id)), cost = priceFor(list), set = list.length > 1;
    let shownOff = false, a = "off";
    for (;;) {
        const acts = [mine ? ["keep", "👗 Keep it on"] : ["buy", `💳 Buy ${set ? "it all" : "it"} · ${fmt(cost)} 💰`], ...(shownOff || !others(rt) ? [] : [["show", "💃 Step out and show it"]]), ["off", "Take it off"]];
        const i = await rt.choose("Lulu", set ? `${(looksOf(rt.data.shop).find(l => l.pieces.length === list.length && list.every(q => l.pieces.includes(q.id))) || { name: "The whole outfit" }).name}${mine ? " — all mine already." : ""}` : `${list[0].name}${mine ? " — it's mine already." : ` · ${list[0].brand}`}`, acts.map(q => q[1]), { emoji: "🪞" });
        if (rt.disposed) return;
        a = (acts[i] || acts[acts.length - 1])[0];
        if (a !== "show") break;
        shownOff = true; await showOff(rt);
        if (rt.disposed) return;
    }
    if (a === "keep") { trying(null); wear(trial, "fitting"); rt.bubble(pick(LULU.changed), rt.lulu.obj, 2); await outOfFitting(rt); return; }
    if (shownOff && !await intoFitting(rt)) return;
    // take it off (back into what she wore) — then, for a buy, off to the counter with it on the hanger
    await changeAnim(rt, () => { dress(rt.lulu.obj); trying(null); });
    await outOfFitting(rt);
    if (a === "buy") return buyAtCounter(rt, list, false, trial);
}

/** Buy at the counter: walk up, the saleswoman rings it up (the coins tick down), hands over the bag. */
async function buyAtCounter(rt, what, offerWear = true, putOn = null) {
    const all = [].concat(what).filter(Boolean); if (!all.length || rt.disposed) return; const list = all.filter(q => !owns(q.id)), cost = priceFor(all);
    let p = list[0] || all[0]; if (all.length > 1) p = { ...p, price: cost };          // (a whole look: one bag, one price, what she owns not charged again)
    const R = shopOf(rt.data.shop), clerk = rt.byId.clerk;
    await walkPath(rt, COUNTER.x + 0.3, COUNTER.z + 0.15, 6);
    if (rt.disposed) return;
    rt.faceTo = { x: COUNTER.x, z: COUNTER.z - 2 };
    if (!list.length) { if (clerk) rt.bubble(pick(R.owned), clerk.p.obj, 2.6); return; }
    let r;
    if (list.length === 1 && isLimited(p.id)) {
        // 👜 a numbered piece: the server holds her number → the coins → confirmed (limited.js)
        if (!hasAccount()) { if (clerk) rt.bubble(LIMITED_LINES.account, clerk.p.obj, 3.4); return; }
        if (clerk) rt.bubble(LIMITED_LINES.checking, clerk.p.obj, 1.6);
        r = await buyLimited(p);
        if (rt.disposed) return;
        if (!r.ok && r.why !== "poor") {
            sfx.deny();
            if (clerk) rt.bubble(LIMITED_LINES[r.why] || LIMITED_LINES.offline, clerk.p.obj, 3.2);
            return;
        }
    } else if (list.length > 1) { r = canPay(cost, "clothes") ? { ok: true } : { ok: false, why: "poor" }; for (const q of list) if (r.ok) r = buyClothes(q, { owned: owns, give: addOwned }); }
    else r = buyClothes(list[0], { owned: owns, give: addOwned });
    if (!r.ok) {
        sfx.deny();
        if (clerk) rt.bubble(pick(R.poor), clerk.p.obj, 3);
        setTimeout(() => { if (!rt.disposed) rt.bubble(pick(LULU.poor), rt.lulu.obj, 2.4); }, 1200);
        return;
    }
    S.spent = (S.spent | 0) + p.price; S.bought = (S.bought | 0) + list.length;
    rt.data.bought = (rt.data.bought | 0) + 1; kit.till();
    if (clerk && clerk.p.act) clerk.p.act("thanks");
    await handOver(rt, p);
    if (rt.disposed) return;
    if (r.n && clerk) { rt.bubble(`No. ${r.n} of ${r.total || (limitedTag(p.id) || {}).total || ""}. It's yours. Forever. Don't lose it.`.replace(" of .", "."), clerk.p.obj, 3); await rt.wait(1.6); if (rt.disposed) return; }
    if (clerk) rt.bubble(pick(R.bought), clerk.p.obj, 2.8);
    rt.bubble(pick(LULU.bought), rt.lulu.obj, 2.2);
    const want = putOn || (offerWear ? withOn(current(), all) : null);
    if (!want) return;
    const i = await rt.choose("Lulu", "Put it on now?", ["👗 Put it on", "👜 Keep it in the bag"], { emoji: "🛍️" });
    if (i !== 0 || rt.disposed) return;
    if (!await intoFitting(rt)) return;
    rt.luluHold(null);
    await changeAnim(rt, () => wear(want, "fitting"));
    if (rt.disposed) return;
    mirrorOn(rt, true);
    rt.bubble(pick(LULU.changed), rt.lulu.obj, 2);
    await rt.wait(1.1);
    await outOfFitting(rt);
}

/** The bag crosses the counter (0.6 s) and the coins count down above the till. */
function handOver(rt, p) {
    const bagM = rt.own(new THREE.MeshStandardMaterial({ color: shopOf(rt.data.shop).trim, roughness: 0.7 }));
    const bag = new THREE.Group();
    const body = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.28, 0.32, 0.12)), bagM);
    const tissue = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.22, 0.08, 0.08)), rt.own(new THREE.MeshStandardMaterial({ color: p.color })));
    tissue.position.y = 0.19; bag.add(body, tissue);
    const clerk = rt.byId.clerk, L = rt.lulu.obj;
    const from = clerk ? clerk.p.obj.position.clone().add(new THREE.Vector3(0.25, 1.05, 0.35)) : new THREE.Vector3(COUNTER.x, 1.1, COUNTER.z - 0.5);
    bag.position.copy(from);
    rt.add(bag);
    if (clerk) clerk.pose = { point: true };
    const till = new THREE.Vector3(COUNTER.x + 0.8, 1.6, -D / 2 + 0.6);
    let t = 0, shown = p.price, last = -1;
    sfx.coin();
    return rt.runMode({
        update(r, dt, P) {
            t += dt;
            if (P.confirm || P.back || ctx.skipping) t = Math.max(t, 0.9);
            const k = Math.min(1, t / 0.9), e = k * k * (3 - 2 * k);
            const to = new THREE.Vector3(L.position.x + 0.2, 0.95, L.position.z + 0.15);
            bag.position.lerpVectors(from, to, e);
            bag.position.y += Math.sin(e * Math.PI) * 0.25;
            // the price ticks down over the till (a bubble that counts: 150 → 0)
            const left = Math.max(0, Math.round(p.price * (1 - Math.min(1, t / 0.7))));
            if (left !== last && (left === 0 || Math.abs(left - shown) >= Math.max(1, p.price / 6))) {
                shown = left; last = left;
                r.bubble(left ? `−${fmt(p.price - left)} 💰` : `−${fmt(p.price)} 💰 ✓`, till, left ? 0.3 : 1.4, { yOff: 0 });
                if (left) sfx.click();
            }
            if (t >= 0.9) {
                bag.removeFromParent();
                const held = r.luluHold(bag.clone(), { y: -0.62, z: 0.06 });
                if (held) held.rotation.set(0, 0, 0);
                if (clerk) clerk.pose = {};
                r.burst({ x: L.position.x, y: 1.3, z: L.position.z }, ["#FFD54F", "#FF80AB", "#FFFFFF"], 10, 1.4, 0.04);
                sfx.coin();
                return true;
            }
            return false;
        },
    });
}

async function counterTalk(rt) {
    const R = shopOf(rt.data.shop), clerk = rt.byId.clerk;
    if (clerk) rt.bubble(pick(R.hello), clerk.p.obj, 3.2);
}
/** The fitting room on its own: a twirl in what she has on (and the mirror). */
async function fittingRoom(rt) {
    if (!await intoFitting(rt)) return;
    mirrorOn(rt, true);
    await changeAnim(rt, () => {});
    rt.bubble(pick(LULU.tried), rt.lulu.obj, 2);
    await rt.wait(1.2);
    await outOfFitting(rt);
}

export const SHOP_DEF = defineInterior({
    id: "clothesShop", name: "the clothing shop", short: "the shop", emoji: "👗", title: "👗 THE CLOTHING SHOP", model: "clothes_roomkit",
    tagline: "", models: ["npcWoman", "npcMan", "luluPerson"], light: "indoor",
    cam: { dist: 7.6, height: 5.6, lookY: 0.8, clampX: 2.6 }, walkSpeed: 3.5,
    build, tick,
    // 👯 another player in here changes: she turns once on her own spot, with the sparkle, and at the middle of it she has it on (the same moment as her own screen's: stage.js › changeAnim)
    mateChange(rt, m, put) { if (m.spin) { m.spin.put = put; return true; } m.spin = { t: 0, put, y: m.person.obj.rotation.y }; return true; },
    mate(rt, person, bits, dt, m) {
        const q = m.spin; if (!q) return; const o = person.obj; q.t += dt; const k = Math.min(1, q.t / 0.7); if (k >= 0.5 && q.put) { const f = q.put; q.put = null; f(); rt.burst({ x: o.position.x, y: 1.2, z: o.position.z + 0.3 }, ["#FFFFFF", "#FFD1E8", "#FFE082"], 12, 1.4, 0.04); }
        o.rotation.y = q.y + k * Math.PI * 2; if (k >= 1 && !q.put) m.spin = null;
    },
    dispose(rt) { trying(null); if (cardOpen()) closeCard(true); if (rt) mirrorOn(rt, false); },
});

// ── the doors in town (✋ — warmed on the way up: a soft cut) ─────────────
const inTown = () => !!(ctx.town && ctx.town.active);
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
function canWalkIn() {
    if (!inTown() || ctx.state !== "footRun" || !ctx.interiors) return false;
    if (!SHOPS[ctx.town.id]) return false;
    const party = !!(ctx.party && ctx.party.active), roam = party && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
    if (party && !roam) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return true;
}
const OUT = { at: null, t: 0 };
function doorPos() {
    if (!canWalkIn()) return null;
    const sp = ctx.town.spot("clothes"), p = herPos();
    if (!sp || !p) return null;
    if (OUT.at && ctx.time < OUT.t && Math.hypot(p.x - OUT.at.x, p.z - OUT.at.z) < 4) return null;
    const d = Math.hypot(sp.x - p.x, sp.z - p.z);
    if (d < 24 && ctx.interiors.clothesShop && ctx.interiors.clothesShop.warm) ctx.interiors.clothesShop.warm();
    return d < 30 ? sp : null;      // (with its axes: the ✋ reaches across the shopfront — ci/doors)
}
/** Dress the room as one shop (a town id or "jfk"). */
export function nameShop(id) {
    SHOP = SHOPS[id] ? id : "lakewood";
    const R = shopOf(SHOP);
    SHOP_DEF.title = R.title; SHOP_DEF.name = R.name; SHOP_DEF.tagline = R.tagline;
    if (ctx.interiors.clothesShop) ctx.interiors.clothesShop.name = R.name;
}
/** Walk in through a town's door (✋ at the shopfront). */
export function enterShop() {
    const sp = inTown() && ctx.town.spot("clothes");
    if (!sp || !ctx.interiors.clothesShop || kit.shutSay("clothes")) return false;
    nameShop(ctx.town.id);
    const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {});
    const dr = { id: "clothes", s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 });
    emit("shops:open", { place: "clothes", town: ctx.town.id });
    const exit = () => { setState("footRun", { resume: "interior", door: dr }); OUT.at = { x: sp.x, z: sp.z }; OUT.t = ctx.time + 8; };
    return ctx.interiors.clothesShop.enter({ exit, door: "clothes", from: "foot" });
}
/** Straight in (tests / a door another feature owns — the JFK store asks for one): opts.exit() when she leaves. */
export function enterAs(id, opts = {}) {
    if (!ctx.interiors.clothesShop) return false;
    nameShop(id);
    if (PIECES.some(p => p.shop === id && isLimited(p.id))) refreshStock().catch(() => { });     // (the shelf's numbers)
    return ctx.interiors.clothesShop.enter(Object.assign({ from: "foot" }, opts));
}
export function addDoors() {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ pos: () => doorPos(), r: 2.4, door: true, walkIn: { id: "clothesShop" }, short: "CLOTHES", label: () => { const n = shopOf(inTown() ? ctx.town.id : "lakewood").name.toUpperCase(); return kit.open("clothes") ? `👗 GO INTO ${n}` : `👗 ${n} — ${kit.closedLine("clothes")}`; }, act: () => enterShop() });
}

on("clothes:stock", () => { if (cardOpen()) repaint(); });     // (the world's numbers arrived while the card is up)

export const shopDebug = { shopNow: () => SHOP, lastChange, inCubicle, CUBICLE, browse, browseLooks, tryOn, withOn, priceFor, looksOf, buyAtCounter, fittingRoom, FIT, COUNTER, doorPos, canWalkIn, setCurtain, SLOTS, clean };
