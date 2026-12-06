// ─────────────────────────────────────────────────────────────────────────
//  features/react — 🌍 THE WORLD REACTS (roadmap 61, ci/react; the owner 2026-12-06: "Shouldn't there be more open world
//  possibilities based on dialogue and based on drinks and drugs? Maybe with ethics also … We need more immersion").
//  Plan + decisions: 3d/docs/next/ci-react.md. Behind its own switch (data.js › SWITCH; ?react=1).
//
//  Built ON features/connect + memory (never a second copy): connect delivers the end states (a person's line, a waiting
//  offer) and owns 📱 › 🤝 Who knows you; this adds
//   • WHO SHE IS — five facts (generous · crooked · wild · feared · trusted), 0–3, per GROUP and per PERSON, derived from
//     what the game already counts + DEEDS (what she did, who saw it). Her state now: sober / tipsy / drunk / high
//     (ctx.buzz, feature-detected), her power rung, wanted.
//   • SITUATIONS (storylets) — data rows (situations/*.js) chosen by a small picker (rules.js › pick): ONE waiting at a
//     time, never while she's engaged / in a dialog / a screen, a gap between offers, "Not now" always. It arrives as a
//     PERSON (a passer-by on foot in town says one line + ✋ TALK; the person in a room + ✋) or a 📱 TEXT ("… wants a
//     word" in 💬 Messages, answered when she's stopped). No pop-up of its own.
//   • STANCES in a talk (stances.js; talks.js wires Sal's haggle, the traffic stop, Big Schlomo, City Hall's Permits
//     window) — decided by the person's nature + the facts, never a dice roll.
//  Never coins out (golden rule 5): a situation moves facts, doors, prices (one waiting offer), lines; she may PAY (a sink).
//
//  ctx.react { on, facts(scope?), is(fact, scope?), level, state(), stances(person, opts), resolve(stance, person, opts),
//              talk(person, opts), did(kind, marks, witnesses), seen(), add(row), addWorld(row), addLine(l), CAST, debug }
//  Events: react:offer {id, ch} · react:choice {id, key, out, end} · react:snooze {id, why} · react:stance {id, person, ok}
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, shared, wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { current } from "../interiors/engine.js";
import { LIFE } from "../town/life.js";
import { SWITCH, ID, FACTS, GROUPS, TUNE, SEEN, SEEN_NONE, NOT_NOW, NOT_NOW_REPLY } from "./data.js";
import { CAST, person, addPerson } from "./cast.js";
import * as R from "./rules.js";
import * as ST from "./stances.js";
import { ROWS, WORLD, LINES, CHAINS } from "./situations/index.js";
import * as TK from "./talks.js";

// ── the switch (power's way) ─────────────────────────────────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get(ID);
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\breact\b/.test(Q);

export const S = store("react", { v: 1, deeds: [], chose: {}, flags: {}, done: {}, seen: {}, ends: {}, cnt: {}, liar: {}, day: null, played: 0, wait: null });
for (const k of ["chose", "flags", "done", "seen", "ends", "cnt", "liar"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
if (!Array.isArray(S.deeds)) S.deeds = [];
if (typeof S.played !== "number") S.played = 0;

export const FORCE = { state: null, clock: null, counters: null, rung: null };
const now = () => (FORCE.clock ? FORCE.clock() : Date.now());
export const LOG = [];
const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: now() }, d)); if (LOG.length > 80) LOG.shift(); };
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const party = () => !!(ctx.party && ctx.party.active);
const abroad = () => !!(ctx.region && ctx.region.abroad);
export const live = () => SWITCH.on && !dina() && !party();
const pickOf = a => a[Math.floor(Math.random() * a.length)];

// ── the played-day clock (only days she plays count — "two days later" means two days she PLAYED) ──
const dayNum = () => { const t = now(); return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000); };
function newDay() { const d = dayNum(); if (S.day === d) return false; S.day = d; S.played++; saveSoon(); return true; }

