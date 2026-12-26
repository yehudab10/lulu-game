// features/careers/desks.js — the role's DESK (golden rule 13: the desk ASKS; the role's business is one labelled row
// among the place's own; "Not now" goes back to the menu; a real block is one plain line) + the EXAMS (plan §4.2): a
// fee (a sink, never refunded), three drawn rounds through the room's own dialog (emoji + colour, like the DMV's written
// test), pass 2 of 3, one try a real day, passing kept forever. The nurse's licence comes 2 real days later unless she
// has a reference (purpose's sem letter: false until purpose's stage 3e — guarded).
// Wraps the desk ✋ of the room the role names (police › desk, hospital › reception) when she walks in: no edit there.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, K, EXAMS, now, live, hire, startShift, endShift, blocked, why, quit, ledger, left, INDOOR, ENDINGS, adultNow, sides, sideOf, sideDue, sideLine, sideWait, rankName, pickSide, hurryReview } from "./engine.js";
import { DAY, L, RANKS, SWITCH, EXAM_RESIT, REVIEW } from "./data.js";
import * as KR from "./kollege/rules.js";
import { SAVE as UWS } from "../underworld/common.js";

const reference = () => { try { return !!(ctx.purpose && ctx.purpose.reference && ctx.purpose.reference()); } catch (e) { return false; } };

on("interior:enter", e => {
    if (!e || !live()) return;
    const rt = current();
    if (!rt || !rt.hots) return;
    for (const r of Object.values(ROLES)) {
        if (r.home.room !== e.id || !live(r.stage || 1) || (r.adult && !adultNow())) continue;
        if (r.home.when && !r.home.when()) continue;          // (a role at a SHARED room — the family's herring shop is the one-joke shop room — only in its own dressing)
        const h = rt.hots.find(x => x.id === r.home.hot);
        if (h && !h._careers) wrap(h, r);
        else if (h && h._roles && !h._roles.includes(r)) h._roles.push(r);      // (a second role at the same desk: its own row)
    }
});

// 🎬 A DESK WITH GLASS ON IT (the courthouse clerk's): the room's talk camera finds no clear side there — its two-shot
// looked along the pane (a pale slab down the middle of the picture) with the hanging CLERK OF COURT board edge-on above
// it. While this desk's conversation runs the picture is careers' own: sideways, from the open end of the counter IN the
// pane's plane (the glass is a hairline, the board is above the frame); upright, from further back on her side (both of
// them fit a narrow screen; the board reads as a sign). Both are turned a little to the lens, as on a stage. A post-step
// after the room's cameras (a `hud` hook, like the clerk's window shot): nothing to put back but the clerk's facing.
// (the frame: [out to the side, eye height, how far onto her side of the pane, look-at height, lens] upright / sideways —
//  upright from higher, looking down: the ceiling's light fitting stays out of the top; sideways a little onto her side of
//  the pane: the glass reads as glass, not a pale edge down the middle)
export const DESK = { shot: null, at: { courthouse: { z: -2.005 } }, up: [5.2, 3.0, 0.8, 0.65, 44], wide: [3.1, 1.5, 0.35, 0.85, 44] };
const _eye = new THREE.Vector3(), _at = new THREE.Vector3();
const wrapPi = a => Math.atan2(Math.sin(a), Math.cos(a));
hook("hud", dt => {
    const sh = DESK.shot;
    if (!sh) return;
    const rt = sh.rt, po = sh.p && sh.p.p && sh.p.p.obj, me = rt.lulu && rt.lulu.obj;
    if (rt.disposed || ctx.state !== "interior" || !po || !me) { DESK.shot = null; return; }
    const cam = (ctx.view && ctx.view.camera) || ctx.camera;
    if (!cam) return;
    const up = innerHeight > innerWidth, L = me.position, C = po.position, mx = (L.x + C.x) / 2, mz = (L.z + C.z) / 2;
    const sx = mx < 0 ? 1 : -1, hers = Math.sign(L.z - sh.z) || 1;
    const F = up ? DESK.up : DESK.wide;
    _eye.set(mx + sx * F[0], F[1], sh.z + hers * F[2]); _at.set(mx, F[3], up ? mz : sh.z);      // (sideways looking a little down: the board stays above the frame, the faces above the box)
    sh.k = Math.min(1, sh.k + dt * 2.4);
    const e = sh.k * sh.k * (3 - 2 * sh.k);
    if (e >= 1) cam.position.copy(_eye); else cam.position.lerp(_eye, e);
    cam.lookAt(_at);
    if (cam.isPerspectiveCamera) { const f = F[4]; if (Math.abs(cam.fov - f) > 0.5) { cam.fov += (f - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); } }
    // each faces the other, cheated toward the lens
    const turn = (o, to, max) => { const base = Math.atan2(to.x - o.position.x, to.z - o.position.z), lens = Math.atan2(_eye.x - o.position.x, _eye.z - o.position.z); o.rotation.y = base + Math.max(-max, Math.min(max, wrapPi(lens - base))) * e; };
    turn(me, C, 0.7); turn(po, L, 0.65);
});

