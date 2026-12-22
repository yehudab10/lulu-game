// features/bigidea — 📐 THE BIG IDEA (roadmap 88; plan 3d/docs/next/ci-bigidea.md): do things nobody wrote in advance.
//   blocks.js · people.js  the data: verbs, things, places, ways · the people who want things and how they fight
//   ideas.js    PURE, the contract with features/works: a sentence → its price, who's for / against, what happens beat by beat
//   data.js     the switch (`?bigidea=0`), the clock, the screen's words · engine.js  her runs, the towns' numbers + purses
//   notice.js  PURE: size 1–5 → who notices, what they say and do, how the feeling changes with time
//   ties.js    the street, the paper and the group chat talk about it · faces.js  the people, drawn
//   screen.js   the sentence screen, what she's started, answering a fight
// She opens it from 📱 › My stuff (one row). ctx.bigidea = { on, open(o), town(t), going(), debug }.
// Events: bigidea:start / event / answer / end / ripple.
import { ctx, on, hook } from "../../core/ctx.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import * as SC from "./screen.js";
import * as TIES from "./ties.js";
import * as N from "./notice.js";
import { UI } from "./data.js";

hook("tick", E.tick, 0);
on("boot", () => {
    if (!ctx.phone || !ctx.phone.add) return;
    ctx.phone.add({
        kind: "owned", id: "bigidea", order: 58, visible: () => E.live(),
        row: () => { const n = E.needsHer(), g = E.going().length; return { icon: "💡", color: "#2F6FB5", title: UI.row, sub: n ? `${n} ${n === 1 ? "person has" : "people have"} something to say` : g ? `${g} going` : UI.rowSub, badge: n || "" }; },
        render: (el, api) => SC.phonePage(el, api),
    });
});
ctx.bigidea = {
    get on() { return E.live(); },
    /** Open the sentence screen. o: { where (a WHERE id: she's standing there), how, do, what } */
    open: o => SC.open(o),
    /** A town's numbers (−100 … 100; {} = as always). Others read these. */
    town: t => (E.live() ? E.nums(t) : {}),
    /** features/works: a ride bought from Mr. Fink → a run like any other. */
    adopt: (idea, o) => E.adopt(idea, o), pack: idea => I.packWorld(idea, E.worldOf(idea)),
    going: () => E.going().map(r => ({ id: r.id, site: r.site ?? null, idea: r.idea, st: r.st, town: r.town, size: I.size(r.idea, E.worldOf(r), r), row: E.rowOf(r) })),
    ideas: I,
    debug: { E, S: E.S, SC, I, TIES, N },
};
