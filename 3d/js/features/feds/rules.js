// features/feds/rules.js — 🕴️ THE CASE FILE, the pure part (ci/feds; 3d/docs/next/ci-feds.md). No ctx, no DOM.
//
//   stage 0 quiet → 1 they ask around → 2 the gray car → 3 the visit → 4 the plan (a box on the highway) → 0 closed
//   `t` is seconds she has PLAYED: nothing moves while she's away. `next` = the t of whatever comes next.
//   `sure` 0…10 = how sure they are. It grows with facts and shrinks while nothing new happens.
export const RT = {
    open: 3,                    // this sure → somebody is given the file
    max: 10,
    w: { fed: 2, big: [0, 0.4, 0.5, 1.5, 2.5, 3], hot: 1.5, car: 1, again: 0.6 },   // a federal charge · the chase's stars · hot money · a taken car · the line as a revolving door
    hotMin: 100,                // hot coins worth a line in a file
    quiet: 480, coolEvery: 200, cool: 1, drop: 1.5,          // s with nothing new before it cools · then 1 off every … s · under this the file is closed
    first: [150, 260], sign: [80, 140], signs: 2,            // s to the first sign · between signs · signs before the gray car
    tail: [240, 340], visit: [60, 110], plan: [200, 320], rest: 420,      // s of the gray car before they walk up · … · the plan after a "no" · a breather after a failed plan
    tired: 3,                   // boxes she got out of before they give up
    price: { base: 200, sure: 60, loot: 0.5, own: 0.8, max: 6000 },       // giving it back: a fee + half of what crossed with her; less if SHE walked up to them
    lawyer: 2.2,                // × the lawyer's skill (law/data.js mitig) off `sure`
    blame: { p: 0.62, per: 0.055, look: 0.15, off: 2.5, on: 1 },         // "it was somebody else": chance, less when they're sure, better when she looks different now
    kugel: 1,                   // a kugel for Dott: this much less sure, and he says where
};
export const STAGES = ["quiet", "asking", "tail", "visit", "plan"];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const between = ([a, b], r) => a + (b - a) * r();

export const blank = () => ({ v: 1, t: 0, sure: 0, stage: 0, next: 0, lastFact: 0, coolT: 0, facts: [], signs: 0, known: 0, met: 0, ops: 0, tip: 0, spot: null, closed: 0, last: "", cross: 0 });
/** A save's file, repaired. */
export function sane(b) {
    const o = blank();
    if (!b || typeof b !== "object") return o;
    for (const k of ["t", "sure", "next", "lastFact", "coolT", "signs", "known", "met", "ops", "tip", "closed", "cross"]) o[k] = Math.max(0, num(b[k]));
    o.sure = clamp(o.sure, 0, RT.max);
    o.stage = [0, 1, 2, 3, 4].includes(b.stage) ? b.stage : 0;
    o.facts = (Array.isArray(b.facts) ? b.facts : []).filter(f => f && typeof f.k === "string").slice(-8).map(f => ({ k: f.k.slice(0, 12), what: String(f.what || "").slice(0, 60), from: String(f.from || "").slice(0, 3), to: String(f.to || "").slice(0, 3), t: num(f.t), loot: Math.max(0, num(f.loot)) }));
    o.spot = b.spot && typeof b.spot === "object" ? { look: String(b.spot.look || "").slice(0, 200), car: String(b.spot.car || "").slice(0, 200) } : null;
    o.last = String(b.last || "").slice(0, 16);
    if (!o.facts.length) { o.stage = 0; if (o.sure >= RT.open) o.sure = 0; }
    return o;
}

