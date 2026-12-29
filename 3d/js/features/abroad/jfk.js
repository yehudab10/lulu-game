// features/abroad/jfk.js — ✈️ TERMINAL 4½, WITH A POINT (the terminal's own builder hook: features/airport/terminal.js
// addBuilder — the hall's model, people and gags stay the airport's; this adds the trip):
//   🎫 THE TKA ISLAND (landside, inside the walkers' loop): Shira sells round trips (two presses, never below 0) and checks
//      you in — economy queues the long line, business the short one; a missed flight is rebooked here (or standby)
//   🛂 SECURITY = the hall's own snake + the BEEP-O-MATIC: with a boarding pass, clearing it is a step of the trip
//   🛂 PASSPORT CONTROL (airside, by gate 18): its own line; Officer Gluckstern checks law's file — warrants, a chase, unpaid
//      camera notices → pay here or she's turned back through the exit lane (the flight is no escape)
//   🎫 GATE 18: boarding by groups on the shared clock (business first); standby boards at the gate's close if she's there
//   🛋️ THE KUGEL LOUNGE (business): rested, once a trip
//   🛬 ARRIVALS, coming home: Ima by the greeters with a sign → home (ctx.onegame.home)
// Every status line ("boards in 6:40 · Gate 18 · you still have to clear security") comes from status() — the same in 📱.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { shared, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { pick } from "../interiors/engine.js";
import { L, SKED, LINES, CLASSES, ISLAND, BOOTH, LOUNGE, LAW, SWITCH, GATEWAY, runTripHooks } from "./data.js";
import { S } from "./region.js";
import * as TK from "./tickets.js";
import { kit, transit, enterRoom } from "./kit.js";
import { Line } from "./line.js";
import * as CO from "./courier.js";
import { dressGate, gateTick, gateFrame } from "./gate.js";
import { boardVia } from "./bridge.js";
import * as FLY from "./fly.js";
import { tone } from "../interiors/fx.js";

const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const SAY = o => Object.assign({}, o);
export const J = { rt: null, line: null, homeComing: false, pc: null, log: [] };
const note = (ev, d = {}) => { J.log.push(Object.assign({ ev, t: Date.now() }, d)); if (J.log.length > 60) J.log.shift(); };
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
export const tripOn = () => SWITCH.on && !dina() && !(ctx.party && ctx.party.active && !ctx.openworld);

/** The one status line for the ✋ and the 📱: "boards in 6:40 · Gate 18 · you still have to clear security" */
/** `at`: the spot this line hangs on ("gate" | "desk" | "pc") — it doesn't tell her where she already is ("Gate 18 · … · Gate 18 · go to Gate 18"). */
export function statusLine(t = TK.nowS(), at = "") {
    const st = TK.status(t);
    if (st.phase === "none") return L.statusNone;
    if (st.phase === "open") return `Return paid · ${L.st.open}`;
    const f = st.f, board = f.dep - SKED.boardOpen - t;
    const when = st.phase === "missed" ? `${f.no} left` : board > 0 ? `${f.no} boards in ${TK.mmss(board)}` : `${f.no} boarding now · departs in ${TK.mmss(st.left)}`;
    const what = st.phase === "missed" ? L.st.missed : TK.standbyReady(st) ? fill(L.st.standbyGo, { left: TK.mmss(TK.standbyLeft(st)) }) : st.standby && st.phase !== "boarded" ? fill(L.st.standby, { gate: f.gate }) : fill(L.st[st.phase] || "", { gate: f.gate });
    if (at && st.phase !== "missed" && !st.standby) {
        if (at === "gate") return st.phase === "passport" ? when : `${when} · ${fill(L.st[st.phase] || "", { gate: f.gate })}`;
        if (at === "desk" && st.phase === "booked") return `${when} · check in here`;
        if (at === "pc" && st.phase === "passport") return `stamped · ${when} · ${f.gate}`;
        if (at === "pc" && st.phase === "security") return when;
    }
    return `${when} · ${f.gate} · ${what}`;
}

// ── law's file at passport control ──
export function lawFile() {
    const Lw = ctx.law, w = Lw && Lw.warrants ? Lw.warrants.length : 0, lv = Lw && typeof Lw.wanted === "number" ? Lw.wanted : 0;
    const sw = (shared.get().wanted || []).length;
    const n = Math.max(w, lv, sw, Lw && Lw.chasing ? 1 : 0);
    let fines = 0;
    try { if (ctx.cameras && ctx.cameras.tickets) for (const t of ctx.cameras.tickets()) fines += Math.max(0, t.owed || 0); } catch (e) { /* none */ }
    const fee = (n > 0 ? LAW.base + LAW.per * n : 0) + fines;
    const what = [n > 0 ? `${n} charge${n > 1 ? "s" : ""}` : "", fines > 0 ? `${fines} coins of camera tickets` : ""].filter(Boolean).join(" and ");
    return { n, fines, fee, what, clean: fee === 0 };
}
/** Settle it all at the booth → true when she's clean. The charges cost what the precinct's fines window asks (50 + 40 a
 *  charge); the camera tickets are paid as their own City Hall bills — exactly those, never her other bills — and nothing
 *  is taken unless the whole quoted sum can be paid. */
