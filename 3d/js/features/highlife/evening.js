// features/highlife/evening.js — 🌃 LANDING 3, ONE EVENING (A): THE INVESTORS' DINNER at the Gevaldik Grill on Gelt Street
// (ci/wallst's room `grill`, its gate + room hook). Who gets invited is decided by people: a bonus week (finance:bonus), the
// boiler room's dinner (finance:party — the car's on the firm, the cheque already paid), holding a lot, or power's standing.
// Anyone else can slip Mr. Faivel something (he may keep it and stay "full"). At the round table three people pitch —
// cousin Shloimy's idea, a CEO's private placement (ctx.corp's companies), Mr. Bupkis's merger that City Hall must sign
// (or an envelope signs it faster: BRIBING A PUBLIC SERVANT); then THE CHEQUE — pick it up, reach for it slowly, put it on
// Mr. Zeitlin's account (THE BILLS), or expense it to the firm (the auditor may notice: EXPENSE FRAUD). On the way out,
// the evening goes on: Lenny's private table (table.js) and the party in the TKA's top suite (party.js).
// 🚗 A town car takes her to the Grill from anywhere (Zeitlin's card while an invitation stands) — Manhattan on or off.
import * as THREE from "three";
import { ctx, on, emit, setState } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { EVE, EVE_LINES as E } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, heat, warm, roll, letter, fine, warrant, note, owe } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const GRILL = { emoji: "🥩", color: "#5d1f1a", name: "The Gevaldik Grill" };
export const EV = { force: {}, rt: null };          // tests: force.cheque (0…3), force.pitch = [i, i, i] (row per pitch), force.quiet
export const st = () => {
    if (!S.eve || typeof S.eve !== "object") S.eve = {};
    const e = S.eve;
    if (!Array.isArray(e.deals)) e.deals = [];
    if (!Array.isArray(e.later)) e.later = [];
    if (e.invAt == null) e.invAt = -99;
    e.rep = e.rep | 0;
    return e;
};
const rung = () => { try { return ctx.power && ctx.power.on ? ctx.power.rung | 0 : 0; } catch (x) { return 0; } };
const bonusWeek = () => (S.bonusTo | 0) > S.played;
/** Is an invitation standing (sent, not yet used, not stale)? */
export const invited = () => { const e = st(); return !!(e.inv && S.played - e.inv.day <= 2 && !e.inv.used); };
/** Why she'd be invited now ("" = she isn't): a person decides, from what's true. */
export function whyInvite() {
    if (bonusWeek()) return "bonus";
    if (wallet.coins >= EVE.invite.coins) return "rich";
    if (rung() >= EVE.invite.rung) return "rung";
    return "";
}
export function invite(kind) {
    if (!live() || holy()) return false;
    const e = st();
    e.inv = { from: kind, day: S.played, paid: kind === "party", used: false };
    e.invAt = S.played; e.seated = false; e.done = false;
    letter(GRILL.name, E.invite[kind] || E.invite.rich, GRILL.emoji, GRILL.color, GRILL.name, "invite");
    saveSoon(); note("invite", { kind }); emit("highlife:invite", { kind });
    return true;
}
/** A STANDING invitation (she's a founder / partner on Gelt Street: finance's top ranks): a table every night, no letter
 *  after the first — Mr. Faivel knows her. */
