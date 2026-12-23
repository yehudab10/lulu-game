// features/lulu/unpack.js — a shape's file is deflated (a third of the size). The browser unpacks it; one too old to (Safari before 16.4) gets the forty lines below.
export async function unpack(buf) {
    if (typeof DecompressionStream !== "undefined") try { return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer(); } catch (e) { /* no "deflate-raw" here */ }
    return inflate(new Uint8Array(buf)).buffer;
}
const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function tree(L) { const n = new Uint16Array(16), at = new Uint16Array(16), s = new Uint16Array(L.length); for (const l of L) n[l]++; n[0] = 0; for (let i = 1; i < 16; i++) at[i] = at[i - 1] + n[i - 1]; L.forEach((l, i) => { if (l) s[at[l]++] = i; }); return { n, s }; }
/** raw deflate → bytes */
export function inflate(src) {
    let p = 0, bit = 0, have = 0, out = new Uint8Array(src.length * 4), o = 0;
    const bits = n => { while (have < n) { bit |= src[p++] << have; have += 8; } const v = bit & ((1 << n) - 1); bit >>>= n; have -= n; return v; };
    const room = n => { if (o + n > out.length) { const b = new Uint8Array(Math.max(out.length * 2, o + n)); b.set(out); out = b; } };
    const sym = t => { let code = 0, first = 0, i = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.n[l]; if (code - c < first) return t.s[i + code - first]; i += c; first = (first + c) << 1; code <<= 1; } throw new Error("inflate"); };
    for (let last = 0; !last;) {
        last = bits(1); const kind = bits(2); let lt, dt;
        if (kind === 0) { bit = have = 0; const n = src[p] | src[p + 1] << 8; p += 4; room(n); out.set(src.subarray(p, p + n), o); p += n; o += n; continue; }
        if (kind === 1) { lt = tree(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))); dt = tree(new Array(30).fill(5)); }
        else { const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, c = new Array(19).fill(0); for (let i = 0; i < hc; i++) c[ORDER[i]] = bits(3); const ct = tree(c), L = []; while (L.length < hl + hd) { const s = sym(ct); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; for (let n = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); n--;) L.push(v); } } lt = tree(L.slice(0, hl)); dt = tree(L.slice(hl)); }
        for (;;) { const s = sym(lt); if (s === 256) break; if (s < 256) { room(1); out[o++] = s; continue; } const n = LEN[s - 257] + bits(LX[s - 257]), d = sym(dt), far = DIST[d] + bits(d < 4 ? 0 : (d >> 1) - 1); room(n); for (let i = 0; i < n; i++, o++) out[o] = out[o - far]; }
    }
    return out.slice(0, o);
}
