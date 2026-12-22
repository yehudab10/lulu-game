// features/works — 🏗️ WHAT GETS BUILT (roadmap 88 B, ci/works; the plan: 3d/docs/next/ci-bigidea.md). What players build STANDS in
// the world: lots, what's on each, how far along it is, and the kit of parts it's made of. One list for everybody when the relay's
// /ideas/* is on; her own town's when it isn't (the same code: rows.js).
//   ctx.works = { on, lots(town?) → [{ id, town, name, kinds, free }], raise(idea | ride, lot, { paid?, mins?, permit? }) → id | null,
//                 state(id) → { id, lot, stage: "hole" | "frame" | "ready" | "open", pct, name, idea… } | null, remove(id) → bool, mine(),
//                 at(lot) → what everybody sees there { name, by, mine, stage, yes, no } | null }
//   Events: works:changed { lot, stage } · works:open { lot } · works:gone { id, why }.
// rides: moves.js × themes.js → ride.js (six numbers and the clock) · books.js: money (pure) · site.js: the building site · lots.js:
// the lots (pure) · plot.js: one lot, whatever stands on it · net.js: the relay · rows.js: whose is what. Kill switch: ?works=0.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon, saveNow, wallet } from "../../core/save.js";
import { SWITCH, TUNE } from "./tune.js";
import * as R from "./ride.js";
import * as B from "./books.js";
import * as V from "./rows.js";
import { N, post, probe, list, hello, due, wake, greet, put } from "./net.js";
import { LOTS, openLots } from "./lots.js";
import { makePlot, solids } from "./plot.js";
import { moodOf, ownRow } from "./mood.js";
import { FINK, NEWS } from "./lines.js";
import * as K from "../coneypark/kit.js";
import * as emptyLot from "../coneypark/lot.js";

const live = () => SWITCH.on && !(ctx.G && ctx.G.mode === "dina"), TOWN = "coney", { get, recs, keys, pct, stage } = V;
let P = { at: new Map(), tour: [] };          // who's where in Coney Island (worked out again when a list comes in or she does something)
const at = lot => P.at.get(lot) || null, look = () => { P = V.places(TOWN); return P; };
const others = key => keys().filter(k => k !== key && get(k).openAt).length;
const letter = msg => { try { ctx.phone.inbox.post({ from: FINK.name, emoji: "🎢", color: "#6A1B9A", msg, thread: FINK.name }); } catch (e) { /* no phone */ } };