export function standing(why = "founder") {
    if (!live()) return false;
    const e = st(), first = !e.standing;
    e.standing = why; saveSoon();
    if (first) { letter(GRILL.name, E.invite.founder, GRILL.emoji, GRILL.color, GRILL.name, "invite"); note("standing", { why }); emit("highlife:invite", { kind: "founder" }); }
    if (!invited() && !holy()) { e.inv = { from: "founder", day: S.played, paid: false, used: false }; e.seated = false; e.done = false; }
    return first;
}
/** A played day: the deals settle; an invitation comes when there's a reason and a few days have passed. */
export function day() {
    const e = st();
    if (e.standing && !holy() && !invited()) { e.inv = { from: "founder", day: S.played, paid: false, used: false }; e.seated = false; e.done = false; }
    for (const d of e.deals) {
        if (d.done || S.played < d.due) continue;
        d.done = true;
        if (d.kind === "cousin") { if (d.back > 0) wallet.add(d.back); letter("Cousin Shloimy", E.cousinLetter(d.n, d.back), "🧊", "#0277BD"); }
        else if (d.kind === "place") { if (d.back > 0) wallet.add(d.back); letter(d.co, E.placeLetter(d.co, d.n, d.back), "🏢", "#283593"); }
        else if (d.kind === "merger") {
            if (d.back > 0) wallet.add(d.back);
            if (d.found) {
                fine(d.fine); warrant(EVE.merger.charge);
                try { if (ctx.power && ctx.power.scandal) ctx.power.scandal(); } catch (x) { /* */ }
                letter("The Midwood Shmooze", E.mergerCaught(d.fine), "🗞️", "#37474F");
            } else letter("Bupkis Holdings", E.mergerLetter(d.ok, d.n, d.back), "🥒", "#33691E");
        }
        note("dealDone", { kind: d.kind, back: d.back, found: !!d.found });
        emit("highlife:settle", { kind: d.kind, back: d.back, found: !!d.found });
    }
    for (const l of e.later) {
        if (l.done || S.played < l.due) continue;
        l.done = true;
        if (l.caught) { fine(l.n); warrant(EVE.cheque.expense.charge); letter("Your firm's auditor", E.expenseCaught(l.n), "🧾", "#4E342E"); }
        note("expenseDone", { caught: l.caught });
    }
    for (const k of ["deals", "later"]) if (e[k].length > 16) e[k] = e[k].filter(x => !x.done).concat(e[k].filter(x => x.done).slice(-6));
    if (e.inv && !e.inv.used && S.played - e.inv.day > 2) { e.inv = null; try { ctx.phone.inbox.forget(GRILL.name, "invite"); } catch (x) { /* no phone */ } }           // (a stale invitation lapses — the table went to someone else, and "tonight" was days ago)
    if (!invited() && !holy() && S.played - e.invAt >= EVE.invite.every) { const why = whyInvite(); if (why) invite(why); }
    saveSoon();
}

// ── 🚗 the town car (Zeitlin's card while an invitation stands) ──
export function carLabel() { const e = st(); return e.inv && e.inv.paid ? E.carFree : E.carRow(EVE.car); }
export function car() {
    if (!live() || holy() || !invited()) return "";
    const id = ctx.wallst && ctx.wallst.room ? ctx.wallst.room("grill") : null, R0 = id && ctx.interiors && ctx.interiors[id];
    if (!R0) return "";
    const inside = ctx.state === "interior";
    if (inside) { try { if (current() && current().def.id === id) return "You're here. The round table's at the back."; } catch (x) { /* */ } }
    if (inside) { const r = current(); if (r && r.def.locked && r.def.locked(r)) return "The driver waits outside the fence. He'll wait a while."; }
    if (!inside && ctx.state !== "playing" && ctx.state !== "footRun") return "The driver waits — finish where you are first.";
    const e = st();
    if (!e.inv.paid && !wallet.spend(EVE.car)) return `The car is ${EVE.car}. The driver is very patient. Not that patient.`;
    note("car", {}); emit("highlife:car", {});
    try { if (ctx.phone && ctx.phone.isOpen && ctx.phone.closePhone) ctx.phone.closePhone(); } catch (x) { /* */ }
    // (inside a room: out by its own door first — the engine's leave — then the car; realestate/goto's pattern)
    if (inside) { try { const r = current(); if (r) r.leave(); } catch (x) { /* */ } }
    let k = 0;
    const go = () => {
        if (ctx.state !== "playing" && !(ctx.state === "footRun" && (!ctx.foot || ctx.foot.phase === "walk"))) { if (++k < 60) setTimeout(go, 150); return; }
        const was = ctx.state;
        const exit = () => { if (was === "playing") setState("playing"); else setState("footRun", { resume: "interior" }); };
        try { R0.enter({ exit, door: id, from: "car" }); } catch (x) { console.warn("[highlife] car", x); }
    };
    setTimeout(go, 60);
    return E.carSays;
}

