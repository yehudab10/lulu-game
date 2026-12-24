// features/estate/rules.js — the estate's engine, pure (node runs it too: scripts/tests3d/estaterules.js). It works on the two saves themselves: f = save3d.f, s2 = the shared 2D save.
//   things(f, s2)               everything she'd leave: [{ id, key, field, sub }] (id = "yacht", "jewels:own:ring", "2d:ownedSkins:gold")
//   take(f, s2, blanks, o)      the moment she goes: names, troubles, debts and the estate leave the save. → { snap, left: [ids] }; o.keep = Set of ids she hid, o.estate / o.dies === false = not that half
//   undo(f, s2, snap)           as before she went, to the letter — whatever she got since stays hers (the switch off in the middle)
//   back(f, s2, snap)           she walks in: trouble, debt and bad come back whole, a name in part; a job and what was sold don't
//   audit(before, after, ids)   the lawyer's list against what really happened: { extra: changed and not on the list, missed: on the list and still there }
// Everything is changed IN PLACE, objects kept (features hold on to them).
import { MAP, MAP2 } from "./map.js";

/** How much of each kind comes back with her: 1 = all, 0.5 = the numbers by half (people forget), 0 = none. */
export const BACK = { trouble: 1, debt: 1, bad: 1, name: 0.5, job: 0 };
const isObj = v => !!v && typeof v === "object" && !Array.isArray(v), copy = v => (v === undefined ? undefined : structuredClone(v)), words = s => String(s || "").split(/\s+/).filter(Boolean);
const same = (a, b) => { if (a === b) return true; if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false; const A = Object.keys(a), B = Object.keys(b); return A.length === B.length && A.every(k => k in b && same(a[k], b[k])); };
/** o[k] = v, keeping the object that was there if both are of one kind. */
export function put(o, k, v) {
    const cur = o[k];
    if (v === undefined) delete o[k];
    else if (Array.isArray(cur) && Array.isArray(v)) cur.splice(0, cur.length, ...copy(v));
    else if (isObj(cur) && isObj(v)) { for (const q of Object.keys(cur)) if (!(q in v)) delete cur[q]; for (const q of Object.keys(v)) put(cur, q, v[q]); }
    else o[k] = copy(v);
}
const at = (o, path) => path.split(".").reduce((q, k) => (q == null ? undefined : q[k]), o);
/** What one thing in a list is called in an id: its own word, its key, or a mark made from what it is (its place in the list would change when another one leaves). */
export const subOf = (how, x) => { if (how !== "list") return String(x && x[how.slice(5)]); if (typeof x === "string") return x; const s = JSON.stringify(x) || ""; let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return "#" + h.toString(36); };
const estateOf = (key, m, s) => {
    const L = [], one = Object.keys(m.estate || {}).filter(k => m.estate[k] === "one");
    const h = s && one.length ? at(s, m.has || one[0]) : null;
    if (h || (h === 0 && m.zero)) L.push({ id: key, key, field: one[0], sub: null });
    for (const [field, how] of Object.entries(m.estate || {})) {
        const v = s && s[field]; if (how === "one" || !v) continue;
        const never = (m.never && m.never[field]) || [];
        if (how === "map") for (const sub of Object.keys(v)) L.push({ id: `${key}:${field}:${sub}`, key, field, sub });
        else if (Array.isArray(v)) v.forEach(x => { const sub = subOf(how, x); if (!never.includes(x)) L.push({ id: `${key}:${field}:${sub}`, key, field, sub }); });
    }
    return L;
};
export const things = (f, s2) => [...Object.entries(MAP).flatMap(([k, m]) => estateOf(k, m, f[k])), ...estateOf("2d", MAP2, s2)];
const bare = v => { if (Array.isArray(v)) { const a = v.map(bare).filter(x => x !== undefined); return a.length ? a : undefined; } if (isObj(v)) { const o = {}; for (const [k, x] of Object.entries(v)) { const y = bare(x); if (y !== undefined) o[k] = y; } return Object.keys(o).length ? o : undefined; } return v ? v : undefined; };
/** Is there anything in it for anybody to talk about? (a namespace tidied up by its feature is full of zeros, and they are nothing) */
export const matters = (key, s, blank) => { const m = MAP[key]; if (!m || !s) return false; if (m.when) return !!bare(at(s, m.when)); return dying(key, s, m).some(([q]) => { const a = bare(s[q]); return a !== undefined && !same(a, bare((blank || {})[q])); }); };
/** The saved fields of one namespace that go with her name: [[field, kind]]. */
export function dying(key, s, m = MAP[key]) {
    const L = []; for (const [kind, list] of Object.entries((m && m.dies) || {})) for (const w of words(list)) { if (w === "*") { for (const k of Object.keys(s || {})) if (k !== "v") L.push([k, kind]); } else if (s && s[w] !== undefined) L.push([w, kind]); }
    return L;
}
const BLANK2 = { wanted: undefined, lockup: null, convictions: 0, offenses: 0 };

