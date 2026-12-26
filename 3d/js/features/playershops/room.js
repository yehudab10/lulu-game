// features/playershops/room.js — 🏪 INSIDE HER SHOP (the interiors engine; realestate's dollhouse rooms): the shop floor
// with four shelf units (24 slots, 3 × 2 each), the counter by the door (OPENING SOON — only real players will buy, stage
// 2), and the back room: her boxes (the stockroom), the oven when it's a baking kind, the desk with the keys.
//   ✋ a shelf unit → a slot → a box from the back room → a price inside the band  (by hand, slot by slot)
//   ✋ the oven    → an ingredients box → the baking game (3 beats; ⭐ per beat hit) → 4 baked, 1–3 ⭐
//   ✋ the keys    → hand them back (a lease: the deposit back) / sell the building (two presses)
// A friend in a party walks in to LOOK (her shelves as she stocked them; nothing to buy yet).
import * as THREE from "three";
import { ctx, css, setState, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { input } from "../../input.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { rooms, W, D } from "../realestate/rooms.js";
import { SHARED } from "../together/rooms.js";
import { GOODS, KINDS, SHELF, BAKE, LEASE, SELL_FEE, SALES, HEARING, APPEAL } from "./data.js";
import { dress, layGoods, layBoxes, oven, till, clerkTick, undress, lookOf, recallRoom } from "./look.js";      // 🎨🎞️ ci/shops2: how it looks + moves

let API = null;
export function bindRoom(api) { API = api; }
const fmt = n => Math.round(n).toLocaleString("en-US");
/** What's inside right now: { f (the front), id, mode: "owner" | "visit", friend } */
export const ROOM = { cur: null, bakeAuto: null, last: null };
/** More business in her shop, from another feature (ci/ipo's auditor): fn(rt, { owner, id, at }) runs at the end of a build. */
export const ROOM_HOOKS = [];

export const SHOP_DEF = defineInterior({
    id: "playershop", name: "her shop", short: "the shop", emoji: "🏪",
    title: "🏪 HER SHOP", tagline: "opening soon",
    model: "homesKit", models: ["npcWoman", "npcMan"], music: "../story-relax.mp3",
    light: "indoor", cam: { dist: 6.4, height: 5.0, lookY: 0.8, clampX: 2.2 }, walkSpeed: 3.5,
    build, tick,
});
SHARED.playershop = () => (ROOM.cur ? ROOM.cur.id : null);      // (features/together: the owner + friends looking round share the room)

/** In through her (or a friend's) shop door. */
export function enterShop(f, mode, friend = null) {
    if (!ctx.interiors || !ctx.interiors.playershop || !ctx.foot) return false;
    const sh = mode === "owner" ? API.S.shops[f.id] : null;
    const k = KINDS[(sh || friend || {}).kind] || KINDS.kugel;
    SHOP_DEF.name = mode === "owner" ? sh.name : (friend.shopName || `${friend.name}'s ${k.name}`);
    SHOP_DEF.title = `${k.emoji} ${SHOP_DEF.name.toUpperCase()}`;
    ROOM.cur = { f, id: f.id, mode, friend };
    const n = ctx.world.road.nearest(f.ap.x, f.ap.z, ctx.car.s, {});
    const door = { id: "playershop", s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    const exit = () => {
        if (ROOM.cur && ROOM.cur.mode === "owner" && API && API.SVR && API.SVR.SV.on) API.SVR.counter(ROOM.cur.id, true);
        ROOM.cur = null;
        undress();
        if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door });
        backOut(f);
    };
    return ctx.interiors.playershop.enter({ exit, door: "playershop", from: "foot" });
}
function backOut(f) {
    const p = ctx.foot && ctx.foot.pos;
    if (!p) return;
    setTimeout(() => {
        try {
            p.set(f.ap.x, 0.05, f.ap.z);
            if (ctx.foot.obj) { ctx.foot.obj.position.copy(p); ctx.foot.obj.rotation.set(0, Math.atan2(f.nx, f.nz), 0); }
            if (ctx.cam && ctx.cam.snap) ctx.cam.snap();
        } catch (e) { /* */ }
    }, 0);
}
const shelfOf = () => {
    const c = ROOM.cur;
    if (!c) return [];
    if (c.mode === "owner") { const sh = API.S.shops[c.id]; return sh ? sh.shelf : []; }
    return (c.friend && c.friend.shelf) || [];
};

// ── the room ─────────────────────────────────────────────────────────────────────────────────────────────────────
// four shelf units on the shop floor: [x, z, ry] (room 0's centre is cx[0]); each holds 3 columns × 2 shelves
// (shops2: + two back to back as an island in the middle — 36 spots)
const UNITS = [[-2.0, -D / 2 + 0.35, 0], [0.0, -D / 2 + 0.35, 0], [-W / 2 + 0.35, -0.3, Math.PI / 2], [-W / 2 + 0.35, 1.5, Math.PI / 2],
    [-0.9, 1.0, 0], [-0.9, 0.5, Math.PI]];
