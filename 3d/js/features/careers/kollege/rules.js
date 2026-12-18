// features/careers/kollege/rules.js — 🎓 the PURE rules of BROOKLYN KOLLEGE (roadmap 69): what she's enrolled in, which
// class is next, how many she may sit a real day, what a class's grade does, when a programme is finished. No ctx, no
// three, no clock of its own (every function takes `now`): Node tests it (scripts/tests3d/careersrules.js).
// Golden rule 5: tuition is a SINK and a class never pays — nothing in here hands out a coin.
import { PROGRAMMES, CLASSES, PER_DAY, PASS } from "./data.js";

const dayKeyOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const num = (x, d = 0) => (typeof x === "number" && isFinite(x) ? x : d);

/** A fresh / cleaned transcript (f.careers.school). A broken save = not enrolled anywhere. */
export function cleanSchool(raw) {
    // (grand: a degree she's treated as having because she held the job BEFORE the school asked for it — careers/rules.js ›
    //  grandfather; it opens the job's desk, nothing else: no diploma, no "way up" given away)
    const S = { v: 1, enrolled: {}, done: {}, tries: {}, day: "", n: 0, certs: {}, walk: "", last: {}, grand: {} };
    if (!raw || typeof raw !== "object" || raw.v !== 1) return S;
    for (const [id, at] of Object.entries(raw.enrolled || {})) if (PROGRAMMES[id]) S.enrolled[id] = num(at);
    for (const [id, d] of Object.entries(raw.done || {})) if (CLASSES[id] && d && typeof d === "object") S.done[id] = { at: num(d.at), grade: ["A", "B"].includes(d.grade) ? d.grade : "B" };
    for (const [id, k] of Object.entries(raw.tries || {})) if (CLASSES[id] && typeof k === "string") S.tries[id] = k;
    for (const [id, at] of Object.entries(raw.certs || {})) if (PROGRAMMES[id]) S.certs[id] = num(at);
    for (const [id, k] of Object.entries(raw.last || {})) if (PROGRAMMES[id] && typeof k === "string") S.last[id] = k;
    for (const [id, at] of Object.entries(raw.grand || {})) if (PROGRAMMES[id]) S.grand[id] = num(at);
    S.day = typeof raw.day === "string" ? raw.day : "";
    S.walk = typeof raw.walk === "string" && PROGRAMMES[raw.walk] && S.certs[raw.walk] ? raw.walk : "";       // (a graduation she hasn't walked at yet)
    S.n = Math.max(0, Math.min(PER_DAY, num(raw.n) | 0));
    return S;
}
/** Classes sat today (a new real day starts at 0). */
export const satToday = (S, now) => (S.day === dayKeyOf(now) ? S.n : 0);
/** Does she have what a job's desk asks for: the degree, or the job from before the school asked for it? */
export const hasDegree = (S, prog) => !!(S && (S.certs[prog] || (S.grand && S.grand[prog])));
/** Why she can't enrol in `prog` now (a key), or null. has(cert) = a programme she finished; held(role, rank) = a career. */
export function canEnrol(S, prog, coins, held = () => false) {
    const P = PROGRAMMES[prog];
    if (!P) return "none";
    if (S.certs[prog]) return "done";
    if (S.enrolled[prog]) return "enrolled";
    if (P.needs && P.needs.cert && !S.certs[P.needs.cert]) return "needsCert";
    if (P.needs && P.needs.role && !held(P.needs.role, P.needs.rank || 1)) return "needsRole";
    if ((coins | 0) < P.tuition) return "poor";
    return null;
}
export function enrol(S, prog, now) { S.enrolled[prog] = now; return S; }
/** Her next class in `prog` (the first not passed), or null (all passed / not enrolled). */
export function nextClass(S, prog) {
    const P = PROGRAMMES[prog];
    if (!P || !S.enrolled[prog] || S.certs[prog]) return null;
    return P.classes.find(c => !S.done[c]) || null;
}
/** Every programme she's in the middle of, with its next class: [{ prog, cls, done, of }]. */
export function timetable(S) {
    return Object.keys(S.enrolled).filter(p => !S.certs[p]).map(p => ({ prog: p, cls: nextClass(S, p), done: PROGRAMMES[p].classes.filter(c => S.done[c]).length, of: PROGRAMMES[p].classes.length })).filter(r => r.cls);
}
/** Why she can't sit class `cls` now, or null: "enrol" · "done" · "day" (PER_DAY today) · "tried" (she didn't pass it today). */
export function canAttend(S, cls, now) {
    const C = CLASSES[cls];
    if (!C || !S.enrolled[C.prog]) return "enrol";
    if (S.done[cls]) return "done";
    if (nextClass(S, C.prog) !== cls) return "order";
    if (S.tries[cls] === dayKeyOf(now)) return "tried";
    if (PROGRAMMES[C.prog].perDay && S.last[C.prog] === dayKeyOf(now)) return "day";      // (an evening programme: one class a real day)
    if (satToday(S, now) >= PER_DAY) return "day";
    return null;
}
/** The grade for `right` of 3: A (all) · B (the pass mark) · null (see me). */
export const gradeOf = right => (right >= 3 ? "A" : right >= PASS ? "B" : null);
/** A class sat: counted against the day; passed → on the transcript; the last one → the certificate.
 *  → { grade, pass, graduated: prog | null } */
export function record(S, cls, right, now) {
    const C = CLASSES[cls], k = dayKeyOf(now);
    if (S.day !== k) { S.day = k; S.n = 0; }
    S.n = Math.min(PER_DAY, S.n + 1);
    S.last[C.prog] = k;
    const grade = gradeOf(right);
    if (!grade) { S.tries[cls] = k; return { grade: null, pass: false, graduated: null }; }
    delete S.tries[cls];
    S.done[cls] = { at: now, grade };
    const P = PROGRAMMES[C.prog];
    let graduated = null;
    if (P.classes.every(c => S.done[c]) && !S.certs[C.prog]) { S.certs[C.prog] = now; S.walk = C.prog; graduated = C.prog; }
    return { grade, pass: true, graduated };
}
/** Her average over a programme's passed classes, as the Registrar would say it. */
export function average(S, prog) {
    const g = PROGRAMMES[prog].classes.map(c => S.done[c]).filter(Boolean);
    if (!g.length) return "";
    const a = g.filter(x => x.grade === "A").length;
    return a === g.length ? "A" : a * 2 >= g.length ? "A−" : a ? "B+" : "B";
}
export { dayKeyOf };
