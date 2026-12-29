// features/power/jet.js — 🎩 roadmap 58 LANDING 3b: TOYS for the top rungs — the PRIVATE JET (from JFK) and a DRIVER.
//
// ✈️ THE JET (rung 4+): 📞 Contacts › Your jet. Captain Bracha asks what she needs (golden rule 13) — buy one (150,000, a
//    lease: a sink, nothing comes back; 350 a PLAYED day for the hangar, two unpaid days → the leasing company takes it
//    back) or charter one way (6,000, more than a business fare). It leaves from JFK (she has to be at the airport: the
//    landside or the terminal) and skips the terminal crowd — NOT the documents: her passport must be ready, law's file
//    must be clean (Officer Gluckstern stands at the private gate too — the SAME check as TKA's passport control,
//    abroad/jfk.js › lawFile), and a booked TKA ticket is flown first. ctx.region's rules stand: it lands her where a TKA
//    flight would (ctx.abroad.landed → Ben Gurion / JFK's arrivals), on her clock.
//    THE ONE PLACE TO SWAP for ci/jfk2's boarding path (the jet bridge): `board()` below — today it leaves the room / ends
//    the walk and calls the abroad feature's public `ctx.abroad.landed` from behind its travel card, exactly as the TKA
//    cabin does when it lands.
// 🚘 THE DRIVER (rung 4+): 📞 Contacts › Your driver. Shmuel, a real week's wage up front (900; renewed by hand — never a
//    surprise charge). On foot in a town with a place pinged on the 📱 Map (features/pins): "Take me to …" → the black
//    Town Car's card, and she's at its door. Only in the town she's in (the highway is hers to drive).
import { ctx, on, emit, css } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { transit, enterRoom } from "../abroad/kit.js";
import * as ST from "./jetstand.js";
import { JCB } from "./jetcabin.js";
import { JFK as AJ } from "../abroad/jfk.js";
import { JET, JET_LINES as JL, DRIVER, DRIVER_LINES as VL } from "./data.js";
import * as R from "./rules.js";
import { S, live, abroad, holy, now, note } from "./index.js";

const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rungNow = () => (ctx.power && ctx.power.rung) || 0;
export const JX = { log: [], force: {} };
const jlog = (ev, d = {}) => { JX.log.push(Object.assign({ ev, t: Date.now() }, d)); if (JX.log.length > 40) JX.log.shift(); };
const jet = () => (S.jet && typeof S.jet === "object" ? S.jet : (S.jet = { owned: false, owing: 0, flights: 0 }));

css("power-jet", `
.pw-ride { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; align-content: center; gap: 10px; background: #0E0E12; color: #F5F5F5; opacity: 0; pointer-events: none; transition: opacity .45s ease; text-align: center; font-family: var(--font); }
.pw-ride.on { opacity: 1; }
.pw-ride svg { width: min(46vw, 260px); height: auto; animation: pwRoll 1.6s ease-in-out infinite alternate; }
.pw-ride b { font-size: 22px; } .pw-ride small { opacity: .75; font-size: 15px; }
@keyframes pwRoll { from { transform: translateX(-10px); } to { transform: translateX(10px); } }
`);
// the black Town Car, drawn (the driver's card — golden rule 12: a picture, not an emoji)
const TOWNCAR = `<svg viewBox="0 0 220 80" aria-hidden="true"><path fill="#1B1B22" d="M14 52c0-8 4-12 12-13l26-3 22-16c4-3 8-4 13-4h46c6 0 10 2 14 5l20 15 30 4c8 1 12 6 12 13v8c0 3-2 5-5 5H19c-3 0-5-2-5-5z"/>
<path fill="#5C6B7A" d="M80 23c3-2 6-3 10-3h20v16H60zM116 20h19c4 0 7 1 10 3l17 13h-46z"/><rect x="113" y="20" width="3" height="16" fill="#1B1B22"/>
<path fill="#C9CED6" d="M196 46h12v5h-12zM14 47h10v5H14z"/><circle cx="56" cy="64" r="13" fill="#111"/><circle cx="56" cy="64" r="6" fill="#9AA3AE"/>
<circle cx="166" cy="64" r="13" fill="#111"/><circle cx="166" cy="64" r="6" fill="#9AA3AE"/><path fill="#FFE082" d="M204 40h6v4h-6z"/></svg>`;

