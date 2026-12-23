// features/computer/rules.js — 💻 the computers she can own, and the money of it (pure: node tests import it; no ctx, no page).
//
//   desk   it stands on the desk in her room (and in any home of hers); one of them stands there at a time, she picks which
//   bag    it goes with her: a bench, a chair, the parked car
//   room   how many apps of her own fit (the MOST any of hers gives, at every computer) · tabs: how many are open at once at THAT machine
//   big    how large its screen is on a big display (0 · 1 · 2; a phone's screen is always filled) · walls: desktop pictures it brings
// The first is every player's from the first minute, can't be sold, and does everything: a better one only adds (AGENTS rule 14).
export const MODELS = [
    { id: "l14", name: "Latke 14", price: 0, kind: "laptop", where: "desk", room: 12, tabs: 1, big: 0, walls: 1, color: "#6C7BD9", dark: "#4553A8", does: "Everything a computer does", line: "It runs hot. The N key has opinions." },
    { id: "l16", name: "Latke 16 Extra Crispy", price: 600, kind: "laptop", where: "desk", room: 16, tabs: 2, big: 1, walls: 3, color: "#C9822F", dark: "#8A5418", does: "Two apps open at once", line: "Two inches more. Golden brown on both sides." },
    { id: "togo", name: "Latke To Go", price: 1100, kind: "laptop", where: "bag", room: 16, tabs: 2, big: 0, walls: 3, color: "#FF7FB0", dark: "#C2447A", does: "Goes with you: a bench, the car", line: "Thin. Folds. Fits in a purse, like the original." },
    { id: "kugel", name: "The Kugel", price: 1400, kind: "desk", where: "desk", room: 24, tabs: 4, big: 2, walls: 5, color: "#E3B04B", dark: "#9A6B1E", does: "Four apps open, the biggest screen", line: "A desk machine. Feeds twelve. Weighs the same." },
];
export const BY_ID = Object.assign(Object.create(null), Object.fromEntries(MODELS.map(m => [m.id, m])));
/** What Getzel gives back for one: well under what any discount could make it cost. */
export const BACK = 0.4;
export const blank = () => ({ own: ["l14"], desk: "l14", tabs: [], wall: 0 });
/** An old, a broken or a hand-edited save → one that holds. */
export function sane(s) {
    const o = s && typeof s === "object" && !Array.isArray(s) ? s : {}, own = [...new Set(["l14"].concat(Array.isArray(o.own) ? o.own : []))].filter(id => BY_ID[id]);
    const desk = own.includes(o.desk) && BY_ID[o.desk].where === "desk" ? o.desk : best(own);
    return { own, desk, tabs: (Array.isArray(o.tabs) ? o.tabs : []).filter(x => typeof x === "string" && /^my\.\d{1,6}$/.test(x)).slice(-4), wall: Math.max(0, Math.min(walls(own) - 1, o.wall | 0)) };
}
/** The best of hers that stands on a desk. */
export const best = own => own.map(id => BY_ID[id]).filter(m => m && m.where === "desk").sort((a, b) => b.price - a.price)[0].id;
export const room = own => Math.max(...own.map(id => BY_ID[id].room));
export const walls = own => Math.max(...own.map(id => BY_ID[id].walls));
export const carries = own => own.some(id => BY_ID[id].where === "bag");
export const whyNot = (s, id) => (!BY_ID[id] ? "unknown" : s.own.includes(id) ? "owned" : "");
/** She has it now (the coins are somebody else's business). A desk one goes on the desk at once. */
export function take(s, id) { s.own.push(id); if (BY_ID[id].where === "desk") s.desk = id; }
export const backFor = id => Math.floor((BY_ID[id] ? BY_ID[id].price : 0) * BACK);
export const canSell = (s, id) => s.own.includes(id) && backFor(id) > 0;
/** Sold: gone, the best of the rest stands on the desk. Her apps are not in it. → coins */
export function sell(s, id) { if (!canSell(s, id)) return 0; s.own = s.own.filter(x => x !== id); if (s.desk === id) s.desk = best(s.own); s.wall = Math.min(s.wall, walls(s.own) - 1); return backFor(id); }
