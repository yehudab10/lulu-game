// 🕴️ THE BLOCKS — a long-run simulation of the family's envelopes (features/careers/turf.js; roadmap 64 stage 6, golden rule 5 ›
// Corruption may pay + golden rule 14 › More never makes less). `node scripts/family-sim.mjs` prints the table; the rules test
// (scripts/tests3d/careersturfrules.js) imports simulate() and asserts:
//   • every strategy's coins per PLAYED MINUTE (busts, fines and clawbacks counted) are at or below an honest shift's
//   • the greedy collector (every block, every session) does worse per minute than the patient one (patience + heat bite)
//   • minding one more block never lowers the gross a cycle (each adds a little less: the slope), and never adds nothing
// The minutes: a block's door is a walk + a short scene (VISIT_MIN); an honest shift pays its rank's band over its minutes.
import * as T from "../3d/js/features/careers/turf.js";

export const VISIT_MIN = 2.5;                         // a walk to a block's door + the talk, in played minutes
export const HONEST = { soldier: (140 + 180) / 2 / 8, capo: (170 + 220) / 2 / 8, don: (230 + 280) / 2 / 8 };   // a round's mid pay over its ~8 minutes (roles/mafia.js › pay)
const DAY = T.DAY;

function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Play `days` real days. strategy: { blocks (how many she minds), every (collect a block every N real days), perDay (sessions
 *  a day), rank (family rank) }. → { coins, minutes, perMin, busts, takes, worst (the biggest single loss) } */
export function simulate({ blocks = 2, every = 1, perDay = 1, rank = 2, days = 365, seed = 1 } = {}) {
    const R = rng(seed), town = "midwood";
    const S = T.cleanTurf(null);
    const ids = T.BLOCKS[town].map(b => b.id).slice(0, 6);
    // she minds `blocks` blocks (the family's, then won ones — the sim just hands them over)
    for (const id of ids.slice(0, blocks)) { const r = T.rec(S, town, id); r.own = "shp"; r.mind = true; }
    let coins = 0, minutes = 0, busts = 0, takes = 0, worst = 0;
    const t0 = Date.UTC(2027, 0, 3, 15);
    for (let d = 0; d < days; d++) {
        for (let s = 0; s < perDay; s++) {
            const now = t0 + d * DAY + s * 3 * 3600000;
            if (d % every) continue;
            for (const id of T.minded(S)) {
                const res = T.take(S, id, rank, now, R());
                minutes += VISIT_MIN; takes++;
                if (res.bust) { const loss = res.bust.back + res.bust.fine; coins -= loss; worst = Math.max(worst, loss); busts++; const r = S.b[id]; r.mind = true; r.own = "shp"; }   // (she goes back to minding it: the worst case for the house)
                else coins += res.coins || 0;
            }
        }
    }
    return { coins: Math.round(coins), minutes: Math.round(minutes), perMin: minutes ? +(coins / minutes).toFixed(2) : 0, busts, takes, worst };
}
/** The gross a fresh cycle pays with n blocks minded (no risk, full patience): Σ envelope(k). */
export function grossCycle(n, rank = 2) {
    const S = T.cleanTurf(null);
    for (const id of T.BLOCKS.midwood.map(b => b.id).slice(0, n)) { const r = T.rec(S, "midwood", id); r.own = "shp"; r.mind = true; }
    return T.minded(S).reduce((a, id) => a + T.envelope(S, id, rank), 0);
}
/** The measured honest bar (scripts/money-benchmark.mjs › earn's DECENT hour; test moneybench) — coins per played HOUR. */
export const BAR = 951;
/** Slice 5 (friends in the family + opt-in turf between players): a sit-down against a friend's family pays STANDING only (family
 *  service points → ranks → the envelope's rank multiplier, at most TURF.rankMul's top). So the most turf can ever do for her
 *  coins is lift her to the Don's multiplier sooner: the coins-per-hour of a strategy AT THE DON'S RANK is the ceiling. Nothing
 *  moves between the two players (famfriends.js › coinsBetweenPlayers). → { perHour (her blocks at the Don's rank, a sit-down's
 *  minutes counted in), sitdownCoins: 0 } */
export function withTurf(strategy, sitdownsPerDay = 1, seed = 1) {
    const r = simulate(Object.assign({}, strategy, { rank: 5, seed }));
    const mins = r.minutes + sitdownsPerDay * 365 * 4;          // (a sit-down: ~4 played minutes at the table)
    return { perHour: mins ? +(r.coins / mins * 60).toFixed(1) : 0, sitdownCoins: 0 };
}
export const perHour = r => (r.minutes ? +(r.coins / r.minutes * 60).toFixed(1) : 0);
export const STRATEGIES = {
    greedy: { blocks: 6, every: 1, perDay: 3 },
    daily: { blocks: 3, every: 1, perDay: 1 },
    patient: { blocks: 3, every: 3, perDay: 1 },
    onebl: { blocks: 1, every: 2, perDay: 1 },
};

if (import.meta.url === `file://${process.argv[1]}`) {
    console.log("🕴️ the blocks — a year of envelopes (coins per played minute; an honest round pays", HONEST.soldier.toFixed(1), "/ min at Soldier)");
    for (const rank of [2, 3, 5]) for (const [k, s] of Object.entries(STRATEGIES)) {
        const r = simulate(Object.assign({ rank, seed: 7 }, s));
        console.log(`  rank ${rank} ${k.padEnd(8)} coins ${String(r.coins).padStart(7)} · ${String(r.minutes).padStart(5)} min · ${String(r.perMin).padStart(6)} / min · busts ${r.busts} · worst ${r.worst}`);
    }
    console.log("  gross a cycle by blocks minded:", [1, 2, 3, 4, 5, 6].map(n => grossCycle(n)).join(" · "));
    console.log(`  per played HOUR against the honest bar (${BAR}):`, Object.entries(STRATEGIES).map(([k, s]) => `${k} ${perHour(simulate(Object.assign({ rank: 5, seed: 7 }, s)))}`).join(" · "));
    console.log("  slice 5 — turf with a friend's family (standing only; the Don's multiplier is the ceiling):", Object.entries(STRATEGIES).map(([k, s]) => `${k} ${withTurf(s, 1, 7).perHour}/h`).join(" · "));
}
