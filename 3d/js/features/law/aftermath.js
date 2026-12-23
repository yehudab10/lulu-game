// features/law — WHAT PEOPLE SAY AFTERWARDS (ci/polish-road). A robbery, a chase, a night in the cell and a day in court used
// to end at the courthouse door: nobody she met had heard of any of it. Now:
//   • the verdict (and how she got out) is a DEED the town knows (ctx.react.did): a guilty one makes her a little more
//     crooked / feared, a dismissal a little more trusted, a jailbreak wild. The react feature does the rest (who waves, who
//     locks the car, what the precinct thinks);
//   • for the next few days on foot, people say something about THAT case — the charge itself, and how it ended. The first
//     one comes soon after she walks out; the others take their turn among the street's own lines (react's one voice, one
//     line every minute or two — no pop-ups). Each line is said once. A new case replaces the old one.
// Nothing here pays, costs or blocks anything. Saved in its own drawer (`lawWord`).
import { ctx, on, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { chargeWeight, worstCharge } from "./rules.js";

export const W = store("lawWord", { v: 1, kind: "", end: "", at: 0, said: [] });
export const WORD = { days: 3, first: [14, 26], near: 13 };      // real days it's talked about · s after she's out before the first line · m
/** What a charge is, to the neighbours: the first word that fits. */
const KINDS = [["bank", /BANK|CAGE|ARMORED/], ["rob", /ROBBER|BURGLAR|SHOPLIFT|THEFT(?! AUTO)|BREAK|SKIM|ATM/], ["car", /AUTO|JOYRID|CARJACK/], ["crash", /HIT AND RUN|VEHICULAR|DESTRUCTION/],
    ["drive", /SPEED|RECKLESS|INFLUENCE|RUNNING FROM/], ["fight", /ASSAULT|BRAWL|PEACE|SLAP/]];
export const kindOf = charges => { const w = worstCharge(charges); const k = KINDS.find(([, re]) => re.test(w)); return k ? k[0] : "any"; };

export const TALK = {
    bank: ["Count your change. That's the girl from the bank.", "My cousin was in line that day. Two hours, he waited!", "A bank! I can't even get a free pen from them."],
    rob: ["Hide the good silver, she's back.", "My wife bought a new lock. Because of YOU.", "You could've just ASKED for a cup of sugar."],
    car: ["I'm parking on the next block. No reason.", "That's my car. THAT one. Look at it with your EYES only.", "Take the bus, sweetie. Nobody steals a bus. …Don't."],
    crash: ["Everybody on the sidewalk! She's walking, but still!", "My fender says hello.", "They should give you a car made of pillows."],
    drive: ["Slow down! Oh. You're walking. Sorry. Habit.", "My zeide drives faster than the cops. Did he teach you?", "I saw you go by last week. I think. It was a blur."],
    fight: ["Don't look at her. Smile. SMILE.", "I heard the other one needed soup. A LOT of soup.", "Such a small girl. Such a big noise."],
    any: ["I heard about the thing. I won't ask about the thing. …So what WAS the thing?", "Your name was in the paper. They spelled it right!"],
};
export const ENDS = {
    dismissed: ["\"Dismissed,\" the judge said. I was there. I brought a sandwich.", "I ALWAYS said she was innocent. Ask anybody. Don't ask my wife."],
    fine: ["They let her off with a fine? In MY day they called your mother.", "So how much was it? No, don't tell me. …How much?"],
    jail: ["You look thin. They don't FEED you in there?", "Welcome home! We kept your seat. Shlomo's sitting in it."],
    escape: ["I didn't see you. I'm not seeing you right now.", "Through the WALL? Who are you, Houdini?"],
    bail: ["Out already? The coffee's still hot!", "Somebody paid REAL money for you. Be nice to them."],
};
// (enabledBase: a town switches the ROAD's random cops off — ctx.enabled("law") is false right where people talk)
const lawOn = () => (ctx.enabledBase ? ctx.enabledBase("law") : ctx.enabled("law"));
const live = () => lawOn() && !!W.kind && Date.now() - W.at < WORD.days * 86400000;
const did = (k, m) => { try { if (ctx.react && ctx.react.did) ctx.react.did(k, m, [], "street"); } catch (e) { /* no react */ } };
const T = { t: -1, line: "", at: -9 };
let LIFE = null;      // (the town's people — asked for at boot: law is loaded long before the towns)

function heard(charges, end) {
    if (charges && charges.length) W.kind = kindOf(charges);
    if (!W.kind) W.kind = "any";
    W.end = end; W.at = Date.now(); W.said = [];
    T.t = WORD.first[0] + Math.random() * (WORD.first[1] - WORD.first[0]);
    saveSoon();
}
on("law:verdict", ({ verdict, charges } = {}) => {
    const w = chargeWeight(worstCharge(charges));
    heard(charges, verdict === "dismissed" ? "dismissed" : verdict === "jail" ? "jail" : "fine");
    if (verdict === "dismissed") did("lawCleared", { trusted: 1 });
    else if (w >= 3) did("lawGuilty", { crooked: w >= 4 ? 2 : 1, feared: 1 });
    else if (w >= 2) did("lawGuilty", { wild: 1 });
});
on("law:booked", ({ charges } = {}) => { W.kind = kindOf(charges); saveSoon(); });
on("law:release", ({ how } = {}) => {
    if (how === "escape") { heard(null, "escape"); did("lawEscape", { wild: 1, feared: 1 }); }
    else if (how === "bail") heard(null, "bail");
    else if (how === "served") heard(null, "jail");
});

/** The next thing nobody has said yet (the ending first, then the case), or null. */
export function nextLine() {
    if (!live()) return null;
    const all = [...(ENDS[W.end] || []), ...(TALK[W.kind] || TALK.any)];
    return all.find(l => !W.said.includes(l)) || null;
}
const spoken = l => { W.said.push(l); saveSoon(); };
// …in turn with the street's other lines
on("boot", () => {
    import("../town/life.js").then(m => { LIFE = m.LIFE; }).catch(e => console.error("[law] aftermath", e));
    if (!ctx.react || !ctx.react.addLine) return;
    const row = { get line() { if (ctx.time - T.at > 1) { T.line = nextLine() || "Nu, so how are you?"; T.at = ctx.time; spoken(T.line); } return T.line; }, when: () => live() && T.t <= 0 && !!nextLine() };
    ctx.react.addLine(row);
});
// …the first one on its own, soon after she's out and walking among people
hook("hud", dt => {
    if (!(T.t > 0) || ctx.state !== "footRun" || !ctx.town || !ctx.town.active || ctx.dialogOpen || !live() || (ctx.law && ctx.law.chasing)) return;
    if ((T.t -= dt) > 0) return;
    const me = ctx.foot && ctx.foot.pos, l = nextLine();
    let best = null, bd = WORD.near;
    if (me) for (const r of (LIFE && LIFE.people) || []) { const o = r && r.p && r.p.obj; if (!o || !o.visible) continue; const d = Math.hypot(o.position.x - me.x, o.position.z - me.z); if (d < bd) { bd = d; best = o; } }
    if (!best || !l || !ctx.foot.say) { T.t = 2; return; }      // (nobody near yet: in a moment)
    ctx.foot.say(best, l, 3.4);
    spoken(l);
});
export const debug = { W, T, nextLine, kindOf, heard };
