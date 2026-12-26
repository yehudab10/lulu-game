// features/careers/election.js — 🗳️ RUNNING FOR MAYOR (roadmap 64 stage 4; plan §6.7; the rules: vote.js; the roles:
// roles/mayor.js). Her town's election against its NPC candidates, played in the world:
//   FILING (term days 1–4) at City Hall's Permits window — cityhall's `addWindowHook` with an offer (rule 13): Mr. Stempler
//     asks; each requirement she doesn't meet is ONE plain line; "📋 Take the petition" makes her a 🗳️ candidate (rank 1,
//     "Petitioning": the rosette + clipboard) → PETITION ROUNDS: the engine's door calls (staged by scene.js like a cop's:
//     a resident out front, her pitch, their answer) — a household signs or doesn't (well = signs · okay = a coin flip
//     seeded by the call · bad = no), once a term → back at the window with the signatures: her SLOGAN (picked from
//     roles/mayor.js › SLOGANS), the fee (1,000, a sink), three stamps in triplicate → "On the ballot" (rank 2).
//   THE CAMPAIGN (days 5–11): CANVASS ROUNDS at doors (won over = HER sign on their lawn: campaign.js) · posters (50 each,
//     on City Hall's wall and out front) · the RALLY on City Hall's steps (200; campaign.js) · THE DEBATE in the lobby on
//     an evening of days 8–11 (debate.js) · ENDORSEMENTS from react's cast, read from what they know about her.
//   THE VOTE (day 12, 08:00–20:00 on the world date): the ballot booth in the lobby (a curtain, a lever, the sticker) or
//     ✉️ by mail from 📱 (days 5–12). One ballot a term.
//   THE COUNT (from 20:00): vote.js › tally — the NPC voters' half from the candidates' appeal, the players' half shrunk
//     by how few voted (here: her one ballot). The result is a SCENE on City Hall's steps (campaign.js) the next time she
//     is there; 📱 › 💼 Jobs keeps it on a row until then. She WON → she serves the next term (mayoroffice.js).
// Without the relay (or before civic.js finds it) this is HER town's election, in her own world: the shared world keeps its
// NPC mayor (plan §11: "without the server, stage 4's mayor stays the NPC"). Nothing here pays: every fee is a sink.
// Never in Dina's mode; US towns only; abroad it waits; nothing opens or closes on Shabbos / Yom Tov (vote.js › moved).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { JOB_EXTRAS } from "../phone/apps.js";
import { addWindowHook, LOBBY_BUILDERS } from "../cityhall/lobby.js";
import { signTexture } from "../cityhall/rooms.js";
import { TOWNS } from "../cityhall/data.js";
import { tone } from "../interiors/fx.js";
import * as V from "./vote.js";
import { SLATE, SLOGANS, ENDORSERS, HER } from "./roles/mayor.js";
import { ROLES } from "./roles/index.js";
import { S, K, now, live, hire, quit, startShift, blocked, why } from "./engine.js";
import { record } from "./govern.js";
import { onBallot, onNpc, atCount } from "./crooked.js";
import * as NETC from "./civic.js";

export const EL = {
    /** Test knobs: pos { di, hour } pins the world date · holy(di) · rung · played · convDays · warrant · facts · endorse ·
     *  coins (ignore the wallet) · quiet (no lines) · result (show the count at once) */
    force: {}, log: [], stats: { sigs: 0, canvass: 0, filed: 0, ballots: 0, counts: 0 }, last: 0, rally: null, debate: null,
};
const log = (ev, d = {}) => { EL.log.push(Object.assign({ ev, at: now() }, d)); if (EL.log.length > 80) EL.log.shift(); };
export const on_ = () => live("mayor");
const quiet = () => !!(EL.force.quiet || K.quiet);
export const C = () => S().civic;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ── the calendar (the world date; Shabbos / Yom Tov never open or close anything) ──
export function holy(di) {
    if (EL.force.holy) return !!EL.force.holy(di);
    return V.holyDay(di);         // (vote.js: the relay asks the very same function)
}
/** Where today stands in the term (vote.js › termOf). */
export function pos() {
    if (EL.force.pos) return V.termOf({ di: EL.force.pos.di, hour: EL.force.pos.hour || 0 }, holy);
    return V.termOf(ctx.worldDate ? ctx.worldDate() : new Date(), holy);
}
/** The day name of a term day (1–14). */
const dayName = (p, d) => DAYS[(d - 1) % 7];

// ── where ──
const inTown = () => !!(ctx.town && ctx.town.active);
const townNow = () => (inTown() ? ctx.town.id : null);
const usTown = t => !!(t && TOWNS[t] && SLATE[t]);
const townName = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : "");
const rtTown = rt => (rt && rt.data && rt.data.V && rt.data.V.town) || townNow() || "lakewood";
const abroad = () => (K.force.abroad != null ? !!K.force.abroad : !!(ctx.region && ctx.region.abroad));

