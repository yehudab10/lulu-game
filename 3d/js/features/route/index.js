// ────────────────────────────────────────────────────────────────────────────
//  features/route — 🥤 A ROUTE OF HER OWN (roadmap 79 B, ci/route; plan 3d/docs/next/ci-route.md): vending machines she owns.
//
//   data.js    every number, name and line (+ THE SWITCH, `?route=0|1`)
//   rules.js   the arithmetic, PURE (the Node sim scripts/route-sim.mjs runs the same code): sales by the hour on the shared
//              clock, stale stock, jams, rent (cut / flat / favour) and the landlord's weekly look at it
//   model.js   the machines in the world: one baked cabinet, instanced (3 draws for all of them)
//
//  The loop: 🧰 Mottel Pushkin by Glatt Mahal's loading dock ("I'm getting out of the business") sells a dented machine or a new
//  one + cases of stock into her car → at a SPOT (the hospital, the precinct, City Hall, the courthouse, the yeshiva's coffee
//  room, Glatt Mahal's front, the Gelt Street Exchange) ✋ ASK ABOUT A SPOT → a person says yes (and names the rent) or no →
//  the machine stands there → it sells while she's anywhere (worked out when she comes back) → ✋ MY MACHINE: collect, refill,
//  whack a jam, the price, take it away. 📱 💬 Messages › 🥤 My route: the ledger (read-only: the work is in the world).
//  Golden rule 5: coins come only from NPC customers buying her stock (addCoins "route"); no caps (rule 14) — see rules.js.
//  Solo save only (friends don't see her machines in this pass). Nothing in Dina's mode.
//  ctx.route = { on, S, settleAll(), thieves: { targets(), rob(id) }, cart, debug }. cart.js = 🌭 the food cart (slice 3). Events route:buy / place / collect / refill /
//  jam / raise / rob. Stats routeMachines, routeCollects, routeCoins.
// ────────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, hook, emit, css } from "../../core/ctx.js";
import { store, saveSoon, wallet, shared } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { MINIVAN } from "../cars/data.js";
import { SWITCH, MACHINES, STOCK, PRICE, SPOTS, REGULARS, HOUR_MS, MOTTEL, LINES, SHLOIMY, TRUNK, HELPER, PITCH } from "./data.js";
import { SKINS } from "../../car.js";
import * as R from "./rules.js";
import { makeMachines } from "./model.js";
import { cartInit, mottelOps, mottelDo, cartDebug } from "./cart.js";
import { CART } from "./data.js";
import { solidProps, along } from "../town/props.js";

export const S = store("route", { machines: [], loose: [], car: 0, next: 1, ledger: [] });
if (!Array.isArray(S.machines)) S.machines = [];
if (!Array.isArray(S.loose)) S.loose = [];
if (!Array.isArray(S.ledger)) S.ledger = [];
if (!S.bought || typeof S.bought !== "object") S.bought = {};
/** 😤 Is Big Shloimy's machine at this spot (town:spot)? His route — until she buys him out of it. */
export function rivalAt(key) { return SHLOIMY.spots.includes(String(key).split(":")[1]) && !S.bought[key]; }
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || !!G.dina || /^dina/.test(ctx.state || ""); };
export const live = () => SWITCH.on && !dina();
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || "";
const now = () => { try { if (ctx.worldClock && ctx.worldClock.now) return ctx.worldClock.now(); } catch (e) { /* */ } return Date.now(); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const herPos = () => (ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.pos) || null;
const fmt = n => Math.round(n).toLocaleString("en-US");
const spotOf = key => String(key || "").split(":")[1] || "";
const townOf = key => String(key || "").split(":")[0] || "";
const holyNow = () => { try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); if (d) return !!(d.shabbos || d.yomtov); } catch (e) { /* */ } return null; };
/** The clock the machines sell on: the world's hour (daytime.js) + Shabbos (the calendar for "now", the guess for the past). */
export const ENV = {
    force: {},
    hourAt(ms) { if (ENV.force.hour != null) return ENV.force.hour; const D = ctx.daytime; return D ? D.hourOf(D.worldClockAt(ms)) : (((ms / HOUR_MS) + 7.3) % 24); },
    holyAt(ms) { if (ENV.force.holy != null) return ENV.force.holy; const h = Math.abs(ms - now()) < HOUR_MS * 2 ? holyNow() : null; return h != null ? h : R.holyGuess(ms); },
};
function log(text) { S.ledger.unshift({ t: Date.now(), text }); if (S.ledger.length > 30) S.ledger.length = 30; saveSoon(); }
const share = m => R.lobbyShare(S.machines.filter(o => o.spot === m.spot).length);

