// features/bigidea/engine.js — 📐 her ideas while she plays (roadmap 88): the runs, the towns' numbers and purses, the clock.
// The rules are ideas.js (pure); this file keeps the save, asks the game who she is, and moves everything one beat at a time.
// Costs nothing when she has nothing going: tick() returns on its first line.
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { buyExtra, canPay } from "../garage/buy.js";
import { policyOf } from "../careers/govern.js";
import * as I from "./ideas.js";
import { REPLIES } from "./people.js";
import { CLOCK, PURSE, KEEP, UI, SWITCH, OTHERS, MATES } from "./data.js";

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("bigidea") : null;
export const S = store("bigidea", { runs: [], nums: {}, purse: {}, said: {}, news: [], next: 1, calm: 0 });
for (const k of ["runs", "news"]) if (!Array.isArray(S[k])) S[k] = [];
for (const k of ["nums", "purse", "said"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
S.runs = S.runs.filter(r => r && r.idea && I.clean(r.idea));                     // (an idea from a version that no longer has a block: gone quietly)
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || !!G.dina || /^dina/.test(ctx.state || ""); };
export const live = () => Q !== "0" && (SWITCH.on || Q === "1") && ctx.enabled("bigidea") && !dina();
export const holy = () => { try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
export const FORCE = {};                                                          // tests: { world, roll }

/** The town she's in (or Midwood, where she lives). */
export const hereTown = () => { const t = ctx.town && ctx.town.active ? ctx.town.id : ""; return Object.values(I.WHERE).some(w => w.town === t) ? t : PURSE.from; };
const isMayor = town => { try { return !!policyOf(town); } catch (e) { return false; } };
const lvl = f => { try { return (ctx.react && ctx.react.on && ctx.react.level(f)) || 0; } catch (e) { return 0; } };
export const purse = town => (typeof S.purse[town] === "number" ? S.purse[town] : PURSE.start);
export const nums = town => S.nums[town] || {};
/** Who she is, as ideas.js wants it, for an idea in `town`. */
export function world(town) {
    if (FORCE.world) return Object.assign({ nums: nums(town), chest: purse(town), town }, FORCE.world);
    let rung = 0; try { rung = (ctx.power && ctx.power.on && ctx.power.rung) || 0; } catch (e) { /* */ }
    const L = (ctx.works && ctx.works.lift && ctx.works.lift(town)) || {};          // (Coney Island: who's behind her there — the old-timers, Mr. Fink, the cousins: works/power.js)
    return { town, mayor: isMayor(town) ? town : "", rung: Math.min(5, (typeof rung === "number" ? rung : 0) + (L.rung || 0)), fame: Math.min(3, Math.max(lvl("generous"), lvl("trusted")) + (L.fame || 0)), fear: Math.min(3, lvl("feared") + (L.fear || 0)), chest: purse(town), nums: nums(town) };
}
const townOf = i => I.WHERE[i.where].town;
/** The world an idea is judged in: a new one by who she is now; a started one by who she was that day (the row every machine agrees on). */
export const worldOf = x => (x && x.idea ? (x.w ? Object.assign(I.worldFor({ i: ["", "", x.idea.where], w: x.w }), { chest: purse(townOf(x.idea)) }) : world(townOf(x.idea))) : world(townOf(x)));
/** The row everybody shares (ideas.js › Row): friends, features/works, the relay. */
export const rowOf = run => { const i = run.i0 || run.idea; return I.cleanRow({ id: run.id, by: "", n: "", i: [i.do, i.what, i.where, i.how, i.seed, i.opts], w: run.w || [], t: run.at, b: run.b, a: run.a, c: run.c, p: run.p, j: run.j, m: run.m }); };
export const works = () => !!(ctx.works && ctx.works.on !== false && ctx.works.raise);
/** Can this one happen? What needs building needs a lot features/works has, for that kind of thing. (tests: FORCE.lots) */
const lotOf = i => { try { return ctx.works.lots(townOf(i)).find(l => l.id === i.where) || null; } catch (e) { return null; } };
export function can(i) {
    if (!I.needsWorks(i)) return true;
    if (!works() || I.WHERE[i.where].kind !== "lot" || (i.do !== "build" && i.do !== "fund")) return false;
    const l = lotOf(i); return !!l && (!Array.isArray(l.kinds) || l.kinds.includes(I.WHAT[i.what].kind));
}
const same = (a, b) => a.do === b.do && a.what === b.what && a.where === b.where;
export const ON = r => r.st === "on" || r.st === "stands";

/** Why she can't start this one right now ("" = she can). */
export function why(idea) {
    if (I.check(idea)) return UI.needs;
    if (!can(idea)) return UI.needs;
    if (I.needsWorks(idea) && !lotOf(idea).free) return UI.taken;
    if (S.runs.some(r => ON(r) && !r.by && same(r.idea, idea))) return UI.twice;
    const P = I.price(idea, worldOf(idea));
    if (P.hers && !canPay(P.hers)) return UI.broke;
    if (P.town && purse(townOf(idea)) < P.town) return UI.brokeTown;
    if (holy()) return UI.holy;
    return "";
}
function news(run, text, extra) {
    S.news.unshift(Object.assign({ id: run ? run.id : "", town: run ? townOf(run.idea) : "", text, n: S.next++ }, extra || {}));
    if (S.news.length > KEEP.news) S.news.length = KEEP.news;
}
/** DO IT. → the run, or null (why() says why not) */
export function begin(idea) {
    if (!live() || why(idea)) return null;
    const W = worldOf(idea), P = I.price(idea, W), town = townOf(idea);
    if (P.hers && !buyExtra("idea", idea.do + ":" + idea.what, P.hers).ok) return null;
    if (P.town) S.purse[town] = purse(town) - P.town;
    const w = I.packWorld(idea, W), i0 = I.clean(idea), run = I.start(i0, I.worldFor({ i: ["", "", idea.where], w }), 0, "i" + (S.next++) + Math.floor(Math.random() * 1e9).toString(36));
    Object.assign(run, { w, i0, a: [], c: [], at: Date.now(), age: 0 });
    run.t = CLOCK.first; run.paid = P.hers; run.town = town;
    if (I.needsWorks(idea)) {                                                     // (somebody took the lot in the same second: every coin back, nothing started)
        try { run.site = ctx.works.raise(i0, idea.where, { paid: P.hers, w }); } catch (e) { console.warn("[bigidea] raise", e); }
        if (run.site == null) { if (P.hers) addCoins(P.hers, "refund"); if (P.town) S.purse[town] = purse(town) + P.town; saveSoon(); return null; }
    }
    S.runs.unshift(run);
    news(run, UI.began[Math.floor(I.roll(run.id, idea.seed) * UI.began.length)]);
    trim(); saveSoon();
    emit("bigidea:start", { id: run.id, idea, town, paid: P.hers, word: I.thing(idea).replace(/^(a|an|the) /, "") });
    return run;
}
function trim() { let over = 0; S.runs = S.runs.filter(r => ON(r) || ++over <= KEEP.over); }
/** relay.js: how a beat of a law everybody has goes. */
export const LAW = { beat: null };
export { news as tellNews, trim as trimRuns };
/** Other players' laws and prices in the town she's in (relay.js: read from the relay, never saved). */
export const GUESTS = { list: [], part: [] };                                      // (part: the ones she's a partner in: mates.js)
export const all = () => (GUESTS.list.length || GUESTS.part.length ? S.runs.concat(GUESTS.part, GUESTS.list) : S.runs);
export const runOf = id => all().find(r => r.id === id) || null;
/** The fights waiting for an answer in a run. */
export const fightsOf = run => (run.st === "on" ? run.fights.filter(f => f.on && f.left) : []);
export const needsHer = () => S.runs.filter(r => !r.by).reduce((n, r) => n + fightsOf(r).length, 0);
export const going = () => S.runs.filter(r => ON(r) && !r.by);
/** Other people's ideas that are up now (an npc's; the relay's rows join here one day). */
export const theirs = town => all().filter(r => ON(r) && r.by && (!town || townOf(r.idea) === town));

// ── somebody else has a big idea (roadmap 88 › other people's ideas): the same sentence, the same fights, nobody's asked her ──
/** How much is going on in a town already: a fight counts one, what stands a half, anybody's (hers, theirs, what's on the lots). */
export function busy(town) {
    let n = 0; for (const r of all()) if (ON(r) && townOf(r.idea) === town) n += r.st === "on" ? 1 : 0.5;
    try { if (works()) for (const p in I.WHERE) if (I.WHERE[p].kind === "lot" && I.WHERE[p].town === town) { const o = ctx.works.at && ctx.works.at(p); if (o && !o.mine) n += 0.5; } } catch (e) { /* no lots */ }
    return n;
}
/** Seconds of play till somebody else has an idea here: a quiet town sooner, a busy one later, a full one never. */
export const othersIn = town => { const k = OTHERS.slower[Math.floor(busy(town))]; return k ? OTHERS.every * k : Infinity; };
/** Hers that went up against this run. */
export const against = id => S.runs.filter(r => ON(r) && !r.by && (r.idea.opts || {}).vs === id);
/** What she was against is gone: a stand or a garden has done its job; a shop or a ride goes on by itself. */
export function alone(id) { for (const r of against(id)) if (I.WHAT[r.idea.what].kind === "camp") { r.st = "over"; r.fights.forEach(f => { f.left = 0; }); news(r, OTHERS.alone); emit("bigidea:end", { id: r.id, st: "over", idea: r.idea, town: r.town }); saveSoon(); } }
on("bigidea:end", e => { if (e && e.st !== "stands") alone(e.id); });
/** `who` (an interest) starts one in `town`. → the run | null */
export function othersBegin(town, who = null, idea = null) {
    if (!live() || holy() || S.runs.some(r => ON(r) && r.by && r.town === town)) return null;
    const list = Object.keys(I.OWNERS).filter(w => !I.INTERESTS[w].towns || I.INTERESTS[w].towns.includes(town)).filter(w => w !== "mayor" || !isMayor(town)).filter(w => w !== S.lastBy), n = S.next;
    const at = Math.floor(I.roll("by", n, town, S.played | 0) * list.length), tries = who ? [who] : list.map((x, k) => list[(at + k) % list.length]);      // (whoever's turn it is; nothing he'd like → the next one)
    let w = "", i = null; for (const x of tries) { w = x; i = idea || I.ideaOf(x, town, `${n}:${Math.floor(Math.random() * 1e6)}`, { works: false, can }); if (i && !all().some(r => ON(r) && same(r.idea, i))) break; i = null; }
    if (!w || !i || all().some(r => ON(r) && same(r.idea, i))) return null;
    const pw = I.packWorld(i, w === "mayor" ? { mayor: town } : {}), run = I.start(i, I.worldFor({ i: ["", "", i.where], w: pw }), 0, "o" + (S.next++) + Math.floor(Math.random() * 1e9).toString(36));
    run.fights = run.fights.filter(f => f.who !== w);
    Object.assign(run, { by: w, name: I.faceOf(w, town), w: pw, i0: i, a: [], c: [], at: Date.now(), age: 0, t: I.paceOf(i), town, did: {} });
    S.lastBy = w; S.runs.unshift(run); trim(); saveSoon();
    emit("bigidea:others", { id: run.id, by: w, town, idea: i });
    return run;
}
/** What she does about it (ideas.js › sides_): → { ok, say, cost } | { no } */
export function answerTheirs(run, id) {
    const W = world(run.town), A = I.sides_(run, W).find(a => a.id === id); if (!A)      /* (who SHE is, not who he is) */ return { no: "" };
    if (A.cost && (!canPay(A.cost) || !buyExtra("idea", "side:" + id, A.cost).ok)) return { no: UI.broke };
    const was = run.st, r = I.side(run, id, W, FORCE.roll == null ? undefined : FORCE.roll), L = OTHERS.say[id][r.ok ? 0 : 1], say = L[Math.floor(I.roll(run.id, run.b, id) * L.length)] || "";
    Object.assign(run, r.run); news(run, `${run.name}: “${say}”`, { who: run.by });
    if (run.st !== was) { run.age = 0; news(run, OTHERS.fell.split("{name}").join(run.name)); emit("bigidea:end", { id: run.id, st: run.st, idea: run.idea, town: run.town, by: run.by }); }
    saveSoon(); emit("bigidea:side", { id: run.id, by: run.by, act: id, side: A.side, ok: r.ok });
    return { ok: r.ok, say, cost: A.cost, over: run.st === "fell" };
}

/** The red paper on the fence (ideas.js › paperOf): features/works shows it, when it can. */
const paper = run => { if (run.site != null && works() && ctx.works.paper) try { ctx.works.paper(run.site, I.paperOf(run)); } catch (e) { /* no fence */ } };
/** She answers one of them. → { ok, say, cost, idea? } | { no: why } */
export function answerFight(run, who, act, pick = 0) {
    const W = worldOf(run), A = I.acts(run, who, W).find(a => a.id === act);
    if (!A) return { no: "" }; if (asking.has(run.id)) return { no: UI.wait };
    if (A.cost && !canPay(A.cost)) return { no: UI.broke };
    if (A.cost && !buyExtra("idea", "answer:" + who, A.cost).ok) return { no: UI.broke };
    const f0 = run.fights.find(f => f.who === who), tried = f0.tried || 0;
    const r = I.act(run, who, act, W, FORCE.roll == null ? undefined : FORCE.roll, pick), L = REPLIES[act][r.ok ? 0 : 1];
    const say = L[Math.floor(I.roll(run.id, who, act, tried, "say") * L.length)] || "";
    if (run.a) run.a.push([run.b, who, act, pick]);
    Object.assign(run, { idea: r.run.idea, up: r.run.up, fights: r.run.fights, night: r.run.night, caught: r.run.caught });
    news(run, `${f0.name}: “${say}”`, { who });
    paper(run); saveSoon();
    emit("bigidea:answer", { id: run.id, who, act, ok: r.ok, cost: A.cost });
    return { ok: r.ok, say, cost: A.cost };
}
// ── what stands on a lot, for everybody (features/works › net.js; the relay on). run.row: the relay keeps this run's row, under the
// same id, from its first beat: every beat is asked for there first and comes back with what other players said (c). ──
/** Something that was paid for elsewhere (Mr. Fink's plans) gets the same fight and the same talk. → the run | null */
export function adopt(idea, { paid = 0, site = null, w = null, id = "" } = {}) {
    const i0 = live() && I.clean(idea); if (!i0) return null;
    w = w || I.packWorld(i0, worldOf(i0)); const run = I.start(i0, I.worldFor({ i: ["", "", i0.where], w }), 0, id || "i" + (S.next++) + Math.floor(Math.random() * 1e9).toString(36));
    Object.assign(run, { w, i0, a: [], c: [], at: Date.now(), age: 0, t: CLOCK.first, paid, town: townOf(i0), site }); if (id) run.row = 1;
    S.runs.unshift(run); trim(); saveSoon(); emit("bigidea:start", { id: run.id, idea: i0, town: run.town, paid, word: I.thing(i0).replace(/^(a|an|the) /, "") }); return run;
}
const siteRun = site => S.runs.find(r => r.site === site && ON(r));
on("works:row", e => {                                                            // (its row came: before its first beat it takes the row's id, luck and all; later it stays her own town's)
    const r = siteRun(e.id), i = e.row && I.rowIdea(e.row); if (!r || !i) return;
    if (r.b > 0 || r.st !== "on") { delete r.row; return; }
    const was = r.id; Object.assign(r, I.start(i, I.worldFor(e.row), 0, e.row.id), { i0: i, w: e.row.w, a: [], c: [], row: 1 }); for (const n of S.news) if (n.id === was) n.id = r.id; saveSoon();
});
on("works:gone", e => { const r = siteRun(e.id); if (!r) return; r.st = "over"; r.fights.forEach(f => { f.left = 0; }); saveSoon(); emit("bigidea:end", { id: r.id, st: "over", idea: r.idea }); });
/** What the relay's row says about her partner. */
export function take(run, row) { const was = run.m || ""; run.p = row.p || []; run.j = row.j | 0; run.m = row.m || ""; if (row.asks) run.asks = row.asks; if (was !== run.m) { news(run, (run.m ? MATES.joined : MATES.left).split("{name}").join(run.m || was)); emit("bigidea:mate", { id: run.id, name: run.m }); } }
const asking = new Set();
async function sharedBeat(run) {
    if (asking.has(run.id)) return; asking.add(run.id);
    try {
        const b = run.b + 1, a = await ctx.works.beat(run.site, b, run.a);
        if (run.st !== "on") return; if (!a) { run.t = 60; return; }              // (no line: the world waits)
        if (a.own) { delete run.row; return; }                                    // (the two no longer agree: hers goes on by itself)
        run.c = a.c; if (a.row) take(run, a.row); const v = run.c.find(x => x[0] === b); beatRun(run); if (v) news(run, UI.signed(v[1], v[2])); run.last = Date.now(); run.t = I.paceOf(run.idea);
    } finally { asking.delete(run.id); } trim(); saveSoon();
}
/** She gives it up / closes it down. */
export function stop(run) {
    if (!ON(run)) return;
    run.st = "over"; run.fights.forEach(f => { f.left = 0; });
    if (run.site != null && works()) { try { ctx.works.down(run.site); } catch (e) { /* */ } }
    news(run, "You called it off. Somebody's folding up a sign, disappointed.");
    trim(); saveSoon(); emit("bigidea:end", { id: run.id, st: "over", idea: run.idea });
}

/** Somebody tells her: once when the first fight comes, once when she's losing (only what's worth a text: size 3 and up, or real money). */
function tell(run) {
    if (run.by) return;
    const f = run.fights.find(x => x.on && x.left), k = run.up < 30 && run.told ? "losing" : "start";
    if (!f || run.st !== "on" || (run.told || "").includes(k) || !(I.size(run.idea, {}) >= 3 || run.paid >= 800)) return;
    run.told = (run.told || "") + k;
    const L = UI.told[k], msg = L[Math.floor(I.roll(run.id, k) * L.length)].split("{name}").join(f.name).split("{gist}").join(I.gist(run.idea));
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: UI.told.from, emoji: "💜", color: "#7E57C2", msg, thread: "ima", need: true }); } catch (e) { /* no phone */ }
    emit("bigidea:told", { id: run.id, k, msg });
}
/** One beat of one idea. */
export function beatRun(run) {
    const W = worldOf(run), town = townOf(run.idea), was = run.st, heard = run.caught | 0, r = I.rowBeat(run, { a: [], c: run.c || [], p: run.p || [], j: run.j }, W, run.b + 1);
    Object.assign(run, r.run); if (run.by) { run.did = {}; if (was === "stands" && (run.age || 0) >= (busy(town) >= OTHERS.slower.length ? OTHERS.crowded : OTHERS.lasts)) { run.st = "over"; run.age = 0; news(run, OTHERS.over.split("{name}").join(run.name)); emit("bigidea:end", { id: run.id, st: "over", idea: run.idea, town, by: run.by }); return r; } }
    const foe = run.by && !run.foreign && ON(run) ? against(run.id) : [];      // (people cross the street to hers)
    if (foe.length) { run.up = Math.max(0, Math.round((run.up - I.duel(foe)) * 10) / 10); if (run.up <= 0) { run.st = "fell"; run.fights.forEach(f => { f.left = 0; }); news(run, OTHERS.fell.split("{name}").join(run.name)); } else news(run, OTHERS.sigh[run.b % OTHERS.sigh.length].split("{name}").join(run.name)); }
    if (was !== "on") run.age = (run.age || 0) + 1;
    if ((run.caught | 0) > heard) emit("bigidea:caught", { id: run.id });
    for (const e of r.events) { if (e.t === "mate") { const L = REPLIES[e.act][e.ok ? 0 : 1]; news(run, MATES.did.split("{name}").join(run.m || "Your partner").split("{who}").join(e.name).split("{say}").join(L[run.b % L.length] || ""), { t: "mate" }); continue; } news(run, e.text, { who: e.who, t: e.t }); emit("bigidea:event", { id: run.id, idea: run.idea, town, ev: e }); }
    tell(run);
    if (run.m) r.bill.hers = Math.ceil(r.bill.hers / 2);      // (her partner pays the other half, on her own phone)
    if (was === "stands" && !run.by) {      // (his idea costs him, never her)
        if (r.bill.town) { if (purse(town) >= r.bill.town) S.purse[town] = purse(town) - r.bill.town; else lapse(run); }
        if (r.bill.hers && run.st === "stands") { if (!canPay(r.bill.hers) || !buyExtra("idea", "keep:" + run.id, r.bill.hers).ok) lapse(run); else run.kept = (run.kept || 0) + r.bill.hers; }
        if (r.brings) S.purse[town] = Math.min(PURSE.most, purse(town) + r.brings);
    }
    if (run.st === "done") S.nums[town] = I.bump(nums(town), run.idea, W);
    paper(run);
    if (run.st !== was) {
        if (run.st === "fell" && run.site != null && works()) { try { ctx.works.lose(run.site, run.seized && ctx.works.seizes ? "seized" : "fell"); } catch (e) { /* */ } }
        emit("bigidea:end", { id: run.id, st: run.st, idea: run.idea, town });
    }
    return r;
}
function lapse(run) { run.st = "over"; news(run, UI.kept); emit("bigidea:end", { id: run.id, st: "over", idea: run.idea }); }
/** A morning or an evening for the towns: the standing ideas cost and bring, the numbers move, second effects are noticed. */
export function calmBeat() {
    for (const r of S.runs) if (!ON(r)) r.age = (r.age || 0) + 1;      // (people get used to it being gone, too)
    const mine = S.runs.filter(r => r.st === "stands");
    let till = 0, k = 0;
    for (const r of mine) { const paid = r.paid || 0, shop = I.isBusiness(r.idea) && !r.by; beatRun(r); if (shop && r.site == null && r.st === "stands") till += I.tillOf(paid, k++); }
    for (const r of GUESTS.part) if (r.st === "stands" && I.isBusiness(r.idea)) till += I.tillOf(((S.with || {})[r.id] || {}).paid || 0, k++);      // (what a partner put in earns like her own)
    S.frac = (S.frac || 0) + till; till = Math.floor(S.frac); S.frac = Math.round((S.frac - till) * 100) / 100;      // (small change adds up)
    if (till > 0) { addCoins(till, "bigidea"); S.till = (S.till || 0) + till; }
    const towns = new Set([...S.runs.map(r => townOf(r.idea)), ...Object.keys(S.nums), ...Object.keys(S.purse)]);
    for (const t of towns) {
        const d = I.drift(nums(t), all().filter(r => townOf(r.idea) === t), world(t)), before = S.said[t] || [];
        if (Object.values(d.nums).some(x => x)) S.nums[t] = d.nums; else delete S.nums[t];
        for (const x of d.said) if (!before.includes(x.id)) { S.news.unshift({ id: "", town: t, text: x.say, t: "ripple", n: S.next++ }); emit("bigidea:ripple", { town: t, id: x.id, say: x.say }); }
        if (d.said.length) S.said[t] = d.said.map(x => x.id); else delete S.said[t];
        S.purse[t] = Math.min(PURSE.most, purse(t) + PURSE.income);
        if (S.purse[t] === PURSE.start || S.purse[t] >= PURSE.most) { if (!S.nums[t] && !going().some(r => townOf(r.idea) === t)) delete S.purse[t]; }
    }
    if (S.news.length > KEEP.news) S.news.length = KEEP.news;
    trim(); saveSoon(); emit("bigidea:calm", {});
}
/** Every frame of play (index.js hooks it): nothing at all while she has nothing going. */
export function tick(dt) {
    if ((S.others = (S.others || 0) + dt) > OTHERS.every * OTHERS.slower[0] && S.others > othersIn(hereTown()) && !ctx.paused && !ctx.dialogOpen && live() && (ctx.state === "playing" || ctx.state === "footRun")) { S.others = 0; try { othersBegin(hereTown()); } catch (e) { console.warn("[bigidea] others", e); } }
    if (!S.runs.length && !GUESTS.list.length && !Object.keys(S.nums).length) return;
    if (ctx.paused || ctx.dialogOpen || !live() || holy() || !(ctx.state === "playing" || ctx.state === "footRun")) return;
    for (const r of S.runs) if (r.st === "on" && (r.t = (r.t == null ? I.paceOf(r.idea) : r.t) - dt) <= 0) {
        if (r.site != null && I.onLot(r.idea)) { if ((r.last && Date.now() - r.last < I.LOT_MS) || ctx.works.waiting(r.site)) { r.t = 20; continue; } if (r.row) { r.t = 20; sharedBeat(r); return; } r.last = Date.now(); }
        if (r.row && r.site == null && LAW.beat) { r.t = 45; LAW.beat(r); return; }      // (a law everybody has: relay.js asks first)
        r.t = I.paceOf(r.idea); beatRun(r); trim(); saveSoon(); return;
    }
    if ((S.calm = (S.calm || 0) + dt) >= CLOCK.calm) { S.calm = 0; calmBeat(); }
}
