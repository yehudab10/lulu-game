// features/careers/lawshift.js — ⚖️ THE LAWYER IN COURTROOM 2B (plan §6.2; the row, the cases, the lines: roles/lawyer.js).
// The courthouses are features/places': this file builds each of her cases as one of ITS OWN courtroom scenes
// (`ctx.civic.courts.addCase` — courts.js: the judge on the bench, the prosecutor, the bailiff, law's courtroom set and
// its cut-to-the-speaker cameras) and launches it the way the 2B doors do (`sitIn`). Nothing in places/ or law/ is edited.
//
// What a player SEES: the caption (THE PEOPLE v. …), the judge reads the charge, the prosecutor has his say; she is ON
// HER FEET at the defence table in her blazer, her client sitting beside her; she picks her OPENING (a gesture with
// it); the witness on the stand says one thing that doesn't hold up — "Objection!" (she points; sustained or not); the
// CLOSING; the gavel; the judge rules by how the three went; her client cheers, nods or puts his head in his hands. In
// Midwood, Abba is in the gallery. Then the lobby again: paid by rank inside the career cap.
// A shift = one hearing (`indoor`): engine.js › INDOOR.lawyer. NPC cases only: nothing here acts on another player.
import { ctx, on } from "../../core/ctx.js";
import { say as dlgSay } from "../../core/dialog.js";
import LAWYER from "./roles/lawyer.js";
import * as R from "./rules.js";
import { S, K, live, endShift, pushResult, INDOOR } from "./engine.js";

const ID = "lawyer", CASE_ID = "careers_law";
export const LW = { active: false, last: null, pending: false, force: {}, stats: { hearings: 0 } };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const PTS = { well: 2, okay: 1, bad: 0 };
/** The hearing's quality from her three moments: 5–6 points = well · 3–4 = okay · less = bad. */
export const verdictOf = qs => { const n = qs.reduce((s, q) => s + (PTS[q] || 0), 0); return n >= 5 ? "well" : n >= 3 ? "okay" : "bad"; };
const pickOf = (list, dice) => list[Math.floor(dice() * list.length)];
const DEF_TABLE = [-1.95, 0, -0.35, Math.PI], DEF_SHOT = [[-0.7, 1.78, -3.2], [-2.3, 1.32, -0.35], 44];