/** Work out every machine up to now (pure arithmetic; called when she comes near, opens the 📱 row, or talks to one). */
export function settleAll() {
    const t = now();
    helperWork(t);
    const standing = S.machines.filter(m => m.spot);      // (in the order she put them up: her first machines are the ones she knows by heart)
    for (const m of S.machines) {
        if (!m.spot) continue;
        if (m.off) { m.at = t; continue; }
        const goose = !!(ctx.animals && ctx.animals.guards && ctx.animals.guards("machine", m.id));      // (nobody touches the box; one customer in six thinks better of it)
        const o = R.settle(m, spotOf(m.spot), t, Object.assign({ noTheft: !!thieves.own || goose }, ENV), share(m) * (goose ? 0.85 : 1), R.regularsOf(standing.indexOf(m)));
        if (o.robbed) { log(`🦹 Someone jimmied the box at ${placeName(m)} · −${fmt(o.robbed)}`); emit("route:rob", { id: m.id, n: o.robbed }); }
        if (o.gum) log(`${SHLOIMY.emoji} ${SHLOIMY.gummed} (${placeName(m)})`);
        if (o.jammed) { log(`${SPOTS[spotOf(m.spot)].emoji} Jammed at ${placeName(m)}.`); emit("route:jam", { id: m.id }); }
        if (o.stale) log(`${SPOTS[spotOf(m.spot)].emoji} ${LINES.stale(o.stale)} (${placeName(m)})`);
        if (R.unplugged(m)) { m.off = true; log(LINES.unplug(SPOTS[spotOf(m.spot)].who, fmt(m.owed))); }
    }
    saveSoon();
}
const standingAt = m => S.machines.filter(o => o.spot).indexOf(m);
const TOWN_NAME = { lakewood: "Lakewood", midwood: "Midwood", manhattan: "Gelt Street" };

// ── 🧑‍🔧 the helper (slice 4): does the rounds every evening on the shared clock (rules.js › helperWalk, worked out when she
// comes back like the machines), runs the cart at lunch where she holds a permit; keeps the till until she turns up ──
const HE = { emoji: HELPER.emoji, color: "#00695C" };
function helperWork(t) {
    const H = S.helper;
    if (!H || H.quit) return;
    const list = S.machines.filter(m => m.spot && !m.off).map(m => ({ m, spotId: spotOf(m.spot), share: share(m) }));
    const P = H.cart && PITCH[H.cart] && S.cart && S.cart.permit && S.cart.permit[H.cart] ? PITCH[H.cart] : null;
    const r = R.helperWalk(H, list, t, Object.assign({ noTheft: !!thieves.own }, ENV), P);
    if (r.rounds) log(`${HELPER.emoji} ${H.name} did ${r.rounds} round${r.rounds === 1 ? "" : "s"}${r.lunches ? ` + ${r.lunches} lunch${r.lunches === 1 ? "" : "es"}` : ""}${r.cases ? ` · ${r.cases} case${r.cases === 1 ? "" : "s"} from the dock` : ""}`);
    if (r.robbed) log(`🦹 Someone jimmied a box on ${H.name}'s round · −${fmt(r.robbed)}`);
    if (r.vanished != null) log(`${HELPER.emoji} ${HELPER.vanished(H.name, fmt(r.vanished))}`);
    else if (r.quit) log(`${HELPER.emoji} ${HELPER.quit(H.name)}`);
    if (r.rounds || r.quit) emit("route:helper", { rounds: r.rounds, quit: !!r.quit });
}
/** She turns up (her machine, the cart, Mottel's dock): the till is hers; the books may give him away. */
export async function turnUp() {
    const H = S.helper;
    if (!H) return;
    helperWork(now());
    if (H.quit) { await say(H.vanished ? MOTTEL.name : H.name, H.vanished ? HELPER.vanished(H.name, fmt(H.vanished)) : HELPER.quit(H.name), H.vanished ? MO : HE); S.helper = null; saveSoon(); return; }
    const u = R.turnUp(H, now());
    if (u.till > 0) { addCoins(u.till, "route"); log(`${HELPER.emoji} ${HELPER.till(H.name, fmt(u.till))}`); herSay(`+${fmt(u.till)} · ${H.name}'s till`, 2); }
    emit("route:turnup", { till: u.till, caught: u.caught });
    if (u.caught) {
        const i = await choose(`${HELPER.emoji} ${H.name}`, HELPER.short(H.name, fmt(u.short)), ["Warn him", "Fire him", "Call it in"], HE);
        if (i === 1) { await say(H.name, HELPER.fired(H.name), HE); log(`${HELPER.emoji} Fired ${H.name} (${fmt(u.short)} short)`); S.helper = null; }
        else if (i === 2) {
            const back = Math.round(u.short / 2);
            if (back > 0) addCoins(back, "route");
            await say("Sergeant Brodsky", HELPER.reported(H.name, fmt(back)), { emoji: "🚓", color: "#1565C0" });
            log(`🚓 Reported ${H.name} · +${fmt(back)} paid back`); S.helper = null;
        } else { await say(H.name, HELPER.warned(H.name), HE); H.honesty = Math.min(0.97, H.honesty + 0.2); H.skimSince = 0; }
        emit("route:caught", { pick: i });
    }
    saveSoon();
}
async function hireHelper() {
    const seed = `${S.next || 1}:${Math.floor(now() / HOUR_MS)}`, n = S.machines.filter(m => m.spot).length;
    const H = R.helper(seed, now());
    const i = await choose(MOTTEL.name, HELPER.hireAsk(H.name, fmt(R.wageOf(H, n)), `${Math.round(HELPER.cut * 100)} %`), [`Hire ${H.name}`, "Not now"], MO);
    if (i !== 0) return;
    if (S.cart && S.cart.owned) {
        const towns = Object.keys(PITCH).filter(tw => S.cart.permit && S.cart.permit[tw]);
        if (!towns.length) await say(H.name, HELPER.noPermit(H.name), HE);
        else {
            const j = await choose(MOTTEL.name, HELPER.cartAsk, towns.map(tw => `🌭 ${PITCH[tw].name}`).concat(["Just the rounds"]), MO);
            if (j >= 0 && j < towns.length) H.cart = towns[j];
        }
    }
    S.next = (S.next || 1) + 1;
    S.helper = H; saveSoon();
    log(`${HELPER.emoji} Hired ${H.name}${H.cart ? ` (rounds + the cart on ${PITCH[H.cart].name})` : " (rounds)"} · ${fmt(R.wageOf(H, n))} a day + ${Math.round(HELPER.cut * 100)} %`);
    emit("route:hire", { name: H.name, cart: H.cart });
    await say(H.name, HELPER.hired(H.name), HE);
}
const placeName = m => `${SPOTS[spotOf(m.spot)] ? SPOTS[spotOf(m.spot)].name : "?"} (${TOWN_NAME[townOf(m.spot)] || townOf(m.spot)})`;

