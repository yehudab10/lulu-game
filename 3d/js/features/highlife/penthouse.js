// features/highlife/penthouse.js — 🏙️ LANDING 6: THE PENTHOUSE at the top of Chutzpah Tower (Gelt Street, Manhattan).
// A home she can LEASE (a night on THE BILLS, slept in or not) or BUY (the price on the spot, then the co-op's maintenance
// every night — a little more for every other home she owns: real estate's rule, `ctx.realestate.count()`).
// WHO SAYS NO is a person: Ruben the doorman fetches Mrs. Pinkas-Ganz of the co-op board, who reads her MONEY STORY on the
// spot — how much she has (`need` is the price, or half a season's rent), where it came from (highlife's crooked heat,
// money crimes on file with the law, what she owes Mr. Zeitlin) and how often she's asked lately (the board's patience,
// cooling over played days). The crooked road: an envelope for the board's "building fund" (helps a lot; the Shmooze may
// find it — likelier with every envelope — a few played days later: a fine, BRIBING A CO-OP BOARD, and out).
// After: living there with a money crime on file, the board may MEET about her (a played day's chance) → out (a lease ends,
// a bought one is sold at a forced price). Falling behind on THE BILLS: two weeks → a lease ends / the arrears letter;
// three → the board sells it to cover the debt (forced). Each time, Ruben says it at the door the next time she comes.
// Inside (wallst/penthouse.js's room): Mrs. Shapiro the housekeeper, the house phone (the car to the Grill when she's
// invited · let it go / sell it back), the after-party on a party night (party.js's guests at the room's party spot).
// Nothing here PAYS: a sale returns less than she paid (proven in highlifepenthouse). Homes are open on Shabbos; the board
// doesn't meet. Dina's mode: none. Not counted in realestate's registry (its 10-home count is the relay's).
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import { PENT } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, letter, note, heat, warm, roll, fine, warrant } from "./index.js";
import * as EV from "./evening.js";
import * as PT from "./party.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString("en-US");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const PX = { force: {}, said: "" };          // tests: force.rows = [i, …] (the dialogs' answers, in order), force.quiet
export const st = () => {
    if (!S.pent || typeof S.pent !== "object") S.pent = { kind: null, paid: 0, cost: 0, nights: 0, tries: 0, triesAt: 0, gift: null, gone: null, told: true, since: 0, arrears: false };
    return S.pent;
};
export const kept = () => !!st().kind;
const homes = () => { try { return ctx.realestate && ctx.realestate.count ? ctx.realestate.count() | 0 : 0; } catch (e) { return 0; } };
const crimes = () => { try { const w = ctx.law && ctx.law.warrants; return Array.isArray(w) ? w.filter(c => PENT.crimes.test(String(c))).length : 0; } catch (e) { return 0; } };
/** Her money story, as the board reads it. */
export function story(kind) {
    const s = st();
    return { coins: wallet.coins, need: kind === "buy" ? PENT.price : PENT.board.richLease / 2,
        heat: ["side", "word", "case", "exp", "tip", "board"].reduce((n, k) => n + heat(k), 0) - (s.gift && s.gift.at === S.played ? 1 : 0),
        warrants: crimes(), owing: S.owing | 0, tries: R.cool(s.tries | 0, S.played - (s.triesAt | 0), PENT.board.triesFade) };
}
/** The board decides NOW (a person in the lobby): → { yes, why, p } */
export function apply(kind) {
    const s = st(), f = story(kind);
    if (!wallet.spend(Math.min(wallet.coins, PENT.fee))) { /* (nothing to take) */ }
    const gift = !!(s.gift && s.gift.at === S.played && !s.gift.used);
    const p = f.coins < f.need ? 0 : R.boardP(Object.assign({}, f, { gift }));
    const u = PX.force.board != null ? PX.force.board : roll();
    const yes = u < p && (kind !== "buy" || wallet.coins >= PENT.price);
    if (gift) s.gift.used = true;
    if (!yes) { s.tries = R.cool(s.tries | 0, S.played - (s.triesAt | 0), PENT.board.triesFade) + 1; s.triesAt = S.played; saveSoon(); note("board", { kind, yes: false, p }); return { yes: false, why: R.boardWhy(f), p }; }
    if (kind === "buy") wallet.spend(PENT.price);
    Object.assign(s, { kind, paid: kind === "buy" ? PENT.price : 0, cost: 0, nights: 0, gone: null, told: true, since: S.played, arrears: false, tries: 0 });
    saveSoon(); note("board", { kind, yes: true, p }); emit("highlife:penthouse", { on: true, kind });
    return { yes: true, why: "", p };
}
/** The envelope for the "building fund": taken now; whether the Shmooze finds it is drawn now, told later. */
export function gift() {
    const s = st();
    if (wallet.coins < PENT.gift.n || !wallet.spend(PENT.gift.n)) return false;
    const caught = (PX.force.caught != null ? (PX.force.caught ? 0 : 1) : roll()) < R.giftP(heat("board"));
    warm("board");
    s.gift = { at: S.played, caught, due: S.played + PENT.gift.after, used: false, told: false };
    saveSoon(); note("gift", { caught });
    return true;
}
/** Out (the board met, or the bills): a lease simply ends; a bought one is sold at the forced price, what she owes off it. */
function out(why) {
    const s = st(); if (!s.kind) return 0;
    let back = 0;
    if (s.kind === "buy") {
        const gross = Math.round(s.paid * PENT.forced), off = Math.min(gross, S.owing | 0);
        S.owing = (S.owing | 0) - off; if (!S.owing) S.behind = 0;
        back = gross - off; if (back > 0) wallet.add(back);
    }
    Object.assign(s, { kind: null, paid: 0, cost: 0, nights: 0, gone: why, told: false, arrears: false });
    saveSoon(); note("out", { why, back }); emit("highlife:penthouse", { on: false, why });
    return back;
}
export function evict(why = "board") { const k = st().kind, back = out(why); letter(PENT.president, PENT.evicted + (k === "buy" ? ` (${fmt(back)} came back after the forced sale.)` : ""), PENT.emoji, PENT.color); return back; }
/** The bills two weeks behind: a lease ends; a bought one gets the arrears letter (once). */
export function behind() {
    const s = st(); if (!s.kind) return;
    if (s.kind === "lease") { out("dropped"); letter(PENT.doorman, PENT.dropped, PENT.emoji, PENT.color); }
    else if (!s.arrears) { s.arrears = true; saveSoon(); letter(PENT.president, PENT.arrears, PENT.emoji, PENT.color); }
}
/** Three weeks behind: the board sells it to cover the debt. */
export function foreclose() {
    const s = st(); if (!s.kind) return;
    if (s.kind === "lease") return behind();
    const back = out("foreclosed"); letter(PENT.president, PENT.foreclosed(back), PENT.emoji, PENT.color);
}
/** She lets it go (the house phone / Zeitlin): a lease ends tonight; a bought one is sold back through the board. → the line */
export function letGo() {
    const s = st(); if (!s.kind) return "";
    if (s.kind === "lease") { Object.assign(s, { kind: null, gone: null, told: true }); saveSoon(); emit("highlife:penthouse", { on: false, why: "let" }); return PENT.letGo.lease; }
    const back = R.saleBack(s.paid, false, 0);
    wallet.add(back);
    Object.assign(s, { kind: null, paid: 0, gone: null, told: true, arrears: false }); saveSoon();
    note("sold", { back }); emit("highlife:penthouse", { on: false, why: "sold" });
    return PENT.letGo.sold(back);
}
/** A played day: a night on the bill; the envelope's story breaks; the board may meet about a money crime on file. */
export function day() {
    const s = st();
    if (s.gift && s.gift.caught && !s.gift.told && S.played >= s.gift.due) {
        s.gift.told = true; saveSoon();
        letter("The Midwood Shmooze", PENT.scandal, "🗞️", "#37474F");
        fine(PENT.gift.fine); warrant([PENT.gift.charge]);
        if (s.kind) evict("gift");
    }
    if (!s.kind) return;
    s.nights = (s.nights | 0) + 1; s.cost = (s.cost | 0) + R.nightCost(s.kind, homes()); saveSoon();
    if (!holy() && crimes() > 0 && S.played > (s.since | 0) && (PX.force.evict != null ? PX.force.evict : roll()) < PENT.evict) evict("board");
}
/** The statement's line (THE BILLS' `extra`). */
export function lines() { const s = st(), n = s.nights | 0; return n > 0 && s.cost > 0 ? [[`The penthouse · ${n} night${n === 1 ? "" : "s"} (${s.kind === "buy" ? "maintenance" : "rent"})`, s.cost | 0]] : (n > 0 && !s.kind && s.cost > 0 ? [[`The penthouse · ${n} night${n === 1 ? "" : "s"}`, s.cost | 0]] : []); }
export function billed() { const s = st(); s.nights = 0; s.cost = 0; }
/** Zeitlin's card: what it costs + the button to let it go. */
export function zeitRows() {
    const s = st(); if (!s.kind || holy()) return "";
    const n = R.nightCost(s.kind, homes()), sale = R.saleBack(s.paid, false, 0);
    return `<button class="btn lp-row" data-hl="pent"><span class="lp-tx"><b>${esc(s.kind === "lease" ? "Let the penthouse go" : `Sell the penthouse back · ${fmt(sale)}`)}</b><small>${esc(`Chutzpah Tower · ${fmt(n)} a night · ${PENT.sub[s.kind]}`)}</small></span></button>`;
}

