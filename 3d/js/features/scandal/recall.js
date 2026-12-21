// features/scandal/recall.js — 📜 THE PLAYER MAYOR'S RECALL, the game's side (careers plan §6.7; ci/scandal part 2).
// The relay's /civic/recall is LIVE (server/civic.mjs: a voter of the election she won signs; enough → she's out, why
// "recalled", the NPC deputy governs). Nothing here changes the relay. data.js › RECALL is the client's kill switch.
//
//  THE MAYOR'S GAME (a player mayor on the shared ballot, a story about her running): a room note `rc:<town>`
//    { t: term, n: her name, h: the headline, s: said sorry, a: made it right } in her town's room, renewed while it runs;
//    she hears it coming from her own secretary (features/secretary) or from Yenta; her 🗞️ row says it and keeps the way
//    back (say sorry / make it right — scandal/index.js › way); once the story fades the note says `x: 1` (over).
//    While it runs her game asks the relay (civic.refresh) every few minutes: out of office on the relay → careers'
//    remove("recalled") and the deputy says so in a text.
//  A VOTER'S GAME (the note heard in that town): she voted in the election that mayor won (careers:election's vote,
//    recorded here) → ONE 📱 notice row "Recall Mayor …?" → ✍️ sign → civic.recall(town). The relay is the judge of who
//    may sign; its answer is said in one line. The signer leaves the count in an open note `rcn:<town>` (anyone may update
//    it) so the mayor's row can say how many names.
//  Message cost: the mayor ≤ 3 notes an hour + 1 GET/POST pair every checkMin while a story runs; a voter 1 POST to sign +
//  1 note. Nothing from anybody else's wallet; nothing is taken from another real player but the office the vote gave.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { RECALL } from "./data.js";
import * as NETC from "../careers/civic.js";
import { C, pos } from "../careers/election.js";
import { isMayor, remove } from "../careers/mayoroffice.js";

const QP = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("recall");
if (QP === "0" || QP === "off") RECALL.on = false;
if (QP === "1") RECALL.on = true;

const L = RECALL.lines;
let SC = null;                 // the scandal module's own (S, live, herRunning) — given by index.js (no import cycle)
export const RC = { force: {}, log: [], sent: 0, lastNote: -1e12, lastCheck: -1e12, told: {} };
const log = (ev, d = {}) => { RC.log.push(Object.assign({ ev, t: Date.now() }, d)); if (RC.log.length > 60) RC.log.shift(); };
const townName = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : "");
const nowMs = () => (RC.force.now != null ? RC.force.now : Date.now());
const st = () => { const S = SC.S; if (!S.recall || typeof S.recall !== "object") S.recall = { votes: [], pet: {}, mine: null }; const R = S.recall; if (!Array.isArray(R.votes)) R.votes = []; if (!R.pet || typeof R.pet !== "object") R.pet = {}; return R; };
export const on_ = () => !!(RECALL.on && SC && SC.live() && !(ctx.region && ctx.region.abroad));
const mem = () => (ctx.mp && ctx.mp.note ? ctx.mp : null);
const keyOf = town => `rc:${town}`, countKey = town => `rcn:${town}`;

// ── who voted where (careers' vote event; the relay checks it again when she signs) ──
on("careers:election", e => {
    if (!SC || !e || e.phase !== "vote" || !e.town) return;
    const R = st();
    R.votes = R.votes.filter(v => !(v.town === e.town && v.term === e.term)).concat([{ town: e.town, term: e.term | 0 }]).slice(-8);
    saveSoon();
});
/** Did she vote in `town`'s election of term `term`? (her own record; careers' last ballot as a fallback) */
export function votedIn(town, term) {
    if (!SC) return false;
    if (st().votes.some(v => v.town === town && v.term === term)) return true;
    try { const b = C().ballot; return !!(b && b.term === term && !st().votes.some(v => v.term === term)); } catch (e) { return false; }
}