/** Other features' business at a desk careers wraps (ci/scandal, roadmap 66: the mayor's secretary's own rows) — shown with
 *  the desk's role rows, before "Something else", so the person asks ONE menu (rule 13). { hot, room?, rows(rt) → [{ label,
 *  run(rt, o) }] } */
export const EXTRA = [];
function wrap(h, r) {
    const orig = h.action;
    h._careers = r.id; h._roles = [r];
    h.action = async (rt, hh) => {
        if (!live(r.stage || 1)) return orig(rt, hh);
        const o = { person: h.who ? rt.byId[h.who] : null, emoji: r.icon, color: r.color };
        const cfg = DESK.at[rt.def && rt.def.id], po = o.person && o.person.p && o.person.p.obj;
        const shot = cfg && po && !DESK.shot ? (DESK.shot = { rt, p: o.person, z: cfg.z, k: 0, ry: po.rotation.y }) : null;
        try { return await desk(rt, hh, o); }
        finally { if (shot) { if (DESK.shot === shot) DESK.shot = null; try { if (!rt.disposed) po.rotation.y = shot.ry; } catch (e) { /* */ } } }
    };
    async function desk(rt, hh, o) {
        for (let n = 0; n < 8; n++) {
            // one row per role this desk hires for (the first is the desk's own; another shows once it is hers, or in reach)
            const rows = h._roles.filter((x, k) => live(x.stage || 1) && (k === 0 || S().roles[x.id] || inReach(x)));
            const label = x => { const rec = S().roles[x.id], sh = S().shift; return !rec ? x.L.row : sh && sh.role === x.id ? `${x.icon} End my shift` : sideDue(x.id, rec) ? sides(x.id).L.row : x.L.rowHeld(sideTag(x.id, rec)); };
            const held = rows.find(x => S().roles[x.id]) || r;
            const ex = EXTRA.filter(x => x.hot === h.id && (!x.room || x.room === (rt.def && rt.def.id))).flatMap(x => { try { return x.rows(rt) || []; } catch (e) { return []; } });
            const i = await rt.choose(r.home.who, greet(held), [...rows.map(label), ...ex.map(x => x.label), "💬 Something else", "Not now"], o);
            if (i >= 0 && i < rows.length) { if (await business(rt, rows[i], Object.assign({}, o, { emoji: rows[i].icon, color: rows[i].color }))) continue; return; }
            if (i >= rows.length && i < rows.length + ex.length) return ex[i - rows.length].run(rt, o);
            if (i === rows.length + ex.length) return orig(rt, hh);
            return;
        }
    };
}
/** A role that asks for another career first (the bench: a Name Partner at the bar) is only OFFERED once that's true —
 *  the rest of its gates are said at the desk, one plain line each. */
function inReach(r) {
    const need = r.need || {}, s = S();
    if (need.sessions && !s.roles.bt && !(s.school && s.school.certs && s.school.certs.abaCert)) return false;      // (the BCBA: only someone already in the field is offered the exam)
    if (need.lawyerRank) {
        // (a degree can stand in for a rank: with the Kollege's Night Law the bench takes a Partner — `need.lawyerRankWith`)
        const W = need.lawyerRankWith, min = W && s.school && s.school.certs && s.school.certs[W.cert] ? W.rank : need.lawyerRank;
        const a = s.roles.lawyer, p = s.past.lawyer;
        if (!((a && a.rank >= min) || (p && p.rank >= min))) return false;
    }
    return true;
}
/** The Fixer's dirty jobs she has done (underworld's own count) and the street's heat — the family's way in. */
export const uwJobs = () => (K.force.uwJobs != null ? K.force.uwJobs : (UWS && UWS.stats && UWS.stats.uwJobs) | 0);
const heatNow = () => (K.force.heat != null ? K.force.heat : (ctx.underworld && ctx.underworld.heat) || 0);
/** A connection (the advisor's way in, plan §6.6): power rung ≥ 3, OR a react favour to call in, OR purpose's reference
 *  letter with a clerk rank ≥ 3 (now or before). `K.force.conn` for tests. */
