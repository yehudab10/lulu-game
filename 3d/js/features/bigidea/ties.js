// features/bigidea/ties.js — 🗞️ news of an idea comes the calm way (roadmap 88): people on the street say it, the paper prints
// it, the group chat passes it on. Never a pop-up. Everything goes through the owner's own hook, and says nothing while she
// has nothing going.
import { ctx } from "../../core/ctx.js";
import { FRONT } from "../careers/newsboard.js";
import { CHAT_EXTRA } from "../react/index.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { HEADS } from "./data.js";

const bare = i => I.thing(i).replace(/^(a|an|the) /, "");
const TOWN = { midwood: "Midwood", lakewood: "Lakewood", coney: "Coney Island", manhattan: "Manhattan" };
/** The paper's headline about one of her ideas. */
export const headline = r => (HEADS[r.idea.do] || "").split("{X}").join(bare(r.idea).toUpperCase()).split("{T}").join((TOWN[I.WHERE[r.idea.where].town] || "").toUpperCase());
/** The idea people talk about in this town: the one being fought over first, then the newest that stands or happened. */
export function talkOf(town) {
    const L = E.S.runs.filter(r => I.WHERE[r.idea.where].town === town && r.st !== "over");
    return L.find(r => r.st === "on") || L[0] || null;
}
/** What somebody on the street says about it: a voice for or against (never the same twice in a row). */
let turn = 0;
export function streetLine() {
    const r = talkOf(E.hereTown());
    if (!r) return "";
    const v = I.voices(r.idea, E.worldOf(r.idea)).filter(x => !x.fill).slice(0, 6);
    return v.length ? v[turn++ % v.length].say : "";
}
let line = "";
const inTown = () => E.live() && E.S.runs.length > 0 && !!(ctx.town && ctx.town.active) && ctx.town.id === E.hereTown();
if (ctx.react && ctx.react.addLine) ctx.react.addLine({ get line() { return line || streetLine(); }, when: () => { if (!inTown()) return false; line = streetLine(); return !!line; } });
FRONT.push(() => {
    if (!inTown() || E.holy()) return null;
    const r = talkOf(ctx.town.id);
    return r ? { head: headline(r), by: "by Yenta Kvetchman", column: false } : null;
});
CHAT_EXTRA.push(day => {
    if (!E.live() || !E.S.runs.length) return [];
    const r = talkOf("midwood");
    return r ? [{ day, who: "kvetchman", text: `🗞️ THE MIDWOOD SHMOOZE: ${headline(r)}`, paper: true }] : [];
});
