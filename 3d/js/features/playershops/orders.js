// features/playershops/orders.js — 📋 ORDERS FROM THE WORLD (ci/shops2 stage 3; the owner 2026-11-29: "more potential to
// earn in different ways"; plan approved as "Yes approved for all that"). The shelves stay REAL-PLAYERS-ONLY; the world
// places ORDERS a shopkeeper fulfils herself, with her own stock, her hands and her car:
//   💍 catering — the Avenue M Ballroom's wedding evenings, the shul's kiddush (to the kiddush room's SIDE DOOR before
//      Shabbos — never inside), the yeshiva's lunch (weekdays) · 🚪 standing orders from households (homes' lived-in
//      doors) · ⏱️ special orders ("6 rugelach in 25 minutes") · 🧺 the Friday stall / a seasonal market (neighbours'
//      pre-orders, collected at her stall outside the shop).
// The loop: accept (📱 💼 Jobs › Shop orders, or her counter) → ✋ LOAD IT at her shop's door (the car parked nearby: the
// trays go into the car) → drive → ✋ DELIVER at the door → paid: units × cost × mult × her 👍 reputation + a fee. ONE order
// at a time; one objective chip + one beacon; deadlines in REAL minutes. Caps: once a venue a real day, perDay of the
// others (+1 each with a 🛎️ second counter), all orders together ≤ ORDERS.dayProfit of PROFIT a day. Never on Shabbos /
// Yom Tov / a fast; never in Dina's mode; offline (no server). 🛠️ Upgrades + the looks are sold at her keys (two presses).
// Service: ctx.playershops.orders { offers(), cur, accept(id), load(), deliver(), stallHand(), rep(), debug }.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import * as H from "../../hud.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { beacon, hideBeacon } from "../openworld/marks.js";
import { JOB_EXTRAS } from "../phone/apps.js";
import { chip, thin, slope } from "../earn/common.js";
import { hebrewOf, classify, isYomTov, DAYS } from "../seasons/calendar.js";
import { ORDERS, GOODS, KINDS, STOCKROOM } from "./data.js";
import { LOOKS } from "./look.js";
import { goodGeo } from "./models.js";

let API = null;          // index.js: { S, mine, fronts, frontById, carCap, log }
export function bindOrders(api) { API = api; }
const fmt = n => Math.round(n).toLocaleString("en-US");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/** Test knobs: { date (a Date / ISO — "now"), hour, holy, wedding, stall, carNear (true / false) }. */
export const OF = { force: {} };
const now = () => (OF.force.date ? new Date(OF.force.date) : new Date());
const hour = () => (OF.force.hour != null ? OF.force.hour : now().getHours() + now().getMinutes() / 60);
const dayKey = () => { const d = now(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const O = { chip: { el: null, text: "" }, stall: null, offersKey: "", offers: [] };
function st() {
    const S = API.S;
    const k = dayKey();
    if (!S.ord || S.ord.d !== k) S.ord = { d: k, done: {}, n: { standing: 0, special: 0, stall: 0 }, profit: 0, cur: S.ord && S.ord.cur ? S.ord.cur : null, repN: (S.ord && S.ord.repN) | 0 };
    return S.ord;
}
const live = () => !!(API && ctx.enabled && ctx.enabled("playershops") && ctx.G && ctx.G.mode !== "dina");
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || null;
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);

/** Shabbos, Yom Tov, a fast / a solemn day (and Friday from mid-afternoon: it's nearly Shabbos) → no orders. */
export function holy() {
    if (OF.force.holy != null) return !!OF.force.holy;
    const d = now(), wd = d.getDay();
    if (wd === 6 || (wd === 5 && hour() >= 15)) return true;
    try {
        const h = hebrewOf(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12));
        if (h) { if (isYomTov(h.m, h.d)) return true; if (classify(h.m, h.d, wd).some(id => DAYS[id] && (DAYS[id].kind === "fast" || DAYS[id].kind === "solemn"))) return true; }
    } catch (e) { /* no calendar */ }
    return false;
}
function seasonIds() { try { const d = now(), h = hebrewOf(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)); return h ? classify(h.m, h.d, d.getDay()) : []; } catch (e) { return []; } }
function whenOk(w) {
    const d = now(), wd = d.getDay(), hr = hour();
    if (w === "wedding") return OF.force.wedding != null ? !!OF.force.wedding : !!(ctx.family && ctx.family.avigail && ctx.family.avigail().hall === "wedding");
    if (w === "erevShabbos") return wd === 5 && hr < 15;
    if (w === "weekday") return wd >= 0 && wd <= 4 && hr >= 9 && hr < 14;
    return false;
}
function stallDay() {
    if (OF.force.stall != null) return !!OF.force.stall;
    const d = now();
    if (d.getDay() === 5 && hour() < ORDERS.stall.fridayBefore) return true;
    return seasonIds().some(id => ORDERS.stall.seasons.includes(id));
}