// ══ ✈️ THE JET ═════════════════════════════════════════════════════════════════════════════════════════════════════
/** She's at JFK (the landside, or inside Terminal 4½). */
export function atJfk() {
    if (JX.force.jfk != null) return !!JX.force.jfk;
    // (landing 4: the jet leaves from its private stand — she's at the private gate in the fence)
    const w = ST.where(), me = ctx.foot && ctx.foot.active && ctx.foot.pos;
    return !!(w && me && Math.hypot(me.x - w.gate.x, me.z - w.gate.z) < 8);
}
/** Can she fly the jet now? dir "out" (to Israel) | "back" (home) → "" | the plain line why not. o.gate: asked AT the
 *  private gate (the stand's ✋ — she's there). */
export function flyWhy(dir, o = {}) {
    const A = ctx.abroad;
    if (!A || !A.on) return JL.notOn;
    if (dir === "out" && abroad()) return "";
    if (jet().owned && ctx.highlife && ctx.highlife.jetWhy) { const w = ctx.highlife.jetWhy(dir); if (w) return w; }   // (ci/highlife: the crew walked)
    if (dir === "out" && !o.gate && !atJfk()) return JL.notJfk;
    const pp = A.passport ? A.passport() : { state: "none" };
    if (pp.state !== "ready") return JL.noPassport;
    if (A.ticket) return JL.hasTicket;
    if (dir === "out") { const f = AJ.lawFile(); if (!f.clean) return JL.file(f.what); }
    return "";
}
/** What Captain Bracha can do now: [{ id, label, sub, ok, why }] (each row always shown; a blocked one says why). */
export function jetRows(o = {}) {
    const J = jet(), dir = abroad() ? "back" : "out", why = flyWhy(dir, o);
    const out = [];
    if (J.owned) out.push({ id: "fly", label: dir === "out" ? JL.rows.fly : JL.rows.home, sub: `N-LULU · ${JET.upkeep} coins every day you play, for the hangar`, ok: !why, why });
    else {
        const cw = why || (wallet.coins < JET.charter ? JL.broke(JET.charter) : "");
        out.push({ id: "charter", label: dir === "out" ? JL.rows.charter(JET.charter) : JL.rows.charterHome(JET.charter), sub: "one way · no lines", ok: !cw, why: cw });
        const bp = buyPrice(), viaBroker = bp > JET.buy;
        if (!abroad()) out.push({ id: "buy", label: JL.rows.buy(bp), sub: viaBroker ? `through Shmear Jet Brokers (no friend in the hangar) · then ${JET.upkeep} every day you play` : `then ${JET.upkeep} coins every day you play (the hangar, the crew)`, ok: wallet.coins >= bp, why: wallet.coins >= bp ? "" : JL.broke(bp) });
    }
    return out;
}
/** What the jet costs HER: the contact's price at rung 4+, else the broker's markup (a price, not a gate — golden rule 14). */
export const buyPrice = () => (rungNow() >= JET.rung ? JET.buy : Math.round(JET.buy * (JET.broker || 1)));
/** Buy the jet (a lease: the coins leave, nothing ever comes back). → the line */
export function buyJet() {
    const J = jet();
    if (J.owned) return JL.bought;
    if (!live() || abroad()) return "";
    const bp = buyPrice();
    if (wallet.coins < bp || !wallet.spend(bp)) return JL.broke(bp);
    J.owned = true; J.owing = 0; J.at = now(); saveSoon();
    note("jet", { buy: bp }); jlog("buy", { n: bp });
    emit("power:jet", { phase: "bought" });
    return JL.bought;
}
/** Fly now ("fly" in her own jet, or "charter"). → "" when she's on her way, else the line why not. */
export function fly(how = "fly", o = {}) {
    if (!live()) return "";
    const dir = abroad() ? "back" : "out";
    const why = flyWhy(dir, { gate: !!o.walk });
    if (why) return why;
    const J = jet();
    if (how === "fly" && !J.owned) return "";
    if (how === "charter" && (wallet.coins < JET.charter || !wallet.spend(JET.charter))) return JL.broke(JET.charter);
    J.flights = (J.flights || 0) + 1; saveSoon();
    note("fly", { dir, how }); jlog("fly", { dir, how });
    emit("power:jet", { phase: "fly", dir, how });
    try { if (ctx.phone && ctx.phone.closePhone && ctx.phone.isOpen) ctx.phone.closePhone(); } catch (e) { /* */ }
    // out from the private gate: she walks through it, across the apron, up the stairs — then aboard
    //  (from 📞 too, when she's on foot at the gate and the jet stands there)
    if (dir === "out" && (o.walk || (ST.JS.g && JX.force.jfk == null && ctx.foot && ctx.foot.active && atJfk()))) { try { AJ.leaveCar(); } catch (e) { /* */ } ST.walkToStairs(() => board(dir)); }
    else board(dir);
    return "";
}
/** The jet's leg in the shape abroad's flights have (the jet bridge reads no / gate / from / to / k). Not a TKA ticket:
 *  `SHARED.tkaBridge` keys on her TKA ticket, so her tube is never shared with a TKA flight's passengers' room. */