// ── what she brings (the filing's checks) ──
export function rung() { if (EL.force.rung != null) return EL.force.rung; try { return ctx.power && ctx.power.standing ? (ctx.power.standing().rung | 0) : 0; } catch (e) { return 0; } }
export function played() { if (EL.force.played != null) return EL.force.played; try { return (ctx.react && ctx.react.debug && ctx.react.debug.S && ctx.react.debug.S.played) | 0; } catch (e) { return 0; } }
const convDays = () => (EL.force.convDays != null ? EL.force.convDays : S().conv ? (now() - S().conv) / V.DAY : Infinity);
const warrant = () => (EL.force.warrant != null ? !!EL.force.warrant : !!(ctx.law && ((ctx.law.warrants && ctx.law.warrants.length) || ctx.law.fugitive)));
const coins = () => (EL.force.coins != null ? EL.force.coins : (wallet.coins | 0));
export const sigsNeed = () => V.FILE.sigsLocal;
/** react's levels for the town's City Hall crowd + the block (the higher of the two, per fact). */
export function facts() {
    if (EL.force.facts) return EL.force.facts;
    const o = {};
    try { if (ctx.react && ctx.react.on && ctx.react.facts) { const a = ctx.react.facts("hall") || {}, b = ctx.react.facts("street") || {}; for (const k of ["trusted", "generous", "crooked", "wild", "feared"]) o[k] = Math.max(a[k] | 0, b[k] | 0); } } catch (e) { /* react off */ }
    return o;
}
/** Who endorses her (react's cast, by what each knows about her) → [{ id, name, yes }] (yes: true / false / null = neutral). */
export function endorsements() {
    if (EL.force.endorse) return EL.force.endorse;
    const out = [];
    for (const E of ENDORSERS) {
        let f = null;
        try { if (ctx.react && ctx.react.on && ctx.react.facts) f = ctx.react.facts(E.id); } catch (e) { f = null; }
        if (!f) { out.push({ id: E.id, name: E.name, yes: null }); continue; }
        const sc = E.likes.reduce((s, k) => s + (f[k] | 0), 0) - E.hates.reduce((s, k) => s + (f[k] | 0), 0);
        out.push({ id: E.id, name: E.name, yes: sc >= 2 ? true : sc <= -1 ? false : null });
    }
    return out;
}

// ── the ballot ──
/** Her effort as vote.js reads it. */
export function effort(c = C()) { return V.cleanEffort({ sigs: c.sigs.length, canvass: c.canvass.length, posters: c.posters, rally: c.rally ? c.rally.q : 0, debate: c.debate && !c.debate.cut ? c.debate.q : 0 }); }
/** What her big ideas did to the town (features/bigidea: rents, food, trust, fun…): people vote about it → { endorse, against } */
const ideas = town => (town && ctx.bigidea && ctx.bigidea.record ? ctx.bigidea.record(town) : { endorse: 0, against: 0 });
/** Her campaign's numbers as the shared ballot's relay takes them (civic.js; it cleans each into the formula's bands). */
export function boost(c = C()) {
    const en = endorsements(), did = ideas((c.filed && c.filed.town) || (c.office && c.office.town));
    return { effort: effort(c), rung: rung(), facts: facts(), endorse: en.filter(e => e.yes === true).length + did.endorse, against: en.filter(e => e.yes === false).length + did.against };
}
/** The candidates on her town's ballot in term `term` (the NPCs + her, if she's on it). */
export function ballot(term, town, c = C()) {
    const list = (SLATE[town] || []).map(n => onNpc({ id: n.id, name: n.name, short: n.short, kind: n.kind, color: n.color, slogan: n.slogan, filedAt: V.termStart(term) * V.DAY, effort: n.effort, facts: n.facts, rung: n.rung, endorse: 0, against: 0, scandals: 0 }, town, term));      // (crooked.js: a cheater's block, a smear, an exposé)
    if (c.filed && c.filed.paid && c.filed.term === term && c.filed.town === town) {
        const en = endorsements();
        const own = c.office && c.office.town === town ? record(town) : { endorse: 0, against: 0 }, did = ideas(town), rec = { endorse: own.endorse + did.endorse, against: own.against + did.against };      // (running again as mayor: her policy is her record)
        list.push({ id: HER, name: "Lulu", short: "Lulu", kind: "player", color: "#1565C0", slogan: SLOGANS[c.filed.slogan] || SLOGANS[0], filedAt: c.filed.at, effort: effort(c), facts: facts(), rung: rung(),
            endorse: en.filter(e => e.yes === true).length + rec.endorse, against: en.filter(e => e.yes === false).length + ((c.filed.marks || []).length) + rec.against, scandals: 0, marks: (c.filed.marks || []).slice() });
        onBallot(list[list.length - 1], town, term);      // (crooked.js: what she bought — unless it was found)
    }
    return list;
}
/** THE COUNT for term `term` in `town` → the result record (saved). */
export function count(term, town) {
    const c = C();
    // the shared ballot (civic.js): the relay's count is everyone's — "wait" = ask again next second (≤ 25 s, then at home)
    const localFiling = !!(c.filed && c.filed.paid && c.filed.term === term && c.filed.town === town && !c.filed.net);      // (the relay never took her filing — no username, unreachable then: her own count)
    const nr = localFiling ? null : NETC.countFrom(town, term);
    if (nr === "wait") return null;
    try { atCount(town, term, nr); } catch (e) { console.error("[careers] count", e); }      // (crooked.js: found out? a forged sheet = off the ballot)
    let r, ran;
    if (nr) { r = nr; ran = nr.order.includes(HER); }
    else {
        const cands = ballot(term, town, c);
        const votes = {};
        if (c.ballot && c.ballot.term === term && cands.some(x => x.id === c.ballot.cand)) votes[c.ballot.cand] = 1;
        r = V.tally(cands, votes, V.seedOf(`${town}:${term}`));
        ran = cands.some(x => x.id === HER);
    }
    c.result = { term, town, winner: r.winner, pct: r.pct, order: r.order, tie: r.tie, ran };
    if (nr) { c.result.net = true; c.result.names = nr.names || {}; }
    EL.stats.counts++;
    log("count", { term, town, winner: r.winner, pct: r.pct });
    if (r.winner === HER) {
        const prev = [c.office, c.past].find(o => o && o.lastTerm === term) || null;
        const serve = term + 1;
        c.elect = { town, term: serve, from: V.termStart(serve) * V.DAY, to: V.termStart(serve + 1) * V.DAY, inRow: V.nextInRow(prev, serve), lastTerm: serve };
    }
    saveSoon();
    emit("careers:election", { phase: "count", term, town, winner: r.winner, pct: r.pct, ran });
    return c.result;
}