// ── something begins on a lot ──
function record(r, lot, { idea = null, paid, mins, permit, id = "", up = 0 } = {}) {
    const key = V.newKey(lot), o = recs()[key] = { kind: "ride", r, idea, t0: V.clock(), mins: mins || B.minutes(r), paid: paid ?? B.cost(r), permit: permit || "", box: 0, beats: 0, coat: 0, at: lot }; if (id) o.id = id; if (up) o.openAt = V.clock(); return key;
}
const wire = i => [i.do, i.what, i.where, i.how, i.seed, i.opts];
/** Who she is that day, as the row says it (never a mayor out here). */
const who = idea => { try { const w = ctx.bigidea && ctx.bigidea.on && ctx.bigidea.pack(idea); if (w) { w[0] = 0; return w; } } catch (e) { /* */ } return [0, 0, 0, 0, 0]; };
/** From Mr. Fink's plans: the lot first, THEN the coins; a lot lost in the same second costs nothing. → "" (done) or why not */
async function start(lot, r) {
    const n = B.cost(r); if (wallet.coins < n) return "broke"; let id = ""; const idea = V.ideaOf(r, lot), w = who(idea);
    if (N.on && N.named) {
        const a = await post("start", { i: wire(idea), w });
        if (a.ok) { id = a.id; if (a.was) N.rows.delete(a.was); put(a.row); } else if (a.why !== "off" && a.why !== "name") { sync(true); return a.why === "lot" ? "taken" : a.why; }
    }
    if (at(lot) && !id) return "taken"; if (!wallet.spend(n)) { if (id) letGo(id); return "broke"; }
    const key = record(r, lot, { paid: n, id }); changed(lot); try { if (ctx.bigidea && ctx.bigidea.adopt) ctx.bigidea.adopt(idea, { paid: n, site: key, w, id }); } catch (e) { console.warn("[works] adopt", e); } return "";
}
/** The same for a sentence of the Big Idea, which has been paid for already. → its id at once, or null: nothing free there. */
function raise(idea, lot, { paid, permit, w } = {}) {
    if (!live() || !LOTS[lot] || at(lot)) return null; const r = V.rideOf(idea); if (!r) return null;
    const p = permit || (idea.opts && idea.opts.permit) || "", key = record(r, lot, { idea: idea.do ? idea : null, paid, permit: p }); if (w) recs()[key].w = w; changed(lot); register(); return key;
}
function letGo(id) { N.rows.delete(id); V.D().bye.push(id); post("end", { id }).then(a => { if (a.ok || a.why === "gone") V.D().bye = V.D().bye.filter(x => x !== id); saveSoon(); }); }
function remove(key) { const o = get(key); if (!o) return false; if (o.id) letGo(o.id); V.forget(key); changed(o.at); return true; }
/** What it still fetches, and it's down: the box, the metal; half of it back while it's only a hole. */
function down(key) { const o = get(key); if (!o) return false; const n = Math.floor(o.box) + H.scrap(o); if (n > 0) wallet.add(n); remove(key); emit("works:gone", { id: key, why: "down" }); return true; }
/** One beat of the argument about it, at the relay: → { c } what others said so far · { own } her run and the row no longer agree · null: no line */
async function beat(key, b, a) { const o = get(key); if (!o || !o.id) return { own: 1 }; const r = await post("beat", { id: o.id, b, a }); if (!r.ok) return r.why === "off" || r.why === "rate" || r.why === "name" || (r.why === "beat" && b >= (r.b | 0)) ? null : { own: 1 }; if (r.row && r.st === "on") put(r.row); return { c: (r.row && r.row.c) || [] }; }
function changed(lot) { saveNow(); look(); const o = at(lot); emit("works:changed", { lot, stage: o ? stage(o) : "" }); setTimeout(plug, 0); }

// ── the relay ──
let busy = false;
/** Everybody's list, her own rows, what happened while she was away. Quiet: it only ever changes what stands. */
async function sync(force) {
    if (busy || !live()) return; busy = true;
    try {
        if (wake() || (force && !N.on)) await probe(); if (N.on && (greet() || !N.named && force)) { const had = keys().filter(k => recs()[k].id).map(k => [k, recs()[k].id]), h = await hello(); if (h) reconcile(h, had); }
        if (N.on) { await list(TOWN); for (const id of V.D().bye.slice(0, 3)) letGo(id); for (const k of keys()) { const o = get(k), w = o.id && N.rows.get(o.id); if (w && o.openAt && !(w.s && w.s[1])) H.open(o.at); } await register(); }
    } catch (e) { console.warn("[works] sync", e); } finally { busy = false; }
    look(); plug();
}
function reconcile(h, had) {
    const mine = new Map(h.mine.map(x => [x.id, x])), why = new Map(h.gone.map(g => [g.id, g.why]));
    for (const [k, id] of had) { const o = get(k); if (o && o.id === id && !mine.has(id)) lost(k, why.get(id) || ""); }
    for (const row of h.mine) {
        if (V.D().bye.includes(row.id) || !LOTS[row.i[2]] || keys().some(k => recs()[k].id === row.id)) continue;
        const r = V.rideOf(V.I.rowIdea(row)); if (!r) continue;          // (a yes that got lost on the way: she paid, or she never did)
        const k = keys().find(x => { const o = get(x); return !o.id && o.r.seed === r.seed && o.r.move === r.move && o.r.theme === r.theme; }); if (k) recs()[k].id = row.id; else if (keys().length) letGo(row.id); else record(r, row.i[2], { paid: 0, id: row.id });
    }
    saveSoon();
}
/** Its row is gone. Fought down or reported: it's gone, and she's told, with what it still fetched. Anything else took only its place. */
function lost(k, why) {
    const o = get(k); if (!o) return; const lot = o.at;
    if (why === "fell" || why === "reports") { const n = Math.floor(o.box) + Math.floor(o.paid * (why === "fell" ? TUNE.fell : TUNE.reported)); V.forget(k); if (n > 0) wallet.add(n); letter(NEWS[why](o.name, n)); changed(lot); emit("works:gone", { id: k, why }); return; }
    delete recs()[k].id; recs()[k].away = 1;
}
/** A ride of hers the relay doesn't know (built before, offline, or its lot was needed): on the first free lot, as it stood. */
let asking = false;
async function register() {
    if (asking || !N.on || !N.named || !N.loaded) return; asking = true;
    try {
        for (const k of keys()) {
            const o = get(k); if (o.id || [...N.rows.values()].some(r => r.mine && LOTS[r.i[2]])) continue; const free = openLots(TOWN, l => !!V.rowOn(l)).find(l => !V.rowOn(l)); if (!free) break;
            const a = await post("start", { i: wire(o.idea ? Object.assign({}, o.idea, { where: free }) : V.ideaOf(o.r, free, o.permit)), w: o.w || [0, 0, 0, 0, 0], up: pct(o) >= 1 ? 1 : 0 }), q = recs()[k];
            if (!a.ok) { if (a.why === "one" || a.why === "again") N.helloAt = -1e9; break; } if (!q) { letGo(a.id); break; } q.id = a.id; q.at = free; put(a.row); emit("works:row", { id: k, row: a.row }); if (q.away) { delete q.away; letter(NEWS.back(o.name, LOTS[free].say)); } saveSoon();
        }
    } finally { asking = false; } look();
}

