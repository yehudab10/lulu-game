// features/careers/data.js — every number of 💼 CAREERS (roadmap 64, ci/careers; the owner 2026-12-07: "I want more gta
// level style freedom… eventually being able to become mayor… a lawyer. A clerk. A cop. A judge. A nurse…"; plan + the
// owner's 19 decisions: 3d/docs/next/ci-careers.md). PURE: no ctx, no three — scripts/tests3d/careersrules.js imports it
// in Node. Tune here; the roles' own numbers are in roles/<id>.js.

/** THE SWITCHES, one per stage (plan §13). `?careers=1` / `0` forces every stage for a page; a test page only with
 *  `&enable=…careers…`. A stage lands OFF and goes ON after the pictures + CI. */
export const SWITCH = { attendant: true, s1: true, farm: true, clerk: true, lawyer: true, judge: true, kollege: true, bt: true, bcba: true, nightlaw: true, nursing: true, da: true, mafia: true, farmx: true, guru: true, advisor: true, reporter: true, mayor: true, plaw: true };      // (s1: stage 1 — cop + nurse — ON since 2026-12-13 · farm: the farmer at Kugel Acres, plan §6.10, ON since 2026-12-13: it only shows where features/farm does · clerk: City Hall's windows, plan §6.5 — stage 2's first role, ON since 2026-12-13 · lawyer: defence in Courtroom 2B, plan §6.2, ON since 2026-12-13 · judge: Night Court, plan §6.3, ON since 2026-12-15 · da: the lawyer's DA branch, plan §6.2, from rank 2 — ON since 2026-12-15 · mafia: the Shpilkis family, plan §6.8 — ON since 2026-12-16 · farmx: the farmer's tractor, the Sunday market + crows, plan §6.10 — ON since 2026-12-16 · guru: the Kvell Method™, plan §6.9, 18+ — ON since 2026-12-16 · advisor: the mayor's advisor, plan §6.6 — ON since 2026-12-16 · reporter: the Midwood Shmooze, plan §6.11 — ON since 2026-12-16 · mayor: stage 4, the election + the elected mayor, plan §6.7 — ci/careers-mayor, ON since 2026-12-20: her own town's election until the relay's /civic/* is deployed · plaw: stage 5, ⚖️ Player law, plan §8 + §19.2 — ci/careers part 4: in the game since 2026-12-21, dark until the relay's own switch WORLD.plaw is on (no relay's word = nothing heavy))

/** 🌍 THE SHARED BALLOT (civic.js ↔ the relay's /civic/*): OFF = every player's town election is her own (as since 2026-12-20).
 *  ON = when the relay answers /civic/config (its own switch, server/world.mjs › WORLD.civic) one ballot, one count and one
 *  mayor per town for everyone; the relay off or unreachable = the local election, exactly as before. Test pages: `&civicnet=1`. */
export const CIVIC_NET = { on: true };
export const DAY = 86400000;

/** Golden rule 5 by ECONOMICS (golden rule 14 › No hard limits either + › More never makes less; ci/limits): a real day's
 *  work in all careers pays in full up to CAREER_DAY; past it OVERTIME PAYS THIN — earn's gentle slope: each PAYROLL.unit of
 *  work keeps PAYROLL.keep of the last one's worth (the payroll office pays from what's left in the drawer), down to
 *  PAYROLL.floor, never below — every shift still adds, none adds nothing, and the floor pays no better than an honest hour. */
export const CAREER_DAY = 500;
/** Shifts a role a real day at full pay; past it the boss has only the slow calls: × PAYROLL.role a shift (0.8, 0.64 … down
 *  to roleFloor). A shift pays the THINNER of the slow calls and the overtime, never both multiplied (that would be a cliff). */
export const PER_ROLE_DAY = 2;
/** The overtime curve (unit ≈ a top shift's work, so shift to shift keeps ≥ ~80 %). `twice`: roles that still stop at
 *  PER_ROLE_DAY (the candidate's rounds + the mayor's office hours — the shared ballot and the town's office are other players' too). */
export const PAYROLL = { unit: 250, keep: 0.8, floor: 0.03, role: 0.8, roleFloor: 0.25, twice: ["candidate", "mayor"] };

/** Service points a shift: done well · okay · walked off (plan §4.3). */
export const SP = { well: 3, okay: 2, off: 1 };
/** Rank thresholds, rank 1 → 5 (index 0 = rank 1): sp · real days in the rank below · its rank event · a connection. */
export const RANKS = [
    { sp: 0 },
    { sp: 12 },
    { sp: 36, event: true },
    { sp: 80, days: 7, event: true },
    { sp: 150, days: 14, event: true, conn: true },
];

/** 📅 THE REVIEW BOARD (ci/limits; the coordinator for the owner 2026-12-21): a rank's real-day wait (RANKS.days) is the
 *  review board's calendar, SAID at the desk; the crooked way is an envelope to hurry it — `fee` (a sink), found out at the
 *  bent risk (risk + grow × earlier envelopes still counted, ≤ cap; one drops off every `decay` real days) = no promotion,
 *  the `fine` on top (never below 0) and `strikes` in that role. A gamble, never coins: nothing here pays. */