// ── keeping the save in step with the calendar (a second at a time) ──
export function sync() {
    if (!on_()) return;
    const c = C(), p = pos(), s = S();
    // 0. the vote's open and she never came to a debate: the cardboard cutout stood at her podium (a 0 in the formula)
    if (c.filed && c.filed.paid && c.filed.term === p.term && (p.stage === "vote" || p.stage === "results") && !(c.debate && c.debate.term === p.term)) { c.debate = { term: p.term, q: 0, cut: true }; saveSoon(); }
    // 1. a term she ran in whose count is in (or long past: she wasn't playing that evening) → count it
    if (c.filed && c.filed.paid && (c.filed.term < p.term || (c.filed.term === p.term && p.stage === "results")) && (!c.result || c.result.term !== c.filed.term)) count(c.filed.term, c.filed.town);
    // 2. the candidate's rosette comes off: the count is in, or the petition never made the ballot
    if (s.roles.candidate) {
        const counted = c.filed && c.filed.paid && c.result && c.result.term === c.filed.term;
        const lapsed = !(c.filed && c.filed.paid) && (c.term !== p.term || p.stage !== "filing");
        if (counted || lapsed) {
            if (s.shift && s.shift.role === "candidate") return;           // (a round in progress finishes first)
            EL.syncQuit = true;
            try { quit("candidate"); } finally { EL.syncQuit = false; }
            delete S().past.candidate;                                     // (running again is never "coming back one rank lower")
            log("off", { why: counted ? "counted" : "lapsed" });
            if (lapsed && !quiet() && !(c.crook && c.crook.found === "sheet")) H.toast("🗳️ Filing closed without your petition. Next term, maybe.", "", { key: "careers" });
        }
    }
    // 3. a new term: the campaign's counters start again (the filing stays with the term it was for)
    if (c.term !== p.term) {
        c.term = p.term; c.sigs = []; c.canvass = []; c.posters = 0; c.spent = 0; c.rally = null; c.debate = null;
        if (c.filed && c.filed.term < p.term && c.result && c.result.term === c.filed.term) c.filed = null;
        saveSoon();
    }
    // 4. the office: the term she won starts → she's mayor; her term ends → the office goes back
    if (c.elect && p.term >= c.elect.term) {
        if (c.office) c.past = Object.assign({}, c.office);
        c.office = c.elect; c.elect = null; saveSoon();
    }
    if (c.office && p.term > c.office.term) {
        c.past = Object.assign({}, c.office); c.office = null; saveSoon();
        if (s.roles.mayor) { quit("mayor"); delete S().past.mayor; }
        emit("careers:role", { role: "mayor", rank: 0, how: "lost" });
        log("termEnd", { term: c.past.term });
    }
    if (c.office && p.term === c.office.term && !s.roles.mayor) takeOffice(c.office);
    // 5. the shared ballot: her campaign's numbers go up (civic.js throttles to one write per 10 min)
    if (c.filed && c.filed.paid && c.filed.net && c.filed.term === p.term && p.stage !== "results" && performance.now() - (EL.netAt || 0) > 60000) { EL.netAt = performance.now(); NETC.effort(c.filed.town, boost(c)); }
}
/** She takes the oath (the term she won has started). Roles that can't sit with the office are handed in. */
function takeOffice(o) {
    const s = S();
    for (const k of ["clerk", "judge", "advisor"]) if (s.roles[k]) { quit(k); log("handIn", { role: k }); if (!quiet()) H.toast(`🏛️ You hand in your ${ROLES[k].name.toLowerCase()} badge. A mayor can't sit on both sides of the desk.`, "", { key: "careers" }); }
    const rec = hire("mayor", "elected");
    if (rec) { rec.town = o.town; saveSoon(); log("office", { town: o.town, term: o.term }); }
}
hook("hud", () => {
    if (!on_()) return;
    const t = performance.now();
    if (t - EL.last < 1000) return;
    EL.last = t;
    try { sync(); } catch (e) { console.error("[careers] election sync", e); }
});
on("town:enter", () => { try { sync(); } catch (e) { /* */ } });