// ── where things stand in a town ──
const W = { town: "", set: null, spots: {}, mottel: null, mp: null, dirty: true };
/** Where the machine in slot `i` at a spot stands: against the wall to the right of the doors, facing the street. */
function slotPos(sp, i) {
    const side = 2.9 + i * 1.15;
    return { x: sp.x + sp.ux * side - sp.nx * 1.5, z: sp.z + sp.uz * side - sp.nz * 1.5, rot: Math.atan2(sp.nx, sp.nz),
        fx: sp.x + sp.ux * side - sp.nx * 0.95, fz: sp.z + sp.uz * side - sp.nz * 0.95 };       // (f: where she stands to use it — in front of its glass)
}
function townSpots() {
    const out = {};
    if (!inTown()) return out;
    for (const id of Object.keys(SPOTS)) { const sp = ctx.town.spot(id); if (sp && sp.nx != null) out[id] = sp; }
    return out;
}
function mottelPos() {
    const sp = W.spots.market;
    return sp ? { x: sp.x - sp.ux * 6 - sp.nx * 0.6, z: sp.z - sp.uz * 6 - sp.nz * 0.6, rot: Math.atan2(sp.nx, sp.nz), sp } : null;
}
function machineAt(m) {
    const sp = W.spots[spotOf(m.spot)];
    if (!sp || townOf(m.spot) !== W.town) return null;
    const mates = S.machines.filter(o => o.spot === m.spot);
    return slotPos(sp, mates.indexOf(m) + (rivalAt(m.spot) ? 1 : 0));
}
function stateOf(m) { return m.off || m.jam || m.stock <= 0 ? "out" : m.stock < m.hold * 0.25 ? "low" : "ok"; }
const TINT = { fresh: "#D32F2F", dented: "#A6574B", mottel: "#8D6E63", shloimy: "#1E5FC2" };
const solid = solidProps();        // (the machines are solid: her own she walked straight through)
export function redraw() {
    if (!W.set) return;
    const list = [];
    for (const m of S.machines) { const p = m.spot && machineAt(m); if (p) list.push(Object.assign(p, { tint: TINT[m.kind] || TINT.fresh, state: stateOf(m), snacks: m.stock > 0 })); }
    for (const id of Object.keys(W.spots)) if (rivalAt(`${W.town}:${id}`)) list.push(Object.assign(slotPos(W.spots[id], 0), { tint: TINT.shloimy, state: "ok", snacks: true }));
    const mp = mottelPos();
    if (mp) { const p = slotPos(mp.sp, -6.9 / 1.15 - 2.9 / 1.15 + 0.2); list.push(Object.assign(p, { tint: TINT.mottel, state: "low", snacks: true })); }
    W.set.set(list);
    solid.set(list.map(p => `${p.x.toFixed(1)}:${p.z.toFixed(1)}`).join("|"), list.flatMap(p => along(p.x, p.z, Math.cos(p.rot), -Math.sin(p.rot), 0.95, 0.32)));
}
function build() {
    drop();
    if (!live() || !inTown()) return;
    W.town = townId(); W.spots = townSpots();
    W.set = makeMachines(24);
    ctx.scene.add(W.set.group);
    settleAll();
    redraw();
    const mp = mottelPos();
    if (mp) ensureModels(["npcMan"]).then(() => {
        if (!W.set || W.town !== townId() || !models.npcMan || W.mottel) return;
        const p = W.mottel = spawnPerson("npcMan", { colors: { Top: "#5D4037", Bottom: "#37474F" } });
        p.obj.position.set(mp.x, 0, mp.z); p.obj.rotation.y = mp.rot;
        ctx.scene.add(p.obj);
    }).catch(() => {});
}
// 🧑‍🔧 HE'S REALLY THERE (ci/glowup5): the helper was a line in the books. On his rounds (HELPER.hour + `round` game hours; not on
// Shabbos / Yom Tov) he stands at the machine of hers nearest to her, a case of cans by his feet: opens it, fills it, pats it,
// looks up when she comes by. Only a picture: what he collects and skims is rules.js, worked out as before.
const HE_SEEN = { round: 3, near: 45, far: 65, acts: ["open", "take", "reach", "pat", "reach", "wipe"] };
let caseGeo = null, caseMat = null;
function heDrop() { const h = W.he; if (!h) return; W.he = null; h.p.obj.removeFromParent(); h.box.removeFromParent(); }
function heWork(dt) {
    if ((W.heT = (W.heT || 0) - dt) <= 0) {
        W.heT = 0.5;
        const H = S.helper, me = herPos(), t = now(), h = ENV.hourAt(t);
        const on = !!H && !H.quit && !!me && !!W.set && h >= HELPER.hour && h < HELPER.hour + HE_SEEN.round && !ENV.holyAt(t);
        if (!on) heDrop();
        else {
            const d = q => Math.hypot(me.x - q.x, me.z - q.z);
            if (W.he && (W.he.name !== H.name || d(W.he.q) > HE_SEEN.far || !S.machines.includes(W.he.m) || !W.he.m.spot)) heDrop();
            if (!W.he && models.npcMan) {
                let best = null, bd = HE_SEEN.near;
                for (const m of S.machines) { const q = m.spot && machineAt(m), k = q ? d(q) : 1e9; if (k < bd) { bd = k; best = { m, q }; } }
                if (best) {
                    const q = best.q, ux = Math.cos(q.rot), uz = -Math.sin(q.rot), p = spawnPerson("npcMan", { colors: { Top: "#2E7D32", Bottom: "#4E5B66" } });
                    // (a step to the side of the glass: her own spot in front of it stays free)
                    p.obj.position.set(q.fx + ux * 0.62, 0, q.fz + uz * 0.62); p.obj.rotation.y = Math.atan2(q.x - p.obj.position.x, q.z - p.obj.position.z);
                    if (!caseGeo) { caseGeo = new THREE.BoxGeometry(0.42, 0.24, 0.3).translate(0, 0.12, 0); caseMat = new THREE.MeshLambertMaterial({ color: 0xB98A56 }); }
                    const box = new THREE.Mesh(caseGeo, caseMat); box.name = "HelperCase"; box.position.set(q.fx + ux * 1.15, 0, q.fz + uz * 1.15); box.rotation.y = q.rot + 0.3;
                    ctx.scene.add(p.obj, box);
                    W.he = { p, box, q, m: best.m, name: H.name, n: 0, t: 0.8, home: p.obj.rotation.y };
                }
            }
        }
    }
    const e = W.he; if (!e) return;
    const me = herPos(), o = e.p.obj, close = me && Math.hypot(me.x - o.position.x, me.z - o.position.z) < 5;
    if (close) e.p.glance(me.x, me.z, 1.2);
    if ((e.t -= dt) <= 0) { e.p.act(HE_SEEN.acts[e.n++ % HE_SEEN.acts.length]); e.t = 1.5 + (e.n % 3) * 0.5; }
    e.p.update(dt || 0.016);
}
function drop() {
    heDrop(); solid.clear();
    if (W.set) { W.set.dispose(); W.set = null; }
    if (W.mottel) { if (W.mottel.obj.parent) W.mottel.obj.parent.remove(W.mottel.obj); W.mottel = null; }
    W.town = ""; W.spots = {};
}
on("town:enter", () => { try { build(); } catch (e) { console.warn("[route] build", e); } });
on("town:leave", drop);
on("run:start", drop);
hook("prerender", dt => {
    if (S.helper || W.he) { try { heWork(dt || 0); } catch (e) { console.warn("[route] helper", e); heDrop(); } }
    if (!W.mottel) return;
    try {
        const p = herPos(), M = W.mottel;
        if (p) { const d = Math.hypot(p.x - M.obj.position.x, p.z - M.obj.position.z); if (d < 9) M.glance(p.x, p.z, 1.5); }
        M.update(dt || 0.016);
    } catch (e) { /* the frame goes on */ }
});

