// features/bigidea/court.js — ⚖️ WHAT IT COSTS HER OUT THERE (roadmap 88, step 2): the events of an idea reach the features
// that own them. Every one through its owner's hook, none of them a pop-up:
//   a lawsuit                 a case in Courtroom 2B (places/courts.js): she picks a defence; the one about what they're really
//                             afraid of is the one a judge listens to. Winning ends their fight, losing makes them bolder.
//   a forged order found out  the front page (ctx.power.scandal) + THE TOWN v. LULU in 2B: a fine or a warning. Doesn't come
//                             for a while → a warrant (ctx.law.addWarrant), like anybody else's.
//   the Don's cousins helped  he remembers: Moishe walks up and asks (ways.js › react's situations)
//   a very big idea           Gelt Street hears it (ctx.stocks.move): up only a hair, down more — nobody gets rich on her own law
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { say } from "../../core/dialog.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";

export const TUNE = { fine: [120, 400], share: 0.12, warn: 0.45, late: 2 };      // the fine: this share of what's in her pocket, inside these · a judge only warns her this often · calm beats till a warrant
export const CHARGE = {
    key: "SIGNING FOR THE MAYOR", name: "SIGNING FOR THE MAYOR", weight: 2, nudge: "none",
    cop: ["Miss, did you sign this \"The Mayor\"? There's a heart on it.", "The mayor says he didn't write it. The mayor doesn't own a purple pen."],
    lulu: ["He was BUSY! I was saving him a trip!", "It's a very common signature. For a mayor. With a heart."],
    defense: "my client signed the mayor's name out of kindness. His hand was full. There was a danish in it.",
    court: [
        { who: "PROSECUTOR", p: "prosecutor", text: "The order says \"By order of me, the mayor, LOL.\" The People ask the court to look at the LOL." },
        { who: "JUDGE", p: "judge", text: "I looked at it. I'll need a minute. Nobody talk to me." },
    ],
};
export const NIGHT = {
    key: "HAMMERING IN THE DARK", name: "HAMMERING IN THE DARK", weight: 1, nudge: "none",
    cop: ["Miss, is that your building? It's bigger than it was at supper.", "The paper said STOP. The hammer said otherwise."],
    lulu: ["It grew! Buildings grow! Ask a building!", "I was holding the hammer for a friend. The friend was a nail."],
    defense: "my client can't sleep. Some people count sheep. She counts bricks. Out loud, on top of each other.",
    court: [{ who: "PROSECUTOR", p: "prosecutor", text: "The red paper said STOP. We have a photo of it. It has cement on it." }, { who: "JUDGE", p: "judge", text: "Is the cement dry? Then don't put it on my desk." }],
};
const S = E.S;
if (!Array.isArray(S.court)) S.court = [];          // forged orders waiting for a judge: { id (the run), town, n (calm beats), gist, warrant? }

const seat = { seat: "respCounsel", model: "npcMan", colors: { Top: "#4E342E", Bottom: "#263238" } };
const caseTown = t => (t === "midwood" || t === "lakewood" ? t : null);
const added = new Set();
const addCase = def => { const C = ctx.civic && ctx.civic.courts; if (!C || !C.addCase || added.has(def.id)) return false; added.add(def.id); C.addCase(Object.assign({ oneADay: false, solo: true, priority: 7 }, def)); return true; };

