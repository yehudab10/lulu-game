// features/latelulu/index.js — 🌊 THE LATE LULU (roadmap 112, ci/latelulu; `data.js › SWITCH`, `?latelulu=0` off; US only, solo; nothing in Dina's mode, nothing on Shabbos / Yom Tov).
//   swan.js     the thing with pedals off Coney Island: who sees her lean for her hat, the swim, the mustache behind the beach hut
//   rooms.js    over the pickles: the mirror, the bed (a night = the next thing happens), the suitcase, Mr. Zweifel's visit · the evening about her at the Avenue M Ballroom
//   counter.js  at window 2 (features/insure): the policy, the envelope, the way back
//   rules.js    the sums · data.js  the words
// ⭐ HER THINGS STAY IN THE SAVE. This feature keeps ONE record of its own (store "late") and changes nothing else: not her clothes (the coat and the mustache are only DRAWN on her: look()), not her cars, homes,
// shops, bank or phone. What is "out of reach" asks `ctx.late.gone` at the door and gets a no from a person or a paper: the moment the record says otherwise (an end, "I'm alive!", the switch off, another device
// with an older save) every door is as it was, because nothing ever moved. scripts/tests3d/lateluluSave checks the whole save before and after.
// ctx.late = { on, gone, step, sus, look(p), door(what), alive(how), debug } · events late:step { step } · late:gone { witness } · late:paid { n } · late:back { how, n, days }
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet, shared } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { wear } from "../broadway/onstage.js";
import { Bag } from "../broadway/kit.js";
import { SWITCH, L, CHARGE } from "./data.js";
import * as R from "./rules.js";
import * as M from "./sums.js";

const Q = typeof location !== "undefined" ? location.search : "", QP = new URLSearchParams(Q).get("latelulu");
if (QP === "1" || QP === "on") SWITCH.on = true; if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\blatelulu\b/.test(Q);

/** step: "" → "policy" (signed) → "gone" (Lou, no room yet) → "evening" (invited) → "heard" (she was there) → "visit" (he's coming) → "cheque" (window 2) → "rich" (paid, still Lou) → "" with `end`
 *  end: how it ended for good ("story" | "caught" | "give" | "alive": only once she was paid or proven) · tash: how crooked (0 straight … 1) · after: played rooms in which somebody still jumps */
/** wr / th: what she was worth, and her things, on the last days she played (never while she's gone) · pol: the policy { face, price, who, n } · hid: the ids she keeps back · way · snap: the estate's snapshot (features/estate)
 *  · lots: what the room bids for [{ id, name, worth, got }] · debts / fresh: what she owed that day · pays: what Nebech paid, got: what reached her · file: one file for all of her { n, ways, wits } · loud: spent since, as Lou
 *  · due: hammered down this evening, her part of it not paid out yet */
const BLANK = () => ({ v: 2, step: "", sus: 0, tash: 0.5, night: 0, slept: false, pays: 0, got: 0, after: 0, met: {}, days: 0, car: -1, witness: "", wr: [], th: [], wday: null, pol: null, hid: [], way: "", x: 0, snap: null, lots: [], debts: 0, fresh: 0, sold: 0, loud: 0, due: 0, file: { n: 0, ways: [], wits: [] } });
export const S = store("late", BLANK());
if (S.v !== 2) { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, BLANK()); }
for (const [k, v] of Object.entries(BLANK())) if (v && typeof v === "object" && (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k]) !== Array.isArray(v))) S[k] = v;
// (a damaged save: nobody is ever stuck in the middle of being late. Gone without the snapshot, or without a policy = she's here)
for (const k of ["wr", "th"]) S[k] = S[k].filter(Number.isFinite); for (const k of ["sus", "night", "pays", "got", "debts", "fresh", "loud", "due", "x"]) if (!Number.isFinite(S[k])) S[k] = 0; for (const k of ["ways", "wits"]) if (!Array.isArray(S.file[k])) S.file[k] = []; if (!Number.isFinite(S.file.n)) S.file.n = S.file.ways.length;
if (!S.pol || typeof S.pol !== "object" || !Number.isFinite(S.pol.face)) S.pol = null; if (!S.snap || typeof S.snap !== "object" || !S.snap.f || !S.snap.s2 || !Array.isArray(S.snap.took)) S.snap = null;
if (!["", "policy", "gone", "evening", "heard", "visit", "cheque", "rich"].includes(S.step) || (S.step && !S.pol) || (S.step && S.step !== "policy" && !S.snap)) S.step = "";
export const FORCE = {}, LOG = [];          // (tests: roll, holy)
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 60) LOG.shift(); };
export const roll = k => (FORCE[k] != null ? FORCE[k] : FORCE.roll != null ? FORCE.roll : Math.random());
export const holy = () => (FORCE.holy != null ? FORCE.holy : holyNow());
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const live = () => SWITCH.on && !!ctx.G && ctx.G.mode !== "dina" && !(ctx.region && ctx.region.abroad);
const GONE = new Set(["gone", "evening", "heard", "visit", "cheque", "rich"]);
export const gone = () => live() && GONE.has(S.step);
export function step(s) { S.step = s; saveSoon(); note("step", { s }); emit("late:step", { step: s }); chip(); }
export const noticed = (n, why) => { if (!gone() && S.step !== "policy") return; S.sus = Math.max(0, S.sus + n); saveSoon(); note("sus", { n, why, sus: S.sus }); };
export const her = () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return ctx.foot && ctx.foot.active && F ? F.lulu : null; };
export const says = (t, s = 3.2) => { const p = her(); if (p && ctx.foot.say) ctx.foot.say(p.obj, t, s); };
export const letter = (from, msg, emoji = "🌊", color = "#455A64") => { try { if (ctx.phone && ctx.phone.inbox) ctx.phone.inbox.post({ thread: from === "IMA" ? undefined : from, from, msg, emoji, color, need: true }); } catch (e) { console.warn("[late] letter", e); } note("letter", { from, msg }); };