/** What crossing the line weighs. o = { stars (the chase's; 0 = no chase), federal (bool), hot (coins), car (a car taken in front of a cop) } → { w, serious } */
export function weigh(o) {
    let w = 0;
    const stars = clamp(Math.round(o.stars || 0), 0, 5);
    if (stars) w += RT.w.big[stars];
    if (o.federal) w += RT.w.fed;
    if ((o.hot || 0) >= RT.hotMin) w += RT.w.hot;
    if (o.car) w += RT.w.car;
    return { w: +w.toFixed(2), serious: !!o.federal || stars >= 3 || (o.hot || 0) >= RT.hotMin };
}
/** A fact goes in the file. → "open" the first time it is enough, else "more" | "" (nothing worth writing). */
export function add(b, f, w, r = Math.random) {
    if (!(w > 0)) return "";
    b.sure = +clamp(b.sure + w, 0, RT.max).toFixed(3);
    b.lastFact = b.t; b.coolT = 0;
    b.facts.push({ k: f.k, what: f.what || "", from: f.from || "", to: f.to || "", t: Math.round(b.t), loot: Math.max(0, Math.round(f.loot || 0)) });
    if (b.facts.length > 8) b.facts.shift();
    if (!b.stage && b.sure >= RT.open) { b.stage = 1; b.signs = 0; b.next = b.t + between(RT.first, r); return "open"; }
    return "more";
}
/** Time passes (dt = seconds she played). o = { quiet: nothing may move }. → "" | "sign" | "tail" | "visit" | "plan" | "cold" (closed by itself) */
export function roll(b, dt, o = {}, r = Math.random) {
    if (o.quiet) return "";
    b.t += dt;
    if (b.t - b.lastFact > RT.quiet && b.sure > 0) {
        b.coolT += dt;
        while (b.coolT >= RT.coolEvery) { b.coolT -= RT.coolEvery; b.sure = Math.max(0, +(b.sure - RT.cool).toFixed(3)); }
        if (b.stage && b.stage < 4 && b.sure < RT.drop) { close(b, "cold"); return "cold"; }
        if (!b.stage && !b.sure) b.facts.length = 0;
    }
    if (!b.stage || b.t < b.next) return "";
    if (b.stage === 1) return b.signs >= RT.signs ? to(b, 2, RT.tail, r) : "sign";       // (the sign itself calls signed() once somebody has really said it)
    if (b.stage === 2) return to(b, 3, null, r);
    return b.stage === 4 ? "plan" : "";
}
function to(b, stage, wait, r) { b.stage = stage; b.next = wait ? b.t + between(wait, r) : b.t; return STAGES[stage]; }
export function signed(b, r = Math.random) { b.signs++; b.known |= 1; b.next = b.t + between(RT.sign, r); }
/** She said no / walked off: they plan something. */
export function refused(b, r = Math.random) { b.met = 1; return to(b, 4, RT.plan, r); }
/** The box closed on nothing. → "tired" (they give up) | "rest" (the gray car again, after a breather) */
export function escaped(b) {
    b.ops++; b.tip = 0;
    if (b.ops >= RT.tired) { close(b, "tired"); return "tired"; }
    b.stage = 2; b.next = b.t + RT.rest;
    return "rest";
}
/** Something else got in the way of the plan (a chase, she turned off): a little later. */
export const later = b => { if (b.stage === 4) b.next = b.t + 60; };
/** The file is closed: how = "cold" | "paid" | "blame" | "lawyer" | "tired" | "court". */
export function close(b, how) {
    Object.assign(b, { sure: 0, stage: 0, facts: [], signs: 0, known: 0, met: 0, ops: 0, tip: 0, next: 0, coolT: 0, spot: null, last: how, closed: b.closed + 1 });
    return b;
}
export const lootOf = b => b.facts.reduce((a, f) => a + (f.loot || 0), 0);
/** Giving it back. own = she walked up to them herself. → coins (never more than `has`) */
export function price(b, own = false, has = Infinity) {
    const P = RT.price, n = (P.base + P.sure * b.sure) * (own ? P.own : 1) + P.loot * lootOf(b);
    return Math.max(0, Math.min(Math.round(n / 5) * 5, P.max, Math.floor(has)));
}
export function lawyered(b, mitig) { b.sure = Math.max(0, +(b.sure - RT.lawyer * clamp(mitig || 0, 0, 1)).toFixed(3)); return b.sure < RT.open; }
export const blameP = (b, changed) => clamp(RT.blame.p - RT.blame.per * b.sure + (changed ? RT.blame.look : 0), 0.08, 0.85);
export function blamed(b, ok) { b.sure = clamp(b.sure + (ok ? -RT.blame.off : RT.blame.on), 0, RT.max); return b.sure < RT.open - 0.5; }
/** She changed her clothes AND her car out of sight since they last had a good look (law's and the Bureau's rule). */
export const changed = (b, look, car) => !!(b.spot && look && car && look !== b.spot.look && car !== b.spot.car);

// ── the sim (golden rule 5): one bank job, by the road or over the line ──
//   road: she loses them the ordinary way (heist's own odds) · line: she reaches the stripe and the locals stop, then OUR file
/** One job over the line. who: careful (reaches it, gives it back herself) | careless (says no, drives into the box now and then) | reckless (does it again while the file is open).
 *  J = { take, bust(who, j) (she never reaches the line), booked (coins lost when booked), camp (what the camp's time costs) } → coins a job */