// ── 🤵 Mr. Faivel's stand (ctx.wallst.gate("grill")): invited → seated; not → a slip, maybe ──
function seat(rt) {
    const e = st();
    e.seated = true; e.heard = 0; saveSoon();
    guests(rt);
}
async function slip(rt) {
    const P = { emoji: "🤵", color: "#212121", person: rt.byId.maitre };
    const i = EV.force.slip != null ? EV.force.slip : await rt.choose("Mr. Faivel (the maître d')", E.faivelSlipAsk(EVE.slip.n), E.faivelSlipRows(EVE.slip.n), P);
    if (rt.disposed || i !== 0) return;
    if (!wallet.spend(EVE.slip.n)) return rt.say("Mr. Faivel (the maître d')", "He looks at your empty hand. You look at it too.", P);
    const ok = R.slipFate(roll());
    note("slip", { ok });
    if (!ok) return rt.say("Mr. Faivel (the maître d')", E.faivelSlipNo, P);
    const e = st(); e.inv = { from: "slip", day: S.played, paid: false, used: false };
    seat(rt);
    return rt.say("Mr. Faivel (the maître d')", E.faivelSlipOk, P);
}
function grillGate(rt) {
    if (!live() || holy()) return null;
    const e = st();
    if (e.seated && !e.done) return { label: "🤵 Mr. Faivel", line: "\"Your table, madam. The one with the candle.\"" };
    if (invited()) return { label: "🤵 \"Your party is waiting\"", act: r2 => { seat(r2); return r2.say("Mr. Faivel (the maître d')", E.faivelIn, { emoji: "🤵", color: "#212121", person: r2.byId.maitre }); } };
    return { label: "🤵 Ask for a table", act: r2 => slip(r2) };
}
const SEATED = [["cousin", "npcMan", "#8d6e63"], ["place", "npcWoman", "#283593"], ["merger", "npcMan", "#33691E"]];
function guests(rt) {
    if (!rt || rt.disposed || rt.byId.hlCousin) return;
    const sp = ctx.wallst.spots("grill"), seats = sp.seats || [];
    const ids = { cousin: "hlCousin", place: "hlCeo", merger: "hlBupkis" };
    SEATED.forEach(([k, key, top], i) => { const s = seats[i * 2]; if (!s) return; rt.person(ids[k], key, { x: s.x, z: s.z, ry: s.ry }, { name: k === "cousin" ? "Cousin Shloimy" : k === "place" ? "a CEO" : "Mr. Bupkis", pose: { sit: true }, y: 0.06, faceLulu: false, collide: false, colors: { Top: top, Bottom: "#212121" } }); });
    rt.every(9, 15, r2 => { const p = r2.byId[pick(["hlCousin", "hlCeo", "hlBupkis"])]; if (p && !r2.busy) r2.bubble(pick(["Who ordered the tomahawk? It's the size of a canoe.", "To money! And to the people who have it! That's us!", "My lawyer says I can't say. I'll say it anyway: we're going to be HUGE."]), p.p.obj, 2.6); });
}
function company() {
    try { const L = ctx.corp && ctx.corp.companies ? ctx.corp.companies() : []; const c = L.length ? L[(S.played | 0) % L.length] : null; if (c && c.name) return c.name; } catch (x) { /* */ }
    return "Kugel Air";
}
function mayor() { try { const m = ctx.cityhall && (ctx.cityhall.mayor || ctx.cityhall.mayorName); const n = typeof m === "function" ? m() : m; if (typeof n === "string" && n) return n; } catch (x) { /* */ } return "the mayor"; }