// ── what she has ─────────────────────────────────────────────────────────────────────────────────────────────────
const shops = () => Object.entries(API.S.shops).map(([id, s]) => Object.assign({ id }, s));
const myKinds = () => new Set(shops().map(s => s.kind));
/** Units of good g ready to sell (not ingredients) in a shop: { shelf, back }. */
function unitsIn(sh, g) {
    let back = 0, shelf = 0;
    for (const x of sh.stock || []) if (!x.ing && x.g === g) back += x.n | 0;
    for (const x of sh.shelf || []) if (x && x.g === g) shelf += x.n | 0;
    return { back, shelf, all: back + shelf };
}
/** The shop of hers with the most of good g (in `town` if given). */
function bestShop(g, town = null) {
    let best = null, bn = -1;
    for (const s of shops()) { if (town && s.town !== town) continue; if (!KINDS[s.kind].goods.includes(g)) continue; const n = unitsIn(API.S.shops[s.id], g).all; if (n > bn) { bn = n; best = s; } }
    return best ? { id: best.id, n: bn, town: best.town } : null;
}
/** Of her kinds that can do it (`kinds` null = any), the good she has most of → { g, have }. */
function bestGood(kinds) {
    let best = null;
    for (const s of shops()) {
        if (kinds && !kinds.includes(s.kind)) continue;
        for (const g of KINDS[s.kind].goods) { const n = unitsIn(API.S.shops[s.id], g).all; if (!best || n > best.have) best = { g, have: n }; }
    }
    return best;
}
const hasSign = () => shops().some(s => s.up && s.up.sign);
const counters = () => shops().filter(s => s.up && s.up.counter).length;
const capOf = type => (ORDERS[type].perDay || 1) + (type === "standing" || type === "special" ? counters() : 0);
/** ⭐ Reputation: 👍 on her shops (the relay's count) + orders delivered on time → a pay multiplier. */
export function rep() {
    const score = shops().reduce((n, s) => n + ((API.S.shops[s.id].thumbs | 0)), 0) + (st().repN | 0);
    const R = ORDERS.rep; let i = 0;
    for (let k = 0; k < R.steps.length; k++) if (score >= R.steps[k]) i = k;
    return { score, step: i, mult: R.mult[i], next: R.steps[i + 1] != null ? R.steps[i + 1] : null };
}
/** Can she take orders for `town` (a shop there, or 🪧 a bigger sign)? */
const servesTown = town => shops().some(s => s.town === town) || hasSign();

// ── the offers (today's, for where she is) ───────────────────────────────────────────────────────────────────────
const FAMS = ["Goldberg", "Gross", "Katz", "Weiss", "Blum", "Rosen", "Lerner", "Klein", "Friedman", "Schwartz"];
const plural = n => (/(s|z|x|sh|ch)$/i.test(n) ? n + "es" : n + "s");
function doorsHere() { try { return (ctx.homes && ctx.homes.doors ? ctx.homes.doors() : []) || []; } catch (e) { return []; } }
function venueAt(V, town) {
    const T = V.towns[town];
    if (!T || !inTown() || townId() !== town || !ctx.town.spot) return null;
    const sp = ctx.town.spot(T.spot);
    if (!sp) return null;
    return { x: sp.x + (sp.ux || 0) * T.along, z: sp.z + (sp.uz || 0) * T.along };
}
/** Today's open offers: [{ id, type, emoji, title, line, g, n, town, to?, mins }] */
export function offers() {
    if (!live() || holy() || !shops().length) return [];
    const L = st(), out = [];
    // 💍 catering
    for (const [vid, V] of Object.entries(ORDERS.catering)) {
        if (L.done[vid] || !whenOk(V.when)) continue;
        const kinds = V.kinds.filter(k => myKinds().has(k));
        if (!kinds.length) continue;
        const town = Object.keys(V.towns).find(t => servesTown(t));
        if (!town) continue;
        const bg = bestGood(kinds); if (!bg) continue;
        out.push({ id: "cat:" + vid, type: "catering", venue: vid, emoji: V.emoji, title: `Catering: ${V.name}`, line: V.ask, g: bg.g, n: V.n[0] + (hash(vid + L.d) % (V.n[1] - V.n[0] + 1)), town, mins: V.mins });
    }
    // 🚪 standing + ⏱️ special: doors in the town she's in
    const tw = townId();
    if (tw && servesTown(tw)) {
        const doors = doorsHere();
        const bg = bestGood(null);
        if (doors.length && bg) {
            for (const type of ["standing", "special"]) {
                // (no wall — ci/limits: past capOf a day the orders keep coming, the margin thinner each time: pay › thin)
                const left = capOf(type) - (L.n[type] | 0);
                for (let k = 0; k < 2; k++) {
                    const dr = doors[(hash(type + k + L.d + (L.n[type] | 0)) % doors.length)];
                    if (!dr || out.some(o => o.door === dr.id)) continue;
                    const fam = FAMS[hash(dr.id) % FAMS.length], C = ORDERS[type];
                    const n = type === "standing" ? C.n : C.n[0] + (hash(dr.id + L.d) % (C.n[1] - C.n[0] + 1));
                    const mins = type === "standing" ? C.mins : C.mins[0] + (hash(dr.id + "m" + L.d) % (C.mins[1] - C.mins[0] + 1));
                    const line = pickBy(C.lines, dr.id + L.d).replace("{fam}", "the " + plural(fam)).replace("{good}", GOODS[bg.g].name).replace("{n}", n).replace("{m}", mins) + (left - k <= 0 ? " " + ORDERS.haggle : "");
                    out.push({ id: `${type}:${dr.id}`, type, emoji: type === "standing" ? "🚪" : "⏱️", title: type === "standing" ? `The ${plural(fam)}' usual` : `${n} ${GOODS[bg.g].name} for the ${plural(fam)}`, line, g: bg.g, n, town: tw, to: { x: dr.ap.x, z: dr.ap.z }, door: dr.id, mins });
                }
            }
        }
        // 🧺 the stall: outside her own shop in this town
        if (stallDay() && !(L.n.stall | 0)) {
            const mine = shops().find(s => s.town === tw);
            const bg2 = mine && bestGood([mine.kind]);
            if (mine && bg2) out.push({ id: "stall:" + mine.id, type: "stall", emoji: "🧺", title: seasonIds().length && !(now().getDay() === 5) ? "The holiday market stall" : "The Friday stall", line: `${ORDERS.stall.pick} neighbors pre-ordered ${ORDERS.stall.n} ${GOODS[bg2.g].name} between them. They'll collect at your stall outside the shop.`, g: bg2.g, n: ORDERS.stall.n, town: tw, shop: mine.id, mins: 40 });
        }
    }
    return out;
}
function hash(s) { let h = 2166136261; s = String(s); for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0); }
const pickBy = (a, seed) => a[hash(seed) % a.length];