function connected() {
    if (K.force.conn != null) return !!K.force.conn;
    if (rungNow() >= 3) return true;
    try { if (ctx.react && ctx.react.favours && ctx.react.favours().length) return true; } catch (e) { /* */ }
    const s = S(), ck = Math.max((s.roles.clerk && s.roles.clerk.rank) || 0, (s.past.clerk && s.past.clerk.rank) || 0);
    return reference() && ck >= 3;
}
const rungNow = () => { try { return (ctx.power && ctx.power.rung) | 0; } catch (e) { return 0; } };      // (a number, not a call: called, it was always 0 and nobody could ever be a judge)
function greet(r) {
    const rec = S().roles[r.id];
    if (!rec && r.L.greet) return r.L.greet;
    if (!rec) return r.id === "cop" ? "Precinct. What can I do for you?" : "Hi! Sign in, take a number. Unless you're here to work?";
    const rk = r.ranks[rec.rank - 1];
    return sideLine(r.id, "welcome", rec)(`${rk.title ? rk.title + " " : ""}Lulu`, rankName(r.id, rec));
}
/** The desk row's rank (with her side: "Associate · Defence"; the DA's titles say it themselves). */
function sideTag(id, rec) { const b = sideOf(id, rec); return rankName(id, rec) + (b === "def" ? ` · ${sides(id).def.name}` : ""); }
/** THE SIDE (plan §6.2): picked once from the role's `sides.from` rank, calmly, at the desk; switching again is free,
 *  once a week (`sides.every`). → true = back to the desk's menu. */
async function chooseSide(rt, r, o, who) {
    const sd = sides(r.id), rec = S().roles[r.id], Ls = sd.L;
    const i = await rt.choose(who, Ls.offer, [Ls.opts.def, Ls.opts.da, "Not now"], o);
    if (i !== 0 && i !== 1) return true;
    const b = i === 0 ? "def" : "da";
    if (pickSide(r.id, b)) await rt.say(who, Ls.picked[b], o);
    return !!rec;
}
async function switchSide(rt, r, o, who) {
    const sd = sides(r.id), rec = S().roles[r.id], Ls = sd.L, wait = sideWait(r.id, rec);
    if (wait > 0) { await rt.say(who, Ls.soon(Math.max(0, Math.floor((now() - rec.branchAt) / DAY)), wait), o); return true; }
    const to = sideOf(r.id, rec) === "da" ? "def" : "da";
    const i = await rt.choose(who, Ls.ask[to], [Ls.yes, Ls.no], o);
    if (i === 0 && pickSide(r.id, to)) await rt.say(who, Ls.switched, o);
    return true;
}