const LEVELS = [0.62, 1.22];
function build(rt) {
    const c = ROOM.cur, owner = c && c.mode === "owner";
    ROOM.bought = 0;
    const sh = owner ? API.S.shops[c.id] : null;
    const kind = KINDS[(sh || (c && c.friend) || {}).kind] || KINDS.kugel;
    const V = rt.data.V = { slots: [], unitAt: [], stockObjs: [], key: "" };
    rt.root.visible = false;            // (the kit's own default room: hidden — the dollhouse rooms below are the shop)
    const kindId = (sh || (c && c.friend) || {}).kind || "kugel", LK = lookOf(kindId, sh || (c && c.friend));
    const B = rooms(rt, 2, { floors: [LK.floor, "#A1887F"], walls: [LK.wall, LK.back], door: 0, doorDx: 1.6 });
    const [SF, BR] = B.cx;
    V.B = B; V.SF = SF;
    // the shelf units (a frame + two boards each)
    UNITS.forEach(([ux, uz, ry], k) => {
        const x = SF + ux, z = uz;
        const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; rt.add(g);
        const wood = B.mat("#8D6E63");
        for (const sx of [-0.68, 0.68]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.05, 1.8, 0.42)), wood); m.position.set(sx, 0.9, 0); g.add(m); }
        for (const y of [0.05, ...LEVELS, 1.78]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.4, 0.04, 0.42)), wood); m.position.set(0, y, 0); g.add(m); }
        const back = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.4, 1.8, 0.02)), B.mat("#BCAAA4")); back.position.set(0, 0.9, -0.2); g.add(back);
        V.unitAt.push(g);
        const sw = Math.abs(Math.cos(ry)) > 0.5;
        B.col("unit" + k, x - (sw ? 0.72 : 0.24), x + (sw ? 0.72 : 0.24), z - (sw ? 0.24 : 0.72), z + (sw ? 0.24 : 0.72));
        const hx = x + Math.sin(ry) * 0.9, hz = z + Math.cos(ry) * 0.9;
        const shop = c && c.mode === "shop";
        rt.hot({ id: "shelf:" + k, x: hx, z: hz, r: 1.1, label: () => (owner ? `🧺 Stock shelf ${k + 1}` : shop ? `🛍️ Shop shelf ${k + 1}` : `👀 Look at shelf ${k + 1}`), action: r => (owner ? shelfMenu(r, k) : shop ? buyMenu(r, k) : lookShelf(r, k)) });
    });
    // the counter by the door + the OPENING SOON card
    B.box(1.6, 0.95, 0.6, "#6D4C41", SF + 1.6, 0.475, 0.2);
    B.col("counter", SF + 0.8, SF + 2.4, -0.1, 0.5);
    const live = !!(API && API.SVR && API.SVR.SV.on);
    const card = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.9, 0.42)), rt.own(new THREE.MeshBasicMaterial({ map: rt.own(cardTex(live ? ["OPEN", "real players only"] : ["OPENING SOON", "only real players buy"], kind.color)), toneMapped: false })));
    card.position.set(SF + 1.6, 1.18, 0.51); rt.add(card);
    rt.hot({ id: "counter", x: SF + 1.6, z: 1.1, r: 1.1, label: () => (c && c.mode === "shop" ? "🛎️ Rate the shop at the counter" : owner && API.orders ? `🛎️ Take orders at the counter${API.orders.cur ? " (1 on)" : ""}` : "🛎️ Look at the counter"), action: r => (c && c.mode === "shop" ? counterMenu(r) : owner && API.orders ? API.orders.counterOrders(r) : r.say("Lulu", owner
        ? (live ? pick(["Open for business! Only REAL players buy here. While I'm out, what sells goes into the till — it comes to my phone.", "The till's ready. Real customers only. No pretend ones."])
            : pick(["Opening soon! Only REAL players can buy here — no pretend customers. When the shop opens for real, they'll pay at this counter.", "The till is empty. Tidy. Ready. Like me."]))
        : `${c && c.friend ? c.friend.name : "Your friend"}'s shop isn't open yet. Only real players will buy here, once it opens. Looking is free!`, { emoji: "💁‍♀️" })) });
    // 📦 shops2 stage 4: her wholesale boxes, for another shop owner (only when she has some on offer)
    if (c && c.mode === "shop" && c.friend && c.friend.ws && c.friend.ws.length) {
        B.box(0.6, 0.45, 0.5, "#C8A165", SF + 2.7, 0.225, 1.6); B.col("wscrate", SF + 2.4, SF + 3.0, 1.35, 1.85);
        rt.hot({ id: "wholesale", x: SF + 2.2, z: 1.9, r: 1.0, label: () => `📦 Wholesale boxes (${(c.friend.ws || []).length})`, action: wsBuy });
    }
    // the back room: her boxes, the oven (baking kinds), the desk + keys
    rt.hot({ id: "stock", x: BR - 1.6, z: -0.8, r: 1.3, label: () => `📦 Look in the back room (${owner && sh ? sh.stock.length : 0} ${+(owner && sh ? sh.stock.length : 0) === 1 ? "box" : "boxes"})`, action: r => (owner ? stockList(r) : r.say("Lulu", "The back room's private. Even friends don't see the back room. Especially friends.", { emoji: "💁‍♀️" })) });
    if (kind.bake) {
        B.col("oven", BR + 1.4, BR + 2.4, -D / 2, -D / 2 + 0.85);
        rt.hot({ id: "oven", x: BR + 1.9, z: -D / 2 + 1.5, r: 1.1, label: "🔥 Bake in the oven", action: r => (owner ? bakeMenu(r) : r.say("Lulu", "Don't touch the oven. It's her oven. It has feelings.", { emoji: "💁‍♀️" })) });
    }
    B.put("Desk", BR + 0.6, 1.4, Math.PI, 1.6, 0.8);
    // 🎨 ci/shops2: the kind's own props, the look, the goods as models, the till, the oven, the shutter
    dress(rt, kindId, B, SF, BR, sh, { owner, units: V.unitAt, levels: LEVELS, room: c ? "ps:" + String(c.id).replace(/^shop:/, "").replace(/^(midwood|lakewood):/, (m, t) => t[0] + ":") : null });      // (≤ 24 chars: the relay note keeps 24)
    recallRoom();
    // 🧑‍💼 Mrs. Zissel minds the counter when she's hired (she walks to the shelves and back)
    if ((owner && sh && sh.clerk) || (c && c.friend && c.friend.clerk && !c.friend.at)) {
        V.clerk = rt.person("clerk", "npcWoman", { x: SF + 1.6, z: -0.5, ry: 0 }, { faceLulu: false, collide: false, name: "Mrs. Zissel", colors: { Shirt: "#5C6BC0" } });
    }
    if (owner) rt.hot({ id: "keys", x: BR + 0.6, z: 0.4, r: 1.1, label: "🔑 Take the keys", action: keysMenu });
    // (additive, ci/ipo: another feature's business in her shop — the auditor at her counter — `ctx.playershops.addRoomHook`)
    for (const f of ROOM_HOOKS) { try { f(rt, { owner, id: c && c.id, at: { x: SF + 1.6, z: 1.1 } }); } catch (e) { console.error("[playershops] room hook", e); } }
    refreshShelves(rt, true);
    refreshStock(rt, true);
    rt.lulu.obj.position.set(B.doorX, 0, D / 2 - 0.9);
    rt.lulu.obj.rotation.y = Math.PI;
}
function cardTex(lines, color) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 240;
    const g = c.getContext("2d");
    g.fillStyle = "#FFFDF7"; g.fillRect(0, 0, 512, 240); g.strokeStyle = color; g.lineWidth = 12; g.strokeRect(6, 6, 500, 228);
    g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 62px sans-serif"; g.fillText(lines[0], 256, 96);
    g.fillStyle = "#555"; g.font = "bold 30px sans-serif"; g.fillText(lines[1], 256, 176);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// goods on the shelves: small models, one instanced mesh per good (look.js — ci/shops2)
