// features/careers/plaw.js — ⚖️ PLAYER LAW, the PURE half (roadmap 64 stage 5; plan §8 + §19.2). No ctx, no three, no clock
// of its own: Node tests every line of it (scripts/tests3d/careersplawrules.js). pvp.js is the live half (the setting's row,
// the mark, the ask, the chip, the reply, the report) and asks THESE functions every time.
//
// THE PROTECTIONS OF OTHER PLAYERS (golden rule 14 keeps them exactly; the App Store requires them):
//   1. heavy things only to a player who said yes (her setting) and only for a ★ THE GAME gave
//   2. decided on the TARGET's own device, under the game's own rules (ctx.law.arrest — the NPC arrest, booking, court)
//   3. offline players are never touched
//   4. never the same official on the same player twice a real day; ≤ 3 heavy actions a real day per official (the relay
//      counts them: server/civic.mjs › /civic/plaw/act); blocks stop everything both ways; a conflict = the NPC's case
//   5. nothing done to a player pays coins; 🚩 reports pause an official's powers over players (the relay)
// The safer readings (plan §19.2 ⚑): a change of setting waits 10 minutes BOTH ways and never lands mid-chase; off inside any
// room; RUN = 8 s to put 12 m between them, measured on HER screen, and getting away adds nothing; no answer = running;
// without the relay's word (switch off / unreachable) nothing heavy happens at all.
import { canAct } from "./rules.js";

export const PL = {
    settings: ["off", "friends", "all"],
    delayMs: 10 * 60 * 1000,      // a change of setting counts after this (both ways)
    reach: 8,                     // the cop within this many metres
    chipS: 5,                     // "Officer X: stop!" — her 5 s to stop
    runS: 8, runM: 12,            // or 8 s to put 12 m between them (on her screen)
    askS: 20,                     // the cop's device gives up waiting after this
    sp: 1,                        // service points for a player arrest (≤ 1 a real day from players)
    reportH: 24,                  // the 🚩 row stays this long
    markEveryMs: 10 * 60 * 1000,  // the shared world: the mark said again this often while it holds (≤ 6 an hour)
};
const DAYKEY = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** Her setting right now, and what's pending: S = { pl, plNext, plAt }. A pending change lands once its time has come and
 *  she isn't in a chase / an arrest (`busy`). Mutates S when it lands. → the setting in force. */
export function effective(S, now, busy) {
    if (S.plNext && PL.settings.includes(S.plNext) && now >= (S.plAt || 0) && !busy) { S.pl = S.plNext; S.plNext = ""; S.plAt = 0; }
    return PL.settings.includes(S.pl) ? S.pl : "off";
}
/** She picks a new setting: it waits PL.delayMs (both ways). Picking the one in force cancels a pending change. → S */
export function choose(S, next, now) {
    if (!PL.settings.includes(next)) return S;
    if (next === (S.pl || "off")) { S.plNext = ""; S.plAt = 0; return S; }
    S.plNext = next; S.plAt = now + PL.delayMs;
    return S;
}
/** The next setting in the row's cycle (Off → Friends → Everyone → Off). */
export const nextSetting = cur => PL.settings[(PL.settings.indexOf(cur) + 1) % PL.settings.length];

/** Is Player law possible where she is? f = { dina, lobby (a party lobby activity), region, room (any interior), casino,
 *  shabbos, jailed (jail / court / the federal camp), online, careersOn } → "" (yes) | the reason. */
export function placeWhy(f) {
    if (!f || f.dina) return "dina";
    if (!f.careersOn) return "off";
    if (!f.online) return "offline";
    if (f.region && f.region !== "us") return "abroad";
    if (f.lobby) return "lobby";
    if (f.room || f.casino) return "room";
    if (f.shabbos) return "shabbos";
    if (f.jailed) return "jailed";
    return "";
}

/** The mark she shows: "" (nothing) | "f" (friends) | "a" (everyone) — only with a ★ and a place where it's possible. */
export function markOf(setting, stars, placeReason) {
    if (placeReason || !(stars >= 1) || setting === "off") return "";
    return setting === "friends" ? "f" : setting === "all" ? "a" : "";
}
/** Does viewer see the mark (and could an official act)? mark + is the viewer her friend + is the viewer an official now. */
export const markShows = (mark, friend, official) => !!(official && (mark === "a" || (mark === "f" && friend)));

