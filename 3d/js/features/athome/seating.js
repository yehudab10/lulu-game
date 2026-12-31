// features/athome/seating.js — WHO SITS WHERE (season 2, 2.2; docs/next/home/housewarming.md): only the reckoning, no picture and no word. Nine chairs in one row that goes round the table and doesn't close: near left, up that side, the far end,
// down the other side to near right (lying down: front left, the left end, the five at the back, the right end, front right). So turning the phone gives nobody another neighbor. Eight guests, one chair is free.
//     const S = seating()   S.at: { bubbe: 1, … }   S.go("bubbe", 5): she's there now, and whoever sat there sits where she was   S.sees("bubbe") → { fit: ["adler"], bad: [], side }   S.happy() → 0 … 8   S.sorted(): how Ima and Mrs. Adler would have it
export const WHO8 = ["bubbe", "zaidy", "adler", "six", "marisol", "robe", "kaminer", "ima"], CHAIRS9 = 9;
/** Who likes to sit beside whom, and who doesn't. Nobody in the game ever says so. */
export const FITS = [["bubbe", "adler"], ["ima", "marisol"], ["kaminer", "zaidy"], ["six", "marisol"], ["robe", "zaidy"]], CLASHES = [["adler", "robe"], ["bubbe", "ima"], ["kaminer", "six"]];
/** Every table at which all eight are happy (there are 132), each as a list of nine: who sits on which chair, "" the free one. Looked up once, a chair at a time, and given up as soon as somebody can't be happy any more */
let best = null; export function everybody() {
    if (best) return best; best = []; const row = [], all = [...WHO8, ""], ok = i => { const n = row[i]; if (!n) return true; const l = [row[i - 1], row[i + 1]]; return l.some(q => q && has(FITS, n, q)) && !l.some(q => q && has(CLASHES, n, q)); };
    const next = () => { const i = row.length; if (i > 1 && !ok(i - 2)) return; if (i === CHAIRS9) { if (ok(8)) best.push([...row]); return; } for (const n of all) if (!row.includes(n)) { row.push(n); next(); row.pop(); } }; next(); return best;
}
const has = (L, a, b) => L.some(([x, y]) => x === a && y === b || x === b && y === a);
/** All wrong: nobody beside the one they'd like, all three quarrels at the table, the free chair beside Zaidy. Mrs. Adler is at the far end: small as she is, nobody would see her behind the man from six. Three moves away from the laugh at the least, five from everybody happy; no table is farther than three from the laugh */
export const START = { zaidy: 0, bubbe: 2, ima: 3, adler: 4, robe: 5, six: 6, kaminer: 7, marisol: 8 };
export const LAUGHS = 6;          // (so many have to be happy for the whole table to laugh)
export function seating(at = START) {
    const S = { at: { ...at }, on: c => WHO8.find(n => S.at[n] === c) || null,
        go(n, c) { const was = S.at[n], o = S.on(c); if (was === c) return null; S.at[n] = c; if (o) S.at[o] = was; return o; },
        beside: n => [-1, 1].map(d => ({ d, n: S.on(S.at[n] + d) })).filter(q => q.n),
        sees(n) { const B = S.beside(n), f = B.filter(q => has(FITS, n, q.n)), b = B.filter(q => has(CLASHES, n, q.n)); return { fit: f.map(q => q.n), bad: b.map(q => q.n), side: f.length ? f.length > 1 ? 0 : f[0].d : b.length ? b[0].d : 0 }; },
        glad(n) { const q = S.sees(n); return q.fit.length > 0 && !q.bad.length; }, happy: () => WHO8.filter(S.glad).length, pairs: () => FITS.filter(([a, b]) => Math.abs(S.at[a] - S.at[b]) === 1),
        /** the shortest way to a table that laughs, as a list of [who, chair] (they get up one after the other) */
        sorted() { let F = [[{ ...S.at }, []]]; const seen = new Set(), key = a => WHO8.map(n => a[n]).join(""); for (let d = 0; d < 6; d++) { const N = []; for (const [a, l] of F) { const T = seating(a); if (T.happy() >= LAUGHS) return l; for (const n of WHO8) for (let c = 0; c < CHAIRS9; c++) { if (a[n] === c) continue; const U = seating(a); U.go(n, c); const k = key(U.at); if (seen.has(k)) continue; seen.add(k); N.push([U.at, [...l, [n, c]]]); } } F = N; } return []; } };
    /** how they'd go on by themselves, once six are happy: { way: how many moves are left till everybody is, n, c: the next one of them, who's better off beside whom than now }. Never one after which fewer than six are happy; null: there's none */
    S.onward = () => { const now = Array.from({ length: CHAIRS9 }, (_, c) => S.on(c) || ""), far = l => { const a = [...now]; let k = 0; for (let i = 0; i < CHAIRS9; i++) if (a[i] !== l[i]) { const j = a.indexOf(l[i]); a[j] = a[i]; a[i] = l[i]; k++; } return k; }; let way = 9, L = []; for (const l of everybody()) { const k = far(l); if (k < way) { way = k; L = []; } if (k === way) L.push(l); } let q = null; if (way) for (const l of L) for (const n of WHO8) { const c = l.indexOf(n); if (S.at[n] === c) continue; const T = seating(S.at); T.go(n, c); const h = T.happy() + (S.glad(n) ? 0 : 0.5); if (h >= LAUGHS && (!q || h > q.h)) q = { way, n, c, h }; } return q || (way ? { way } : { way: 0 }); };
    return S;
}