// ── what the game already counts (+ the few this listens for) ──
on("buzz:take", e => { if (e && e.ok !== false && (e.id === "drink" || !e.id)) { S.cnt.drinks = (S.cnt.drinks | 0) + 1; saveSoon(); } });
on("power:favour", () => { S.cnt.powerFavours = (S.cnt.powerFavours | 0) + 1; saveSoon(); });
on("power:deal", e => { if (e && e.phase === "made") { S.cnt.powerDeals = (S.cnt.powerDeals | 0) + 1; saveSoon(); } });
let cCache = null, cAt = -1e9;
export function counters() {
    if (FORCE.counters) return FORCE.counters;
    const t = now();
    if (cCache && t - cAt < 1000) return cCache;
    const c = {};
    try { Object.assign(c, shared.get().stats || {}); } catch (e) { /* */ }
    try { const n = ctx.memory && ctx.memory.notoriety ? ctx.memory.notoriety() : null; if (n) { c.notoriety = n.level | 0; c.escapes = n.escapes | 0; c.carjacks = n.carjacks | 0; } } catch (e) { /* */ }
    for (const k of Object.keys(S.cnt)) c[k] = S.cnt[k];
    cCache = c; cAt = t;
    return c;
}
const scopeOf = s => (!s ? "*" : s === (ctx.town && ctx.town.id) || s === "midwood" || s === "lakewood" ? "street" : s);
/** A fact's level 0–3 in a scope (a group id, a person id, a town id → its street; none = everyone). */
export function level(fact, scope) { return R.level(fact, scopeOf(scope), counters(), S.deeds, CAST); }
export function facts(scope) { return R.facts(scopeOf(scope), counters(), S.deeds, CAST); }
export const is = (fact, scope) => level(fact, scope) >= TUNE.isAt;

/** Her state right now: sober · tipsy · drunk · high (features/buzz's boosts, feature-detected; none → sober). */
export function stateNow() {
    if (FORCE.state) return FORCE.state;
    const B = ctx.buzz;
    if (!B) return "sober";
    try { if (typeof B.state === "function") { const s = B.state(); if (s) return s; } } catch (e) { /* */ }
    try { if (typeof B.live === "function" ? !B.live() : !B.on) return "sober"; } catch (e) { return "sober"; }
    const has = id => { try { return !!(ctx.perks && ctx.perks.has && ctx.perks.has(id)); } catch (e) { return false; } };
    if (has("drunk")) return "drunk";
    if (has("mellow") || has("zoom") || has("shvitz")) return "high";
    if (has("tipsy")) return "tipsy";
    return "sober";
}
const rungNow = () => { if (FORCE.rung != null) return FORCE.rung; try { return ctx.power && ctx.power.on ? ctx.power.rung | 0 : 0; } catch (e) { return 0; } };
const plaquesNow = () => { try { const P = ctx.power && ctx.power.on && ctx.power.plaques; return P && P.mine ? P.mine().length : 0; } catch (e) { return 0; } };
/** The view a situation reads (rules.js › view). */
export function view() {
    return R.view({ lv: (f, s) => level(f, s), state: stateNow(), rung: rungNow(), wanted: (ctx.law && ctx.law.wanted) | 0, coins: wallet.coins | 0,
        town: (ctx.town && ctx.town.active && ctx.town.id) || "", day: S.played, adult: !!ctx.adult, power: !!(ctx.power && ctx.power.on) || FORCE.rung != null,
        plaques: FORCE.plaques != null ? FORCE.plaques : plaquesNow(), S,
        /** a deed of kind `k` within `days` played days */
        didRecent: (k, days = 3) => S.deeds.some(d => d.k === k && S.played - (d.d | 0) <= days) });
}