// ── a round's door: a signature / a household won over (engine.js › careers:call names the door) ──
const cand = ROLES.candidate;
cand.skipDoor = id => { const c = C(), rec = S().roles.candidate; return rec && rec.rank >= 2 ? c.canvass.includes(id) : c.sigs.includes(id); };
on("careers:call", e => {
    if (!e || e.role !== "candidate" || !on_()) return;
    const c = C(), rec = S().roles.candidate, door = e.door || `x:${e.pick | 0}`;
    if (!rec) return;
    if (rec.rank < 2) {
        const yes = EL.force.signs != null ? (EL.force.signs && e.q !== "bad") : V.signs(e.q, rung(), V.rng((e.pick ^ 0x9e3779b9) >>> 0)());      // (a nobody's door says yes less often: the world, not a gate)
        if (yes && !c.sigs.includes(door)) { c.sigs.push(door); EL.stats.sigs++; }
        log("sign", { door, yes, n: c.sigs.length });
        if (!quiet()) H.toast(yes ? `📝 Signed! ${c.sigs.length}/${sigsNeed()}` : "📝 No signature at that door.", yes ? "gold" : "", { key: "careers:radio" });
        if (yes && c.sigs.length === sigsNeed() && !quiet()) setTimeout(() => H.toast(`📝 That's ${sigsNeed()}! Take the petition to the Permits window.`, "gold", { key: "careers:radio" }), 1800);
    } else {
        const won = e.q === "well";
        if (won && !c.canvass.includes(door)) { c.canvass.push(door); EL.stats.canvass++; emit("careers:election", { phase: "sign", door }); }
        log("canvass", { door, won, n: c.canvass.length });
        if (!quiet()) H.toast(won ? "🪧 A LULU sign goes up on their lawn." : e.q === "okay" ? "🤔 Maybe. They'll think about it." : "🚪 Not this house.", won ? "gold" : "", { key: "careers:radio" });
    }
    saveSoon();
});

// ── the Permits window (cityhall's hook, with an offer: rule 13) ──
const WHY = {
    closed: p => `Filing's closed this term. It opens again on ${dayName(p, 1)}, the first day of the next one.`,
    already: () => "You're already on the ballot, dear.",
    limit: () => "Two terms in a row. The town charter says sit one out. Run again after that.",
    full: () => "The ballot's full. Six names. Try next term.",
    sigs: () => `${C().sigs.length} of ${sigsNeed()} signatures. Keep knocking.`,
    poor: () => `That's ${V.FILE.fee.toLocaleString("en-US")} 💰. You don't have it yet.`,
};
/** The filing's facts for vote.js › canFile. */
function fileFacts(town, p = pos()) {
    const c = C(), s = S();
    return { stage: p.stage, already: !!(c.filed && c.filed.paid && c.filed.term === p.term), office: c.office ? { term: c.office.term, inRow: c.office.inRow } : c.past && c.past.term === p.term ? { term: p.term, inRow: c.past.inRow } : null, term: p.term,
        removed: !!(c.past && c.past.removed && c.past.term >= p.term - 1),
        judge: !!s.roles.judge, rung: rung(), played: played(), convictedDays: convDays(), warrant: warrant(), coins: coins(), sigs: c.sigs.length, sigsNeed: sigsNeed(), count: (SLATE[town] || []).length, local: true };
}
export const filedHere = (town, p = pos(), c = C()) => !!(c.filed && c.filed.paid && c.filed.term === p.term && c.filed.town === town);
function offer(rt) {
    if (!on_() || abroad()) return null;
    const town = rtTown(rt), p = pos(), c = C(), s = S();
    if (!usTown(town)) return null;
    if (p.stage === "filing") {
        if (filedHere(town, p, c)) return null;
        if (s.roles.candidate && c.town === town) return `🗳️ My petition (${c.sigs.length}/${sigsNeed()})`;
        if (s.roles.candidate) return null;
        return "🗳️ Run for mayor";
    }
    if (p.stage === "campaign" && filedHere(town, p, c)) return "🗳️ My campaign";
    return null;
}
const STEMPLER = { name: "Mr. Stempler", emoji: "📝", color: "#6D4C41" };
async function windowDesk(rt, who, clerkName, { picked } = {}) {
    if (!offer(rt)) return false;
    const town = rtTown(rt), p = pos(), c = C(), s = S();
    const nm = clerkName || STEMPLER.name, o = { person: who || null, emoji: STEMPLER.emoji, color: STEMPLER.color };
    if (!picked) {
        const i = await rt.choose(nm, "Permits. What do you need?", [offer(rt), "💬 Something else", "Not now"], o);
        if (i === 1) return false;
        if (i !== 0) return true;
    }
    if (p.stage === "filing" && !s.roles.candidate) return takePetition(rt, nm, o, town, p);
    if (p.stage === "filing") return petitionDesk(rt, nm, o, town, p);
    return campaignDesk(rt, nm, o, town, p);
}
for (const w of ["permits"]) addWindowHook(w, windowDesk, 6, offer);

