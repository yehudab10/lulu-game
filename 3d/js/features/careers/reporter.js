// features/careers/reporter.js — 📰 THE MIDWOOD SHMOOZE's newsroom + her stories in print (plan §6.11; the role:
// roles/reporter.js). The newsroom: a FOR LEASE front on a Midwood street (fronts.js), storefronts' shop room dressed as
// the paper — Yenta Kvetchman at the desk (the counter careers wraps), the back issues on the table. Her beat is the
// engine's door calls (staged: a neighbour out front, a prop, gestures). Each picked line that's a story (`story` on an
// option) is noted; when the shift ends with something done, the best one is FILED: it runs in the neighbourhood group
// chat (📱 › the Shmooze chat, react's CHAT_EXTRA) under the paper's byline, the last few kept in her save
// (f.careers.news). NPC news only — never a player (stage 4's officials need the server: the owner's word).
// Other players (golden rule 11): her cardigan + press pass + camera are her outfit; the beat is like any round
// (the caller is the call's puppet, 0 messages); the group chat is hers (react is per player).
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { CHAT_EXTRA } from "../react/index.js";
import { ROLES } from "./roles/index.js";
import { S, live, now } from "./engine.js";
import { claimFront } from "./fronts.js";

const RP = ROLES.reporter;
const on_ = () => live("reporter");
export const NEWS = { beat: [], filed: 0, max: 5, force: {} };
const DAY = 864e5;

export const ROW = {
    sign: ["THE MIDWOOD SHMOOZE", "all the news that fits · and some that doesn't"], emoji: "🗞️",
    who: { key: "npcWoman", name: "Yenta Kvetchman", colors: { Top: "#455A64", Bottom: "#263238", Hair: "#9E9E9E" } },
    pal: ["#eceff1", "#90a4ae", "#37474f"],
    hi: ["If it happened, we printed it. If it didn't, we printed it with a question mark.", "Got a tip? Everybody's got a tip. Most of them are about parking.",
        "Page six is gossip. Pages one to five are also gossip. We're a very consistent paper."],
    act: { label: "🗞️ Read a back issue", lines: ["MAYOR CUTS RIBBON FOR RIBBON. A photo of a ribbon. On a ribbon. Yenta is very proud of that one.",
        "\"KUGEL GOES MISSING; SUSPECT: BROTHER-IN-LAW.\" The follow-up: \"IT WAS THE BROTHER-IN-LAW.\"",
        "A whole page about one pigeon. The pigeon has a name. The pigeon has a column."] },
};
const FR = claimFront({ id: "shmooze", town: "midwood", list: "avem", label: "🗞️ THE MIDWOOD SHMOOZE", row: ROW, on: on_, role: RP, style: { bg: "#F5F1E6", fg: ["#1B1B1B", "#8B1A1A"] } });

// her beat's stories (the engine says each picked story line) → filed at the end of a shift that did something
on("careers:story", e => { if (e && e.role === "reporter" && e.story) NEWS.beat.push({ story: e.story, q: e.q }); });
on("careers:shift", e => {
    if (!e || e.role !== "reporter") return;
    if (e.on) { NEWS.beat = []; return; }
    if (!NEWS.beat.length || e.why === "quit" || e.why === "fired") { NEWS.beat = []; return; }
    const best = NEWS.beat.find(x => x.q === "well") || NEWS.beat[0];
    NEWS.beat = [];
    file(best.story);
});
/** Print a story in the paper (the group chat's next line + her save). */
export function file(story) {
    const s = S();
    s.news = (Array.isArray(s.news) ? s.news : []).concat([{ at: now(), text: String(story).slice(0, 120) }]).slice(-NEWS.max);
    saveSoon();
    NEWS.filed++;
    emit("careers:news", { story });
    emit("stat", { id: "careersStories", n: 1 });
    return true;
}
// …and the group chat reads them (a story from d real days ago sits d played days back, never before day 0)
CHAT_EXTRA.push(played => {
    const s = S(), t = now();
    if (!Array.isArray(s.news) || !s.news.length) return [];
    return s.news.map(n => ({ day: Math.max(0, played - Math.floor((t - (n.at || t)) / DAY)), who: "kvetchman", paper: true,
        text: `🗞️ THE MIDWOOD SHMOOZE — by Lulu: "${n.text}." Page six.` }));
});

export const reporterDebug = { NEWS, ROW, FR, file };
