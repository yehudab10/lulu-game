// features/bunker/rules.js — what a bunker is, as numbers and flags. Pure: node runs it (scripts/tests3d/bunkerrules.js).
import { PARTS, PART, PRICE } from "./data.js";
import { GUESTS, EXTRA, TENANT, WITH, ROOM_FOR } from "./people.js";

export const blank = () => ({ v: 1, own: "", plot: 0, at: 0, parts: [], seen: [], pf: "", drip: false, bulb: true, met: 0, visits: 0, films: 0, scope: 0, cans: 0, best: 0, ima: false, spent: 0 });
/** A save from anywhere → one this version can use. */
export function clean(s) {
    const b = blank(); if (!s || typeof s !== "object") return b;
    for (const k in b) if (typeof s[k] !== typeof b[k] || Array.isArray(s[k]) !== Array.isArray(b[k])) s[k] = b[k];
    s.parts = [...new Set(s.parts)].filter(id => PART[id]); s.seen = s.seen.filter(id => s.parts.includes(id));
    if (!["", "new", "used"].includes(s.own)) s.own = ""; if (!["", "in", "stays", "paid", "out", "home"].includes(s.pf)) s.pf = "";
    for (const k of ["plot", "at", "met", "visits", "films", "scope", "cans", "best", "spent"]) if (!Number.isFinite(s[k]) || s[k] < 0) s[k] = 0;
    return s;
}
/** Buy the hole. how: "new" (Mendy, plot 4) | "used" (Zalmen, plot 3: it drips, and somebody is in it). → coins, or -1: she has one / can't pay */
export function dig(s, how, purse) {
    const n = how === "used" ? PRICE.used : PRICE.hatch; if (s.own || purse < n) return -1;
    s.own = how; s.plot = how === "used" ? 3 : 4; s.drip = how === "used"; s.pf = how === "used" ? "in" : ""; s.spent += n; return n;
}
export const owns = (s, id) => s.parts.includes(id);
/** What there still is to dig on. */
export const left = s => PARTS.filter(p => !owns(s, p.id));
export function addPart(s, id, purse) {
    const p = PART[id]; if (!p || !s.own || owns(s, id) || purse < p.price) return -1;
    s.parts.push(id); s.spent += p.price; return p.price;
}
/** The man in the used one. how: "stays" · "paid" (she buys him out) · "out" (he leaves, with the bulb) · "real" (Mendy hears: she pays the difference, gets plot four). → coins or -1 */
export function pfeffer(s, how, purse) {
    if (s.pf !== "in") return -1;
    if (how === "stays") { s.pf = "stays"; return 0; }
    if (how === "out") { s.pf = "out"; s.bulb = false; return 0; }
    const n = how === "paid" ? PRICE.pfeffer : how === "real" ? PRICE.real : -1; if (n < 0 || purse < n) return -1;
    if (how === "paid") s.pf = "paid"; else { s.pf = "home"; s.own = "new"; s.plot = 4; s.drip = false; }
    s.spent += n; return n;
}
export function fixDrip(s, purse) { if (!s.drip || purse < PRICE.drip) return -1; s.drip = false; s.spent += PRICE.drip; return PRICE.drip; }
/** The most a bunker can cost her, everything in it. */
export const total = how => (how === "used" ? PRICE.used + PRICE.drip : PRICE.hatch) + PARTS.reduce((n, p) => n + p.price, 0);

