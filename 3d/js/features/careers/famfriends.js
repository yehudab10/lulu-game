// features/careers/famfriends.js — 🤝 FRIENDS IN THE FAMILY + OPT-IN TURF BETWEEN PLAYERS, the PURE half (roadmap 64 stage 6,
// slice 5; plan §19.3 + §19.6). No ctx, no three, no clock of its own: Node tests every line (careersturfrules). famnet.js is
// the live half (the party wire, the ✋ spots, the sit-down at the table).
//
// THE PROTECTIONS (hard): both players say yes, every time · friends only (her friends list), never a blocked player · a
//   family's name is PICKED from a list (no typed text) and shown only to friends · TURF needs BOTH Dons to switch it on (a
//   change waits 10 minutes, like Player law) · a rival's block is contested only by a SIT-DOWN at the same table, both
//   online, each picking answers on her own device — never by touching the other player's save while she's away ·
//   the result is STANDING (family service points) + a block's colour on both maps — NO coins and NO items ever move
//   between players, and nothing is taken from anyone · never in Dina's mode, abroad, on Shabbos / Yom Tov, at homes ·
//   cartoon rivalry only.
export const FF = {
    max: 6,                         // a family: the Don + up to 5 friends (a table at Shpilkis Appetizing seats six)
    names: ["the Kugel Cartel", "the Herring Syndicate", "the Rugelach Ring", "the Babka Brothers & Sisters", "the Knish Commission",
        "the Pickle Barrel Gang", "the Lox Lords", "the Cholent Crew", "the Latke League", "the Hamantasch Outfit", "the Blintz Bunch", "the Kishke Club"],
    turfDelayMs: 10 * 60 * 1000,    // switching TURF on / off counts after this (both ways), never mid-sit-down
    askS: 20,                       // an invite / a sit-down call waits this long for a yes
    standing: 1,                    // service points in the family for a sit-down WON against a player family (never coins)
    reach: 4,                       // the two Dons within this many metres (the same table)
};
const DAYKEY = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const FID = s => typeof s === "string" && /^[A-Za-z0-9_-]{4,40}$/.test(s);

/** Her family record, made safe (f.careers.turf.fam). don: "" (none) | "me" (she is the Don) | the Don's fid. */
export function cleanFam(raw) {
    const F = { v: 1, don: "", name: -1, members: [], turf: false, turfNext: null, turfAt: 0, rival: {}, sd: {} };
    if (!raw || typeof raw !== "object" || raw.v !== 1) return F;
    F.don = raw.don === "me" || FID(raw.don) ? raw.don : "";
    F.name = Number.isInteger(raw.name) && raw.name >= 0 && raw.name < FF.names.length ? raw.name : -1;
    if (!F.don) F.name = -1;
    F.members = Array.isArray(raw.members) ? [...new Set(raw.members.filter(FID))].slice(0, FF.max - 1) : [];
    if (F.don !== "me") F.members = [];
    F.turf = F.don === "me" && raw.turf === true;
    F.turfNext = F.don === "me" && (raw.turfNext === true || raw.turfNext === false) ? raw.turfNext : null;
    F.turfAt = typeof raw.turfAt === "number" && isFinite(raw.turfAt) ? raw.turfAt : 0;
    for (const [id, v] of Object.entries(raw.rival && typeof raw.rival === "object" ? raw.rival : {})) if (/^[a-z0-9]{1,6}$/.test(id) && FID(v)) F.rival[id] = v;
    for (const [k, v] of Object.entries(raw.sd && typeof raw.sd === "object" ? raw.sd : {})) if (FID(k) && typeof v === "string" && v.length < 12) F.sd[k] = v;
    return F;
}
/** The family's name, as friends see it (picked from FF.names — never typed). */
export const nameOf = F => (F && F.name >= 0 ? FF.names[F.name] : "");
export const isDon = F => !!(F && F.don === "me");
export const size = F => (isDon(F) ? 1 + F.members.length : 0);

/** Where any of it may happen (her side). f = { dina, region, shabbos, home (inside a home / any room), lobby, online,
 *  group (in a 🎉 group with them) } → "" | reason. */