export const REVIEW = { fee: 60, coins: 0, risk: 0.25, grow: 0.15, cap: 0.75, decay: 5, fine: 80, strikes: 2 };
/** Strikes (plan §4.5): fade after `fade` days; `fired` of them = fired; reapply after `wait` days at rank 1. */
export const STRIKES = { fade: 14, fired: 3, wait: 7, seen: 1, convicted: 2, envelope: 3, ia: 3, heavy: 3 };
/** Arrested while holding a public role = no shifts this many real days. */
export const SUSPEND_DAYS = 3;
/** Quit and come back within this many real days = one rank lower (the exam kept); after it, rank 1 (the exam kept). */
export const COMEBACK_DAYS = 30;
/** Holding more than one (plan §4.6). */
export const MAX_ROLES = 3;
export const OFFICES = ["mayor", "judge"];
export const CONFLICTS = [["judge", "lawyer"], ["mayor", "judge"], ["mayor", "clerk"], ["mayor", "advisor"]];
/** A cop in the mafia: Internal Affairs looks at a shift, 1 in this many. */
export const IA_ODDS = 12;
/** An envelope at a traffic stop (cop): what's inside (inside the career cap) and the I.A. sting's odds (1 in n). */
export const ENVELOPE = { coins: 40, sting: 4 };
/** 💼 CORRUPTION PER ROLE (golden rule 5 › Corruption may pay; ci/careers-world, bent.js). A take pays `coins` THROUGH the
 *  career cap (an honest shift pays 90–280: a take is a fifth to a third of one). The chance it's found out starts at `risk`
 *  and grows by `grow` for every earlier take still counted (one drops off every `decay` real days), up to `cap`. Found out =
 *  every counted take clawed back + `fine` (a sink, never below 0) + `strikes` in that role (3 = fired) + law's `charge` if
 *  any. Offers come only from a person on a call (the world limits them). careersworld7 simulates long runs: no faucet. */
/** 🚜 The realtor's farmland (farmland.js): her beds at Kugel Acres for good — no more weekly rent (a sink, ≈ 16 weeks of it). */
export const FARMLAND = { coins: 2400 };
export const BENT = {
    cop: { coins: 40, risk: 0.12, grow: 0.12, cap: 0.75, decay: 5, fine: 120, strikes: 3, charge: "BRIBERY" },
    nurse: { coins: 35, risk: 0.10, grow: 0.12, cap: 0.75, decay: 5, fine: 100, strikes: 2, charge: null },
    reporter: { coins: 45, risk: 0.12, grow: 0.14, cap: 0.75, decay: 5, fine: 90, strikes: 3, charge: null },
    judge: { coins: 50, risk: 0.12, grow: 0.14, cap: 0.75, decay: 5, fine: 150, strikes: 3, charge: "BRIBERY" },
    clerk: { coins: 30, risk: 0.10, grow: 0.12, cap: 0.75, decay: 5, fine: 80, strikes: 2, charge: "BRIBERY" },
};

/** Exams: one try a real day at the usual fee; a resit the same day pays the proctor again (≥ EXAM_RESIT — never free, never
 *  a wall: ci/limits). The pass mark is in each exam. */
export const EXAM_TRIES_DAY = 1;
export const EXAM_RESIT = 20;

/** A shift on the street: how close she has to be to a call (on foot) and the most time a call may take. */
export const CALL = { reach: 2.4, far: [25, 230] };

/** office() weights (plan §5; power's "office" part, decision 11). */
export const OFFICE = { mayor: 15, judge: 12, top: 8, publicHigh: 5 };
export const PUBLIC = ["cop", "judge", "clerk", "advisor", "mayor"];

/** The five fairness rules (plan §8.1) — numbers for rules.canAct (used from stage 5; tested from stage 1). */
export const FAIR = { heavyPerDay: 3 };

/** The Hebrew month names for line(id) ("…since Kislev"). Civil month → a rough Hebrew month is enough for a label. */
export const HEB_MONTH = ["Teves", "Shvat", "Adar", "Nissan", "Iyar", "Sivan", "Tammuz", "Av", "Elul", "Tishrei", "Cheshvan", "Kislev"];

/** Words (3d/docs/words.md: short, plain, kind). */
export const L = {
    capHit: "Overtime pays thin — the payroll office pays what's left in the drawer.",
    thin: " · less, you worked a lot today",
    slow: "Again? Only the slow calls are left today. Each one pays a bit less.",
    twoShifts: "That's two shifts today. Come back tomorrow.",
    maxRoles: "You've got three jobs already. Quit one first: in your phone, under Jobs.",
    office: "One public office at a time.",
    conflict: (a, b) => `You can't be a ${a} and a ${b} at the same time.`,
    fired: d => `You were let go. You can apply again in ${d} day${d === 1 ? "" : "s"}.`,
    suspended: d => `You're suspended for ${d} more day${d === 1 ? "" : "s"}.`,
    shabbos: "Not today. Shifts start again after Shabbos and Yom Tov.",
    abroad: "Your job's back home. It'll keep.",
    chase: "Lose the cops first.",
    town: "Shifts are in town.",
    party: "Not in a party game.",
    busy: "Finish what you're doing first.",
    already: "You're already on a shift.",
    examDone: "You already tried today. Come back tomorrow.",
    review: n => `You're on the list. The review board meets in ${n} day${n === 1 ? "" : "s"}.`,
    reviewRow: f => `✉️ Slip them an envelope, so it goes faster · ${f} 💰`,
    reviewOk: "Funny thing — the board met early. Congratulations.",
    reviewCaught: "The review board got a tip about an envelope. No promotion. And a fine.",
    resit: n => `Again? Today? The proctor can stay late. He wants ${n} 💰 for his time.`,
    poor: n => `That's ${n} 💰. You don't have it yet.`,
    endOk: "Shift's over.",
    walked: "You walked off the shift.",
};