export function simulate(J, who = "careful", { jobs = 6, n = 3000, seed = 7 } = {}) {
    let a = seed >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    let sum = 0;
    for (let c = 0; c < n; c++) {
        const b = blank();
        for (let j = 0; j < jobs; j++) {
            if (r() < J.bust(who, j)) { sum -= J.booked; continue; }                    // (caught before the line)
            sum += J.take; add(b, { k: "chase", what: "BANK HEIST", loot: J.take }, weigh({ stars: 3, federal: true }).w, r);
            if (who === "careful") { sum -= price(b, true); close(b, "paid"); continue; }
            // (boxed: the court takes back everything on file: heist/job.js › clawback)
            const boxed = who === "careless" ? 0.4 : 0.55, tries = who === "careless" ? 2 : 1;
            let got = false; for (let k = 0; k < tries && !got; k++) got = r() < boxed;
            if (got) { sum -= J.booked + lootOf(b) + J.camp; close(b, "court"); } else if (who === "careless") close(b, "tired");
        }
    }
    return sum / n / jobs;
}

// ── the marshals: people who broke out, or have papers on file for a long time (pure) ──
export const MT = { escaped: [180, 300], skip: 1500, warn: [40, 70], gap: 140, often: 2, p: { home: 0.35, habit: 0.75, other: 0.18 }, two: 2, tired: 4, check: 45, dessert: 600, look: 0.6, lookLess: 0.18, stay: 30 };
export const blankM = () => ({ v: 1, t: 0, stage: 0, why: "", next: 0, age: 0, slips: 0, met: 0, looks: 0, seen: null, habits: {}, closed: 0, last: "" });
export function saneM(b) {
    const o = blankM(); if (!b || typeof b !== "object") return o;
    for (const k of ["t", "next", "age", "slips", "met", "looks", "closed"]) o[k] = Math.max(0, num(b[k]));
    o.stage = [0, 1, 2].includes(b.stage) ? b.stage : 0; o.why = b.why === "escaped" || b.why === "skipped" ? b.why : ""; if (!o.why) o.stage = 0;
    if (b.seen && typeof b.seen === "object") o.seen = { look: String(b.seen.look || "").slice(0, 200) };
    if (b.habits && typeof b.habits === "object") for (const k of Object.keys(b.habits).slice(0, 20)) o.habits[k] = Math.max(0, Math.min(50, num(b.habits[k]))); o.last = String(b.last || "").slice(0, 16);
    return o;
}
/** She went in somewhere: what she likes grows, everything else is slowly forgotten. */
export function habit(m, id) { for (const k of Object.keys(m.habits)) { m.habits[k] *= 0.96; if (m.habits[k] < 0.2) delete m.habits[k]; } m.habits[id] = Math.min(50, (m.habits[id] || 0) + 1); }
/** Her places, the most often first (never home). */
export const favorites = (m, known) => Object.keys(m.habits).filter(k => known(k)).sort((a, b) => m.habits[b] - m.habits[a]);
export function hunt(m, why, r = Math.random) { if (m.stage) return false; Object.assign(m, { stage: 1, why, next: m.t + between(why === "escaped" ? MT.escaped : MT.warn, r), slips: 0, met: 0, looks: 0, seen: null }); return true; }
/** s of play. o = { quiet, warrants (how many are on file) } → "" | "skipped" (they start) | "sign" (Ima has soup for him) | "clean" (she settled it) */
export function rollM(m, dt, o = {}, r = Math.random) {
    if (o.quiet) return ""; m.t += dt; m.age = o.warrants > 0 ? m.age + dt : 0;
    if (!m.stage) return m.age > MT.skip && hunt(m, "skipped", r) ? "skipped" : "";
    if (m.why === "skipped" && !o.warrants) { closeM(m, "clean"); return "clean"; }
    if (m.stage === 1 && m.t >= m.next) { m.stage = 2; m.next = m.t; return "sign"; }
    return "";
}
/** Is he sitting there when she walks in? */
export function there(m, id, home, r = Math.random) { if (m.stage !== 2 || m.t < m.next) return false; return r() < (home ? MT.p.home : (m.habits[id] || 0) >= MT.often ? MT.p.habit : MT.p.other); }
/** She got away from the table (or bought him dessert). → "tired" | "" */
export function slipped(m, dessert = false) { m.slips++; m.looks = 0; m.next = m.t + (dessert ? MT.dessert : MT.gap); if (m.slips >= MT.tired) { closeM(m, "tired"); return "tired"; } return ""; }
export const lookP = m => clamp(MT.look - MT.lookLess * m.looks - 0.05 * m.slips, 0.1, 0.9);
export function closeM(m, how) { Object.assign(m, { stage: 0, why: "", age: 0, slips: 0, met: 0, looks: 0, seen: null, last: how, closed: m.closed + 1 }); return m; }