export function placeWhy(f) {
    if (!f || f.dina) return "dina";
    if (f.region && f.region !== "us") return "abroad";
    if (f.shabbos) return "shabbos";
    if (f.home) return "home";
    if (f.lobby) return "lobby";
    if (!f.online || !f.group) return "offline";
    return "";
}
/** The Don may ask friend `p` into her family: p = { fid, friend, blocked, inFamily (p already in one) }. → "" | reason */
export function inviteWhy(F, mafiaRank, p) {
    if (!p || !FID(p.fid)) return "nobody";
    if (p.blocked) return "blocked";
    if (!p.friend) return "friend";                // (friends only — her friends list)
    if (!isDon(F)) return mafiaRank >= 5 ? "name" : "rank";     // (a Don names her family first; only a Don makes family)
    if (F.members.includes(p.fid)) return "already";
    if (p.inFamily) return "taken";
    if (size(F) >= FF.max) return "full";          // (the table seats six — a person says it: "Where's she gonna sit, on the herring?")
    return "";
}
/** She (the friend) answers yes: → her record now names the Don. donFid must be her friend and not blocked. */
export function accept(F, donFid, nameIdx, ok) {
    if (!ok || !FID(donFid) || F.don) return F;
    F.don = donFid; F.name = Number.isInteger(nameIdx) && nameIdx >= 0 && nameIdx < FF.names.length ? nameIdx : -1; F.members = []; F.turf = false; F.turfNext = null;
    return F;
}
/** …and the Don's record adds her (only after the friend's yes came back). */
export function addMember(F, fid) { if (isDon(F) && FID(fid) && !F.members.includes(fid) && size(F) < FF.max) F.members.push(fid); return F; }
/** Leaving is always free and instant, either side (the other save forgets her the next time they meet — or never needs to). */
export function leave(F, fid = null) {
    if (fid && isDon(F)) { F.members = F.members.filter(x => x !== fid); return F; }
    if (!isDon(F)) { F.don = ""; F.name = -1; }
    return F;
}
/** The Don names the family (picked, never typed). */
export function nameFamily(F, idx) { if (Number.isInteger(idx) && idx >= 0 && idx < FF.names.length) { F.don = "me"; F.name = idx; } return F; }

/** TURF: a change waits FF.turfDelayMs both ways, never mid-sit-down. → the setting in force (mutates F when a change lands). */
export function turfNow(F, now, busy) {
    if (!isDon(F)) return false;
    if (F.turfNext != null && now >= (F.turfAt || 0) && !busy) { F.turf = !!F.turfNext; F.turfNext = null; F.turfAt = 0; }
    return !!F.turf;
}
export function turfChoose(F, on, now) {
    if (!isDon(F)) return F;
    if (!!on === !!F.turf) { F.turfNext = null; F.turfAt = 0; return F; }
    F.turfNext = !!on; F.turfAt = now + FF.turfDelayMs;
    return F;
}
/** May these two Dons sit down over a block? me / them = { don (is a Don), turf (in force), fid, friend, blocked }; the
 *  block must be one THEY hold against her or nobody's in the players' game; sd = her "sat with this Don today" record.
 *  → "" | reason. (A second sit-down with the same Don the same real day: "We JUST ate." — a person says no.) */
export function contestWhy(me, them, F, now) {
    if (!me || !them) return "nobody";
    if (them.blocked) return "blocked";
    if (!them.friend) return "friend";
    if (!me.don || !them.don) return "don";
    if (!me.turf || !them.turf) return "turf";      // (BOTH Dons switched it on)
    if (F && F.sd && F.sd[them.fid] === DAYKEY(now)) return "ate";
    return "";
}
/** The result — the same on both devices from both counts of right answers (each device counts her own; the other's comes
 *  over the wire). → "won" | "lost" | "tie" (for ME). */
export function contestResult(mine, theirs) {
    const a = Math.max(0, Math.min(3, mine | 0)), b = Math.max(0, Math.min(3, theirs | 0));
    return a > b ? "won" : a < b ? "lost" : "tie";
}
/** Apply it to HER save: the block's colour on her map (cosmetic: the rival map), standing for a win — NEVER coins, never an
 *  item, nothing from the other player. → { sp, coins: 0 } */
export function contestApply(F, blockId, rivalFid, res, now) {
    F.sd[rivalFid] = DAYKEY(now);
    if (res === "won") { if (F.rival[blockId] === rivalFid) delete F.rival[blockId]; return { sp: FF.standing, coins: 0 }; }
    if (res === "lost") F.rival[blockId] = rivalFid;
    return { sp: 0, coins: 0 };
}
export const coinsBetweenPlayers = () => 0;
export { DAYKEY };