/** THE TARGET'S DECISION — on her own device. t = { setting, friend, blocked, stars, placeReason, online }; ask = { kind,
 *  fromName (the name over the asker's figure, the relay's ticket) }; srv = the relay's answer to /civic/plaw/check
 *  ({ ok, name, paused, kind } | null when the relay is off / unreachable); led = her ledger { day, by: [names] }. → "" | reason */
export function targetWhy(t, ask, srv, led, now) {
    if (!t || !ask) return "nobody";
    if (t.placeReason) return "place";
    if (!srv || srv.off) return "noRelay";                       // ⚑ no relay's word, nothing heavy
    if (!srv.ok) return "relay:" + (srv.why || "no");
    if (srv.kind !== ask.kind) return "kind";
    if (!ask.fromName || srv.name !== ask.fromName) return "who";    // (the account that asked is the figure that asked)
    const today = led && led.day === DAYKEY(now) ? led.by || [] : [];
    const actor = { onShift: true, paused: !!srv.paused, didToday: today.includes(srv.name) ? ["me"] : [], heavyToday: 0 };
    const target = { id: "me", online: t.online !== false, pl: t.setting, friend: !!t.friend, blocked: !!t.blocked, stars: t.stars | 0, region: "us" };
    return canAct(actor, target, ask.kind === "arrest" ? "arrest" : ask.kind === "prosecute" ? "prosecute" : "judge") || "";
}
/** Write it in her ledger once it happened (never the same official twice a real day). → led */
export function note(led, name, now) {
    const day = DAYKEY(now);
    const L = led && led.day === day ? { day, by: (led.by || []).slice(-20) } : { day, by: [] };
    if (!L.by.includes(name)) L.by.push(name);
    return L;
}
/** THE OFFICIAL'S SIDE — on her own device, before she asks. o = { onShift, role, paused (the relay), today (the relay's
 *  count), per, didToday: [names] }, name = the player she means. → "" | reason */
export function officialWhy(o, name, kind = "arrest") {
    if (!o || !o.onShift) return "offShift";
    if (kind === "arrest" && o.role !== "cop") return "role";
    if (kind === "prosecute" && o.role !== "da") return "role";
    if (kind === "judge" && o.role !== "judge") return "role";
    if (o.paused) return "paused";
    if ((o.today | 0) >= (o.per || 3)) return "limit";
    if ((o.didToday || []).includes(name)) return "again";
    return "";
}
/** The run: the chip's 5 s, then 8 s to get 12 m away. samples = [[secsSinceAsk, metres], …] on HER screen; stopped = she
 *  pressed STOP. → "cuffed" | "ran" | "" (not decided yet). No answer is the same as running. */
export function runOutcome(samples, stopped) {
    if (stopped) return "cuffed";
    if (!samples || !samples.length) return "";
    const last = samples[samples.length - 1];
    if (samples.some(([t, m]) => t >= 0 && m >= PL.runM)) return "ran";
    return last[0] >= PL.chipS + PL.runS ? "cuffed" : "";
}
/** What a player arrest pays the official: service points, ≤ PL.sp a real day from players; NEVER coins. */
export function spFor(spDay, now) { return spDay === DAYKEY(now) ? 0 : PL.sp; }
export const coinsFor = () => 0;
export { DAYKEY };

// ── 🏛️ SLICE 3 — THE DA / A JUDGE VERSUS A PLAYER (plan §8.4 + §19.2) ──
// The same protections as the arrest (targetWhy above, kind "prosecute" | "judge"), plus:
//   · only while HER docket is open (the game booked her: law:arrest → law:verdict), only HER sheet (the game's own charges)
//   · a player DA picks one of three things the game's own court already does: go easy (the lightest count leaves the sheet —
//     law's own `drop`, only with two or more), the standard case (a line, nothing else), or press it (the "court is annoyed"
//     nudge — the same −0.55 a surprise witness gives)
//   · a player judge's ruling is a BAND — the odds of one of the game's own plain pleas (the kindest, the average, the
//     harshest): never above the NPC maximum. SHE sees it at her plea and may take it or plead to the NPC as always; after a
//     verdict from it, one free APPEAL to Judge Pfeffer (the average band, re-rolled) — rule 14: the world says no, visibly.
export const COURT = { kinds: ["prosecute", "judge"], bands: ["lenient", "standard", "strict"], pickS: 60, caseS: 90, docketMs: 15 * 60 * 1000, sp: 1 };
const V3 = ["dismissed", "fine", "jail"];
const P = (o, v) => { const r = (o || []).find(x => x[0] === v); return r ? +r[1] : 0; };
/** The three bands from law's DEFENSE_POOL (plain pleas only — never a bribe): the kindest (least jail, then most dismissed),
 *  the average, the harshest (most jail, then least dismissed). → { lenient, standard, strict } as [[verdict, p], …] */
