// features/chess/rules.js — ♟️ REAL CHESS (pure; test `chessrules` counts its moves against the known numbers). Everything: castling, en passant, a pawn that gets there
// becomes a queen, check, mate, stalemate, fifty moves, the same position three times, nobody left to mate with.
//   G = { b: Int8Array(128) (0x88: rank * 16 + file, rank 0 = White's), t: 1 White / −1 Black to move, c: castling bits 1 K 2 Q 4 k 8 q, e: en-passant square | −1, h: half
//   moves since a pawn or a capture, n: half moves played, seen: { position: times } }      a move = from | to << 7 (| 1 << 14: it's a pawn becoming a queen)
export const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const NJ = [31, 33, 14, 18, -31, -33, -14, -18], KD = [1, -1, 16, -16, 15, 17, -15, -17], RD = [1, -1, 16, -16], BD = [15, 17, -15, -17], BACK = [R, N, B, Q, K, B, N, R];
export const sq = (f, r) => r * 16 + f, fileOf = s => s & 7, rankOf = s => s >> 4, from = m => m & 127, to = m => (m >> 7) & 127, name = s => "abcdefgh"[s & 7] + ((s >> 4) + 1);
const on = s => (s & 0x88) === 0;
export function newGame() { const b = new Int8Array(128); for (let f = 0; f < 8; f++) { b[f] = BACK[f]; b[16 + f] = P; b[96 + f] = -P; b[112 + f] = -BACK[f]; } const G = { b, t: 1, c: 15, e: -1, h: 0, n: 0, seen: {} }; G.seen[key(G)] = 1; return G; }
export const copy = G => ({ b: G.b.slice(), t: G.t, c: G.c, e: G.e, h: G.h, n: G.n, seen: Object.assign({}, G.seen) });
/** Is square s attacked by side w? */
export function hit(b, s, w) {
    for (const d of w > 0 ? [-15, -17] : [15, 17]) if (on(s + d) && b[s + d] === P * w) return true;
    for (const d of NJ) if (on(s + d) && b[s + d] === N * w) return true; for (const d of KD) if (on(s + d) && b[s + d] === K * w) return true;
    for (const d of RD) for (let q = s + d; on(q); q += d) { const p = b[q]; if (p) { if (p === R * w || p === Q * w) return true; break; } }
    for (const d of BD) for (let q = s + d; on(q); q += d) { const p = b[q]; if (p) { if (p === B * w || p === Q * w) return true; break; } }
    return false;
}
export function king(b, w) { for (let s = 0; s < 128; s++) if (on(s) && b[s] === K * w) return s; return -1; }
export const inCheck = (G, w = G.t) => hit(G.b, king(G.b, w), -w);
function pseudo(G, caps, out) {
    const { b, t } = G, put = (a, z) => { out.push(a | z << 7); };
    for (let s = 0; s < 128; s++) { if (!on(s)) { s += 7; continue; } const p = b[s] * t; if (p <= 0) continue;
        if (p === P) { const f = s + 16 * t, last = t > 0 ? 7 : 0, pr = z => (rankOf(z) === last ? 1 << 14 : 0); if (on(f) && !b[f] && (!caps || rankOf(f) === last)) { out.push(s | f << 7 | pr(f)); if (!caps && rankOf(s) === (t > 0 ? 1 : 6) && !b[f + 16 * t]) put(s, f + 16 * t); } for (const d of [15, 17]) { const z = s + d * t; if (on(z) && (b[z] * t < 0 || z === G.e)) out.push(s | z << 7 | pr(z)); } }
        else if (p === N || p === K) { for (const d of p === N ? NJ : KD) { const z = s + d; if (on(z) && (b[z] ? b[z] * t < 0 : !caps)) put(s, z); }
            if (p === K && !caps) { const r = t > 0 ? 0 : 112, bit = t > 0 ? 1 : 4; if (s === r + 4 && !hit(b, s, -t)) { if (G.c & bit && !b[r + 5] && !b[r + 6] && !hit(b, r + 5, -t)) put(s, r + 6); if (G.c & bit * 2 && !b[r + 3] && !b[r + 2] && !b[r + 1] && !hit(b, r + 3, -t)) put(s, r + 2); } } }
        else for (const d of p === R ? RD : p === B ? BD : KD) for (let z = s + d; on(z); z += d) { if (b[z]) { if (b[z] * t < 0) put(s, z); break; } if (!caps) put(s, z); } }
    return out;
}
const CR = { 0: 2, 7: 1, 4: 3, 112: 8, 119: 4, 116: 12 };
/** Play m on G (no questions asked) → what takes it back. */
function make(G, m) {
    const { b, t } = G, a = from(m), z = to(m), p = b[a], u = { m, p, x: b[z], c: G.c, e: G.e, h: G.h, ep: 0, ro: 0 }; b[a] = 0; b[z] = m >> 14 ? Q * t : p;
    if (Math.abs(p) === P) { if (z === G.e) { u.ep = z - 16 * t; b[u.ep] = 0; } G.e = Math.abs(z - a) === 32 ? (a + z) / 2 : -1; } else { G.e = -1; if (Math.abs(p) === K && Math.abs(z - a) === 2) { u.ro = z > a ? 1 : 2; const r = a & 112; if (z > a) { b[r + 7] = 0; b[r + 5] = R * t; } else { b[r] = 0; b[r + 3] = R * t; } } }
    G.c &= ~((CR[a] || 0) | (CR[z] || 0)); G.h = Math.abs(p) === P || u.x ? 0 : G.h + 1; G.t = -t; G.n++; return u;
}
function undo(G, u) { const { b } = G, t = -G.t, a = from(u.m), z = to(u.m); b[a] = u.p; b[z] = u.x; if (u.ep) b[u.ep] = -P * t; if (u.ro) { const r = a & 112; if (u.ro === 1) { b[r + 5] = 0; b[r + 7] = R * t; } else { b[r + 3] = 0; b[r] = R * t; } } G.c = u.c; G.e = u.e; G.h = u.h; G.t = t; G.n--; }
export function legal(G) { const out = []; for (const m of pseudo(G, false, [])) { const t = G.t, u = make(G, m); if (!hit(G.b, king(G.b, t), -t)) out.push(m); undo(G, u); } return out; }
export function key(G) { let s = ""; for (let i = 0; i < 128; i++) if (on(i)) s += String.fromCharCode(71 + G.b[i]); return s + (G.t > 0 ? "w" : "b") + G.c.toString(16) + (G.e < 0 ? "-" : name(G.e)); }
/** Play a legal move → { m, piece, took, castle, check, over: null | "mate" | "stale" | "draw", san-ish `say` } */
export function play(G, m) {
    const w = G.t, u = make(G, m), k = key(G); G.seen[k] = (G.seen[k] | 0) + 1; if (!G.h) G.seen = { [k]: 1 };
    const check = inCheck(G), none = !legal(G).length; return { m, w, piece: Math.abs(u.p), took: Math.abs(u.x) || (u.ep ? P : 0), castle: !!u.ro, queen: !!(m >> 14), check, over: none ? (check ? "mate" : "stale") : G.h >= 100 || G.seen[k] >= 3 || bare(G.b) ? "draw" : null };
}
function bare(b) { let n = 0; for (let s = 0; s < 128; s++) if (on(s)) { const p = Math.abs(b[s]); if (p === P || p === R || p === Q) return false; if (p === N || p === B) n++; } return n < 2; }
export function perft(G, d) { if (!d) return 1; let n = 0; for (const m of legal(G)) { const u = make(G, m); n += perft(G, d - 1); undo(G, u); } return n; }