export function take(f, s2, blanks, o = {}) {
    const keep = o.keep || new Set(), snap = { v: 1, f: {}, s2: {}, took: [] }, left = [];
    const all = things(f, s2), stay = new Set(all.filter(t => keep.has(t.id)).map(t => t.id));
    const save = (box, key, src, field) => { const b = key === "2d" ? box.s2 : (box.f[key] = box.f[key] || {}); if (!(field in b)) b[field] = src[field] === undefined ? null : copy(src[field]); };
    const go = (key, m, s, bl) => {
        if (!s) return;
        if (o.dies !== false) for (const [field] of dying(key, s, m)) { if (same(s[field], bl[field])) continue; save(snap, key, s, field); put(s, field, bl[field]); }
        if (o.estate === false) return;
        const mine = all.filter(t => t.key === key && !stay.has(t.id)); if (!mine.length) return;
        for (const t of mine) { left.push(t.id); snap.took.push(t.id); }
        if (mine.some(t => t.id === key)) for (const field of Object.keys(m.estate).filter(k => m.estate[k] === "one")) { if (s[field] === undefined) continue; save(snap, key, s, field); put(s, field, bl[field]); }
        for (const [field, how] of Object.entries(m.estate)) {
            const gone = new Set(mine.filter(t => t.field === field && t.sub != null).map(t => t.sub)); if (!gone.size) continue;
            save(snap, key, s, field);
            if (how === "map") for (const sub of gone) delete s[field][sub];
            else { const a = s[field], was = a.slice(); a.length = 0; for (const x of was) if (!gone.has(subOf(how, x))) a.push(x); }
            for (const [k2, m2] of [[key, m], ...Object.entries(MAP).filter(([, q]) => q.of === key)]) for (const w of words(m2.follows)) { const t2 = f[k2] && f[k2][w]; if (!isObj(t2)) continue; for (const sub of gone) if (sub in t2) { save(snap, k2, f[k2], w); delete t2[sub]; } }
        }
    };
    for (const [key, m] of Object.entries(MAP)) go(key, m, f[key], blanks[key] || {});
    go("2d", MAP2, s2, BLANK2);
    if (s2 && Array.isArray(s2.ownedSkins) && s2.selectedSkin && !s2.ownedSkins.includes(s2.selectedSkin) && left.includes("2d:ownedSkins:" + s2.selectedSkin)) { snap.s2.selectedSkin = s2.selectedSkin; s2.selectedSkin = "pink"; }
    return { snap, left };
}