// ── ✋ spots ──
const near = (p, q, r) => p && q && Math.hypot(p.x - q.x, p.z - q.z) < r;
function nearestMine() {
    const p = herPos();
    if (!p || !W.set) return null;
    let best = null, bd = 2.2;
    for (const m of S.machines) { const q = m.spot && machineAt(m); if (q) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; best = { m, q }; } } }
    return best;
}
/** A spot she could ask at: she has a machine waiting on Mottel's truck, and she's by a spot's doors. */
function nearestAsk() {
    const p = herPos();
    if (!p || !W.set || !S.loose.length) return null;
    for (const id of Object.keys(W.spots)) {
        const key = `${W.town}:${id}`, n = S.machines.filter(o => o.spot === key).length + (rivalAt(key) ? 1 : 0), q = slotPos(W.spots[id], n);
        if (near(p, q, 2.6) || near(p, W.spots[id], 2.2)) return { id, q };
    }
    return null;
}
const SPOT_MOTTEL = { r: 2.4, short: MOTTEL.short,
    pos() { if (!live() || !W.set) return null; const mp = mottelPos(); return mp && herPos() ? { x: mp.x, z: mp.z } : null; },
    label: () => MOTTEL.label, act: () => talkMottel() };
const SPOT_MINE = { r: 2.2, short: "MACHINE", first: false,
    pos() { const b = live() && nearestMine(); return b ? { x: b.q.fx, z: b.q.fz } : null; },
    label() { const b = nearestMine(); return b ? `${LINES.mine}${b.m.off ? " · UNPLUGGED" : b.m.jam ? " · JAMMED" : b.m.stock <= 0 ? " · EMPTY" : ""}` : LINES.mine; },
    act() { const b = nearestMine(); if (b) talkMachine(b.m); } };
