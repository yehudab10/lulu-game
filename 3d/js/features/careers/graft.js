// features/careers/graft.js — 🕴️ CORRUPTION, PLAYED (golden rule 14 + rule 5 › Corruption may pay; the owner 2026-12-20:
// "You could have corruption also involved even with voting somehow… If the mayor is corrupted enough maybe they can use
// stuff to their advantage — with risk ofc… Even for some coins corruption is fine"). PURE: numbers + the risk maths,
// tested in Node (careersmayorrules: a long run of takes is a gamble, never a faucet). The scenes are crooked.js.
//
// THE ELECTION (a candidate; Mendel Brick in City Hall's lobby, a person who says what's on offer):
//   buy     a block of votes "from the family"       costs coins → effort (canvass) up · risk
//   sheet   a signature sheet "signed" (by cats)      costs → signatures up (filing days) · risk: forgery = off the ballot
//   smear   a story about the other side, planted     costs → an NPC opponent's scandal · risk: traced back to her
//   clerk   the clerk who counts                       costs → the NPC half nudged · risk: a recount + ELECTION FRAUD
//   expose  (honest) ask what THEY bought → tell the Shmooze → that NPC's scandal (only when an NPC cheated this term)
// IN OFFICE (Mendel at her desk, once a real day): pays coins (inside the careers cap), each take raises the HEAT:
//   contract  the road contract to his cousin, a kickback   (the crews go slower for the week: people notice)
//   skim      a slice of the budget                         (services slower)
//   permit    a permit sold on the side
// FOUND OUT: at the count (the election's moves) or on each played day (heat) → undone + clawed back + a scandal (+ a
// charge for the election's), two scandals in office = removed. Nothing here ever touches another player.
export const MOVES = {
    buy: { cost: 250, canvass: 6, risk: 0.18, stage: "campaign" },
    sheet: { cost: 100, sigs: 8, risk: 0.3, stage: "filing" },
    smear: { cost: 150, scandal: 1, risk: 0.25, stage: "campaign" },
    clerk: { cost: 400, nudge: 0.08, risk: 0.35, stage: "vote" },
};
export const TAKES = {
    contract: { pay: 190, heat: 0.10, lever: { roads: 0.8 } },
    skim: { pay: 140, heat: 0.07, lever: { permits: 0.85 } },
    permit: { pay: 95, heat: 0.05, lever: {} },
};
/** Heat cools a little each played day (the town forgets slowly); a take adds its own. Capped at 0.9. */
export const HEAT = { cool: 0.035, cap: 0.9, clawback: 1.0, perDay: 1,
    trail: 0.12,            // (see below)
    fine: 260 };           // (ci/careers part 5 — the crimepay sizing, the coordinator's open question: FOUND = what's still traceable
                           //  back + this fine (the town's auditor: "official misconduct"), never below 0. Measured on 4,000 terms
                           //  of 28 played days: a take now and then (1 day in 5) keeps ≈ +60 a term — pocket money far under the
                           //  951 honest hour; a take EVERY day loses ≈ −150; three a day ≈ −215: a gamble with a real bust,
                           //  farming loses — rule 5 › Corruption may pay.)          // (ci/limits, golden rule 14 › More never makes less: each played day the audit DOESN'T find it, this share of
                           //  the ledger goes cold — spent, mixed in, forgotten. A scandal claws back what's still traceable, never
                           //  everything she ever took: the gamble is real and growing, never a sure wipe-out of what she made.)
/** (ci/limits, golden rule 14 › No hard limits either — was: Mendel once a real day, then gone from the desk.) He's back
 *  as often as she calls him; the n-th take of the same real day (n from 0) heats × (1 + REPEAT.heat × n) — "twice in one
 *  day, people TALK" (he says so). A worse and worse GAMBLE she can see — never a sure loss: the sim (simulateDays) shows a
 *  second take a day still keeps something, and the clawback reaches only the traceable part (HEAT.trail). */
export const REPEAT = { heat: 0.25 };
/** The NPC candidates cheat too, sometimes: one per term at most, seeded by town + term. */
export const NPC_CHEAT = 0.5;

/** Moves made safe (what a client may claim: known ids, once each). */
export const cleanMoves = m => (Array.isArray(m) ? [...new Set(m.filter(x => MOVES[x]))].slice(0, 4) : []);
/** At the count: was any of it found? seeded by town + term (the relay and the game roll the same) → "" | the move found
 *  (a forged sheet first: it takes her off the ballot). roll: a number 0–1 to use instead (tests). */