function refreshShelves(rt, force = false) { layGoods(shelfOf(), force); }
function refreshStock(rt, force = false) {
    const c = ROOM.cur, sh = c && c.mode === "owner" ? API.S.shops[c.id] : null;
    layBoxes(sh ? sh.stock.length : 0);
}
function tick(rt, dt) {
    refreshShelves(rt); refreshStock(rt);
    if (rt.data.V && rt.data.V.clerk) clerkTick(rt.data.V.clerk, dt || 0);
    // (she's in her own shop: she's at the counter — a visitor can tip her; the relay's mark lasts 90 s, pinged every 60)
    const c = ROOM.cur;
    if (c && c.mode === "owner" && API && API.SVR && API.SVR.SV.on) {
        const V = rt.data.V;
        V.ping = (V.ping == null ? 60 : V.ping) + (dt || 0);         // (the first tick pings at once; then once a minute — NOT `|| 60`: 0 is a real value)
        if (V.ping >= 60) { V.ping = 0; V.pings = (V.pings || 0) + 1; API.SVR.counter(c.id); }
    }
}

// ── owner: shelving by hand ──────────────────────────────────────────────────────────────────────────────────────
const say = (rt, t) => rt.say("Lulu", t, { emoji: "💁‍♀️" });
const slotLine = (x, i) => (x ? `${i + 1}. ${GOODS[x.g].emoji} ${GOODS[x.g].name} ×${x.n} · ${fmt(x.price)} ${x.stars ? " " + "⭐".repeat(x.stars) : ""} 💰` : `${i + 1}. (empty)`);
async function shelfMenu(rt, k) {
    const c = ROOM.cur, sh = API.S.shops[c.id];
    if (!sh) return;
    const idx = [0, 1, 2, 3, 4, 5].map(j => k * 6 + j);
    const i = await rt.choose("Shelf " + (k + 1), "Which spot?", idx.map(s => slotLine(sh.shelf[s], s - k * 6)).concat(["‹ Back"]));
    if (i < 0 || i >= 6) return;
    const slot = idx[i], cur = sh.shelf[slot];
    if (cur) {
        const j = await rt.choose("Shelf " + (k + 1), slotLine(cur, i), ["➕ Add more from the back", "💲 Change the price", "↩️ Take it off the shelf", "‹ Back"]);
        if (j === 0) return addTo(rt, slot, cur);
        if (j === 1) return pricePick(rt, slot, cur.g, cur.stars).then(p => { if (p && sh.shelf[slot] === cur) { cur.price = p; saveSoon(); if (API.SVR) API.SVR.dirty(c.id); } });     // (the new price goes out like any other change: customers went on paying the old one)
        if (j === 2) { if (!API.unshelve(c.id, slot)) await say(rt, "The back room's full. No room to put it back."); }
        return;
    }
    return addTo(rt, slot, null);
}
async function addTo(rt, slot, cur) {
    const c = ROOM.cur, sh = API.S.shops[c.id];
    const opts = sh.stock.map((x, k) => ({ x, k })).filter(({ x }) => !x.ing && (!cur || (x.g === cur.g && (x.stars || 0) === (cur.stars || 0))));
    if (!opts.length) { await say(rt, sh.stock.some(x => x.ing) ? "Only ingredients back there. Bake first — the oven's in the back." : cur ? "No more of that in the back room." : "The back room's empty. The 📦 Wholesale Depot at any rest area sells boxes. Bring the car round and I'll carry them in."); return; }
    const i = await rt.choose("The back room", "What goes on the shelf?", opts.map(({ x }) => `${GOODS[x.g].emoji} ${GOODS[x.g].name} ×${x.n}${x.stars ? " " + "⭐".repeat(x.stars) : ""}`).concat(["‹ Back"]));
    if (i < 0 || i >= opts.length) return;
    const it = opts[i].x;
    const p = cur ? cur.price : await pricePick(rt, slot, it.g, it.stars);
    if (!p) return;
    if (!API.shelve(c.id, sh.stock.indexOf(it), slot, p)) await say(rt, `It won't fit. ${SHELF.perSlot} to a spot — I'm not running a jenga shop.`);
    else if (rt.lulu && rt.lulu.act) rt.lulu.act("place");
}
async function pricePick(rt, slot, g, stars) {
    const town = ROOM.cur && ROOM.cur.f && ROOM.cur.f.town;
    const [lo, hi] = API.band(g, stars, town);
    const steps = [...new Set([lo, Math.round(lo + (hi - lo) / 3), Math.round(lo + 2 * (hi - lo) / 3), hi])];
    // 🧾 Midwood: Marxdani's People's Price Ceiling caps the top — one row to take it to Courtroom 2B (never a pop-up)
    const ceil = API.ceilingOn && API.ceilingOn(town), HR = API.HR;
    const appeal = ceil && HR && !HR.struck() ? (HR.filed() ? "⚖️ (your appeal is on the docket — Courtroom 2B)" : HEARING.file) : null;
    const rows = steps.map(p => `🏷️ ${p} 💰`).concat(appeal ? [appeal] : [], ["‹ Back"]);
    const i = await rt.choose("The price tag", `${GOODS[g].emoji} ${GOODS[g].name}: the town allows ${lo}–${hi} coins each.${ceil ? " (The People's Price Ceiling: nothing over 1½ × cost in Midwood.)" : ""}`, rows);
    if (appeal && i === steps.length) {
        if (HR.filed()) { await say(rt, "It's on the docket. Courtroom 2B, the Midwood courthouse. I should go argue."); return 0; }
        const wait = HR.fileBlock();
        // (ci/freedom: the clerk's "try again in N days" — hurry it with a fee or an envelope: hearing.js › hurry)
        if (wait) { const A = APPEAL, co = { emoji: A.emoji, color: A.color }; await HR.hurry({ say: l => say(rt, l), choose: (q, o) => rt.choose(A.who, q, o, co), clerk: l => rt.say(A.who, l, co) }); return 0; }
        if (HR.file()) await rt.say("Lulu", HEARING.filed, { emoji: "💁‍♀️" });
        return 0;
    }
    return i >= 0 && i < steps.length ? steps[i] : 0;
}
async function lookShelf(rt, k) {
    const shelf = shelfOf(), idx = [0, 1, 2, 3, 4, 5].map(j => k * 6 + j);
    const rows = idx.map((s, i) => shelf[s] ? `${i + 1}. ${GOODS[shelf[s].g].emoji} ${GOODS[shelf[s].g].name} ×${shelf[s].n}` : null).filter(Boolean);
    await rt.say("Shelf " + (k + 1), rows.length ? rows.join(" · ") + ". Nothing's for sale yet — opening soon." : "Empty. She hasn't stocked this one yet.", { emoji: "🧺" });
}
async function stockList(rt) {
    const sh = API.S.shops[ROOM.cur.id];
    const rows = sh.stock.map(x => `${GOODS[x.g].emoji} ${x.ing ? "ingredients: " : ""}${GOODS[x.g].name}${x.ing ? "" : " ×" + x.n}${x.stars ? " " + "⭐".repeat(x.stars) : ""}`);
    const line = rows.length ? `${rows.length} box${rows.length === 1 ? "" : "es"}: ${rows.slice(0, 8).join(", ")}${rows.length > 8 ? "…" : ""}` : "Empty. Feldman's Wholesale Depot at any rest area. Bring the car.";
    // 📦 shops2 stage 4: wholesale to other players' shops (the relay) — boxes from here, a price inside cost × 1.1–1.3
    const W = wsCfg();
    if (!W) { await rt.say("The back room", line, { emoji: "📦" }); return; }
    sh.ws = sh.ws || [];
    const opts = ["‹ Back", `📦 Offer a box wholesale (${sh.ws.length}/${W.slots} on offer)`].concat(sh.ws.length ? ["↩️ Take a wholesale box back"] : []);
    const i = await rt.choose("📦 The back room", line, opts);
    if (i === 1) return wsOffer(rt, sh);
    if (i === 2) return wsTakeBack(rt, sh);
}
const wsCfg = () => (API.SVR && API.SVR.SV.on && API.SVR.SV.cfg && API.SVR.SV.cfg.ws) || null;
async function wsOffer(rt, sh) {
    const W = wsCfg(); if (!W) return;
    if (sh.ws.length >= W.slots) { await say(rt, `${W.slots} boxes on offer is the most. Other shops have to buy something first.`); return; }
    const opts = sh.stock.map((x, k) => ({ x, k })).filter(({ x }) => !x.ing && x.n > 0);
    if (!opts.length) { await say(rt, "Nothing to offer — only ingredients back here, or nothing at all."); return; }
    const i = await rt.choose("📦 Wholesale", "Which box goes on offer to other shops?", opts.map(({ x }) => `${GOODS[x.g].emoji} ${GOODS[x.g].name} ×${Math.min(W.perBox, x.n)}${x.stars ? " " + "⭐".repeat(x.stars) : ""}`).concat(["‹ Back"]));
    if (i < 0 || i >= opts.length) return;
    const it = opts[i].x, c = GOODS[it.g].cost, lo = Math.ceil(c * W.min), hi = Math.floor(c * W.max);
    const steps = [...new Set([lo, Math.round((lo + hi) / 2), hi])];
    const j = await rt.choose("📦 Wholesale", `${GOODS[it.g].name}: the town allows ${lo}–${hi} a piece wholesale (it cost ${c}). Other shop owners buy the whole box.`, steps.map(p => `🏷️ ${p} 💰 a piece`).concat(["‹ Back"]));
    if (j < 0 || j >= steps.length) return;
    await API.SVR.settleNow(ROOM.cur.id, sh);           // (a box sold a moment ago doesn't go back on offer)
    if (!sh.stock.includes(it)) return;
    const n = Math.min(W.perBox, it.n), free = [0, 1, 2, 3].find(s => !sh.ws.some(b => b.s === s));
    const box = { s: free, g: it.g, n, p: steps[j], st: it.stars || 0 };
    const r = await API.SVR.wsell(ROOM.cur.id, sh.ws.concat([box]).map(b => ({ s: b.s, g: b.g, n: b.n, p: b.p, st: b.st })));
    if (!r || !r.ok) { await say(rt, "The town's computer said no. Try again in a moment."); return; }
    it.n -= n; if (it.n <= 0) sh.stock.splice(sh.stock.indexOf(it), 1);
    sh.ws.push(box); saveSoon();
    await say(rt, `On offer: ${n} ${GOODS[it.g].name} at ${steps[j]} each. Other shops can buy the box. The coins come to my till.`);
}
async function wsTakeBack(rt, sh) {
    const i = await rt.choose("📦 Wholesale", "Take which box back?", sh.ws.map(b => `${GOODS[b.g].emoji} ${GOODS[b.g].name} ×${b.n} · ${b.p} 💰`).concat(["‹ Back"]));
    if (i < 0 || i >= sh.ws.length) return;
    const b = sh.ws[i];
    await API.SVR.settleNow(ROOM.cur.id, sh);
    if (!sh.ws.includes(b)) { await say(rt, "Too late — another shop just bought that one. The coins are in my till."); return; }
    const rest = sh.ws.filter(x => x !== b);
    const r = await API.SVR.wsell(ROOM.cur.id, rest.map(x => ({ s: x.s, g: x.g, n: x.n, p: x.p, st: x.st })));
    if (!r || !r.ok) { await say(rt, "The town's computer is thinking. Try again in a moment."); return; }
    sh.ws = rest; sh.stock.push({ g: b.g, n: b.n, stars: b.st || 0, day: API.today(), ing: false }); saveSoon();
    await say(rt, "Back on my own shelf-to-be. Mine again.");
}
// 📦 a buyer (another shop owner) in someone's shop: her wholesale boxes, a whole box at a time, into the buyer's car
async function wsBuy(rt) {
    const c = ROOM.cur, list = (c.friend && c.friend.ws) || [];
    if (!list.length) { await rt.say("📦 Wholesale", "No boxes on offer right now.", { emoji: "📦" }); return; }
    const i = await rt.choose("📦 Wholesale", `${c.friend.name}'s boxes for other shops. You have ${fmt(wallet.coins)} coins.`, list.map(b => `${GOODS[b.g].emoji} ${GOODS[b.g].name} ×${b.n}${b.st ? " " + "⭐".repeat(b.st) : ""} — ${b.p} a piece = ${fmt(b.n * b.p)} 💰`).concat(["‹ Back"]));
    if (i < 0 || i >= list.length) return;
    const b = list[i], total = b.n * b.p;
    if (API.S.car.length >= API.carCap()) { await say(rt, "My car's full. Carry some boxes into my own shop first."); return; }
    if (wallet.coins < total) { await say(rt, `It's ${fmt(total)}. I have ${fmt(wallet.coins)}.`); return; }
    const j = await rt.choose("📦 Wholesale", `The whole box: ${b.n} ${GOODS[b.g].name} for ${fmt(total)} coins, into your car.`, [`✅ Buy the box — ${fmt(total)} 💰`, "‹ Not now"]);
    if (j !== 0) return;
    const r = await API.SVR.wbuy(c.id, b.s, b.p);
    if (!r || !r.ok) {
        const why = r && r.why;
        await say(rt, why === "kind" ? "Only a shop that sells these can buy them wholesale. My shop doesn't." : why === "spent" ? "That's all the wholesale I can buy today." : why === "soldout" ? "She's sold all the wholesale she can today." : why === "new" ? "Wholesale is for players who've been around a few days." : why === "gone" ? "Somebody just bought that box." : why === "price" ? "The price changed. Look again." : "The town's computer is thinking. Try again in a moment.");
        if (why === "gone") c.friend.ws = list.filter(x => x !== b);
        return;
    }
    if (!wallet.spend(r.total)) return;
    API.S.car.push({ g: r.g, n: r.n, stars: r.st || 0, day: API.today(), ing: false });
    c.friend.ws = list.filter(x => x !== b);
    saveSoon();
    emit("playershops:wholesale", { id: c.id, g: r.g, n: r.n, total: r.total });
    await say(rt, `${r.n} ${GOODS[r.g].name} in my car. Now to my own shop.`);
}
async function keysMenu(rt) {
    const c = ROOM.cur, sh = API.S.shops[c.id];
    if (!sh) return;
    const lease = sh.how === "lease";
    const law = lease ? API.leaseDay(String(c.id).split(":")[1]) : null;
    const line = lease ? `Leased from Mr. Gelbfish. ${law.n} a day you play${law.was != null ? ` (${law.was} before the ${law.do === "freeze" ? "freeze" : "change"})` : ""}.${sh.due ? " Today's is due." : ""} The permit: ${API.permitted(c.id) ? "stamped ✅" : "not yet — City Hall's Permits window"}.`
        : `Yours. The whole building. The permit: ${API.permitted(c.id) ? "stamped ✅" : "not yet — City Hall's Permits window"}.`;
    const back = lease ? sh.deposit || 0 : Math.round((sh.price || 0) * (1 - SELL_FEE));
    const live = !!(API.SVR && API.SVR.SV.on);
    const clerkRow = live ? (sh.clerk ? "🧑‍💼 Let Mrs. Zissel go (the shop closes when you're away)" : "🧑‍💼 Hire Mrs. Zissel, the clerk (10 % of what she sells)") : null;
    const improve = API.orders ? "🛠️ Improve the shop (upgrades, the look)" : null;
    const opts = [lease ? `🔑 Hand the keys back — ${fmt(back)} deposit back` : `💰 Sell the building — about ${fmt(back)} back`].concat(clerkRow ? [clerkRow] : [], improve ? [improve] : [], ["‹ Keep it"]);
    const i = await rt.choose("🔑 The keys", line + (live ? (sh.clerk ? " Mrs. Zissel minds the shop while you're out." : " Nobody minds the shop while you're out — it's closed then.") : ""), opts);
    if (improve && i === opts.indexOf(improve)) return API.orders.upgradesMenu(rt, c.id);
    if (clerkRow && i === 1) {
        const r = await API.SVR.clerk(c.id, !sh.clerk);
        if (r && r.ok) { sh.clerk = !!r.c; saveSoon(); await rt.say("Mrs. Zissel", sh.clerk ? "I'll mind it. I take ten percent. I don't do discounts. I don't do 'just looking'. I do RECEIPTS." : "Fine. FINE. Call me when you need me. You'll need me.", { emoji: "🧑‍💼" }); }
        else await say(rt, "The town's computer is thinking. Try again in a moment.");
        return;
    }
    if (i !== 0) return;
    const j = await rt.choose("🔑 The keys", lease ? "Close the shop? What's in it goes home in boxes." : "Sell it? What the bank's still owed comes off. What's in it goes home in boxes.", ["✅ Yes, close it", "✖ No"]);
    if (j !== 0) return;
    const got = API.release(c.id, lease ? "keys" : "sold");
    await say(rt, `Done. ${fmt(got)} coins back. Goodbye, little shop.`);
    rt.leave();
}