// ── one order at a time ──────────────────────────────────────────────────────────────────────────────────────────
/** Take an offer. → "" | why not */
export function accept(id) {
    const L = st();
    if (L.cur) return "You've already got an order on. One at a time — you only have two hands. And one car.";
    const o = offers().find(x => x.id === id);
    if (!o) return "That order's gone.";
    const shop = o.shop ? { id: o.shop } : bestShop(o.g, servesTownShop(o.town));
    const have = shop ? unitsIn(API.S.shops[shop.id], o.g).all : 0;
    if (!shop || have < o.n) return `It needs ${o.n} ${GOODS[o.g].name} — your best shop has ${have}. ${GOODS[o.g].baked ? "Bake some first." : "Feldman's depot first."}`;
    L.cur = Object.assign({}, o, { shop: shop.id, at: Date.now(), due: Date.now() + o.mins * 60000, loaded: false });
    if (o.type === "standing" || o.type === "special") L.n[o.type] = (L.n[o.type] | 0) + 1;
    if (o.type === "stall") L.n.stall = 1;
    if (o.type === "catering") L.done[o.venue] = true;
    saveSoon();
    API.log("order", { id, n: o.n, g: o.g });
    emit("playershops:order", { phase: "accept", type: o.type, id });
    return "";
}
const servesTownShop = town => (shops().some(s => s.town === town) ? town : null);
const curO = () => (API ? st().cur : null);
const shopFront = c => { try { return API.frontById(c.shop); } catch (e) { return null; } };
const carNear = (x, z) => { if (OF.force.carNear != null) return !!OF.force.carNear; const pc = ctx.foot && ctx.foot.parkedCar; return !!(pc && Math.hypot(pc.x - x, pc.z - z) < ORDERS.loadReach); };
const trays = n => Math.max(1, Math.ceil(n / 6));
/** ✋ at her shop's door: the order's goods out of the shop into the car (or, for the stall, onto the stall). → "" | why */
export function load() {
    const c = curO(); if (!c || c.loaded) return "nothing to load";
    const sh = API.S.shops[c.shop]; if (!sh) return "no shop";
    if (unitsIn(sh, c.g).all < c.n) return "short";
    if (c.type !== "stall" && API.S.car.length + trays(c.n) > API.carCap()) return "car full";
    // take from the back room first, then the shelf
    let need = c.n;
    for (let k = sh.stock.length - 1; k >= 0 && need > 0; k--) { const x = sh.stock[k]; if (x.ing || x.g !== c.g) continue; const t = Math.min(need, x.n); x.n -= t; need -= t; if (x.n <= 0) sh.stock.splice(k, 1); }
    for (let s = 0; s < sh.shelf.length && need > 0; s++) { const x = sh.shelf[s]; if (!x || x.g !== c.g) continue; const t = Math.min(need, x.n); x.n -= t; need -= t; if (x.n <= 0) sh.shelf[s] = null; }
    if (c.type !== "stall") for (let k = 0; k < trays(c.n); k++) API.S.car.push({ g: c.g, n: 0, order: c.id, tray: true });
    c.loaded = true;
    if (API.dirty) API.dirty(c.shop);
    saveSoon();
    if (c.type === "stall") stallOpen(c);
    emit("playershops:order", { phase: "load", type: c.type, id: c.id });
    return "";
}
/** Pay for the current order (on time or late) and clear it. → coins paid */
function pay(c, late) {
    const L = st(), R = rep();
    const cost = c.n * GOODS[c.g].cost;
    const V = c.type === "catering" ? ORDERS.catering[c.venue] : ORDERS[c.type];
    let p = cost * V.mult * R.mult + V.fee;
    if (late) p = c.type === "special" ? p * ORDERS.special.late : cost + (p - cost) * ORDERS.late;
    // (ci/scandal, roadmap 67: she's in the paper → people keep away a while; the margin thins, the goods' cost always comes back)
    try { const k = ctx.scandal && ctx.scandal.shoppers ? ctx.scandal.shoppers() : 1; if (k < 1 && p > cost) p = cost + (p - cost) * Math.max(0, k); } catch (e) { /* */ }
    // (ci/adspend: her shop is on the screens of Times Square-ish → each order's margin is a little better; before the slope, so it bends with everything else)
    O.seen = 0; try { const k = ctx.adspend ? ctx.adspend.margin() : 1; if (k > 1 && p > cost) { O.seen = Math.round((p - cost) * (k - 1)); p += O.seen; } } catch (e) { /* */ }
    p = Math.round(p);
    // (no wall — ci/limits + golden rule 14 › More never makes less: a standing / special order past the day's capOf has a
    //  thinner margin, and all orders' profit past ORDERS.dayProfit keeps 0.8 a `unit` — earn's gentle slope, the thinner of
    //  the two, never under a coin; the town's had its kugel. She always gets back what the goods cost her.)
    const m = Math.max(0, p - cost);
    const byCount = c.type === "standing" || c.type === "special" ? thin((L.n[c.type] | 0) - 1, capOf(c.type)) : 1;
    const w = Math.max(L.pw | 0, L.profit | 0), F = x => slope(x, ORDERS.dayProfit, ORDERS.unit);
    const got = m > 0 ? Math.max(1, Math.round(m * Math.min(byCount, (F(w + m) - F(w)) / m))) : 0;      // (the thinner of the two, never both)
    L.pw = w + Math.round(m); p = cost + got;
    L.profit += got;
    if (!late) L.repN = (L.repN | 0) + 1;
    API.S.car = API.S.car.filter(b => b.order !== c.id);
    L.cur = null;
    saveSoon();
    addCoins(p, "shop:order");
    emit("playershops:order", { phase: "done", type: c.type, id: c.id, pay: p, profit: p - cost, late });
    emit("earn:job", { kind: "shopOrder", phase: "done", pay: p });
    emit("stat", { id: "shopOrders", n: 1 });
    hideBeacon("ps:order"); chip(O.chip, "ps:order", "📋", null);
    return p;
}
/** Room left today under the orders' profit cap — and booking profit made beside the orders UNDER THE SAME CAP
 *  (features/purpose's Imported shelf): → what fit (0 when the day is full). Client-side, like the rest of this file. */