/** The role's business at its desk. → true = back to the desk's menu. */
async function business(rt, r, o) {
    const s = S(), rec = s.roles[r.id], who = (o && o.name) || r.home.who;
    if (rec) {
        const sh = s.shift;
        if (sh && sh.role === r.id) {
            const i = await rt.choose(who, sh.back ? "All done? Clock out here." : `${sh.res.length} of ${sh.calls.length} ${r.L.unit || "calls"} done. Clock out now? You're paid for what's done.`, ["🏁 Clock out", "Not now"], o);
            if (i === 0) { endShift(sh.back ? "done" : "walked"); return false; }
            return true;
        }
        if (ENDINGS[r.id] && await ENDINGS[r.id](rt, r, rec, o)) return true;
        if (sideDue(r.id, rec)) return chooseSide(rt, r, o, who);
        const side = sideOf(r.id, rec);
        const rk = rankName(r.id, rec) + (side === "def" ? ", for the defense" : ""), nx = RANKS[rec.rank];
        const wait = R.reviewWait(rec, now());
        const status = `${rk}. ${wait ? L.review(wait) : nx ? `${Math.max(0, nx.sp - rec.sp)} more ${+(Math.max(0, nx.sp - rec.sp)) === 1 ? "point" : "points"} to ${rankName(r.id, rec, rec.rank + 1)}.` : "Top of the ladder."} Shifts left today: ${left(r.id)}.`;
        const opts = ["▶️ Start my shift", "🎒 Quit the job", "Not now"];
        if (wait) opts.splice(2, 0, L.reviewRow(REVIEW.fee));      // (the crooked way to an early review — ci/limits)
        if (side) opts.splice(1, 0, sides(r.id).L.switchRow);
        let i = await rt.choose(who, status, opts, o);
        if (side) { if (i === 1) return switchSide(rt, r, o, who); if (i > 1) i--; }
        if (i === 0) {
            const b = blocked(r.id);
            if (b) { await rt.say(who, why(b, r.id) || L.busy, o); return true; }
            if (!startShift(r.id)) return true;
            if (r.indoor && INDOOR[r.id]) await INDOOR[r.id](rt, r, o);
            return false;
        }
        if (wait && i === 2) {
            const res = hurryReview(r.id, n => rt.pay(n));
            await rt.say(who, res === "ok" ? L.reviewOk : res === "caught" ? `${L.reviewCaught} −${REVIEW.fine} 💰` : res === "poor" ? L.poor(REVIEW.fee) : "Not now.", o);
            return res !== "ok";
        }
        if (i === 1) {
            const j = await rt.choose(who, r.L.quitAsk || "Quit? Come back within 30 days and you start one rank lower.", [r.L.quitYes || "🎒 Yes, I quit", "Not now"], o);
            if (j === 0) { quit(r.id); await rt.say(who, r.L.quitSaid || "Okay. The door's open if you want to come back.", o); return false; }
        }
        return true;
    }
    // ── not hers yet: the gates, one plain line each ──
    // (what she must HAVE first is said before what she must give up: nobody quits the bar to find she was two wins short)
    const need = r.need || {};
    if (need.adult && !adultNow()) { await rt.say(who, r.L.needAdult, o); return true; }
    if (need.conn && !connected()) { await rt.say(who, r.L.needConn, o); return true; }
    if (need.cert) R.grandfather(s);      // (whoever held the job before the school asked for it: the desk still knows her)
    if (need.cert && (!need.certSw || SWITCH[need.certSw]) && !KR.hasDegree(s.school, need.cert)) { await rt.say(who, r.L.needCert, o); return true; }
    if (need.sessions && ((s.n && s.n.btSessions) | 0) < need.sessions) { await rt.say(who, r.L.needSessions((s.n && s.n.btSessions) | 0), o); return true; }
    if (need.lawyerRank && !inReach(r)) { await rt.say(who, r.L.needLawyer, o); return true; }
    if (need.wins && ((s.n && s.n.lawWins) | 0) < need.wins) { await rt.say(who, r.L.needWins((s.n && s.n.lawWins) | 0), o); return true; }
    if (need.rung && (K.force.rung != null ? K.force.rung : rungNow()) < need.rung) { await rt.say(who, r.L.needRung, o); return true; }
    // (rising by deeds — the family: the Fixer's jobs done, and the street not too hot)
    if (need.uwJobs) { const n = uwJobs(); if (n < need.uwJobs) { await rt.say(who, r.L.needJobs(n), o); return true; } }
    if (need.heatMax != null && heatNow() >= need.heatMax) { await rt.say(who, r.L.needCool, o); return true; }
    const t = now(), nope = R.canJoin(s, r.id, t);
    if (nope) {
        const line = nope.why === "fired" ? L.fired(nope.n) : nope.why === "max" ? L.maxRoles : nope.why === "office" ? L.office : nope.why === "conflict" ? L.conflict(nope.a, nope.b) : "";
        if (line) { await rt.say(who, line, o); return true; }
    }
    if (need.warrant === false && ctx.law && ((ctx.law.warrants && ctx.law.warrants.length) || ctx.law.wanted > 0 || ctx.law.fugitive)) { await rt.say(who, r.L.warrant, o); return true; }
    if (need.notorietyMax != null && ctx.memory && ctx.memory.notoriety) {
        let lv = 0; try { lv = ctx.memory.notoriety().level | 0; } catch (e) { /* */ }
        if (lv > need.notorietyMax) { await rt.say(who, r.L.notoriety, o); return true; }
    }
    if (need.convictedDays && s.conv && t - s.conv < need.convictedDays * DAY) { await rt.say(who, r.L.convicted(Math.floor((t - s.conv) / DAY)), o); return true; }
    if (r.refuse && r.refuse()) { await rt.say(who, r.L.refused, o); return true; }      // (the world's own no: the family after she talked — family.js)
    const ex = s.exams[r.exam || r.id];
    if (ex) return licence(rt, r, o, ex);
    if (r.examPlay && EXAMS[r.examPlay] && EXAMS[r.examPlay].pending && EXAMS[r.examPlay].pending()) { await rt.say(who, r.examLines.courseBooked, o); try { if (ctx.parking && ctx.parking.mark) ctx.parking.mark(); } catch (e) { /* */ } return true; }
    // (a resit the same real day: no wall — the proctor stays late for his fee, every time: EXAM_RESIT, ci/limits)
    const resit = R.triedToday(s, r.exam || r.id, t), rfee = resit ? Math.max(r.examFee | 0, EXAM_RESIT) : 0;
    // (feeOnce: the fee is paid at the first sitting — s.n.<exam>Fee — and never again; a same-day resit still pays the proctor)
    const feeKey = (r.exam || r.id) + "Fee", paid = !resit && !!r.feeOnce && ((s.n && s.n[feeKey]) | 0) > 0;
    const i = await rt.choose(who, resit ? L.resit(rfee) : paid ? r.L.pitchAgain || r.L.pitch : r.L.pitch, [resit ? `✅ Sit it again today · ${rfee} 💰` : paid ? "✅ Sit it again · paid" : !r.examFee && r.L.examRow ? r.L.examRow : `✅ Take the test · ${r.examFee} 💰`, "Not now"], o);
    if (i !== 0) return true;
    if (resit) { if (!rt.pay(rfee)) { await rt.say(who, L.poor(rfee), o); return true; } }
    else if (!paid && r.examFee) { if (!rt.pay(r.examFee)) { await rt.say(who, L.poor(r.examFee), o); return true; } if (r.feeOnce) { s.n = s.n || {}; s.n[feeKey] = 1; } }
    s.tries[r.exam || r.id] = R.dayKeyOf(t);
    // (a PLAYED exam — the academy's parking course: booked here, driven out there; academy.js says how it went)
    if (r.examPlay && EXAMS[r.examPlay] && !K.force.exam) return EXAMS[r.examPlay].book(rt, r, o);
    const ok = await exam(rt, r, o);
    if (!ok) { await rt.say(who, r.examLines.fail, o); return false; }
    s.exams[r.exam || r.id] = { at: t, ready: t + (r.licenceWait || 0) * DAY };
    return licence(rt, r, o, s.exams[r.exam || r.id]);
}
/** The exam passed: hired now, or the licence's wait (a reference skips it). */
async function licence(rt, r, o, ex) {
    const t = now(), who = (o && o.name) || r.home.who;
    // (a phone's clock put back since the exam: never a longer wait than the job has, and none at a job without one — its desk has no words for it and said nothing at all)
    ex.ready = Math.min(ex.ready, t + (r.licenceWait || 0) * DAY);
    if (ex.ready > t && !reference()) { await rt.say(who, r.L.wait(Math.ceil((ex.ready - t) / DAY)), o); return false; }
    if (ex.ready > t) { ex.ready = t; await rt.say(who, r.L.refSkip, o); }
    if (!hire(r.id)) return true;
    await rt.say(who, r.L.hired, o);
    return false;
}