// ── 📋 the guest list (step 2) ──
/** What the list keeps: on [ids] · signed (how often) · tell { id: "on" | "off" | "out" } (they know, and haven't said it to her yet) · mood { id: −1 … 2 } · did { krantz, hershel, table, text } · names { tenant ids: name } · seen (visitors at the hatch so far) */
export const blankList = () => ({ on: [], signed: 0, tell: {}, mood: {}, did: {}, names: {}, seen: 0, at: 0, drills: 0, stay: {}, asked: 0 });
export function cleanList(l) {
    const b = blankList(); if (!l || typeof l !== "object") return b; for (const k in b) if (typeof l[k] !== typeof b[k] || l[k] === null || Array.isArray(l[k]) !== Array.isArray(b[k])) l[k] = b[k];
    l.on = [...new Set(l.on)].filter(id => typeof id === "string" && guest(id, l)); let n = ROOM_FOR - 1; l.on = l.on.filter(id => (n -= bedsOf(id, l)) >= 0 || (n += bedsOf(id, l), false)); return l;
}
export const everybody = GUESTS;
const BY = Object.fromEntries(GUESTS.concat(Object.values(EXTRA)).map(g => [g.id, g]));
/** Who that is. A tenant is "t:<n>" with the name the list wrote down. */
export function guest(id, l = null) { if (BY[id]) return BY[id]; if (/^t:\d+$/.test(id) && l && l.names[id]) return { id, name: l.names[id] + " (your tenant)", short: l.names[id], beds: 1, tenant: 1, key: +id.slice(2) % 2 ? "npcWoman" : "npcMan", look: BY.sheldon.look, on: TENANT.on, off: TENANT.off, bribe: TENANT.bribe }; return null; }
export const bedsOf = (id, l) => { const g = guest(id, l); return g ? (id === "hershel" && l && l.did.hershel === "bath" ? 0 : g.beds) : 0; };
export const taken = l => 1 + l.on.reduce((n, id) => n + bedsOf(id, l), 0);
export const freeBeds = l => ROOM_FOR - taken(l);
export const fits = (l, id) => !l.on.includes(id) && bedsOf(id, l) <= freeBeds(l);
/** The list is signed: known = everybody who could have been on it. Who's on, who's off, who WAS on. → how many have something to say */
export function sign(l, on, known) {
    const was = new Set(l.on), now = []; let n = ROOM_FOR - 1; for (const id of on) { const b = bedsOf(id, l); if (b <= n && !now.includes(id) && guest(id, l)) { now.push(id); n -= b; } } l.on = now; let k = 0;
    for (const id of new Set([...known, ...was])) { const w = now.includes(id) ? "on" : was.has(id) ? "out" : "off"; if (w === "on" && was.has(id)) continue; if (w === "off" && l.signed && l.mood[id] != null) continue; l.tell[id] = w; k++; } l.signed++; return k;
}
/** Somebody has said it to her: how they feel from now on. */
export function heard(l, id, d = null) { const w = l.tell[id]; delete l.tell[id]; l.mood[id] = d != null ? d : w === "on" ? 1 : w === "out" ? -1 : 0; return w; }
/** They get a bed after all; off: who gives theirs up (they'll hear of it). → did it fit */
export function squeeze(l, id, off = "") { if (l.on.includes(id)) return true; const i = l.on.indexOf(off); if (i >= 0) { l.on.splice(i, 1); l.tell[off] = "out"; } if (!fits(l, id)) { if (i >= 0) { l.on.splice(i, 0, off); delete l.tell[off]; } return false; } l.on.push(id); delete l.tell[id]; l.mood[id] = 2; return true; }
/** Whose bed could be given to `id`: crossing them off makes room. */
export const could = (l, id) => { const L = l.on.filter(o => o !== "pfeffer" && bedsOf(o, l) > 0 && bedsOf(o, l) + freeBeds(l) >= bedsOf(id, l)), kin = o => (guest(o, l).kin ? 1 : 0); return L.sort((a, b) => kin(a) - kin(b)); };
/** The names on the eleven beds, bed 1 = hers. */
export function plates(l) { const out = ["LULU"]; for (const id of l.on) { const g = guest(id, l); for (let i = 0; i < bedsOf(id, l); i++) out.push(id === "ima" ? ["IMA", "ABBA"][i] : id === "fayge" ? ["FAYGE", "ASH", "CHANI"][i] : (g.short || g.name).replace(/^(Mrs?\. |The |Cousin |Officer |Yenta )/, "").replace(/ \(.*$/, "").toUpperCase()); } while (out.length < ROOM_FOR) out.push(""); return out.slice(0, ROOM_FOR); }

// ── 🚨 the drill (step 3) ──
/** Everybody who really comes down: the list, and who comes with them. */
export function bodies(l, max = 10) { const out = []; for (const id of l.on) { const g = guest(id, l); if (!g) continue; out.push(g); if (WITH[id]) out.push(WITH[id]); } const need = out.filter(g => !Object.values(WITH).includes(g)); return (out.length > max ? need.concat(out.filter(g => !need.includes(g))) : out).slice(0, max); }
export const drillOk = l => bodies(l).length >= 4 && !Object.keys(l.stay).length;
/** The evening's incidents: n of them, about people who are there, no person twice in a row, others than last time (by how many drills there were). */
export function plan(list, on, parts, k, n = 5) { const L = list.map(i => ({ i, who: i.who(on) })).filter(q => q.who && (!q.i.part || parts.includes(q.i.part))), out = []; for (let j = 0; j < L.length && out.length < n; j++) { const q = L[(j * 5 + k * 3) % L.length]; if (!out.includes(q)) out.push(q); } for (const q of L) if (out.length < n && !out.includes(q)) out.push(q); return out; }
/** Who stays, and why (three; the ways she has to get them out depend on what's been dug). Never family: Ima has supper on. */
export function stayers(l, parts) { const who = l.on.filter(id => { const g = guest(id, l); return g && !g.kin && id !== "pfeffer"; }), why = ["film", "bowl", "can"].filter(h => parts.includes({ film: "cinema", bowl: "lane", can: "kugel" }[h])).concat(["view", "ask"]), pick = who.slice(-3), out = {}; pick.forEach((id, i) => { out[id] = why[i] || "ask"; }); return out; }
/** One of them is talked up the ladder. → their id or "" */
export function coax(l, how) { const id = Object.keys(l.stay).find(q => l.stay[q] === how); if (!id) return ""; delete l.stay[id]; return id; }