// ── THE MAYOR'S SIDE ──
/** The town she governs on the shared ballot (the relay agrees she holds it), or null. */
function myOffice() {
    try {
        const c = C(), p = pos();
        if (!c.office || c.office.term !== p.term || !isMayor(c.office.town) || !NETC.live(c.office.town)) return null;
        return { town: c.office.town, term: p.term };
    } catch (e) { return null; }
}
const myName = town => { try { const s = NETC.NET.st[town]; return String((s && s.j && s.j.mayor && s.j.mayor.name) || (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu").slice(0, 24); } catch (e) { return "Lulu"; } };
/** Her story that a recall would be about (the newest running one about her), or null. */
const herStory = () => (SC.herRunning().slice(-1)[0] || null);
function tellHer(town) {
    const sec = ctx.secretary && ctx.secretary.mine ? ctx.secretary.mine() : null;
    const msg = sec ? L.secTold(sec.name, townName(town)) : L.yentaTold(townName(town));
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: sec ? sec.name : "Yenta Kvetchman", emoji: sec ? "🗂️" : "📰", color: "#37474F", msg, thread: sec ? "secretary" : "kvetchman", dur: 5 }); } catch (e) { /* */ }
    log("told", { town, by: sec ? "secretary" : "yenta" });
}
/** Every few seconds (index.js's tick): put / renew / close the note, ask the relay whether she's still in office. */
export function tick() {
    if (!on_()) return;
    const off = myOffice(), R = st();
    if (!off) { R.mine = null; return; }
    confirm(off);
    const s = herStory(), m = mem(), t = nowMs();
    const inTown = !!(ctx.town && ctx.town.active && ctx.town.id === off.town);
    if (s) {
        const d = { t: off.term, n: myName(off.town), h: String(s.head || "").slice(0, 120), s: s.back != null ? 1 : 0, a: s.amend ? 1 : 0 };
        const changed = !R.mine || R.mine.id !== s.id || R.mine.s !== d.s || R.mine.a !== d.a;
        if (!R.mine || R.mine.id !== s.id) { R.mine = { id: s.id, town: off.town, term: off.term, s: 0, a: 0 }; if (!RC.told[s.id]) { RC.told[s.id] = 1; tellHer(off.town); } saveSoon(); }
        if (m && inTown && (changed || t - RC.lastNote > RECALL.renewMin * 60000)) {
            RC.lastNote = t; R.mine.s = d.s; R.mine.a = d.a; RC.sent++;
            m.note(keyOf(off.town), d, 1800000).then(r => log("note", { ok: !!(r && r.ok) }));
        }
        if (t - RC.lastCheck > RECALL.checkMin * 60000) { RC.lastCheck = t; check(off); }
    } else if (R.mine) {
        if (m && inTown) { m.note(keyOf(off.town), { t: off.term, x: 1 }, 1800000); RC.sent++; log("over", { town: off.town }); }
        R.mine = null; saveSoon();
    }
}
/** The relay said she holds this office (once is enough): only then can it later say she's out. */
function confirm(off) {
    const me = NETC.NET.me[off.town], k = `${off.town}:${off.term}`;
    if (me && me.j && me.j.mayor && me.term === off.term && st().confirmed !== k) { st().confirmed = k; saveSoon(); }
}
/** Is she still in office on the relay? Out → careers' remove("recalled"); the deputy (or her secretary) says it. Only
 *  for an office the relay confirmed before (a relay that never gave it to her is not a recall — never guess). */
export async function check(off = myOffice()) {
    if (!off) return false;
    confirm(off);
    await NETC.refresh(off.town, true);
    const me = NETC.NET.me[off.town], s = NETC.NET.st[off.town];
    if (!me || !me.j || me.term !== off.term || !s || !s.j || s.j.term !== off.term) return false;
    if (me.j.mayor || s.j.mayor) { confirm(off); return false; }      // (still hers — or someone's: never guess)
    if (st().confirmed !== `${off.town}:${off.term}`) return false;
    log("recalled", { town: off.town, term: off.term });
    remove("recalled");
    const sec = ctx.secretary && ctx.secretary.mine ? ctx.secretary.mine() : null;
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: L.deputy, emoji: "🏛️", color: "#1565C0", msg: L.deputyTold(L.deputy, townName(off.town)) + (sec ? ` ${sec.name} says she'll keep your calendar anyway.` : ""), thread: "deputy", dur: 6 }); } catch (e) { /* */ }
    st().mine = null; saveSoon();
    emit("scandal:recall", { a: "recalled", town: off.town, mine: true });
    return true;
}
/** Her 🗞️ row's lines while a petition is about her (scandal/index.js render). */
export function herLines() {
    if (!on_()) return [];
    const R = st();
    if (!R.mine) return [];
    const n = countNow(R.mine.town, R.mine.term);
    return [L.herRow(townName(R.mine.town)) + (n ? " " + L.names(n) : ""), L.herWay];
}
function countNow(town, term) {
    const m = mem(); if (!m || !m.notes) return 0;
    try { const x = m.notes().get(countKey(town)); return x && x.d && x.d.t === term ? x.d.n | 0 : 0; } catch (e) { return 0; }
}

