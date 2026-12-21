// features/highlife/aboard.js — ✈️ who asked for a lift (landing 1). Seeded per flight when she takes off (power:jet fly),
// seated across the aisle when the cabin is built (power:jet cabin → power's JCB.room), talked to from the in-flight menu
// (power's jetcabin › JCB.rows: one row "Talk to …" — golden rule 13, "Not now" always). Every deal's fate is drawn when
// she hands the coins over and stored (rules.js); it lands later as a 📱 letter (a week for the fund, a few played days
// for the contract, on landing for the case).
import { ctx, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { ABOARD, GUESTS, FUND, WORD, CASE, LINES as L } from "./data.js";
import * as R from "./rules.js";
import { JCB } from "../power/jetcabin.js";
import { S, live, holy, heat, warm, roll, letter, fine, warrant, note } from "./index.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const cabin = () => { try { return ctx.power && ctx.power.jet && ctx.power.jet.cabin; } catch (e) { return null; } };
const flightsN = () => { try { return ctx.power.jet.jet.flights | 0; } catch (e) { return 0; } };
export const AX = { force: null, log: [] };                     // tests: force = "fund" | "council" | "family" | "" for the next flight

/** She took off: who asked for a lift (seeded by the played day + her flight count — a reload keeps it). */
export function boarding(e = {}) {
    const n = flightsN();
    let who = AX.force != null ? AX.force : holy() ? "" : R.aboard(`hl:${S.played}:${n}:${e.dir || "out"}`);
    AX.force = null;
    S.flight = { who, n, dir: e.dir || "out", talked: false, at: Date.now() };
    saveSoon();
    note("aboard", { who, n });
}
/** The cabin's built: seat the guest across the aisle, the captain says who it is. */
export function seat() {
    const C = cabin(), rt = C && C.room, F = S.flight;
    if (!rt || rt.disposed || !F || !F.who) return;
    const G = GUESTS[F.who], at = ABOARD.seat;
    try {
        const p = rt.person("hlGuest", G.key, { x: at.x, z: at.z, ry: at.ry }, { name: G.name, colors: G.colors, pose: { sit: true }, y: at.y, collide: false });
        rt.data.hlGuest = p; rt.data.camZ = ABOARD.camZ;
        rt.wait(3.6).then(() => { if (!rt.disposed) rt.bubble(L.captainGuest[F.who], rt.data.captain && rt.data.captain.p.obj, 3.4); });
        rt.wait(7.4).then(() => { if (!rt.disposed && p.p) rt.bubble(pick(L.hello[F.who]), p.p.obj, 3.4); });
    } catch (e) { console.warn("[highlife] guest", e); }
    emit("highlife:aboard", { who: F.who });
}

// ── the in-flight menu's row ──
export function rowLabel() {
    const F = S.flight;
    if (!live() || !F || !F.who || F.talked) return "";
    const G = GUESTS[F.who];
    return `${G.emoji} Talk to ${G.name}`;
}
const opts = who => ({ emoji: GUESTS[who].emoji, color: GUESTS[who].color });
export async function talk(rt) {
    const F = S.flight;
    if (!F || !F.who || F.talked) return;
    const who = F.who, G = GUESTS[who], O = Object.assign(opts(who), { person: rt.data.hlGuest });
    if (who === "fund") return fundTalk(rt, G, O);
    if (who === "council") {
        const p = R.wordP(heat("word"));
        const i = await rt.choose(G.name, `${L.ask.council} ${L.wordRisk(p)}.`, [L.rows.word(WORD.envelope), L.rows.nah], O);
        if (rt.disposed || i !== 0) return;
        const line = word();
        await rt.say(G.name, line, O);
        return;
    }
    if (who === "family") {
        const p = R.caseP(heat("case"));
        const i = await rt.choose(G.name, `${L.ask.family} ${L.caseRisk(p)}.`, [L.rows.carry(CASE.pay), L.rows.nah], O);
        if (rt.disposed || i !== 0) return;
        await rt.say(G.name, carry(), O);
    }
}
async function fundTalk(rt, G, O) {
    let side = false;
    for (let k = 0; k < 4; k++) {
        const sizes = FUND.sizes.map(n => L.rows.stake(n));
        const rows = side ? sizes.concat([L.rows.nah]) : sizes.concat([L.rows.side, L.rows.nah]);
        const i = await rt.choose(G.name, side ? L.sideAsk : L.ask.fund, rows, O);
        if (rt.disposed || i < 0) return;
        if (i < FUND.sizes.length) {
            const n = FUND.sizes[i];
            if (wallet.coins < n) { await rt.say(G.name, L.broke(n), O); continue; }
            await rt.say(G.name, invest(n, side), O);
            return;
        }
        if (!side && i === FUND.sizes.length) {
            const j = await rt.choose(G.name, `${L.sideAsk} ${L.sideRisk(R.sideP(heat("side")))}.`, L.sideOpts, O);
            if (rt.disposed || j === 2 || j < 0) return;
            side = j === 0;
            continue;
        }
        return;
    }
}

// ── the deals (the coins leave FIRST, the fate is drawn now and stored) ──
export function invest(n, side = false) {
    const F = S.flight;
    if (!live() || !(n > 0)) return "";
    if (!wallet.spend(n)) return L.broke(n);
    const { inFund } = R.fundIn(n);
    const h = side ? heat("side") : 0;
    const f = R.fundFate(inFund, roll(), roll(), side, h, side ? roll() : 1);
    if (side) warm("side");
    S.stakes.push({ n: inFund, paid: n, side, due: S.played + FUND.settle, back: f.back, caught: f.caught, fine: f.fine, done: false });
    if (F) F.talked = true;
    saveSoon();
    note("stake", { n, side, back: f.back, caught: f.caught });
    emit("highlife:deal", { kind: "stake", n, side });
    return L.stakeTook(n, GUESTS.fund.firm);
}
export function word() {
    const F = S.flight;
    if (!live()) return "";
    if (!wallet.spend(WORD.envelope)) return L.broke(WORD.envelope);
    const f = R.wordFate(roll(), heat("word"));
    warm("word");
    S.words.push({ due: S.played + WORD.days, found: f.found, pay: f.pay, fine: f.fine, done: false });
    if (F) F.talked = true;
    saveSoon();
    note("word", { found: f.found });
    emit("highlife:deal", { kind: "word" });
    return L.wordTook;
}
export function carry() {
    const F = S.flight;
    if (!live()) return "";
    if (S.cases.some(c => !c.done)) return L.done;
    const f = R.caseFate(roll(), heat("case"));
    warm("case");
    S.cases.push({ flight: F ? F.n : -1, found: f.found, pay: f.pay, fine: f.fine, done: false });
    if (F) F.talked = true;
    saveSoon();
    note("case", { found: f.found });
    emit("highlife:deal", { kind: "case" });
    return L.caseTook;
}

// ── later: on landing (the case), on a played day (the fund, the contract) ──
export function landed() {
    for (const c of S.cases) {
        if (c.done) continue;
        c.done = true;
        if (c.found) { const t = fine(c.fine); warrant(CASE.charge); letter("Customs", L.caseCaught(c.fine), "🛃", "#455A64"); note("caseFound", { took: t }); }
        else { wallet.add(c.pay); letter(GUESTS.family.name, L.casePaid(c.pay), GUESTS.family.emoji, GUESTS.family.color); note("casePaid", { n: c.pay }); }
        emit("highlife:settle", { kind: "case", found: c.found });
    }
    saveSoon();
}
export function settle() {
    for (const s of S.stakes) {
        if (s.done || S.played < s.due) continue;
        s.done = true;
        if (s.back > 0) wallet.add(s.back);
        letter(GUESTS.fund.firm, L.fundLetter(GUESTS.fund.firm, s.n, s.back), GUESTS.fund.emoji, GUESTS.fund.color);
        if (s.caught) { fine(s.fine); warrant(FUND.side.charge); letter("The Fairness Commission", L.sideCaught(s.fine), "⚖️", "#263238"); }
        note("fundBack", { n: s.n, back: s.back, caught: s.caught });
        emit("highlife:settle", { kind: "stake", back: s.back, caught: s.caught });
    }
    for (const w of S.words) {
        if (w.done || S.played < w.due) continue;
        w.done = true;
        if (w.found) {
            fine(w.fine); warrant(WORD.charge);
            try { if (ctx.power && ctx.power.scandal) ctx.power.scandal(); } catch (e) { /* */ }
            letter("The Midwood Shmooze", L.wordCaught(w.fine), "🗞️", "#37474F");
        } else { wallet.add(w.pay); letter(GUESTS.council.name, L.wordPaid(w.pay), GUESTS.council.emoji, GUESTS.council.color); }
        note("wordDone", { found: w.found });
        emit("highlife:settle", { kind: "word", found: w.found });
    }
    // (keep the save small: the last few settled ones only)
    for (const k of ["stakes", "words", "cases"]) if (S[k].length > 16) S[k] = S[k].filter(x => !x.done).concat(S[k].filter(x => x.done).slice(-6));
    saveSoon();
}

// the in-flight menu row (power's jetcabin › JCB.rows)
if (Array.isArray(JCB.rows) && !JCB.rows.some(r => r.id === "highlife")) JCB.rows.push({ id: "highlife", label: () => rowLabel(), act: rt => talk(rt) });

export const api = { AX, boarding, seat, rowLabel, talk, invest, word, carry, landed, settle, get flight() { return S.flight ? Object.assign({}, S.flight) : null; } };
