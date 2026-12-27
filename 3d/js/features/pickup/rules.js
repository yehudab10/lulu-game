// features/pickup/rules.js: the numbers, the words and the two decisions (is a mark still good, what a receipt gives back). No DOM, no three.js: a test runs them as they are.
export const FRESH = 3 * 3600e3;       // a mark is good for three hours: tomorrow's PLAY starts at home, like every day
export const GUARD = 120e3;            // back there, and the page ended again within two minutes: something is wrong there → home
export const HOME = 45;                // this near her own door is home
export const KEEP = 7 * 864e5;         // a receipt older than a week is only thrown away
export const MOST = 5000;              // no receipt gives back more than this

export const pick = a => a[Math.floor(Math.random() * a.length)];
export const L = {
    lines: ["Where was I? Right. Here.", "And we're back.", "What just happened? Never mind."],
    town: n => `Go on in ${n}.`, road: "Go on where you were on the road.", roadFoot: "Go on where you were.",
    home: "Start at home", homeSub: "What you paid for stays yours.",
    again: "Starting at home this time. What you paid for is still yours.",
    back: (what, n) => `You never got ${what}. Here are your ${n} coins back.`, backMany: n => `You never got what you paid for. Here are your ${n} coins back.`,
};
/** Why a mark is no good: "" = it is · "none" · "bad" · "old" · "again" (she was put back there and it ended at once). */
export function judge(o, now) {
    if (!o) return "none"; const a = o.at, f = Number.isFinite; if (o.v !== 1 || !a || !f(o.t) || !((typeof a.town === "string" && a.town && f(a.lx) && f(a.lz) && f(a.lh)) || (f(a.ls) && f(a.d)))) return "bad";
    if (now - o.t > FRESH || o.t - now > 60e3) return "old"; return o.up > 0 && o.t - o.up < GUARD ? "again" : "";
}
/** What a receipt gives back: its own price, at most. */
export function back(r, now = Date.now()) { return r && Number.isFinite(r.n) && r.n > 0 && now - (r.t || 0) < KEEP ? Math.min(MOST, Math.round(r.n)) : 0; }
