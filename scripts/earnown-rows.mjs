// scripts/earnown-rows.mjs — 🏚️🧰 what she OWNS earns when SHE works it (roadmap 105, ci/earnown), for scripts/money-benchmark.mjs: each feature's own sim is called, no number is
// copied. A wreck's minutes were played with the game's clock on (3d/docs/next/ci-earnown.md › On the clock). `supply`: how many come along a played hour at most.
import * as WR from "../3d/js/features/wrecks/rules.js";
import { TUNE as WT } from "../3d/js/features/wrecks/data.js";
import * as OW from "../3d/js/features/outwork/rules.js";
import { TUNE as OT } from "../3d/js/features/outwork/data.js";

const secsBetween = hot => WR.waitFor(hot) * 0.75;      // (a new played day takes some off: rules.js › simulate)
/** [{ group, job, mins, careful, careless, greedy, once, capital, perHourOfPlay }] */
export function ownWork() {
    const S = Object.fromEntries(Object.keys(WR.PLAYERS).map(who => [who, WR.simulate({ who, runs: 12, careers: 200 })])), once = WR.simulate({ who: "careful", runs: 1, careers: 500 });
    return [{ group: "wrecks", job: "a wreck, fixed for somebody and sold", mins: S.careful.mins, careful: S.careful.per, careless: S.careless.per, greedy: S.greedy.per, once: once.per, capital: Math.round((WT.ask[0] + WT.ask[1]) / 2) + 750, supply: 3600 / secsBetween(0.5) }];
}
/** Rows for the table: careful / careless / greedy. */
export function ownRows(row) {
    outRows(row);
    for (const w of ownWork()) {
        row(w.group, `${w.job}, played well — one on average (~${w.mins} min, ${w.supply.toFixed(2)} an hour come along)`, "careful", w.careful * w.supply, w.capital, w.mins * w.supply, "taste: nobody pays for what they don't like; the ones who paid come back", "sim:wrecks/rules.simulate");
        row(w.group, `${w.job}: half the jobs, whatever paint is nearest — one on average ${Math.round(w.careless)}`, "crooked", w.careless * w.supply, w.capital, w.mins * w.supply, "about even", "sim:wrecks/rules.simulate");
        row(w.group, `${w.job}: painted over, back to back — one on average ${Math.round(w.greedy)}`, "crooked", w.greedy * 2, w.capital, 60, "the leak comes back; sellers want more, buyers pay less", "sim:wrecks/rules.simulate");
    }
}
/** Her dear things, out to work (features/outwork): each kind `per` times a day of `hours` played hours, well done (0.88), when people have settled into remembering her. */
const JOB = { boat: ["her ship for a party, she steers", 96000], sky: ["a nervous passenger in her helicopter", 64000], film: ["a film in a place of hers", 9000], parade: ["her cars behind a band (five of them)", 30000] };
export const outwork = (hours = 1, per = 1, q = 0.88) => OW.KINDS.map(k => ({ k, name: JOB[k][0], capital: JOB[k][1], mins: OT.mins[k], coins: (p => p + (k === "film" ? OT.wall * p / OT.fair.film / q : 0))(OW.simulate({ kinds: [k], per, hours, q, extra: 2 }).perGo) }));      // (a film: and the director's wall)
export function outRows(row) {
    for (const [q, who, word] of [[0.88, "careful", "well"], [0.45, "crooked", "badly"]]) for (const w of outwork(1, 1, q)) row("out to work", `${w.name}, once a day, ${word}: ${Math.round(w.coins)} over the running costs (~${w.mins} min)`, who, w.coins / w.mins * 60, w.capital, w.mins, "the same people soon after pay less, never nothing", "sim:outwork/rules.simulate");
}
/** For the best mixed player's day: coins, minutes, how many a day of `hours` played hours. */
export const ownMixed = (hours = 1) => ownWork().map(w => ({ coins: w.careful, mins: w.mins, perDay: Math.min(w.supply * hours, 1 + w.supply * hours * 0.8) })).concat(outwork(hours, hours >= 4 ? 2 : 1).map(w => ({ coins: w.coins, mins: w.mins, perDay: hours >= 4 ? 2 : 1 })));