// ── Revenue & Regret: coins nobody asked about (pure) ──
export const AT = { open: 900, fade: 2400, letter: [160, 280], nudge: 420, wait: 1300, rounds: 4, right: 0.1, wrong: 0.45, none: 0.3, max: 6000 };
export const blankA = () => ({ v: 1, t: 0, stage: 0, next: 0, items: [], since: 0, told: 0, closed: 0, last: "" });
export function saneA(b) {
    const o = blankA(); if (!b || typeof b !== "object") return o; for (const k of ["t", "next", "since", "told", "closed"]) o[k] = Math.max(0, num(b[k]));
    o.items = (Array.isArray(b.items) ? b.items : []).filter(i => i && typeof i.k === "string" && num(i.n) > 0).slice(-12).map(i => ({ k: i.k.slice(0, 10), n: Math.round(num(i.n)), t: num(i.t) })); o.stage = [0, 1, 2].includes(b.stage) && o.items.length ? b.stage : 0; o.last = String(b.last || "").slice(0, 16); return o;
}
export const owed = a => a.items.reduce((s, i) => s + i.n, 0);
/** Coins came in that have no paper. → "open" | "" */
export function coins(a, k, n, r = Math.random) {
    n = Math.round(n || 0); if (n < 40) return ""; const same = a.items.find(i => i.k === k && a.t - i.t < 240); if (same) { same.n += n; same.t = a.t; } else a.items.push({ k, n, t: a.t }); if (a.items.length > 12) a.items.shift();
    if (!a.stage && owed(a) >= AT.open) { a.stage = 1; a.next = a.t + between(AT.letter, r); a.told = 0; return "open"; } return "";
}
/** s of play → "" | "table" (they set it up) | "nudge" | "estimate" (she never came down) */
export function rollA(a, dt, o = {}) {
    if (o.quiet) return ""; a.t += dt; if (!a.stage) { a.items = a.items.filter(i => a.t - i.t < AT.fade); return ""; }
    if (a.stage === 1 && a.t >= a.next) { a.stage = 2; a.since = a.t; a.told = 0; return "table"; }
    if (a.stage === 2) { if (a.t - a.since > AT.wait) { closeA(a, "estimate"); return "estimate"; } if (!a.told && a.t - a.since > AT.nudge) { a.told = 1; return "nudge"; } } return "";
}
/** The lines she's asked about: the biggest first. */
export const linesOf = a => a.items.slice().sort((x, y) => y.n - x.n).slice(0, AT.rounds);
/** Three papers for a line: one agrees (day and sum), one has another day, one has the digits the wrong way round. → { day, n, papers: [{ shop, day, n, ok }] } */
export function papers(n, days, shops, r = Math.random) {
    const day = Math.floor(r() * days), other = (day + 1 + Math.floor(r() * (days - 1))) % days, s = String(n), f = shops, pick3 = [Math.floor(r() * f), 0, 0]; pick3[1] = (pick3[0] + 1 + Math.floor(r() * (f - 2))) % f; pick3[2] = [0, 1, 2].map(i => (pick3[1] + 1 + i) % f).find(i => i !== pick3[0] && i !== pick3[1]);
    let m = +(s.slice(0, -2) + s[s.length - 1] + s[s.length - 2]); if (!m || m === n || String(m).length !== s.length) m = n >= 200 ? n - 100 : n + 100;
    const L = [{ shop: pick3[0], day, n, ok: true }, { shop: pick3[1], day: other, n, ok: false }, { shop: pick3[2], day, n: m, ok: false }]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return { day, n, papers: L };
}
/** What the machine prints: answers = "right" | "wrong" | "none" a line; what wasn't asked goes at the honest rate's half. */
export function bill(a, answers) { const L = linesOf(a), asked = L.reduce((s, l, i) => s + l.n * (AT[answers[i]] || AT.none), 0), rest = (owed(a) - L.reduce((s, l) => s + l.n, 0)) * 0.15; return Math.min(AT.max, Math.round((asked + rest) / 5) * 5); }
export function closeA(a, how) { Object.assign(a, { stage: 0, items: [], next: 0, since: 0, told: 0, last: how, closed: a.closed + 1 }); return a; }
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"], TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** 1,240 → "one thousand two hundred and forty": she has to listen. */
export function words(n) { n = Math.round(n); if (n < 1) return "nothing"; const low = m => (m < 20 ? ONES[m] : TENS[Math.floor(m / 10)] + (m % 10 ? "-" + ONES[m % 10] : "")), hun = m => (m >= 100 ? ONES[Math.floor(m / 100)] + " hundred" + (m % 100 ? " and " + low(m % 100) : "") : low(m)); return n >= 1000 ? hun(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? (n % 1000 < 100 ? " and " : " ") + hun(n % 1000) : "") : hun(n); }
