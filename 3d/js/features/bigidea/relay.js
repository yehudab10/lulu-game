// features/bigidea/relay.js — 🌐 ONE WORLD (roadmap 88 › it happens to EVERYONE): a law, a price, a parade is everybody's. Her sentence
// goes into the one registry (server/ideas.mjs, ci/works' client works/net.js: the same row for laws and buildings); the other
// players in that town get its board, its crowd, its prices, and answer it: for or against, once each. What they said counts on its
// next beat, for everybody the same (ideas.js › replay). No relay, no username, an old one: her own town's, as before.
//   her own   start → the row's id before the first beat (luck and all) · each beat asked for there · called off → gone there too
//   theirs    read walking into a town and every EVERY s after: ≤ MAX of them, the ones people answer most first; never saved
// Nothing of anybody's reaches into her pocket: another player's law never touches what her own tenants pay (world.js), no coins move.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { N, post, probe, rowsOf } from "../works/net.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { UI, OTHERS } from "./data.js";

export const EVERY = 180, MAX = 3, HOUR = 3600000;
const S = E.S, R = { at: -1e9, town: "", busy: false, n: 0, probed: -1e9 }, sec = () => performance.now() / 1000;
if (!Array.isArray(S.voted)) S.voted = [];
const wire = i => [i.do, i.what, i.where, i.how, i.seed, i.opts], law = r => r && !r.by && r.site == null && !I.onLot(r.idea);
/** Is the registry there, and does it know her? (asked once in ten minutes while it isn't) */
const ready = async () => { if (N.on) return N.named; if (sec() - R.probed < 600) return false; R.probed = sec(); return (await probe()) && N.named; };

// ── hers ──
async function enroll(run) {
    if (!law(run) || I.WHAT[run.idea.what].kind === "rumour" || !await ready()) return;
    const a = await post("start", { i: wire(run.i0), w: run.w }); if (!a.ok) return;      // (a mayor only her own town knows, one idea too many: hers alone)
    const i = a.row && I.rowIdea(a.row); if (run.b > 0 || run.st !== "on" || !i) { post("end", { id: a.id }); return; }
    const vs = (run.i0.opts || {}).vs; if (vs && !S.voted.includes(vs)) { S.voted.push(vs); if (S.voted.length > 80) S.voted.shift(); }      // (putting something up against it IS her no: the relay counted it)
    const was = run.id; Object.assign(run, I.start(i, I.worldFor(a.row), 0, a.id), { i0: i, w: a.row.w, a: [], c: [], row: 1 });
    for (const n of S.news) if (n.id === was) n.id = run.id; saveSoon(); emit("bigidea:shared", { id: run.id, was });
}
on("bigidea:start", e => { const r = e && E.runOf(e.id); if (r) enroll(r).catch(() => { /* hers alone */ }); });
const asking = new Set();
/** One beat of it: the relay counts it, and what the others said is in it. */
E.LAW.beat = async run => {
    if (asking.has(run.id)) return; asking.add(run.id);
    try {
        const b = run.b + 1, a = await post("beat", { id: run.id, b, a: run.a }); if (run.st !== "on") return;
        if (!a.ok) {      // (no line: the world waits a few minutes, then it goes on in her own town)
            run.miss = (run.miss || 0) + 1; if (!["off", "rate", "name", "beat"].includes(a.why) || run.miss > 5) { delete run.row; run.t = 1; } else run.t = 40; return;
        }
        run.miss = 0; if (a.row) { run.c = a.row.c || []; E.take(run, a.row); } const v = run.c.find(x => x[0] === b);
        E.beatRun(run); if (v) E.tellNews(run, UI.signed(v[1], v[2])); run.t = I.paceOf(run.idea); if (a.st !== "on" && a.st !== "stands" && run.st === "on") delete run.row;
    } finally { asking.delete(run.id); }
    E.trimRuns(); saveSoon();
};
on("bigidea:end", e => { const r = e && E.runOf(e.id); if (r && r.row && law(r) && e.st !== "stands") { delete r.row; post("end", { id: r.id }); } });