// ── a lot's hands (plot.js) ──
const H = {
    shown: at, mine: lot => !!(at(lot) && at(lot).mine && at(lot).key), free: lot => live() && !at(lot) && ![...P.at.values()].some(o => o.mine), pct, start,
    changed: lot => { emit("works:changed", { lot, stage: "ready" }); plug(lot); },
    open(lot) { const o = at(lot); if (!o) return; o.openAt = V.clock(); saveNow(); emit("works:open", { lot }); if (o.id) post("site", { id: o.id, open: 1 }).then(a => { if (a.ok) put(a.row); }); },
    take(lot) { return empty(at(lot)); }, worn: o => B.wear(o.coat), paint(lot) { const o = at(lot); if (!o || !wallet.spend(B.paint(o.r))) return false; o.coat = 0; saveNow(); return true; },
    scrap: o => Math.floor(o.paid * TUNE.scrap * (o.openAt ? 1 : 5 * (1 - pct(o) * 0.8))), down(lot) { const o = at(lot); if (o && o.key) down(o.key); },
    rushCost: o => Math.max(20, Math.round(o.paid * TUNE.overtime * (1 - pct(o)) / 10) * 10),
    async rush(lot) { const o = at(lot); if (!o) return "off"; const n = H.rushCost(o); if (wallet.coins < n) return "broke"; if (o.id) { const a = await post("site", { id: o.id, rush: 1 }); if (!a.ok) return "off"; put(a.row); wallet.spend(n); look(); saveNow(); return ""; } wallet.spend(n); o.t0 = V.clock() - (o.mins - 0.35) * 60000; saveNow(); return ""; },
    fare: o => TUNE.fare[o.r.size],
    /** Who won't like it: said before she pays. */
    foes(r, lot) { try { const i = V.ideaOf(r, lot), no = V.I.voices(i, {}).filter(v => v.score < 0 && !v.fill).slice(0, 2).map(v => v.name), z = V.I.size(i, {}); return no.length ? NEWS.foes(no, z) : ""; } catch (e) { return ""; } },
    mood(lot) { const o = at(lot); return o ? moodOf(V.rowOn(lot) || (o.key && ownRow(o.key)), Date.now() + (V.rowOn(lot) ? N.skew : 0)) : null; },
    // somebody else's: what she says to it (once), and a word to whoever looks after the place
    word: lot => { const r = V.rowOn(lot); return r ? { yes: r.yes | 0, no: r.no | 0, said: V.D().said.includes(r.id) } : null; },
    async answer(lot, yes) { const r = V.rowOn(lot); if (!r) return false; const a = await post("answer", { id: r.id, yes: yes ? 1 : 0 }); if (a.ok) { r.yes = a.yes; r.no = a.no; } if (a.ok || a.why === "once") { const s = V.D().said; s.push(r.id); if (s.length > 40) s.shift(); saveSoon(); } return a.ok; },
    async report(lot) { const r = V.rowOn(lot); return !!r && (await post("report", { id: r.id })).ok; },
    /** Its time is up, no other lot is free, and she has none: this one can be had. */
    over: lot => { const r = V.rowOn(lot); return !!r && !r.mine && r.til < Date.now() + N.skew && ![...P.at.values()].some(o => o.mine) && !keys().length && !V.open(TOWN, P).some(l => !at(l)); }, again: lot => plug(lot),
    // the ground rent: due in the last days of her time
    rent(lot) { const o = at(lot), r = V.rowOn(lot); if (!o || !r || !r.mine || !N.cfg || r.down || r.til - (Date.now() + N.skew) > N.cfg.keepDays * 864e5) return 0; return Math.max(20, Math.round(o.paid * TUNE.rent / 10) * 10); },
    async keep(lot) { const n = H.rent(lot), r = V.rowOn(lot); if (!n || wallet.coins < n) return "broke"; const a = await post("keep", { id: r.id }); if (!a.ok) return "off"; r.til = a.til; wallet.spend(n); return ""; },
    tour: () => { const o = P.tour.map(get).find(Boolean); return o ? { name: o.name, n: Math.floor(o.box) } : null; }, tourBox: () => P.tour.reduce((n, k) => n + empty(get(k)), 0),
};
function empty(o) { const n = o ? Math.floor(o.box) : 0; if (n > 0) { o.box -= n; o.full = false; saveNow(); wallet.add(n); } return n; }