export const profitRoom = () => (live() ? Math.max(0, ORDERS.dayProfit - st().profit) : 0);
export function bookProfit(n) { const t = Math.min(profitRoom(), Math.max(0, Math.round(n) || 0)); if (t > 0) { st().profit += t; saveSoon(); } return t; }
/** ✋ at the door: delivered. → coins (0 = not here / not loaded) */
export function deliver() {
    const c = curO(); if (!c || !c.loaded || c.type === "stall") return 0;
    const late = Date.now() > c.due;
    const V = c.type === "catering" ? ORDERS.catering[c.venue] : null;
    act("give");
    const p = pay(c, late);
    if (!ctx.skipping) H.toast(`${c.emoji} ${V ? V.done : late ? "Late — but they took it. Less than they promised." : pick(["Delivered! They pay at the door.", "Delivered. They counted. Twice. It's all there."])}${O.seen > 0 ? " They saw you on the big screens!" : ""} +${fmt(p)} 💰`, "gold", { prio: 3, key: "ps:order" });
    return p;
}
/** Give the order up (the goods stay in the car as boxes she can carry back in). */
export function cancel() {
    const c = curO(); if (!c) return false;
    API.S.car = API.S.car.filter(b => b.order !== c.id);
    if (c.loaded && c.type !== "stall") API.S.car.push({ g: c.g, n: c.n, day: API.today(), ing: false });
    st().cur = null; saveSoon();
    hideBeacon("ps:order"); chip(O.chip, "ps:order", "📋", null);
    stallClose();
    return true;
}
/** Where the current step happens: { x, z, what: "load" | "deliver" | "stall" } | null (not in that town). */
function target() {
    const c = curO(); if (!c) return null;
    if (!c.loaded || c.type === "stall") { const f = shopFront(c); return f && townId() === f.town ? { x: f.door.x, z: f.door.z, what: c.loaded ? "stall" : "load" } : null; }
    if (c.type === "catering") { const p = venueAt(ORDERS.catering[c.venue], c.town); return p ? Object.assign(p, { what: "deliver" }) : null; }
    return townId() === c.town ? { x: c.to.x, z: c.to.z, what: "deliver" } : null;
}

