// features/robbery — 🦹 FREE-WORLD CRIME: ROB PLACES AND PEOPLE (roadmap 73, ci/robbery; plan 3d/docs/next/ci-robbery.md).
// NOT a new crime system: one thin layer that plugs into the rooms (the interiors engine's `interior:enter`), the street
// (homes' crowd through ctx.homes.pedNear), law (the foot chase, warrants, court lines), underworld (heat, Velvel's shack),
// react (deeds with witnesses) and the mayor's patrol lever (ctx.policy) — through THEIR hooks.
//
//   till.js    🍕 a till in a room: 👀 case it (what's in it at this hour, how alert he is), then 🤫 sneak · 🗣️ talk · 📝 note
//   pocket.js  🤏 a passer-by's wallet on the sidewalk (never a kid, a stroller, the mail carrier; never by a shul)
//   rules.js   the pure maths + THE LONG-RUN SIMULATION (golden rule 5 › Corruption may pay)
//   careful.js 🧠 what she does about the odds: the look first, her clothes, two towns, lying low, the court's money back (ci/paywell)
//   players.js the three players every crooked job is measured against (pure)
//   data.js    every number + line
//
// Every take is 🔥 HOT money (S.hot — never the wallet): seized when she's booked, washed at a loss at Velvel's.
// ctx.rob { live, status(), statusName(), hot, wash(rate, who), job(...)(internal), debug }; events rob:job { place, town,
//   way, take, seen, caught }, rob:wash { n, back, who }, rob:seized { n }; stats robJobs, robJobsSeen, robPockets, robWashed.
// Lines held (row 73): cartoon — a note, a bluff, a ladle; no guns; never a child; never holy; never another player's
// wallet; no pop-ups; shut on Shabbos / Yom Tov; US only (ctx.region); Dina: nothing. (No 18+ switch any more — the owner, 2026-12-21.)
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { ID, SWITCH, HOT, STATUS, HEAT, LINES, COURT, RISK } from "./data.js";
import * as R from "./rules.js";
import { alertOf, recordHere, changed, sawHer, isCased, caseUsed, advice, lookNow } from "./careful.js";

// ── the switch (secrets' / tamper's way) ────────────────────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("robbery");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\brobbery\b/.test(Q);

