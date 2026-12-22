// features/bigidea/ties.js — 🗞️ news of an idea comes the calm way (roadmap 88): people on the street say it, the paper prints
// it, the group chat passes it on. Never a pop-up. Everything goes through the owner's own hook, and says nothing while she
// has nothing going.
import { ctx, on } from "../../core/ctx.js";
import { TOPIC_HOOK } from "../cityhall/protest.js";
import { FRONT } from "../careers/newsboard.js";
import { CHAT_EXTRA } from "../react/index.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import * as N from "./notice.js";
import { HEADS } from "./data.js";

const bare = i => (i.do === "free" ? I.WHAT[i.what].free || I.WHAT[i.what].bare : I.thing(i)).replace(/^(a|an|the) /, "");
const TOWN = { midwood: "Midwood", lakewood: "Lakewood", coney: "Coney Island", manhattan: "Manhattan" };
/** …when it isn't hers. */
const THEIR = { fund: "{N} IS PAYING FOR {X}. NOBODY ASKED WHY YET.", open: "{N} OPENS {X}. LINE GOES AROUND LIPA.", free: "{N} WANTS {X} FREE. PEOPLE ASK WHAT THE CATCH IS.", ban: "{N} SAYS NO MORE {X}. {X} HAVEN'T HEARD.", raise: "{N} WANTS MORE FOR {X}. SO DOES EVERYBODY." };
/** The paper's headline about one of her ideas. */
export const headline = r => (r.by && THEIR[r.idea.do] ? THEIR[r.idea.do].split("{N}").join(r.name.toUpperCase()) : HEADS[r.idea.do] || "").split("{X}").join(bare(r.idea).toUpperCase()).split("{T}").join((TOWN[I.WHERE[r.idea.where].town] || "").toUpperCase());
/** The idea people talk about in this town: the one being fought over first, then the newest that stands or happened. */
export function talkOf(town) {
    const L = E.S.runs.filter(r => I.WHERE[r.idea.where].town === town && r.st !== "over" && N.phase(r));
    return L.find(r => r.st === "on") || L[0] || null;
}
/** What somebody on the street says about it (notice.js: only who would know, fading as they get used to it). Another big idea in
 *  another town may be what they talk about when there's none here. */
let turn = 0;
export function streetLine() {
    const at = { town: E.hereTown(), street: (ctx.town && ctx.town.street) || "" };
    const r = talkOf(at.town), far = E.S.runs.find(x => I.WHERE[x.idea.where].town !== at.town && N.loud(x, E.worldOf(x)) >= 5);
    for (const x of [r, far]) if (x) { const p = N.person(x, E.worldOf(x), at, turn++); if (p) return p.say; }
    return "";
}
let line = "";
const inTown = () => E.live() && E.S.runs.length > 0 && !!(ctx.town && ctx.town.active) && ctx.town.id === E.hereTown();
/** The idea big enough for `what` ("paper" · "chat" · "radio") in this town, or null. */
const big = (town, what) => { const r = talkOf(town), R = r && N.REACH[N.loud(r, E.worldOf(r))]; return R && R[what] ? r : null; };
if (ctx.react && ctx.react.addLine) ctx.react.addLine({ get line() { return line || streetLine(); }, when: () => { if (!inTown()) return false; line = streetLine(); return !!line; } });
FRONT.push(() => {
    if (!inTown() || E.holy()) return null;
    const r = big(ctx.town.id, "paper");
    return r ? { head: headline(r), by: "by Yenta Kvetchman", column: N.loud(r, E.worldOf(r)) < 4 } : null;
});
CHAT_EXTRA.push(day => {
    const r = E.live() && E.S.runs.length ? big("midwood", "chat") : null;
    return r ? [{ day, who: "kvetchman", text: `🗞️ THE MIDWOOD SHMOOZE: ${headline(r)}`, paper: true }] : [];
});
// the talk station's callers; a picket line outside City Hall (the mayor's own gripe still comes first)
on("boot", () => {
    try { ctx.hustle.radio.topical(st => { if (!st || st.id !== "talk" || !E.live() || !E.S.runs.length || E.holy()) return null; const r = big(E.hereTown(), "radio"), p = r && N.person(r, E.worldOf(r), { town: E.hereTown() }, turn++); return p ? `You're on the air. "${p.say}"` : null; }); } catch (e) { /* no radio */ }
    const was = TOPIC_HOOK.mayor, byId = TOPIC_HOOK.byId;
    TOPIC_HOOK.mayor = town => { const m = was && was(town); if (m) return m; if (!E.live() || E.holy()) return null; const r = E.S.runs.find(x => I.WHERE[x.idea.where].town === town && N.topic(x, E.worldOf(x))); return r ? N.topic(r, E.worldOf(r)) : null; };
    TOPIC_HOOK.byId = id => N.topicFrom(id) || (byId ? byId(id) : null);
});
