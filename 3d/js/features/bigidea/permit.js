// features/bigidea/permit.js — 🟥 THE RED PAPER (roadmap 88: the no-permit road). The law's side: the talk at the fence. The paper, the
// crew with their cups and the building that waits are features/works' (ctx.works.paper / the ✋ on it calls ctx.bigidea.paper(site)).
//   no permit: cheaper, and half of it's up before anybody hears. Then Inspector Pinchas comes with tape. She buys the permit late · an
//   envelope · a talk · leans · or carries on after dark, which works till somebody hears (then 2B: court.js › nightwork).
//   It ends legal, "grandfathered", taken down, or the town's: ideas.js › step.
import { ctx, emit } from "../../core/ctx.js";
import { choose, say } from "../../core/dialog.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { rows } from "./street.js";
import { faceSvg } from "./faces.js";

const LINE = ["You see this paper? It's red. You know why it's red? So nobody can say \"what paper?\"", "STOP. It's a whole word. I wrote it myself. The tape's mine too.", "I asked for the permit. A man handed me a sandwich wrapper. It wasn't even signed."];
let busy = false;
/** The talk at the red paper. site = features/works' key of what's being built; ride() (theirs): take him along → true he sat it out,
 *  false he didn't, null nothing to ride yet: a ride is a talk he can't walk away from. → true when there's something to talk about */
export async function paperTalk(site, { ride = null } = {}) {
    const run = E.S.runs.find(r => r.site === site && E.ON(r) && !r.by), P = run && I.paperOf(run); if (!P || busy || ctx.dialogOpen) return false;
    busy = true; const face = { face: faceSvg(P.who, P.name), emoji: "📋", color: "#6D4C41" };
    try {
        const f = run.fights.find(x => x.who === P.who), R = rows(run, f).filter(r => !r.a.place);
        const i = await choose(P.name, P.night ? "I'll be back in the morning. I'd better not hear anything tonight. I hear EVERYTHING." : LINE[(f.tried || 0) % LINE.length], R.map(r => r.label).concat(ride ? ["🎢 Take him for a ride"] : [], ["‹ Not now"]), face);
        if (ride && i === R.length) {
            const r = await ride(), now = E.runOf(run.id), Q = now && I.paperOf(now); if (r == null) { await say(P.name, "Ride WHAT? There's a hole. I'm not riding a hole.", face); return true; }
            if (!r || !Q) return true; const q = E.answerFight(now, Q.who, "talk"); emit("bigidea:face", { id: run.id, who: Q.who, act: "ride", ok: q.ok });
            await say(P.name, q.ok ? "I'd like it in writing that I screamed. …No. I'd like it NOT in writing. I'm taking the paper down." : "My hat's still up there. The paper stays. The hat was a gift.", face); return true;
        }
        if (i < 0 || i >= R.length) return true;
        const q = E.answerFight(run, P.who, R[i].a.id); emit("bigidea:face", { id: run.id, who: P.who, act: R[i].a.id, ok: q.ok });
        const crew = R[i].a.id === "night" && q.ok; await say(crew ? "The foreman" : P.name, q.no != null ? q.no || "Not today." : q.say, crew ? { emoji: "👷", color: "#FF8F00" } : face); return true;
    } finally { busy = false; }
}