const SPOT_ASK = { r: 2.6, short: "SPOT",
    pos() { const a = live() && !nearestMine() && nearestAsk(); return a ? { x: a.q.fx, z: a.q.fz } : null; },
    label() { const a = nearestAsk(); return a ? `${LINES.ask} · ${SPOTS[a.id].who.toUpperCase()}` : LINES.ask; },
    act() { const a = nearestAsk(); if (a) askSpot(a.id); } };
function nearestRival() {
    const p = herPos();
    if (!p || !W.set) return null;
    for (const id of Object.keys(W.spots)) { const key = `${W.town}:${id}`; if (!rivalAt(key)) continue; const q = slotPos(W.spots[id], 0); if (near(p, q, 2.2)) return { id, key, q }; }
    return null;
}
const SPOT_RIVAL = { r: 2.0, short: SHLOIMY.short,
    pos() { const a = live() && nearestRival(); return a ? { x: a.q.fx, z: a.q.fz } : null; },
    label: () => "😤 CALL THE NUMBER ON SHLOIMY'S MACHINE", act() { const a = nearestRival(); if (a) talkShloimy(a.key); } };
on("boot", () => {
    if (!SWITCH.on || !ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot(SPOT_MOTTEL); ctx.foot.addSpot(SPOT_MINE); ctx.foot.addSpot(SPOT_ASK); ctx.foot.addSpot(SPOT_RIVAL);
    try { addPin(); } catch (e) { console.warn("[route] pin", e); }
});

// ── 🧰 Mottel ──
const MO = { emoji: MOTTEL.emoji, color: "#5D4037" };
let busy = false;
/** The car she is driving (its key — Ima's minivan too) and how many items its trunk holds (data.js › TRUNK). */
export function carNow() {
    try { const F = ctx.foot, at = F && (F.active ? F.parkedCar && F.parkedCar.key : F.vehicle && F.vehicle.kind); if (at === "town_minivan") return at; return (ctx.car && ctx.car.skinKey) || shared.get().selectedSkin || null; } catch (e) { return null; }
}
const carName = k => k === "town_minivan" ? ((ctx.foot && ctx.foot.parkedCar || {}).handling === MINIVAN.handling ? "Ima's minivan" : "a minivan") : `a ${(SKINS[k] && SKINS[k].name) || "car"}`;
export const trunkCases = () => R.trunkOf(carNow());
export const trunkItems = () => trunkCases() * STOCK.case;
const herSay = (text, sec = 2.6) => { try { const F = ctx.foot; if (F && F.say && F.obj) F.say(F.obj, text, sec); } catch (e) { /* */ } };
export async function talkMottel() {
    if (busy || ctx.dialogOpen) return;
    busy = true;
    try {
        if (W.mottel) { try { W.mottel.act("wave"); } catch (e) { /* */ } }
        let first = !S.metMottel;
        S.metMottel = true;
        await turnUp();
        for (let k = 0; k < 8; k++) {
            const room = trunkItems() - S.car;
            const cops = mottelOps();
            const hops = S.helper ? [{ label: `${HELPER.emoji} Let ${S.helper.name} go`, act: "let" }] : S.machines.some(m => m.spot) ? [{ label: HELPER.label, act: "hire" }] : [];
            const ops = [MOTTEL.buyDented(MACHINES.dented.price), MOTTEL.buyFresh(MACHINES.fresh.price), MOTTEL.cases(0, STOCK.caseCost), "A tip?", "Not now", ...cops.map(o => o.label), ...hops.map(o => o.label)];
            const i = await choose(MOTTEL.name, k ? "Anything else?" : first ? MOTTEL.hello[0] : MOTTEL.hello[1], ops, MO);
            if (i < 0 || i === 4) break;
            if (i >= 5 + cops.length) {
                if (hops[i - 5 - cops.length].act === "hire") await hireHelper();
                else { log(`${HELPER.emoji} Let ${S.helper.name} go`); await say(S.helper.name, HELPER.fired(S.helper.name), HE); S.helper = null; saveSoon(); }
                continue;
            }
            if (i >= 5) {
                const r = mottelDo(cops[i - 5].act);
                await say(MOTTEL.name, r === "poor" ? MOTTEL.poor : r === "cart" ? MOTTEL.cartSold : MOTTEL.loaded(1), MO);
                continue;
            }
            if (i === 0 || i === 1) {
                const kind = i === 0 ? "dented" : "fresh", price = MACHINES[kind].price;
                if (!wallet.spend(price)) { await say(MOTTEL.name, MOTTEL.poor, MO); continue; }
                S.loose.push(kind); saveSoon();
                emit("route:buy", { kind, price }); emit("stat", { id: "routeMachines", n: 1 });
                log(`🧰 Bought ${MACHINES[kind].name} from Mottel · −${fmt(price)}`);
                await say(MOTTEL.name, MOTTEL.sold, MO);
            } else if (i === 2) {
                if (room < STOCK.case) { await say(MOTTEL.name, MOTTEL.full, MO); continue; }
                const max = Math.floor(room / STOCK.case), ns = [1, 2, 4, max].filter((n, j, a) => n >= 1 && n <= max && a.indexOf(n) === j);
                const j = await choose(MOTTEL.name, MOTTEL.caseAsk(Math.floor(S.car / STOCK.case), max), ns.map(n => `${n} · ${fmt(n * STOCK.caseCost)}`).concat(["Not now"]), MO);
                if (j < 0 || j >= ns.length) continue;
                const n = ns[j];
                if (!wallet.spend(n * STOCK.caseCost)) { await say(MOTTEL.name, MOTTEL.poor, MO); continue; }
                S.car += n * STOCK.case; saveSoon();
                log(`📦 ${n} case${n === 1 ? "" : "s"} from Glatt Mahal's dock · −${fmt(n * STOCK.caseCost)}`);
                await say(MOTTEL.name, MOTTEL.loaded(n), MO);
                const k = carNow();
                if (R.trunkOf(k) < TRUNK.by[TRUNK.wagon] && S.car >= trunkItems() - STOCK.case && !S.toldTrunk) { S.toldTrunk = true; herSay(TRUNK.small(carName(k)), 3.2); }
            } else if (i === 3) await say(MOTTEL.name, MOTTEL.tip, MO);
        }
        herSay(pick(MOTTEL.bye));
    } finally { busy = false; }
}

// ── ✋ a spot: a person says yes or no ──
/** A case of her OWN is still open at Courtroom 2B (places/courts.js: a summons, a lien, something she filed: priority 5 and up; the others are other people's). */
const myCase = () => { const C = ctx.civic && ctx.civic.courts, c = C && ctx.town && ctx.town.active ? C.caseIn(ctx.town.id) : null; return !!(c && (c.priority || 0) >= 5); };
function whyNo(id) {
    if (id === "precinct" && ctx.law && (ctx.law.chasing || ctx.law.fugitive || ctx.law.wanted > 0)) return SPOTS[id].no;
    if (id === "court" && (myCase() || (ctx.law && (ctx.law.warrants || []).length))) return SPOTS[id].no;
    return null;
}
export async function askSpot(id) {
    if (busy || ctx.dialogOpen || !S.loose.length) return false;
    const P = SPOTS[id];
    busy = true;
    try {
        const op = { emoji: P.emoji, color: "#455A64" }, who = `${P.who} · ${P.role}`;
        const no = whyNo(id);
        if (no) { await say(who, no, op); return false; }
        const i = await choose(who, P.yes, ["Shake on it", "Not now"], op);
        if (i !== 0) return false;
        const key = `${townId()}:${id}`, kind = S.loose.shift();
        const m = R.machine(`r${S.next++}`, kind, key, now());
        m.rent = R.rentOf(id);
        if (rivalAt(key)) m.rival = "undercut";
        S.machines.push(m); saveSoon();
        emit("route:place", { id: m.id, spot: key });
        log(`${P.emoji} A machine at ${placeName(m)}`);
        redraw();
        await say(who, LINES.placed(P.who, P.name), op);
        if (m.rival) { log(`${SHLOIMY.emoji} ${SHLOIMY.undercutSays}`); herSay(SHLOIMY.undercutSays, 3.2); }
        return true;
    } finally { busy = false; }
}

// ── ✋ her machine ──
function card(m) {
    const st = m.off ? `Unplugged · ${fmt(m.owed)} owed` : m.jam ? "Jammed" : m.stock <= 0 ? "Empty" : `${m.stock} of ${m.hold} left`;
    return `${st} · ${fmt(m.box)} in the box · ${m.price} each`;
}
export async function talkMachine(m) {
    if (busy || ctx.dialogOpen) return;
    busy = true;
    try {
        settleAll(); redraw();
        await turnUp();
        const P = SPOTS[spotOf(m.spot)], op = { emoji: "🥤", color: "#C62828" };
        let whacks = 0;
        if (m.jam) herSay(LINES.jammed, 3); else if (m.stock <= 0 && !m.off) herSay(pick(LINES.empty), 3);
        for (let k = 0; k < 12; k++) {
            const ops = [], act = [];
            if (m.off) { ops.push(`Pay ${P.who} · ${fmt(m.owed)}`); act.push("pay"); }
            if (m.jam && !m.off) { ops.push("Give it a whack"); act.push("whack"); }
            if (m.box > 0) { const take = R.collect(Object.assign({}, m, { rent: Object.assign({}, m.rent) })).take; ops.push(`Collect · ${fmt(take)}`); act.push("collect"); }
            if (m.stock < m.hold && S.car > 0 && !m.off) { ops.push(`Refill · ${Math.min(m.hold - m.stock, S.car)} from your car`); act.push("refill"); }
            const pi = PRICE.steps.indexOf(m.price);
            if (pi > 0) { ops.push(`Cheaper · ${PRICE.steps[pi - 1]}`); act.push("down"); }
            if (pi < PRICE.steps.length - 1) { ops.push(`Dearer · ${PRICE.steps[pi + 1]}`); act.push("up"); }
            ops.push("Take it away"); act.push("away");
            ops.push("Done"); act.push("done");
            const i = await choose(`My machine · ${P.name}`, card(m), ops, op);
            const a = i < 0 ? "done" : act[i];
            if (a === "done") break;
            if (a === "pay") {
                if (!wallet.spend(Math.ceil(m.owed))) { herSay("Not enough on me."); continue; }
                log(`${P.emoji} Paid ${P.who} ${fmt(m.owed)} — plugged back in`);
                m.owed = 0; m.off = false; m.at = now();
            } else if (a === "whack") {
                herSay(pick(LINES.whack), 1.2);
                const ok = R.whack(m, whacks++);
                await say("", ok ? LINES.freed : LINES.still, op);
            } else if (a === "collect") {
                const c = R.collect(m), known = m.by && now() - m.by < REGULARS.days * 24 * HOUR_MS; m.by = now();      // (👋 she turned up herself: her regulars)
                if (c.take > 0) addCoins(c.take, "route");
                emit("route:collect", { id: m.id, take: c.take, cut: c.cut, flat: c.flat });
                emit("stat", { id: "routeCollects", n: 1 }); if (c.take > 0) emit("stat", { id: "routeCoins", n: c.take });
                log(`${P.emoji} +${fmt(c.take)} from ${placeName(m)}${c.cut ? ` (${fmt(c.cut)} to ${P.who})` : ""}${c.flat ? ` (${fmt(c.flat)} rent)` : ""}`);
                // (👋 a regular who waited for her: a line, never a box to tap away)
                if (known && standingAt(m) < 4 && Math.random() < 0.4) herSay(`+${fmt(c.take)}. ${pick(LINES.regular)}`, 3.4); else herSay(LINES.collected(fmt(c.take)), 1.8);
                if (R.maybeRaise(m, spotOf(m.spot), now())) { log(`${P.emoji} ${P.who} raised the rent`); emit("route:raise", { id: m.id }); await say(`${P.who} · ${P.role}`, LINES.raiseLine, { emoji: P.emoji, color: "#455A64" }); }
            } else if (a === "refill") {
                const r = R.refill(m, S.car); S.car -= r.used; m.by = now();
                emit("route:refill", { id: m.id, items: r.items, favour: r.favour });
                herSay(r.favour ? `+${r.items} in. ${r.favour} to the desk.` : `+${r.items} in.`, 1.8);
            } else if (a === "down" || a === "up") {
                m.price = PRICE.steps[pi + (a === "up" ? 1 : -1)];
            } else if (a === "away") {
                if (m.box > 0) { const c = R.collect(m); if (c.take > 0) addCoins(c.take, "route"); }
                S.car += Math.max(0, Math.min(m.stock, trunkItems() - S.car));
                S.machines.splice(S.machines.indexOf(m), 1);
                S.loose.push(m.kind);
                log(`${P.emoji} Took the machine away from ${placeName(m)} — back on Mottel's truck`);
                saveSoon(); redraw();
                break;
            }
            saveSoon(); redraw();
        }
    } finally { busy = false; }
}

// ── 😤 Big Shloimy (the number on his machine) ──
export const buyout = key => Math.round(R.worthDay(spotOf(key), SHLOIMY.price) * 7 * SHLOIMY.buyWeeks / 10) * 10;
export async function talkShloimy(key) {
    if (busy || ctx.dialogOpen || !rivalAt(key)) return false;
    busy = true;
    try {
        const op = { emoji: SHLOIMY.emoji, color: "#1E5FC2" }, n = buyout(key), mine = S.machines.some(m => m.spot === key);
        const i = await choose(SHLOIMY.name, mine ? SHLOIMY.hello[1] : SHLOIMY.hello[0], [`Buy him out · ${fmt(n)}`, "Not now"], op);
        if (i !== 0) return false;
        const j = await choose(SHLOIMY.name, SHLOIMY.offer(fmt(n)), ["Pay him", "Not now"], op);
        if (j !== 0) return false;
        if (!wallet.spend(n)) { await say(SHLOIMY.name, SHLOIMY.poor, op); return false; }
        S.bought[key] = true;
        for (const m of S.machines) if (m.spot === key) m.rival = null;
        log(`${SHLOIMY.emoji} Bought Big Shloimy out of ${SPOTS[spotOf(key)].name} · −${fmt(n)}`);
        emit("route:buyout", { key, n }); saveSoon(); redraw();
        await say(SHLOIMY.name, SHLOIMY.deal, op);
        return true;
    } finally { busy = false; }
}

// ── 🧲 the tiny hook for the town's thieves (ci/thieves): what's worth taking, and taking it ──
const thieves = {
    /** ci/thieves sets this true once its own thieves rob machines in the world — then the quiet nightly roll stops. */
    own: false,
    /** Her machines standing in this town with coins in the box: [{ id, x, z, box }]. */
    targets() { if (!live() || !W.set) return []; settleAll(); return S.machines.filter(m => m.spot && m.box > 0 && machineAt(m)).map(m => Object.assign({ id: m.id, box: m.box }, machineAt(m))); },
    /** (features/animals) all her machines standing here, whatever's in them: [{ id, x, z }]; settle() = work them out up to now. */
    machines: () => (live() && W.set ? S.machines.filter(m => m.spot && machineAt(m)).map(m => Object.assign({ id: m.id }, machineAt(m))) : []),
    settle: () => settleAll(),
    /** A thief broke into one: the box (or `share` of it) is gone. → coins taken */
    rob(id, share = 1) {
        const m = S.machines.find(o => o.id === id);
        if (!m) return 0;
        const n = Math.round(m.box * Math.max(0, Math.min(1, share)));
        m.box -= n; log(`🦹 Someone jimmied the box at ${placeName(m)} · −${fmt(n)}`); emit("route:rob", { id, n }); saveSoon();
        return n;
    },
};

// ── 📱 💬 Messages › 🥤 My route (one row; the ledger) ──
css("route-phone", `
.rt-ph .rt-box { display:block; background:#FFFFFF; color:#263238; border-radius:14px; padding:8px 10px; margin-bottom:8px; box-shadow:0 1px 3px rgba(0,0,0,.14); font-size:13px; line-height:1.35; }
.rt-ph h4 { margin:0 0 4px; font-size:14px; }
.rt-row { display:flex; align-items:center; gap:8px; padding:5px 0; border-top:1px solid #ECEFF1; }
.rt-row:first-of-type { border-top:0; }
.rt-row .nm { flex:1 1 auto; min-width:0; }
.rt-row .nm small { display:block; opacity:.7; font-size:11px; }
.rt-bar { flex:0 0 54px; height:8px; border-radius:4px; background:#ECEFF1; overflow:hidden; }
.rt-bar i { display:block; height:100%; background:#43A047; }
.rt-bar.low i { background:#FFB300; } .rt-bar.out i { background:#E53935; }
.rt-coin { font:700 13px ui-monospace,monospace; color:#2E7D32; min-width:44px; text-align:right; }
.rt-fine { display:block; font-size:11px; opacity:.7; }
`);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function needs() { return S.machines.filter(m => m.spot && (m.off || m.jam || m.stock < m.hold * 0.25 || m.box > 60)).length; }
export function renderPin(el) {
    settleAll();
    let h = `<div class="rt-ph"><div class="rt-box"><h4>🥤 My machines</h4>`;
    if (!S.machines.length) h += `<span class="rt-fine">${S.loose.length ? `${S.loose.length} on Mottel's truck. Ask at a place's doors: the hospital, the precinct, City Hall…` : "None yet. Mottel Pushkin sells them by Glatt Mahal's loading dock."}</span>`;
    for (const m of S.machines) {
        const P = SPOTS[spotOf(m.spot)], st = stateOf(m), pct = Math.round(100 * Math.max(0, m.stock) / m.hold);
        h += `<div class="rt-row"><span>${P.emoji}</span><span class="nm">${esc(P.name)}<small>${esc(TOWN_NAME[townOf(m.spot)] || "")} · ${m.off ? "unplugged" : m.jam ? "jammed" : m.stock <= 0 ? "empty" : `${m.stock} left`} · ${m.price} each</small></span><span class="rt-bar ${st}"><i style="width:${pct}%"></i></span><span class="rt-coin">${fmt(m.box)}</span></div>`;
    }
    if (S.cart && S.cart.owned) h += `<div class="rt-row"><span>${CART.emoji}</span><span class="nm">My food cart<small>${S.cart.portions} ${+S.cart.portions === 1 ? "portion" : "portions"} · ${Object.keys(S.cart.permit || {}).length ? "permit: " + Object.keys(S.cart.permit).map(t => TOWN_NAME[t] || t).join(", ") : "no permit"} · lunch is at noon</small></span></div>`;
    if (S.helper) { const H = S.helper, d = Math.max(0, Math.round((now() - H.checked) / (HOUR_MS * 24))); h += `<div class="rt-row"><span>${HELPER.emoji}</span><span class="nm">${esc(H.name)}<small>${H.quit ? "gone — see the ledger" : `does your rounds every evening${H.cart ? ` + the cart on ${esc(PITCH[H.cart].name)}` : ""} · you last turned up ${d ? d + " game day" + (d === 1 ? "" : "s") + " ago" : "today"} · ${fmt(R.wageOf(H, S.machines.length))} a day + ${Math.round(HELPER.cut * 100)} %`}</small></span></div>`; }
    h += `<span class="rt-fine">📦 ${S.car} in your car${S.loose.length ? ` · 🚚 ${S.loose.length} on Mottel's truck` : ""} · coins wait in each box till you collect</span></div>`;
    if (S.ledger.length) { h += `<div class="rt-box"><h4>📒 Ledger</h4>`; for (const l of S.ledger.slice(0, 8)) h += `<div class="rt-fine">${esc(l.text)}</div>`; h += `</div>`; }
    el.innerHTML = h + `</div>`;
}
function addPin() {
    if (!ctx.phone || !ctx.phone.addPin) return;
    ctx.phone.addPin({ id: "route", order: 67, visible: () => live() && (S.machines.length > 0 || S.loose.length > 0 || !!S.metMottel),
        row: () => { const n = S.machines.length, k = needs(); return { icon: "🥤", color: "#C62828", title: n || S.loose.length ? "My route" : "A vending machine", sub: n ? `${n} machine${n === 1 ? "" : "s"}${k ? ` · ${k} need${k === 1 ? "s" : ""} you` : " · all selling"}` : S.loose.length ? `${S.loose.length} on Mottel's truck. Find ${S.loose.length === 1 ? "it" : "them"} a corner.` : "Buy one from Mottel. It sells while you're out.", badge: 0, none: !n && !S.loose.length }; },
        render: renderPin });
}

cartInit({ S, live, herPos, herSay, log, now, ENV, turnUp });

ctx.route = {
    get on() { return live(); },
    S, settleAll, thieves,
    cart: cartDebug,
    /** Shloimy's machine she stands by: { id, key, q } | null (features/computer/nudnik.js) */ rivalNear: () => nearestRival(),
    debug: { trunkCases, W, ENV, R, build, redraw, talkMottel, turnUp, hireHelper, helperWork, askSpot, talkMachine, talkShloimy, buyout, rivalAt, nearestRival, slotPos, mottelPos, nearestMine, nearestAsk, renderPin, now },
};
