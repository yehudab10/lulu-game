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
import { addCoins } from "../../core/driving.js";
import { buyExtra, canPay } from "../garage/buy.js";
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
        run.miss = 0; if (a.row) { run.c = a.row.c || []; run.p = a.row.p || []; told(run, a.row); } const v = run.c.find(x => x[0] === b);
        E.beatRun(run); if (v) E.tellNews(run, UI.signed(v[1], v[2])); run.t = I.paceOf(run.idea); if (a.st !== "on" && a.st !== "stands" && run.st === "on") delete run.row;
    } finally { asking.delete(run.id); }
    E.trimRuns(); saveSoon();
};
/** What the row says about who's in it with her: her partner's name, or somebody asking to be. */
function told(run, row) {
    if (row.pn) run.pn = String(row.pn).slice(0, 24); else delete run.pn;
    const ask = row.ask && String(row.ask).slice(0, 24); if (!ask) { delete run.ask; return; } if (run.ask === ask) return;
    if (blocked().has(ask.toLowerCase())) { post("partner", { id: run.id, yes: 0 }); return; }
    run.ask = ask; saveSoon(); emit("bigidea:asks", { id: run.id, name: ask });
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "The man with the clipboard", emoji: "📋", color: "#6D4C41", msg: OTHERS.partText(ask, I.gist(run.idea)), thread: "clipboard", need: true }); } catch (e) { /* no phone */ }
}
/** She says who's in: yes = both names on it; no = it stays hers (a partner can be sent home the same way). */
export async function partner(run, yes) {
    const a = await post("partner", { id: run.id, yes: yes ? 1 : 0 }); if (!a.ok && a.why !== "nobody") return false;
    delete run.ask; if (a.ok && yes) run.pn = a.pn || ""; else delete run.pn; saveSoon(); emit("bigidea:partner", { id: run.id, yes: !!(a.ok && yes) }); return !!a.ok;
}
on("bigidea:end", e => { const r = e && E.runOf(e.id); if (r && r.row && law(r) && e.st !== "stands") { delete r.row; post("end", { id: r.id }); } });

