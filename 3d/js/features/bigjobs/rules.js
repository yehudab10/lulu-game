// features/bigjobs/rules.js — 💼 the maths of a big job, pure (tested in Node: scripts/tests3d/bigjobsrules.js; the money table reads it too).
//   when somebody needs one (supply, in played days) · which one · how what she did becomes q (0 … 1) · how q becomes coins · the three players.

/** The pay for how well it went: [q, coins], straight lines between. Nobody ever pays less than the first row for a job she finished. */
export const PAY = [[0, 250], [0.3, 350], [0.7, 1200], [0.88, 2050], [1, 2600]];
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export function payOf(q) {
    q = clamp(q);
    for (let i = 1; i < PAY.length; i++) { const [a, m] = PAY[i - 1], [b, n] = PAY[i]; if (q <= b) return Math.round((m + (n - m) * (q - a) / (b - a)) / 10) * 10; }
    return PAY[PAY.length - 1][1];
}
export const GRADES = ["flop", "so", "good", "great"];
export const gradeOf = q => (q < 0.35 ? "flop" : q < 0.65 ? "so" : q < 0.87 ? "good" : "great");

// ── supply: a big job is somebody's real trouble, so there isn't always one ──
export const SUPPLY = { firstDay: 1, firstMins: 40, gap: { great: [5, 6], good: [6, 7], so: [6, 8], flop: [7, 9] }, waits: 3 };
/** Has the first one heard of her yet? played: days played · mins: minutes played ever. */
export const firstDue = (played, mins) => played >= SUPPLY.firstDay || mins >= SUPPLY.firstMins;
/** Played days until the next person hears about her. u: 0 … 1 */
export const gapAfter = (grade, u) => { const [a, b] = SUPPLY.gap[grade] || SUPPLY.gap.so; return a + Math.floor(clamp(u, 0, 0.999) * (b - a + 1)); };
export const ORDER = ["piano", "teachers", "pages", "wedding"];
/** Whose turn it is: everybody once, in order; then whoever was longest ago (never the last one again). done: [id, …] oldest first. */
export function nextJob(done) {
    const fresh = ORDER.find(id => !done.includes(id)); if (fresh) return fresh;
    return ORDER.slice().sort((a, b) => done.lastIndexOf(a) - done.lastIndexOf(b))[0];
}
/** Which telling of it (each job has `n` of them): the next one each time. */
export const editionOf = (id, done, n) => done.filter(x => x === id).length % n;

// ── how well ──
/** 🎹 tune 0 … 1 (what the road and the walls left of it) · off / total presses out of time · bonks · peace: 0 … 1 what the neighbors think. */
export const pianoQ = ({ tune, off = 0, total = 1, bonks = 0, peace = 0.5 }) => clamp(0.5 * tune + 0.28 * clamp(1 - off / Math.max(1, total) * 2.2) + 0.12 * clamp(1 - bonks / 8) + 0.1 * peace);
/** The road: what a knock of `impact` m/s takes, with 0 … 4 straps on. */
export const knock = (impact, straps) => clamp(impact / 60, 0.01, 0.16) * [2.2, 1.7, 1.3, 1.1, 0.8][clamp(straps | 0, 0, 4)];
/** 🥘 got: what she brought of the four things (0 … 4) · warm: how warm the average plate was (0 … 1) · fed: tables served / tables · spilled plates. */
export const weddingQ = ({ got, warm, fed, spilled = 0 }) => clamp(0.22 * got / 4 + 0.4 * warm * fed + 0.38 * fed - 0.03 * spilled);
/** 📄 caught: chapters she has / all · order: right ones / all · author: 0 … 1 what he thinks of her · wrote: she wrote what was missing. */
export const pagesQ = ({ caught, order, press = 1, wrote = 0 }) => clamp(0.5 * caught + 0.32 * order + 0.18 * press + wrote);
/** 👩‍🏫 home / all · lost: how often one wandered off · mins: how long the principal stood there. */
export const teachersQ = ({ home, all, lost = 0, mins = 12 }) => clamp(0.78 * Math.pow(home / all, 1.3) + 0.12 * clamp(1 - lost / 8) + 0.1 * clamp(1 - (mins - 9) / 12));

// ── the crooked shortcuts: what they are worth on average, against doing it (test: never better than an honest, careful one) ──
export const CROOKED = {
    piano: { cost: 150, p: 0.45, q: 0.5, bad: 0 },           // the man with the same piano: p = she lifts the lid
    wedding: { p: 0.35, fine: 260 },                          // the caterer's truck: p = he is standing behind it
    pages: { p: 0.5 },                                        // her own chapter: p = they like hers better
    teachers: { cost: 40, p: 0.55 },                          // "Mrs. Katz": p = the principal has met Mrs. Katz
};

// ── the players (minutes: the whole job, the way there included. The piano is a stopwatch run, first word to pay (tests3d/bigjobsplay); the other three are
//    added up from the clocks of their parts and the way there) ──
export const MINUTES = { piano: 24, wedding: 16, pages: 17, teachers: 15 };
const near = (r, m, s) => clamp(m + (r() + r() + r() - 1.5) / 1.5 * s);
/** What a player of `kind` makes of job `id` once. r: a die. → q */
export function playOnce(id, kind, r) {
    const k = { careful: 0.88, decent: 0.62, careless: 0.34, lazy: 0.08 }[kind];
    if (id === "piano") return pianoQ({ tune: near(r, 0.3 + 0.68 * k, 0.12), off: Math.round((1 - k) * 34 * (0.7 + r() * 0.6)), total: 62, bonks: Math.round((1 - k) * 9), peace: k });
    if (id === "wedding") return weddingQ({ got: Math.round(clamp(k + 0.12) * 4), warm: near(r, 0.25 + 0.65 * k, 0.12), fed: clamp(0.3 + k), spilled: Math.round((1 - k) * 4 * r()) });
    if (id === "pages") return pagesQ({ caught: clamp(0.35 + 0.68 * k), order: clamp(0.3 + 0.7 * k), press: near(r, 0.2 + 0.8 * k, 0.1) });
    return teachersQ({ home: Math.round(11 * clamp(0.3 + 0.78 * k)), all: 11, lost: Math.round((1 - k) * 7), mins: 9 + (1 - k) * 9 });
}
/** A year of it: `days` played days, a job when somebody needs one. → { jobs, coins, mins, perJob, perDay, last } */
export function simYear(kind, days, r) {
    let day = SUPPLY.firstDay, jobs = 0, coins = 0, mins = 0; const done = [];
    while (day < days) { const id = nextJob(done), q = playOnce(id, kind, r); done.push(id); jobs++; coins += payOf(q); mins += MINUTES[id] * (kind === "lazy" ? 0.6 : 1); day += gapAfter(gradeOf(q), r()); }
    return { jobs, coins, mins, perJob: coins / jobs, perDay: coins / days, minsPerJob: mins / jobs };
}
