// features/casino/odds.js — the maths of every game, PURE (no DOM, no ctx): the tests import it in Node too.
// Every outcome is drawn AFTER the bet has left the wallet (purse.js) from the browser's crypto RNG — never from a
// seed in the save, so reloading / a save code / another device can't replay or re-roll anything.

/** A uniform number in [0, 1) — crypto when there is one (tests may pass their own). */
export function rand01() {
    try { const a = new Uint32Array(1); globalThis.crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); }
}
/** One reel stop: the index of a symbol, drawn by its weight. */
export function stop(m, r = rand01) {
    const total = m.w.reduce((a, b) => a + b, 0);
    let x = r() * total;
    for (let i = 0; i < m.w.length; i++) { x -= m.w[i]; if (x < 0) return i; }
    return m.w.length - 1;
}
/** A spin: three reel stops. */
export const spin = (m, r = rand01) => [stop(m, r), stop(m, r), stop(m, r)];
/** What the line pays, as a multiple of the bet (0 = nothing). */
export function payOf(m, reels) {
    const [a, b, c] = reels;
    if (a === b && b === c) return m.pay3[a] || 0;
    const n = (a === 0) + (b === 0) + (c === 0);
    return n === 2 ? m.p2 : n === 1 ? m.p1 : 0;
}
/** The machine's exact return to player (0.92 = the house keeps 8 % of everything bet, in the long run) + hit rate. */
export function rtp(m) {
    const S = m.w.reduce((a, b) => a + b, 0), n = m.w.length;
    let e = 0, hit = 0;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) {
        const p = (m.w[a] * m.w[b] * m.w[c]) / (S * S * S), pay = payOf(m, [a, b, c]);
        e += p * pay; if (pay > 0) hit += p;
    }
    return { rtp: e, hit };
}
/** The pay table's lines, best first: [{ syms: "💎💎💎", x }]. */
export function table(m) {
    const out = [];
    m.pay3.forEach((x, i) => { if (x > 0) out.push({ syms: m.syms[i].repeat(3), x }); });
    out.sort((a, b) => b.x - a.x);
    if (m.p2) out.push({ syms: `${m.syms[0]}${m.syms[0]} any`, x: m.p2 });
    if (m.p1) out.push({ syms: `${m.syms[0]} any`, x: m.p1 });
    return out;
}
