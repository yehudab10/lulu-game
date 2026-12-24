// features/gone/rules.js — 🧳 who has vanished, PURE (Node test `gonerules`): what a row in the list looks like, who fits, where they go, who makes room.
export const CAP = 24;               // people in the list at once (the ones she has met longest ago make room)
export const PER = 2;                // how many work at one place
const NOT = /kid|boy|girl|teen|baby|child|cheder|talmid|lulu|dina|avigail|animal|dog|cat|raccoon/i;
/** A grown-up's figure, and nobody of the family: only those can vanish. */
export const grownUp = key => typeof key === "string" && !!key && !NOT.test(key);
export const lady = key => /woman|mom|bubbe|lady|teller|morah|nurse/i.test(key || "");
const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const lines = v => (Array.isArray(v) ? v : v ? [v] : []).filter(x => typeof x === "string" && x.trim()).map(x => x.trim().slice(0, 170)).slice(0, 4);
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/** Whatever a feature (or an old save) hands in → a whole row, or null (nobody we can stand up). NAMES: silly new names to fall back on. */
export function clean(d, NAMES = { m: ["Moshe"], f: ["Malka"] }) {
    if (!d || typeof d !== "object") return null;
    const name = str(d.name, 40), key = d.key || "npcMan"; if (!name || !grownUp(key)) return null;
    const by = str(d.by, 24) || "town", id = str(d.id, 60) || `${by}:${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, f = d.lady != null ? !!d.lady : lady(key), N = f ? NAMES.f : NAMES.m;
    const colors = {}; if (d.colors && typeof d.colors === "object") for (const k of Object.keys(d.colors).slice(0, 8)) if (/^#[0-9a-f]{6}$/i.test(d.colors[k])) colors[k] = d.colors[k];
    return { id, name, key, colors, lady: f, wear: (Array.isArray(d.wear) ? d.wear : d.wear ? [d.wear] : []).filter(x => typeof x === "string").slice(0, 3), newName: str(d.newName, 40) || N[hash(id) % N.length],
        why: str(d.why, 170), by, place: str(d.place, 40), job: str(d.job, 40), first: lines(d.first), again: lines(d.again), found: +d.found || 0, met: Math.max(0, d.met | 0), n: Math.max(0, d.n | 0), keep: d.keep ? 1 : 0 };
}
/** Where there's room: the place asked for; full → the nearest thing to it (the same town, then the same country, then anywhere). places: { id: { town, region, room? } } */
export function placeFor(list, places, want, seed = "", region = "il") {
    const n = id => list.filter(e => e.place === id).length, P = places[want]; if (P && (P.room || n(want) < PER)) return want;
    const all = Object.keys(places).filter(id => !places[id].room), like = P || { region }, open = f => all.filter(id => f(places[id]) && n(id) < PER);
    for (const f of [p => P && p.town === like.town, p => p.region === like.region, () => true]) { const o = open(f); if (o.length) { const low = Math.min(...o.map(n)), q = o.filter(id => n(id) === low); return q[hash(seed) % q.length]; } }
    return all.filter(id => places[id].region === like.region).sort((a, b) => n(a) - n(b))[0] || all[0] || "";
}
/** Somebody new (or the same somebody again: one row a person, what she knows of them stays). → { e, out: [who made room] } | null */
export function add(list, d, places, { NAMES, n = 0, cap = CAP } = {}) {
    const e = clean(d, NAMES); if (!e) return null; const i = list.findIndex(x => x.id === e.id), old = i >= 0 ? list[i] : null;
    if (old) { list.splice(i, 1); e.found = old.found; e.met = old.met; e.n = old.n; if (!d.newName) e.newName = old.newName; if (!d.place) e.place = old.place; } else e.n = n;
    e.place = placeFor(list, places, e.place, e.id, d.region || "il"); list.push(e);
    const out = []; while (list.length > cap) { const j = leaver(list, e); if (j < 0) break; out.push(list.splice(j, 1)[0]); } return { e, out };
}
/** Who makes room: somebody she has met, longest ago; else whoever has been away longest. Never the new one, never one a story still needs (keep). */
function leaver(list, not) { let b = -1; list.forEach((x, i) => { if (x === not || x.keep) return; if (b < 0) { b = i; return; } const y = list[b]; if (!!x.found !== !!y.found ? x.found : x.found ? x.found < y.found : x.n < y.n) b = i; }); return b; }
/** Who stands at a place (the ones she hasn't met first). */
export const at = (list, place) => list.filter(e => e.place === place).sort((a, b) => !!a.found - !!b.found || a.n - b.n);
/** An old save's list → only whole rows, one a person, at places that exist. */
export function heal(raw, places, NAMES) { const out = []; for (const r of Array.isArray(raw) ? raw : []) { const e = clean(r, NAMES); if (!e || out.some(x => x.id === e.id)) continue; if (places && !places[e.place]) e.place = placeFor(out, places, "", e.id); out.push(e); } return out.slice(-CAP); }
