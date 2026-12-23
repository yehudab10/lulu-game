// features/bigshot/rules.js — 🕴️ the entourage's rules, pure (node: scripts/tests3d/bigshotrules.js). Coins only ever leave.
import { TUNE, PEOPLE, ORDER } from "./data.js";
import { BEATS } from "./beats.js";

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** A steady 0…1 for a key (never the same row of numbers for two people). */
export function h01(k) { let h = 2166136261; const s = String(k); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
export const blank = day => ({ mood: TUNE.start, since: day | 0, done: [] });
export const wages = ids => ids.reduce((n, id) => n + (PEOPLE[id] ? PEOPLE[id].wage : 0), 0);
export const signOn = id => PEOPLE[id].wage * TUNE.sign;

/** Who wants a word next: { id, who } | null. crew = { id: { mood, done: [] } }, last = the id who spoke last.
 *  An unhappy one first (he has already talked to somebody else); then the one who has waited longest for a turn, in his own order. */
export function nextBeat(crew, last = "", n = 0) {
    const ids = ORDER.filter(id => crew[id]);
    for (const id of ids) if (crew[id].mood <= 0 && !crew[id].done.includes("sold")) return { id: "sold", who: id };
    const open = [];
    for (const id of ids) {
        const b = BEATS.find(x => x.who === id && !x.low && !crew[id].done.includes(x.id) && (!x.with || crew[x.with]));
        if (b) open.push({ id: b.id, who: id, n: crew[id].done.length + (id === last ? 1.5 : 0) + h01(`${id}|${n}`) * 0.4 });
    }
    open.sort((a, b) => a.n - b.n);
    return open.length ? { id: open[0].id, who: open[0].who } : null;
}
export const beat = id => BEATS.find(b => b.id === id) || null;
/** An answer lands: his mood, the other one's. */
export function settle(crew, who, id, x) {
    const c = crew[who]; if (!c) return;
    c.mood = clamp(c.mood + (x.mood || 0), 0, TUNE.moodMax);
    if (!c.done.includes(id)) c.done.push(id);
    const b = beat(id);
    if (b && b.with && crew[b.with]) { crew[b.with].mood = clamp(crew[b.with].mood + (x.other || 0), 0, TUNE.moodMax); }
}
/** Mr. Zeitlin is `behind` weeks: → { grumble: bool, leave: the id who goes today | null }. The unhappiest first. */
export function unpaid(crew, behind) {
    const ids = ORDER.filter(id => crew[id]);
    if (!ids.length || behind < TUNE.grumble) return { grumble: false, leave: null };
    if (behind < TUNE.leaveAt) return { grumble: true, leave: null };
    return { grumble: false, leave: ids.slice().sort((a, b) => crew[a].mood - crew[b].mood || ORDER.indexOf(b) - ORDER.indexOf(a))[0] };
}
/** How many of them come into a room of this floor (m²)… `no` = they're never let in. */
export const roomFor = (area, no) => (no || area < TUNE.roomArea ? 0 : area < TUNE.roomMany ? 1 : 2);
