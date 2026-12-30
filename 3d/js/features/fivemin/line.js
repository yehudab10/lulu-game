// features/fivemin/line.js — THE CARS' LINE (chapter 5.6, chapter 6): one line to drive along, out of everything that was written (wrote.js).
import { read, SHEET } from "./wrote.js";
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
/** THE CARS' LINE: for each bit of road the middle of all the coins there, rounded off until a minivan can do it. → [[u, v], …], every 2 m from 0 to the end; where nothing lies it goes straight on. */
export function road(coins, o = {}) {
    if (typeof coins === "string") coins = read(coins);
    const D = 2, n = SHEET.len / D + 1, wide = o.wide || 4.5, L = new Array(n).fill(null); for (let i = 0; i < n; i++) { let w = 0, s = 0; for (const c of coins) { const d = (c.u - i * D) / wide; if (d > 2.6 || d < -2.6) continue; const k = Math.exp(-d * d); w += k; s += k * c.v; } if (w > 0.08) L[i] = s / w; }
    if (!L.some(v => v != null)) return L.map((_, i) => [i * D, 0]);
    for (let i = 0; i < n; i++) if (L[i] == null) { let a = i, b = i; while (a >= 0 && L[a] == null) a--; while (b < n && L[b] == null) b++; L[i] = a < 0 ? L[b] : b >= n ? L[a] : L[a] + (L[b] - L[a]) * (i - a) / (b - a); }
    let q = L.map(v => cl(v, -5.6, 5.6)); for (let k = 0; k < 6; k++) q = q.map((v, i) => (q[Math.max(0, i - 1)] + 2 * v + q[Math.min(n - 1, i + 1)]) / 4); const max = 0.42 * D; for (let i = 1; i < n; i++) q[i] = cl(q[i], q[i - 1] - max, q[i - 1] + max); for (let i = n - 2; i >= 0; i--) q[i] = cl(q[i], q[i + 1] - max, q[i + 1] + max); return q.map((v, i) => [i * D, v]);
}