// ── 🚪 the street door: Ruben, then Mrs. Pinkas-Ganz (rule 13: a short menu, "Not now" always) ──
const ask = async (who, text, rows, o) => { if (PX.force.rows && PX.force.rows.length) return PX.force.rows.shift(); return choose(who, text, rows, o); };
const tell = async (who, text, o) => { PX.said = text; if (PX.force.quiet) return; return say(who, text, o); };
const RUB = { emoji: "🎩", color: "#1a237e" }, PG = { emoji: "🏛️", color: PENT.color };
export async function door(go) {
    if (!live()) return go();                                          // (the high life off: a plain door)
    const s = st();
    if (s.gone && !s.told) { s.told = true; saveSoon(); await tell(PENT.doorman, pick(PENT.door), RUB); return; }
    if (s.kind) { PX.said = pick(PENT.home); return go(); }
    const i = await ask(PENT.doorman, `"${pick(PENT.hello)}"`, ["Ask about the penthouse", "Not now"], RUB);
    if (i !== 0) return;
    if (holy()) return tell(PENT.doorman, PENT.shabbos, RUB);
    await tell(PENT.doorman, PENT.ask, RUB);
    let gave = false;
    for (let k = 0; k < 3; k++) {
        const rows = [PENT.rows.lease(PENT.night), PENT.rows.buy(PENT.price)];
        if (!gave && wallet.coins >= PENT.gift.n) rows.push(PENT.rows.gift(PENT.gift.n));
        rows.push(PENT.rows.not);
        const j = await ask(PENT.president, PENT.interview + ` (The application: ${fmt(PENT.fee)}.)`, rows, PG);
        const pickd = rows[j];
        if (!pickd || pickd === PENT.rows.not) return;
        if (pickd === PENT.rows.gift(PENT.gift.n)) { gave = gift(); if (gave) await tell(PENT.president, PENT.giftTaken, PG); continue; }
        const kind = j === 0 ? "lease" : "buy", r = apply(kind);
        if (!r.yes) { const n = PENT.no[r.why] || PENT.no.any; await tell(PENT.president, typeof n === "function" ? n(kind === "buy" ? PENT.price : PENT.board.richLease / 2) : n, PG); return; }
        await tell(PENT.president, PENT.yes[kind], PG);
        return go();
    }
}

