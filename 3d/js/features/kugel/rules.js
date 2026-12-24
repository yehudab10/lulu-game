// features/kugel/rules.js — the arithmetic, pure (node: scripts/tests3d/kugelrules.js). It only ever costs: no road here pays a coin.
import { CREW, PRICE, crewById, billOf } from "./data.js";

export const h01 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
export const blank = () => ({ met: 0, days: [], n: 14, ate: 0, paid: 0, saw: 0, clues: [], key: 0, down: 0, end: "", out: [], left: {}, washed: 0, secret: 0, back: [], told: 0, why: 0, jams: 0, seen: {} });
export function clean(S) {
    const b = blank(); for (const k in b) if (S[k] === undefined || S[k] === null || typeof S[k] !== typeof b[k] || Array.isArray(S[k]) !== Array.isArray(b[k])) S[k] = b[k];
    if (!["", "quiet", "told", "own"].includes(S.end)) S.end = "";
    S.out = [...new Set(S.out)].filter(crewById); S.back = S.back.filter(crewById); S.days = S.days.slice(-40); for (const k in S.left) if (!crewById(k) || !(S.left[k] >= 0)) delete S.left[k]; return S;
}
/** What somebody down there still owes. */
export const owes = (S, id) => { const c = crewById(id); return !c || S.out.includes(id) ? 0 : S.left[id] != null ? Math.min(c.bill, S.left[id]) : c.bill; };
/** Who is still down there (Mr. Hersh only once she has seen him go, or she has been down). */
export const below = S => (S.end === "told" ? [] : CREW.filter(c => !S.out.includes(c.id) && (c.id !== "hersh" || S.saw || S.down)));
/** Another played day on which she walked past. → is it a new one */
export function pass(S, day) { if (S.days.includes(day)) return false; S.days.push(day); if (!S.end || S.end === "quiet") S.n += 2 + (S.days.length % 3); if (S.days.length > 40) S.days.shift(); return true; }
/** How much stands on the sidewalk: what the crew left + more with every day she comes by. */
export const pile = S => (S.end === "told" || S.end === "own" ? { of: [], more: 0 } : { of: below(S).map(c => c.left), more: Math.min(5, S.days.length) });
/** Pay it for them. → coins or −1 */
export function settle(S, id, purse) { const n = owes(S, id); if (!n) return -1; if (purse < n) return -1; free(S, id); return n; }
export function free(S, id) { if (!crewById(id) || S.out.includes(id)) return false; S.out.push(id); S.back.push(id); delete S.left[id]; return true; }
/** One clean plate off somebody's bill. → what's left (0 = they can go) */
export function plate(S, id) { const n = owes(S, id); if (!n) return 0; const m = Math.max(0, n - PRICE.plate); S.left[id] = m; S.washed++; if (!m) free(S, id); return m; }
export function buy(S, purse) { if (S.end === "own" || purse < PRICE.place) return -1; S.end = "own"; S.why = 1; for (const c of CREW) if (!S.out.includes(c.id)) S.out.push(c.id); S.back = []; return PRICE.place; }
export function tell(S) { if (S.end === "own" || S.end === "told") return false; S.end = "told"; S.told = 1; S.back = below({ ...S, end: "" }).map(c => c.id); for (const c of CREW) if (!S.out.includes(c.id)) S.out.push(c.id); return true; }
export function hush(S) { if (S.end) return false; S.end = "quiet"; return true; }
/** Does the dish lift get stuck on this visit? Every other one, and always when a friend took the other bowl. (Never the first time, never when everybody has gone home.) */
export const jams = (S, friends = 0) => S.down >= 2 && S.end !== "told" && (friends > 0 || S.down % 2 === 0);
/** What her dinner costs today. */
export const dinner = S => (S.end === "quiet" ? 0 : S.end ? PRICE.fair : billOf());