// ── deeds: what she did + who saw it (landing 4's gossip grows `w`) ──
/** Record a deed: marks { fact: ± }, the people who saw it, the group it belongs to. */
export function did(kind, marks, witnesses = [], group = "") {
    if (!live() || !marks || !Object.keys(marks).some(k => marks[k])) return null;
    const d = { k: kind, m: Object.assign({}, marks), w: witnesses.filter(Boolean), g: group || (witnesses[0] && person(witnesses[0]).group) || "", d: S.played, at: now() };
    S.deeds.push(d);
    while (S.deeds.length > TUNE.deeds) S.deeds.shift();
    cCache = null; saveSoon();
    note("deed", { kind });
    return d;
}

// ── stances (stances.js) for any talk ──
const P4 = id => ({ lv: f => level(f, id), state: stateNow(), rung: rungNow(), coins: wallet.coins | 0, liar: !!S.liar[id] });
/** The stances open to her with `who` now → [{ id, icon, label }] ([] when off). */
export function stances(who, opts = {}) {
    if (!live()) return [];
    return ST.stances(person(who), P4(who), opts).map(id => ({ id, icon: ST.STANCES[id].icon, label: ST.STANCES[id].label }));
}
/** How a stance lands with `who` (same facts → same answer); records the deed unless opts.record === false; a bribe's
 *  envelope (opts.bribe coins) leaves her wallet first. → { id, ok, score, marks } */
export function resolve(id, who, opts = {}) {
    const r = ST.resolve(id, person(who), P4(who));
    if (!live()) return r;
    if (id === "bribe" && opts.bribe > 0) { if (!wallet.spend(opts.bribe)) return Object.assign(r, { ok: false, broke: true }); }
    if (id === "lie" && !r.ok) S.liar[who] = 1;
    if (opts.record !== false) did("stance:" + id, r.marks, [who].concat(opts.witness || []));
    saveSoon();
    note("stance", { id, who, ok: r.ok });
    emit("react:stance", { id, person: who, ok: r.ok });
    return r;
}

// ── the dialog: one situation, asked, "Not now" always ──
const K = { wait: null, running: null, play: 0, lastOffer: -1e9, runPlay: 0, last: null, streetT: 0, streetNext: TUNE.streetLine[0], lineI: 0 };
const ioDefault = { say: (n, t, o) => say(n, t, o), choose: (n, t, l, o) => choose(n, t, l, o) };
function available(c, F, who) {
    if (c.careful && (F.state === "drunk" || F.state === "high")) return false;
    if (c.cost && (F.coins | 0) < c.cost) return false;
    if (!R.meets(c.needs, F)) return false;
    if (c.stance && !ST.stances(person(who), P4(who), { only: [c.stance] }).length) return false;
    return true;
}
/** Run `row` now through `io` (a room's rt.say/choose, or the dialog box). → the choice key | "notnow" */
export async function run(row, io = ioDefault, extra = {}) {
    const F = view();
    const who = R.val(row.who, F), P = person(who);
    K.running = row.id;
    clearWait();
    const o = { emoji: P.icon, color: P.color, person: extra.person };
    const opts = (row.choices || []).filter(c => available(c, F, who));
    const labels = opts.map(c => c.label).concat(NOT_NOW);
    let i = -1;
    try { i = await io.choose(P.name, R.val(row.ask, F), labels, o); } catch (e) { console.warn("[react] choose", e); }
    if (i < 0 || i >= opts.length) {
        snooze(row, "notnow");
        if (i >= 0) { try { await io.say(P.name, pickOf(NOT_NOW_REPLY), o); } catch (e) { /* */ } }
        K.running = null;
        return "notnow";
    }
    const c = opts[i];
    let out = "", marks = {};
    if (c.stance) { const r = resolve(c.stance, who, { record: false }); out = r.ok ? "ok" : "no"; marks = r.marks; }
    const b = R.branchOf(c, out);
    const cost = (c.cost | 0) + (b !== c ? b.cost | 0 : 0);
    if (cost > 0 && !wallet.spend(Math.min(cost, wallet.coins | 0))) { /* (she had it a moment ago — whatever's in her pocket) */ }
    for (const m of [c.stance ? null : c.marks, b !== c ? b.marks : null]) if (m) for (const k of Object.keys(m)) marks[k] = (marks[k] || 0) + m[k];
    const end = R.apply(S, row, c, out, S.played, F);
    did(row.id + ":" + c.key, marks, [who].concat(row.witness || [], c.witness || [], b.witness || []), P.group);
    if (b.boost) { try { ctx.perks && ctx.perks.give && ctx.perks.give(b.boost, { from: P.name }); } catch (e) { /* */ } }
    if (b.scandal) { try { ctx.power && ctx.power.scandal && ctx.power.scandal(); } catch (e) { /* */ } }
    S.seen[row.id] = now();
    saveSoon();
    K.last = { id: row.id, key: c.key, out, end };
    note("choice", { id: row.id, key: c.key, out, end });
    emit("react:choice", { id: row.id, key: c.key, out, end });
    try { await io.say(P.name, R.val(b.say, F) || "…", o); } catch (e) { /* */ }
    K.running = null;
    return c.key;
}
function snooze(row, why) { S.seen[row.id] = now(); saveSoon(); note("snooze", { id: row.id, why }); emit("react:snooze", { id: row.id, why }); }

