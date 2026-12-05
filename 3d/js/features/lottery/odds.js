// features/lottery/odds.js — the maths of every ticket, PURE (no DOM, no ctx): the test imports it in Node too.
// A ticket's outcome is drawn from the browser's crypto RNG AFTER the price has left the wallet (purse.js) and saved
// with the ticket — never from a seed in the save, so reloading / a save code can't re-roll anything. The card's
// PRINT (which decoys go where) is a pure function of (game, prize, seed): the same card every time it's shown.
// The nightly draw's numbers are a hash of the date — the same for everyone (quick pick only: knowing them can't help).

/** A uniform number in [0, 1) — crypto when there is one. */
export function rand01() {
    try { const a = new Uint32Array(1); globalThis.crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); }
}
/** A small seeded RNG (mulberry32) → () → [0, 1). */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** A string → a 32-bit hash (FNV-1a). */
export function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    // (a finaliser — murmur3's fmix32: two dates a day apart must not give look-alike draws)
    h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16;
    return h >>> 0;
}

// ── 🪙 scratch-offs ──
/** The prize of one card: a tier's coins, or 0 (r: a uniform draw). */
export function prizeOf(game, r = rand01()) {
    let x = r * game.N;
    for (const [win, w] of game.tiers) { x -= w; if (x < 0) return win; }
    return 0;
}
/** The game's exact return to player (0.7 = 70 coins back of every 100 spent, in the long run) + its hit rate. */
export function rtp(game) {
    let e = 0, hit = 0;
    for (const [win, w] of game.tiers) { e += win * w; hit += w; }
    return { rtp: e / game.N / game.price, hit: hit / game.N };
}
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
/**
 * The card as printed: { cells: [{ top, sub, hit }], lucky?: [n, n] } — the same for the same (game, prize, seed).
 *   match3 — amounts; a win has exactly three of the prize, no other amount three times (a loss: none three times)
 *   find   — a symbol + a prize under each; a win has ONE 🥘 with the prize under it (a loss: no 🥘)
 *   lucky  — two LUCKY numbers + YOUR numbers with prizes; a win has one of yours matching (a loss: none)
 */
export function layout(game, prize, seed) {
    const r = rng(seed), n = game.cells, show = game.show, cells = [];
    const pickAmt = (not) => { const opts = show.filter(a => !not.includes(a)); return opts[Math.floor(r() * opts.length)]; };
    if (game.kind === "match3") {
        const amts = [];
        if (prize > 0) amts.push(prize, prize, prize);
        const count = {};
        for (const a of amts) count[a] = (count[a] || 0) + 1;
        while (amts.length < n) {
            const full = Object.keys(count).filter(k => count[k] >= 2).map(Number);
            if (prize > 0) full.push(prize);
            const a = pickAmt(full);
            amts.push(a); count[a] = (count[a] || 0) + 1;
        }
        shuffle(amts, r);
        for (const a of amts) cells.push({ top: "🪙", sub: a, hit: prize > 0 && a === prize });
        return { cells };
    }
    if (game.kind === "find") {
        const at = prize > 0 ? Math.floor(r() * n) : -1;
        for (let i = 0; i < n; i++) {
            if (i === at) cells.push({ top: game.emoji, sub: prize, hit: true });
            else cells.push({ top: game.decoys[Math.floor(r() * game.decoys.length)], sub: show[Math.floor(r() * show.length)], hit: false });
        }
        return { cells };
    }
    // lucky
    const nums = shuffle(Array.from({ length: 40 }, (_, i) => i + 1), r);
    const lucky = nums.slice(0, game.lucky), rest = nums.slice(game.lucky);
    const at = prize > 0 ? Math.floor(r() * n) : -1;
    for (let i = 0; i < n; i++) {
        if (i === at) cells.push({ top: lucky[Math.floor(r() * lucky.length)], sub: prize, hit: true });
        else cells.push({ top: rest[i], sub: show[Math.floor(r() * show.length)], hit: false });
    }
    return { cells, lucky };
}
/** What a printed card pays, read back from the print (the test: the print never shows a different prize). */
export function readCard(game, card) {
    if (game.kind === "match3") {
        const c = {};
        for (const x of card.cells) c[x.sub] = (c[x.sub] || 0) + 1;
        const won = Object.keys(c).filter(k => c[k] >= 3).map(Number);
        return won.length === 1 ? won[0] : won.length ? -1 : 0;
    }
    if (game.kind === "find") { const h = card.cells.filter(x => x.top === game.emoji); return h.length === 1 ? h[0].sub : h.length ? -1 : 0; }
    const h = card.cells.filter(x => card.lucky.includes(x.top));
    return h.length === 1 ? h[0].sub : h.length ? -1 : 0;
}

// ── 🌙 the nightly draw ──
/** Five (pick) distinct numbers of 1..of, sorted, from r. */
export function pickN(pick, of, r) {
    const out = [];
    while (out.length < pick) { const n = 1 + Math.floor(r() * of); if (!out.includes(n)) out.push(n); }
    return out.sort((a, b) => a - b);
}
/** The night's winning numbers for a date key ("2026-12-04") — the same on every screen. */
export const drawNumbers = (draw, day) => pickN(draw.pick, draw.of, rng(hash("kvetch5:" + day)));
/** Her quick pick (crypto). */
export const quickPick = (draw, r = rand01) => pickN(draw.pick, draw.of, r);
export const matches = (a, b) => a.filter(n => b.includes(n)).length;
export const drawPrize = (draw, mine, win) => draw.pay[matches(mine, win)] || 0;
const C = (n, k) => { if (k < 0 || k > n) return 0; let x = 1; for (let i = 1; i <= k; i++) x = x * (n - k + i) / i; return x; };
/** The draw's exact return (hypergeometric) + the chance of each number of matches. */
export function drawRtp(draw) {
    const k = draw.pick, n = draw.of, all = C(n, k), p = {};
    let e = 0;
    for (let m = 0; m <= k; m++) { p[m] = C(k, m) * C(n - k, k - m) / all; e += p[m] * (draw.pay[m] || 0); }
    return { rtp: e / draw.price, p };
}