// ── what Lou looks like: drawn on whichever Lulu is on screen, taken off again; never a piece of her closet ──
/** Lou from Scranton: a mustard raincoat and a denim bucket hat from a gas station. (A salesman, nobody's portrait.) */
export const COAT = [["robe", "#E0A93B", "#B9852A"], ["sleeveL", "#E0A93B"], ["sleeveR", "#E0A93B"]];
export const W = { on: new Map() };
export function look(p, all = true) { if (!p || !p.limbs || !p.limbs.Body || W.on.has(p)) return; try { const off = [wear(p, COAT), cap(p)]; if (all) off.push(tash(p)); W.on.set(p, () => off.forEach(f => f())); } catch (e) { console.warn("[late] look", e); W.on.set(p, () => { }); } }
/** …the denim bucket hat: over her hair and the sunglasses in it (a costume cap is made for a bald head) */
export function cap(p) { const own = [], B = new Bag(), c = "#5B7F95", d = "#46667A"; B.cyl(c, 0, 1.78, -0.005, 0.292, 0.24, { r2: 0.232, seg: 20 }).ball(c, 0, 1.9, -0.005, 0.232, { sy: 0.3, half: 1, seg: 18 }).cyl(d, 0, 1.69, -0.005, 0.298, 0.05, { r2: 0.292, seg: 20 }).cyl(c, 0, 1.655, -0.005, 0.4, 0.05, { r2: 0.3, seg: 22 }); const m = B.mesh(x => { own.push(x); return x; }); m.userData.costume = true; p.limbs.Body.add(m); return () => { m.removeFromParent(); for (const x of own) x.dispose(); }; }
/** …the coat over her knees, for a chair (a costume coat is a cone: sitting down, her skirt came through it) */
export function lap(p) { const own = [], B = new Bag(); B.ball("#E0A93B", 0, 0.6, 0.22, 0.44, { sx: 0.98, sy: 0.84, sz: 1.2, seg: 16 }).slab("#B9852A", 0, 0.62, 0.62, 0.05, 0.4, 0.04); const m = B.mesh(x => { own.push(x); return x; }); m.userData.costume = true; p.limbs.Body.add(m); return () => { m.removeFromParent(); for (const x of own) x.dispose(); }; }
/** …the mustache by itself, as straight as she got it */
export function tash(p, k = S.tash) { const off = wear(p, [["tash", "#3B2314"]]), m = p.limbs.Body.children[p.limbs.Body.children.length - 1]; if (m && m.userData.costume) { m.userData.tash = true; tilt(m, k); } return off; }
export function tilt(m, k) { const a = k * 0.55, cy = 1.5, x0 = k * 0.05; m.rotation.z = a; m.position.set(Math.sin(a) * cy + x0, cy - Math.cos(a) * cy - Math.abs(k) * 0.02, 0); }
export function unlook(p) { const f = W.on.get(p); if (f) { W.on.delete(p); try { f(); } catch (e) { /* that Lulu is gone */ } } }
let T = 0; hook("hud", dt => {
    if ((T += dt || 0) < 0.25) return; T = 0; const g = gone(), rt = ctx.state === "interior" && window.__interiors ? window.__interiors.room : null, p = rt && !rt.disposed ? rt.lulu : her();
    for (const q of [...W.on.keys()]) if (!g || q !== p) unlook(q); if (g && p && !W.hush) look(p); if (g && ctx.state === "playing") driving(); if (!g && (ctx.state === "playing" || ctx.state === "footRun") && !holy()) newDay(); chip();
});
// (through a door: in the coat from the first picture; the tick below put it on a moment later, in front of everybody)
on("interior:enter", () => { const r = window.__interiors && window.__interiors.room; if (gone() && !W.hush && r && r.lulu) look(r.lulu); });
export const hush = v => { W.hush = v; if (v) for (const q of [...W.on.keys()]) unlook(q); };
/** Her own pink car, with the late Lulu in it: somebody waves (once a night). */
function driving() { if (S.car === S.night || (ctx.G && ctx.G.borrowed) || (ctx.foot && ctx.foot.vehicle) || !ctx.car || ctx.car.speed < 5) return; S.car = S.night; noticed(1, "car"); H.toast(pick(L.car), ""); }

