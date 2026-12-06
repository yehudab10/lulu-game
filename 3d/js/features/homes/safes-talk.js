// features/homes — 🔐 SAFES, stage 2: the code from OUTSIDE the house. Only for a house whose safe she has FOUND (her
// 📱 note says so) — so no other door's menu gets longer.
//   · TALKING at the door, after a knock is answered (index.js knock()): 🙃 nosy · 😊 charming · 🔧 the gas company ·
//     📋 a survey · 🧑‍🤝‍🧑 a long-lost cousin. A hit → they let a piece slip (a kid: half the digits, whispered); a miss →
//     SUSPICION: two misses in a real day and they keep it short; three and they change the code (hers) + the Shomrim
//     group chat hears about it.
//   · SNOOPING around the front (the door menu, once a real day a house): the mailbox, the recycling, the pencil marks on
//     the door frame, the brass numbers — someone home in daylight might see her (a miss, no find).
//   · The NEIGHBOURS (homes' 💬 SAY HI in the street, crowd.js): within 60 m of a house she's working on, a neighbour
//     gossips a piece once a real day.
// Every line is a speech bubble / the dialogue she's already in — no pop-ups.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { SAFES, SF, rec, safeOf, codeOf, learn, note, has, outsideOf, fillText, dayKey, verOf, leadFor, leadText, giveLead, emptyNow } from "./safes.js";
import { TALK, SUS, CLAM, CHANGED, SLIP, KID_SLIP, NEIGH, SNOOP, FACTS, LEAD } from "./safes-data.js";

const S = SAFES.S;
const pick = (a, R = Math.random) => a[Math.floor(R() * a.length)];
const log = (ev, d = {}) => { SF.log.push(Object.assign({ ev }, d)); if (SF.log.length > 60) SF.log.shift(); emit("safes:" + ev, d); };

/** Today's suspicion + what she's used up at this door (a real day). */
export function susOf(home) {
    const r = rec(home), k = dayKey();
    if (!r.sus || r.sus.d !== k) r.sus = { d: k, n: 0, snoop: 0, neigh: 0 };
    return r.sus;
}
const working = home => { const r = S.h[home.key]; return !!(r && r.seen && safeOf(home)); };
/** The door chat is on offer: a house whose safe she found, not clammed up today. */
export function canChat(home) { return working(home) && susOf(home).n < SUS.clam; }
export function canSnoop(home) { return working(home) && !susOf(home).snoop; }

/** The piece a person would let slip: a kid → half the digits; an adult → which fact / its value (what's still missing
 *  OUTSIDE first, then anything missing, then another fact's value — still worth knowing for next week). */
function nextPiece(home, kid) {
    const out = outsideOf(home), { t, F } = codeOf(home);
    const order = kid ? ["half:b", "half:a"] : out.filter(p => !p.startsWith("half:")).concat(["which", "val:" + t]);
    for (const p of order) if (!has(home, p)) return p;
    if (kid) return null;
    const other = Object.keys(F).filter(x => !has(home, "val:" + x));
    return other.length ? "val:" + pick(other) : null;
}
function slipLine(home, piece, kid) {
    if (kid) return fillText(home, piece === "half:a" ? KID_SLIP[1] : KID_SLIP[0], piece);
    if (piece === "which") return fillText(home, pick(FACTS[codeOf(home).t].which), "which");
    const ft = piece.slice(4);
    return fillText(home, pick(SLIP[ft] || ["…"]), piece);
}

/**
 * At the door, someone answered: offer the chat. io: { say(who, line, o), choose(title, line, opts, o), who, emoji, kind,
 * opinion } → { piece | null, changed } | null (she didn't).
 */
export async function doorChat(home, io) {
    if (!canChat(home)) return null;
    const ids = Object.keys(TALK);
    const i = await io.choose(io.who, "Anything else?", ids.map(id => TALK[id].label).concat(["🙂 \"That's all — have a good one!\""]), { emoji: io.emoji });
    if (i < 0 || i >= ids.length) return null;
    const id = ids[i], A = TALK[id], kind = io.kind, sus = susOf(home);
    const kid = kind === "boy" || kind === "girl";
    await io.say("Lulu", pick(A.ask), { emoji: "💁‍♀️" });
    let odds = A.best[kind] != null ? A.best[kind] : A.odds;
    if (A.liked && (io.opinion === "likes" || io.opinion === "loves")) odds = Math.max(odds, A.liked);
    odds -= 0.15 * sus.n;
    if (ctx.buzz && ctx.buzz.talk) odds += ctx.buzz.talk();      // (features/buzz: a drink in her — people open up)
    const hit = SF.force.talk ? SF.force.talk === "hit" : Math.random() < odds;
    if (hit) {
        const piece = nextPiece(home, kid);
        if (!piece) { await io.say(io.who, kid ? "*shrugs* I don't know any secrets. I'm SIX." : "…and that's everything about us! Bye now!", { emoji: io.emoji }); log("talk", { key: home.key, how: id, hit: true, piece: null }); return { piece: null }; }
        const line = slipLine(home, piece, kid);
        await io.say(io.who, line, { emoji: io.emoji });
        learn(home, piece, `${io.who}: "${line.replace(/^\*whispers\*\s*/, "")}"`);
        log("talk", { key: home.key, how: id, hit: true, piece });
        emit("stat", { id: "safeTalks", n: 1 });
        return { piece };
    }
    await io.say(io.who, pick(A.miss), { emoji: io.emoji });
    sus.n += A.sus;
    saveSoon();
    log("talk", { key: home.key, how: id, hit: false, sus: sus.n });
    if (sus.n >= SUS.change) { changeCode(home); return { piece: null, changed: true }; }
    if (sus.n >= SUS.clam) await io.say(io.who, pick(CLAM), { emoji: io.emoji });
    return { piece: null };
}
/** Pushed too hard: they change the code (for her — like the locks) and tell the street. */
export function changeCode(home) {
    S.off[home.key] = verOf(home.key) + 1;
    note(home, "🔁 They changed the code. (The Shomrim group said so.)");
    saveSoon();
    log("changed", { key: home.key, v: verOf(home.key) });
    try {
        const G = ctx.town && ctx.town.def && ctx.town.def.lines && ctx.town.def.lines.GROUP;
        if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: (G && G.from) || "Shomrim 🚨", emoji: (G && G.emoji) || "🚨", color: (G && G.color) || "#455A64", msg: fillText(home, CHANGED), dur: 4.4 });
    } catch (e) { /* no phone */ }
}

