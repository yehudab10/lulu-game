// features/guys/rules.js — 🫱 I KNOW A GUY, the rules (pure: no page, no clock; Node test `guysrules`).
//
// A record a person:  { met, owes, used, debt, sour, did }
//   met   she has really talked to him            owes  he owes her one (a job done for him by hand)
//   used  he has opened a door for her, ever      debt  …and now he'll call: null | { door, at, later, nags }
//   sour  he isn't speaking to her                did   how many jobs she has done for him
// One favor opens ONE door, once. Then he calls. Nothing here is ever shown as a number, and nothing here is ever coins.

export const blank = () => ({ met: 0, owes: 0, used: 0, debt: null, sour: 0, did: 0 });
export const clean = r => { const b = blank(); if (r && typeof r === "object") for (const k in b) if (k === "debt" ? (r.debt && typeof r.debt === "object") : Number.isFinite(r[k])) b[k] = r[k]; return b; };

/**
 * She says his name at a door. guy: { id, does: [doors], feuds: [ids] } · keeper: who sits there { feuds: [guy ids] } ·
 * all: every guy (to find the one who really has this door). → { why, via } — why:
 *   "ok"     the door opens        "never"  she never met him          "sour"  he isn't speaking to her
 *   "feud"   the one at the door isn't speaking to him                 "wrong" not his door (via = the guy who has the guy)
 *   "twice"  she used him already                                     "cold"  they've met; he owes her nothing
 */
export function outcome(rec, guy, door, keeper = null, all = []) {
    const r = clean(rec);
    if (!guy || !r.met) return { why: "never", via: null };
    if (r.sour) return { why: "sour", via: null };
    if (keeper && (keeper.feuds || []).includes(guy.id)) return { why: "feud", via: null };
    if (!(guy.does || []).includes(door)) {
        const v = all.find(g => g.id !== guy.id && (g.does || []).includes(door) && !(guy.feuds || []).includes(g.id) && !(keeper && (keeper.feuds || []).includes(g.id)));
        return { why: "wrong", via: v ? v.id : null };
    }
    if (r.owes) return { why: "ok", via: null };
    return { why: r.used ? "twice" : "cold", via: null };
}
/** What saying it does to the two of them (rec is changed). Only "ok" spends anything; asking a second time costs his patience. */
export function spend(rec, why, door, now = 0) {
    if (why === "ok") { rec.owes = 0; rec.used = 1; rec.debt = { door, at: now, later: 0, nags: 0 }; }
    else if (why === "twice") { rec.sour = 1; rec.debt = null; }
    return rec;
}
/** She did something for him by hand. After a quarrel the first one only makes peace: "even" isn't owing. → "peace" | "paid" | "owes" */
export function helped(rec) {
    rec.met = 1; rec.did++;
    if (rec.sour) { rec.sour = 0; rec.debt = null; return "peace"; }
    if (rec.debt) { rec.debt = null; return "paid"; }
    rec.owes = 1; return "owes";
}
/** She let him down when he called (said no, or never came). */
export function letDown(rec) { rec.debt = null; rec.owes = 0; rec.sour = 1; return rec; }
/** How the two of them stand, in one word (for a line, never a number). */
export const standing = rec => { const r = clean(rec); return !r.met ? "never" : r.sour ? "sour" : r.debt ? "debt" : r.owes ? "owes" : r.used ? "even" : "met"; };

/** When he calls: never in the same breath, and always by NAG.first s of play; the office rings him early (she's next in line). */
export const CALL = { soon: 45, first: 300, nag: 240, nags: 3 };
/** What the call does now: "" | "call" | "nag" | "gaveUp". `worst`: this is the worst moment. */
export function due(debt, now, worst = false) {
    if (!debt) return "";
    const since = now - debt.at;
    if (!debt.nags) return since >= (worst ? CALL.soon : CALL.first) ? "call" : "";
    if (debt.nags > CALL.nags) return since >= CALL.nag ? "gaveUp" : "";
    return since >= CALL.nag ? "nag" : "";
}
export function rang(debt, now) { debt.nags++; debt.at = now; return debt; }