/** Three drawn rounds (seeded by the day: a retry tomorrow asks other questions). → passed? */
export async function exam(rt, r, o = null) {
    // (the examiner is the desk's own person: her face in the box + the two-shot, not a clipboard icon)
    const EX = emoji => (o && o.person ? { person: o.person, emoji: r.icon, color: r.color } : { emoji, color: r.color });
    const L2 = r.examLines, day = R.dayKeyOf(now()), d = R.rng([...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) ^ r.id.length);
    const pool = r.examRounds.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    await rt.say(`📝 ${r.examName}`, L2.intro, EX("📝"));
    let right = 0;
    for (const q of pool.slice(0, 3)) {
        const order = q.a.map((_, k) => k);
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        // (the right answer is not the one the cursor starts on, two times in three)
        if (q.a[order[0]][1] && d() < 0.67) { const j = 1 + Math.floor(d() * (order.length - 1)); [order[0], order[j]] = [order[j], order[0]]; }
        const f = K.force.exam;
        const pick = f === "pass" ? order.findIndex(k => q.a[k][1]) : f === "fail" ? order.findIndex(k => !q.a[k][1])
            : await rt.choose(`📝 ${r.examName}`, q.q, order.map(k => q.a[k][0]), EX("📝"));
        const ok = pick >= 0 && !!q.a[order[pick]] && !!q.a[order[pick]][1];
        if (ok) right++;
        if (!f) await rt.say(`📝 ${r.examName}`, (ok ? L2.right : L2.wrong)[Math.floor(d() * 3)], EX(ok ? "✅" : "❌"));
    }
    const pass = right >= (r.examPass || 2);
    K.log.push({ ev: "exam", role: r.id, right, pass, at: now() });
    if (pass && !K.force.exam) await rt.say(`📝 ${r.examName}`, L2.pass, EX("🎓"));
    return pass;
}
export const deskDebug = { rung: () => rungNow(), connected: () => connected(), business, licence, ledger };
export { business };