// ── theirs ──
const blocked = () => { try { return new Set(((ctx.friends && ctx.friends.blocked) || []).map(b => String(b.n || "").toLowerCase())); } catch (e) { return new Set(); } };
/** Rows → the runs she lives with (the same outcome as on their own screens). */
export function guests(rows, town, now) {
    const no = blocked(), out = [], here = (a, b) => a.do === b.do && a.what === b.what && a.where === b.where;
    for (const row of rows || []) {
        if (!row || row.mine || (S.with && S.with[row.id]) || S.runs.some(r => r.id === row.id) || !Array.isArray(row.i)) continue;
        const i = I.rowIdea(row); if (!i || I.onLot(i) || I.WHERE[i.where].town !== town || no.has(String(row.n || "").toLowerCase()) || S.runs.some(r => E.ON(r) && here(r.idea, i))) continue;
        const run = I.replay(row); if (!run || !E.ON(run)) continue;
        out.push(Object.assign(run, { by: "player", name: String(row.n || "").slice(0, 24) || "Somebody", duo: row.m ? `${row.n} and ${row.m}` : "", foreign: 1, i0: i, w: row.w, a: [], c: [], town, age: run.st === "stands" ? Math.floor(Math.max(0, now - row.t) / HOUR / 2) : 0, yes: row.yes | 0, no: row.no | 0, t0: row.t }));
    }
    return out.sort((a, b) => (b.yes + b.no) - (a.yes + a.no) || b.t0 - a.t0).slice(0, MAX);
}
export async function poll(force) {
    const T = ctx.town, town = T && T.active ? T.id : ""; if (!town || !E.live() || R.busy || !Object.values(I.WHERE).some(w => w.town === town)) return;
    R.busy = true; R.at = sec(); R.town = town; if (force) R.probed = -1e9;
    try { await ready(); const L = await rowsOf(town); R.n++; if (!N.on) E.GUESTS.list = []; else if (L && ctx.town && ctx.town.id === town) { E.GUESTS.list = guests(L, town, Date.now() + N.skew); rivalry(L, town); } } catch (e) { /* as it was */ } finally { R.busy = false; }
}
/** Somebody put something up against hers → she hears of it, once. What HERS was against isn't in the book any more → it's done. */
function rivalry(L, town) {
    for (const g of E.GUESTS.list) { const r = S.runs.find(x => E.ON(x) && !x.by && x.id === (g.i0.opts || {}).vs); if (r && !(r.vsd || (r.vsd = [])).includes(g.id)) { r.vsd.push(g.id); E.tellNews(r, OTHERS.across.split("{name}").join(g.name).split("{gist}").join(I.gist(g.i0))); emit("bigidea:across", { id: r.id, by: g.name, rival: g.id }); saveSoon(); } }
    for (const r of S.runs.slice()) { const vs = E.ON(r) && !r.by && r.town === town && (r.idea.opts || {}).vs; if (vs && vs[0] === "i" && !L.some(x => x && x.id === vs)) E.alone(vs); }
}
/** What she says to somebody's law: once. → { ok, say } */
export async function vote(run, yes) {
    if (S.voted.includes(run.id)) return { ok: false, say: OTHERS.once };
    const a = await post("answer", { id: run.id, yes: yes ? 1 : 0 });
    if (a.ok || a.why === "once") { S.voted.push(run.id); if (S.voted.length > 80) S.voted.shift(); saveSoon(); }
    if (a.ok) { run.yes = a.yes; run.no = a.no; emit("bigidea:side", { id: run.id, by: "player", act: yes ? "yes" : "no", side: yes ? 1 : -1, ok: true }); }
    return { ok: !!a.ok, say: a.ok ? OTHERS.counted(run.name, a.yes, a.no) : a.why === "once" ? OTHERS.once : a.why === "name" ? OTHERS.noName : OTHERS.offline };
}
export const voted = run => S.voted.includes(run.id);
export const report = async run => { const a = await post("report", { id: run.id }); if (a.ok) E.GUESTS.list = E.GUESTS.list.filter(r => r !== run); return !!a.ok; };
let t = 0;
hook("hud", dt => { if ((t -= dt) > 0) return; t = 3; const T = ctx.town; if (T && T.active && (T.id !== R.town || sec() - R.at > EVERY)) poll(); });
on("town:leave", () => { E.GUESTS.list = []; R.town = ""; });
export const relayDebug = { R, N, enroll, poll, guests };