// ── 🍽️ the dinner itself ──
/** One pitch: pay `n`, draw the fate NOW, store it. → the line */
export function back(kind, n, extra = {}) {
    if (!live() || !(n > 0)) return "";
    const pay = n + (extra.envelope ? EVE.merger.envelope : 0);
    if (!wallet.spend(pay)) return `That's ${pay.toLocaleString("en-US")} coins. At this table they can count.`;
    const e = st();
    let d;
    if (kind === "cousin") d = { kind, n, due: S.played + EVE.cousin.days, back: R.cousinFate(n, roll()) };
    else if (kind === "place") d = { kind, n, co: extra.co || company(), due: S.played + EVE.place.days, back: R.placeFate(n, roll(), roll()) };
    else {
        const h = extra.envelope ? heat("word") : 0, f = R.mergerFate(n, roll(), roll(), !!extra.envelope, h);
        if (extra.envelope) warm("word");
        d = { kind, n, env: !!extra.envelope, due: S.played + EVE.merger.days, back: f.back, ok: f.ok, found: f.found, fine: f.fine };
    }
    d.done = false;
    e.deals.push(d); saveSoon();
    note("deal", { kind, n, env: !!extra.envelope }); emit("highlife:deal", { kind, n });
    return E.took[kind];
}
/** The cheque, by `how` (0 pick it up · 1 reach slowly · 2 Zeitlin's account · 3 expense it). → the line */
export function cheque(how) {
    const e = st(), C = EVE.cheque;
    if (how === 3 && !firm()) return E.noFirm;
    const f = R.chequeFate(how, roll(), { rep: e.rep, rung: rung(), heat: heat("exp") });
    if (how === 3) warm("exp");
    if (f.now > 0 && !wallet.spend(f.now)) { owe(f.now, "The Gevaldik Grill"); }      // (she can't cover it: Faivel sends it to Zeitlin — debt, not a free dinner)
    if (f.owe > 0) owe(f.owe, "The Gevaldik Grill");
    if (f.later) e.later.push({ due: S.played + C.expense.days, caught: f.later.caught, n: f.later.n, done: false });
    e.rep = Math.max(-2, Math.min(4, e.rep + (f.rep || 0)));
    e.paidHow = how; saveSoon();
    note("cheque", { how, now: f.now, owe: f.owe, beaten: !!f.beaten });
    emit("highlife:cheque", { how, now: f.now, owe: f.owe });
    return how === 0 ? E.paid : how === 1 ? (f.beaten ? E.beaten : E.stuck(f.now)) : how === 2 ? E.onAccount : E.expensed;
}
/** Does she have a firm with an expense account (a corporate rung, a Gelt Street job)? */
export function firm() {
    try { const j = ctx.corp && ctx.corp.job ? ctx.corp.job() : null; if (j && (j.rung | 0) >= 1) return true; } catch (x) { /* */ }
    try { const c = ctx.careers; const r = c && (c.role || c.current); const id = typeof r === "function" ? r() : r; if (id && /broker|trader|analyst|fund|corp/.test(String(id && id.id || id))) return true; } catch (x) { /* */ }
    return !!EV.force.firm;
}
export async function dinner(rt) {
    const e = st();
    if (!e.seated || e.done || rt.disposed) return;
    const q = !!EV.force.quiet;
    const P = id => ({ emoji: "🍽️", color: "#5d1f1a", person: rt.byId[id] });
    const fp = EV.force.pitch || [];
    sitDown(rt, true);
    try { await pitches(rt, e, q, P, fp); } finally { if (!rt.disposed) sitDown(rt, false); }
}
/** Lulu in the free chair between the cousin and the CEO for the dinner (stands again after); the cheque's leather folder
 *  on the cloth in front of her while it's on the table. */