const WIN = ["You know what? She's thought about it. I haven't heard that word in this room since March. Case closed.", "That was the question, and she answered it. Counsel, you may sit. Counsel? He's sitting. Case closed.", "I had a whole speech ready. I don't need it now. I'll read it to my wife. Case closed."];
const LOSE = ["Nobody asked about that. I'm asking you not to answer things nobody asked. You may go on suing her.", "Interesting. Not the thing we're here about, but interesting. The other side looks very pleased.", "I wrote down what you said and then I read it. Try again some other day. Outside."];
/** Their lawsuit → a case she can walk into. */
function lawsuit(run, f) {
    const id = `bigidea:${run.id}:${f.who}`, W = E.worldOf(run), D = I.defences(run, f.who, W), g = I.gist(run.idea);
    const open = () => { const r = E.runOf(run.id), x = r && r.st === "on" && r.fights.find(y => y.who === f.who); return x && x.on && x.left && I.FIGHTS[x.k].court ? r : null; };
    addCase({
        id, town: caseTown(I.WHERE[run.idea.where].town), title: `${f.name.toUpperCase()} v. LULU`, label: `⚖️ ${f.name} is suing you. Go in.`, docket: () => `📋 NOW: ${f.name} v. Lulu — ${g}`,
        available: () => !!open(),
        cast: { other: Object.assign({ name: f.name.toUpperCase(), emoji: "📄", color: "#6D4C41" }, seat) },
        acts: { ruling: async H => {
            const r = open(), k = Math.max(0, Math.min(2, (H && H.choices && H.choices.length ? H.choices[H.choices.length - 1] : 0) | 0));
            const q = r ? E.answerFight(r, f.who, "court", k) : { ok: false }, L = q.ok ? WIN : LOSE;
            await say("THE JUDGE", L[Math.floor(I.roll(run.id, f.who, k, "judge") * L.length)], { emoji: "👨‍⚖️", color: "#7E57C2" });
        } },
        hearings: [{ title: g, steps: [
            ["bailiff", `${f.name} against Lulu, about ${g}. All rise. You can sit again. That was the whole rising.`],
            ["other", I.voices(run.idea, W).find(v => v.who === f.who) ? I.voices(run.idea, W).find(v => v.who === f.who).say : "I'm against it, your honor."],
            { do: "gavel" }, ["judge", "Miss Lulu. The other side is worried about one thing. Which thing? Think, because I'm only asking once."], { do: "luluToStand" },
            { choose: { who: "lulu", text: "What do you tell the judge?", options: D.map(d => ({ label: `About ${I.TAGS[d.tag]}: I have a plan.`, then: [["judge", "Hm."]] })) } },
            { do: "ruling" }, { do: "gavel" }, { do: "luluToGallery" },
        ] }],
    });
}
/** THE TOWN v. LULU: somebody was hammering in the dark. */
function nightwork(c) {
    const waiting = () => S.court.find(x => x.id === c.id) || null;
    addCase({
        id: "bigidea:night:" + c.id, town: caseTown(c.town), title: "THE TOWN v. LULU", label: "⚖️ Who was hammering at two in the morning? Go in.", docket: () => "📋 NOW: The Town v. Lulu — hammering in the dark",
        priority: 8, available: () => !!waiting(), cast: { other: Object.assign({ name: "INSPECTOR PINCHAS", emoji: "📋", color: "#6D4C41" }, seat) },
        acts: { ruling: async () => { const r = rule(c.id); await say("THE JUDGE", r.warned ? "I live on that street. It was the best sleep I've had in years. It covered my wife's snoring. Go." : `${r.n} coins. And give the hammer to the bailiff. He's been looking at it.`, { emoji: "👨‍⚖️", color: "#7E57C2" }); } },
        hearings: [{ title: "hammering in the dark", steps: [
            ["bailiff", "The Town against Lulu. About a noise. Please be quiet, so we can talk about the noise."],
            ["other", `I put up a red paper that said STOP. At two in the morning I heard ${c.gist} getting TALLER.`], { do: "gavel" },
            ["judge", "Miss Lulu, what were you doing there at two in the morning?"], { do: "luluToStand" },
            { choose: { who: "lulu", text: "What do you tell the judge?", options: [
                { label: "Hanging a picture. A big one.", then: [["judge", "With a cement mixer?"]] },
                { label: "The paper said STOP. It didn't say when.", then: [["judge", "Let me see the paper. …Hm. Inspector, it doesn't say when."]] },
                { label: "Working. We used the quiet hammers.", then: [["judge", "There are quiet hammers? Bailiff, write that down."]] },
            ] } },
            { do: "ruling" }, { do: "gavel" }, { do: "luluToGallery" },
        ] }],
    });
}
on("bigidea:answer", e => {
    if (e && e.act === "night" && !e.ok) caught(e);
});
on("bigidea:caught", e => caught(e));      // (it was the partner who was heard: both of them were hammering)
function caught(e) {
    const r = e && E.runOf(e.id); if (!r || (r.by && !r.part) || S.court.some(c => c.id === r.id)) return;
    const c = { id: r.id, town: r.town, n: 0, gist: I.gist(r.idea), kind: "night" }; S.court.push(c); if (S.court.length > 4) S.court.shift(); nightwork(c); saveSoon();
}
/** A partner in a forged order answers for it too. */
on("bigidea:blame", e => { const r = e && E.runOf(e.id); if (!r || S.court.some(c => c.id === r.id)) return; const c = { id: r.id, town: r.town, n: 0, gist: I.gist(r.idea) }; S.court.push(c); if (S.court.length > 4) S.court.shift(); forgery(c); saveSoon(); });
/** THE TOWN v. LULU: the mayor didn't write that. */
function forgery(c) {
    const waiting = () => S.court.find(x => x.id === c.id) || null, mayor = I.faceOf("mayor", c.town), who = mayor === "The mayor" ? "the mayor" : mayor;
    addCase({
        id: "bigidea:forged:" + c.id, town: caseTown(c.town), title: "THE TOWN v. LULU", label: "⚖️ Whose signature is this? Go in.", docket: () => "📋 NOW: The Town v. Lulu — whose signature is this",
        priority: 8, available: () => !!waiting(),
        cast: { other: Object.assign({ name: "THE TOWN'S LAWYER", emoji: "📄", color: "#455A64" }, seat) },
        acts: { ruling: async () => { const r = rule(c.id); await say("THE JUDGE", r.warned ? "I can't fine somebody for good penmanship. I looked it up. Go. And stop dotting things with hearts." : `${r.n} coins, for the paper, the pen and the heart. Don't sign for him again. Nobody should be signing for him.`, { emoji: "👨‍⚖️", color: "#7E57C2" }); } },
        hearings: [{ title: "whose signature is this", steps: [
            ["bailiff", "The Town against Lulu. It's about a signature. Everybody who isn't the mayor, please don't stand."],
            ["other", `This order says "${c.gist}, by order of the mayor." ${who.replace(/^t/, "T")} says he first heard about it from a sandwich man.`], { do: "gavel" },
            ["judge", "Miss Lulu, is this your handwriting?"], { do: "luluToStand" },
            { choose: { who: "lulu", text: "What do you tell the judge?", options: [
                { label: "He'd have signed it. He was at lunch.", then: [["judge", "He's always at lunch. That's the first true thing I've heard today."]] },
                { label: "Which part? The top half is the town's.", then: [["judge", "The top half is a letterhead. It says CITY HALL in crayon."]] },
                { label: "Yes. I also did the heart.", then: [["judge", "Thank you. I had money on the heart."]] },
            ] } },
            { do: "ruling" }, { do: "gavel" }, { do: "luluToGallery" },
        ] }],
    });
}
/** The judge's word on a forged order → { warned, n } (never below what she has). */
export function rule(id, warned = null) {
    const c = S.court.find(x => x.id === id);
    if (!c) return { warned: true, n: 0 };
    const w = warned != null ? !!warned : I.roll(id, "judge") < TUNE.warn, have = Math.max(0, Math.floor(wallet.coins));
    let n = w ? 0 : Math.min(have, Math.round(Math.max(TUNE.fine[0], Math.min(TUNE.fine[1], have * TUNE.share)) / 10) * 10);
    if (n > 0 && !wallet.spend(n)) n = 0;
    S.court = S.court.filter(x => x !== c); saveSoon();
    emit("bigidea:court", { id, warned: w || !n, n });
    return { warned: w || !n, n };
}