export const S = store(ID, { hot: 0, places: {}, robbed: {}, seenAt: [], jobs: 0, seen: 0, pockets: 0, washed: 0, seized: 0, knows: {}, parcels: {} });
for (const k of ["places", "robbed", "knows"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
if (!Array.isArray(S.seenAt)) S.seenAt = [];
/** 🚪 ANOTHER WAY IN: a feature's own approach to a job (fedprison's 🧶 carpet at the cage). ctx.rob.addEntry(place, { id,
 *  label() → a row in that job's menu | null, approach(rt, { n, fat }) → null (walked away) | { base (its risk before the
 *  world's part), share, cut (0–1 of the take), eye, wrong() → [extra charges], right(got, crew) } }). robbery rolls it, writes
 *  the job and sends the cops; the feature only tells the story. */
export const ENTRIES = { cage: [] };
const addEntry = (place, E) => { const l = ENTRIES[place]; if (!l || !E || !E.id || !E.approach) return false; const i = l.findIndex(e => e.id === E.id); if (i >= 0) l.splice(i, 1); l.push(E); return true; };
/** Test knobs: force.roll (true = it goes wrong · false = it goes right) · force.react · force.hour · force.holy · log. */
export const RB = { force: {}, log: [], outside: null };
export const log = (ev, d = {}) => { RB.log.push(Object.assign({ ev }, d)); if (RB.log.length > 80) RB.log.shift(); };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const fill = (t, o = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));

const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const abroad = () => !!(ctx.region && ctx.region.abroad) || !!(ctx.town && ctx.town.def && ctx.town.def.region && ctx.town.def.region !== "us");
export function holy() {
    if (RB.force.holy != null) return RB.force.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
const inParty = () => { try { const a = ctx.party && ctx.party.active && ctx.party.activity; return !!(a && a.k && !/^(lobby|roam|trip)$/.test(a.k)); } catch (e) { return false; } };
/** On at all for this player right now (THE switch + US + not Dina / the tutorial / Shabbos). */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !abroad() && !(ctx.G && ctx.G.tutorial) && !holy();
/** Free to start a job now (not mid-chase, not mid-arrest, not in a party game). */
export const free = () => live() && !inParty() && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) && !(ctx.foot && ctx.foot.chasing) && !RB.outside;
export const townId = () => (ctx.town && ctx.town.active && ctx.town.def ? ctx.town.def.id : "");

// ── 🪜 THE CRIME-STATUS LADDER (one number, from what the other features already count) ──
export function statusInputs() {
    let heat = 0, warrants = 0, crooked = 0;
    try { heat = ctx.underworld ? +ctx.underworld.heat || 0 : 0; } catch (e) { /* none */ }
    // (paper on file is a description: changed since — her clothes, the car, a disguise — and nobody matches it to her)
    try { warrants = ctx.law && ctx.law.warrants && !ctx.law.lowKey && changed() !== true ? ctx.law.warrants.length : 0; } catch (e) { /* none */ }
    try { crooked = ctx.react && ctx.react.on && ctx.react.level ? Math.max(ctx.react.level("crooked", "precinct") | 0, ctx.react.level("crooked", "street") | 0) : 0; } catch (e) { /* none */ }
    return { heat, warrants, crooked, seen: recordHere() };
}
export const status = () => R.statusOf(statusInputs());
export const statusName = (s = status()) => STATUS.names[s];
/** The mayor's patrol lever where she is (1 = as always). */
export const patrol = () => { try { return ctx.policy && ctx.policy.here ? +ctx.policy.here("patrol") || 1 : 1; } catch (e) { return 1; } };

// ── 🔥 HOT MONEY ─────────────────────────────────────────────────────────
/** Put `n` into the hot purse (no cap — golden rule 14: a fat purse is heavy instead, RISK.heavy). → what went in. */
export function addHot(n) {
    const fit = Math.max(0, Math.round(n));
    S.hot += fit; saveSoon();
    return fit;
}
/** Wash the hot purse at `rate` (Velvel 0.6 …): the clean coins go to her wallet. → { n, back } */
export function wash(rate = HOT.velvel, who = "velvel") {
    const n = S.hot | 0;
    if (n <= 0) return { n: 0, back: 0 };
    const back = R.washed(n, rate);
    S.hot = 0; S.washed += n; saveSoon();
    if (back > 0) wallet.add(back);
    emit("rob:wash", { n, back, who });
    emit("stat", { id: "robWashed", n });
    log("wash", { n, back, who });
    return { n, back };
}
/** Booked (any charge — the hot money is in her pockets): it's evidence now. */
export function seize(why) {
    const n = S.hot | 0;
    if (n <= 0) return 0;
    S.hot = 0; S.seized += n; saveSoon();
    emit("rob:seized", { n, why });
    log("seized", { n, why });
    try { H.toast(LINES.hot.seized, "red", { prio: 3, key: "robSeized" }); } catch (e) { /* no hud */ }
    return n;
}
/** The court's clawback when she's booked (ci/crimepay — what robberyrules' long run prices): HOT.restitution × what was
 *  seized + the court's fine for a big job on the sheet (COURT[].fine), from her wallet as far as it goes — never into debt. */
export function clawback(seized, charges) {
    const held = c => { try { return !!(ctx.law && ctx.law.holds && ctx.law.holds(c)); } catch (e) { return false; } };
    const fresh = (charges || []).filter(c => !held(c));       // (out on bail and booked again: the court already has that one)
    const want = Math.round(HOT.restitution * Math.max(0, seized | 0)) + R.bigFine(fresh);
    const n = Math.min(want, wallet.coins | 0);
    if (n <= 0 || !wallet.spend(n)) return 0;
    try { if (ctx.law && ctx.law.escrow) ctx.law.escrow(n, fresh.filter(c => R.bigFine([c]) > 0)); } catch (e) { /* no law */ }      // (the court holds it until the verdict: a good lawyer brings it back — law/held.js)
    log("clawback", { n, want });
    try { H.toast(fill(LINES.hot.claw, { n }), "red", { prio: 3, key: "robSeized" }); } catch (e) { /* no hud */ }
    return n;
}
on("law:booked", e => { const n = seize("booked"); clawback(n, e && e.charges); });

// ── a job's record: the place remembers, her name gets known, the world hears ──
/**
 * Record a finished job. o = { place (a key "pizza@lakewood"), way, take (into the hot purse), seen (a witness saw it),
 * charge, witnesses: [react cast ids], group (react's) }. → the hot coins that fit.
 */
/** L4: fns(o) that may change a job before it's written (the family's plan, the turf) — family.js. */
export const PRE = [];
export function record(o) {
    for (const f of PRE) { try { f(o); } catch (e) { console.error("[robbery] pre", e); } }
    const now = Date.now();
    const placeKey = o.place;
    if (o.till) { const was = S.places[placeKey]; S.places[placeKey] = Object.assign(R.alertAfter(was, !!o.seen, now, undefined, lookNow()), { seenHere: !!o.seen || !!(was && was.seenHere) }); S.robbed[placeKey] = { at: now, day: R.dayKey(now) }; }
    S.jobs++;
    if (o.way === "pocket") S.pockets++;
    if (o.seen) { S.seen++; sawHer(now); }
    caseUsed(placeKey);
    const got = o.take > 0 ? addHot(o.take) : 0;
    saveSoon();
    if (!o.quiet) try { if (ctx.underworld && ctx.underworld.addHeat) ctx.underworld.addHeat((HEAT[o.way] || 4) + (o.seen ? HEAT.seen : 0), "robbery"); } catch (e) { /* none */ }
    // (quiet: another feature already did the world's part — homes' safe: only her record + rob:job here)
    if (!o.quiet) try { if (ctx.react && ctx.react.did) ctx.react.did(DEED[o.way] || "till", { crooked: 1, feared: o.way === "stickup" ? 1 : 0 }, o.witnesses || [], o.seen ? (o.group || "street") : ""); } catch (e) { /* none */ }
    if (!o.quiet && o.seen && o.charge && ctx.law && ctx.law.addWanted) { try { ctx.law.addWanted([o.charge]); } catch (e) { /* none */ } }
    emit("stat", { id: "robJobs", n: 1 });
    if (o.seen) emit("stat", { id: "robJobsSeen", n: 1 });
    if (o.way === "pocket") emit("stat", { id: "robPockets", n: 1 });
    const pos = o.x != null ? { x: o.x, z: o.z } : ctx.foot && ctx.foot.pos ? { x: ctx.foot.pos.x, z: ctx.foot.pos.z } : { x: null, z: null };
    emit("rob:job", { place: placeKey, town: townId(), way: o.way, take: got, seen: !!o.seen, caught: false, at: now, x: pos.x, z: pos.z, noticed: !!o.noticed || !!o.quiet, alarm: !!o.alarm });
    log("job", { place: placeKey, way: o.way, take: got, seen: !!o.seen });
    return got;
}
// (react's deed kind for each way)
const DEED = { stickup: "robbery", pocket: "pickpocket", sneak: "till", talk: "till", breakin: "breakin", envelope: "robbery", con: "con", mug: "robbery", car: "carbreakin", porch: "porch", atm: "breakin", truck: "robbery", cage: "robbery", fraud: "con" };
/** The chance a job goes wrong now: base + the place's memory + her name + witnesses + the mayor's patrol − her look at it first
 *  (cased: careful.js — 👀 Case it at this place, or `true` from a street job she watched). */
export function riskNow(base, placeKey, witnesses = 0, cased = isCased(placeKey)) {
    return R.riskOf(base - (RISK_MOD.crew ? RISK_MOD.crew() : 0) + RISK.heavy * (S.hot | 0) / 100, { cased, alert: placeKey ? alertOf(placeKey) : 0, status: status(), witnesses, patrol: patrol(), lookout: lookout() });
}
/** L4: what lowers a job's risk from outside (family.js: the Capo's crew). */
export const RISK_MOD = { crew: null };
/** A friend keeping watch beside her (partners' lookout: ctx.partners.lookout() → { uid } | null). */
export const lookout = () => { try { return SWITCH.lookout !== false && !!(ctx.partners && ctx.partners.lookout && ctx.partners.lookout()); } catch (e) { return false; } };
/** Roll it: true = it goes wrong. (RB.force.roll for tests.) */
export const rollWrong = p => (RB.force.roll != null ? !!RB.force.roll : Math.random() < p);

// ── 🚓 she ran out of a room / off the sidewalk: the cop on the beat a beat later (shops' lift does the same) ──
/** charges: what the cop comes for. A foot chase as soon as she's on the street. */
export function copOutside(charges, o = {}) {
    // L4: the getaway (the Capo's driver round the corner) or a friend's whistle (partners' lookout spots the cop first)
    for (const f of ESCAPE) { try { if (f(charges)) { log("escaped", { charges }); return false; } } catch (e) { console.error("[robbery] escape", e); } }
    RB.outside = { charges, t: 0, fast: !!o.fast, late: !!o.late };
    return true;
}
/** L4: fns(charges) → true when she's away before the cop on the beat comes (family.js). */
export const ESCAPE = [];
function outsideTick(dt) {
    const O = RB.outside;
    if (!O) return;
    if (ctx.state !== "footRun") { if ((O.t += dt) > 30) RB.outside = null; return; }
    if ((O.t += dt) < (O.fast ? 0.45 : O.late ? 3 : 0.9) || !ctx.foot || !ctx.foot.pos) return;
    // (fast: the money truck / the ATM's alarm — the cop is closer and sooner)
    const me = ctx.foot.pos, h = ctx.foot.debug && ctx.foot.debug.F ? ctx.foot.debug.F.h || 0 : 0, d = (O.fast ? 6.5 : O.late ? 18 : 9) * (1.4 - Math.min(0.5, patrol() - 0.8));
    if (ctx.foot.startChase && ctx.foot.startChase({ x: me.x + Math.sin(h) * d, z: me.z + Math.cos(h) * d }, { charges: O.charges })) { RB.outside = null; log("chase", { charges: O.charges }); }
    else if (O.t > 9) RB.outside = null;
}
hook("hud", dt => { try { outsideTick(dt); } catch (e) { console.error("[robbery] outside", e); } });
on("title", () => { RB.outside = null; });
// (a job on the street: no other ✋ over it — a parked car's HOTWIRE, a passer-by's SAY HI; foot's quiet places)
on("boot", () => { try { if (ctx.foot && ctx.foot.addQuiet) ctx.foot.addQuiet(() => !!RB.job && ctx.state === "footRun"); } catch (e) { /* */ } });
// (…and the prompt line stays empty while it runs: a pose holds foot's own refresh, a shop's door ahead would name itself)
//  (other systems write the prompt line too — her car's GET BACK IN, a parked car's HOTWIRE: the line is hidden while a
//   street job runs, by a class on <body> — nothing of theirs is touched)
let jobCls = false;
hook("hud", () => { const on = !!RB.job && ctx.state === "footRun"; if (on !== jobCls && typeof document !== "undefined") { jobCls = on; document.body.classList.toggle("rb-job", on); } });

// ── 🧺 Velvel washes the hot money (a row at his shack — underworld's mechanic.js › velvelRow) ──
on("boot", () => {
    const add = () => {
        if (!ctx.underworld || !ctx.underworld.velvelRow) return false;
        ctx.underworld.velvelRow({ id: "robWash",
            label: () => (live() && S.hot > 0 ? fill(LINES.hot.velvelRow, { n: S.hot, back: R.washed(S.hot, HOT.velvel) }) : null),
            act: async D => { const r = wash(HOT.velvel, "velvel"); await D.say("velvel", advice() || pick(LINES.hot.velvel)); if (r.back) H.toast(`🧺 +${r.back} 💰 clean`, "gold", { prio: 3, key: "robWash" }); } });
        return true;
    };
    if (!add()) setTimeout(add, 0);
    // ── court: the new charges get their lines (law's tables; first match wins — put right under BANK HEIST, like SHOPLIFTING) ──
    import("../law/data.js").then(L => {
        const put = (list, rec) => { if (!Array.isArray(list) || list.some(d => d.key === rec.key)) return; const i = list.findIndex(d => d.key === "BANK HEIST"); list.splice(i + 1, 0, rec); };
        for (const c of COURT) {
            put(L.CHARGE_DIALOGUE, { key: c.key, cop: c.cop, lulu: c.lulu });
            put(L.CHARGE_DEFENSE, { key: c.key, arg: c.arg });
            put(L.CHARGE_COURT, { key: c.key, prosecutor: c.prosecutor, judge: c.judge });
            if (L.CHARGE_WEIGHT && L.CHARGE_WEIGHT[c.key] == null) L.CHARGE_WEIGHT[c.key] = c.weight;
        }
    }).catch(() => { /* no law feature */ });
});

// ── 📱 💬 Messages › 🔥 Hot money (one pinned row — never a pop-up): the purse, where it washes, her name on the street ──
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const JOBNAME = { pocket: "🤏 A wallet", stickup: "📝 A note", talk: "🗣️ The inspector", sneak: "🤫 The drawer", breakin: "🌙 After hours", envelope: "💼 The envelope", con: "👛 The wallet bit", mug: "🥖 The bluff", car: "🧤 A glovebox", porch: "📦 A parcel", safe: "🔓 A safe", atm: "🏧 The ATM", truck: "🚚 The money truck", cage: "🎰 The cage", fraud: "☂️ A claim" };
/** L4: extra rows in the 📱 pin: { id, html() → string (a <button data-rb="id"> inside) | "", act() } — family.js. */
export const PIN = [];
function pinHtml() {
    const st = status(), pips = STATUS.names.map((n, i) => `<i class="rb-pip${i <= st ? " on" : ""}${i === st ? " me" : ""}"></i>`).join("");
    const last = RB.log.filter(l => l.ev === "job").slice(-3).reverse().map(l => `<div class="rb-job">${JOBNAME[l.way] || "🤫 The drawer"} · ${l.take ? "+" + l.take + " 🔥" : "nothing"}${l.seen ? " · seen" : ""}</div>`).join("");
    const ch = changed(), tip = ch === false ? LINES.hot.seenIn : ch && recordHere() >= 0.3 ? LINES.hot.changed : recordHere() >= 0.8 ? LINES.hot.lieLow : "";
    const rows = PIN.map(r => { try { return r.html() || ""; } catch (e) { return ""; } }).join("");
    return `<div class="ph-note rb-pin"><b>🔥 ${S.hot | 0} hot</b><div>${S.hot > 0 ? esc(LINES.hot.where) : esc(LINES.hot.none)}</div>`
        + `<div class="rb-ladder"><span>${esc(statusName(st))}</span><div class="rb-pips">${pips}</div></div>${tip ? `<div>${esc(tip)}</div>` : ""}${last}${rows}</div>`;
}
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "robbery", order: 62, visible: () => live() && (S.hot > 0 || S.jobs > 0),
            row: () => ({ icon: "🔥", color: "#BF360C", title: "Hot money", sub: `${S.hot | 0} to wash · ${statusName()}` }),
            render(el) {
                el.innerHTML = pinHtml();
                // (a row's button: <button data-rb="id">) — the row acts, then the pin redraws
                el.onclick = ev => { const b = ev.target && ev.target.closest && ev.target.closest("[data-rb]"); if (!b) return; const r = PIN.find(x => x.id === b.dataset.rb); if (r) { try { r.act(); } catch (e) { console.error("[robbery] pin", e); } el.innerHTML = pinHtml(); } };
            } });
    } catch (e) { console.warn("[robbery] phone", e); }
});
if (typeof document !== "undefined") {
    const st0 = document.createElement("style");
    st0.textContent = `.rb-pin b{font-size:16px}.rb-ladder{display:flex;align-items:center;gap:8px;margin:8px 0 4px;font:700 12px system-ui,sans-serif}
.rb-pips{display:flex;gap:4px}.rb-pip{width:16px;height:8px;border-radius:4px;background:rgba(0,0,0,.12)}.rb-pip.on{background:linear-gradient(90deg,#FFB300,#E53935)}
.rb-pip.me{box-shadow:0 0 0 2px #fff,0 0 0 3px #E53935}.rb-job{font-size:12px;opacity:.8;margin-top:2px}
body.rb-job #slot-bottom .prompt{visibility:hidden}.rb-row{margin-top:8px;font-size:13px}.rb-row button{margin-top:4px;padding:6px 10px;border:0;border-radius:10px;background:#BF360C;color:#fff;font:700 13px system-ui,sans-serif}`;
    document.head.appendChild(st0);
}

