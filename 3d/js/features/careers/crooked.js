// features/careers/crooked.js — 🕴️ THE CROOKED ROAD BESIDE THE ELECTION AND THE OFFICE (golden rule 14 + rule 5 › Corruption
// may pay; the numbers + risk maths: graft.js). A PERSON says what's on offer (rule 13), never a menu from nowhere:
//   MENDEL BRICK of Brick by Brick Realty sits on City Hall's lobby bench while she's running (cityhall's LOBBY_BUILDERS) —
//     ✋ "💼 Mendel Brick": a block of votes from "the family" · a signature sheet, pre-signed · a story about the other side
//     for the Shmooze · the clerk who counts — each paid up front (a sink) and each a risk at the count; or, the honest way,
//     "🕵️ What did the others buy?" → if an NPC opponent cheated this term, "📰 Tell the Shmooze" (that one's scandal).
//   At her DESK in office (mayoroffice.js asks `officeRow`) he's back once a real day: the road contract to his cousin (a
//     kickback; the crews go slower for the week), a slice of the budget, a permit sold on the side — real coins inside
//     the careers cap, and the HEAT that grows with every take; each played day the Shmooze / an audit may find it.
// FOUND OUT → the move undone: at the count her bought numbers vanish, a forged sheet takes her off the ballot, the town
// knows (her record: "fraud"), the law has ELECTION FRAUD (CARTOON) for 2B; in office everything taken since the last
// scandal is clawed back (never below 0) + a scandal (mayoroffice.js › scandal: decree undone, react, power) — two = out.
// Nothing touches another player: the NPC voters' half and the NPC candidates only.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { LOBBY_BUILDERS } from "../cityhall/lobby.js";
import * as V from "./vote.js";
import * as G from "./graft.js";
import { SLATE, HER } from "./roles/mayor.js";
import { K, now, payCareer } from "./engine.js";
import { EL, C, pos, on_, filedHere } from "./election.js";
import { isMayor, scandal } from "./mayoroffice.js";

export const CR = { force: {}, stats: { moves: 0, takes: 0, found: 0, exposed: 0 } };
const quiet = () => !!(EL.force.quiet || K.quiet);
const MENDEL = { name: "Mendel Brick", emoji: "💼", color: "#1565C0", colors: { Top: "#1565C0", Bottom: "#263238", Hair: "#212121" } };
const LABEL = {
    buy: c => `🗳️ "A block of votes. From the family." · ${c} 💰`,
    sheet: c => `✍️ "A signature sheet. Already signed." · ${c} 💰`,
    smear: c => `📰 "A little story about your opponent." · ${c} 💰`,
    clerk: c => `🗃️ "The clerk who counts. He likes you." · ${c} 💰`,
};
/** What he offers when: the sheet while she's petitioning; the votes, the smear and the clerk in the campaign; the clerk on the day. */
const WHEN = { filing: ["sheet"], campaign: ["buy", "smear", "clerk"], vote: ["clerk"] };
const SAID = {
    buy: "Done. Twelve households on Avenue L remember they like you. Don't ask how. Don't ask who.",
    sheet: "Sixteen fine signatures. One of them is a cat called Mr. Whiskers. He votes.",
    smear: "The Shmooze gets an envelope tonight. Your opponent's going to have a very bad Tuesday.",
    clerk: "Herschel counts the ballots. Herschel counts VERY carefully. In your direction.",
};

/** Her crooked record this term (the save's `crook`, kept with the term). */
export function crook(c = C(), p = pos()) {
    if (!c.crook || c.crook.term !== p.term) c.crook = { term: p.term, moves: [], asked: false, exposed: "", found: "" };
    return c.crook;
}
/** The NPC who cheated this term in `town` (seeded), or "". */
export const npcCheater = (town, term) => G.npcCheat(SLATE[town] || [], V.seedOf(`cheat:${town}:${term}`), V.rng) || "";

