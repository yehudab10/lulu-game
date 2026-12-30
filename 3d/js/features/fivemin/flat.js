// features/fivemin/flat.js — HER APARTMENT, THE SAME ONE IN BOTH WORLDS. The story's page asks the regular game's own give() (features/apartments/gift.js) for one: for the player she is over there, and with
// everything she owns there before its eyes. What comes of it goes into the ledger (door.js), and the regular game puts it in her save the next time it's looked at. Her regular save is only READ here.
//     warm()   early in the chapter: is the relay there?          const g = await ask()   the key: { ok, id, label: "14C", said: "Fourteen C", again }
//     later()  at the start of every chapter after that           hers()                  { id, label, said, real, moved, sold } | null
// THE RULES
//   • one in a life of the save. Whoever has one gets that one again, whatever page, tab or chapter asks.
//   • no relay, or a slow one: one that's free as far as this phone knows, at once; it's registered when the regular game has a line. Somebody else's by then: the next free one, with everything in it (gift.js › MOVE).
//   • no storage, no building, anything else: ok is false and she gets a number for the story only. The key turns all the same; the sentence at the end isn't said (card()), and later() asks again.
//   • the coin is paid once, by the regular game, out of what she has then; the purse here counts it already (purse.js).
import { ctx } from "../../core/ctx.js";
import { save3d, saveNow, store } from "../../core/save.js";
import { registry, S as RE, keep } from "../realestate/registry.js";
import { SV, probe, mineNow } from "../realestate/server.js";
import { give, givenId, record, order, HOST, GIFT, S as GIVEN } from "../apartments/gift.js";
import { SWITCH, parse, spoken } from "../apartments/data.js";
import { ledger, write, homeDue, parse as read, HERS } from "./door.js";
import { balance } from "./purse.js";

/** id: the one on her key · who: the player it was given to · own: it's only the story's · told: the sentence at the end was said */
const S = store("fiveflat", { id: "", who: "", own: false, told: false });
const GAME = "lulu3dSave", disk = k => { try { return read(localStorage.getItem(k)); } catch (e) { return null; } }, obj = o => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
const late = (p, s, v) => Promise.race([Promise.resolve(p).catch(() => v), new Promise(r => setTimeout(() => r(v), s * 1000))]);
const out = (id, more) => { const a = parse(id); return Object.assign({ id, label: a.label, said: spoken(a) }, more); };
GIFT.wait = 2.5; GIFT.claim = 5; GIFT.most = 7;          // (the super writes a receipt in the meantime, slowly)
let paid = 0; HOST.coins = () => Math.min(GIFT.price, balance()); HOST.spend = n => { paid = n; return true; };

/** The player she is over there (whoever has never opened the regular game: the one she is here, and core/player.js takes that one over). → her id */
function player(G) { const p = obj(G).player; if (p && /^[A-Z2-7]{16}$/.test(p.id) && /^[A-Za-z0-9_-]{32}$/.test(p.secret) && ctx.player.id() !== p.id) save3d.player = JSON.parse(JSON.stringify({ id: p.id, secret: p.secret, made: p.made, label: p.label, name: p.name })); return ctx.player.id(); }
/** What she owns over there, as it's on disk, plus the one that is still on its way. (A copy: it's thrown away and made again each time.) → { due } */
function mirror() {
    const G = disk(GAME), f = obj(obj(G).f), R = obj(f.realestate), me = player(G), l = ledger(); if (l.home && l.home.who !== me) { delete l.home; write(l); }          // (somebody else plays on this phone now: another save code)
    for (const id of Object.keys(RE.owned)) delete RE.owned[id]; for (const [id, h] of Object.entries(obj(R.owned))) if (h && typeof h.town === "string") RE.owned[id] = keep(id, JSON.parse(JSON.stringify(h)));
    RE.decor = JSON.parse(JSON.stringify(obj(R.decor))); RE.claiming = {}; SV.q = []; RE.svq = []; GIVEN.given = +obj(f.apartments).given || 0; GIVEN.id = ""; GIVEN.renum = "";
    const due = homeDue(l, disk(HERS)); if (due && !givenId()) RE.owned[due.id] = keep(due.id, record(due.id, { reg: due.reg, paid: due.paid }));
    // (let go of, or asked for and never paid, or in the auctioneer's hands: whatever the relay says, not hers)
    const no = new Set([].concat(Array.isArray(R.svq) ? R.svq.filter(q => q && q.op === "release").map(q => q.id) : [], Object.keys(obj(R.claiming)), (Array.isArray(obj(f.latelulu).lots) ? f.latelulu.lots : []).map(x => String(x && x.id).replace("realestate:owned:", ""))));
    return { due, no, R };
}