export function settleFile() {
    const f = lawFile();
    if (f.clean) return true;
    if (wallet.coins < f.fee) return false;
    const refs = [];
    try { if (ctx.cameras && ctx.cameras.tickets) for (const t of ctx.cameras.tickets()) if ((t.owed || 0) > 0) refs.push(...(t.refs || [])); } catch (e) { /* none */ }
    if (f.n > 0) {
        if (!wallet.spend(LAW.base + LAW.per * f.n)) return false;
        shared.update(s => { s.wanted = []; });
        try { if (ctx.law && ctx.law.clearWanted) ctx.law.clearWanted(); } catch (e) { console.error(e); }
        try { if (ctx.law && ctx.law.standDown) ctx.law.standDown("passport"); } catch (e) { /* */ }
        emit("law:cleared", { by: "passport" });
    }
    if (f.fines > 0) { try { if (ctx.cityhall && ctx.cityhall.tax) ctx.cityhall.tax.payOnly(refs, "passport"); } catch (e) { console.error(e); } }
    return lawFile().clean;
}

// ── the room ──
function builder(rt, api) {
    if (!tripOn()) return;
    J.rt = rt; J.line = null; J.pc = null;
    const d = rt.data, C = d.crowd, B = kit(rt);
    // 🎫 the TKA island: a white counter, a navy front, the sign on two poles
    const I = ISLAND;
    B.box(I.w, 1.0, 0.7, "#ECEFF1", I.x, 0.5, I.z);
    B.box(I.w + 0.1, 0.06, 0.8, "#1A237E", I.x, 1.03, I.z);
    B.box(I.w, 0.5, 0.04, "#1A237E", I.x, 0.55, I.z + 0.37);
    B.box(0.5, 0.4, 0.05, "#263238", I.x + 0.7, 1.28, I.z - 0.08);
    for (const s of [-1, 1]) B.box(0.08, 2.6, 0.08, "#90A4AE", I.x + s * (I.w / 2 - 0.1), 1.3, I.z - 0.3);
    B.sign(["TKA", "TRANS KUGEL AIRLINES · TEL AVIV"], I.x, 2.75, I.z - 0.3, I.w, 0.75, { bg: "#1A237E", fg: ["#FFD54F", "#FFFFFF"], font: 90, sizes: [1.25, 0.42], emissive: 0.35 });
    B.col("tkaIsland", I.x - I.w / 2 - 0.1, I.x + I.w / 2 + 0.1, I.z - 0.95, I.z + 0.4);
    // a rope line beside it (economy) — stanchions along the queue
    for (let i = 0; i < 7; i++) { const x = I.line.x0 + i * I.line.dx; B.cyl(0.04, 0.95, "#B0BEC5", x, 0.47, I.line.z - 0.48); B.cyl(0.04, 0.95, "#B0BEC5", x, 0.47, I.line.z + 0.48); }
    B.box(6 * I.line.dx, 0.05, 0.03, "#1A237E", I.line.x0 + 3 * I.line.dx, 0.9, I.line.z - 0.48);
    B.box(6 * I.line.dx, 0.05, 0.03, "#1A237E", I.line.x0 + 3 * I.line.dx, 0.9, I.line.z + 0.48);
    const agent = C.add({ id: "tka", look: "woman", x: I.x - 0.5, z: I.z - 0.55, ry: 0, top: "#1A237E", hair: "#4E342E", named: true });
    // 🛂 outbound passport control: a booth by gate 18
    const P = BOOTH;
    B.box(1.4, 1.15, 0.9, "#546E7A", P.x, 0.58, P.z);
    B.box(1.5, 0.06, 1.0, "#263238", P.x, 1.18, P.z);
    B.box(1.4, 0.7, 0.04, "#B3E5FC", P.x, 1.55, P.z + 0.45).material = rt.own(new THREE.MeshStandardMaterial({ color: "#B3E5FC", transparent: true, opacity: 0.35 }));
    B.sign(["PASSPORT CONTROL", "ALL TKA PASSENGERS"], P.x, 2.35, P.z - 0.1, 1.7, 0.5, { bg: "#263238", fg: ["#FFFFFF", "#FFD54F"], font: 70, emissive: 0.3 });
    B.col("tkaBooth", P.x - 0.75, P.x + 0.75, P.z - 0.5, P.z + 0.5);
    const officer = C.add({ id: "pcOfficer", look: "cop", x: P.x, z: P.z - 0.75, ry: 0, named: true });
    // 🛋️ the Kugel Lounge: a gold rope round two armchairs + a tray of rugelach
    const Lg = LOUNGE;
    B.box(1.2, 0.45, 0.8, "#6D4C41", Lg.x - 0.7, 0.23, Lg.z); B.box(1.2, 0.45, 0.8, "#6D4C41", Lg.x + 0.7, 0.23, Lg.z);
    B.box(0.5, 0.5, 0.5, "#D7CCC8", Lg.x, 0.25, Lg.z); B.col("tkaLounge", Lg.x - 1.3, Lg.x + 1.3, Lg.z - 0.4, Lg.z + 0.4);      // (she walked straight through them)
    for (const s of [-1, 1]) B.box(0.05, 1.8, 0.04, "#C9A227", Lg.x + s * 0.62, 0.9, Lg.z - 0.58);      // (the sign's two posts)
    B.sign(["KUGEL LOUNGE", "BUSINESS CLASS"], Lg.x, 1.6, Lg.z - 0.55, 1.4, 0.42, { bg: "#3E2723", fg: ["#FFD54F", "#FFFFFF"], font: 70 });
    // 🛫 a gate you can find (gate.js): the signs at each decision point, TKA's board, the podium, the lantern, the jet-bridge door
    dressGate(rt, B);
    B.bake();

    // ── hotspots ──
    rt.hot({ id: "tka", x: I.x + 0.2, z: I.z + 1.0, r: 1.4, label: () => `🎫 TKA · ${statusLine(undefined, "desk")}`, action: r => desk(r, agent) });
    rt.hot({ id: "tkaPassport", x: P.x - 0.2, z: P.z + 1.2, r: 1.2, label: () => `🛂 Passport control${S.ticket ? " · " + statusLine(undefined, "pc") : ""}`, action: r => booth(r, officer) });
    rt.hot({ id: "tkaLounge", x: Lg.x, z: Lg.z - 0.9, r: 1.2, label: "🛋️ Go in the Kugel Lounge", action: r => lounge(r) });
    // the gate desk: boarding (the hall's own desk gag when there's nothing to board)
    const gh = rt.hots.find(h => h.id === "gateDesk");
    if (gh) {
        const orig = gh.action, origLabel = gh.label;
        gh.label = () => (S.ticket && TK.status().f && TK.status().dir === "out" ? `🎫 Gate 18 · ${statusLine(undefined, "gate")}` : (typeof origLabel === "function" ? origLabel(rt) : origLabel));
        gh.action = async r => { if (S.ticket && S.ticket.leg === "out" && await gateDesk(r)) return; return orig(r, gh); };
        // (her gate's ✋ is the podium's near end, facing the agent — it was wedged between the desk and the seats, the camera
        //  in her hair; the gate seats' "Sit down" a step away stands aside while she's flying from here)
        gh.x = GATEWAY.scan.x; gh.z = GATEWAY.scan.z; gh.r = 1.6;
        const sh = rt.hots.find(h => h.id === "seats0"), en0 = sh && sh.enabled;
        if (sh) sh.enabled = r2 => (!en0 || en0(r2)) && !(gateReady() && Math.hypot(r2.lulu.obj.position.x - gh.x, r2.lulu.obj.position.z - gh.z) < 2.2);
        // (…and while passport control is her next step, the officer's ✋ is the only one in front of the booth: the seats behind her
        //  and the gate desk beside it won it from him, and she missed the plane sitting down)
        const pcSpot = { x: P.x - 0.2, z: P.z + 1.2 };
        for (const id of ["gateDesk", "seats0", "seats1"]) { const h = rt.hots.find(q => q.id === id), en = h && h.enabled; if (h) h.enabled = r2 => (!en || en(r2)) && !(stampNext() && Math.hypot(r2.lulu.obj.position.x - pcSpot.x, r2.lulu.obj.position.z - pcSpot.z) < 1.25); }
    }
    // the ticker: lines, boarding calls, a missed flight, standby
    d.tka = { called: 0, said: 0, looked: false };
    rt.every(0.25, 0.25, () => tick(rt, 0.25), { gate: false, mine: true });
    rt.every(0, 0, r => { const t = r.t, dt = Math.min(0.1, t - (r.data.tkaT == null ? t : r.data.tkaT)); r.data.tkaT = t; gateFrame(r, dt); }, { gate: false, mine: true });
    // 🛬 coming home: she walks out of the arrivals doors; Ima waits by the greeters with a sign
    if (J.homeComing) arriveHome(rt);
}
const tkaSay = (rt, text, agent, sp = L.tka) => { if (agent) { agent.talkT = 99; agent.faceTo = rt.lulu.obj.position; } return rt.say(sp.who, text, SAY(sp)).then(x => { if (agent) { agent.talkT = 0; agent.faceTo = null; } return x; }); };