/** One of her cases as a Courtroom-2B case (courts.js › addCase). */
function caseDef(call, town, dice, onDone) {
    const L = LAWYER.L, st = call.stage || {}, W = call.witness, qs = [];
    const moment = (kind, text, opts) => ({ choose: { who: "lulu", text, echo: true,
        options: opts.map(o => ({ label: o.t, then: [{ do: H => { qs.push(o.q); const me = H.cast.lulu; try { me.act(kind === "object" ? "point" : (st.lulu && st.lulu[o.q]) || "gab"); } catch (e) { /* */ } } },
            [kind === "object" ? "judge" : kind === "open" ? "judge" : "client", o.say]] })) } });
    const cast = {
        client: { name: call.who.toUpperCase(), emoji: "🙂", color: "#00695C", seat: "petitioner", model: MODEL[st.cast] || MODEL.man, colors: st.colors || null },
        pros: { name: "THE PROSECUTOR", emoji: "🧑‍💼", color: "#B71C1C", seat: "respCounsel" },
        witness: { name: W.who.toUpperCase(), emoji: "🙂", color: "#6A1B9A", seat: "stand", model: MODEL[W.cast] || MODEL.man, colors: W.colors || null },
        lulu: { name: "LULU, FOR THE DEFENCE", emoji: "💁‍♀️", color: "#283593", seat: "gallery" },
    };
    if (town === "midwood") cast.abba = { name: "ABBA", emoji: "👨", color: "#5D4037", seat: [-2.2, 0.07, 2.95, Math.PI], model: "lawAbba" };
    const steps = [
        ["judge", call.ask],
        ["pros", call.pros[0]],
        moment("open", "Counsel for the defence?", call.open),
        ["judge", "The People may call their witness."],
        ["witness", W.says[0]],
        ["witness", W.says[1]],
        moment("object", call.object.text, call.object.opts),
        ["pros", call.pros[1]],
        moment("close", "Your closing, counsel.", call.opts),
    ];
    if (cast.abba) steps.push(["abba", pickOf(L.abba, dice)]);
    steps.push({ do: async H => {
        const v = verdictOf(qs), C = H.C;
        try { H.gavelT = 0.45; if (C && C.gavel) { /* courts.js animates it */ } } catch (e) { /* */ }
        H.speaker = "judge"; LW.ruling = v;
        await dlgSay("THE JUDGE", pickOf(L.verdict[v], dice), { emoji: "👨‍⚖️", color: "#7E57C2", auto: 0 });
        H.speaker = "client";
        try { const cl = H.cast.client; if (cl) cl.act(v === "well" ? "clap" : v === "okay" ? "nod" : "facepalm"); const me = H.cast.lulu; if (me) me.act(v === "well" ? "bow" : v === "okay" ? "nod" : "sigh"); } catch (e) { /* */ }
        await dlgSay(call.who.toUpperCase(), L.client[v], { emoji: "🙂", color: "#00695C", auto: 0 });
        H.speaker = null; LW.ruling = null;
        H.verdict = v;
    } });
    return {
        id: CASE_ID, town: null, title: call.name.toUpperCase(), priority: 9, oneADay: false, solo: false, cast,
        label: `⚖️ Your case: ${call.name}`,
        available: () => LW.active,
        hearings: [{ title: "legal aid, for the defence", steps }],
        // she's on her feet at the defence table (the scene seats "lulu" in the gallery by itself: moved here)
        setup(H, api) { api.place(H.cast.lulu, DEF_TABLE); H.onStand = true; H.seat.lulu = "petCounsel"; try { H.cast.lulu.update(0.01, { sit: false }); if (H.cast.client) H.cast.client.update(0.01, { sit: true }); } catch (e) { /* */ } },
        shot: who => (who === "lulu" ? DEF_SHOT : null),
        done(H) { onDone(H.verdict || verdictOf(qs.length ? qs : ["okay"]), qs.slice()); },
    };
}

INDOOR[ID] = async function lawShift(rt, r, o) {
    const sh = S().shift, C = ctx.civic && ctx.civic.courts;
    if (!sh || sh.role !== ID) return;
    if (!C || !C.addCase) { endShift("walked"); return; }
    const call = r.calls.find(x => x.id === (LW.force.case || sh.calls[0].id)) || r.calls[0];
    const town = (ctx.town && ctx.town.active && ctx.town.id) || null;
    const dice = R.rng((sh.seed ^ 0x51ed270b) >>> 0);
    K.indoor = true; LW.active = true; LW.pending = false;
    const def = C.addCase(caseDef(call, town, dice, (v, qs) => {
        // the hearing is over (played or skipped): the result is hers; the pay is said back in the lobby
        LW.last = { v, qs, case: call.id }; LW.stats.hearings++;
        if (S().shift && S().shift.role === ID) pushResult(v === "bad" ? "bad" : v);
        LW.active = false; LW.pending = true;
        setTimeout(settle, 2500);                     // (the lobby's own soft cut first; settle() is safe to call twice)
    }));
    try { const p = C.progress(def); p.n = 0; p.day = ""; } catch (e) { /* */ }
    let ok = false;
    try { const M = await import("../places/courts.js"); ok = await M.sitIn(def, () => !!(ctx.civic && ctx.civic.enter && ctx.civic.enter("court"))); } catch (e) { console.error("[careers] lawyer hearing", e); }
    if (!ok) { LW.active = false; K.indoor = false; endShift("walked"); }
};
/** Back in the lobby (or 2.5 s after the hearing): the shift ends, paid. */
function settle() {
    if (!LW.pending) return;
    if (ctx.state === "placesHearing") { setTimeout(settle, 800); return; }
    LW.pending = false; K.indoor = false;
    const s = S().shift;
    if (s && s.role === ID) endShift(s.back ? "done" : "walked");
}
on("interior:enter", e => { if (e && e.id === "courthouse" && LW.pending) setTimeout(settle, 600); });

export const lawDebug = { LW, verdictOf, caseDef, settle };