// ── 🧺 the stall: a table outside her shop + neighbours who come for their pre-orders ────────────────────────────
function stallOpen(c) {
    const f = shopFront(c); if (!f || !ctx.scene) return;
    stallClose();
    const g = new THREE.Group(); g.name = "PS_stall";
    const m = new THREE.MeshStandardMaterial({ color: "#8D6E63", roughness: 0.8 }), cl = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.9 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.7), cl); top.position.y = 0.78; g.add(top);
    for (const [x, z] of [[-0.72, -0.3], [0.72, -0.3], [-0.72, 0.3], [0.72, 0.3]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.05), m); l.position.set(x, 0.39, z); g.add(l); }
    // the pre-orders on the table: the good itself, as its little model (models.js)
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
    for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(goodGeo(c.g), gm); q.position.set(-0.55 + i * 0.36, 0.81, (i % 2) * 0.12 - 0.06); q.scale.setScalar(1.3); g.add(q); }
    const at = { x: f.door.x + f.nx * 2.2, z: f.door.z + f.nz * 2.2 };
    g.position.set(at.x, 0, at.z); g.rotation.y = Math.atan2(f.nx, f.nz);
    ctx.scene.add(g);
    O.stall = { g, at, f, left: ORDERS.stall.pick, who: null, names: ORDERS.stall.names.slice().sort(() => Math.random() - 0.5), t: 1.5 };
}
function stallClose() { const S = O.stall; if (!S) return; S.g.removeFromParent(); if (S.who) S.who.p.obj.removeFromParent(); for (const w of S.gone || []) w.p.obj.removeFromParent(); O.stall = null; }
function stallTick(dt) {
    const S = O.stall; if (!S) return;
    if (S.who) { S.who.p.update(dt, { walk: S.who.walk ? 1 : 0, talk: !S.who.walk }); }
    for (const w of S.gone || []) w.p.update(dt, { walk: 1 });
    if (S.who || S.left <= 0) return;
    if ((S.t -= dt) > 0) return;
    // the next neighbour walks up to the stall
    const name = S.names[(ORDERS.stall.pick - S.left) % S.names.length];
    const p = spawnPerson(Math.random() < 0.6 ? "npcWoman" : "npcMan");
    const from = { x: S.at.x + (S.f.ux || 1) * 9, z: S.at.z + (S.f.uz || 0) * 9 };
    const to = { x: S.at.x + S.f.nx * 0.9, z: S.at.z + S.f.nz * 0.9 };
    p.obj.position.set(from.x, 0, from.z); p.obj.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    ctx.scene.add(p.obj);
    S.who = { p, name, walk: true };
    if (ctx.anim) ctx.anim.to(p.obj.position, { x: to.x, z: to.z }, { dur: 3.2, ease: "inOut", key: "stallWalk", onDone: () => { if (S.who) { S.who.walk = false; p.obj.rotation.y = Math.atan2(S.at.x - to.x, S.at.z - to.z); } } });
    else { p.obj.position.set(to.x, 0, to.z); S.who.walk = false; }
}
/** ✋ at the stall: hand this neighbour her pre-order. → true when the stall's done (paid) */
export function stallHand() {
    const S = O.stall, c = curO();
    if (!S || !S.who || S.who.walk || !c) return false;
    act("give");
    const w = S.who; S.who = null; S.left--; S.t = 2.2;
    (S.gone = S.gone || []).push(w); w.walk = true;
    const away = { x: S.at.x - (S.f.ux || 1) * 12, z: S.at.z - (S.f.uz || 0) * 12 };
    w.p.obj.rotation.y = Math.atan2(away.x - w.p.obj.position.x, away.z - w.p.obj.position.z);
    if (ctx.anim) ctx.anim.to(w.p.obj.position, { x: away.x, z: away.z }, { dur: 4, key: "stallAway", onDone: () => { w.p.obj.removeFromParent(); if (S.gone) S.gone = S.gone.filter(x => x !== w); } });
    if (S.left > 0) { H.toast(`🧺 ${w.name} takes her order. ${S.left} to go.`, "", { key: "ps:stall" }); return false; }
    const p = pay(c, Date.now() > c.due);
    H.toast(`🧺 The last pre-order's collected. The stall's done for today! +${fmt(p)} 💰`, "gold", { prio: 3, key: "ps:order" });
    setTimeout(stallClose, 4500);
    return true;
}