export function jetFlight(dir) {
    const out = dir === "out";
    return { k: "jet", dir, no: jet().owned ? JET.tail : JET.charterTail, gate: out ? "The private stand" : "Gate C4",
        from: out ? "New York (JFK)" : "Tel Aviv (TLV)", to: out ? "Tel Aviv (TLV)" : "New York (JFK)", dep: 0 };
}
/** ⚑ ONE PLACE for how she gets aboard. Leave the room she's in / end the walk (her car stays where TKA's boarding leaves it
 *  — abroad/jfk.js › leaveCar), then behind the travel card:
 *   · OUT from JFK: she has just walked up N-LULU's red-carpet stairs on the apron (jetstand.js) → straight into the cabin;
 *   · HOME from Israel (no stand of her own at Ben Gurion): ci/jfk2's ONE boarding entry, `ctx.abroad.bridge({ way: "on" })`
 *     — down the jet bridge, `next()` at the plane's door → the cabin.
 *  The cabin lands her the way the TKA cabin does: up the jet bridge (`way: "off"`), then `ctx.abroad.landed`. */
export function board(dir) {
    try { if (ctx.phone && ctx.phone.closePhone && ctx.phone.isOpen) ctx.phone.closePhone(); } catch (e) { /* */ }
    const f = jetFlight(dir);
    const cabin = () => enterRoom("powerJet", { exit: () => { }, dir, owned: !!jet().owned, f });
    const A = ctx.abroad, viaBridge = dir !== "out" && A && typeof A.bridge === "function";
    const go = viaBridge
        ? () => transit(() => A.bridge({ way: "on", f, next: cabin, line: JL.card(dir), sub: JL.cardSub }), `${f.gate} · ${f.no}`, "Down the jet bridge…", ctx.TEST ? 0.4 : 0.6)
        : () => transit(cabin, JL.card(dir), JL.cardSub, ctx.TEST ? 0.4 : 1.6);
    jlog("board", { dir, via: viaBridge ? "bridge" : "stairs" });
    if (dir === "out") { try { AJ.leaveCar(); } catch (e) { console.warn("[power] car", e); } }
    const r = current();
    if (r && ctx.state === "interior" && !r.disposed) { r.opts.exit = go; r.opts.from = "abroad"; r.leave(); return; }
    if (ctx.foot && ctx.foot.active && ctx.foot.end) { try { ctx.foot.end("jet"); } catch (e) { /* */ } }
    go();
}
/** A played day: the hangar's bill (if she can pay); two unpaid days → it goes back. Never below 0, never a refund. */
export function dayTick() {
    const J = jet();
    if (!live() || !J.owned) return;
    const d = R.jetDay(J, wallet.coins);
    if (d.pay && wallet.spend(d.pay)) { J.owing = 0; jlog("upkeep", { n: d.pay }); }
    else { J.owing = d.owing; if (d.gone) { J.owned = false; J.owing = 0; jlog("lapsed"); post(JL.lapsed); emit("power:jet", { phase: "lapsed" }); } }
    saveSoon();
}
/** ci/highlife: the leasing company takes her jet (the bills' third week behind) → true if there was one to take. */
export function repossess(line) {
    const J = jet();
    if (!J.owned) return false;
    J.owned = false; J.owing = 0; saveSoon();
    jlog("repo"); if (line) post(line);
    emit("power:jet", { phase: "lapsed", by: "highlife" });
    return true;
}
const post = msg => { try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: JET.pilot, emoji: "✈️", color: "#1A237E", msg, thread: JL.name, need: true }); } catch (e) { /* */ } };