// ── Mendel on the bench while she's running ──
const running = (town, p, c) => !!(on_() && ((c.filed && c.filed.paid && c.filed.term === p.term && c.filed.town === town) || (p.stage === "filing" && c.town === town && ctx.careers && ctx.careers.has("candidate"))));
LOBBY_BUILDERS.push((rt, B, I) => {
    const p = pos(), c = C();
    if (!running(I.town, p, c) || p.stage === "results") return;
    try { rt.person("mendel", "npcMan", { x: I.LB - 0.7, z: 1.75, ry: Math.PI }, { name: MENDEL.name, colors: MENDEL.colors, pose: {}, faceLulu: true }); } catch (e) { /* model */ }
    rt.hot({ id: "mendel", x: I.LB - 0.7, z: 1.1, who: "mendel", r: 0.8, label: "💼 Mendel Brick", action: r => mendel(r, I.town) });
});
/** His offers (the stage's moves she hasn't made) + the honest question. */
export async function mendel(rt, town) {
    const p = pos(), c = C(), cr = crook(c, p);
    const o = { emoji: MENDEL.emoji, person: rt.byId.mendel || null, color: MENDEL.color };
    for (;;) {
        const opts = [], acts = [];
        for (const k of WHEN[p.stage] || []) if (!cr.moves.includes(k)) { opts.push(LABEL[k](G.MOVES[k].cost)); acts.push(k); }
        if (!cr.asked) { opts.push("🕵️ \"What did the others buy?\""); acts.push("ask"); }
        else if (cr.exposed === "" && npcCheater(town, p.term)) { opts.push("📰 Tell the Shmooze what they bought"); acts.push("expose"); }
        opts.push("Not now"); acts.push("no");
        const i = CR.force.pick != null ? acts.indexOf(CR.force.pick.shift()) : await rt.choose(MENDEL.name, cr.moves.length ? "Anything else? Elections are a marketplace, Lulu. A farmers' market. Of votes." : "Running for mayor! Lovely. Everybody needs a friend in a campaign. I'm everybody's friend. For a fee.", opts, o);
        const a = acts[i];
        if (!a || a === "no") return true;
        if (a === "ask") {
            cr.asked = true; saveSoon();
            const who = npcCheater(town, p.term), n = who && (SLATE[town] || []).find(x => x.id === who);
            if (!quiet()) await rt.say(MENDEL.name, n ? `Between us? ${n.short} bought a block on Avenue K. Cash. In a pickle jar. I'd never tell anyone. I just told you.` : "The others? Clean as a whistle. Boring people. Boring, boring people.", o);
            continue;
        }
        if (a === "expose") {
            cr.exposed = npcCheater(town, p.term); saveSoon(); CR.stats.exposed++;
            emit("careers:election", { phase: "expose", who: cr.exposed });
            if (!quiet()) await rt.say(MENDEL.name, "You'd tell the PAPER? On a fellow candidate? …I respect it. I hate it. I respect it.", o);
            continue;
        }
        const M = G.MOVES[a];
        if (CR.force.coins == null && !rt.pay(M.cost)) { if (!quiet()) await rt.say(MENDEL.name, `That's ${M.cost}. Come back with ${M.cost}. I take cash, coins, and very good rugelach.`, o); return true; }
        cr.moves.push(a); CR.stats.moves++;
        if (a === "sheet") { for (let k = 0; k < M.sigs; k++) c.sigs.push(`forged:${p.term}:${k}`); }
        saveSoon();
        emit("careers:election", { phase: "crooked", move: a });
        try { const P = rt.byId.mendel; if (P) P.p.act("pocket"); } catch (e) { /* */ }
        if (!quiet()) await rt.say(MENDEL.name, SAID[a], o);
    }
}
/** What her crooked moves do to her line on the ballot (election.js asks while building it). b = her candidate row. */
export function onBallot(b, town, term) {
    const c = C(), cr = c.crook && c.crook.term === term ? c.crook : null;
    if (!cr || cr.found) return b;
    return G.applyMine(b, cr.moves);
}
/** …and to the NPCs': the smear hits the incumbent, a cheater's bought block counts unless she exposed it. */
export function onNpc(n, town, term) {
    const c = C(), cr = c.crook && c.crook.term === term ? c.crook : null;
    return G.applyNpc(n, cr && !cr.found ? cr.moves : [], npcCheater(town, term), cr ? cr.exposed : "");
}
/** At the count (election.js, just before the tally): was any of it found? → "" | the move found. Seeded: no reload re-rolls. */
export function atCount(town, term, net = null) {
    const c = C(), cr = c.crook && c.crook.term === term ? c.crook : null;
    if (!cr || !cr.moves.length || cr.found) return cr ? cr.found : "";
    // the shared ballot's count (civic.js): the relay rolled it — found = she's on its fraud list (off its ballot = the sheet)
    const f = net ? (net.fraud ? (net.order.includes(HER) ? cr.moves.find(m => m !== "sheet") || cr.moves[0] : "sheet") : "")
        : G.foundAt(cr.moves, V.seedOf(`caught:${town}:${term}`), V.rng, CR.force.roll);
    if (!f) return "";
    cr.found = f;
    CR.stats.found++;
    c.filed.marks = (c.filed.marks || []).concat(["fraud"]);
    if (cr.found === "sheet") c.filed.paid = false;            // (a forged sheet: off the ballot — the fee stays with City Hall)
    c.news.push(cr.found === "sheet" ? "MR. WHISKERS DID NOT SIGN: candidate's petition 'mostly cats'. She's off the ballot." : "RECOUNT! Lulu's campaign 'helped' the count. The help is uncounted."); c.news = c.news.slice(-6);
    saveSoon();
    if (ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant(["ELECTION FRAUD (CARTOON)"]); } catch (e) { /* */ }
    if (ctx.react && ctx.react.did) try { ctx.react.did("careers:election:fraud", { crooked: 2 }, [], "hall"); } catch (e) { /* */ }
    emit("careers:election", { phase: "found", move: cr.found });
    return cr.found;
}

