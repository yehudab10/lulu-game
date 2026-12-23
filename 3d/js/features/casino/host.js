// features/casino/host.js — 🤵 LENNY, THE HOST, NOTICES HIGH ROLLERS (the owner: "the casino recognizes high rollers and even
// occasionally tries to get them to stay at the hotel and live luxury for a bit"). Her all-time bets (casino.bet) give a
// WHIRLED REWARDS tier (data.js HOST): Bronze Bagel → Lenny knows her name (her username, else "Lulu") and greets her by it;
// Silver Shmear → after a big night (≥ inviteNight bet this visit) he waves her over — once in `inviteDays` real days — and
// invites her to stay at the hotel next door, on the house: ctx.hotel.comp({ nights, suite, from: "casino" }) (features/hotel,
// ci/hotel's hand-off; until the hotel takes comps he only promises, and keeps the promise later). Platinum Pickle → the
// suite, two nights. Never interrupts a game: the wave is one bubble, the offer waits at his podium (✋). Nothing pays coins.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveNow } from "../../core/save.js";
import { HOST, LINES, CAST } from "./data.js";
import { S } from "./purse.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const dayN = () => Math.floor(Date.now() / 864e5);
export const HV = { night: 0, wave: false, said: 0 };
/** Her tier index (0 = none yet) — from everything she's bet here, all time. */
export const tierOf = (bet = S.bet) => { let k = 0; HOST.tiers.forEach((t, i) => { if (bet >= t.at) k = i; }); return k; };
export const tierName = (k = tierOf()) => HOST.tiers[k].name;
const herName = () => (ctx.accounts && ctx.accounts.name) || "Lulu";
/** The hotel takes comps right now (it's there and open — `?hotel=0` / its switch off → Lenny promises instead of handing
 *  out a stay nobody could use). */
const hotelOK = () => !!(ctx.hotel && typeof ctx.hotel.comp === "function" && ctx.hotel.open !== false);
const hotelName = () => (ctx.hotel && ctx.hotel.name) || "the hotel next door";

/** A line of his that waits until she's out of a game card (never over the card — the calm budget). */
/** Lenny shows it instead of saying it (no stage directions in bubbles): a wave / a clap / a nod for a beat. */
function act(rt, pose) {
    const h = rt && rt.byId && rt.byId.host; if (!h || rt.disposed) return;
    h.pose = pose; rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { h.pose = {}; } });
}
function sayFree(rt, text, secs = 3.6, tries = 0, pose = null) {
    if (!rt || rt.disposed || !rt.byId.host) return;
    if ((rt.mode || ctx.dialogOpen) && tries < 240) { rt.timers.push({ once: true, t: 0.5, gate: false, fn: () => sayFree(rt, text, secs, tries + 1, pose) }); return; }
    if (pose) act(rt, pose);
    rt.bubble(text, rt.byId.host.p.obj, secs);
}
/** The visit starts (room.js build): his hello — by name once she's a regular. */
export function hostStart(rt) {
    HV.night = 0; HV.wave = false;
    if (S.tier == null) S.tier = tierOf();
    const h = rt.byId.host;
    if (!h) return;
    // (sayFree waits while she's at a game: never his bubble over a dealer's)
    if (tierOf() >= 1) setTimeout(() => sayFree(rt, pick(LINES.host2.byName(herName())), 3.6), 2400);
    else if (S.visits <= 1) setTimeout(() => sayFree(rt, pick(LINES.hello), 3.6), 2400);
    if (S.promise && hotelOK()) HV.wave = true;            // (his promise, now the hotel takes guests)
}
/** After every settled bet: a new tier → his congratulations; a big night at a high tier → he waves her over. */
export function hostAfterBet(rt, bet) {
    HV.night += bet;
    const k = tierOf();
    if (k > (S.tier || 0)) {
        S.tier = k; saveNow();
        emit("casino:tier", { tier: k, name: tierName(k) });
        sayFree(rt, LINES.host2.tierUp(herName(), tierName(k)), 4, 0, { clap: true });
        return;
    }
    if (!HV.wave && k >= HOST.inviteTier && HV.night >= HOST.inviteNight && dayN() - (S.invited || -99) >= HOST.inviteDays) {
        HV.wave = true;
        sayFree(rt, LINES.host2.psst(herName()), 3.4, 0, { point: true });
    }
}
/** ✋ Lenny: the offer (if he waved), else his card talk. */
export async function hostTalk(rt) {
    const h = rt.byId.host;
    const k = tierOf(), n = herName();
    if (!HV.wave) { rt.bubble(k >= 1 ? pick(LINES.host2.byName(n)) : pick(LINES.hello), h.p.obj, 3.4); return; }
    HV.wave = false;
    if (rt.bubbles && rt.bubbles.clear) rt.bubbles.clear();      // (his "psst" bubble goes as he starts talking: one thing on screen)
    if (S.promise && hotelOK()) {
        S.promise = false; S.invited = dayN(); saveNow();
        ctx.hotel.comp({ nights: 1, suite: false, from: "casino" });
        emit("casino:comp", { nights: 1, suite: false, promised: true });
        await rt.say(`🤵 ${CAST.host.name}`, LINES.host2.promised, { person: h });
        return;
    }
    const suite = k >= 3, nights = suite ? 2 : 1;
    S.invited = dayN(); saveNow();
    if (!hotelOK()) {
        S.promise = true; saveNow();
        await rt.say(`🤵 ${CAST.host.name}`, LINES.host2.soon(n), { person: h });
        return;
    }
    const i = await rt.choose(`🤵 ${CAST.host.full}`, LINES.host2.invite(n, hotelName(), nights, suite), ["🛎️ Accept the stay", "Not now"], { person: h });
    if (i !== 0) { rt.bubble(LINES.host2.no, h.p.obj, 3); return; }
    if (!hotelOK()) { S.promise = true; saveNow(); rt.bubble(LINES.host2.soon(n), h.p.obj, 3.4); return; }      // (the hotel went away mid-chat)
    try { ctx.hotel.comp({ nights, suite, from: "casino" }); } catch (e) { console.error("[casino] hotel comp", e); return; }
    emit("casino:comp", { nights, suite });
    act(rt, { point: true });
    rt.bubble(LINES.host2.yes, h.p.obj, 3.4);
}
/** The cage's 💳 line: her tier + what she's played. */
export const rewardsLine = () => LINES.host2.card(tierName(), Math.round(S.bet).toLocaleString("en-US"));
export const hostLabel = () => (HV.wave ? "🤵 Lenny wants a word" : `🤵 Talk to ${CAST.host.name}`);
export const hostDebug = { HV, tierOf, tierName };