/** 🎫 Shira at the TKA island: buy · check in (the line) · a missed flight · just looking. */
async function desk(rt, agent) {
    TK.offPlane();
    const st = TK.status();
    if (st.phase === "none") return sell(rt, agent);
    if (st.phase === "missed") return missed(rt, agent);
    if (st.dir !== "out") return tkaSay(rt, "Your return's from Tel Aviv, motek — this is New York. Have a nice trip!", agent);
    if (st.phase === "booked") {
        if (J.line && !J.line.done) return checkin(rt, agent);
        // (she might only be asking — Shira asks before she's put in the line)
        const k = await rt.choose(L.tka.who, fill(L.checkinQ, { no: st.f.no }), ["✅ Check me in", "‹ Not yet"], SAY(L.tka));
        if (rt.disposed || k !== 0) return;
        return checkin(rt, agent);
    }
    return tkaSay(rt, `${statusLine()}. Go, go!`, agent);
}
/** Buy: pick a flight + class (press 1) → confirm (press 2). */
export async function sell(rt, agent) {
    await tkaSay(rt, pick(L.hello), agent);
    if (rt.disposed) return;
    const pp = TK.passport();
    if (pp.state === "none") { await tkaSay(rt, L.noPassport, agent); return; }
    if (pp.state === "applied") { await tkaSay(rt, fill(L.passportWait, { left: TK.mmss(pp.left) }), agent); return; }
    const offers = [], withMe = f => { const l = FLY.pals(f.k, "out"); return l.length ? ` · 👯 ${FLY.names(l)}` : ""; };
    for (const f of TK.onSale("out")) for (const cls of ["economy", "business"]) offers.push({ f, cls, price: TK.fare(f, cls) });
    const opts = offers.map(o => `${CLASSES[o.cls].emoji} ${o.f.no} · ${TK.clockOf(o.f.dep)} (in ${TK.mmss(o.f.dep - TK.nowS())})${o.f.redeye ? " · red-eye" : ""} · ${CLASSES[o.cls].name} · ${o.price.toLocaleString("en-US")} 💰${withMe(o.f)}`).concat(["‹ Just looking"]);
    const i = await rt.choose(L.tka.who, L.pickFlight, opts, SAY(L.tka));
    if (rt.disposed || i < 0 || i >= offers.length) return;
    const o = offers[i];
    const k = await rt.choose(L.tka.who, fill(L.confirm, { no: o.f.no, when: TK.clockOf(o.f.dep), cls: CLASSES[o.cls].name, price: o.price.toLocaleString("en-US") }), [`✅ Buy · ${o.price.toLocaleString("en-US")} 💰`, "‹ No"], SAY(L.tka));
    if (rt.disposed || k !== 0) return;
    const r = TK.buy(o.f.k, o.cls);
    if (!r.ok) { await tkaSay(rt, r.why === "broke" ? L.broke : r.why === "gone" ? "That one just closed. Pick another?" : "Hmm.", agent); return; }
    note("buy", { k: o.f.k, cls: o.cls, price: r.price });
    await tkaSay(rt, fill(L.bought, { no: o.f.no, gate: o.f.gate, close: TK.mmss(SKED.checkinClose) }), agent);
    // (features/bank: the TKA card — Shira's pitch at her own counter, once a real day; off / no account = nothing)
    if (!rt.disposed && ctx.bank && ctx.bank.offerAt) await ctx.bank.offerAt("tka", { say: (t) => tkaSay(rt, t, agent), choose: (t, o2) => rt.choose(L.tka.who, t, o2, SAY(L.tka)) });
}
/** Check-in: business is called straight up; economy queues (a real line). */
async function checkin(rt, agent) {
    const tk = S.ticket, st = TK.status();
    if (J.line && !J.line.done) { rt.bubble(L.lineIn, rt.lulu.obj, 2); return; }
    const biz = tk.cls === "business";
    const C = rt.data.crowd, I = ISLAND;
    const done = async () => {
        if (rt.disposed) return;
        const s = TK.status();
        if (s.phase === "missed") return missed(rt, agent);
        const seat = TK.seatFor(s.f.k, tk.cls);
        TK.advance("checkin", seat);
        note("checkin", { k: s.f.k, seat: seat.seat });
        emit("stat", { id: "abroadCheckins", n: 1 });
        await tkaSay(rt, fill(biz ? L.checkinBiz : L.checkinAsk, { no: s.f.no, group: seat.group, seat: seat.seat }), agent);
        await CO.declare(rt, SAY(L.tka));     // (📦 a courier favour: declared here)
        await runTripHooks("checkin", rt, { dir: "out", agent, cls: tk.cls, sp: SAY(L.tka) });     // (🧳 features/purpose: her suitcase)
    };
    const n = biz ? LINES.checkin.business : LINES.checkin.economy;
    J.line = new Line(rt, C, { id: "checkin", ahead: n, step: LINES.checkin.step, face: -Math.PI / 2, mates: biz ? [] : L.mates.slice(0, 3),
        slot: i => (i === 0 ? { x: I.x + 0.2, z: I.z + 0.95 } : { x: I.line.x0 + (i - 1) * I.line.dx, z: I.line.z }),
        exit: { x: I.x - 3.5, z: I.z + 1.9 },
        onTurn: () => { J.line = null; done(); }, onLost: () => { J.line = null; } });
    // (the island's own ✋ sits at slot 0 — she faces Shira there)
    J.line.face = -Math.PI / 2;
    await J.line.join();
}
async function missed(rt, agent, sp = L.tka) {
    const say = (r, t, a) => tkaSay(r, t, a, sp);
    const st = TK.status();
    TK.markMissed();
    const f0 = st.f, ago = Math.max(0, TK.nowS() - (f0.dep - SKED.gateClose));
    await say(rt, fill(L.missed, { no: f0.no, ago: TK.mmss(ago) }), agent);
    if (rt.disposed) return;
    const nx = TK.nextAfterMiss(), feeNow = TK.rebookFee();
    if (feeNow === 0) {
        const r = TK.rebook("fee");
        note("rebook", { how: "free", k: r.f.k });
        await say(rt, fill(L.rebookFree, { no: r.f.no, when: TK.clockOf(r.f.dep) }), agent);
        return;
    }
    const k = await rt.choose(sp.who, fill(L.rebook, { no: nx.no, when: TK.clockOf(nx.dep), fee: feeNow }), [`🔁 Take the next flight · ${feeNow} 💰`, "🧍 Standby: wait for an empty seat (free)", "‹ Later"], SAY(sp));
    if (rt.disposed || k < 0 || k > 1) return;
    const r = TK.rebook(k === 0 ? "fee" : "standby");
    if (!r.ok) { await say(rt, L.broke + " Standby's free, motek.", agent); return; }
    note("rebook", { how: k === 0 ? "fee" : "standby", k: r.f.k });
    await say(rt, k === 0 ? fill(L.bought, { no: r.f.no, gate: r.f.gate, close: TK.mmss(SKED.checkinClose) }) : fill(L.standby, { no: r.f.no }), agent);
}