// ── buying in another player's shop (stage 2: the relay says yes first, then her coins move) ──
const GIFT_LINES = { cake: "Honey cake. Still warm-ish. A heart's worth of happy.", rugelach: "Rugelach! Flaky. Dangerous.", sushi: "Sushi from Lakewood. Brave. Delicious. Brave.",
    giftbox: "A gift box! For a friend. Or for her. She's a friend.", washToken: "A car-wash token. The car will be SO clean (once the car wash opens).", airFresh: "Pine-scented. The car smells like a forest now. A forest that drives." };
// (the shopkeeper's one line for a new face — golden rule 14: a cost said by a person, not a wall)
const STRANGER = "New face? Strangers pay a little extra here — {fee} on top, the town's rule. That's {all} in all.";
const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
/** The relay's answer to a buy → the stranger's offer to put to her, or null (ok / any other refusal / an OLDER relay's
 *  "new" without a fee: then the old "come back in a few days" line, exactly as before). Pure. */
export function strangerOffer(r, price, tip, coins) {
    if (!r || r.ok || r.why !== "new" || !(r.fee > 0)) return null;
    const all = price + (tip | 0) + r.fee;
    if (coins < all) return { fee: r.fee, all, short: `${fmt(price)} + ${fmt(r.fee)} for a new face is ${fmt(all)}. I have ${fmt(coins)}. Next time.` };
    return { fee: r.fee, all, line: fill(STRANGER, { fee: fmt(r.fee), all: fmt(all) }), yes: `✅ Pay ${fmt(all)} 💰` };
}
async function buyMenu(rt, k) {
    const c = ROOM.cur, shelf = shelfOf(), idx = [0, 1, 2, 3, 4, 5].map(j => k * 6 + j).filter(s => shelf[s]);
    if (!idx.length) { await rt.say("Shelf " + (k + 1), "Empty. She'll restock. Probably.", { emoji: "🧺" }); return; }
    const rows = idx.map(s => { const x = shelf[s]; return `${GOODS[x.g].emoji} ${GOODS[x.g].name}${x.stars ? " " + "⭐".repeat(x.stars) : ""} — ${fmt(x.price)} ${x.so ? " (sold out today)" : ` (${x.n} left)`} 💰`; });
    const i = await rt.choose("Shelf " + (k + 1), `${c.friend.name}'s shelf. You have ${fmt(wallet.coins)} coins.`, rows.concat(["‹ Back"]));
    if (i < 0 || i >= idx.length) return;
    const slot = idx[i], x = shelf[slot];
    if (x.so) { await rt.say("The shelf", "Sold out for today. Come back tomorrow!", { emoji: "🧺" }); return; }
    if (wallet.coins < x.price) { await say(rt, `It's ${fmt(x.price)}. I have ${fmt(wallet.coins)}. Next time.`); return; }
    const j = await rt.choose("The shelf", `${GOODS[x.g].emoji} ${GOODS[x.g].name} for ${fmt(x.price)} coins?`, [`✅ Buy it — ${fmt(x.price)} 💰`, "‹ Not now"]);
    if (j !== 0) return;
    let tip = 0;
    if (c.friend.at) {     // (the owner's at her counter: a tip goes straight to her — from HER coins, inside the day's caps)
        const opts = [0, 5, 10].filter(n => wallet.coins >= x.price + n);
        const k = await rt.choose(`🛎️ ${c.friend.name}`, `${c.friend.name} wraps it herself. A tip?`, opts.map(n => (n ? `💝 Tip ${n} 💰` : "No tip, thanks")));
        tip = k > 0 ? opts[k] : 0;
    }
    let r = await API.SVR.buy(c.id, slot, x.price, tip);
    // (ci/freedom, golden rule 14: a new face isn't turned away — the relay names a stranger's surcharge (to nobody, a sink); the
    //  shopkeeper says it in one line with the price and she says yes or no. An older relay answers "new" with no fee → the old line.)
    const so = strangerOffer(r, x.price, tip, wallet.coins);
    if (so) {
        if (so.short) { await say(rt, so.short); return; }
        const k = await rt.choose(`🛎️ ${c.friend.name}`, so.line, [so.yes, "‹ Not now"]);
        if (k !== 0) return;
        r = await API.SVR.buy(c.id, slot, x.price, tip, true);
    }
    if (!r || !r.ok) {
        const why = r && r.why;
        if (why === "price" && r.p) { x.price = r.p; await say(rt, `The price changed to ${fmt(r.p)}. Shops!`); return; }
        await say(rt, why === "new" ? "Shops only sell to players who've been around a few days. Come back soon!"
            : why === "spent" ? "The cashier, kindly: “That's your limit at the players' shops for today, hon — the town's rule. Tomorrow!”"
            : why === "buys" ? `A sign by the till: “${SALES.buysPerShop} per customer per day — the town's rule.” (Fairness. Apparently.)`
            : why === "soldout" ? "Sold out for today!"
            : why === "gone" ? "Somebody just bought the last one. Shopping is a contact sport."
            : why === "unminded" ? "Nobody's minding the shop right now. Come back when she's around."
            : "The till's stuck. Try again in a moment.");
        if (why === "soldout") x.so = true;
        if (why === "gone") { x.n = 0; shelf[slot] = null; }
        return;
    }
    if (!wallet.spend(r.p)) return;
    till();
    if (rt.lulu && rt.lulu.act) rt.lulu.act("reach");
    x.n = r.left; if (x.n <= 0) shelf[slot] = null;
    ROOM.bought = (ROOM.bought || 0) + 1;
    const item = GOODS[r.g] && GOODS[r.g].item;
    if (item && ctx.houseitems && ctx.houseitems.add) ctx.houseitems.add(item, "shop:" + c.friend.name, false);
    emit("playershops:bought", { id: c.id, g: r.g, p: r.p });
    emit("stat", { id: "shopBuys", n: 1 });
    saveSoon();
    await say(rt, item ? `${GOODS[r.g].emoji} Mine! It's in my bag.` : GIFT_LINES[r.g] || "Bought!");
}
async function counterMenu(rt) {
    const c = ROOM.cur;
    const opts = [ROOM.bought ? "👍 Leave a thumbs up" : "👍 (buy something first)", "🚩 Report this shop's name", "‹ Never mind"];
    const who = c.friend.at ? `${c.friend.name} is at the counter herself!` : c.friend.clerk ? "Mrs. Zissel, the clerk, minds the counter. She does not smile. It's not personal." : `A bell, a note: "ring for service (I'm out)".`;
    const i = await rt.choose("🛎️ The counter", `${c.friend.name}'s shop. ${c.friend.thumbs || 0} 👍 so far. ${who}`, opts);
    if (i === 0 && ROOM.bought) { const ok = await API.SVR.thumb(c.id); await say(rt, ok ? "👍 Done. She'll see it." : "Already did that today."); }
    else if (i === 1) { await API.SVR.report(c.id); await say(rt, "Reported. If enough people agree, the name goes back to plain."); }
}