// ── ✋ on foot + the chip + the beacon ─────────────────────────────────────────────────────────────────────────────
const near = (p, r) => { const q = herPos(); return !!(p && q && Math.hypot(p.x - q.x, p.z - q.z) < r); };
const orderSpot = {
    r: ORDERS.at + 0.5, short: "ORDER",
    pos() {
        const c = curO(); if (!c || !onFoot()) return null;
        if (O.stall && O.stall.who && !O.stall.who.walk) return near(O.stall.at, 2.6) ? O.stall.at : null;
        const t = target(); if (!t || t.what === "stall") return null;
        return near(t, ORDERS.at) ? t : null;
    },
    label() {
        const c = curO(); if (!c) return null;
        if (O.stall && O.stall.who && !O.stall.who.walk) { const n = O.stall.who.name.toUpperCase(); return `🧺 HAND OVER ${n}${/S$/.test(n) ? "'" : "'S"} ORDER`; }
        const t = target(); if (!t) return null;
        const V = c.type === "catering" ? ORDERS.catering[c.venue] : null;
        if (t.what === "load") return carNear(t.x, t.z) || c.type === "stall" ? `📦 ${c.type === "stall" ? "SET UP THE STALL" : "LOAD THE ORDER"} — ${c.n} ${GOODS[c.g].name}` : "📦 THE ORDER — park the car nearby first";
        return carNear(t.x, t.z) ? `${c.emoji} DELIVER — ${V && V.door ? V.door : (V ? V.short : "the order")}` : `${c.emoji} DELIVER — park nearby first (the trays are in the car)`;
    },
    act() {
        const c = curO(); if (!c) return;
        if (O.stall && O.stall.who && !O.stall.who.walk) { stallHand(); return; }
        const t = target(); if (!t) return;
        if (t.what === "load") {
            if (c.type !== "stall" && !carNear(t.x, t.z)) { say("Park the car closer first. The trays aren't walking anywhere."); return; }
            const why = load();
            if (why === "car full") say("The car's full. Carry some boxes in first.");
            else if (why === "short") say(`Not enough ${GOODS[c.g].name} left in the shop. Somebody bought some. Real customers!`);
            else if (!why) { act("place"); say(c.type === "stall" ? "Stall's up. Now we wait for the neighbors." : "Loaded! Don't brake hard."); }
            return;
        }
        if (!carNear(t.x, t.z)) { say("Park the car closer first. Those trays are heavy."); return; }
        deliver();
    },
};
const luluP = () => (ctx.foot && ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu) || null;
const act = n => { const L = luluP(); if (L && L.act) L.act(n); };
const say = t => { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, 2.8); };
const mins = ms => { const m = Math.ceil(ms / 60000); return m <= 0 ? "late" : `${m} min`; };
function chipTick() {
    const c = curO();
    if (!c || !live()) { chip(O.chip, "ps:order", "📋", null); hideBeacon("ps:order"); return; }
    const t = target(), left = c.due - Date.now();
    const V = c.type === "catering" ? ORDERS.catering[c.venue] : null;
    const where = !c.loaded ? "load it at your shop" : c.type === "stall" ? `${O.stall ? O.stall.left : 0} neighbors to go` : `→ ${V ? V.short : "their door"}`;
    const town = !t ? ` · drive to ${(c.loaded ? c.town : (shopFront(c) || {}).town || c.town) === "midwood" ? "Midwood" : "Lakewood"}` : "";
    chip(O.chip, "ps:order", c.emoji, `<b>${esc(c.title)}</b> · ${esc(where)}${town} · ${left > 0 ? "⏱️ " + mins(left) : "<b>late</b>"}`);
    if (t && t.what !== "stall") beacon("ps:order", t.x, t.z, "#8D6E63"); else hideBeacon("ps:order");
    if (Date.now() > c.due + c.mins * 60000 * (ORDERS.expire - 1) && c.type !== "stall") { cancel(); H.toast("📋 The order was called off — too late. The goods are back in your car.", "", { key: "ps:order" }); }
}
// 🍽️ the trays in her arms on her own screen: on foot, a loaded order, within 30 m of where it's going
function heldTick() {
    const c = curO(), L = luluP(), t = c && c.loaded && c.type !== "stall" && onFoot() ? target() : null;
    const want = !!(t && L && L.obj && near(t, 30));
    if (want && !O.held) {
        const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#B0BEC5", metalness: 0.4, roughness: 0.4 }), f = new THREE.MeshStandardMaterial({ color: "#D9A441", roughness: 0.7 });
        for (let i = 0; i < 2; i++) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.36), m); tr.position.set(0, 1.12 + i * 0.1, 0.32); g.add(tr); const k = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.3), f); k.position.set(0, 1.16 + i * 0.1, 0.32); g.add(k); }
        g.name = "PS_heldTrays"; L.obj.add(g); O.held = g;
    } else if (!want && O.held) { O.held.removeFromParent(); O.held = null; }
}
let tAcc = 0;
hook("hud", dt => {
    stallTick(dt || 0);
    try { heldTick(); } catch (e) { /* */ }
    if ((tAcc += dt || 0) < 0.5) return;
    tAcc = 0;
    try { chipTick(); } catch (e) { console.error("[playershops orders]", e); }
});
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(orderSpot); });
on("town:leave", () => { if (O.stall) { stallClose(); } });