async function takePetition(rt, nm, o, town, p) {
    const f = fileFacts(town, p);
    const pre = V.canFile(Object.assign({}, f, { sigs: sigsNeed(), coins: V.FILE.fee }));      // (the blockers that aren't signatures or money: said first, in one line)
    if (pre) { await rt.say(nm, WHY[pre](p), o); log("refused", { why: pre }); return true; }
    const left = p.fileEnd - p.day;
    const by = left <= 0 ? "today" : `by ${dayName(p, p.fileEnd)}`;
    const i = await rt.choose(nm, `Mayor of ${townName(town)}? Form C-1. In triplicate. Bring me ${sigsNeed()} signatures from ${townName(town)}'s households ${by}. Then the fee, ${V.FILE.fee.toLocaleString("en-US")}. And a slogan.`, ["📋 Take the petition", "Not now"], o);
    if (i !== 0) return true;
    const why0 = ROLES.candidate && hire("candidate") ? "" : "max";
    if (why0) { await rt.say(nm, "You've got three jobs already. Quit one first. Then come run the town.", o); return true; }
    const c = C(); c.town = town; c.sigs = []; c.term = p.term; saveSoon();
    log("petition", { town, term: p.term });
    emit("careers:election", { phase: "petition", town });
    await rt.say(nm, "Here's the clipboard. Knock on doors. Be nice. Nobody signs for rude.", o);
    return startRound(rt, nm, o);
}
async function startRound(rt, nm, o) {
    const b = blocked("candidate");
    if (b) { if (b !== "twoShifts") await rt.say(nm, why(b, "candidate"), o); else await rt.say(nm, "Two rounds today already. Your feet need a rest. Tomorrow.", o); return true; }
    const i = await rt.choose(nm, "Doors are that way. All of them.", ["▶️ Start knocking", "Not now"], o);
    if (i === 0) startShift("candidate");
    return true;
}
async function petitionDesk(rt, nm, o, town, p) {
    const c = C(), n = c.sigs.length, need = sigsNeed();
    const opts = [], acts = [];
    if (n >= need) { opts.push(`🗳️ File the form · ${V.FILE.fee.toLocaleString("en-US")} 💰`); acts.push("file"); }
    if (!S().shift) { opts.push("▶️ Knock on more doors"); acts.push("round"); }
    opts.push("Not now"); acts.push("no");
    const i = await rt.choose(nm, n >= need ? `${n} signatures. Let me see… ${n} real ones. Mostly. File it?` : `${n} of ${need}. Keep knocking. Filing closes ${p.fileEnd === p.day ? "tonight" : dayName(p, p.fileEnd)}.`, opts, o);
    const a = acts[i];
    if (a === "round") return startRound(rt, nm, o);
    if (a !== "file") return true;
    const why0 = V.canFile(fileFacts(town, p));
    if (why0) { await rt.say(nm, WHY[why0](p), o); return true; }
    const sl = await pickSlogan(rt, nm, o, p);
    if (sl == null) return true;
    // the shared ballot (civic.js): the relay holds her place first — one ballot a town, and you run where you live
    const net = await NETC.file(town, sl, boost(c));
    if (net && !net.ok) { await rt.say(nm, (NET_NO[net.why] || NET_NO.other)(town, p), o); return true; }
    if (EL.force.coins == null && !rt.pay(V.FILE.fee)) { if (net) NETC.unfile(town); await rt.say(nm, WHY.poor(p), o); return true; }
    c.filed = { term: p.term, town, slogan: sl, at: now(), paid: true, marks: V.marks(fileFacts(town, p)), net: net ? net.id || 1 : 0 };
    const rec = S().roles.candidate; if (rec) { rec.rank = 2; rec.rankAt = now(); }
    EL.stats.filed++;
    saveSoon();
    log("filed", { town, term: p.term, slogan: sl });
    emit("careers:election", { phase: "filed", town, slogan: sl });
    try { if (who(rt)) who(rt).p.act("swing"); } catch (e) { /* */ }
    stampTimes(rt, 3);
    await rt.say(nm, `*STAMP.* *STAMP.* *STAMP.* In triplicate. "${SLOGANS[sl]}" — you're on the ballot. The campaign starts ${dayName(p, p.fileEnd + 1)}.${c.filed.marks.length ? " The Shmooze will have a field day, mind you." : ""}`, o);
    return true;
}
/** The relay's no, said by the person at the window (the world says no — one plain line each). */
const NET_NO = {
    resident: town => `The ballot's for people who live in ${townName(town)}. A house here, a lease, your family's place. Not a hotel. Rules.`,
    full: () => `Six names on the ballot already. The form has six lines. I didn't design the form.`,
    already: () => `You're on a ballot somewhere else this term. One town at a time, dear.`,
    closed: () => `Filing's closed. The stamp is in the drawer. The drawer is locked.`,
    rate: () => `One moment. The computer is thinking. It doesn't do that often.`,
    other: () => `The computer says no. It says that a lot. Try again in a bit.`,
};
const who = rt => (rt && rt.byId && (rt.byId.clerk_permits || rt.byId["clerk_permits"])) || null;
function stampTimes(rt, n) {
    try { for (let k = 0; k < n; k++) tone(150, 0.09, "square", 0.14, 0, k * 0.26); } catch (e) { /* */ }
}
async function pickSlogan(rt, nm, o, p) {
    const d = V.rng(V.seedOf(`slogan:${p.term}:${Math.floor(now() / 60000)}`));
    for (let tries = 0; tries < 4; tries++) {
        const idx = [];
        while (idx.length < 3) { const k = Math.floor(d() * SLOGANS.length); if (!idx.includes(k)) idx.push(k); }
        const i = await rt.choose(nm, "A slogan. For the poster. Something people remember. Pick one.", idx.map(k => `🪧 "${SLOGANS[k]}"`).concat(["🔁 Some others", "Not now"]), o);
        if (i >= 0 && i < 3) return idx[i];
        if (i !== 3) return null;
    }
    return null;
}
async function campaignDesk(rt, nm, o, town, p) {
    const c = C(), room = V.SPEND.cap - c.spent;
    for (;;) {
        const opts = [], acts = [];
        if (!S().shift) { opts.push("▶️ Knock on doors"); acts.push("round"); }
        if (room >= V.SPEND.poster && c.posters < 10) { opts.push(`📌 Put up a poster · ${V.SPEND.poster} 💰`); acts.push("poster"); }
        if (!(c.rally && c.rally.term === p.term) && room >= V.SPEND.rally) { opts.push(`📣 Book the steps for a rally · ${V.SPEND.rally} 💰`); acts.push("rally"); }
        opts.push("Not now"); acts.push("no");
        const i = await rt.choose(nm, `The vote's ${dayName(p, p.vote)}. You've got ${c.canvass.length} lawns and ${c.posters} poster${c.posters === 1 ? "" : "s"}. What do you need?`, opts, o);
        const a = acts[i];
        if (a === "round") return startRound(rt, nm, o);
        if (a === "poster") {
            if (EL.force.coins == null && !rt.pay(V.SPEND.poster)) { await rt.say(nm, `That's ${V.SPEND.poster} 💰.`, o); return true; }
            c.posters++; c.spent += V.SPEND.poster; saveSoon();
            log("poster", { n: c.posters });
            emit("careers:election", { phase: "poster", n: c.posters });
            stampTimes(rt, 1);
            await rt.say(nm, c.posters === 1 ? "Approved. One on our wall, one out front. Try not to look at it every time you walk in." : "Approved. Another one goes up out front.", o);
            continue;
        }
        if (a === "rally") {
            if (EL.force.coins == null && !rt.pay(V.SPEND.rally)) { await rt.say(nm, `That's ${V.SPEND.rally} 💰.`, o); return true; }
            c.spent += V.SPEND.rally; c.rally = { term: p.term, q: 0, booked: true }; saveSoon();
            EL.rally = { town, booked: now() };
            log("rally", { booked: true });
            emit("careers:election", { phase: "rallyBooked", town });
            await rt.say(nm, "The steps are yours. The crowd's already out there. Somebody brought a drum.", o);
            return true;
        }
        return true;
    }
}

