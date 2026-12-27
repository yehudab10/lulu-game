// features/space/moon/town-list.js: 🏘️📋 which things stand in the town for her: hers (in the save), everybody's (the relay, server/moontown.mjs, only while /world/config says moontown: 1), and those of whoever is up there with her (notes in the room).
// No picture in here. The thing she has paid for is `bag` from the moment the coins go until it stands: a refresh, a trip that broke off, a friend who hung up: it's still hers, and it's never paid twice.
//  The drawer S.moon.town = { bag: { k, i } | null, own: [[thing (town-rules.js › thingOut), its trip, 1 = the relay has it] …], c: how many the town has had at the most, said: [] }
import { ctx } from "../../../core/ctx.js";
import { saveNow, saveSoon, wallet } from "../../../core/save.js";
import * as Net from "./shared-net.js";
import { GOODS } from "./town-data.js";
import { KINDS, LOTS, P, TRIP, free, street, thingIn, thingOut } from "./town-rules.js";
import { MW } from "./ways.js";

const KEEP = 200, num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b, rnd = () => { let s = ""; while (s.length < 10) s += Math.floor(Math.random() * 36).toString(36); return s; };
/** What came over the net this visit · held: the place kept for what is in her arms · pin: where hers was put down, whatever the relay says later (nothing moves while she looks) */
export const L = { net: null, at: -1e9, held: null, holding: 0, pin: new Map(), notes: new Map(), on: new Map(), sent: { list: 0, hold: 0, put: 0, note: 0 }, busy: false, ver: 0 };
/** Her drawer, made safe */
export function D() {
    const S = MW.S; if (!S) return { bag: null, own: [], c: 0, said: [] }; const d = S.town; if (d && d === L.d) return d; const q = d && typeof d === "object" && !Array.isArray(d) ? d : {}, b = q.bag, own = [], has = new Set();
    for (const e of Array.isArray(q.own) ? q.own.slice(-KEEP) : []) if (Array.isArray(e) && thingIn(e[0]) && TRIP.test(e[1]) && !has.has(e[1])) { has.add(e[1]); own.push([e[0], e[1], e[2] ? 1 : 0]); }
    return (S.town = L.d = { bag: b && Number.isInteger(b.k) && b.k >= 0 && b.k < KINDS.length && TRIP.test(b.i) ? { k: b.k, i: b.i } : null, own, c: num(q.c, 0, 1e9) ? q.c | 0 : 0, said: Array.isArray(q.said) ? q.said.filter(x => typeof x === "string").slice(-40) : [] });
}
export const price = k => GOODS[KINDS[k].id][1];
/** It's hers from here on. → false: not enough coins (nothing has happened) */
export function buy(k) { const d = D(), p = price(k); if (d.bag) return true; if (p > 0 && !wallet.spend(p)) return false; d.bag = { k, i: rnd() }; L.held = null; saveNow(); return true; }