// ── A VOTER'S SIDE ──
on("mp:note", e => {
    if (!on_() || !e || typeof e.k !== "string" || e.mine) return;
    const town = e.k.startsWith("rc:") ? e.k.slice(3) : "";
    if (!town || !NETC.live(town) || e.left) return;
    const R = st(), d = e.d, p = pos();
    if (!d) return;                                                     // (cleared by the clock: her row keeps its keepH)
    if (d.t !== p.term) return;
    if (d.x) { if (R.pet[town] && R.pet[town].t === d.t) { R.pet[town].over = 1; saveSoon(); } return; }
    if (!votedIn(town, d.t - 1)) return;
    const was = R.pet[town];
    if (was && was.t === d.t && (was.signed || was.done)) return;
    R.pet[town] = { t: d.t, n: String(d.n || "").slice(0, 24), h: String(d.h || "").slice(0, 140), s: d.s ? 1 : 0, a: d.a ? 1 : 0, seen: nowMs(), signed: 0, count: was && was.t === d.t ? was.count : 0 };
    saveSoon();
    log("petition", { town, t: d.t });
});
/** The petitions she may sign now (her row). */
export function petitions() {
    if (!on_()) return [];
    const R = st(), p = pos(), t = nowMs(), out = [];
    for (const [town, x] of Object.entries(R.pet)) {
        if (!x || x.t !== p.term || x.done || x.over || t - x.seen > RECALL.keepH * 3600000) continue;
        out.push(Object.assign({ town }, x));
    }
    return out;
}
/** ✍️ sign → the relay → the line. */
export async function sign(town) {
    const R = st(), x = R.pet[town];
    if (!on_() || !x) return L.gone;
    const r = await NETC.recall(town);
    log("sign", { town, r: r ? (r.recalled ? "recalled" : r.ok ? r.signers : r.why) : null });
    if (!r) return L.later;
    if (!r.ok) { if (r.why === "voter") { x.done = 1; saveSoon(); return L.notVoter; } if (r.why === "none") { x.done = 1; saveSoon(); return L.gone; } return L.later; }
    x.signed = 1;
    if (r.recalled) {
        x.done = 1; saveSoon();
        try { if (ctx.react && ctx.react.did) ctx.react.did("scandal:recall", { trusted: 1 }, ["kvetchman"], "hall"); } catch (e) { /* */ }
        streetLine(town, x.n);
        emit("scandal:recall", { a: "recalled", town, mine: false });
        NETC.refresh(town, true);
        return L.tipped;
    }
    x.count = r.signers | 0; saveSoon();
    const m = mem(); if (m) m.note(countKey(town), { open: 1, t: x.t, n: x.count }, 1800000);
    emit("scandal:recall", { a: "signed", town, n: x.count });
    return L.signed(x.count);
}
/** The town talks about it (a passer-by's line while she's in that town, a played week). */
function streetLine(town, name) {
    const until = nowMs() + 7 * 86400000, line = L.street(name, L.deputy);
    try { if (ctx.react && ctx.react.addLine) ctx.react.addLine({ line, say: line, when: () => nowMs() < until && !!(ctx.town && ctx.town.active && ctx.town.id === town) }); } catch (e) { /* */ }
}
// a voter who held a petition: the relay says the office is the NPC's now → the street says it (no pop-up)
on("town:enter", e => {
    const town = e && e.town;
    if (!on_() || !town || !SC) return;
    const x = st().pet[town];
    if (!x || x.done || x.t !== pos().term) return;
    setTimeout(() => {
        const s = NETC.NET.st[town];
        if (s && s.j && s.j.term === x.t && !s.j.mayor) { x.done = 1; saveSoon(); streetLine(town, x.n); log("seenOut", { town }); }
    }, 3000);
});

/** index.js wires the scandal module's own state in (no import cycle). */
export function wire(o) { SC = o; }
export const recallDebug = { RC, RECALL, st: () => (SC ? st() : null), votedIn, tick, check, petitions, sign, herLines, myOffice: () => myOffice() };