// ── what she's worth: one look a day she plays (the lowest of seven counts, so a fortune borrowed for an afternoon is worth an afternoon) ──
const E = () => ctx.estate, today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor(Date.now() / 86400000)), sum = l => l.reduce((n, x) => n + (x.worth || 0), 0);
export function newDay(d = today()) { if (!live() || gone() || S.wday === d || !E()) return false; S.wday = d; S.wr.push(Math.round(E().worth().net || 0)); S.th.push(sum(E().list())); for (const k of ["wr", "th"]) if (S[k].length > 14) S[k].splice(0, S[k].length - 14); saveSoon(); return true; }
/** The policy on her today: what Mrs. Feinprint has seen of her money, and for how many days. */
export const worthNow = () => { const seen = S.wr.length || 1, w = S.wr.length ? M.steady(S.wr) : Math.max(0, (E() && E().worth().net) || 0); return Math.max(0, w) * Math.min(1, seen / M.N.days); };
export const offer = () => { const n = S.file.n, f = M.face(worthNow(), n); return { face: f, price: M.premium(f, n), days: S.wr.length }; };
/** Everything she'd leave, and the share of it she keeps back / turned into coins in the last played days. */
export function things() { const all = E() ? E().list() : [], hid = new Set(S.hid), T = sum(all); return { all, hid: T ? sum(all.filter(x => hid.has(x.id))) / T : 0, sold: T || S.th.length ? Math.max(0, 1 - T / Math.max(1, T, ...S.th)) : 0 }; }
function owed() { const B = (E().debug.saves().f.bank || {}), L = Object.values((B.book && B.book.loans) || {}), left = l => Math.max(0, (l.total || 0) - (l.paid || 0)); const fresh = L.filter(l => (B.played | 0) - (l.opened | 0) < M.N.debtDays).reduce((n, l) => n + left(l), 0); return { debts: Math.max(0, (E().worth().debt | 0) - fresh), fresh }; }
/** The car under her is one that is hers (the golden one is on a list now; or it's back). */
const rightCar = () => { try { const s = shared.get(), own = s.ownedSkins || ["pink"], k = own.includes(s.selectedSkin) ? s.selectedSkin : "pink"; if (ctx.car && ctx.car.setSkin && !own.includes(ctx.car.skinKey) && !(ctx.G && ctx.G.borrowed)) ctx.car.setSkin(k); } catch (e) { console.warn("[late] car", e); } };
/** The moment somebody saw it: her name goes, and what she didn't keep back. One write: the snapshot is in the save with everything it was taken from. */
export function leave(way = "swan", { lost = "", x = 0 } = {}) {
    if (S.step !== "policy" || !S.pol || !E()) return false; const T = things(), O = owed(), hid = new Set(S.hid.filter(id => id !== lost && !(way === "ship" && id === "yacht"))), used = S.file.ways.includes(way) || S.file.wits.includes(S.witness);
    const stolen = !!lost && !!(ctx.roadster && ctx.roadster.stolen && ctx.roadster.stolen(lost.split(":").pop())); S.sus += M.start({ f: S.pol.face, n: S.file.n, way, who: S.pol.who, hid: T.hid, sold: T.sold, used, stolen }); Object.assign(S, { way, x, night: 0, slept: false, pays: 0, got: 0, days: 0, loud: 0, debts: O.debts, fresh: O.fresh, sold: T.sold });
    E().take({ keep: hid, hold(r) { S.snap = r.snap; const g = new Set(r.left); if (lost) { S.snap.took = S.snap.took.filter(id => id !== lost); const l = S.snap.s2.ownedSkins, k = lost.split(":").pop(); if (l) S.snap.s2.ownedSkins = l.filter(q => q !== k); if (S.snap.s2.selectedSkin === k) S.snap.s2.selectedSkin = "pink"; } S.lots = T.all.filter(x => g.has(x.id) && x.id !== lost && x.worth > 0).map(x => ({ id: x.id, name: x.name, worth: x.worth, got: "" })); S.step = "gone"; } });
    if (stolen) letter("Mr. Zweifel, Nebech Mutual", L.stolenCar, "🔎", "#455A64"); rightCar(); note("leave", { way, stolen, sus: S.sus, lots: S.lots.length }); emit("late:step", { step: "gone" }); H.setCoins(wallet.coins); chip(); return true;
}
/** The file remembers how, and who saw it. */
export const filed = () => { if (!S.way) return; S.file.n++; S.file.ways.push(S.way); if (S.witness) S.file.wits.push(S.witness); S.way = ""; };
// (the world's own registries would hand her a home or a shop back at the next hello: not while it's on the table, and once it's sold they let go of it)
on("boot", () => { if (E() && E().outWhen) E().outWhen(id => !!S.snap && S.snap.took.includes(id) && !S.lots.some(l => l.id === id && l.got === "her")); });
/** What Nebech would pay, and who gets what of it. */
export const paying = () => (S.pol ? M.pays(S.pol.face, S.way || "swan", S.x) : 0);
on("wallet", e => { if (S.step === "rich" && e && e.delta < 0 && S.got > 0) { const was = S.loud; S.loud -= e.delta; if (was < S.got * 0.5 && S.loud >= S.got * 0.5) { S.sus += 2; letter("Mr. Zweifel, Nebech Mutual", L.loud, "🔎", "#455A64"); } saveSoon(); } });

