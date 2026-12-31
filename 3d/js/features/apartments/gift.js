// features/apartments/gift.js — 🔑 AN APARTMENT GIVEN TO HER. Somebody (Story Mode's page: features/fivemin/flat.js) hands her the key to a flat nobody owns, for one coin.
//     const g = await ctx.apartments.give();      → { ok, id, label: "14C", said: "Fourteen C", again }
//     On a page with a saved game of its own (Story Mode) give() finds one and claims it for HER identity; the regular game puts it in her save when it's opened next: take().
// THE RULES
//   • what comes back is what she paid: whoever had no coin and paid none gets none (`paid`; realestate/flats.js › flatWorth).
//   • one in a life of the save, always with three rooms (a front flat). Called again: the one she has (`again`). If she gave it up (one coin back), it costs one coin again.
//     So the coin goes round and never grows, and there is never a second given one.
//   • nobody else's: the relay is asked (server.js › claim) and the next free one is tried until one is hers. No relay, or a slow one: the first that is free as far as this
//     phone knows is hers AT ONCE; it's registered when the relay answers.
//   • somebody else got the same one in the same moment, or the town took it after two weeks away: she gets the next free one with everything in it (decorations, pictures, letters,
//     where her days start). No card and no message: the super says it once, in passing (HOST.talk › renum).
//   • the building is never full for this: past the last floor there's always another one (realestate/flats.js › topNow).
import { ctx, emit } from "../../core/ctx.js";
import { store, wallet, saveNow } from "../../core/save.js";
import { registry, S as RE } from "../realestate/registry.js";
import { SV, MOVE, claim, release, idsIn, hersAgain } from "../realestate/server.js";
import { S as ART } from "../gallery/own.js";
import { hash, today } from "../realestate/market.js";
import { SWITCH, FLOORS, FRONT, TOWN, HOUSE, idOf, parse, floorList, spoken } from "./data.js";
import { ORDER, CHOSEN, placesOf } from "./stuff.js";
import { topNow } from "../realestate/flats.js";

/** given: when · id: the one she had last · renum: the label the super still has to say · told: said once */
export const S = store("apartments", { given: 0, id: "", renum: "", told: {} });
export const GIFT = { price: 1, wait: 4, claim: 6, most: 16, tries: 60, order: null, moves: 0 };          // (wait: seconds for one answer · claim: for the one that counts: a relay asked twice within three seconds has it asked again · most: for all of them, then the next one it is, unasked · order: a test's own list of ids to try first)
/** Whose purse it is (Story Mode's page has another one) · is she standing in apartment `id` right now (index.js)? */
export const HOST = { coins: () => wallet.coins, spend: n => wallet.spend(n), inside: () => false };

/** Hers, if she has one: its id. */
export const givenId = () => { const e = Object.entries(RE.owned).find(([, h]) => h && h.gift); return e ? e[0] : null; };
/** Every three-room flat in the order they're offered to THIS player: the higher floors first, shuffled by who she is (so two players rarely reach for the same one), then the lower ones, then the floors that aren't built yet. */
export function order() {
    const who = ctx.player && ctx.player.id ? ctx.player.id() : "lulu", top = topNow(), L = []; for (const f of floorList(FLOORS.max)) for (let u = 1; u <= FRONT; u++) { const id = idOf(f, u); L.push({ id, k: (f > top ? 100 + f : f >= 8 ? 0 : 50) + hash(who + id) / 4294967296 * (f > top ? 0.9 : 40) }); }
    const l = L.sort((a, b) => a.k - b.k).map(x => x.id); return GIFT.order ? GIFT.order.concat(l) : l;
}
const late = (p, s, v) => Promise.race([p, new Promise(r => setTimeout(() => r(v), s * 1000))]);
/** The next one that's free: → { id, reg } (reg: the relay says it's hers). */
async function pick(not = [], first = []) {
    const end = performance.now() + GIFT.most * 1000; let theirs = null; if (SV.on) theirs = await late(idsIn(TOWN), GIFT.wait, null); let n = 0;
    for (const id of new Set(first.concat(order()))) {
        if (!parse(id) || not.includes(id) || registry.ownerOf(id) || (theirs && theirs.has(id))) continue;
        if (!SV.on || ++n > GIFT.tries || performance.now() > end) return { id, reg: false };
        const c = await late(claim(id), GIFT.claim, { ok: true, server: false }); if (c.ok) return { id, reg: !!c.server }; if (c.why === "full" || c.why === "cap") return { id, reg: false };
    } return null;
}
export const record = (id, more = {}) => { const a = parse(id); return Object.assign({ town: TOWN, address: a.address, street: HOUSE.street, number: HOUSE.number, kind: "apartment", label: "three-room apartment", rooms: 3, model: "apartment", lx: 9000 + a.floor, lz: a.unit, price: GIFT.price, paid: GIFT.price, gift: true, day: today(), via: "given" }, more); };
const out = (id, again = false) => { const a = parse(id); return { ok: true, id, label: a.label, said: spoken(a), again }; };