let WARM = null, BUSY = null;
/** Is the relay there? (Asked before the key is wanted, so that nobody waits for it.) */
export function warm() { return WARM || (WARM = late(SV.on || probe(), GIFT.wait, false).finally(() => { WARM = null; })); }
/** The key. Asked twice, or in two tabs: the same one. */
export function ask() { return BUSY || (BUSY = lock(run).catch(e => { console.error("[story] apartment", e); return none(); }).finally(() => { BUSY = null; })); }
const lock = f => (navigator.locks && navigator.locks.request ? navigator.locks.request("luluStoryFlat", f) : f());
async function run() {
    if (!SWITCH.on || !write(ledger())) return none(); let M = mirror(), g;
    if (!givenId()) {
        // (the relay knows one that this phone doesn't: a page closed in the middle, a new phone. That's the one)
        await warm(); const L = SV.on ? await late(mineNow(), GIFT.wait, null) : null; if (!L) SV.on = false; M = mirror(); for (const x of L || []) { const a = parse(x.h); if (a && a.front && !x.z && !RE.owned[x.h] && !M.no.has(x.h)) RE.owned[x.h] = keep(x.h, record(x.h, { gift: false, price: 0, paid: 0, restored: true, reg: true, via: "restored" })); }
    }
    paid = 0; g = await give({ anyway: true, first: S.id ? [S.id] : [] }); if (!g.ok) return none();
    const had = obj(M.R.owned)[g.id]; if (!(had && had.gift) && !(M.due && M.due.id === g.id)) {
        const l = ledger(), b = obj(obj(disk(HERS)).storyBooked), h = RE.owned[g.id]; l.home = { n: Math.max(+b.home || 0, l.home ? l.home.n : 0) + 1, id: g.id, who: ctx.player.id(), paid, reg: !!(h && h.reg), at: Date.now() };
        if (!write(l)) return none();          // (nothing was paid, nothing is written; the relay's row comes home to her as the same one, whenever she's asked again)
    }
    if (S.who !== ctx.player.id()) S.told = false; S.who = ctx.player.id(); S.id = g.id; S.own = false; saveNow(); return out(g.id, { ok: true, again: !!g.again });
}
/** It can't be done now: a number for the story alone, the same one every time. */
function none() { if (!parse(S.id)) { let id = "midwood:9014:3"; try { id = order()[0] || id; } catch (e) { /* that one */ } S.id = id; } S.own = true; saveNow(); return out(S.id, { ok: false, again: false }); }

/** The one on her key, as it is now. real: it's hers in the regular game, too · moved: another door than the last time (Kaminer has to say so) · sold: she gave the key back over there; the story keeps it. */
export function hers() {
    if (!S.id && !S.own) return null; mirror(); const id = givenId(); if (id) { const moved = !S.own && id !== S.id; if (S.id !== id || S.own) { S.id = id; S.own = false; saveNow(); } return out(id, { real: true, moved, sold: false }); }
    return out(S.id, { real: false, moved: false, sold: !S.own });
}
/** Every chapter after the first begins with this: it asks again if it couldn't be done, and lets the relay know that she's still here (two weeks of nobody, and the town takes a home). → hers() */
export async function later() { if (!S.id) return null; mirror(); if (S.own || S.who !== ctx.player.id()) await ask(); else if (await warm()) await late(mineNow(), GIFT.wait, null); return hers(); }
/** "The apartment is yours in the regular game, too.": only when that's true, and once. said() when it has been read. */
export const card = () => { const h = hers(); return !!(h && h.real && !S.told); }, said = () => { S.told = true; saveNow(); };