function rowsHtml(rows, attr) {
    return rows.map(o => `<button class="btn lp-row${o.ok ? "" : " pw-dim"}" ${attr}="${o.id}"><span class="lp-tx"><b>${esc(o.label)}</b><small>${esc(o.ok ? o.sub : o.why)}</small></span></button>`).join("");
}
function jetRender(el) {
    const J = jet();
    el.innerHTML = `<div class="lp-note">✈️ <b>${esc(JL.name)}</b> — ${esc(abroad() ? JL.askAway : JL.ask)}</div>${rowsHtml(jetRows(), "data-jet")}
        <p class="lp-fine" id="pwJetSaid"></p><p class="lp-fine">${J.owned ? `N-LULU is yours · ${J.flights || 0} flight${J.flights === 1 ? "" : "s"}` : "The jet skips the lines — not the passport."}</p>`;
    const said = l => { const p = el.querySelector("#pwJetSaid"); if (p && l) p.textContent = l; };
    el.querySelectorAll("[data-jet]").forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.jet, o = jetRows().find(x => x.id === id);
        if (!o) return;
        if (!o.ok) { said(o.why); return; }
        if (id === "buy" && b.dataset.armed !== "1") { b.dataset.armed = "1"; const sm = b.querySelector("small"); if (sm) sm.textContent = `Tap again to sign the lease · ${JET.buy.toLocaleString("en-US")} coins`; return; }
        const line = id === "buy" ? buyJet() : fly(id);
        if (line) { jetRender(el); said(line); }
    }));
}

