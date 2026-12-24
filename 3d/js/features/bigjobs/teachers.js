// features/bigjobs/teachers.js — 👩‍🏫 ELEVEN TEACHERS, lost all over Coney Island. Mrs. Halberstam stands by the station with a list. Lulu finds them (each one
// calls out what she's busy with), says something to each, and walks them back in a line behind her: too fast and it breaks, past the wrong
// stand and somebody is gone again. S.job: { step: "go" | "find", t: { i: "home" | "with" }, lost, met, sub, sulk: {i: 1}, mins }.
import { ctx } from "../../core/ctx.js";
import { ensureModels, models } from "../../models.js";
import { noise, tone } from "../interiors/fx.js";
import { COUNT as D, TEACHERS, TEMPTS } from "./data.js";
import { S, wallet, saveSoon, at, inTown, me, dist, tell, ask, line, pin, pick, talking, askOf, finish, drop, roll, note as log, heSays, herSay } from "./state.js";
import { Actor, spot, actors, run } from "./street.js";
import * as R from "./rules.js";

const fill = (t, n) => t.replace(/\{n\}/g, n);
export const W = { boss: null, sub: null, T: [], line: [], path: [], len: 0, tw: null, counting: false, t: 0, force: {}, say: 0, slowT: 0, runX: null };
const job = () => (S.job && S.job.id === "teachers" ? S.job : null), here = () => inTown("coney");
const homeN = j => Object.values(j.t).filter(x => x === "home").length, behind = () => W.line.length;
export function start(j) { Object.assign(j, { step: "go", t: {}, sulk: {}, lost: 0, met: 0, sub: 0, tw: 0, since: null }); saveSoon(); }
export function clear() { for (const a of W.T.concat([W.boss, W.sub, W.tw])) if (a) a.remove(); Object.assign(W, { boss: null, sub: null, T: [], line: [], path: [], len: 0, tw: null, counting: false }); }

const DRESS = c => ({ Top: c[0], Bottom: c[1], Hair: c[2] });
function teacher(i) {
    const d = TEACHERS[i], a = new Actor({ name: d.n, emoji: "👩‍🏫", color: d.c[0], key: "npcWoman", colors: DRESS(d.c), wear: i % 3 === 0 ? ["specs"] : [], far: 82, place: () => { const p = at("coney", W.away && W.away[i] ? W.away[i] : d.at); return p && Object.assign(p, { h: d.h != null ? d.h : Math.atan2(Math.sin(i * 2.4), Math.cos(i * 2.4)) }); } });
    a.i = i; a.pose = d.pose === "sit" ? { sit: true } : {}; if (d.pose === "sit" || d.hide) a.turn = false; return a;
}
function people(j) {
    if (!here()) { if (W.boss || W.T.length) clear(); return; }
    if (!W.boss) {
        const w = askOf("teachers", j.ed); W.boss = new Actor(Object.assign({}, w, D.boss, { far: 120 })); W.away = {};
        // (who was behind her when she left, or when the game was closed, went back to what she was doing)
        for (const k in j.t) if (j.t[k] === "with") delete j.t[k]; W.T = TEACHERS.map((_, i) => (j.t[i] === "home" ? homeAct(i) : teacher(i)));
    }
    if (!W.sub && !j.sub && homeN(j) + behind() >= 3) { const s = D.sub; W.sub = new Actor({ name: s.name, emoji: s.emoji, color: s.color, key: s.key, colors: s.colors, town: "coney", local: s.at, face: [0, 1] }); W.sub.hey = false; }
    if (W.sub && j.sub) { W.sub.remove(); W.sub = null; }
}
/** The ones who are back stand by the station in two rows, more or less. */
function homeAct(i) { const n = W.T.filter(a => a && a.home).length, a = teacher(i); a.def.place = () => { const p = at("coney", [11.5 + (n % 6) * 0.95, -8.6 + Math.floor(n / 6) * 1.1]); return p && Object.assign(p, { h: 0 }); }; a.home = true; a.pose = {}; a.turn = true; return a; }