const idOf = (key, field, x) => { const m = key === "2d" ? MAP2 : MAP[key], how = (m && m.estate && m.estate[field]) || "list"; return subOf(how, x); };
export function undo(f, s2, snap) {
    const go = (key, s, was) => { for (const [field, v] of Object.entries(was)) {
        const cur = s[field];
        if (Array.isArray(v) && Array.isArray(cur)) { const have = new Set(v.map(x => idOf(key, field, x))), more = cur.filter(x => !have.has(idOf(key, field, x))); put(s, field, [...v, ...more]); }
        else if (isObj(v) && isObj(cur)) { for (const k of Object.keys(v)) put(cur, k, v[k]); }
        else put(s, field, v);
    } };
    for (const [key, was] of Object.entries(snap.f || {})) if (f[key]) go(key, f[key], was);
    if (s2) go("2d", s2, snap.s2 || {});
}
/** One thing of the estate back in her hands (she bought it, won it, talked somebody out of it). → true when it is hers again */
export function give(f, s2, snap, id) {
    const [key, field, ...rest] = id.split(":"), sub = rest.join(":"), m = key === "2d" ? MAP2 : MAP[key], s = key === "2d" ? s2 : f[key], was = key === "2d" ? snap.s2 : (snap.f || {})[key]; if (!m || !s || !was) return false;
    if (!field) { for (const q of Object.keys(m.estate).filter(k => m.estate[k] === "one")) if (q in was) put(s, q, was[q]); return true; }
    const how = m.estate[field], v = was[field]; if (!v) return false;
    if (how === "map") { if (!(sub in v)) return false; s[field] = s[field] || {}; put(s[field], sub, v[sub]); for (const [k2, m2] of [[key, m], ...Object.entries(MAP).filter(([, q]) => q.of === key)]) for (const w of words(m2.follows)) { const old = ((snap.f || {})[k2] || {})[w]; if (old && sub in old && isObj(f[k2] && f[k2][w])) put(f[k2][w], sub, old[sub]); } return true; }
    const x = v.find(q => subOf(how, q) === sub); if (x === undefined) return false; if (!s[field].some(q => subOf(how, q) === sub)) s[field].push(copy(x)); return true;
}
/** The numbers in it by half; words, dates and lists as they were. */
export const part = (v, k) => (typeof v === "number" ? (Math.abs(v) < 1e6 ? Math.round(v * k) : v) : isObj(v) ? Object.fromEntries(Object.entries(v).map(([q, x]) => [q, part(x, k)])) : copy(v));
export function back(f, s2, snap) {
    const go = (key, s, m, was) => { if (!s) return; const kinds = new Map(dying(key, Object.assign({}, was, s), m)); for (const [field, v] of Object.entries(was)) { const k = BACK[kinds.get(field)]; if (!k) continue; const one = { [field]: k < 1 ? part(v, k) : v }; merge(s, one); } };
    for (const [key, was] of Object.entries(snap.f || {})) go(key, f[key], MAP[key], was);
    if (s2) go("2d", s2, MAP2, snap.s2 || {});
}
/** What she built up as somebody else counts too: the bigger number, both lists, both sets of names. */
function merge(s, was) { for (const [k, v] of Object.entries(was)) { const c = s[k]; if (typeof v === "number" && typeof c === "number") s[k] = Math.max(c, v); else if (Array.isArray(v) && Array.isArray(c)) { for (const x of v) if (!c.some(y => same(x, y))) c.push(copy(x)); } else if (isObj(v) && isObj(c)) merge(c, v); else if (c == null || c === "" || c === false || Array.isArray(v) || isObj(v)) s[k] = copy(v); } }

/** Every field of the two saves that differs, as "key.field". */
export function changed(a, b) { const L = []; for (const k of new Set([...Object.keys(a.f), ...Object.keys(b.f)])) { const x = a.f[k] || {}, y = b.f[k] || {}; for (const q of new Set([...Object.keys(x), ...Object.keys(y)])) if (!same(x[q], y[q])) L.push(`${k}.${q}`); } for (const q of new Set([...Object.keys(a.s2), ...Object.keys(b.s2)])) if (!same(a.s2[q], b.s2[q])) L.push(`2d.${q}`); return L.sort(); }
export function audit(before, after, left) {
    const ok = new Set(["2d.selectedSkin"]), gone = new Set(left);
    for (const [k, m] of Object.entries(MAP)) { for (const [q] of dying(k, before.f[k], m)) ok.add(`${k}.${q}`); for (const w of words(m.follows)) ok.add(`${k}.${w}`); }
    for (const [q] of dying("2d", before.s2, MAP2)) ok.add(`2d.${q}`);
    for (const t of things(before.f, before.s2)) if (gone.has(t.id)) for (const q of t.sub == null ? Object.keys(MAP[t.key].estate) : [t.field]) ok.add(`${t.key}.${q}`);
    const now = new Set(things(after.f, after.s2).map(t => t.id)), was = things(before.f, before.s2).map(t => t.id);
    return { extra: changed(before, after).filter(x => !ok.has(x)), missed: left.filter(id => now.has(id)), lost: was.filter(id => !now.has(id) && !gone.has(id)) };
}
