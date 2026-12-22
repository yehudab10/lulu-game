// features/works — 🏗️ WHAT GETS BUILT (roadmap 88 B, ci/works; the plan: 3d/docs/next/ci-bigidea.md). What she builds STANDS in the
// world: a registry of lots, what's on each, how far along it is, and the kit of parts it's made of.
//   ctx.works = { on, lots(town?) → [{ id, town, name, kinds, x?, z?, free }], raise(idea | ride, lot, { paid?, mins?, permit? }) → id | null,
//                 state(id) → { id, lot, stage: "hole" | "frame" | "ready" | "open", pct, name, idea… } | null, remove(id) → bool, mine() }
//   Events: works:changed { lot, stage } · works:open { lot }.
// rides: moves.js × themes.js → ride.js (six numbers and the clock) · books.js: money (pure) · site.js: the building site ·
// plot.js: Coney Island's empty plot. Kill switch: ?works=0 (the plot is empty again; what she built stays in her save).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, saveNow, wallet } from "../../core/save.js";
import { SWITCH, TUNE } from "./tune.js";
import * as R from "./ride.js";
import * as B from "./books.js";
import * as plot from "./plot.js";
import * as K from "../coneypark/kit.js";
import * as emptyLot from "../coneypark/lot.js";

const live = () => SWITCH.on && !(ctx.G && ctx.G.mode === "dina");
const T = { off: 0 }, D = () => store("works", { v: 1, lots: {} });
const clock = () => Date.now() + T.off * 1000;
const rows = () => { const d = D(); if (!d.lots || typeof d.lots !== "object" || Array.isArray(d.lots)) d.lots = {}; return d.lots; };
/** What a save says stands on a lot, made safe → a row or null. */
function get(lot) { const o = rows()[lot]; if (!o || typeof o !== "object" || o.kind !== "ride") return null; o.r = R.clean(o.r); o.name = R.nameOf(o.r); if (!(o.t0 > 0) || o.t0 > clock() + 864e5) o.t0 = clock(); o.mins = Math.max(0.1, Math.min(600, +o.mins || B.minutes(o.r))); o.paid = Math.max(0, Math.min(1e6, +o.paid || 0)); o.box = Math.max(0, Math.min(B.boxHolds(o.r, o.paid), +o.box || 0)); o.beats = Math.max(0, +o.beats || 0); o.coat = Math.max(0, +o.coat || 0); o.full = o.box >= B.boxHolds(o.r, o.paid); return o; }
const pct = o => (o.openAt ? 1 : Math.max(0, Math.min(1, (clock() - o.t0) / 60000 / o.mins)));
const stage = o => (o.openAt ? "open" : pct(o) >= 1 ? "ready" : pct(o) < 0.3 ? "hole" : "frame");

const LOTS = { [plot.LOT]: { id: plot.LOT, town: "coney", name: "The empty lot by the boardwalk", kinds: ["ride"] } };
function rideOf(idea) {
    if (!idea || typeof idea !== "object") return null; if (idea.move) return R.clean(idea);
    const o = idea.opts || {}, by = { coaster: ["coaster", "twister"], spinner: ["spin", "whirl", "wave", "carpet", "swing"], slowride: ["slow", "float"], wheel: ["wheel"] }[idea.what], n = (+idea.seed >>> 0) || 1;
    return R.clean({ move: o.move || (by ? by[n % by.length] : R.MOVE_IDS[n % R.MOVE_IDS.length]), theme: o.theme || R.THEME_IDS[(n >> 4) % R.THEME_IDS.length], size: o.size ?? 1, speed: o.speed ?? 1, safety: o.safety ?? (o.permit === "none" ? 0 : 1), seed: n });
}
/** Something begins on a lot. `paid`: what it cost her (its takings are a rate on that; nothing given = nothing is taken from her here). */
function raise(idea, lot, { paid, mins, permit } = {}) {
    if (!live() || !LOTS[lot] || rows()[lot]) return null; const r = rideOf(idea); if (!r) return null;
    rows()[lot] = { kind: "ride", r, idea: idea.do ? idea : null, t0: clock(), mins: mins || B.minutes(r), paid: paid ?? B.cost(r), permit: permit || (idea.opts && idea.opts.permit) || "", box: 0, beats: 0, coat: 0 };
    changed(lot); return lot;
}
function remove(lot) { if (!rows()[lot]) return false; delete rows()[lot]; changed(lot); return true; }
const others = lot => Object.keys(rows()).filter(k => k !== lot && rows()[k].openAt).length;
function changed(lot) { saveNow(); const o = get(lot); emit("works:changed", { lot, stage: o ? stage(o) : "" }); if (lot === plot.LOT) setTimeout(rebuild, 0); }