ctx.rob = {
    get live() { return live(); },
    /** 0–5 the crime-status ladder (data.js › STATUS) and its name. */
    status, statusName, statusInputs,
    /** 🔥 the hot purse: coins she can't spend until they're washed. */
    get hot() { return S.hot | 0; },
    wash,
    /** (features/feds) She hands n of it back: → what was there to give. */
    giveUp(n) { const k = Math.min(S.hot | 0, Math.max(0, Math.round(n || 0))); S.hot -= k; if (k) saveSoon(); return k; },
    addEntry,
    /** What's in `place`'s till now (the pizza shop: "pizza") at the world's hour. */
    till: (place, key) => tillHere(place, key),
    debug: { S, RB, R, SWITCH, record, riskNow, seize, addHot, copOutside, patrol, RISK, PIN, lookout },
};

// the hour of the world's clock (the shops' sky day — storefronts/hours.js), overridable for tests
let hourFn = () => null;
import("../storefronts/hours.js").then(m => { hourFn = () => { const d = m.clock(); return d.getHours() + d.getMinutes() / 60; }; }).catch(() => {});
export const hourNow = () => (RB.force.hour != null ? RB.force.hour : hourFn());
export function tillHere(place, key) { return R.tillNow(place, hourNow(), S.robbed[key], Date.now()); }

import "./careful.js";
import "./till.js";
import "./pocket.js";
import "./breakin.js";
import "./caught.js";
import "./envelope.js";
import "./street.js";
import "./family.js";
import "./atm.js";
import "./truck.js";
import "./streettill.js";
import "./cage.js";
import "./links.js";
import "./news.js";
import "./rings.js";
