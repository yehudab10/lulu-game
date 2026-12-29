// features/route/cart.js — 🌭 the food cart (slice 3): Mottel's brother-in-law's cart, a permit at City Hall's Permits window
// (the official road: a fee + a wait, or pay more for today) or none at all (the crooked road: Malka the meter maid, a risk
// that grows every lunch she gets away with), a pitch per town (Gelt Street's lunch rush pays most, costs most), portions
// from the dock, and THE LUNCH LINE — a played moment: customers queue at the cart, the front one wants a dish, she taps
// the right one of three big thumb buttons (keys 1 2 3 · pad □ △ ✕) before their patience runs out. Only the line pays
// (`addCoins(price, "route")` per customer served) — the cart earns nothing while she's away (that's slice 4's helper).
import * as THREE from "three";
import { ctx, on, hook, emit, css } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { addWindowHook } from "../cityhall/lobby.js";
import { CART, PITCH, LUNCH, PERMIT, CARTLINES, HOUR_MS } from "./data.js";
import { makeCart } from "./model.js";
import { solidProps, along } from "../town/props.js";

let A = null;                                   // the route's API (index.js hands it over at import: S, live, herPos, herSay, log, now, ENV, holy)
export function cartInit(api) { A = api; }
const C = () => { const S = A.S; if (!S.cart || typeof S.cart !== "object") S.cart = { owned: false, portions: 0, at: 0, permit: {}, pending: {}, risky: 0, lunches: 0 }; return S.cart; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || "";

// ── the pitch + the cart in the world ──
const W = { town: "", mesh: null, people: [] };
export function pitchPos(town = townId()) {
    const P = PITCH[town], sp = P && inTown() && ctx.town.spot(P.spot);
    if (!sp || sp.nx == null) return null;
    const x = sp.x + sp.ux * P.side + sp.nx * 0.6, z = sp.z + sp.uz * P.side + sp.nz * 0.6;
    return { x, z, rot: Math.atan2(sp.nx, sp.nz), sp, P,
        her: { x: x - sp.nx * 0.95, z: z - sp.nz * 0.95 },                                   // behind the cart
        q: i => ({ x: x + sp.nx * 1.4 + sp.ux * (0.3 + i * 0.85), z: z + sp.nz * 1.4 + sp.uz * (0.3 + i * 0.85) }) };   // the line, along the kerb
}
const solid = solidProps();
function build() {
    drop();
    if (!A || !A.live() || !inTown() || !C().owned) return;
    const pp = pitchPos();
    if (!pp) return;
    W.town = townId();
    W.mesh = makeCart(); W.mesh.position.set(pp.x, 0, pp.z); W.mesh.rotation.y = pp.rot;
    ctx.scene.add(W.mesh);
    solid.set("cart", along(pp.x, pp.z, Math.cos(pp.rot), -Math.sin(pp.rot), 1.6, 0.4));
}
function drop() {
    endLine("leave"); solid.clear();
    if (W.mesh) { if (W.mesh.parent) W.mesh.parent.remove(W.mesh); W.mesh.geometry.dispose(); W.mesh.material.dispose(); W.mesh = null; }
    dropPeople(); W.town = "";
}
function dropPeople() { for (const p of W.people) if (p.obj.parent) p.obj.parent.remove(p.obj); W.people = []; }
on("town:enter", () => { try { build(); } catch (e) { console.warn("[route] cart", e); } });
on("town:leave", drop);
on("run:start", drop);

// ── 📝 the permit: City Hall's Permits window (rule 13: an offer, she picks it) ──
const permitState = () => { const c = C(), t = townId(); if (!c.owned || !PITCH[t]) return null; if (c.permit[t]) return "have"; if (c.pending[t]) return A.now() >= c.pending[t] ? "ready" : "waiting"; return "none"; };
addWindowHook("permits", async (rt, who, name) => {
    const st = permitState();
    if (!st || st === "have") return false;
    const o = { emoji: "📝", person: who, color: "#6D4C41" }, c = C(), t = townId();
    if (st === "ready") { c.permit[t] = true; delete c.pending[t]; saveSoon(); A.log(`📝 Cart permit for ${PITCH[t].name}`); emit("route:permit", { town: t }); await rt.say(name, PERMIT.granted, o); return true; }
    if (st === "waiting") {
        const i = await rt.choose(name, `Your cart permit? Not ready. ${Math.max(1, Math.ceil((c.pending[t] - A.now()) / (HOUR_MS * 24)))} more day(s). Unless…`, [`Today · ${PERMIT.rush}`, "I'll wait"], o);
        if (i === 0 && wallet.spend(PERMIT.rush)) { c.permit[t] = true; delete c.pending[t]; saveSoon(); A.log(`📝 Cart permit, hurried · −${PERMIT.rush}`); emit("route:permit", { town: t, rush: true }); await rt.say(name, PERMIT.granted, o); }
        return true;
    }
    const i = await rt.choose(name, PERMIT.office, [`Pay ${PERMIT.fee}`, `Pay ${PERMIT.fee + PERMIT.rush} · today`, "Not now"], o);
    if (i === 0 || i === 1) {
        const n = i === 0 ? PERMIT.fee : PERMIT.fee + PERMIT.rush;
        if (!wallet.spend(n)) { await rt.say(name, "Exact change only. Also: change.", o); return true; }
        if (i === 1) { c.permit[t] = true; await rt.say(name, PERMIT.granted, o); }
        else { c.pending[t] = A.now() + PERMIT.days * HOUR_MS * 24; await rt.say(name, "Three days. Come back. Bring a pen. Bring two.", o); }
        A.log(`📝 Cart permit for ${PITCH[t].name} · −${n}`); saveSoon();
    }
    return true;
}, 2, () => { const st = permitState(); return st === "none" ? "A food-cart permit" : st === "ready" ? "Pick up my cart permit" : st === "waiting" ? "My cart permit" : null; });

// ── 🧰 Mottel's side of it (index.js asks) ──
export const mottelOps = () => {
    const c = C(), ops = [];
    if (!c.owned) ops.push({ label: `A food cart · ${CART.price}`, act: "cart" });
    else ops.push({ label: `Cart cases (${CART.caseN} portions) · ${CART.caseCost}`, act: "cases" });
    return ops;
};
export function mottelDo(act) {
    const c = C();
    if (act === "cart") { if (!wallet.spend(CART.price)) return "poor"; c.owned = true; saveSoon(); A.log(`🌭 Bought a food cart · −${CART.price}`); emit("route:cart", {}); build(); return "cart"; }
    if (act === "cases") { if (!wallet.spend(CART.caseCost)) return "poor"; spoil(); c.portions += CART.caseN; saveSoon(); A.log(`🌭 ${CART.caseN} portions · −${CART.caseCost}`); return "cases"; }
    return null;
}
/** Food goes bad by whole portions: until one is gone, the clock keeps running (rounding down each time cost her a portion for buying two cases in a row). */
function spoil() {
    const c = C(), now = A.now(); if (!c.at || !(c.portions > 0)) { c.at = now; return; }
    const left = Math.ceil(c.portions * Math.pow(1 - CART.spoil, (now - c.at) / (HOUR_MS * 24)) - 1e-9); if (left < c.portions) { c.portions = left; c.at = now; }
}

// ── 🍽️ THE LUNCH LINE ──
css("route-line", `
#rt-line { position:fixed; left:0; right:0; bottom:0; z-index:40; padding:8px 10px calc(10px + env(safe-area-inset-bottom)); display:flex; flex-direction:column; gap:8px; align-items:center; pointer-events:none;
  transform:translateY(110%); transition:transform .28s ease-out; }
#rt-line.on { transform:none; }
/* (she stands behind it: the stick, JUMP and ROLL do nothing now, and on a phone held sideways the three dishes lay on top of them) */
body.rt-lunch #stickZone, body.rt-lunch #footPad, body.rt-lunch #touch .pedals, body.rt-lunch #padHint, body.rt-lunch #touchExtra > button { display:none !important; }
#rt-line .q { display:flex; gap:8px; align-items:flex-end; }
#rt-line .c { width:58px; height:58px; border-radius:50%; background:#FFF8E1; box-shadow:0 2px 6px rgba(0,0,0,.25); display:flex; align-items:center; justify-content:center; position:relative; transition:transform .2s; }
#rt-line .c.front { width:84px; height:84px; transform:translateY(-4px); }
#rt-line .c i { width:62%; height:30%; border-radius:12px; display:block; }
#rt-line .c b { position:absolute; bottom:-6px; font:800 11px system-ui; color:#263238; background:#fff; border-radius:8px; padding:0 5px; }
#rt-line .c svg { position:absolute; inset:-4px; }
#rt-line .row { display:flex; gap:10px; width:min(560px, 100%); pointer-events:auto; }
#rt-line .row button { flex:1; min-height:64px; border:0; border-radius:18px; color:#fff; font:800 17px system-ui; box-shadow:0 4px 0 rgba(0,0,0,.25); transition:transform .08s; }
#rt-line .row button:active { transform:translateY(3px); box-shadow:0 1px 0 rgba(0,0,0,.25); }
#rt-line .row button small { display:block; font-weight:600; font-size:11px; opacity:.85; }
#rt-line .top { display:flex; gap:10px; align-items:center; pointer-events:auto; }
#rt-line .till { font:800 16px ui-monospace,monospace; color:#1B5E20; background:#fff; border-radius:12px; padding:4px 10px; box-shadow:0 2px 6px rgba(0,0,0,.2); }
#rt-line .shut { border:0; border-radius:12px; padding:6px 12px; background:#455A64; color:#fff; font:700 13px system-ui; }
#rt-line .pop { animation: rtpop .35s ease-out; }
@keyframes rtpop { 0% { transform:scale(1.25); } 100% { transform:scale(1); } }
`);
const L = { on: false, town: "", t: 0, next: 0, q: [], served: 0, lost: 0, coins: 0, malkaAt: -1, el: null, pad: [], seq: 0, force: {} };
const KEYS = ["dog", "knish", "falafel"];
function lunchNow() {
    const h = A.ENV.hourAt(A.now());
    return h >= LUNCH.from && h < LUNCH.to;
}
const holyNow = () => { try { if (A.ENV.force.holy != null) return !!A.ENV.force.holy; const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
/** ✋ at the cart: the line (at lunch, with portions), else she says why not. */
export async function startLine() {
    if (L.on || ctx.dialogOpen) return false;
    if (A.turnUp && A.S.helper) { await A.turnUp(); if (L.on || ctx.dialogOpen) return false; }      // 🧑‍🔧 turning up at lunch: his till + his books
    const c = C(), t = townId(), pp = pitchPos();
    if (!pp || !c.owned) return false;
    if (holyNow()) { A.herSay(CARTLINES.holy, 3); return false; }
    if (!lunchNow()) { A.herSay(CARTLINES.notLunch, 3.4); return false; }
    spoil();
    if (c.portions <= 0) { A.herSay(CARTLINES.noStock, 3); return false; }
    // the corner's owner takes his rent at the start of the lunch (a person, a price)
    const rent = Math.min(pp.P.rent, wallet.coins);
    if (rent > 0) wallet.spend(rent);
    A.log(`🌭 Lunch at ${pp.P.name} · −${rent} to ${pp.P.who}`);
    // the crooked road: no permit → Malka may come by (the risk grows with every lunch she got away with)
    L.malkaAt = -1;
    if (!c.permit[t]) {
        const p = Math.min(0.95, PERMIT.risk + PERMIT.step * (c.risky || 0));
        if ((L.force.malka != null ? L.force.malka : Math.random()) < p) L.malkaAt = 3 + Math.floor(Math.random() * 8);
        c.risky = (c.risky || 0) + 1;
    }
    Object.assign(L, { on: true, town: t, t: 0, next: 0.6, q: [], served: 0, lost: 0, coins: 0, seq: 0 });
    c.lunches = (c.lunches || 0) + 1; saveSoon();
    emit("route:lunch", { phase: "start", town: t });
    // she stands behind the cart; the line's people come in from down the street (spawned once, reused)
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
    if (F) { F.pos.set(pp.her.x, F.pos.y, pp.her.z); if (ctx.foot.obj) { ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = pp.rot; } F.h = pp.rot; }
    ensureModels(["npcMan"]).then(() => {
        if (!L.on || W.people.length || !models.npcMan) return;
        for (let i = 0; i < 4; i++) { const p = spawnPerson("npcMan", { colors: { Top: ["#1565C0", "#6A1B9A", "#2E7D32", "#EF6C00"][i] } }); p.obj.visible = false; ctx.scene.add(p.obj); W.people.push(p); }
    }).catch(() => {});
    openUI();
    if (ctx.foot && ctx.foot.script) ctx.foot.script({ update: (dt) => tick(dt), abort: () => endLine("abort") });
    return true;
}
function newCustomer() {
    const pp = pitchPos(), patience = (pp ? pp.P.patience : 7) * (0.85 + Math.random() * 0.3);
    L.q.push({ dish: KEYS[Math.floor(Math.random() * 3)], wait: patience, max: patience, n: L.seq++ });
}
function tick(dt) {
    if (!L.on) return false;
    dt = Math.min(0.1, dt || 0.016);
    const pp = pitchPos();
    if (!pp) { endLine("gone"); return false; }
    L.t += dt; L.next -= dt;
    if (L.next <= 0 && L.q.length < 5) { newCustomer(); L.next = pp.P.gap * (0.7 + Math.random() * 0.6); }
    const f = L.q[0];
    if (f) { f.wait -= dt; if (f.wait <= 0) { L.q.shift(); L.lost++; A.herSay(pick(CARTLINES.gone), 1.4); emit("route:lunch", { phase: "lost" }); } }
    // a pad: □ △ ✕ = the three dishes (edges)
    try {
        const g = navigator.getGamepads ? [...navigator.getGamepads()].find(x => x) : null;
        if (g) { [2, 3, 0].forEach((b, i) => { const d = !!(g.buttons[b] && g.buttons[b].pressed); if (d && !L.pad[i]) serve(i); L.pad[i] = d; }); }
    } catch (e) { /* no pad */ }
    // the people in the line stand where the queue is
    L.q.forEach((c, i) => { const p = W.people[c.n % 4]; if (p) { const q = pp.q(i); p.obj.visible = i < 4; p.obj.position.set(q.x, 0, q.z); p.obj.rotation.y = pp.rot + Math.PI; try { p.update(dt); } catch (e) { /* */ } } });
    for (const p of W.people) if (!L.q.some(c => W.people[c.n % 4] === p)) p.obj.visible = false;
    if (!lunchNow() && !L.force.keep) { endLine("over"); return false; }
    if (C().portions <= 0) { endLine("out"); return false; }
    draw();
    return true;
}
/** She hands over dish i (0 dog · 1 knish · 2 falafel) to the front of the line. */
export function serve(i) {
    if (!L.on) return false;
    const f = L.q[0];
    if (!f) return false;
    const pp = pitchPos(), d = CART.dishes[i];
    if (!d) return false;
    if (KEYS[i] !== f.dish) { A.herSay(pick(CARTLINES.wrong), 1.2); f.wait = Math.min(f.wait, 0.6); emit("route:lunch", { phase: "wrong" }); return false; }
    L.q.shift();
    const c = C(); c.portions--;
    const price = Math.round(d.price * (pp ? pp.P.mult : 1));
    addCoins(price, "route");
    L.served++; L.coins += price;
    emit("route:lunch", { phase: "served", price }); emit("stat", { id: "routeServed", n: 1 });
    if (L.el) { const t = L.el.querySelector(".till"); if (t) { t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); } }
    // Malka on her rounds (the crooked road)
    if (L.malkaAt >= 0 && L.served >= L.malkaAt) caught();
    return true;
}
async function caught() {
    const fine = Math.min(PERMIT.fine, wallet.coins);
    if (fine > 0) wallet.spend(fine);
    A.log(`🧾 ${PERMIT.malka}: no permit · −${fine}`);
    emit("route:lunch", { phase: "caught", fine });
    endLine("caught");
    try { await say(PERMIT.malka, pick(PERMIT.caught), { emoji: "🧾", color: "#6A1B9A" }); } catch (e) { /* */ }
}
function endLine(why) {
    if (!L.on) return;
    L.on = false;
    closeUI(); dropPeople();
    if (L.served || why !== "leave") { A.log(`🌭 ${CARTLINES.done(L.served)} +${L.coins}${L.lost ? ` · ${L.lost} walked off` : ""}`); if (why !== "caught" && why !== "leave") A.herSay(CARTLINES.done(L.served), 2.4); }
    emit("route:lunch", { phase: "end", why, served: L.served, coins: L.coins, lost: L.lost });
    saveSoon();
}
function openUI() {
    if (!L.el) {
        L.el = document.createElement("div"); L.el.id = "rt-line";
        L.el.innerHTML = `<div class="top"><span class="till">0</span><button class="shut">Close up</button></div><div class="q"></div><div class="row">${CART.dishes.map((d, i) => `<button data-i="${i}" style="background:${d.color}">${d.name}<small>${["1 · □", "2 · △", "3 · ✕"][i]}</small></button>`).join("")}</div>`;
        document.body.appendChild(L.el);
        L.el.querySelectorAll(".row button").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); serve(+b.dataset.i); }));
        L.el.querySelector(".shut").addEventListener("click", () => endLine("shut"));
        window.addEventListener("keydown", e => { if (!L.on) return; const i = ["Digit1", "Digit2", "Digit3"].indexOf(e.code); if (i >= 0) { e.preventDefault(); serve(i); } });
    }
    requestAnimationFrame(() => L.el && L.el.classList.add("on"));
    document.body.classList.add("rt-lunch");
}
function closeUI() { if (L.el) L.el.classList.remove("on"); document.body.classList.remove("rt-lunch"); }
const COLOR = Object.fromEntries(CART.dishes.map(d => [d.id, d.color])), SHORT = Object.fromEntries(CART.dishes.map(d => [d.id, d.short]));
function draw() {
    if (!L.el) return;
    L.el.querySelector(".till").textContent = `+${L.coins}`;
    const q = L.el.querySelector(".q");
    q.innerHTML = L.q.slice(0, 5).map((c, i) => {
        const f = Math.max(0, c.wait / c.max), r = i ? 30 : 44, C2 = 2 * Math.PI * (r - 2);
        return `<div class="c${i ? "" : " front"}"><svg width="${2 * r}" height="${2 * r}" viewBox="0 0 ${2 * r} ${2 * r}"><circle cx="${r}" cy="${r}" r="${r - 2}" fill="none" stroke="${f > 0.4 ? "#43A047" : f > 0.2 ? "#FFB300" : "#E53935"}" stroke-width="4" stroke-dasharray="${(C2 * f).toFixed(1)} ${C2.toFixed(1)}" transform="rotate(-90 ${r} ${r})"/></svg><i style="background:${COLOR[c.dish]}"></i><b>${SHORT[c.dish]}</b></div>`;
    }).join("");
}

// ── ✋ at the cart ──
const SPOT_CART = { r: 2.2, short: "CART",
    pos() { if (!A || !A.live() || !W.mesh || L.on) return null; const pp = pitchPos(); return pp ? { x: pp.her.x, z: pp.her.z } : null; },
    label: () => (lunchNow() ? CARTLINES.run : CARTLINES.set) + (C().permit[townId()] ? "" : " · NO PERMIT"),
    act: () => startLine() };
on("boot", () => { if (A && ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(SPOT_CART); });

export const cartDebug = { L, W, C, pitchPos, startLine, serve, endLine, build, lunchNow, permitState };