// ── 🏙️ inside: Mrs. Shapiro, the house phone, the party ──
function roomHook(rt) {
    if (!live()) return;
    const SP = (ctx.wallst.spots("penthouse")) || {}, hk = SP.housekeeper || { x: 1.2, z: -4.2, ry: 0 };
    try { rt.person("hlShapiro", "npcWoman", { x: hk.x, z: hk.z, ry: hk.ry }, { name: PENT.housekeeper, colors: { Top: "#37474f", Bottom: "#263238", Hair: "#bdbdbd" } }); } catch (e) { /* */ }
    rt.every(14, 24, r2 => { const p = r2.byId.hlShapiro; if (p && !r2.busy) r2.bubble(pick(PENT.shapiro), p.p.obj, 3.0); }, { first: 4 });
    const ph = SP.phone || { x: -6.6, z: -4.4 };
    rt.hot({ id: "hlHousePhone", x: ph.x + 0.4, z: ph.z + 0.6, r: 1.2, label: "☎️ The house phone", action: r2 => housePhone(r2) });
    try {
        const at = SP.party || { x: 0, z: 0 };
        if (PT.due()) PT.start(rt, at);
        else if (PT.api.state.at === S.played && !rt.byId.hlShades) PT.guests(rt, at);
    } catch (e) { console.warn("[highlife] penthouse party", e); }
}
export async function housePhone(rt) {
    const s = st(), rows = [], acts = [];
    if (EV.invited() && !holy()) { rows.push(EV.carLabel()); acts.push(() => EV.car()); }
    if (s.kind) { rows.push(s.kind === "lease" ? "End the lease" : `Sell it back · ${fmt(R.saleBack(s.paid))}`); acts.push(() => letGo()); }
    rows.push("Not now");
    const i = await ask("☎️ The house phone", s.kind ? "\"Front desk. Ruben speaking. Also security. Also the front desk.\"" : "\"…Who is this? How did you get up here?\"", rows, { emoji: "☎️", color: "#263238" });
    const f = acts[i];
    if (!f) return;
    const line = f();
    if (line) await tell("Ruben (on the house phone)", line, RUB);
}