// ── the ballot booth (vote day, in the lobby) + the result on the notice board ──
LOBBY_BUILDERS.push((rt, B, I) => {
    if (!on_() || !usTown(I.town)) return;
    const p = pos(), c = C(), LB = I.LB, bz = I.bz;
    // her poster beside the mayor's (from her first poster to the count)
    if (filedHere(I.town, p, c) && c.posters > 0 && p.stage !== "results") {
        const m = B.sign(["LULU", "FOR MAYOR", SLOGANS[c.filed.slogan] || ""], LB + 1.5, 1.3, bz + 0.03, 0.72, 0.98, { bg: "#1565C0", fg: ["#FFFFFF", "#FFE082", "#FFFFFF"], font: 70, sizes: [1.5, 0.8, 0.42], border: "#C62828" });
        m.name = "LuluPoster";
    }
    if (p.stage === "vote") buildBooth(rt, B, I);
    if (p.stage === "results" && c.result && c.result.term === p.term && c.result.town === I.town) {
        const R0 = c.result, sl = SLATE[I.town] || [];
        const nm = id => (id === HER ? "LULU" : ((sl.find(x => x.id === id) || {}).short || (R0.names && R0.names[id]) || id).toUpperCase().slice(0, 12));
        B.sign(["RESULTS"].concat(R0.order.slice(0, 3).map(id => `${nm(id)} ${R0.pct[id] | 0}%`)), LB + 0.4, 1.55, bz + 0.07, 1.4, 0.92, { bg: "#FFFDE7", fg: ["#C62828", "#1B1B1B"], font: 60, sizes: [1, 0.8, 0.8, 0.8] });
    }
});
function buildBooth(rt, B, I) {
    const x = I.LB + 2.35, z = -1.95, blue = "#1565C0";
    B.box(0.95, 0.06, 0.95, "#90A4AE", x, 1.98, z);                   // the frame's roof
    for (const [dx, dz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) B.box(0.05, 1.98, 0.05, "#90A4AE", x + dx, 0.99, z + dz);
    B.box(0.9, 1.55, 0.02, blue, x, 1.05, z - 0.45);                  // the back + sides
    B.box(0.02, 1.55, 0.9, blue, x - 0.45, 1.05, z);
    B.box(0.02, 1.55, 0.9, blue, x + 0.45, 1.05, z);
    const cur = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.9, 1.5)), rt.own(new THREE.MeshStandardMaterial({ color: "#C62828", roughness: 0.9, side: THREE.DoubleSide })));
    cur.position.set(x, 1.15, z + 0.46); cur.name = "BoothCurtain"; rt.add(cur);
    B.box(0.4, 0.5, 0.05, "#455A64", x, 1.2, z - 0.4);                // the lever panel
    const lever = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.04, 0.3, 0.04)), rt.own(new THREE.MeshStandardMaterial({ color: "#C62828" })));
    lever.position.set(x + 0.12, 1.3, z - 0.34); lever.geometry.translate(0, 0.15, 0); lever.name = "BoothLever"; rt.add(lever);
    B.sign(["VOTE", "HERE"], x, 2.3, z + 0.48, 0.8, 0.42, { bg: "#FFFFFF", fg: ["#1565C0", "#C62828"], font: 70 });
    B.col("booth", x - 0.5, x + 0.5, z - 0.5, z + 0.3);
    rt.data.booth = { x, z, cur, lever };
    rt.hot({ id: "booth", x, z: z + 0.95, r: 0.85, label: "🗳️ Vote", action: r => vote(r, "booth") });
}
/** Cast her ballot (the booth, or ✉️ by mail from 📱). → true when she voted */
export async function vote(rt, how = "booth") {
    const p = pos(), c = C(), town = rt ? rtTown(rt) : (c.filed && c.filed.town) || townNow() || c.town;
    const say_ = (w, l, o) => (rt ? rt.say(w, l, o) : say(w, l, o));
    const ch = (w, l, ops, o) => (rt ? rt.choose(w, l, ops, o) : choose(w, l, ops, o));
    if (!usTown(town)) return false;
    if (c.ballot && c.ballot.term === p.term) { await say_("🗳️ The poll worker", "You voted already, dear. Once. It's on the sticker.", { emoji: "🗳️" }); return false; }
    if (how === "booth" ? p.stage !== "vote" : !(p.stage === "campaign" && p.day >= V.TERM.campaign[0]) && p.stage !== "vote") return false;
    const list = ballot(p.term, town, c).concat(NETC.others(town, p.term));      // (the shared ballot: the other players who filed here)
    const i = await ch("🗳️ The ballot", how === "mail" ? "A ballot by mail. Mark one. Lick the envelope. (Don't lick the ballot.)" : "Behind the curtain. One lever. Who's it going to be?", list.map(x => `${x.id === HER ? "⭐ " : ""}${x.name} — "${x.slogan}"`).concat(["Not now"]), { emoji: "🗳️" });
    if (i == null || i < 0 || i >= list.length) return false;
    const nv = await NETC.vote(town, list[i].id);
    if (nv && !nv.ok && nv.why !== "voted") { await say_("🗳️ The poll worker", nv.why === "resident" ? `You're not on the rolls in ${townName(town)}, dear. You vote where you live.` : nv.why === "closed" ? "The polls are closed, dear. Next time." : "The machine jammed. Try again in a minute.", { emoji: "🗳️" }); return false; }
    c.ballot = { term: p.term, cand: list[i].id, how };
    EL.stats.ballots++;
    saveSoon();
    log("vote", { cand: list[i].id, how });
    emit("careers:election", { phase: "vote", how, cand: list[i].id, town, term: p.term });
    emit("stat", { id: "careersVoted", n: 1 });
    if (rt && rt.data && rt.data.booth) {
        const b = rt.data.booth;
        try { b.cur.scale.x = 0.25; b.cur.position.x = b.x - 0.33; b.lever.rotation.x = -1.1; setTimeout(() => { if (!rt.disposed) { b.cur.scale.x = 1; b.cur.position.x = b.x; b.lever.rotation.x = 0; } }, 1400); } catch (e) { /* */ }
        stampTimes(rt, 1);
        try { rt.burst(new THREE.Vector3(b.x, 1.6, b.z + 0.7), ["#1565C0", "#FFFFFF", "#C62828"], 14, 1.8, 0.05); } catch (e) { /* */ }
    }
    if (!quiet()) await say_("🗳️ The poll worker", how === "mail" ? "Got it. It's in the box. The box is in a bigger box. Democracy!" : "*CLUNK.* Here's your sticker. \"I VOTED (ONCE).\" Wear it with pride.", { emoji: "🗳️" });
    return true;
}

