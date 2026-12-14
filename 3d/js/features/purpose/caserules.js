// features/purpose/caserules.js — 🧳 HER SUITCASE, THE RULES (stage 3a; pure: no imports, no DOM — test purpose3 runs
// them by themselves). One record, saved by the caller:
//   { where, cap, items: [goodId…], home: { goodId: n }, trip }
// where:  "home"     in the closet — no trip
//         "hand"     she's wheeling it (an airport hall)
//         "hold"     checked: in the plane's belly
//         "carousel" going round at Ben Gurion, waiting for her
//         "room"     abroad, open by her bed — what she buys there goes IN it
//         "lost"     she came home without it (deported): it waits at TKA's counter in Terminal 4½, with what's in it
//         "unpack"   home again, still packed — one ✋ puts it all on her shelf
// Never more than `cap` things (economy 4, business 8); a thing is in the suitcase OR on the shelf, never both, so a
// reload at any moment duplicates nothing.

export const CASE_SIZE = { economy: 4, business: 8 };
export const WHERE = ["home", "hand", "hold", "carousel", "room", "lost", "unpack"];
export const fresh = () => ({ where: "home", cap: 0, items: [], home: {}, trip: 0 });
export const capOf = cls => CASE_SIZE[cls] || CASE_SIZE.economy;

/** Make a loaded record safe (an old / hand-edited save). */
export function heal(S) {
    if (!WHERE.includes(S.where)) S.where = "home";
    if (!Array.isArray(S.items)) S.items = [];
    if (!S.home || typeof S.home !== "object") S.home = {};
    S.cap = Math.max(0, Math.min(CASE_SIZE.business, S.cap | 0));
    if (S.where !== "home" && !S.cap) S.cap = CASE_SIZE.economy;
    if (S.items.length > S.cap) S.items.length = S.cap;
    for (const k of Object.keys(S.home)) { S.home[k] = Math.max(0, S.home[k] | 0); if (!S.home[k]) delete S.home[k]; }
    S.trip = S.trip | 0;
    return S;
}
/** A ticket was bought: the suitcase comes out of the closet, sized by the class. (Already out: only ever bigger.) */
export function start(S, cls) {
    const cap = capOf(cls);
    if (S.where === "home") { S.where = "hand"; S.cap = cap; S.items = []; S.trip = (S.trip | 0) + 1; return true; }
    if (cap > S.cap) { S.cap = cap; return true; }
    return false;
}
/** The legal moves (a move that isn't one changes nothing → false). */
const MOVES = {
    hand: ["hold", "room", "unpack"], hold: ["carousel", "hand"], carousel: ["hand", "room"], room: ["hand"], lost: ["hand"], unpack: [], home: [],
};
export function move(S, to) {
    if (to === "lost") { if (S.where === "home" || S.where === "unpack") return false; S.where = "lost"; return true; }
    if (!(MOVES[S.where] || []).includes(to)) return false;
    S.where = to;
    return true;
}
/** Can a thing go in right now? → "" (yes) | "away" (no suitcase with her abroad) | "full" */
export function cant(S) {
    if (S.where !== "room" && S.where !== "hand" && S.where !== "carousel") return "away";
    return S.items.length >= S.cap ? "full" : "";
}
export function add(S, id) {
    const why = cant(S);
    if (why || !id) return { ok: false, why: why || "what" };
    S.items.push(String(id));
    return { ok: true, n: S.items.length, left: S.cap - S.items.length };
}
/** Take one thing back out of the suitcase (given away abroad). */
export function remove(S, id) { const i = S.items.indexOf(id); if (i < 0) return false; S.items.splice(i, 1); return true; }
/** Home: everything in it goes on her shelf, once → the ids that moved ([] = nothing to do). */
export function unpack(S) {
    if (S.where !== "unpack") return [];
    const out = S.items.splice(0);
    for (const id of out) S.home[id] = (S.home[id] | 0) + 1;
    S.where = "home"; S.cap = 0;
    return out;
}
/** One thing off the shelf at home (given, cooked, put on her shop's shelf) → true. */
export function take(S, id) { if (!((S.home[id] | 0) > 0)) return false; if (--S.home[id] <= 0) delete S.home[id]; return true; }
export const homeCount = S => Object.values(S.home).reduce((a, b) => a + (b | 0), 0);
/** Everything she holds of a good, wherever it is. */
export const total = (S, id) => S.items.filter(x => x === id).length + (S.home[id] | 0);