/** A door of hers while she's gone → true = answered (features/realestate, features/bank ask it with one optional call). what: "home" (one she kept back: a company has it, and Lou has the key) | "bank" */
export function door(what) { if (!gone() || what === "home" || S.step === "rich") return false; H.toast(L.bank, ""); note("door", { what }); return true; }

// ── "I'M ALIVE!" at any moment: coins, never things ──
export const PAIDUP = () => S.step === "rich";
export const alivePrice = () => Math.min(wallet.coins, R.costs.alive(wallet.coins, S.pays, false));
/** Proven: the fine, and the quarter the auctioneer keeps of what was already on his table. */
export const provenPrice = () => M.fine(S.pays || paying()) + Math.round(sum(S.lots) * 0.25);
/** It's over. how: "alive" (nobody was paid yet: everything as it was, trouble too) | "early" (proven before the envelope: the same, and it costs) | "story" | "give" | "caught" (she was paid: her name comes back in part, the
 *  trouble whole, what was sold stays sold) | "off". n: what it cost (already worked out; taken here, never below 0). */
export function back(how, n = 0) {
    const was = S.step, paidUp = PAIDUP(); if (!was) return 0; const days = S.night, wasGone = GONE.has(was);
    if (wasGone && how !== "alive" && how !== "off") filed(); if (S.snap && E()) { if (paidUp && how !== "off") { E().letGo(S.snap.took.filter(id => !S.lots.some(l => l.id === id && l.got))); E().back(S.snap); } else E().undo(S.snap); }
    const took = Math.min(wallet.coins, Math.max(0, Math.round(n))); if (took > 0) wallet.spend(took); H.setCoins && H.setCoins(wallet.coins);
    rightCar(); Object.assign(S, { step: "", sus: 0, night: 0, slept: false, car: -1, pays: 0, got: 0, pol: wasGone && how !== "alive" ? null : was === "policy" && how !== "alive" ? S.pol : null, hid: [], way: "", x: 0, snap: null, lots: [], debts: 0, fresh: 0, loud: 0, after: wasGone ? 10 : S.after }); saveSoon(); chip();
    for (const q of [...W.on.keys()]) unlook(q); note("back", { how, took, was }); if (wasGone) { emit("late:back", { how, n: took, days, paid: paidUp }); emit("stat", { id: "lateLulu", n: 1 }); } return took;
}
/** "I'm alive!", before anybody paid anybody: one press, everything as it was. After the envelope it's a walk to window 2. */
export function alive() {
    if (!S.step || PAIDUP()) return false; const wasGone = GONE.has(S.step), n = back("alive", wasGone ? alivePrice() : 0); if (!wasGone) return true; if (n) H.toast(`−${n.toLocaleString("en-US")} 💰`, "red"); emit("late:alive", {}); setTimeout(() => says(pick(L.aliveOut), 3.4), 300); letter("IMA", L.aliveIma, "👩‍🍳", "#AD1457"); return true;
}
/** For ten rooms after, somebody jumps. */
on("interior:enter", e => { if (!live() || S.step || !(S.after > 0) || !e) return; const rt = window.__interiors && window.__interiors.room; if (!rt) return; rt.timers && rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { const q = rt.people.find(p => p.p.obj.visible && !p.pose.lie && p.p !== rt.lulu); if (rt.disposed || !q || rt.busy || ctx.dialogOpen || (ctx.interiors[e.id] && /shul|kotel|mikva/i.test(e.id))) return; S.after--; saveSoon(); q.p.act("flinch"); rt.bubble(pick(L.jump), q.p.obj, 3.2); } }); });