// ── 📱 › 💼 Jobs: her election, one card (no pop-up: it lives in the phone) ──
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
export function cardState() {
    if (!on_()) return null;
    const c = C(), p = pos(), s = S();
    const unseen = c.result && c.result.ran && c.shown !== c.result.term;
    const town = (c.filed && c.filed.paid && c.filed.term === p.term && c.filed.town) || (s.roles.candidate && c.town) || (unseen && c.result.town) || (c.office && c.office.town) || (c.elect && c.elect.town) || null;
    if (!town) return null;
    return { c, p, s, town, unseen };
}
function cardHtml() {
    const st = cardState();
    if (!st) return "";
    const { c, p, s, town, unseen } = st;
    const stage = { filing: `📝 Filing closes ${dayName(p, p.fileEnd)}`, campaign: `🗳️ The vote is ${dayName(p, p.vote)}`, vote: `🗳️ Polls close in ${Math.ceil(V.hoursTo(p, "close"))} h`, results: "📊 The count is in" }[p.stage];
    let h = `<p class="lp-sec">🗳️ ${esc(townName(town))} votes · ${esc(stage)}</p>`;
    const chip = t => `<i class="lp-chip">${esc(t)}</i>`;
    if (unseen) h += `<div class="lp-card lp-on"><span class="lp-av" style="--c:#1565C0">📊</span><span class="lp-tx"><b>The count is in</b><small>On City Hall's steps in ${esc(townName(c.result.town))}.</small></span></div>`;
    if (s.roles.candidate || filedHere(town, p, c)) {
        const on = filedHere(town, p, c);
        const en = endorsements();
        const chips = on ? [chip(`🪧 ${c.canvass.length} lawns`), chip(`📌 ${c.posters} posters`), chip(c.rally && c.rally.q ? "📣 rally ✓" : "📣 no rally yet"), chip(c.debate ? (c.debate.cut ? "🎤 the cutout went" : "🎤 debate ✓") : "🎤 debate evenings")]
            .concat(en.filter(e => e.yes != null).map(e => chip(`${e.yes ? "🤝" : "🙅"} ${e.name}`))).join("")
            : chip(`📝 ${c.sigs.length}/${sigsNeed()} signatures`);
        h += `<div class="lp-card"><span class="lp-av" style="--c:#1565C0">🗳️</span><span class="lp-tx"><b>${on ? `"${esc(SLOGANS[c.filed.slogan] || "")}"` : "Petitioning"}</b><small>${on ? "Lulu for mayor" : "Bring the signatures to the Permits window"}</small><span class="lp-chips">${chips}</span></span></div>`;
    }
    if (c.elect) h += `<div class="lp-card"><span class="lp-av" style="--c:#263238">🏛️</span><span class="lp-tx"><b>Mayor-elect of ${esc(townName(c.elect.town))}</b><small>Your term starts ${esc(dayName(p, 1))}.</small></span></div>`;
    const canMail = !(c.ballot && c.ballot.term === p.term) && ((p.stage === "campaign" && p.day >= V.TERM.campaign[0]) || p.stage === "vote");
    if (canMail) h += `<button class="btn lp-row lp-mini" id="elMail">✉️ Vote by mail</button>`;
    if (unseen || p.stage === "vote") h += `<button class="btn lp-row lp-mini" id="elWay">📍 City Hall</button>`;
    return h;
}
function cardBind(el, api) {
    const m = el.querySelector("#elMail");
    if (m) m.addEventListener("click", async () => { api.close(); await vote(null, "mail"); });
    const w = el.querySelector("#elWay");
    if (w) w.addEventListener("click", () => {
        api.close();
        let ok = false; try { ok = !!(ctx.pins && ctx.pins.pingKind && ctx.pins.pingKind("cityhall", { from: "careers" })); } catch (e) { /* */ }
        H.toast(ok ? "🏛️ City Hall is on your Map." : "🏛️ City Hall is in town.", "", { key: "careers" });
    });
}
JOB_EXTRAS.unshift({ id: "election", html: cardHtml, bind: cardBind });

// (the candidate's / the mayor's "quit" from 📱: dropping out / resigning — its own words; the engine's quit does the rest)
on("careers:role", e => {
    if (!e || !on_() || e.how !== "quit") return;
    const c = C(), p = pos();
    if (e.role === "candidate" && !EL.syncQuit && c.filed && c.filed.term === p.term) { c.filed = null; saveSoon(); log("dropOut", {}); emit("careers:election", { phase: "dropOut" }); }
});

export const electionDebug = { EL, pos, sync, count, ballot, effort, facts, endorsements, vote, holy, cardState, fileFacts, offer, V, SLOGANS };
