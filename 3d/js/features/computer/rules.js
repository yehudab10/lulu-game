// features/computer/rules.js — 💻 the computers she can own, and the money of it (pure: node tests import it; no ctx, no page).
//
//   desk   it stands on the desk in her room (and in any home of hers); one of them stands there at a time, she picks which
//   bag    it goes with her: a bench, a chair, the hood of her car, the parked car
//   goes   a laptop she may take along (the free one is her room's own and stays) · at (in her save): where one is that isn't where it belongs
//   room   how many apps of her own fit (the MOST any of hers gives, at every computer) · tabs: how many are open at once at THAT machine
//   big    how large its screen is on a big display (0 · 1 · 2; a phone's screen is always filled) · walls: desktop pictures it brings
//   sys    whose it is, and so what is on its screen: "dreidel" (style.js) | "kumquat" (kumquat.js) — the same apps, the same drafts · back: what Getzel gives for it
// The first is every player's from the first minute, can't be sold, and does everything: a better one only adds (AGENTS rule 14).
export const MODELS = [
    { id: "l14", name: "Latke 14", price: 0, kind: "laptop", where: "desk", sys: "dreidel", room: 12, tabs: 1, big: 0, walls: 1, color: "#6C7BD9", dark: "#4553A8", does: "Everything a computer does", line: "It runs hot. The N key has opinions." },
    { id: "l16", name: "Latke 16 Extra Crispy", price: 600, kind: "laptop", where: "desk", goes: 1, sys: "dreidel", room: 16, tabs: 2, big: 1, walls: 3, color: "#C9822F", dark: "#8A5418", does: "Two apps open at once", line: "Two inches more. Golden brown on both sides." },
    { id: "togo", name: "Latke To Go", price: 1100, kind: "laptop", where: "bag", goes: 1, sys: "dreidel", room: 16, tabs: 2, big: 0, walls: 3, color: "#FF7FB0", dark: "#C2447A", does: "Goes with you: a bench, the car", line: "Thin. Folds. Fits in a purse, like the original." },
    { id: "kugel", name: "The Kugel", price: 1400, kind: "desk", where: "desk", sys: "dreidel", room: 24, tabs: 4, big: 2, walls: 5, color: "#E3B04B", dark: "#9A6B1E", does: "Four apps open, the biggest screen", line: "A desk machine. Feeds twelve. Weighs the same." },
    { id: "slice", name: "Kumquat Slice", price: 2400, kind: "laptop", where: "bag", goes: 1, sys: "kumquat", room: 16, tabs: 2, big: 0, walls: 1, color: "#FFFDF8", dark: "#FF8A3D", does: "One button. Your phone always knows where it is", line: "We took everything out until it was finished." },
    { id: "zest", name: "Kumquat Slice Zest", price: 3900, kind: "laptop", where: "bag", goes: 1, sys: "kumquat", room: 20, tabs: 3, big: 1, walls: 1, color: "#3E5C46", dark: "#FF8A3D", does: "The Slice, in green, with three apps open", line: "It's the Slice. It's green. You'll know. So will they." },
    { id: "whole", name: "The Whole Kumquat", price: 5200, kind: "desk", where: "desk", sys: "kumquat", room: 24, tabs: 4, big: 2, walls: 1, color: "#FF9A4D", dark: "#E8590C", does: "Four apps open, on a round screen", line: "It rolls. The stand is sold separately." },
];
/** What Kumquat sells beside them: one thing each does, said plainly. for: the machines it is for */
export const EXTRAS = [
    { id: "stand", name: "The Stand", price: 400, for: ["whole"], does: "It stands", line: "Before the Stand, it leans on your books. After the Stand, it stands." },
    { id: "plug", name: "The Plug", price: 120, for: ["slice", "zest", "whole"], does: "Something for the hole", line: "The Slice has one hole. This goes in it. It's not clear what happens next." },
];
export const XBY = Object.fromEntries(EXTRAS.map(x => [x.id, x]));
export const BY_ID = Object.assign(Object.create(null), Object.fromEntries(MODELS.map(m => [m.id, m])));
/** What Getzel gives back for one: well under what any discount could make it cost. */
export const BACK = 0.4;
export const backRate = id => (BY_ID[id] && BY_ID[id].sys === "kumquat" ? 0.25 : BACK);          // ("it's orange. Who wants orange?")
export const blank = () => ({ own: ["l14"], desk: "l14", tabs: [], wall: 0, at: {}, hurt: {}, stick: {}, extra: [], cur: "", last: "", sat: 0, said: {} });
const SPOTS = ["home", "bag", "out", "handed", "sold"], num = v => (Number.isFinite(+v) ? +v : 0), obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {}), text = (v, n) => String(v == null ? "" : v).replace(/[<>&"]/g, "").slice(0, n);
/** Where one of hers is: "home" | "bag" | "out" (lying where she left it) | "handed" (lost property, at the precinct) | "sold" (on a blanket on Avenue J). */
export const where = (s, id) => { const a = s.at && s.at[id], m = BY_ID[id]; return a && m && m.goes ? a.k : m && m.where === "bag" ? "bag" : "home"; };
export const gone = (s, id) => ["out", "handed", "sold"].includes(where(s, id));
/** Put one somewhere. o: { town, x, z, r, name } for "out"; name = the words she'd use for where it was. */
export function put(s, id, k, o = {}) { const m = BY_ID[id]; if (!m || !m.goes || !s.own.includes(id) || !SPOTS.includes(k)) return false; const was = s.at[id] || {}; if (k === (m.where === "bag" ? "bag" : "home")) delete s.at[id]; else s.at[id] = Object.assign({ k }, k === "out" ? { town: text(o.town, 24), x: num(o.x), z: num(o.z), y: num(o.y), r: num(o.r) } : {}, { name: text(o.name || was.name, 40) }); if (s.desk === id && k !== "home") s.desk = best(s.own.filter(x => where(s, x) === "home")); return true; }
/** The ones in her bag; the one she used last comes first. */
export const inBag = s => s.own.filter(id => BY_ID[id].kind === "laptop" && where(s, id) === "bag").sort((a, b) => (b === s.cur) - (a === s.cur) || BY_ID[b].price - BY_ID[a].price);
/** Stickers: the maker's own hand puts one on the lid when she buys it, and that is how she proves it's hers. */
export const STICKERS = [{ id: "pickle", name: "A pickle in sunglasses" }, { id: "bus", name: "A bus with a face" }, { id: "fish", name: "A fish that says NU?" }, { id: "sock", name: "One sock" }, { id: "moon", name: "The moon, smiling" }, { id: "egg", name: "A fried egg" }];
export const sticker = (s, id) => STICKERS.find(x => x.id === (s.stick && s.stick[id])) || STICKERS[[...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % STICKERS.length];
/** An old, a broken or a hand-edited save → one that holds. */
export function sane(s) {
    const o = s && typeof s === "object" && !Array.isArray(s) ? s : {}, own = [...new Set(["l14"].concat(Array.isArray(o.own) ? o.own : []))].filter(id => BY_ID[id]);
    const at = {}, hurt = {}, stick = {}; for (const id of own) { const a = obj(o.at)[id]; if (BY_ID[id].goes && a && typeof a === "object" && SPOTS.includes(a.k) && a.k !== (BY_ID[id].where === "bag" ? "bag" : "home")) at[id] = Object.assign({ k: a.k, name: text(a.name, 40) }, a.k === "out" ? { town: text(a.town, 24), x: num(a.x), z: num(a.z), y: num(a.y), r: num(a.r) } : {}); if (obj(o.hurt)[id]) hurt[id] = obj(o.hurt)[id] === 2 ? 2 : 1; const k = obj(o.stick)[id]; if (STICKERS.some(x => x.id === k)) stick[id] = k; }
    const home = own.filter(id => where({ at }, id) === "home"), desk = home.includes(o.desk) ? o.desk : best(home), extra = [...new Set(Array.isArray(o.extra) ? o.extra : [])].filter(id => XBY[id]);
    return { at, hurt, stick, extra, cur: own.includes(o.cur) ? o.cur : "", last: /^my\.\d{1,6}$/.test(o.last) ? o.last : "", sat: Math.max(0, num(o.sat) | 0), said: Object.assign({}, obj(o.said)), own, desk, tabs: (Array.isArray(o.tabs) ? o.tabs : []).filter(x => typeof x === "string" && /^my\.\d{1,6}$/.test(x)).slice(-4), wall: Math.max(0, Math.min(walls(own) - 1, o.wall | 0)) };
}
/** The best of hers that stands on a desk. */
export const best = own => own.map(id => BY_ID[id]).filter(m => m && (m.where === "desk" || m.goes)).sort((a, b) => b.price - a.price)[0].id;
export const room = own => Math.max(...own.map(id => BY_ID[id].room));
export const walls = own => Math.max(...own.map(id => BY_ID[id].walls));
export const whyNot = (s, id) => (!BY_ID[id] ? "unknown" : s.own.includes(id) ? "owned" : "");
/** She has it now (the coins are somebody else's business). A desk one goes on the desk at once. */
export function take(s, id) { s.own.push(id); if (BY_ID[id].where === "desk") s.desk = id; else s.cur = id; const free = STICKERS.filter(x => !Object.values(s.stick).includes(x.id)); s.stick[id] = (free.length ? free : STICKERS)[(s.own.length * 5 + BY_ID[id].price / 100) % (free.length || STICKERS.length) | 0].id; }
export const backFor = id => Math.floor((BY_ID[id] ? BY_ID[id].price : 0) * backRate(id));
export const canSell = (s, id) => s.own.includes(id) && backFor(id) > 0 && !gone(s, id);          // (what isn't here can't be sold)
/** Sold: gone, the best of the rest stands on the desk. Her apps are not in it. → coins */
export function sell(s, id) { if (!canSell(s, id)) return 0; drop(s, id); s.wall = Math.min(s.wall, walls(s.own) - 1); return backFor(id); }
/** One of hers is hers no more. */
export function drop(s, id) { s.own = s.own.filter(x => x !== id); for (const k of ["at", "hurt", "stick"]) delete s[k][id]; if (s.cur === id) s.cur = ""; if (s.desk === id) s.desk = best(s.own.filter(x => where(s, x) === "home")); }
export const extraFor = (s, id) => EXTRAS.filter(x => x.for.includes(id) && s.extra.includes(x.id)).map(x => x.id);

// ── lost, found, and who was honest about it (carry.js is the street) ──
export const CARRY = { honest: 0.7, near: 11, far: 60, thief: { hand: 0.75, bag: 0.22 }, crack: 0.45, tape: 15, bar: 240, buy: 0.2, runSeen: 0.3 };
/** She walked away from it, or it slid off the hood: who picks it up? r: a throw → "handed" | "sold" */
/** She got up from the bench without it: the third time, and then about every ninth. (It lies there, she notices a few steps on, and it's a few steps back.) */
export const forgets = n => n >= 3 && (n - 3) % 9 === 0;
export const finder = r => (r < CARRY.honest ? "handed" : "sold");
/** What the man with the blanket asks for hers. */
export const blanketPrice = id => Math.max(60, Math.round(BY_ID[id].price * CARRY.buy / 10) * 10);
/** "What's on the lid?" → three of them, hers among them. */
export function lidAsk(s, id, r) { const mine = sticker(s, id), o = STICKERS.filter(x => x.id !== mine.id), a = o[Math.floor(r * o.length) % o.length], b = o[(Math.floor(r * o.length) + 2) % o.length], L = [a, b]; L.splice(Math.floor(r * 997) % 3, 0, mine); return { list: L, right: L.indexOf(mine) }; }