// ── the waiting one (≤ 1) ──
function clearWait() {
    const w = K.wait;
    K.wait = null;
    if (S.wait) { S.wait = null; saveSoon(); }
    if (!w) return;
    try { if (w.rm) w.rm(); } catch (e) { /* */ }
}
function expire(why) {
    const w = K.wait || (S.wait ? { id: S.wait.id } : null);
    if (!w) return;
    const row = ROWS.find(r => r.id === w.id);
    clearWait();
    if (row) snooze(row, why);
}
const roomId = () => { const rt = current(); return ctx.state === "interior" && rt && rt.def && !rt.disposed ? rt.def.id : null; };
const free = () => !(ctx.engaged && ctx.engaged()) && !ctx.dialogOpen && !ctx.paused && !H.screenOpen() && !K.running;
const textOk = () => (ctx.state === "playing" || ctx.state === "footRun") && !!(ctx.phone && ctx.phone.text);
/** The channels open now. */
function chan() {
    return { street: ctx.state === "footRun" && !!(ctx.town && ctx.town.active), room: roomId(), text: textOk() };
}
function env(F, ch) { return { F, now: now(), S, chan: ch, adult: !!ctx.adult, town: F.town }; }

/** The nearest townsperson she could be approached by (her own town's crowd: town/life.js). → Object3D | null */
function passerBy(max = TUNE.streetNear) {
    const me = ctx.foot && ctx.foot.pos;
    if (!me) return null;
    let best = null, bd = max;
    for (const r of LIFE.people || []) {
        const o = r && r.p && r.p.obj;
        if (!o || !o.visible) continue;
        const d = Math.hypot(o.position.x - me.x, o.position.z - me.z);
        if (d < bd) { bd = d; best = o; }
    }
    return best;
}