export const switchOn = () => { const W = ctx.worldClock; return !!(W && W.flags && W.flags.moontown === 1); };
const online = () => !!(ctx.mp && ctx.mp.online) && Net.on(), now = Net.now;
/** Everybody's things. Asked once a visit, and again now and then while she is in the town. → true when there is something new */
export async function load(gap = 45) {
    if (!switchOn() || !online() || now() - L.at < gap) return false; L.at = now(); L.sent.list++; const j = await Net.ask("/moon/town/list", {}); if (!j || j.off || !Array.isArray(j.l) || !Array.isArray(j.n) || !Array.isArray(j.w)) return false;
    const n = j.n.slice(0, 400).map(s => (typeof s === "string" ? s.slice(0, 24) : "")), fr = new Set(Array.isArray(j.fr) ? j.fr : []), l = []; j.l.slice(0, 400).forEach((s, i) => { const t = thingIn(s), w = j.w[i]; if (t && Number.isInteger(w) && n[w]) l.push(Object.assign(t, { name: n[w], fr: fr.has(w) })); }); L.net = { l, c: num(j.c, 0, 1e9) ? j.c | 0 : 0 };
    // (hers as the relay has them: from another phone too, and where it says they stand)
    const d = D(); let ch = false; if (Array.isArray(j.me) && Array.isArray(j.mi)) for (let i = j.me.length - 1; i >= 0; i--) { const s = j.me[i], t = j.mi[i]; if (!thingIn(s) || !TRIP.test(t)) continue; const e = d.own.find(q => q[1] === t); if (!e) { d.own.push([s, t, 1]); ch = true; } else if (e[0] !== s || !e[2]) { if (e[0] !== s && !L.pin.has(t)) L.pin.set(t, e[2] ? s : e[0]); e[0] = s; e[2] = 1; ch = true; } if (d.bag && d.bag.i === t) { d.bag = null; ch = true; } } if (d.own.length > KEEP) d.own.splice(0, d.own.length - KEEP); if (ch) saveSoon(); L.ver++; return true;
}
/** What everybody has had up there, at least: never less than she has seen */
export function count() { const d = D(), n = Math.max(d.c, L.net ? L.net.c : 0, L.net ? 0 : things().length); if (n > d.c) { d.c = n; saveSoon(); } return n; }
/** Every thing there is for her, several on one lot too */
function things() {
    const out = []; for (const e of D().own) { const t = thingIn(L.pin.get(e[1]) || e[0]); if (t) out.push(Object.assign(t, { own: 1, i: e[1], name: Net.named() ? ctx.accounts.name : "" })); } if (L.net) for (const t of L.net.l) if (!Net.blocked(t.name)) out.push(t);
    for (const [uid, N] of L.notes) if (!Net.hides(uid)) for (const t of N.l) if (!out.some(q => q.n === t.n && q.k === t.k && !q.own)) out.push(Object.assign({}, t, { name: N.name || "", fr: true })); return out;
}
/** What stands where: one thing a lot → for town-mesh.js › set */
export function items() { const l = []; for (const [lot, t] of street(things())) { const p = LOTS[lot]; l.push({ key: "l" + lot, lot, id: KINDS[t.k].id, k: t.k, n: t.n, x: p.x, z: p.z, yaw: t.yaw, name: t.name || (t.own ? "Lulu" : ""), own1: !!t.own, on: L.on.has(lot) ? L.on.get(lot) : 1 }); } return l; }

/** The place for what is in her arms: the relay's word when it says one, else the next one free as she sees it → its number. early = she has only just come down: the relay may still have to hear who she is · L.lock: she stands before it, it stays where it is */
export function place(early = false) {
    const d = D(), H = L.held && d.bag && L.held.i === d.bag.i ? L.held : null; if (!d.bag) return null; if (H && (H.net || L.lock)) return H.n;
    if (switchOn() && online() && Net.named() && L.holding < 3 && !L.busy) { L.busy = true; L.holding++; L.sent.hold++; const i = d.bag.i; Net.ask("/moon/town/hold", { i, k: d.bag.k }, true).then(j => { L.busy = false; if (j && j.ok && num(j.n, 0, 262143) && !(L.held && L.held.i === i && (L.held.net || L.lock))) L.held = { i, n: j.n, net: 1 }; }, () => { L.busy = false; }); }
    if (H) return H.n; if (L.busy || (switchOn() && L.holding < 3 && early)) return null; L.held = { i: d.bag.i, n: free(things()) }; return L.held.n;
}
/** (she stands before it already and no word came: her own count) */
export const settle = () => { const d = D(); if (d.bag && !(L.held && L.held.i === d.bag.i)) L.held = { i: d.bag.i, n: free(things()) }; return L.held ? L.held.n : null; };
/** It stands. In the save first, then to everybody. → the thing */
export function put(yaw) { const d = D(), b = d.bag, n = settle(); if (!b || n == null) return null; const s = thingOut({ k: b.k, yaw, n }); d.own.push([s, b.i, 0]); if (d.own.length > KEEP) d.own.shift(); L.pin.set(b.i, s); d.bag = null; L.held = null; L.holding = 0; const c = Math.max(d.c, L.net ? L.net.c : 0) + 1; d.c = c; if (L.net) L.net.c = c; saveNow(); L.ver++; send().catch(() => 0); say(-1); return thingIn(s); }
/** Hers that the relay doesn't know yet, one after the other (from a trip without the net, too) */
export async function send() {
    if (L.sending || !switchOn() || !online() || !Net.named()) return; L.sending = true; try { for (const e of D().own.slice().reverse()) { if (e[2]) continue; const t = thingIn(e[0]); L.sent.put++; const j = await Net.ask("/moon/town/put", { i: e[1], k: t.k, y: Math.round(t.yaw / (Math.PI * 2) * 64) % 64 }, true); if (!j || !j.ok || !num(j.n, 0, 262143)) break; e[0] = thingOut(Object.assign(t, { n: j.n })); e[2] = 1; if (num(j.c, 0, 1e9)) { D().c = Math.max(D().c, j.c); if (L.net) L.net.c = Math.max(L.net.c, j.c); } saveSoon(); await new Promise(q => setTimeout(q, 1600)); } } finally { L.sending = false; }
}