// ── on Coney Island: one attraction a lot, built again when what stands there changes ──
const PLOTS = {}, seat0 = n => (n ? 3860 + (n - 1) * 12 : 4084);
Object.keys(LOTS).filter(l => LOTS[l].town === TOWN).forEach((lot, n) => { PLOTS[lot] = { lot, n, p: makePlot({ LOT: lot, SEAT0: seat0(n), CLK: n ? "works" + (n + 1) : "works", W: H, n }), gone: null, key: "" }; });
const face = lot => { const o = at(lot); return o ? [o.id || o.key, o.openAt ? 1 : 0, o.mine ? 1 : 0, Object.values(o.r).join()].join("|") : "empty"; };
/** Every lot shows what it should (`again`: this one is built afresh). A lot she's riding on or choosing at waits till she's done. */
function plug(again) {
    if (!SWITCH.on || !ctx.coney || !ctx.coney.addAttraction) return; const shown = V.open(TOWN, P);
    for (const lot in PLOTS) {
        const Q = PLOTS[lot], want = shown.includes(lot) && !(at(lot) == null && N.on && !N.loaded) ? face(lot) : "", S = Q.p.debug.S; if (Q.key === want && again !== lot) continue;
        if (S.ui || S.riding || S.talking) { Q.late = true; continue; } Q.late = false; if (Q.gone) { Q.gone(); Q.gone = null; } Q.key = want; if (!want) continue;
        Q.gone = ctx.coney.addAttraction({
            id: Q.n ? "works" + (Q.n + 1) : "works", plot: LOTS[lot].plot, models: ["npcMan", "npcKid", "npcWoman"],
            build(group, plot, kit) { K.keepShared(); const g = new THREE.Group(); group.add(g); Q.p.build(g, kit); for (const [x, z, r] of solids) kit.solid(x, z, r); },
            update(dt, t, kit) { if (Q.late && !S.ui && !S.riding && !S.talking) { Q.late = false; setTimeout(plug, 0); } if (kit.dist < 420) Q.p.update(dt, t, kit); }, actions: Q.p.actions, dispose: Q.p.dispose,
        });
    }
}
if (SWITCH.on) on("boot", () => { look(); plug(); });
on("town:enter", e => { if (e && e.town === TOWN) sync(true); });