// ── the line behind her ──
// (two by two, like any class on a trip, and to the sides of her: in one file the first of them stood between her and the lens)
const GAP = 1.4, FIRST = 1.5, SIDE = 0.78, FAST = 5.3;
function track(dt) {
    const m = me(); if (!m) return; const P = W.path, l = P.length ? P[P.length - 1] : null; if (l && dist(m, l.x, l.z) > 14) { P.length = 0; }          // (put down somewhere else: the line starts over)
    if (!P.length || dist(m, P[P.length - 1].x, P[P.length - 1].z) > 0.35) { P.push({ x: m.x, z: m.z }); if (P.length > 420) P.splice(0, 120); }
    for (let k = 0; k < W.line.length; k++) {
        const a = W.line[k], p = a.p; if (!p) continue; let need = FIRST + (k >> 1) * GAP, i = P.length - 1, x = m.x, z = m.z, ux = Math.sin(ctx.foot.facing || 0), uz = Math.cos(ctx.foot.facing || 0); while (i >= 0 && need > 0) { const q = P[i], d = Math.hypot(q.x - x, q.z - z); if (d > 0.05) { ux = (x - q.x) / d; uz = (z - q.z) / d; } if (d >= need) { x += (q.x - x) * need / d; z += (q.z - z) * need / d; need = 0; break; } need -= d; x = q.x; z = q.z; i--; } const sd = k % 2 ? SIDE : -SIDE; x += uz * sd; z -= ux * sd;
        const o = p.obj.position, dx = x - o.x, dz = z - o.z, l2 = Math.hypot(dx, dz); a.lag = l2; let sp = 0; if (l2 > 0.12 && a.wait <= 0) { sp = Math.min(FAST, l2 * 3.2, l2 / Math.max(dt, 1e-3)); o.x += dx / l2 * sp * dt; o.z += dz / l2 * sp * dt; p.face(x + dx, z + dz, dt, 10); } else if (a.wait > 0) a.wait -= dt;
        a.at.x = o.x; a.at.z = o.z; a.sp = sp;
    }
}
function join(a) { a.with = true; a.wait = 0; a.lag = 0; a.pose = {}; a.turn = false; a.itch = 0; W.line.push(a); const j = job(); if (a.i != null) { j.t[a.i] = "with"; } saveSoon(); tone(620 + W.line.length * 45, 0.08, "triangle", 0.08); log("join", { i: a.i, n: W.line.length }); }
/** Somebody has seen something. */
function wander(a, how) {
    const j = job(), k = W.line.indexOf(a); if (k < 0) return; W.line.splice(k, 1); a.with = false; delete j.t[a.i]; j.lost++; const d = TEACHERS[a.i], T = TEMPTS[d.tempt] || null, o = a.p && a.p.obj.position, L = ctx.town.plan; a.gone_ = true; a.turn = true;
    const to = how === "tempt" && T ? at("coney", [T.at[0] + (a.i % 3) - 1, T.at[1] + (a.i % 2) * 0.8]) : o ? { x: o.x, z: o.z } : null; if (to) { a.walk = { to, speed: 3.2, stop: 0.2 }; const lo = L.local ? L.local(to.x, to.z) : null; W.away[a.i] = lo ? [lo.x, lo.z] : [to.x - (L.ORIGIN ? L.ORIGIN.x : 0), to.z - (L.ORIGIN ? L.ORIGIN.z : 0)]; }
    if (how === "tempt" && T) a.say(pick(T.say), 2.4); saveSoon(); log("wander", { i: a.i, how }); const b = W.line[0]; setTimeout(() => { try { if (b && b.p && b.with) b.say(fill(pick(D.lost), d.n), 3); else herSay(fill(pick(D.lostHer), d.n), 2.4); } catch (e) { /* gone */ } }, 2200);
}
function itch(dt) {
    const m = me(); if (!m) return; const j = job(); let slow = false;
    for (const a of W.line.slice()) {
        if (a.lag > 21) { if (a.i == null) { if (a === W.tw) { W.line.splice(W.line.indexOf(a), 1); a.with = false; } continue; } wander(a, "left"); continue; } if (a.lag > 9) slow = true; if (a.i == null) continue; const d = TEACHERS[a.i], T = TEMPTS[d.tempt]; if (!T || !a.p) continue; const t = at("coney", T.at), n = t ? dist(a.p.obj.position, t.x, t.z) : 99;
        a.itch = n < 15 ? a.itch + dt * (j.sulk[a.i] ? 0.15 : 0.055) * (W.force.itch || 1) : Math.max(0, a.itch - dt * 0.05); if (a.itch > 1) { a.itch = 0; wander(a, "tempt"); }
    }
    if (slow && ctx.time > W.slowT && !talking()) { W.slowT = ctx.time + 9; const b = W.line[W.line.length - 1]; if (b) b.say(pick(D.slow), 3); }
    if (W.line.length > 1 && ctx.time > W.say && !talking()) { W.say = ctx.time + 9 + Math.random() * 8; pick(W.line).say(pick(D.walk), 3); }
}
/** The twelfth: she saw a line. */
function twelfth(j) {
    if (j.tw || W.tw || W.line.length < 5) return; const b = W.line[W.line.length - 1], o = b.p && b.p.obj.position; if (!o) return; j.tw = 1; const t = D.twelfth, h = b.p.obj.rotation.y; const x = o.x - Math.sin(h) * 5, z = o.z - Math.cos(h) * 5;
    const a = W.tw = new Actor({ name: t.name, emoji: "👒", color: t.colors.Top, key: "npcWoman", colors: t.colors, wear: [["scarf", "#EF5350"]], far: 200, place: () => ({ x, z, h }) }); a.stand(); if (a.p) { join(a); a.say(t.joins, 3); } else j.tw = 0;
}