export function bandsFrom(pool) {
    const plain = (pool || []).filter(o => o && !o.bribe && !o.plea && Array.isArray(o.outcomes));
    if (!plain.length) return null;
    const by = (a, b) => P(a.outcomes, "jail") - P(b.outcomes, "jail") || P(b.outcomes, "dismissed") - P(a.outcomes, "dismissed");
    const sorted = plain.slice().sort(by);
    const avg = V3.map(v => [v, +(plain.reduce((s, o) => s + P(o.outcomes, v), 0) / plain.length).toFixed(4)]);
    const norm = o => V3.map(v => [v, P(o, v)]);
    return { lenient: norm(sorted[0].outcomes), standard: avg, strict: norm(sorted[sorted.length - 1].outcomes) };
}
/** Inside what the game's own judge could give: jail no likelier than the harshest plain plea, a dismissal no less likely
 *  than the harshest's (the test's check that a player judge can never go above the NPC maximum). */
export function withinNpc(outcomes, pool) {
    const B = bandsFrom(pool); if (!B || !Array.isArray(outcomes)) return false;
    const sum = V3.reduce((s, v) => s + P(outcomes, v), 0);
    return Math.abs(sum - 1) < 0.02 && P(outcomes, "jail") <= P(B.strict, "jail") + 1e-9 && P(outcomes, "dismissed") >= P(B.strict, "dismissed") - 1e-9
        && P(outcomes, "jail") >= P(B.lenient, "jail") - 1e-9;
}
/** What a player DA's pick does in law's court (an EVENT_HOOKS row's mechanics; the words are pvp.js's). */
export function daEffect(band, nCharges) {
    if (band === "lenient") return nCharges >= 2 ? { drop: 1 } : {};
    if (band === "strict") return { nudge: "hurt" };
    return {};
}
/** Where a court action can reach her: the arrest's places, except that a courthouse room / the booking / the cell before
 *  her hearing are where it HAPPENS (only while her docket is open); serving a sentence (jail after a verdict, the federal
 *  camp) stays off. f = placeWhy's f + { docket (open), serving }. → "" | reason */
export function courtPlaceWhy(f) {
    if (!f || f.dina) return "dina";
    if (!f.careersOn) return "off";
    if (!f.online) return "offline";
    if (f.region && f.region !== "us") return "abroad";
    if (f.lobby) return "lobby";
    if (f.casino) return "room";
    if (f.shabbos) return "shabbos";
    if (f.serving) return "jailed";
    return "";
}
/** Her docket: open from the game's arrest until its verdict (or COURT.docketMs). d = { charges, at, closed } → open? */
export const docketOpen = (d, now) => !!(d && !d.closed && Array.isArray(d.charges) && d.charges.length && now - (d.at || 0) < COURT.docketMs);
/** The docket's mark (who may see it): like markOf, with her sheet standing in for the ★ (the game booked her for it). */
export const docketMark = (setting, d, placeReason, now) => (docketOpen(d, now) ? markOf(setting, d.charges.length, placeReason) : "");
/** A pick that came back from an official — checked on HER device: the right case (aid), the right official, a real band,
 *  inside the time. c = her open case { aid, kind, name, at }. → "" | reason */
export function pickWhy(c, aid, fromName, band, now) {
    if (!c || c.aid !== aid) return "case";
    if (!fromName || fromName !== c.name) return "who";
    if (!COURT.bands.includes(band)) return "band";
    if (now - (c.at || 0) > COURT.caseS * 1000) return "late";
    return "";
}