// ── the box fills while she plays, wherever she is (never on Shabbos / Yom Tov) ──
let acc = 0;
function earn(sec) { for (const k of keys()) { const o = get(k); if (!o.openAt) continue; const b = sec / TUNE.beat, max = B.boxHolds(o.r, o.paid); if (o.box < max) o.box = Math.min(max, o.box + b * B.perBeat(o.r, { beats: o.beats, painted: o.coat, n: others(k), paid: o.paid })); o.beats += b; o.coat += b; o.full = o.box >= max; } saveSoon(); }
hook("tick", dt => {
    if (!live() || !(dt > 0)) return; acc += dt; if (acc < 5) return; const s = acc; acc = 0;
    if (ctx.coney && ctx.coney.root && ctx.coney.root() && (N.on ? due(K.others().length > 0) : wake())) sync(); else if (greet() && Object.keys(recs()).length && (N.on || wake())) sync();
    if (Object.keys(recs()).length && !(ctx.coney && ctx.coney.shut && ctx.coney.shut())) earn(Math.min(60, s));
});

on("boot", () => {
    try {
        if (SWITCH.on && ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "works", order: 40, visible: () => live() && keys().length > 0, row: () => {
            const k = keys()[0], o = get(k), s = stage(o), r = V.rowOn(o.at), tour = P.tour.includes(k), left = r && r.mine && N.cfg ? r.til - Date.now() - N.skew : 1e12;
            return { icon: "🎢", color: "#D63A34", title: o.name, sub: r && r.mine && r.down ? NEWS.warned : tour ? NEWS.away : left < 0 ? NEWS.over : r && r.mine && N.cfg && left < N.cfg.keepDays * 864e5 ? NEWS.rent : s === "open" ? (o.full ? "The box is full. Go and empty it." : `${Math.floor(o.box)} coins in the box at Coney Island`) : s === "ready" ? "It's finished. Come and cut the ribbon." : `They're building. ${Math.max(1, Math.ceil((1 - pct(o)) * o.mins))} more minutes.` };
        } });
    } catch (e) { console.warn("[works] phone", e); }
});

const first = PLOTS["coney:extra"].p;
ctx.works = {
    get on() { return live(); },
    lots: town => { const L = V.open(TOWN, look()); return Object.keys(LOTS).filter(l => (!town || LOTS[l].town === town) && L.includes(l)).map(l => Object.assign({ id: l }, LOTS[l], { free: !at(l) && H.free(l) })); },
    raise, remove, down, beat, waiting: key => asking && !!get(key) && !get(key).id,
    /** Fought down (features/bigidea): what it still fetched is hers, and Mr. Fink writes. */
    lose(key, why = "fell") { const o = get(key), id = o && o.id; lost(key, why); if (id) letGo(id); return !!o; },
    state: id => { const o = get(id); return o ? { id, lot: o.at, kind: o.kind, stage: stage(o), pct: pct(o), name: o.name, ride: Object.assign({}, o.r), idea: o.idea || null, permit: o.permit || "", box: Math.floor(o.box), paid: o.paid } : null; },
    mine: keys, at: lot => { const o = at(lot), r = o && V.rowOn(lot); return o ? { name: o.name, by: o.by || "", mine: !!o.mine, stage: stage(o), yes: (r && r.yes) | 0, no: (r && r.no) | 0 } : null; },
    debug: { T: V.T, D: V.D, R, B, V, N, H, PLOTS, sync, look, plug, reconcile, plot: first.debug, act: first, plots: Object.fromEntries(Object.entries(PLOTS).map(([k, q]) => [k, q.p])), earn, get, stage, pct, rebuild: (lot = "coney:extra") => plug(lot), emptyLot, SWITCH, wire: () => first },
};
