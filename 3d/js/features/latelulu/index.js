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
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { wear } from "../broadway/onstage.js";
import { Bag } from "../broadway/kit.js";
import { SWITCH, L, CHARGE } from "./data.js";
import * as R from "./rules.js";

const Q = typeof location !== "undefined" ? location.search : "", QP = new URLSearchParams(Q).get("latelulu");
if (QP === "1" || QP === "on") SWITCH.on = true; if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\blatelulu\b/.test(Q);

/** step: "" → "policy" (signed) → "gone" (Lou, no room yet) → "evening" (invited) → "heard" (she was there) → "visit" (he's coming) → "cheque" (window 2) → "rich" (paid, still Lou) → "" with `end`
 *  end: how it ended for good ("story" | "caught" | "give" | "alive": only once she was paid or proven) · tash: how crooked (0 straight … 1) · after: played rooms in which somebody still jumps */
export const S = store("late", { v: 1, step: "", tier: 0, sus: 0, tash: 0.5, night: 0, slept: false, pays: 0, end: "", tries: 0, after: 0, met: {}, days: 0, car: -1, witness: "" });
if (!S.met || typeof S.met !== "object") S.met = {};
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
/** …the mustache by itself, as straight as she got it */
export function tash(p, k = S.tash) { const off = wear(p, [["tash", "#3B2314"]]), m = p.limbs.Body.children[p.limbs.Body.children.length - 1]; if (m && m.userData.costume) { m.userData.tash = true; tilt(m, k); } return off; }
export function tilt(m, k) { const a = k * 0.55, cy = 1.5, x0 = k * 0.05; m.rotation.z = a; m.position.set(Math.sin(a) * cy + x0, cy - Math.cos(a) * cy - Math.abs(k) * 0.02, 0); }
export function unlook(p) { const f = W.on.get(p); if (f) { W.on.delete(p); try { f(); } catch (e) { /* that Lulu is gone */ } } }
let T = 0; hook("hud", dt => {
    if ((T += dt || 0) < 0.25) return; T = 0; const g = gone(), rt = ctx.state === "interior" && window.__interiors ? window.__interiors.room : null, p = rt && !rt.disposed ? rt.lulu : her();
    for (const q of [...W.on.keys()]) if (!g || q !== p) unlook(q); if (g && p && !W.hush) look(p); if (g && ctx.state === "playing") driving(); chip();
});
export const hush = v => { W.hush = v; if (v) for (const q of [...W.on.keys()]) unlook(q); };
/** Her own pink car, with the late Lulu in it: somebody waves (once a night). */
function driving() { if (S.car === S.night || (ctx.G && ctx.G.borrowed) || (ctx.foot && ctx.foot.vehicle) || !ctx.car || ctx.car.speed < 5) return; S.car = S.night; noticed(1, "car"); H.toast(pick(L.car), ""); }

/** A door of hers while she's gone → true = answered (features/realestate, features/bank ask it with one optional call). what: "home" | "bank" */
export function door(what) { if (!gone()) return false; const t = what === "bank" ? L.bank : pick(L.sealed); if (what === "bank") H.toast(t, ""); else says(t, 4); note("door", { what }); return true; }

// ── "I'M ALIVE!" at any moment: coins, never things ──
export const PAIDUP = () => S.step === "rich";
export const alivePrice = () => Math.min(wallet.coins, R.costs.alive(wallet.coins, S.pays, PAIDUP()));
/** It's over. how: "alive" | "story" | "give" | "caught" | "fine". n: what it cost (already worked out; taken here, never below 0). */
export function back(how, n = 0) {
    const was = S.step, paidUp = PAIDUP(), took = Math.min(wallet.coins, Math.max(0, Math.round(n))); if (!was) return 0; if (took > 0) wallet.spend(took); H.setCoins && H.setCoins(wallet.coins);
    // (paid, proven or given back: that was the one policy of her life. Nobody paid, nobody proved anything: Mrs. Feinprint may write it once more)
    S.end = paidUp || how === "caught" ? (how === "fine" ? "alive" : how) : ""; S.tries++; const days = S.night; Object.assign(S, { step: "", sus: 0, night: 0, slept: false, car: -1, pays: 0, after: was === "policy" ? S.after : 10 }); saveSoon(); chip();
    for (const q of [...W.on.keys()]) unlook(q); note("back", { how, took, was }); if (was !== "policy") { emit("late:back", { how, n: took, days, paid: paidUp }); emit("stat", { id: "lateLulu", n: 1 }); } return took;
}
export function alive() {
    if (!S.step) return false; const wasGone = GONE.has(S.step), n = back("alive", wasGone ? alivePrice() : 0); if (!wasGone) return true; if (n) H.toast(`−${n.toLocaleString("en-US")} 💰`, "red"); emit("late:alive", {}); setTimeout(() => says(pick(L.aliveOut), 3.4), 300); letter("IMA", L.aliveIma, "👩‍🍳", "#AD1457"); return true;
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
    if (!SWITCH.on && S.step) { back("off", 0); S.end = ""; saveSoon(); }
    try {
        if (ctx.phone && ctx.phone.add) { let arm = false; const P = L.phone; ctx.phone.add({ kind: "notice", id: "late", visible: () => live() && !!S.step, row: () => ({ icon: "🌊", color: "#37617A", title: P.title, sub: nextLine() }), render: function page(box) {
            if (!S.step) { box.innerHTML = ""; return; } const g = GONE.has(S.step), n = g ? alivePrice() : 0; box.innerHTML = `<p class="lp-note">🌊 ${esc(nextLine())}</p>${g ? `<button class="btn lp-row" data-alive><span class="lp-av">🙋‍♀️</span><span class="lp-tx"><b>${esc(P.alive(n))}</b><small>${esc(arm ? P.sure : P.note)}</small></span></button>` : ""}`;
            const b = box.querySelector("[data-alive]"); if (b) b.addEventListener("click", () => { if (!arm) { arm = true; page(box); return; } arm = false; alive(); if (ctx.phone.closePhone) ctx.phone.closePhone(); });
        } }); }
    } catch (e) { console.warn("[late] phone", e); }
});

ctx.late = {
    get on() { return live(); }, get gone() { return gone(); }, get step() { return S.step; }, get sus() { return S.sus; }, look, unlook, door, alive, noticed, lou: { name: "Lou Lewis", from: "Scranton" },
    debug: { S, SWITCH, FORCE, LOG, R, L, back, step, GONE, alivePrice, hush, W },
};