/** Deliver `row` through its channel. opts.force: ignore the gap (tests / debug). → true when it's waiting for her. */
export function offer(row, opts = {}) {
    if (!row || K.wait || S.wait || K.running || !live() || (row.adult && !ctx.adult)) return false;
    const F = view(), who = R.val(row.who, F), P = person(who);
    const ch = R.channelOf(row), hook0 = R.val(row.hook, F) || "";
    if (ch === "street") {
        if (ctx.state !== "footRun" || !ctx.foot) return false;
        const obj = opts.obj || passerBy();
        const anchor = obj || (opts.force ? { x: ctx.foot.pos.x + 1.4, z: ctx.foot.pos.z } : null);
        if (!anchor) return false;
        const at = () => (obj ? obj.position : anchor);
        if (obj) { try { ctx.foot.say(obj, hook0, TUNE.sayFor); } catch (e) { /* */ } }
        const spot = { pos: () => at(), r: 2.8, label: `💬 TALK TO ${P.name.toUpperCase()}`, short: "TALK", act: () => { if (!K.wait || K.wait.id !== row.id) return; run(row); } };
        const rm = ctx.foot.addSpot(spot);
        K.wait = { id: row.id, ch, t: 0, rm, at, spot, line: hook0 };
    } else if (ch.startsWith("room:")) {
        const rt = current();
        if (!rt || rt.disposed || !rt.def || "room:" + rt.def.id !== ch) return false;
        let who0 = null;
        for (const pid of row.person || []) { const p = rt.byId && rt.byId[pid]; if (p && p.p && p.p.obj) { who0 = p; break; } }
        if (!who0) return false;
        try { rt.bubble(hook0, who0.p.obj, TUNE.sayFor); } catch (e) { /* */ }
        const h = { id: "react", who: who0.id, track: true, x: who0.p.obj.position.x, z: who0.p.obj.position.z, r: 2.2,
            label: `💬 ${P.name}`, enabled: () => !!(K.wait && K.wait.id === row.id),
            action: rt2 => run(row, { say: (n, t, o) => rt2.say(n, t, o), choose: (n, t, l, o) => rt2.choose(n, t, l, o) }, { person: who0 }) };
        rt.hots.unshift(h);
        const rm = () => { const i = rt.hots.indexOf(h); if (i >= 0) rt.hots.splice(i, 1); };
        K.wait = { id: row.id, ch, t: 0, rm, rt, line: hook0 };
    } else {
        if (!textOk()) return false;
        try { ctx.phone.text({ from: `${P.icon} ${P.name}`, emoji: P.icon, color: P.color, msg: hook0, thread: "react:" + who, need: true, dur: 4 }); } catch (e) { console.warn("[react] text", e); }
        S.wait = { id: row.id, ch: "text", at: now(), who, line: hook0 };
        K.wait = { id: row.id, ch: "text", t: 0, rm: null, line: hook0 };
        saveSoon();
    }
    K.lastOffer = K.play;
    S.seen[row.id] = now();           // (offered = its cooldown starts: ignoring it never makes it nag)
    saveSoon();
    note("offer", { id: row.id, ch });
    emit("react:offer", { id: row.id, ch });
    return true;
}

/** THE PICKER — once every TUNE.tick s of play while she's free. → the row offered | null */
export function check(force = false) {
    if (!live() || abroad()) return null;
    if (K.wait || S.wait || K.running) return null;
    if (!force && (!free() || K.play - K.lastOffer < TUNE.gap || K.runPlay < TUNE.firstGap)) return null;
    const ch = chan();
    const F = view();
    const row = R.pick(ROWS, env(F, ch));
    if (!row) return null;
    return offer(row, { force }) ? row : null;
}

// ── the ticker: waits expire, the picker, the block's lines ──
on("run:start", () => { K.runPlay = 0; });
on("state", ({ to }) => { if (K.wait && K.wait.ch === "street" && to !== "footRun" && to !== "interior") expire("left"); });
on("boot", () => {
    setInterval(() => {
        const st = ctx.state;
        if (ctx.paused || !(st === "playing" || st === "footRun" || st === "interior")) return;
        K.play += 1; K.runPlay += 1;
        if (!live()) { if (K.wait) clearWait(); return; }
        newDay();
        const w = K.wait;
        if (w) {
            w.t += 1;
            if (w.ch === "street") {
                const me = ctx.foot && ctx.foot.pos, at = w.at && w.at();
                if (w.t > TUNE.waitStreet || st !== "footRun" || (me && at && Math.hypot(me.x - at.x, me.z - at.z) > TUNE.walkAway)) expire("walked");
            } else if (w.ch !== "text") {
                if (w.t > TUNE.waitRoom || !w.rt || w.rt.disposed || current() !== w.rt) expire("left");
            }
        }
        if (S.wait && S.wait.ch === "text" && now() - S.wait.at > TUNE.waitText * 1000) expire("lapsed");
        if (K.play % TUNE.tick === 0) { try { check(); } catch (e) { console.warn("[react] check", e); } }
        try { streetLine(); } catch (e) { /* */ }
    }, 1000);
});
// (a room she walks into: the picker looks a beat after connect's own line — never two people at once)
on("interior:enter", e => {
    const rt = current();
    if (!rt || !live() || !rt.def || !e || rt.def.id !== e.id) return;
    if (!ROWS.some(r => r.where === "room:" + e.id)) return;
    try { rt.wait(6.5).then(() => { if (!rt.disposed && current() === rt) check(); }); } catch (e2) { /* */ }
});