// ── theirs ──
const blocked = () => { try { return new Set(((ctx.friends && ctx.friends.blocked) || []).map(b => String(b.n || "").toLowerCase())); } catch (e) { return new Set(); } };
/** Rows → the runs she lives with (the same outcome as on their own screens). */
export function guests(rows, town, now) {
    const no = blocked(), out = [], here = (a, b) => a.do === b.do && a.what === b.what && a.where === b.where;
    for (const row of rows || []) {
        if (!row || row.mine || S.runs.some(r => r.id === row.id) || !Array.isArray(row.i)) continue;
        const i = I.rowIdea(row); if (!i || I.onLot(i) || I.WHERE[i.where].town !== town || no.has(String(row.n || "").toLowerCase()) || S.runs.some(r => E.ON(r) && here(r.idea, i))) continue;
        const run = I.replay(row); if (!run || !E.ON(run)) continue;
        out.push(Object.assign(run, { by: "player", name: String(row.n || "").slice(0, 24) || "Somebody", foreign: 1, i0: i, w: row.w, a: [], c: [], town, age: run.st === "stands" ? Math.floor(Math.max(0, now - row.t) / HOUR / 2) : 0, pn: row.pn ? String(row.pn).slice(0, 24) : "", part: row.with ? 1 : 0, asked: row.asked ? 1 : 0, sent: Array.isArray(row.sent) ? row.sent : [], yes: row.yes | 0, no: row.no | 0, t0: row.t }));
    }
    return out.sort((a, b) => b.part - a.part || (b.yes + b.no) - (a.yes + a.no) || b.t0 - a.t0).slice(0, MAX);
}
export async function poll(force) {
    const T = ctx.town, town = T && T.active ? T.id : ""; if (!town || !E.live() || R.busy || !Object.values(I.WHERE).some(w => w.town === town)) return;
    R.busy = true; R.at = sec(); R.town = town; if (force) R.probed = -1e9;
    try { await ready(); const L = await rowsOf(town); R.n++; if (!N.on) E.GUESTS.list = []; else if (L && ctx.town && ctx.town.id === town) { for (const row of L) if (row.mine) { const r = S.runs.find(x => x.id === row.id && x.row && law(x)); if (r) told(r, row); } E.GUESTS.list = guests(L, town, Date.now() + N.skew); } } catch (e) { /* as it was */ } finally { R.busy = false; }
}
/** What she says to somebody's law: once. → { ok, say } */
export async function vote(run, yes) {
    if (S.voted.includes(run.id)) return { ok: false, say: OTHERS.once };
    const a = await post("answer", { id: run.id, yes: yes ? 1 : 0 });
    if (a.ok || a.why === "once") { S.voted.push(run.id); if (S.voted.length > 80) S.voted.shift(); saveSoon(); }
    if (a.ok) { run.yes = a.yes; run.no = a.no; emit("bigidea:side", { id: run.id, by: "player", act: yes ? "yes" : "no", side: yes ? 1 : -1, ok: true }); }
    return { ok: !!a.ok, say: a.ok ? OTHERS.counted(run.name, a.yes, a.no) : a.why === "once" ? OTHERS.once : a.why === "name" ? OTHERS.noName : OTHERS.offline };
}
/** "Can I go in on it with you?" → { ok, say } */
export async function join(run) {
    const a = await post("join", { id: run.id }); if (a.ok) run.asked = 1; else if (a.why === "gone") E.GUESTS.list = E.GUESTS.list.filter(r => r !== run);
    if (a.ok) emit("bigidea:side", { id: run.id, by: "player", act: "join", side: 1, ok: true }); return { ok: !!a.ok, say: a.ok ? OTHERS.asked : OTHERS.noJoin[a.why === "yours" ? "once" : a.why] || OTHERS.noJoin.off };
}
export async function leave(run) { const a = await post("join", { id: run.id, off: 1 }); if (a.ok) { run.part = 0; run.asked = 1; run.pn = ""; } return !!a.ok; }
/** What a partner can do about one of them right now. (The one who started it is who they're dealing with: her world, not the partner's.) */
export const helpsOf = (run, who) => (run.part && !run.sent.some(x => x[1] === who) ? I.helps(run, who, E.worldOf(run)) : []);
/** She does it: her own coins, counted on the next beat, everybody's the same. → { ok, say } */
export async function help(run, who, act) {
    if (run.sent.some(x => x[1] === who)) return { ok: false, say: OTHERS.sentOnce };
    const A = helpsOf(run, who).find(a => a.id === act); if (!A) return { ok: false, say: OTHERS.sentNo.split(". ")[0] + "." };
    if (A.cost && (!canPay(A.cost) || !buyExtra("idea", "help:" + who, A.cost).ok)) return { ok: false, say: UI.broke };
    run.sent.push([run.b + 1, who, act, 0]); const a = await post("help", { id: run.id, who, act });
    if (!a.ok) { run.sent = run.sent.filter(x => x[1] !== who); if (A.cost) addCoins(A.cost, "refund"); saveSoon(); return { ok: false, say: a.why === "over" ? (A.cost ? OTHERS.sentNo : OTHERS.sentNo.split(". ")[0] + ".") : a.why === "once" ? OTHERS.sentOnce : OTHERS.offline }; }
    run.sent = a.sent || run.sent; saveSoon(); emit("bigidea:help", { id: run.id, who, act, cost: A.cost }); return { ok: true, say: OTHERS.sent[act] };
}
// she has one of her own up against another player's: it counts there as more than a no (once: the relay checks that it really is)
function pushBack(run) { const vs = run && !run.by && (run.idea.opts || {}).vs, x = vs && E.GUESTS.list.find(r => r.id === vs); if (x && run.row) post("answer", { id: vs, yes: 0, vs: run.id }).then(a => { if (a.ok) { x.yes = a.yes; x.no = a.no; if (!S.voted.includes(vs)) S.voted.push(vs); saveSoon(); emit("bigidea:vs", { id: vs, by: run.id }); } }); }
on("bigidea:shared", e => pushBack(E.runOf(e.id)));
export const voted = run => S.voted.includes(run.id);
export const report = async run => { const a = await post("report", { id: run.id }); if (a.ok) E.GUESTS.list = E.GUESTS.list.filter(r => r !== run); return !!a.ok; };
let t = 0;
hook("hud", dt => { if ((t -= dt) > 0) return; t = 3; const T = ctx.town; if (T && T.active && (T.id !== R.town || sec() - R.at > EVERY)) poll(); });
on("town:leave", () => { E.GUESTS.list = []; R.town = ""; });
export const relayDebug = { R, N, enroll, poll, guests };