/** 🛂 Outbound passport control: its own line, then the law check. */
async function booth(rt, officer) {
    const st = TK.status(), pc = SAY(L.pc);
    if (!S.ticket || st.dir !== "out" || st.phase === "none") return rt.say(L.pc.who, "Passport control's for passengers, hon. You look like a passenger of LIFE, but no.", pc);
    if (st.phase === "missed") return rt.say(L.pc.who, `${st.f.no}? That plane's gone. TKA's desk can sort you out — landside, past the exit lane.`, pc);
    if (st.phase === "booked") return rt.say(L.pc.who, "Check in first — the TKA counter, landside. Then security. Then me. I'm the dessert.", pc);
    if (st.phase === "checkin") return rt.say(L.pc.who, "Security first, then me. How did you even get over here? …Don't tell me.", pc);
    if (st.phase !== "security") return rt.say(L.pc.who, `You're stamped! ${statusLine()}.`, pc);
    if (J.pc && !J.pc.done) { rt.bubble(L.lineIn, rt.lulu.obj, 2); return; }
    const P = BOOTH;
    J.pc = new Line(rt, rt.data.crowd, { id: "passport", ahead: LINES.passport.ahead, step: LINES.passport.step, face: Math.PI, mates: L.mates.slice(3, 5),
        slot: i => (i === 0 ? { x: P.x - 0.2, z: P.z + 1.2 } : { x: P.line.x0 + (i - 1) * P.line.dx, z: P.line.z }),
        exit: { x: P.x + 2.2, z: P.z + 1.6 },
        onTurn: () => { J.pc = null; stamp(rt, officer); }, onLost: () => { J.pc = null; } });
    await J.pc.join();
}
async function stamp(rt, officer) {
    const pc = SAY(L.pc);
    if (officer) { officer.talkT = 99; officer.faceTo = rt.lulu.obj.position; }
    try {
        await rt.say(L.pc.who, pick(L.pcHello), pc);
        if (rt.disposed) return;
        await rt.say(L.pc.who, pick(L.pcPhoto), pc);
        if (rt.disposed) return;
        const file = lawFile();
        if (!file.clean) {
            note("pcWanted", { fee: file.fee, n: file.n, fines: file.fines });
            const k = await rt.choose(L.pc.who, fill(L.pcWanted, { what: file.what, fee: file.fee }), [`💳 Settle it · ${file.fee} 💰`, "🙅 No"], pc);
            if (rt.disposed) return;
            if (k === 0 && settleFile()) { await rt.say(L.pc.who, L.pcPaid, pc); }
            else {
                await rt.say(L.pc.who, k === 0 ? L.pcBroke : L.pcTurned, pc);
                emit("abroad:turnedBack", { fee: file.fee });
                note("turnedBack", { fee: file.fee });
                const ex = rt.spot("exitLane"), ew = rt.spot("exitWrong");
                if (ex && !rt.disposed) { await rt.walkTo(ex.x, ex.z, 4); if (ew && !rt.disposed) await rt.walkTo(ew.x, ew.z, 3); }
                return;
            }
        }
        TK.advance("passport");
        emit("stat", { id: "abroadStamps", n: 1 });
        if (officer) rt.burst(new THREE.Vector3(BOOTH.x, 1.3, BOOTH.z + 0.4), ["#1565C0", "#FFFFFF"], 8, 1.2, 0.05);
        await rt.say(L.pc.who, L.pcStamp, pc);
    } finally { if (officer) { officer.talkT = 0; officer.faceTo = null; } }
}