// ══ 🚘 THE DRIVER ═══════════════════════════════════════════════════════════════════════════════════════════════════
const drv = () => (S.driver && typeof S.driver === "object" ? S.driver : (S.driver = { until: 0, rides: 0 }));
export const hired = () => drv().until > now();
/** His week's wage for her: a Macher's rate from the rung, double for somebody he doesn't know (ci/limits — no rung gate). */
export const wage = () => DRIVER.wage * (rungNow() >= DRIVER.rung ? 1 : DRIVER.stranger);
export function hire() {
    if (!live() || abroad()) return "";
    const W = wage();
    if (wallet.coins < W || !wallet.spend(W)) return VL.broke(W);
    const D = drv();
    D.until = Math.max(D.until, now()) + DRIVER.week; saveSoon();
    jlog("hire"); emit("power:driver", { phase: "hired" });
    return VL.hired;
}
/** Where the ping is, if Shmuel can take her: → { p, at } | { why } */
export function rideTo() {
    if (!(ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.town && ctx.town.active)) return { why: VL.notFoot };
    const id = ctx.pins && ctx.pins.current;
    const p = id && ctx.pins.get ? ctx.pins.get(id) : null;
    if (!p) return { why: VL.noPin };
    if (p.town && p.town !== ctx.town.id) return { why: VL.otherTown };
    const at = ctx.pins.target ? ctx.pins.target(p.id) : null;
    if (!at || at.kind !== "at") return { why: VL.otherTown };
    return { p, at };
}
/** Shmuel drives her there: the Town Car's card, then she's at the door. → "" | the line why not */
export function ride() {
    if (!hired()) return "";
    const r = rideTo();
    if (r.why) return r.why;
    try { if (ctx.phone && ctx.phone.closePhone && ctx.phone.isOpen) ctx.phone.closePhone(); } catch (e) { /* */ }
    const el = document.createElement("div");
    el.className = "pw-ride";
    el.innerHTML = `${TOWNCAR}<b>${esc(VL.ride(r.p.name))}</b><small>${esc(VL.rideSub)}</small>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("on"));
    const me = ctx.foot.pos, ax = r.at.x, az = r.at.z;
    const dx = me.x - ax, dz = me.z - az, dl = Math.hypot(dx, dz) || 1;
    const tx = ax + (dx / dl) * 2.2, tz = az + (dz / dl) * 2.2;         // (on the path in front, facing the door)
    let t = 0, moved = false;
    const hold = ctx.TEST ? 0.6 : 2.2;
    ctx.foot.script({
        noPickups: true,
        update(dt, P, F) {
            t += dt;
            if (!moved && t > 0.5) {
                moved = true;
                F.pos.set(tx, 0, tz); F.vel.set(0, 0, 0);
                if (F.lulu && F.lulu.obj) { F.lulu.obj.position.set(tx, 0, tz); F.lulu.obj.rotation.y = Math.atan2(ax - tx, az - tz); }
                F.h = Math.atan2(ax - tx, az - tz);
            }
            if (t >= hold) { el.classList.remove("on"); setTimeout(() => el.remove(), 500); return false; }
            return true;
        },
        abort() { el.remove(); },
    });
    const D = drv(); D.rides = (D.rides || 0) + 1; saveSoon();
    jlog("ride", { to: r.p.id }); emit("power:driver", { phase: "ride", to: r.p.id });
    return "";
}
function driverRender(el) {
    const D = drv(), on = hired(), W = wage();
    const rows = [];
    if (on) {
        const r = rideTo();
        rows.push({ id: "ride", label: r.p ? VL.to(r.p.name) : "🚘 Take me to a place", sub: r.p ? "the black Town Car, at the door" : "", ok: !r.why, why: r.why || "" });
        rows.push({ id: "hire", label: VL.renew(W), sub: `yours until ${new Date(D.until).toLocaleDateString()}`, ok: wallet.coins >= W, why: wallet.coins >= W ? "" : VL.broke(W) });
    } else rows.push({ id: "hire", label: VL.hire(W), sub: "a real week, paid up front", ok: wallet.coins >= W, why: wallet.coins >= W ? "" : VL.broke(W) });
    el.innerHTML = `<div class="lp-note">🚘 <b>${esc(VL.name)}</b> — ${esc(on ? VL.ask : W > DRIVER.wage ? VL.pitchStranger : VL.pitch)}</div>${rowsHtml(rows, "data-drv")}<p class="lp-fine" id="pwDrvSaid"></p>`;
    const said = l => { const p = el.querySelector("#pwDrvSaid"); if (p && l) p.textContent = l; };
    el.querySelectorAll("[data-drv]").forEach(b => b.addEventListener("click", () => {
        const o = rows.find(x => x.id === b.dataset.drv);
        if (!o) return;
        if (!o.ok) { said(o.why); return; }
        const line = o.id === "ride" ? ride() : hire();
        if (line) { driverRender(el); said(line); }
    }));
}

on("boot", () => {
    try {
        if (!ctx.community || !ctx.community.addContact) return;
        ctx.community.addContact({ id: "jet", icon: "✈️", name: JL.name, tag: JL.tag, color: "#1A237E", render: jetRender,
            when: () => live() && !holy() });          // (ci/highlife, golden rule 14: anyone who can pay — the rung only makes it cheaper)
        ctx.community.addContact({ id: "driver", icon: "🚘", name: VL.name, tag: VL.tag, color: "#263238", render: driverRender,
            when: () => live() && !abroad() });           // (ci/limits, golden rule 14: anyone who can pay — the rung only makes it cheaper)
    } catch (e) { console.warn("[power] jet contacts", e); }
});

export const api = { stand: ST.JS, cabin: JCB, where: ST.where, gate: ST.gate, atJfk, flyWhy, jetRows, buyJet, buyPrice, fly, board, dayTick, repossess, hire, hired, rideTo, ride, get jet() { return Object.assign({}, jet()); }, get driver() { return Object.assign({}, drv()); }, JX };
ST.bindJet(api);