const SEAT_TOP = 0.5;
const sitSpot = () => { try { const s = ctx.wallst.spots("grill").seats; return s && s[1]; } catch (e) { return null; } };
export function sitDown(rt, on) {
    const me = rt && rt.lulu && rt.lulu.obj, sp = sitSpot();
    if (!me) return;
    if (on && sp) {
        EV.stood = { x: me.position.x, z: me.position.z };
        // ON the chair: her rig drops 0.35 to sit, so lift her by what her own hips lack to reach the seat (the chairs' top is
        // at 0.5; Lulu is shorter than the diners, whose people.js rig lands there from 0.06)
        let hip = 0.62;
        try { const H = rt.lulu.bones && (rt.lulu.bones.Hips || rt.lulu.bones.Lap); if (H && !rt.luluPose) { me.updateMatrixWorld(true); const v = H.getWorldPosition(new THREE.Vector3()); if (v.y - me.position.y > 0.2) hip = v.y - me.position.y; } } catch (e) { /* the default */ }
        EV.seatY = Math.max(0.07, SEAT_TOP - (hip - 0.35));
        me.position.set(sp.x, EV.seatY, sp.z); me.rotation.y = sp.ry || 0; rt.luluPose = { sit: true }; EV.seated = true;
        // the camera over her shoulder, three-quarters on: her and the table, not the chair's back
        try { if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = (sp.ry || 0) + 0.85; } catch (e) { /* */ }
    }
    else { rt.luluPose = null; me.position.y = 0; EV.seated = false; folder(rt, false); }
}
export function folder(rt, on) {
    if (!rt || rt.disposed) return;
    if (!on) { if (rt.data.hlFolder) rt.data.hlFolder.visible = false; return; }
    const sp = sitSpot(), T = ctx.wallst.spots("grill").table || { x: 0.6, z: 2.4 };
    if (!rt.data.hlFolder) {
        const g = new THREE.Group(); g.name = "HLChequeFolder";
        const leather = rt.own(new THREE.MeshStandardMaterial({ color: "#2b1a12", roughness: 0.55 })), gold = rt.own(new THREE.MeshStandardMaterial({ color: "#c9a227", metalness: 0.7, roughness: 0.3 }));
        const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.22, 0.025, 0.3)), leather); g.add(b);
        const c = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.1, 0.004, 0.03)), gold); c.position.set(0, 0.015, 0.08); g.add(c);
        rt.add(g); rt.data.hlFolder = g;
    }
    const f = rt.data.hlFolder, x0 = sp ? sp.x : T.x, z0 = sp ? sp.z : T.z - 1;
    f.position.set(x0 + (T.x - x0) * 0.42, 0.8, z0 + (T.z - z0) * 0.42); f.rotation.y = sp ? sp.ry : 0; f.visible = true;
}
async function pitches(rt, e, q, P, fp) {
    // (e.heard: how many of the three have had their answer. Out of the door before the cheque and back to the same table, the evening goes on
    //  where it was: each of them asks once a dinner, or she could put money in again and again and never see a cheque)
    const next = n => (e.heard | 0) < n, had = n => { e.heard = n; saveSoon(); };
    // 1. cousin Shloimy
    if (next(1)) { const [who, text] = E.pitch.cousin, rows = EVE.cousin.sizes.map(E.rows.stake).concat([E.rows.nah]);
      const i = fp[0] != null ? fp[0] : await rt.choose(who, text, rows, P("hlCousin"));
      if (rt.disposed) return; had(1);
      if (i >= 0 && i < EVE.cousin.sizes.length) { const line = back("cousin", EVE.cousin.sizes[i]); if (!q) await rt.say(who, line, P("hlCousin")); } }
    if (rt.disposed) return;
    // 2. the CEO
    if (next(2)) { const co = company(), [who, text] = E.pitch.place(co), rows = EVE.place.sizes.map(E.rows.stake).concat([E.rows.nah]);
      const i = fp[1] != null ? fp[1] : await rt.choose(who, text, rows, P("hlCeo"));
      if (rt.disposed) return; had(2);
      if (i >= 0 && i < EVE.place.sizes.length) { const line = back("place", EVE.place.sizes[i], { co }); if (!q) await rt.say(who, line, P("hlCeo")); } }
    // 3. Mr. Bupkis's merger (City Hall signs — or an envelope signs faster)
    if (rt.disposed) return;
    if (next(3)) { const M = EVE.merger, [who, text] = E.pitch.merger(mayor());
      const i = fp[2] != null ? fp[2] : await rt.choose(who, `${text} (${Math.round(M.approve * 100)} in 100 City Hall signs; with the envelope ${Math.round(M.approveBought * 100)} — and about ${Math.round(R.mergerP(heat("word")) * 100)} in 100 the paper finds the envelope.)`, [E.rows.merger(M.n), E.rows.envelope(M.n, M.envelope), E.rows.nah], P("hlBupkis"));
      if (rt.disposed) return; had(3);
      if (i === 0 || i === 1) { const line = back("merger", M.n, { envelope: i === 1 }); if (!q) await rt.say(who, line, P("hlBupkis")); } }
    if (rt.disposed) return;
    // 4. the cheque (the boiler room's floor dinner was paid already)
    if (!(e.inv && e.inv.paid)) {
        folder(rt, true);
        const C = EVE.cheque, acct = Math.round(C.n * (1 + C.account));
        let how = EV.force.cheque;
        if (how == null) {
            const why = `${E.chequeArrives(C.n)} (${E.reachP(R.reachP(e.rep, rung()))} · expensing it: ${E.expenseP(R.expenseP(heat("exp")))}.)`;
            how = await rt.choose("Shimmy (a waiter)", why, E.chequeRows(C.n, acct), { emoji: "🧾", color: "#5d1f1a", person: rt.byId.waiter });
            if (rt.disposed) return;
            if (how === 3 && !firm()) { await rt.say("", E.noFirm, { emoji: "🧾", color: "#5d1f1a" }); how = await rt.choose("Shimmy (a waiter)", E.chequeArrives(C.n), E.chequeRows(C.n, acct).slice(0, 3), { emoji: "🧾", color: "#5d1f1a", person: rt.byId.waiter }); }
            if (how < 0 || how > 3) how = 2;                    // ("Not now" at a cheque: Faivel writes it to Zeitlin anyway — nobody walks out of the Grill)
        }
        const line = cheque(how);
        if (!q && !rt.disposed) await rt.say("", line, { emoji: "🧾", color: "#5d1f1a" });
    }
    if (rt.disposed) return;
    e.done = true; e.seated = false; if (e.inv) e.inv.used = true;
    e.night = S.played;                                          // (the evening goes on tonight: Lenny's table + the suite's party)
    saveSoon();
    note("dinner", {}); emit("highlife:dinner", {});
    if (!q) await rt.say("Mr. Bupkis (Bupkis Holdings)", E.after, P("hlBupkis"));
}
function grillHook(rt) {
    EV.rt = rt;
    const e = st();
    if (live() && !holy() && e.seated && !e.done) guests(rt);
    const her = ctx.wallst.spots("grill").her || { x: 0.6, z: 0.2 };
    rt.hot({ id: "hlTable", x: her.x, z: her.z, r: 1.3, label: E.table, enabled: () => live() && st().seated && !st().done, action: r2 => dinner(r2) });
}
on("boot", () => {
    try {
        if (!ctx.wallst || !ctx.wallst.gate) return;
        ctx.wallst.gate("grill", rt => grillGate(rt));
        ctx.wallst.addRoomHook("grill", rt => grillHook(rt));
    } catch (x) { console.warn("[highlife] grill hooks", x); }
});
// finance's seams: a bonus week brings the invitations; the boiler room's dinner lands at the Grill
on("finance:bonus", ev => { if (!live()) return; S.bonusTo = S.played + EVE.invite.bonusDays; saveSoon(); if (!invited() && S.played - st().invAt >= 1) invite("bonus"); note("bonus", { n: ev && ev.n }); });
on("finance:party", () => { if (live() && !holy()) invite("party"); });
// a FOUNDER (the top of a Gelt Street ladder: careers' promotion in a finance role — finance never emitted `finance:founder`,
// careers promotes inside its engine, so we hear careers:role; finance:founder is listened for too, if it ever comes)
const TOP = { fund: 4, broker: 5, trader: 5, analyst: 5 };
on("careers:role", ev => { if (ev && ev.how === "promoted" && TOP[ev.role] && ev.rank >= TOP[ev.role]) standing(ev.role === "fund" ? "founder" : "partner"); });
on("finance:founder", () => standing("founder"));

export const api = { EV, st, invite, invited, standing, sitDown, folder, diners: rt => guests(rt), whyInvite, day, car, carLabel, back, cheque, dinner, firm, get state() { return JSON.parse(JSON.stringify(st())); } };