/** 🎫 Gate 18: board when her group's called; true when it handled the ✋. */
async function gateDesk(rt) {
    const st = TK.status(), g = SAY(L.gate);
    if (st.phase === "missed") { await rt.say(L.gate.who, fill(L.gateClosed, { no: st.f.no }).replace(/ — TKA.*$/, "…"), g); if (!rt.disposed) await missed(rt, rt.data.A && rt.data.A.gate, L.gate); return true; }
    if (st.phase === "security" || st.phase === "checkin") { await rt.say(L.gate.who, L.gateFirst[st.phase], g); return true; }
    if (st.phase !== "passport") return false;
    const now = TK.groupNow(st.f);
    if (st.standby && !TK.standbyReady(st)) { await rt.say(L.gate.who, fill(L.standby, { no: st.f.no }), g); return true; }
    if (!st.standby && now < st.group) {
        // (ci/freedom: she may try to board early — the agent decides, once a leg; no → the last group)
        const k = await rt.choose(L.gate.who, fill(L.gateNotYet, { group: st.group, now: Math.max(0, now) || "nobody yet" }), [L.early.wait, L.early.try], g);
        if (rt.disposed || k !== 1) return true;
        const r = TK.tryEarly(now);
        await rt.say(L.gate.who, fill(pick(r.ok ? L.early.ok : L.early.no), { group: r.group }), g);
        if (!r.ok || rt.disposed) return true;
    }
    // the scan: one beep, the podium's light goes green, and she's through
    const G = rt.data.gateway, agent = rt.data.A && rt.data.A.gate;
    if (agent) { agent.talkT = 99; agent.faceTo = rt.lulu.obj.position; }
    try { tone(1320, 0.12, "sine", 0.09, 1320); } catch (e) { /* no audio */ }
    if (G) G.scan = 1.2;
    rt.burst(new THREE.Vector3(GATEWAY.podium.x, 1.25, GATEWAY.podium.z + 0.3), ["#69F0AE", "#FFFFFF"], 8, 1.0, 0.05);
    TK.HOLD.k = st.f.k;
    FLY.claim(st); const seat = S.ticket.out.seat || st.seat;
    try { await rt.say(L.gate.who, fill(L.gateBoard, { group: st.group, seat }), g); } finally { if (rt.disposed) TK.HOLD.k = null; }
    if (agent) { agent.talkT = 0; agent.faceTo = null; }
    if (!rt.disposed) board(rt);
    return true;
}
/** Is passport control what comes next? */
function stampNext() { const st = TK.status(); return !!S.ticket && st.dir === "out" && st.phase === "security"; }
/** Is she stamped, flying out of this gate (the podium's ✋ is hers)? */
function gateReady() { const st = TK.status(); return !!S.ticket && st.dir === "out" && (st.phase === "passport" || st.phase === "missed"); }
/** Through the podium, down the rope lane, through the door → the jet bridge (bridge.js) → the cabin. */
export function board(rt) {
    const st = TK.status(), sb = !!st.standby;
    if (sb) { S.ticket.out.standby = false; FLY.claim(st); st.seat = S.ticket.out.seat; }
    TK.advance("boarded"); FLY.publish();
    note("board", { k: st.f.k, standby: sb });
    emit("abroad:board", { k: st.f.k, dir: st.dir });
    // her car stays where it is (cars keep their own rules — JFK's lot is the safe spot)
    try { leaveCar(); } catch (e) { console.warn("[abroad] car", e); }
    return boardVia(rt, { f: st.f, seat: st.seat, walk: GATEWAY.walk, door: `Gate 18 · ${st.f.no}`,
        line: `${st.f.no} · ${st.f.from} → ${st.f.to.replace(/ *\(.*\)$/, "")}`, sub: "Boarding…", next: () => enterRoom("tkaCabin", { exit: () => { } }) });
}
/** The car she was using is left where it stands (features/cars' own record + rules: towed if it's somewhere silly). */
export function leaveCar() {
    const C = ctx.cars;
    if (!C || !C.list) return;
    const w = C.list().find(x => x.kind === "with");
    if (!w || !ctx.car || !ctx.car.pos) return;
    const p = (ctx.foot && ctx.foot.parkedCar) || ctx.car.pos;
    C.leaveAt(w.key, { kind: "left", x: p.x, z: p.z, h: p.h || ctx.car.h || 0 });
}
async function lounge(rt) {
    const st = TK.status(), lg = SAY(L.lounge);
    if (!S.ticket || (S.ticket.cls !== "business" && !(ctx.bank && ctx.bank.lounge && ctx.bank.lounge())) || !(st.phase === "security" || st.phase === "passport")) return rt.say(L.lounge.who, L.loungeNo, lg);
    await rt.say(L.lounge.who, pick(L.loungeIn), lg);
    const L2 = S.ticket[S.ticket.leg];
    if (!L2.lounge && ctx.perks && ctx.perks.give) { L2.lounge = true; ctx.perks.give("rested", { from: "the Kugel Lounge" }); }
}