/** 🔎 Snoop around the front: { line, piece | null, seen }. someoneWatching: adults home in daylight. */
export function snoop(home, someoneWatching = false) {
    const sus = susOf(home);
    sus.snoop = 1; saveSoon();
    if (someoneWatching && (SF.force.snoopSeen != null ? SF.force.snoopSeen : Math.random() < 0.25)) {
        sus.n += 1;
        log("snoop", { key: home.key, seen: true });
        return { line: SNOOP.seen, piece: null, seen: true };
    }
    const out = outsideOf(home), { t, F } = codeOf(home);
    const want = out.concat(["val:" + t, "half:a", "half:b"]).concat(Object.keys(F).map(x => "val:" + x));
    for (const p of want) {
        if (has(home, p) || !SNOOP[p]) continue;
        if (p === "val:bday" && !F.bday) continue;
        if (p.startsWith("val:") && !F[p.slice(4)]) continue;
        const line = fillText(home, pick(SNOOP[p]), p);
        learn(home, p, line);
        log("snoop", { key: home.key, piece: p });
        return { line, piece: p };
    }
    log("snoop", { key: home.key, piece: null });
    return { line: pick(SNOOP.none), piece: null };
}

/** 💬 SAY HI to someone in the street near a house she's working on → a neighbour's gossip line (once a real day a
 *  house) | null. at: where the neighbour stands. */
export function neighbourSlip(at) {
    if (!at || !ctx.homes || !ctx.homes.debug || !ctx.homes.debug.byId) return null;
    let best = null, bd = 60;
    for (const key of Object.keys(S.h)) {
        const r = S.h[key];
        if (!r.seen) continue;
        const home = ctx.homes.debug.byId(key);
        if (!home || !safeOf(home)) continue;
        const d = Math.hypot(home.ap.x - at.x, home.ap.z - at.z);
        if (d < bd && !susOf(home).neigh) { bd = d; best = home; }
    }
    if (!best) return neighbourLead(at);
    const piece = nextPiece(best, false);
    susOf(best).neigh = 1; saveSoon();
    if (!piece) return null;
    log("neighbour", { key: best.key, piece });
    const line = piece === "which" ? fillText(best, pick(["They set the safe to the {fact}! She told the WHOLE mah-jongg table.", "…the {fact}. Everyone on the block knows. Everyone."]), "which")
        : slipLine(best, piece, false).replace(/\b(our|my|We're|We|I)\b/g, m => ({ our: "their", my: "her", "We're": "They're", We: "They", I: "she" }[m] || m));
    const said = fillText(best, pick(NEIGH), piece) + line;
    learn(best, piece, `A neighbour: "${said}"`);
    return said;
}

/** ci/safefind: no safe of hers in the works close by → now and then the neighbour names a real safe house near here (one
 *  she hasn't found yet; once a real day a house) + a lead in 📱 Notes | null. */
export function neighbourLead(at) {
    if (!SF.force.lead && Math.random() >= LEAD.neighChance) return null;
    const k = dayKey(), led = S.leads && S.leads.d === k ? S.leads : (S.leads = { d: k, h: {} });
    const L = leadFor({ key: "", ap: at }, { r: LEAD.neighR });
    if (!L) return null;
    const h = L.home, r = S.h[h.key];
    if (led.h[h.key] || (r && r.seen) || emptyNow(r)) return null;
    led.h[h.key] = 1; saveSoon();
    const said = leadText(pick(LEAD.neigh), h);
    giveLead(h, leadText(LEAD.neighNote, h));
    log("neighbourLead", { key: h.key });
    return said;
}

export const TALKS = { susOf, canChat, canSnoop, doorChat, snoop, neighbourSlip, neighbourLead, changeCode };
