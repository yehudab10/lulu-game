// features/iltrouble/rules.js — 🚓 the station's arithmetic, PURE (Node imports it: scripts/tests3d/iltroublerules.js).
//   kindOf(what)      which of the station's subjects a caller's words belong to (the questions + the judge's points follow it)
//   weary             how tired they are of her: up when she is brought in / slips out / lets a friend down, down when she does right
//                     by them, and by itself with time. At the end of it stands the airline (the LAST resort, never the first).
//   the hearing       the judge's mood × how she argues × the weak spot of the judge's own point × did she get a word in
import { TUNE, MOODS, POINTS, STYLES } from "./data.js";

const KINDS = [
    ["beach", /chair|beach|sand|towel|row a/i], ["stand", /falafel|stand|food|pickle|hummus|menu/i], ["building", /floor|building|flat|apartment|roof|contractor/i],
    ["paper", /stamp|form|paper|office|window|forg/i], ["road", /car|drive|driving|road|speed|honk|park|scooter|tram|camel|sherut/i],
    ["bump", /bump|push|roll|ran into|running into|knock|slid|fight|hit|bonk/i], ["spy", /spy|sign|recipe|steal|stole|theft|burgl|robb/i],
];
/** The subject of a case: the caller's own `kind` when it's one of ours, else read from the words, else "any". */
export function kindOf(what, kind = "") {
    if (POINTS[kind]) return kind;
    for (const [k, rx] of KINDS) if (rx.test(String(what || ""))) return k;
    return "any";
}
/** A fine somebody can talk about: a caller's cost inside [min, max] (a caller that says nothing: `cost`). */
export const fineOf = c => Math.round(Math.max(TUNE.fine.min, Math.min(TUNE.fine.max, Number.isFinite(+c) && +c > 0 ? +c : TUNE.fine.cost)));

/** How tired they are of her now: w points at time t, one gone every `fade` ms. */
export const wearyNow = (w, t, now) => Math.max(0, (w || 0) - Math.max(0, now - (t || now)) / TUNE.weary.fade);
export const wearyAdd = (w, t, now, why) => Math.max(0, Math.min(TUNE.weary.max, wearyNow(w, t, now) + (TUNE.weary[why] || 0)));
/** 0 = a guest · 1 = a regular · 2 = "the judge asked about you" · 3 = the airline is on the phone. */
export const stageOf = w => (w >= TUNE.weary.plane ? 3 : w >= TUNE.weary.warn ? 2 : w >= TUNE.weary.known ? 1 : 0);

// ── the hearing ──
/** Three points for this case: its own first, then the general ones, never one of the last hearing's (`last`: ids). */
export function pointsFor(kind, last = [], rnd = Math.random) {
    const own = (POINTS[kind] || []).slice(), any = POINTS.any.slice();
    const take = (list, n, out) => { const fresh = list.filter(p => !last.includes(p.id)), rest = list.filter(p => last.includes(p.id)); for (const src of [fresh, rest]) while (src.length && n > 0) { out.push(src.splice(Math.floor(rnd() * src.length), 1)[0]); n--; } return out; };
    const out = kind === "any" ? [] : take(own, 2, []);
    return take(any, 3 - out.length, out);
}
/** One answer. a: { mood, style, point, used: [styles already used today], worn: [styles used last time], fact } · gap: "in" (she got it in while the judge
 *  took a breath) | "over" (talked over the judge) | "late". → { n, why: [..] } */
export function score(a, gap = "late") {
    const why = [], M = MOODS[a.mood] || MOODS.bored; let n;
    if (a.style === "fact") { n = 2; why.push("fact"); }
    else { n = M.like[a.style] || 0; if (n >= 2) why.push("mood"); else if (n < 0) why.push("sour"); }
    if (a.point && a.point.weak === a.style) { n += 1; why.push("weak"); }
    if (a.style !== "fact" && (a.used || []).includes(a.style)) { n -= 1; why.push("again"); }
    else if (a.style !== "fact" && (a.worn || []).includes(a.style)) { n -= 0.5; why.push("lastTime"); }
    if (gap === "in") { n += 1; why.push("in"); }
    else if (gap === "over") { n += M.fight ? 0.5 : -1; why.push("over"); }
    return { n, why };
}
/** What the judge writes in the book. word = what Mizrahi put in for her (−1 … +2). */
export const verdict = (sum, word = 0) => { const s = sum + word * 0.5; return s >= TUNE.court.win ? "free" : s >= TUNE.court.half ? "half" : "full"; };

/** A long line of hearings, three kinds of players: `good` reads the mood and waits for the breath, `plain` picks what sounds nice, `loud` shouts over the judge. */
export function simulate(who, n = 2000, rnd = Math.random) {
    const got = { free: 0, half: 0, full: 0 }, ids = Object.keys(MOODS), S = STYLES; let worn = [];
    for (let k = 0; k < n; k++) {
        const mood = ids[Math.floor(rnd() * ids.length)], pts = pointsFor("beach", [], rnd), used = []; let sum = 0, facts = who === "good" ? 1 : 0;
        for (const point of pts) {
            let style;
            if (who === "good") style = facts && point === pts[1] ? (facts--, "fact") : S.slice().sort((a, b) => score({ mood, style: b, point, used, worn }).n - score({ mood, style: a, point, used, worn }).n)[0];
            else style = S[Math.floor(rnd() * S.length)];
            const r = rnd(), gap = who === "good" ? (r < 0.75 ? "in" : "late") : who === "plain" ? (r < 0.4 ? "in" : r < 0.6 ? "over" : "late") : "over";
            sum += score({ mood, style, point, used, worn }, gap).n; used.push(style);
        }
        worn = used.filter(s => s !== "fact"); got[verdict(sum, who === "good" ? 1 : 0)]++;
    }
    for (const k in got) got[k] /= n;
    return got;
}

// ── the cake ──
/** The song's beats for the n-th time she tries: { sing: s they look at the cake, look: s somebody looks up, warn: s of tell before it }. Gets tighter, never impossible. */
export const cakeBeats = n => ({ sing: Math.max(1.7, 3.0 - n * 0.35), look: Math.min(1.9, 1.25 + n * 0.15), warn: Math.max(0.45, 0.7 - n * 0.07) });