/** Gelt Street's ear: which company feels it → [ticker, + = it likes MORE of it]. */
const FEELS = { groceries: ["MAHALL", 1], grocery: ["MAHALL", -1], slice: ["SLICES", 1], rides: ["TRAILZ", 1], shuttle: ["TRAILZ", -1], potholes: ["ASFALT", 1], tower: ["ASFALT", 1], bridge: ["ASFALT", 1], parkinglot: ["ASFALT", 1] };
function gelt(run) {
    const M = FEELS[run.idea.what], i = run.idea; if (!M || I.size(i, E.worldOf(run)) < 4 || !(ctx.stocks && ctx.stocks.on)) return;
    const up = M[1] * Math.sign(I.signOf(i)) > 0;
    try { ctx.stocks.move(M[0], up ? 0.008 : -0.035, `Lulu's idea: ${I.gist(i)}`.slice(0, 40), { src: "bigidea", self: true }); } catch (e) { /* no market */ }
}

on("bigidea:event", e => {
    const run = e && E.runOf(e.id), ev = e && e.ev; if (!run || !ev || run.by) return;      // (somebody else's idea is somebody else's lawsuit)
    if (ev.t === "fight" && I.FIGHTS[ev.k] && I.FIGHTS[ev.k].court) lawsuit(run, run.fights.find(f => f.who === ev.who));
    if (ev.t === "stands") gelt(run);
    if (ev.tie === "forgery" && !S.court.some(c => c.id === run.id)) {
        const c = { id: run.id, town: e.town, n: 0, gist: I.gist(run.idea) };
        S.court.push(c); if (S.court.length > 4) S.court.shift();
        forgery(c); saveSoon();
        try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ head: `LULU SIGNED FOR THE MAYOR. SHE DOTTED IT WITH A HEART.`, size: 2, src: "bigidea" }); } catch (er) { /* no paper */ }
    }
    if (ev.tie === "owes" && run.idea.how === "family") { S.don = Math.min(3, (S.don | 0) + 1); saveSoon(); }
});
/** Every calm beat (engine.js emits it): a judge who's been waiting too long sends somebody. */
on("bigidea:calm", () => { for (const c of S.court) if (++c.n >= TUNE.late && !c.warrant) { c.warrant = 1; try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant((c.kind === "night" ? NIGHT : CHARGE).name); } catch (e) { /* no law */ } } });
const served = () => { if (S.court.some(c => c.warrant)) { S.court = S.court.filter(c => !c.warrant); saveSoon(); } };
on("law:cleared", served); on("law:arrest", served);
on("boot", () => {
    try { if (ctx.law && ctx.law.addCharge) { ctx.law.addCharge(CHARGE); ctx.law.addCharge(NIGHT); } } catch (e) { /* no law */ }
    setTimeout(() => { if (!E.live()) return; for (const c of S.court) (c.kind === "night" ? nightwork : forgery)(c); for (const r of S.runs) if (r.st === "on" && !r.by) for (const f of r.fights) if (f.on && f.left && I.FIGHTS[f.k].court) lawsuit(r, f); }, 0);
});