let BUSY = null;
/** Give her one (see the rules above). anyway: not even the second time is she sent away for a coin · first: ids to try before the others. → a promise of { ok, id, label, said, again } | { ok: false, why: "coins" | … } */
export function give(o = {}) { return BUSY || (BUSY = run(o).finally(() => { BUSY = null; })); }
async function run({ anyway = false, first = [] }) {
    const has = givenId(); if (has) return out(has, true);
    // (a new phone where only the relay remembers her: the three-room one it brought home, with nothing paid, IS the one. Never a second)
    const old = Object.entries(RE.owned).find(([id, h]) => h && h.restored && !(h.price > 0) && !h.seized && !h.lost && (parse(id) || {}).front);
    if (old) { const n = Math.min(HOST.coins(), GIFT.price); Object.assign(old[1], { gift: true, price: GIFT.price, paid: n, via: "given" }); if (n) HOST.spend(n); S.given = S.given || Date.now(); S.id = old[0]; saveNow(); return out(old[0], true); }
    if (HOST.coins() < GIFT.price && S.given && !anyway) return { ok: false, why: "coins" };          // (the first time he takes what she has: nobody is sent away for a coin)
    const p = await pick([], first); if (!p) return { ok: false, why: "none" }; if (givenId()) { if (p.reg) release(p.id); return out(givenId(), true); }
    const paid = Math.min(HOST.coins(), GIFT.price), r = registry.claim(p.id, record(p.id, { reg: p.reg, paid })); if (!r.ok) { if (p.reg) release(p.id); return { ok: false, why: r.why }; }
    if (paid) HOST.spend(paid); S.given = S.given || Date.now(); S.id = p.id; saveNow(); emit("apartments:given", { id: p.id, paid }); return out(p.id);
}

// ── given on Story Mode's page, put into her own save here ──
/** { id, reg, at }: the one she was handed over there. She has one already → that stays the only one, the other goes back · it's somebody's by now → the next free one, and the super says so.
 *  → { id, had } once it's in her save on disk (it can be asked again and again) | null: not now. What she paid is the caller's (features/fivemin/door.js): the record says 0 until then. */