// ── the oven: the baking game ────────────────────────────────────────────────────────────────────────────────────
css("playershops-bake", `
.ps-bake { position: fixed; left: 50%; bottom: 20%; transform: translateX(-50%); width: min(440px, 88vw); background: rgba(43,27,46,.86); color: #fff;
  border-radius: 18px; padding: 14px 16px 16px; font: 700 17px var(--font, sans-serif); text-align: center; z-index: 60; touch-action: none; }
.ps-bake .bar { position: relative; height: 26px; margin: 12px 0 6px; background: #5D4037; border-radius: 13px; overflow: hidden; }
.ps-bake .zone { position: absolute; top: 0; bottom: 0; background: #43A047; }
.ps-bake .mark { position: absolute; top: -2px; width: 6px; height: 30px; background: #FFE082; border-radius: 3px; }
.ps-bake .beats { letter-spacing: 6px; font-size: 22px; }
`);
const STEPS = ["Mix it", "Into the oven", "Out — golden"];
/** One bake: 3 beats; press when the marker is in the green. → stars 1–3 */
function bakeGame(rt) {
    if (ROOM.bakeAuto != null) return Promise.resolve(ROOM.bakeAuto);
    return new Promise(res => {
        const el = document.createElement("div"); el.className = "ps-bake";
        el.innerHTML = `<div class="t"></div><div class="bar"><div class="zone"></div><div class="mark"></div></div><div class="beats"></div><small>Tap / ✕ when it's in the green</small>`;
        document.body.appendChild(el);
        let step = 0, hits = 0, t = 0, last = performance.now(), done = false, zone = [0.4, 0.6], run = 0, still = -1e9;      // run: seconds really played · still: when the game last stood still
        const setStep = () => { const w = 0.22 - step * 0.04, c = 0.2 + Math.random() * (0.6 - w); zone = [c, c + w]; el.querySelector(".zone").style.cssText = `left:${zone[0] * 100}%;width:${w * 100}%`; el.querySelector(".t").textContent = `🔥 ${STEPS[step]}`; el.querySelector(".beats").textContent = "⭐".repeat(hits) + "·".repeat(BAKE.steps - step); };
        setStep();
        const press = () => {
            if (done || ctx.paused) return;
            const x = (Math.sin(t) + 1) / 2;
            if (x >= zone[0] && x <= zone[1]) hits++;
            step++;
            if (step >= BAKE.steps) finish(); else setStep();
        };
        const finish = () => { done = true; el.removeEventListener("pointerdown", press); el.remove(); res(Math.max(1, hits)); };
        el.addEventListener("pointerdown", press);
        if (rt) rt.onGone(() => { done = true; el.remove(); });      // (taken out of the shop in the middle: the panel lay on the title for half a minute)
        const loop = now => {
            if (done) return;
            const dt = Math.min(0.05, (now - last) / 1000); last = now;
            if (ctx.paused) { still = now; requestAnimationFrame(loop); return; }      // (☰ or a phone call in the middle: the oven went on without her, one ⭐)
            run += dt; t += dt * (2.2 + step * 0.7);
            el.querySelector(".mark").style.left = `calc(${((Math.sin(t) + 1) / 2) * 100}% - 3px)`;
            const pr = input.pressed || {};
            if ((pr.confirm || pr.interact || pr.jump) && now - still > 250) press();
            if (run > BAKE.secs) { while (!done && step < BAKE.steps) { step++; } finish(); }
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    });
}
async function bakeMenu(rt) {
    const c = ROOM.cur, sh = API.S.shops[c.id];
    const ing = sh.stock.map((x, k) => ({ x, k })).filter(({ x }) => x.ing);
    if (!ing.length) { await say(rt, "No ingredients. Feldman's Wholesale Depot sells them — one box bakes four."); return; }
    const i = await rt.choose("🔥 The oven", "Bake what?", ing.map(({ x }) => `${GOODS[x.g].emoji} ${GOODS[x.g].name} (makes ${BAKE.perBatch})`).concat(["‹ Back"]));
    if (i < 0 || i >= ing.length) return;
    if (rt.lulu && rt.lulu.act) rt.lulu.act("reach");
    oven(true);
    const stars = await bakeGame(rt);
    oven(false);
    API.bakeDone(c.id, ing[i].k, stars);
    ROOM.last = { stars };
    await say(rt, ["Edible. Technically. ⭐", "Not bad at all! ⭐⭐", "PERFECT. Bubbe would weep. ⭐⭐⭐"][Math.max(0, Math.min(2, stars - 1))]);
}
export { W, D };