// ── the other player ──
const VAL = [0, 100, 315, 330, 500, 920, 0];
function worth(b) {          // (from White's side: what's there, and is it out in the middle · pawns that have come far · a king at home while there are queens)
    let v = 0, big = 0; for (let s = 0; s < 128; s++) if (on(s)) { const p = Math.abs(b[s]); if (p > 1 && p < 6) big += VAL[p]; }
    for (let s = 0; s < 128; s++) { if (!on(s)) { s += 7; continue; } const q = b[s]; if (!q) continue; const p = Math.abs(q), w = q > 0 ? 1 : -1, f = s & 7, r = w > 0 ? s >> 4 : 7 - (s >> 4), mid = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs((s >> 4) - 3.5));
        v += w * (VAL[p] + (p === P ? r * 5 + mid * 5 + (r > 4 ? 25 : 0) : p === N ? mid * 14 : p === B ? mid * 8 + (r ? 8 : 0) : p === R ? (r === 6 ? 20 : 0) : p === Q ? mid * 3 : big > 2600 ? (r ? -30 : f > 5 || f < 3 ? 25 : 0) : mid * 12)); }
    return v;
}
const order = (G, L) => L.map(m => [Math.abs(G.b[to(m)]) * 10 - Math.abs(G.b[from(m)]) + (m >> 14 ? 60 : 0), m]).sort((a, b) => b[0] - a[0]);
function quiet(G, a, z, d) { const v = worth(G.b) * G.t; if (v >= z || !d) return v; if (v > a) a = v; for (const [, m] of order(G, pseudo(G, true, []))) { const t = G.t; if (Math.abs(G.b[to(m)]) === K) return 20000; const u = make(G, m), ok = !hit(G.b, king(G.b, t), -t), q = ok ? -quiet(G, -z, -a, d - 1) : -1e9; undo(G, u); if (q >= z) return q; if (q > a) a = q; } return a; }
function search(G, d, a, z) {
    if (d <= 0) return quiet(G, a, z, 3); let any = false;
    for (const [, m] of order(G, pseudo(G, false, []))) { const t = G.t, u = make(G, m); if (hit(G.b, king(G.b, t), -t)) { undo(G, u); continue; } any = true; const v = -search(G, d - 1, -z, -a); undo(G, u); if (v >= z) return v; if (v > a) a = v; }
    return any ? a : hit(G.b, king(G.b, G.t), -G.t) ? -20000 - d : 0;
}
/** Thinks a move at a time, so no frame waits: step(ms) → the move once it's decided, else null. L: { d how many moves ahead, slip how often she doesn't see the best one, by how much } */
export class Thinker {
    constructor(G, L, rnd = Math.random) { this.G = copy(G); this.L = L; this.rnd = rnd; this.todo = order(G, legal(G)).map(x => x[1]); this.got = []; }
    step(ms = 4, now = () => performance.now()) {
        const t0 = now(), G = this.G; do { const m = this.todo.shift(); if (m == null) break; const u = make(G, m), again = this.G.seen[key(G)] | 0, best = this.got.length ? Math.max(...this.got.map(x => x[0])) : -1e9; this.got.push([-search(G, this.L.d - 1, -1e9, -(best - 160)) - again * 60, m]); undo(G, u); } while (now() - t0 < ms);
        if (this.todo.length) return null; if (!this.got.length) return -1; const L = this.got.map(([v, m]) => [v + this.rnd() * 12, m]).sort((a, b) => b[0] - a[0]);
        if (this.rnd() < this.L.slip) { const near = L.filter(x => x[0] > L[0][0] - this.L.by); return near[Math.floor(this.rnd() * near.length)][1]; } return L[0][1];
    }
}
// ── kept and sent: the position in 64 letters + whose move, castling, en passant, the count ──
const LET = "kqrbnp.PNBRQK";
export function pack(G) { let s = ""; for (let i = 0; i < 128; i++) if (on(i)) s += LET[G.b[i] + 6]; return s + (G.t > 0 ? "w" : "b") + G.c.toString(16) + (G.e < 0 ? "-" : "abcdefgh"[G.e & 7]) + G.h.toString(36) + "/" + G.n.toString(36); }
export function unpack(s) {
    const m = /^([kqrbnpKQRBNP.]{64})([wb])([0-9a-f])([-a-h])([0-9a-z]{1,2})\/([0-9a-z]{1,3})$/.exec(String(s)); if (!m) return null; const b = new Int8Array(128); let k = 0; for (let i = 0; i < 128; i++) if (on(i)) b[i] = LET.indexOf(m[1][k++]) - 6;
    const G = { b, t: m[2] === "w" ? 1 : -1, c: parseInt(m[3], 16), e: -1, h: parseInt(m[5], 36), n: parseInt(m[6], 36), seen: {} }; if (m[4] !== "-") G.e = (G.t > 0 ? 80 : 32) + "abcdefgh".indexOf(m[4]);
    if ([1, -1].some(w => m[1].split(w > 0 ? "K" : "k").length !== 2) || hit(b, king(b, -G.t), G.t)) return null; G.seen[key(G)] = 1; return G;
}
/** One legal move that makes position `s` out of G, or 0 (a friend's screen says where the game is now). */
export function between(G, s) { for (const m of legal(G)) { const u = make(G, m), same = pack(G).slice(0, 66) === s.slice(0, 66); undo(G, u); if (same) return m; } return 0; }