on("boot", () => {
    try {
        if (ctx.wallst && ctx.wallst.gate) { ctx.wallst.gate("penthouseDoor", () => ({ act: go => door(go) })); ctx.wallst.addRoomHook("penthouse", rt => roomHook(rt)); }
        const L = ctx.wallst && ctx.wallst.debug && ctx.wallst.debug.penthouse && ctx.wallst.debug.penthouse.LINES;
        if (L) { L.view = PENT.view; L.sofa = PENT.sofa; }
    } catch (e) { console.warn("[highlife] penthouse hooks", e); }
    try {
        if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: PENT.gift.charge, name: PENT.gift.charge, weight: 2,
            cop: ["A building fund. With one donor. And one penthouse.", "The co-op board's president is cooperating. Loudly."],
            lulu: ["It was for the LOBBY!", "I like buildings! I fund them!"],
            defense: "Your Honour, my client merely supported a lobby. A very nice lobby. In an envelope.",
            court: [{ who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: an envelope marked BUILDING FUND. Exhibit B: no building work, anywhere, ever." },
                    { who: "JUDGE", p: "judge", text: "The court has seen the lobby. The court is not impressed. Order." }] });
    } catch (e) { console.warn("[highlife] penthouse charge", e); }
});
export const api = { PX, st, story, apply, gift, evict, behind, foreclose, letGo, day, lines, door, housePhone, kept, get state() { return JSON.parse(JSON.stringify(st())); } };