/** On standby and in the hall when her seat is called: it's hers. The plane doesn't leave without somebody it has called, however long the phone
 *  lay on the table (a pause, another app): the doors wait till she's walked on, or out of the hall. */
export function holdSeat() {
    const rt = J.rt, L2 = S.ticket && S.ticket.leg === "out" && S.ticket.out;
    if (!rt || rt.disposed || rt.data.side !== "air" || !L2 || !L2.standby || L2.step !== "passport" || L2.k == null || L2.missedK === L2.k) return;
    if (TK.depOf(L2.k) - TK.nowS() <= SKED.gateClose + SKED.standbyOpen) TK.HOLD.k = L2.k;
}
// ── the ticker (4 Hz while she's in the hall) ──
function tick(rt, dt) {
    if (rt.disposed || !tripOn()) return;
    holdSeat();
    if (J.line) J.line.tick(dt);
    if (J.pc) J.pc.tick(dt);
    const st = TK.status();
    if (!S.ticket || st.dir !== "out" || !st.f) return;
    const d = rt.data, gate = d.A && d.A.gate;
    gateTick(rt, J);
    // boarding calls over the gate (a bubble on the agent — the hall's PA style, no toasts): once when boarding opens, once
    // for HER group — not a nag (ci/jfk2)
    const g = TK.groupNow(st.f);
    if (g > d.tka.called && g <= SKED.groups && st.left > SKED.gateClose && gate) {
        d.tka.called = g;
        if (g === 1 || g === st.group) rt.bubble(fill(L.gateCall, { no: st.f.no, g }) + (g === st.group && st.phase === "passport" ? " That's you!" : ""), gate.anchor, 2.6);
    }
    // …and when it's her group, one calm look toward the gate (once; never while she sits at the window or talks)
    const P = GATEWAY.podium, far = Math.hypot(rt.lulu.obj.position.x - P.x, rt.lulu.obj.position.z - P.z) > 6;
    if (!d.tka.looked && st.phase === "passport" && !st.standby && g >= st.group && g <= SKED.groups && st.left > SKED.gateClose && d.side === "air") {
        if (!far) d.tka.looked = true;          // (she's already there: no look)
        else if (!ctx.dialogOpen && !rt.busy && !rt.focusAt && !d.sit) {
            d.tka.looked = true;
            rt.focusAt = new THREE.Vector3(P.x, 1.2, P.z);
            rt.wait(1.6).then(() => { if (!rt.disposed && rt.focusAt && rt.focusAt.x === P.x) rt.focusAt = null; });
        }
    }
    // standby, airside: two minutes before the gate closes there IS a seat. She walks on when she's ready (the podium's ✋) — with whoever
    // she's flying with. Still there when it closes (away from the phone, a pause): the agent comes and gets her
    if (TK.standbyReady(st) && d.side === "air") {
        const last = st.left <= SKED.gateClose + 2;
        if (!d.tka.standby && !last && !ctx.dialogOpen && !rt.busy) {
            d.tka.standby = true; d.tka.looked = true;
            const l = FLY.pals(st.f.k, "out").filter(q => q.step === 1);
            rt.say(L.gate.who, fill(l.length ? L.standbyPals : L.standbyCall, { left: TK.mmss(TK.standbyLeft(st)), who: FLY.names(l) }), SAY(L.gate));
        } else if (last && !d.tka.last && !ctx.dialogOpen && !rt.busy) {
            d.tka.last = true;
            rt.say(L.gate.who, d.tka.standby ? L.standbyLast : L.standbyWon, SAY(L.gate)).then(() => { if (!rt.disposed) board(rt); else TK.HOLD.k = null; });
        }
        return;
    }
    // missed: the gate closed without her
    if (st.phase === "missed" && S.ticket.out.missedK !== st.f.k) {
        TK.markMissed();
        if (gate) rt.bubble(`Final call for ${st.f.no}… the doors are closed.`, gate.anchor, 3);
        note("missed", { k: st.f.k });
    }
}