// ── the block remembers: now and then, a passer-by says how they see her (inside the shared speech turn) ──
const endIs = e => !!e && S.ends[e[0]] != null && e.slice(1).includes(S.ends[e[0]]);
function streetLine() {
    if (ctx.state !== "footRun" || !ctx.town || !ctx.town.active || abroad() || ctx.dialogOpen || K.wait) return;
    if ((K.streetT += 1) < K.streetNext) return;
    K.streetT = 0; K.streetNext = TUNE.streetLine[0] + ((K.lineI * 37) % (TUNE.streetLine[1] - TUNE.streetLine[0]));
    const L = LINES.filter(l => endIs(l.end));
    if (!L.length) return;
    const o = passerBy(14);
    if (!o || !ctx.foot.say) return;
    const l = L[K.lineI++ % L.length];
    ctx.foot.say(o, l.line, 3);
    note("line", { line: l.line });
}

// ── end states the world shows: connect rows (a person's line, an offer that's a thing) ──
function addWorld(w) {
    const C = ctx.connect;
    if (!C || !C.add) return;
    C.add({ id: w.id, who: w.who, where: w.where, person: w.person, cap: w.cap || { days: 1 }, offer: !!w.offer, adult: !!w.adult,
        when: () => live() && (w.end ? endIs(w.end) : w.when ? w.when(view()) : false),
        line: () => (typeof w.line === "function" ? w.line(view()) : w.line),
        effect: w.effect || (() => { }),
        knows: () => w.knows || "" });
}
on("boot", () => { for (const w of WORLD) addWorld(w); });

// ── 📱 a text that wants a word: one pinned row in 💬 Messages, answered when she's stopped ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const moving = () => ctx.state === "playing" && !!(ctx.car && Math.abs(ctx.car.speed || 0) > 2);
function waitingText() { return live() && S.wait && S.wait.ch === "text" ? S.wait : null; }
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "react", order: 56, visible: () => !!waitingText(),
            row: () => { const w = waitingText(), P = person(w ? w.who : ""); return { icon: P.icon, color: P.color, title: `${P.name} wants a word`, sub: w ? w.line : "", badge: 1 }; },
            render(el) {
                const w = waitingText();
                if (!w) { el.innerHTML = `<p class="lp-empty">Nobody's waiting on you.</p>`; return; }
                const P = person(w.who), mv = moving();
                el.innerHTML = `<div class="lp-note">${P.icon} <b>${esc(P.name)}</b> — “${esc(w.line)}”</div>`
                    + `<button class="btn lp-row" id="rxAnswer"${mv ? " disabled" : ""}><span class="lp-tx"><b>${mv ? "Pull over first" : "Talk to " + esc(P.name.replace(/^The /, "the "))}</b><small>${mv ? "they'll wait" : "it'll only take a minute"}</small></span></button>`
                    + `<button class="btn lp-row" id="rxLater"><span class="lp-tx"><b>Not now</b><small>they'll ask another time</small></span></button>`;
                const a = el.querySelector("#rxAnswer"), b = el.querySelector("#rxLater");
                if (a && !mv) a.addEventListener("click", () => answerText());
                if (b) b.addEventListener("click", () => { expire("notnow"); try { ctx.phone.closePhone && ctx.phone.closePhone(); } catch (e) { /* */ } });
            } });
    } catch (e) { console.warn("[react] phone", e); }
});
/** Answer the waiting text (closes the phone; the dialog box). */
export function answerText() {
    const w = waitingText();
    if (!w || moving()) return false;
    const row = ROWS.find(r => r.id === w.id);
    if (!row) { clearWait(); return false; }
    try { if (ctx.phone.closePhone) ctx.phone.closePhone(); } catch (e) { /* */ }
    setTimeout(() => run(row), 250);
    return true;
}