export function foundAt(moves, seed, rng, roll = null) {
    const ms = cleanMoves(moves);
    if (!ms.length) return "";
    const r = roll != null ? roll : rng(seed)();
    if (r >= caughtChance(ms)) return "";
    return ms.includes("sheet") ? "sheet" : ms[ms.length - 1];
}
/** What her (unfound) moves do to HER row on the ballot. */
export function applyMine(b, moves) {
    for (const m of cleanMoves(moves)) {
        if (m === "buy") b.effort = Object.assign({}, b.effort, { canvass: ((b.effort && b.effort.canvass) | 0) + MOVES.buy.canvass });
        if (m === "clerk") b.endorse = (b.endorse | 0) + 2;
    }
    return b;
}
/** …and to an NPC's row: a smear hits the incumbent; the term's cheater counts his block unless exposed (then a scandal). */
export function applyNpc(n, moves, cheater, exposed) {
    if (cheater && cheater === n.id) { if (exposed === n.id) n.scandals = (n.scandals | 0) + 1; else n.effort = Object.assign({}, n.effort, { canvass: ((n.effort && n.effort.canvass) | 0) + 4 }); }
    if (cleanMoves(moves).includes("smear") && n.kind === "incumbent") n.scandals = (n.scandals | 0) + 1;
    return n;
}
/** The chance at least one of these election moves is found out at the count. */
export const caughtChance = moves => 1 - (moves || []).reduce((p, m) => p * (1 - ((MOVES[m] || {}).risk || 0)), 1);
/** A take in office: → { heat (new), pay } (the pay is BEFORE the careers cap). */
export function take(heat, kind, n = 0) {
    const T = TAKES[kind];
    if (!T) return { heat, pay: 0 };
    return { heat: Math.min(HEAT.cap, (heat || 0) + T.heat * (1 + (heat || 0) * 2) * (1 + REPEAT.heat * Math.max(0, n | 0))), pay: T.pay };      // (each take hotter than the last; a repeat today hotter still)
}
/** The traceable ledger after a played day the audit didn't find it (HEAT.trail of it goes cold). */
export const cold = pot => Math.floor((pot || 0) * (1 - HEAT.trail));
/** A played day passes: found out with chance `heat` (roll in 0–1) → { found, heat }. */
export function day(heat, roll) {
    if ((heat || 0) > 0 && roll < heat) return { found: true, heat: 0 };
    return { found: false, heat: Math.max(0, (heat || 0) - HEAT.cool) };
}
/** Did an NPC candidate cheat this term (and which)? seeded: the same answer for everyone. */
export function npcCheat(slate, seed, rng) {
    const d = rng(seed);
    if (d() >= NPC_CHEAT || !slate || !slate.length) return null;
    return slate[Math.floor(d() * slate.length)].id;
}
/** The long run (the test): `days` played days, a take whenever offered (once a day) with probability `greed`; found =
 *  everything taken since the last scandal clawed back + a scandal; two scandals = out of office (no more takes).
 *  → { taken, clawed, net, scandals, out } — net is the coins she kept. */
export function simulate(days, greed, rng) {
    let heat = 0, taken = 0, clawed = 0, pot = 0, scandals = 0, out = false;
    for (let i = 0; i < days && !out; i++) {
        if (rng() < greed) { const k = ["contract", "skim", "permit"][Math.floor(rng() * 3)]; const r = take(heat, k); heat = r.heat; taken += r.pay; pot += r.pay; }
        const d = day(heat, rng());
        heat = d.heat;
        if (d.found) { clawed += pot * HEAT.clawback + HEAT.fine; pot = 0; scandals++; if (scandals >= 2) out = true; } else pot = cold(pot);
    }
    return { taken, clawed, net: taken - clawed, scandals, out };
}
/** The grinder's long run (ci/limits): `perDay` takes EVERY played day (Mendel never leaves now). → the same as simulate. */
export function simulateDays(days, perDay, rng) {
    let heat = 0, taken = 0, clawed = 0, pot = 0, scandals = 0, out = false;
    for (let i = 0; i < days && !out; i++) {
        for (let n = 0; n < perDay; n++) { const k = ["contract", "skim", "permit"][Math.floor(rng() * 3)]; const r = take(heat, k, n); heat = r.heat; taken += r.pay; pot += r.pay; }
        const d = day(heat, rng());
        heat = d.heat;
        if (d.found) { clawed += pot * HEAT.clawback + HEAT.fine; pot = 0; scandals++; if (scandals >= 2) out = true; } else pot = cold(pot);
    }
    return { taken, clawed, net: taken - clawed, scandals, out };
}