// ── whoever is up there with her: one note each in the moon's room, gone half an hour after they have left ──
const memory = () => !!(ctx.mp && ctx.mp.memoryOn && ctx.mp.memoryOn() && Net.inRoom());
/** k = what is in her arms (-1 nothing); her newest things go along, so that they stand there without the relay's list as well */
export function say(k) { if (!memory()) return false; const uid = Net.myUid(); if (!uid) return false; L.sent.note++; const c = D().own.slice(-6).map(e => L.pin.get(e[1]) || e[0]).join(""); ctx.mp.note("mt:" + uid, { c, k }, 1800000).catch(() => { }); return true; }
/** A lamp on or off: for everybody who is there */
export function flip(lot, v) { L.on.set(lot, v); if (memory()) { L.sent.note++; ctx.mp.note("ml:" + lot, { v }, 1800000).catch(() => { }); } }
/** names = Map uid → what she is called here. → true when something has changed */
export function readNotes(names) {
    const m = ctx.mp && ctx.mp.notes && Net.inRoom() ? ctx.mp.notes() : null, was = L.noteKey; let key = ""; L.notes.clear(); if (m && m.forEach) { const me = "mt:" + Net.myUid(); let c = 0; m.forEach((n, q) => {
        if (typeof q !== "string" || !n || !n.d || typeof n.d !== "object") return; const t = q.slice(0, 3); if (t === "ml:") { const lot = +q.slice(3); if (Number.isInteger(lot) && lot >= 0 && lot < P && (n.d.v === 0 || n.d.v === 1)) { L.on.set(lot, n.d.v); key += q + n.d.v; } return; }
        if (t !== "mt:" || q === me || c > 40) return; const uid = q.slice(3, 27), s = n.d.c, l = []; if (typeof s === "string" && s.length <= 30) for (let i = 0; i + 5 <= s.length; i += 5) { const a = thingIn(s.slice(i, i + 5)); if (a) l.push(a); } c++; const name = names.get(uid) || (L.known && L.known.get(uid)) || ""; if (name) (L.known = L.known || new Map()).set(uid, name); L.notes.set(uid, { l, k: Number.isInteger(n.d.k) && n.d.k >= 0 && n.d.k < KINDS.length ? n.d.k : -1, name }); key += uid + s + name + Net.hides(uid); }); } L.noteKey = key; if (key !== was) L.ver++; return key !== was;
}
/** A new visit */
export function fresh() { L.pin.clear(); L.notes.clear(); L.on.clear(); L.held = null; L.holding = 0; L.lock = false; L.noteKey = null; L.busy = false; }
export const once = k => { const d = D(); if (d.said.includes(k)) return false; d.said.push(k); saveSoon(); return true; };
export const listDebug = { L, D, things };