// ── what's next: one line she can put away, a pin's name, a row in 📱 ──
let el = null, shown = ""; const nextLine = () => (S.step && live() ? L.phone.wait[S.step] || "" : "");
function chip() {
    const t = !ctx.G || ctx.state === "title" || ctx.state === "interior" ? "" : nextLine(); if (t === shown && (!t || (el && el.isConnected))) return; shown = t; if (!t) { if (el) { el.textContent = ""; el.classList.add("empty"); el.style.display = "none"; } return; }
    if (!el || !el.isConnected) { const at = document.getElementById("slot-center") || document.getElementById("slot-left"); if (!at) return; el = document.createElement("div"); el.className = "day-chip late-chip"; at.append(el); H.objective(el, { prio: H.OBJ.errand, id: "late", icon: "🌊", away: { stamp: () => S.step + S.night } }); } el.style.display = ""; el.classList.remove("empty"); el.textContent = `🌊 ${t}`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
on("boot", () => {
    try { if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(CHARGE); } catch (e) { console.warn("[late] charge", e); }
    // (the switch went off in the middle, or this page has no late Lulu: she's simply back, nothing owed)
    // (only when the GAME switched it off, not a page with ?latelulu=0: everything as before she went, and what Nebech paid goes back)
    if (!SWITCH.on && S.step && QP == null && !ctx.TEST) { back("off", S.got); }
    try {
        if (ctx.phone && ctx.phone.add) { let arm = false; const P = L.phone; ctx.phone.add({ kind: "notice", id: "late", visible: () => live() && !!S.step, row: () => ({ icon: "🌊", color: "#37617A", title: P.title, sub: nextLine() }), render: function page(box) {
            if (!S.step) { box.innerHTML = ""; return; } const g = GONE.has(S.step) && !PAIDUP(), n = g ? alivePrice() : 0; box.innerHTML = `<p class="lp-note">🌊 ${esc(nextLine())}</p>${g ? `<button class="btn lp-row" data-alive><span class="lp-av">🙋‍♀️</span><span class="lp-tx"><b>${esc(P.alive(n))}</b><small>${esc(arm ? P.sure : P.note)}</small></span></button>` : ""}`;
            const b = box.querySelector("[data-alive]"); if (b) b.addEventListener("click", () => { if (!arm) { arm = true; page(box); return; } arm = false; alive(); if (ctx.phone.closePhone) ctx.phone.closePhone(); });
        } }); }
    } catch (e) { console.warn("[late] phone", e); }
});

ctx.late = {
    get on() { return live(); }, get gone() { return gone(); }, get step() { return S.step; }, get sus() { return S.sus; }, look, unlook, door, alive, noticed, leave, worth: worthNow, offer, lou: { name: "Lou Lewis", from: "Scranton" },
    debug: { get provenPrice() { return provenPrice(); }, S, SWITCH, FORCE, LOG, R, M, L, back, newDay, things, leave, blank: BLANK, step, GONE, alivePrice, hush, W },
};