// ── in office: Mendel at her desk (ci/limits: as often as she calls him — each repeat of the day hotter) ──
const dayKey = () => { const d = new Date(now()); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function graft(c = C()) { if (!c.graft) c.graft = { heat: 0, pot: 0, day: "", pd: -1, lever: null, week: -1 }; return c.graft; }
/** Takes already made today (ci/limits: no once-a-day — each repeat today runs hotter, graft.js › REPEAT). */
const takesToday = g => (g.tk && g.tk.d === dayKey() ? g.tk.n | 0 : 0);
/** The desk row (mayoroffice.js): "💼 Mendel Brick is waiting" — back again after a take today, and he says what it costs. */
export function officeRow(town) { if (!isMayor(town)) return null; return takesToday(graft()) ? "💼 Mendel Brick is back (people talk…)" : "💼 Mendel Brick is waiting"; }
const OFFER = {
    contract: "🚧 \"The road contract — to my cousin Feivel. A little thank-you comes back to you.\"",
    skim: "📊 \"The budget has a crumb in it. Crumbs fall. Into pockets.\"",
    permit: "📝 \"A permit for my brother-in-law's balcony. Quick. Quiet. Thankful.\"",
};
export async function officeOffer(rt, who, o0) {
    const c = C(), g = graft(c), o = Object.assign({}, o0, { emoji: MENDEL.emoji, person: null, color: MENDEL.color });
    const keys = Object.keys(G.TAKES);
    const nT = takesToday(g);
    const hi = nT ? `Again, Madam Mayor? Twice in one day, people TALK. I'll do it — but every crumb today is hotter than the last — ${Math.round((1 + G.REPEAT.heat * nT) * 100)}% the heat. Your funeral. Figuratively.` : "Madam Mayor! Just passing. With some… opportunities. Everyone does it. Nobody gets caught. Mostly.";
    const i = CR.force.pick != null ? keys.indexOf(CR.force.pick.shift()) : await rt.choose(MENDEL.name, hi, keys.map(k => OFFER[k]).concat(["🙅 \"Out, Mendel.\""]), o);
    g.day = dayKey(); saveSoon();
    if (i == null || i < 0 || i >= keys.length) { if (ctx.react && ctx.react.did) try { ctx.react.did("careers:mayor:clean", { trusted: 1 }, [], "hall"); } catch (e) { /* */ } if (!quiet()) await rt.say(MENDEL.name, "Out! Fine. Out. You'll call me. They always call me.", o); return false; }
    const k = keys[i], r = G.take(g.heat, k, nT);
    g.heat = r.heat; g.tk = { d: dayKey(), n: nT + 1 };
    const p = payCareer(r.pay, "careers:graft");
    g.pot += p.n;
    if (!(g.pd >= 0)) g.pd = played();      // (the take's own played day isn't an audit day — auditDay starts counting from here)
    if (G.TAKES[k].lever && Object.keys(G.TAKES[k].lever).length) { g.lever = Object.assign({}, g.lever && g.week === V.weekOf(now()) ? g.lever : {}, G.TAKES[k].lever); g.week = V.weekOf(now()); }
    CR.stats.takes++;
    saveSoon();
    emit("careers:mayor", { a: "graft", kind: k, paid: p.n, heat: g.heat });
    // (roadmap 72, features/corporate: a road contract went out — the paving company's books listen; nothing pays from it)
    if (k === "contract") emit("careers:contract", { town: C().office ? C().office.town : null, by: "mayor", kind: "road", kick: p.n | 0, crooked: true });
    if (!quiet()) { await rt.say(MENDEL.name, k === "contract" ? "Feivel's crew starts Monday. They're… thorough. Slowly thorough." : "Pleasure doing business. This conversation didn't happen. Neither did I.", o); if (p.n) H.toast(`✉️ +${p.n} 💰`, "", { key: "careers:env" }); }
    return true;
}
/** The week's crooked slowdowns (govern.js multiplies its levers by these): { roads: 0.8 } while a kickback's crew works. */
export function leverCut(town) { const c = C(), g = c.graft; return g && g.lever && g.week === V.weekOf(now()) && isMayor(town) ? g.lever : null; }
/** Each played day: the Shmooze / an audit may find it (graft.js › day). */
function played() { try { return (ctx.react && ctx.react.debug && ctx.react.debug.S && ctx.react.debug.S.played) | 0; } catch (e) { return 0; } }
export function auditDay(pd = CR.force.played != null ? CR.force.played : played(), roll = null) {
    const c = C(), g = c.graft;
    // (a fresh ledger — pd −1 — takes the day it's first seen as ITS day: the day of the take isn't an audit day, and the
    //  trail mustn't go cold seconds after Mendel's envelope)
    if (!g || !(g.heat > 0) || g.pd === pd || g.pd < 0) { if (g) g.pd = pd; return false; }
    g.pd = pd;
    const d = G.day(g.heat, roll != null ? roll : CR.force.roll != null ? CR.force.roll : V.rng(V.seedOf(`audit:${pd}:${Math.round(g.heat * 1000)}`))());
    g.heat = d.heat;
    if (!d.found) g.pot = G.cold(g.pot);          // (the trail goes cold a little each day — HEAT.trail)
    saveSoon();
    if (!d.found) return false;
    const back = Math.min(g.pot, Math.max(0, wallet.coins | 0));
    if (back > 0) wallet.spend(back);
    const fine = Math.min(G.HEAT.fine, Math.max(0, wallet.coins | 0));      // (+ the auditor's fine — graft.js › HEAT.fine; never below 0)
    if (fine > 0) wallet.spend(fine);
    CR.stats.found++;
    g.pot = 0; g.lever = null;
    emit("careers:mayor", { a: "clawback", back, fine });
    if (isMayor(C().office && C().office.town)) scandal("THE BRICK FILES: kickbacks at City Hall. The money goes back. The mayor's face goes red.", `🗞️ The Shmooze has Mendel's ledger. ${back} 💰 goes back to the town, and the auditor fines the mayor ${fine} 💰. People are talking.`);
    return true;
}
const TT = { t: 0 };
hook("hud", dt => { if ((TT.t += dt) < 2) return; TT.t = 0; if (on_() && C().graft) try { auditDay(); } catch (e) { console.error("[careers] audit", e); } });
on("boot", () => {
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "ELECTION FRAUD", name: "ELECTION FRAUD (CARTOON)", weight: 3,
        cop: ["Mr. Whiskers says he never signed. He's a cat. We believe him.", "The recount found you. You're under arrest."],
        lulu: ["Cats can vote! In spirit!", "Herschel counted ON HIS OWN."],
        defense: "Your Honour, my client merely encouraged democracy. Enthusiastically. With money." });
});

export const crookedDebug = { CR, crook, npcCheater, mendel, onBallot, onNpc, atCount, graft, officeOffer, officeRow, auditDay, leverCut };