// ── 📱 💼 Jobs › Shop orders + her counter ───────────────────────────────────────────────────────────────────────
const offerRow = o => {
    const sh = API ? bestShop(o.g) : null, have = sh ? sh.n : 0;
    return `<button class="btn lp-row ps-order" data-order="${esc(o.id)}"${have < o.n ? " disabled" : ""}><span class="lp-av" style="--c:#8D6E63">${o.emoji}</span>
        <span class="lp-tx"><b>${esc(o.title)}</b><small>${esc(o.n + " " + GOODS[o.g].name)} · ${o.mins} min${have < o.n ? ` · you have ${have}` : ""}</small></span><span class="lp-meta lp-go">${have < o.n ? "Need more" : "Take it"}</span></button>`;
};
JOB_EXTRAS.push({
    id: "playershops:orders",
    html() {
        if (!live() || !API || !Object.keys(API.S.shops).length) return "";
        const c = curO();
        if (c) return `<div class="lp-card lp-on"><span class="lp-av">${c.emoji}</span><span class="lp-tx"><b>Order: ${esc(c.title)}</b><small>${c.loaded ? "loaded" : "load it at your shop"} · ${mins(c.due - Date.now())} left</small></span></div>`;
        const list = offers();
        const R = rep();
        let h = `<p class="lp-fine">📋 Shop orders · ⭐ reputation ×${R.mult}${R.next != null ? ` (${R.score}/${R.next})` : ""}${holy() ? " · none today" : ""}</p>`;
        h += list.map(offerRow).join("");
        return h;
    },
    bind(el, api) {
        el.querySelectorAll(".ps-order").forEach(b => b.addEventListener("click", () => {
            const why = accept(b.dataset.order);
            api.close();
            const c = curO();
            H.toast(why ? `📋 ${why}` : `${c.emoji} Order taken. Load it at your shop's door — park nearby.`, "", { key: "ps:order" });
        }));
    },
});
/** Her counter (inside her shop): the orders she can take, and the one she's on. */
export async function counterOrders(rt) {
    const c = curO();
    if (c) {
        const i = await rt.choose("📋 The order", `${c.emoji} ${c.title}: ${c.n} ${GOODS[c.g].name}. ${c.loaded ? "Loaded." : "Load it at the door — park nearby."} ${mins(c.due - Date.now())} left.`, ["‹ Back", "✖ Call it off"]);
        if (i === 1) { const j = await rt.choose("📋 The order", "Call it off? Nobody pays for half an order.", ["✅ Yes, call it off", "‹ No"]); if (j === 0) cancel(); }
        return;
    }
    const list = offers();
    if (!list.length) { await rt.say("📋 Orders", holy() ? "No orders today. It's not a day for business." : "No orders right now. The phone will ring. Phones always ring.", { emoji: "📋" }); return; }
    const i = await rt.choose("📋 Orders", `⭐ Reputation ×${rep().mult}. Which one?`, list.map(o => `${o.emoji} ${o.title} — ${o.n} ${GOODS[o.g].name}, ${o.mins} min`).concat(["‹ Back"]));
    if (i < 0 || i >= list.length) return;
    await rt.say("📋 Order", list[i].line, { emoji: list[i].emoji });
    const j = await rt.choose("📋 Order", `${list[i].n} ${GOODS[list[i].g].name} in ${list[i].mins} ${+(list[i].mins) === 1 ? "minute" : "minutes"}.`, ["✅ Take it", "‹ Not this one"]);
    if (j !== 0) return;
    const why = accept(list[i].id);
    await rt.say("Lulu", why || "Done. Load it at the door — the car should be close.", { emoji: "💁‍♀️" });
}