plot.wire({
    shown: lot => get(lot), mine: lot => !!rows()[lot], free: lot => live() && !rows()[lot], pct, changed: lot => { const o = get(lot); if (o && !o.told) { o.told = 1; } rebuild(); emit("works:changed", { lot, stage: "ready" }); },
    start(lot, r) { const n = B.cost(r); if (rows()[lot] || !wallet.spend(n)) return false; return !!raise(r, lot, { paid: n }); },
    open(lot) { const o = get(lot); if (!o) return; o.openAt = clock(); saveNow(); emit("works:open", { lot }); },
    take(lot) { const o = get(lot), n = o ? Math.floor(o.box) : 0; if (n > 0) { o.box -= n; o.full = false; saveNow(); wallet.add(n); } return n; },
    worn: o => B.wear(o.coat), paint(lot) { const o = get(lot); if (!o || !wallet.spend(B.paint(o.r))) return false; o.coat = 0; saveNow(); return true; },
    scrap: o => Math.floor(o.paid * TUNE.scrap * (o.openAt ? 1 : 5 * (1 - pct(o) * 0.8))), down(lot) { const o = get(lot); if (!o) return; const n = Math.floor(o.box) + this.scrap(o); if (n > 0) wallet.add(n); remove(lot); },
    rushCost: o => Math.max(20, Math.round(o.paid * TUNE.overtime * (1 - pct(o)) / 10) * 10), rush(lot) { const o = get(lot); if (!o || !wallet.spend(this.rushCost(o))) return false; o.t0 = clock() - (o.mins - 0.35) * 60000; saveNow(); return true; },
    fare: o => TUNE.fare[o.r.size],
});

// ── on Coney Island: one attraction, built again when what stands there changes ──
let gone = null;
function plug() {
    if (gone || !ctx.coney || !ctx.coney.addAttraction) return;
    gone = ctx.coney.addAttraction({
        id: "works", plot: "extra", models: ["npcMan", "npcKid", "npcWoman"],
        build(group, P, kit) { K.keepShared(); const g = new THREE.Group(); group.add(g); plot.build(g, kit); for (const [x, z, r] of plot.solids) kit.solid(x, z, r); },
        update(dt, t, kit) { if (kit.dist < 420) plot.update(dt, t, kit); }, actions: plot.actions, dispose: plot.dispose,
    });
}
function rebuild() { if (!gone) return; if (plot.debug.S.ui || plot.debug.S.riding) return void setTimeout(rebuild, 500); gone(); gone = null; plug(); }
if (SWITCH.on) on("boot", () => plug());

// ── the box fills while she plays, wherever she is (never on Shabbos / Yom Tov) ──
let acc = 0;
function earn(sec) {
    for (const lot in rows()) { const o = get(lot); if (!o || !o.openAt) continue; const b = sec / TUNE.beat, max = B.boxHolds(o.r, o.paid); if (o.box < max) o.box = Math.min(max, o.box + b * B.perBeat(o.r, { beats: o.beats, painted: o.coat, n: others(lot), paid: o.paid })); o.beats += b; o.coat += b; o.full = o.box >= max; } saveSoon();
}
hook("tick", dt => { if (!live() || !(dt > 0)) return; acc += dt; if (acc < 20) return; const s = acc; acc = 0; if (Object.keys(rows()).length && !(ctx.coney && ctx.coney.shut && ctx.coney.shut())) earn(Math.min(60, s)); });

on("boot", () => {
    try {
        if (SWITCH.on && ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "owned", id: "works", order: 40, visible: () => live() && Object.keys(rows()).some(l => get(l)), row: () => { const l = Object.keys(rows()).find(k => get(k)), o = get(l), s = stage(o); return { icon: "🎢", color: "#D63A34", title: o.name, sub: s === "open" ? (o.full ? "The box is full. Go and empty it." : `${Math.floor(o.box)} coins in the box at Coney Island`) : s === "ready" ? "It's finished. Come and cut the ribbon." : `They're building. ${Math.max(1, Math.ceil((1 - pct(o)) * o.mins))} more minutes.` }; } });
    } catch (e) { console.warn("[works] phone", e); }
});

ctx.works = {
    get on() { return live(); },
    lots: town => Object.values(LOTS).filter(l => !town || l.town === town).map(l => Object.assign({}, l, { free: !rows()[l.id] })),
    raise, remove, state: id => { const o = get(id); return o ? { id, lot: id, kind: o.kind, stage: stage(o), pct: pct(o), name: o.name, ride: Object.assign({}, o.r), idea: o.idea || null, permit: o.permit || "", box: Math.floor(o.box), paid: o.paid } : null; },
    mine: () => Object.keys(rows()).filter(l => get(l)),
    debug: { T, D, R, B, plot: plot.debug, act: plot, earn, get, stage, pct, rebuild, emptyLot, SWITCH, wire: () => plot },
};