// ── 📱 › 🤝 Who knows you: one line per group (connect's page asks seenHtml) ──
/** How each group sees her → [{ group, icon, name, fact, line }] (only groups with a fact at level ≥ 2). */
export function seen() {
    if (!live()) return [];
    const out = [];
    for (const g of Object.keys(GROUPS)) {
        const f = R.strongest(facts(g));
        if (f) out.push({ group: g, icon: GROUPS[g].icon, name: GROUPS[g].name, fact: f, line: SEEN[g][f] });
    }
    return out;
}
function seenHtml() {
    const L = seen();
    if (!L.length) return "";
    return `<div class="rx-seen">` + L.map(s => `<div class="btn lp-row nonav rx-row" style="pointer-events:none"><span class="lp-av">${s.icon}</span><span class="lp-tx"><b>${esc(s.name)}</b><small>${esc(s.line)}</small></span></div>`).join("") + `</div>`;
}

// ── the service ──────────────────────────────────────────────────────────
ctx.react = {
    get on() { return live(); },
    facts: scope => facts(scope), is, level, state: stateNow, stances, resolve, did, seen, seenHtml, view,
    /** A stance menu with `who` (talks.js): opts { ask, only, bribe, io, lines } → { id, ok } | null (not now). */
    talk: TK.talk,
    /** The wired talks (talks.js): Sal's haggle round · the traffic stop · Big Schlomo. */
    haggle: TK.haggle, stop: TK.stop, bouncer: TK.bouncer,
    /** How a thread ended ("" = not yet): ctx.react.end("sol") → "seltzer". */
    end: thread => S.ends[thread] || "",
    flag: k => S.flags[k],
    /** A refusal another feature can ask (buzz: "barDrink" → Sol pours seltzer only). */
    refused: what => (live() && what === "barDrink" && S.ends.sol === "seltzer"),
    get waiting() { return K.wait ? { id: K.wait.id, ch: K.wait.ch } : S.wait ? { id: S.wait.id, ch: "text" } : null; },
    add(row) { if (row && row.id && !ROWS.some(r => r.id === row.id)) ROWS.push(row); },
    addWorld, addLine: l => LINES.push(l), addPerson,
    CAST, ROWS, CHAINS, FACTS, GROUPS,
    debug: {
        S, K, LOG, FORCE, R, ST, SWITCH, ROWS, WORLD, LINES, counters, check, offer: (id, o) => offer(ROWS.find(r => r.id === id), Object.assign({ force: true }, o)),
        run: id => run(ROWS.find(r => r.id === id)), expire, answerText, newDay, view,
        on(v = true) { SWITCH.on = !!v; },
        days(n = 1) { S.played += n; saveSoon(); return S.played; },
        reset() { S.deeds = []; S.chose = {}; S.flags = {}; S.done = {}; S.seen = {}; S.ends = {}; S.cnt = {}; S.liar = {}; S.played = 0; S.wait = null; clearWait(); K.running = null; K.lastOffer = -1e9; K.last = null; LOG.length = 0; FORCE.state = null; FORCE.counters = null; FORCE.rung = null; FORCE.plaques = null; cCache = null; saveSoon(); },
    },
};
FORCE.plaques = null;