export function tick(dt) {
    const j = job(); if (!j) return clear(); people(j);
    if (!here()) { pin(D.kh); line(inTown("midwood") || !ctx.town.active ? D.line.go : D.line.go, "👩‍🏫"); return; }
    const n = homeN(j); if (j.step === "go") { j.step = "find"; j.since = j.secs || 0; saveSoon(); } pin({ name: askOf("teachers", j.ed).name + ", counting", town: "coney", local: D.boss.local }, behind() > 0 || !j.met);
    line(D.line.find(n, behind()), "👩‍🏫"); const m = me(); if (!m) return;
    if (!j.met && W.boss && W.boss.p && dist(m, W.boss.at.x, W.boss.at.z) < 11 && !talking()) { j.met = 1; saveSoon(); if (!W.line.length) W.boss.say(D.hi, 6); }
    for (const a of W.T) if (a && a.p && !a.home && !a.with && !a.hey && dist(m, a.p.obj.position.x, a.p.obj.position.z) < 13 && !talking()) { a.hey = true; a.say(a.gone_ ? pick((TEMPTS[TEACHERS[a.i].tempt] || TEMPTS.sea).say) : TEACHERS[a.i].call, 4.5); }
    if (W.sub && W.sub.p && !W.sub.hey && dist(m, W.sub.at.x, W.sub.at.z) < 12 && !talking()) { W.sub.hey = true; W.sub.say(D.sub.call, 4); }
    if (W.line.length && !W.counting) { itch(dt); twelfth(j); if (W.boss && W.boss.p && dist(m, W.boss.at.x, W.boss.at.z) < 8.5) run(count); }
}
/** Every frame: the line, and Mrs. Lieberman on her laps. */
export function frame(dt) {
    const j = job(); if (!j || !here() || ctx.paused) return; if (W.line.length && !W.counting) track(dt); for (const a of W.line) if (a.p && !a.walk) a.pose = { walk: a.sp || 0 };
    const g = W.T[TEACHERS.findIndex(t => t.run)]; if (g && g.p && !g.home && !g.with && !g.gone_ && !g.talking) { const d = TEACHERS[g.i], T = (ctx.time * 3.6) % ((d.run[1] - d.run[0]) * 2), L = d.run[1] - d.run[0], u = T < L ? T : 2 * L - T, p = at("coney", [d.run[0] + u, d.at[1]]); if (p) { const o = g.p.obj.position; o.x += (p.x - o.x) * Math.min(1, dt * 4); o.z += (p.z - o.z) * Math.min(1, dt * 4); g.at.x = o.x; g.at.z = o.z; g.p.obj.rotation.y = T < L ? Math.PI / 2 : -Math.PI / 2; g.pose = { walk: 5.2 }; g.turn = false; } }
}
/** ✋ a teacher. */
export async function found(a) {
    const j = job(); if (!j || !a || !a.p) return; const d = TEACHERS[a.i], w = { name: d.n, emoji: "👩‍🏫", color: d.c[0], p: a.p }; if (a.gone_) { a.gone_ = false; a.walk = null; delete W.away[a.i]; a.say(D.again, 2.2); join(a); return; }
    a.talking = true; a.pose = {}; const m = me(); a.p.obj.rotation.y = Math.atan2(m.x - a.p.obj.position.x, m.z - a.p.obj.position.z);
    try { const swap = (a.i + (j.ed | 0)) % 2, list = swap ? d.opts.slice().reverse() : d.opts, i = await ask(w, d.call, list); if (i < 0) return; const ok = (swap ? 1 - i : i) === d.ok; if (!ok) j.sulk[a.i] = 1; a.p.act(ok ? "nod" : "shrug"); await tell(w, ok ? d.yes : d.sulk); if (job() === j && a.p) join(a); } finally { a.talking = false; }
}
/** By the station: they're counted, one by one. */
export async function count() {
    const j = job(); if (!j || W.counting || !W.boss || !W.boss.p) return; W.counting = true; const w = Object.assign(askOf("teachers", j.ed), { p: W.boss.p });
    try {
        const L = W.line.splice(0); let k = 0; for (const a of L) {
            if (a === W.tw) { a.say(D.twelfth.says, 3); await tell(w, D.twelfth.who); await tell({ name: "?", emoji: "👒", color: "#F9A825", p: a.p }, D.twelfth.says); await tell(w, D.twelfth.end); a.with = false; a.turn = true; continue; }
            a.with = false; a.home = true; a.pose = {}; const i = a.i, n = W.T.filter(x => x && x.home).length, to = at("coney", [11.5 + (n % 6) * 0.95, -8.6 + Math.floor(n / 6) * 1.1]); if (to) a.walk = { to, speed: 3.4 }; a.turn = true; if (a.subFor != null) { const t = TEACHERS[a.subFor].n; if (j.u < R.CROOKED.teachers.p) { j.caught = 1; delete j.t[a.subFor]; await tell(w, D.subBad(t)); a.home = false; a.walk = { to: at("coney", [30, 20]), speed: 2.4, then: () => a.remove() }; W.T[a.subFor] = teacher(a.subFor); continue; } j.t[a.subFor] = "home"; await tell(w, D.subGood(t)); continue; }
            j.t[i] = "home"; a.say(D.count[(i + j.lost) % D.count.length], 1.7); tone(560 + k++ * 40, 0.08, "triangle", 0.09); await new Promise(r => setTimeout(r, W.force.fast ? 10 : 480));
        } saveSoon(); log("count", { home: homeN(j) }); if (homeN(j) >= 11) await over(w);
    } finally { W.counting = false; }
}
async function over(w) {
    const j = job(); if (!j) return; const home = homeN(j), q = R.teachersQ({ home, all: 11, lost: j.lost, mins: ((j.secs || 0) - (j.since || 0)) / 60 }) - (j.caught ? 0.12 : 0), g = R.gradeOf(q); W.boss.p.act(g === "great" ? "hop" : "give"); await tell(w, D.end[g]);
    if (job() === j) { finish(q, { crooked: !!j.sub, tale: { home, tw: j.tw, sub: j.sub } }); setTimeout(() => { if (!job()) clear(); }, 9000); }
}
/** ✋ Mrs. Halberstam. */
export async function boss() {
    const j = job(); if (!j || !W.boss) return; const w = Object.assign(askOf("teachers", j.ed), { p: W.boss.p }), n = homeN(j), O = D.opts, L = [O.hint].concat(n ? [O.done] : [], [O.back], n ? [] : [O.drop]), i = await ask(w, n ? D.ask(n, 11 - n) : D.ask(0), L), c = i < 0 ? O.back : L[i];
    if (c === O.hint) { const out = TEACHERS.map((t, k) => k).filter(k => !j.t[k]); if (!out.length) return tell(w, D.noMore); j.hint = ((j.hint | 0) + 1); return tell(w, TEACHERS[out[j.hint % out.length]].lead); }
    if (c === O.done) return over(w); if (c === O.drop) { drop(); }
}
async function sub() {
    const j = job(), s = D.sub, a = W.sub; if (!j || !a) return; const w = { name: s.name, emoji: s.emoji, color: s.color, p: a.p }, miss = TEACHERS.map((_, k) => k).filter(k => !j.t[k]); if (!miss.length) return tell(w, s.bye); const n = R.CROOKED.teachers.cost, i = await ask(w, s.ask, s.opts(n)); if (i !== 0) { if (i === 1) a.say(s.no, 2.6); return; } if (!wallet.spend(n)) return tell(w, s.broke);
    const k = miss[miss.length - 1]; await tell(w, s.yes); j.sub = 1; j.u = roll(); W.sub = null; const old = W.T[k]; if (old) old.remove(); a.subFor = k; a.i = null; W.T[k] = a; a.itch = 0; join(a); j.t[k] = "with"; saveSoon(); log("sub", { k });
}
export function wire() {
    const near = f => { const m = me(); if (!m || !here()) return null; let b = null, bd = 2.6; for (const a of W.T) if (a && a.p && !a.home && !a.with && a.i != null && f(a)) { const o = a.p.obj.position, d = dist(m, o.x, o.z); if (d < bd) { bd = d; b = a; } } return b; }; let cur = null;
    spot({ id: "teacher", r: 2.6, pos: () => { if (!job() || W.counting) return null; cur = near(() => true); return cur ? cur.p.obj.position : null; }, label: () => (cur ? (cur.gone_ ? `Fetch ${TEACHERS[cur.i].n}` : `Talk to ${TEACHERS[cur.i].n}`) : "Talk"), act: () => found(cur) });
    spot({ id: "principal", r: 2.3, pos: () => (job() && W.boss && W.boss.p && !W.counting ? W.boss.p.obj.position : null), label: () => "Talk to " + askOf("teachers", job().ed).name, act: boss });
    spot({ id: "dvora", r: 2.2, pos: () => (job() && W.sub && W.sub.p ? W.sub.p.obj.position : null), label: () => "Talk to Dvora", act: sub });
    try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("bj_teachers", { model: "npcWoman", colors: DRESS(TEACHERS[0].c), source: () => (W.line.length ? W.line.slice(0, 3).filter(a => a.p).map(a => ({ x: a.p.obj.position.x, z: a.p.obj.position.z, h: a.p.obj.rotation.y })) : null) }); } catch (e) { /* offline */ }
}