// ── 🛠️ upgrades + the looks (at her keys; two presses each) ─────────────────────────────────────────────────────
export async function upgradesMenu(rt, id) {
    const sh = API.S.shops[id]; if (!sh) return;
    sh.up = sh.up || {};
    const U = ORDERS.upgrades, ups = Object.keys(U).filter(k => !sh.up[k]);
    const looks = (LOOKS[sh.kind] || []).map((L, k) => ({ L, k })).filter(x => x.k !== (sh.look | 0));
    const rows = ups.map(k => `${U[k].emoji} ${U[k].name} — ${fmt(U[k].cost)} 💰 (${U[k].blurb})`)
        .concat(looks.map(({ L, k }) => `🎨 The look: ${L.name} — ${(sh.looks || []).includes(k) || k === 0 ? "yours" : fmt(ORDERS.lookCost[k] || 0) + " 💰"}`), ["‹ Back"]);
    const i = await rt.choose("🛠️ The shop", `You have ${fmt(wallet.coins)} coins.`, rows);
    if (i < 0 || i >= rows.length - 1) return;
    if (i < ups.length) {
        const k = ups[i], cost = U[k].cost;
        const j = await rt.choose("🛠️ The shop", `${U[k].emoji} ${U[k].name}: ${U[k].blurb}. ${fmt(cost)} coins.`, [`✅ Buy it — ${fmt(cost)} 💰`, "‹ Not now"]);
        if (j !== 0) return;
        if (!wallet.spend(cost)) { await rt.say("Lulu", "Not enough coins. Yet.", { emoji: "💁‍♀️" }); return; }
        sh.up[k] = Date.now(); saveSoon();
        API.log("upgrade", { id, k }); emit("playershops:upgrade", { id, k });
        await rt.say("Lulu", { counter: "A second counter! Twice the counter. Same me.", sign: "A bigger sign. They can see it from Lakewood. Probably.", stockroom: "The back room goes all the way back now. Like a TARDIS. But kugel." }[k] || "Done!", { emoji: "💁‍♀️" });
        return;
    }
    const { L, k } = looks[i - ups.length];
    const owned = k === 0 || (sh.looks || []).includes(k), cost = owned ? 0 : (ORDERS.lookCost[k] || 0);
    if (cost) {
        const j = await rt.choose("🎨 The look", `${L.name}: walls, floor and the trim. ${fmt(cost)} coins, then it's yours to switch back and forth.`, [`✅ Buy it — ${fmt(cost)} 💰`, "‹ Not now"]);
        if (j !== 0) return;
        if (!wallet.spend(cost)) { await rt.say("Lulu", "Not enough coins. Yet.", { emoji: "💁‍♀️" }); return; }
        (sh.looks = sh.looks || []).push(k);
    }
    sh.look = k; saveSoon();
    emit("playershops:look", { id, look: L.id });
    await rt.say("Lulu", `${L.name}. It'll look like that next time I walk in.`, { emoji: "💁‍♀️" });
}
/** The back room's size (🛠️ a bigger back room doubles it). */
export const stockCap = sh => STOCKROOM * (sh && sh.up && sh.up.stockroom ? 2 : 1);

export const ordersApi = {
    offers, accept, load, deliver, cancel, stallHand, rep, holy, profitRoom, bookProfit,
    get cur() { const c = curO(); return c ? Object.assign({}, c) : null; },
    target, counterOrders, upgradesMenu, stockCap,
    debug: { OF, O, st, stallOpen, stallClose, unitsIn, bestShop },
};

// ── 🎭 golden rule 11: her order business, seen by the players near her (ctx.mp.showMine — puppets on her update) ──────
//   ps_tray    the trays she's carrying (an order loaded; on foot) · ps_stall   her stall outside the shop (+ its goods)
on("boot", () => {
    try {
        const M = models;
        if (!M.psTray) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#B0BEC5", metalness: 0.4, roughness: 0.4 }), f = new THREE.MeshStandardMaterial({ color: "#D9A441", roughness: 0.7 });
            for (let i = 0; i < 2; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.36), m); t.position.y = 1.35 + i * 0.12; g.add(t); const k = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.3), f); k.position.y = 1.39 + i * 0.12; g.add(k); }
            M.psTray = g; }
        if (!M.psStall) { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.9 }), l = new THREE.MeshStandardMaterial({ color: "#8D6E63" }), f = new THREE.MeshStandardMaterial({ color: "#D9A441" });
            const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.7), w); top.position.y = 0.78; g.add(top);
            for (const [x, z] of [[-0.72, -0.3], [0.72, -0.3], [-0.72, 0.3], [0.72, 0.3]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.05), l); q.position.set(x, 0.39, z); g.add(q); }
            for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.18), f); b.position.set(-0.5 + i * 0.33, 0.85, 0); g.add(b); }
            M.psStall = g; }
        if (!ctx.mp || !ctx.mp.showMine) return;
        ctx.mp.showMine("ps_tray", { model: "psTray", source: () => { const c = curO(), p = onFoot() ? ctx.foot.pos : null; return c && c.loaded && c.type !== "stall" && p ? [{ x: p.x, z: p.z, h: 0 }] : []; } });
        ctx.mp.showMine("ps_stall", { model: "psStall", source: () => { const S = O.stall; return S ? [{ x: S.at.x, z: S.at.z, h: S.g.rotation.y }] : []; } });
    } catch (e) { console.error("[playershops shown]", e); }
});