// ── 🛬 home again ──
function arriveHome(rt) {
    J.homeComing = false;
    const d = rt.data, C = d.crowd, a = rt.spot("arrivalsTalk") || { x: -2, z: -3.6 };
    rt.lulu.obj.position.set(a.x, 0, a.z - 0.5); rt.lulu.obj.rotation.y = 0; d.enterSaid = true;      // ("An airport!" is for somebody who hasn't just flown twice)
    for (const id of ["arrivals", "greeters"]) { const h = rt.hots.find(q => q.id === id), en = h && h.enabled; if (h) h.enabled = r => (!en || en(r)) && !d.imaHere; }
    d.imaHere = true;
    try { api().debug.arrive(); } catch (e) { /* */ }
    // (Ima straight ahead of her with nobody in between, and the first look is at her: she stood among the taxi drivers' signs, behind two of them)
    const home = { x: a.x + 0.95, z: a.z + 4.2 }, meet = { x: a.x + 0.55, z: a.z + 0.75 };
    if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = 0;
    const ima = C.add({ id: "imaHome", look: "woman", x: home.x, z: home.z, ry: Math.PI + 0.4, top: "#AD1457", hair: "#3E2723", pose: { hold: true }, named: true });
    const B = kit(rt);
    const sg = B.sign([L.imaSign], home.x, 2.05, home.z - 0.15, 1.3, 0.45, { ry: Math.PI, bg: "#FFFFFF", fg: "#AD1457", font: 60, border: "#F48FB1" });
    rt.wait(1.0).then(() => { if (!rt.disposed) rt.bubble("MAMELE!! OVER HERE!!", ima.anchor, 2.6); });
    // …and she doesn't wait: she comes, sign and all
    rt.wait(1.5).then(() => { if (!rt.disposed) C.walkTo(ima, meet.x, meet.z, 2.1).then(() => { ima.ry = Math.PI; }); });
    const hot = rt.hot({ id: "imaHome", x: home.x, z: home.z - 0.8, r: 1.9, label: "👩 Ima — go home", action: async r => {
        ima.talkT = 99; ima.faceTo = r.lulu.obj.position; ima.hugT = 1.6;
        await r.say(L.imaPickup.who, pick(L.imaLines), SAY(L.imaPickup));
        goHome(r);
    } });
    rt.every(0, 0, () => { if (hot) { hot.x = ima.x; hot.z = ima.z - 0.6; } if (sg && sg.position) sg.position.set(ima.x, 2.05, ima.z - 0.15); }, { gate: false, mine: true });
    rt.opts.exit = () => homeNow();
}
function goHome(rt) { rt.opts.exit = () => homeNow(); rt.leave(); }
function homeNow() {
    emit("abroad:home", {});
    try { if (ctx.onegame && ctx.onegame.home) { ctx.onegame.home({ via: "abroad", line: "Welcome home, mamele! Now — tell me EVERYTHING. Did you eat?" }); return; } } catch (e) { console.error("[abroad] home", e); }
    import("../../core/ctx.js").then(m => m.setState("title"));
}
const api = () => ctx.airport && ctx.airport.terminal;
/** Land at JFK (the return flight): into the hall through the arrivals doors. */
export function landAtJfk() {
    J.homeComing = true;
    return enterRoom("terminal", { exit: () => homeNow(), from: "abroad" });
}

on("boot", () => { try { const T = api(); if (T && T.addBuilder) T.addBuilder(builder); } catch (e) { console.warn("[abroad] terminal", e); } });
// security with a boarding pass = a step of the trip
on("airport:scanned", () => { const st = TK.status(); if (tripOn() && st.dir === "out" && st.phase === "checkin") { TK.advance("security"); note("security", {}); } });
on("interior:leave", e => { if (e && e.id === "terminal") { if (J.line) J.line.done = true; if (J.pc) J.pc.done = true; J.line = J.pc = null; J.rt = null; if (!TK.inAir()) TK.HOLD.k = null; } });
export const JFK = { holdSeat, statusLine, lawFile, settleFile, desk, sell, board, leaveCar, landAtJfk, J };