export async function take(g) {
    const a = parse(g && g.id); if (!a || !a.front || !SWITCH.on) return null; let id = a.id; const has = givenId();
    if (has) { if (has !== id && g.reg && !RE.owned[id]) release(id); return onDisk(has) ? { id: has, had: has !== id } : null; }
    const h = RE.owned[id], more = { reg: !!g.reg, paid: 0 };
    if (h && h.restored && !(h.price > 0) && !h.lost && !h.seized) Object.assign(h, { gift: true, price: GIFT.price, paid: 0, via: "given" });          // (the relay had told this phone before we did)
    else {
        if (!h) hersAgain(id, more.reg); if (h || !registry.claim(id, record(id, more)).ok) { const p = await pick([id]); if (!p) return null; if (givenId() || !registry.claim(p.id, record(p.id, { reg: p.reg, paid: 0 })).ok) { if (p.reg) release(p.id); return null; } if (g.reg && !h) release(id); id = p.id; S.renum = parse(id).label; }
    }
    S.given = S.given || g.at || Date.now(); S.id = id; saveNow(); emit("apartments:given", { id, paid: 0 }); return onDisk(id) ? { id, had: false } : null;
}
function onDisk(id) { saveNow(); try { const h = JSON.parse(localStorage.getItem("lulu3dSave")).f.realestate.owned[id]; return !!(h && h.gift); } catch (e) { return false; } }
/** The coin was paid (or as much of it as she had). */
export function paidFor(id, n) { const h = RE.owned[id]; if (h && h.gift) { h.paid = n; saveNow(); } }

// ── the same apartment behind another door ──
const MV = new Set();
/** (server.js › MOVE) why: "taken" | "seized" | "lost" | "full" | "cap". → true: it's looked after. */
function moved(id, why) { if (why === "full" || why === "cap") return true; if (MV.has(id)) return true; MV.add(id); next(id, why).catch(e => console.error("[apartments] another one", e)).finally(() => MV.delete(id)); return true; }
async function next(id, why) {
    const p = await pick([id]); if (!p) return; while (HOST.inside(id)) await new Promise(r => setTimeout(r, 400));          // (not while she's standing in it)
    if (!RE.owned[id]) { if (p.reg) release(p.id); return; } carry(id, p.id, p.reg); if (why === "seized") release(id);
}
/** What she brought home and where she put it (t: { id, got, at, moved, decor: { slot: option } }). What she has brought home is hers for good: it's never taken off the list here. → it's in her save */
export function stuff(t) {
    const X = RE.stuff, id = RE.owned[t.id] ? t.id : givenId(); X.got = ORDER.filter(k => X.got.includes(k) || (t.got || []).includes(k)); if (!id) { saveNow(); return true; }
    X.home = id; X.at[id] = placesOf(t.at); if (t.moved) X.in[id] = 1; const D = RE.decor[id] || (t.moved || Object.keys(t.decor || {}).length ? (RE.decor[id] = {}) : {}); for (const [slot, opt] of Object.entries(t.decor || {})) if (CHOSEN[slot] && ctx.decor && ctx.decor.owns(slot, opt)) D[slot] = opt; saveNow(); emit("apartments:stuff", { id }); return true;
}
/** Everything of `from` is in `to` now. */
export function carry(from, to, reg = false) {
    const h = registry.release(from, "moved"); if (!h) return false; const o = Object.assign({}, h); for (const k of ["seized", "lost", "ruled", "reg"]) delete o[k];
    for (const k of ["decor", "bills"]) if (RE[k] && RE[k][from]) { RE[k][to] = RE[k][from]; delete RE[k][from]; }
    { const X = RE.stuff; if (X) { for (const k of ["at", "in"]) if (X[k] && X[k][from]) { X[k][to] = X[k][from]; delete X[k][from]; } if (X.home === from) X.home = to; } }
    for (const a of ART.own) { if (a.k === "house:" + from) a.k = "house:" + to; if (a.was && a.was[0] === "house:" + from) a.was[0] = "house:" + to; }
    registry.claim(to, record(to, Object.assign(o, { address: parse(to).address, lx: 9000 + parse(to).floor, lz: parse(to).unit, reg })));
    const st = ctx.home && ctx.home.startAt; if (st && st.key === from) ctx.home.setStartAt(Object.assign({}, st, { key: to, label: parse(to).address }));
    S.id = to; S.renum = parse(to).label; GIFT.moves++; saveNow(); emit("apartments:moved", { from, to }); return true;
}
MOVE.fn = moved;

