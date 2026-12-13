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
import { say as dlgSay, choose as dlgChoose } from "../../core/dialog.js";
import { ui } from "../../core/uisfx.js";
import LAWYER from "./roles/lawyer.js";
import * as R from "./rules.js";
import { S, K, live, endShift, pushResult, INDOOR } from "./engine.js";

const ID = "lawyer", CASE_ID = "careers_law";
export const LW = { active: false, last: null, pending: false, force: {}, stats: { hearings: 0, words: 0, objections: 0 } };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const PTS = { well: 2, okay: 1, bad: 0 };
/** The hearing's quality from her three moments: 5–6 points = well · 3–4 = okay · less = bad. */
export const verdictOf = qs => { const n = qs.reduce((s, q) => s + (PTS[q] || 0), 0); return n >= 5 ? "well" : n >= 3 ? "okay" : "bad"; };
const pickOf = (list, dice) => list[Math.floor(dice() * list.length)];
const DEF_TABLE = [-1.95, 0, -0.35, Math.PI];
/** Her case's own shots (courts.js › a case's `shot(who)`), for a phone on its side and upright: sideways the dialogue
 *  box covers the bottom half, so the lens looks DOWN a little and the faces sit in the band above it. */
const wide = () => innerWidth > innerHeight;
const SHOTS = {
    lulu: () => (wide() ? [[-0.75, 1.55, -2.9], [-2.45, 0.92, -0.35], 40] : [[-0.7, 1.78, -3.2], [-2.3, 1.32, -0.35], 44]),
    witness: () => (wide() ? [[1.7, 1.85, -2.6], [3.9, 1.3, -5.05], 34] : [[1.5, 2.1, -2.1], [3.9, 1.9, -5.05], 40]),
    judge: () => (wide() ? [[0.35, 2.3, -3.4], [0, 2.25, -6.6], 26] : [[0.5, 2.4, -3.0], [0, 2.8, -6.6], 30]),
    // the two of them at the defence table: her on her feet, her client beside her
    pair: () => (wide() ? [[-2.5, 1.45, -3.1], [-2.6, 0.85, -0.35], 42] : [[-2.6, 1.8, -5.1], [-2.6, 1.15, -0.35], 44]),
};
const WORD = { well: "DISMISSED!", okay: "FINED!", bad: "GUILTY!" };

/** One of her cases as a Courtroom-2B case (courts.js › addCase). */
function caseDef(call, town, dice, onDone) {
    const L = LAWYER.L, st = call.stage || {}, W = call.witness, qs = [];
    let view = null;                                   // (the shot the case holds whoever speaks: the verdict's)
    // HER MOMENT: cut to her (her own live face in the box), three picked lines, her gesture with the pick, the answer.
    // (Run here, not as the scene's own `choose` step, so the box can be given HER figure for its portrait.)
    const gone = () => ctx.state !== "placesHearing";
    const LU = H => ({ emoji: "💁‍♀️", color: "#283593", person: H.cast.lulu });
    const moment = (kind, text, opts) => ({ do: async (H, api) => {
        view = null; api.shotOn("lulu"); try { H.C.shot.cut(); } catch (e) { /* */ }
        await pause(0.12);
        if (gone()) return;
        H.speaker = null;
        const i = Math.max(0, await dlgChoose("LULU", text, opts.map(o => o.t), LU(H)));
        if (gone()) return;
        const o = opts[i] || opts[0], me = H.cast.lulu, isObj = kind === "object" && /Objection/.test(o.t);
        H.choices.push(i); qs.push(o.q);
        try { me.act(isObj ? "point" : (st.lulu && st.lulu[o.q]) || "gab"); } catch (e) { /* */ }
        if (isObj) {
            // OBJECTION! — on her feet, arm out, the word; the witness flinches, the judge looks over
            try { word("OBJECTION!", "#D81B60", 1.2); ui("nope"); LW.stats.objections++; } catch (e) { /* */ }
            await pause(0.75);
            if (gone()) return;
            try { api.shotOn("witness"); H.C.shot.cut(); H.cast.witness.act("flinch"); H.cast.judge.act("look"); } catch (e) { /* */ }
            await pause(0.7);
        } else {
            H.speaker = "lulu";
            await dlgSay("LULU", o.t.replace(/^\S+\s/, ""), Object.assign({ auto: 0 }, LU(H)));
        }
        if (gone()) return;
        const who = kind === "close" ? "client" : "judge", sp = H.c.cast[who];
        H.speaker = who; api.shotOn(who);
        await dlgSay(sp.name, o.say, { emoji: sp.emoji, color: sp.color, auto: 0, person: H.cast[who] });
        H.speaker = null;
    } });
    const cast = {
        client: { name: call.who.toUpperCase(), emoji: "🙂", color: "#00695C", seat: "petitioner", model: MODEL[st.cast] || MODEL.man, colors: st.colors || null },
        pros: { name: "THE PROSECUTOR", emoji: "🧑‍💼", color: "#B71C1C", seat: "respCounsel" },
        witness: { name: W.who.toUpperCase(), emoji: "🙂", color: "#6A1B9A", seat: "stand", model: MODEL[W.cast] || MODEL.man, colors: W.colors || null },
        lulu: { name: "LULU", emoji: "💁‍♀️", color: "#283593", seat: "gallery" },
    };
    if (town === "midwood") cast.abba = { name: "ABBA", emoji: "👨", color: "#5D4037", seat: [-2.2, 0.07, 2.95, Math.PI], model: "lawAbba" };
    const steps = [
        ["judge", call.ask],
        ["pros", call.pros[0]],
        moment("open", "Counsel for the defence?", call.open),
        ["judge", "The People may call their witness."],
        ["witness", W.says[0]],
        ["witness", W.says[1]],
        moment("object", "That doesn't hold up. Do you object?", call.object.opts),
        ["pros", call.pros[1]],
        moment("close", "Your closing, counsel.", call.opts),
    ];
    if (cast.abba) steps.push(["abba", pickOf(L.abba, dice)]);
    steps.push({ do: async (H, api) => {
        if (gone()) return;
        // THE RULING: close on the judge, the gavel comes down, the word; then the two of them at the table
        const v = verdictOf(qs);
        LW.ruling = v;
        view = "judge"; api.shotOn("judge"); try { H.C.shot.cut(); } catch (e) { /* */ }
        H.speaker = "judge";
        await pause(0.5);
        try { H.gavelT = 0.45; api.sfx.gavel(); LW.shake = 1; } catch (e) { /* */ }
        await pause(0.25);
        try { word(WORD[v], v === "well" ? "#2E7D32" : v === "okay" ? "#EF6C00" : "#C62828", 1.5); } catch (e) { /* */ }
        await pause(1.4);
        if (gone()) return;
        await dlgSay("THE JUDGE", pickOf(L.verdict[v], dice), { emoji: "👨‍⚖️", color: "#7E57C2", auto: 0, person: H.cast.judge });
        LW.beat = "client"; view = "pair"; api.shotOn("client"); try { H.C.shot.cut(); } catch (e) { /* */ }
        H.speaker = "client";
        try {
            const cl = H.cast.client, me = H.cast.lulu;
            if (cl) { cl.face(me.obj.position.x, me.obj.position.z, 1, 99); cl.act(v === "well" ? "hug" : v === "okay" ? "nod" : "facepalm"); }
            me.face(cl.obj.position.x, cl.obj.position.z, 1, 99); me.act(v === "well" ? "clap" : v === "okay" ? "shrug" : "sigh");
            LW.stood = true;
        } catch (e) { /* */ }
        await pause(0.6);
        if (gone()) return;
        await dlgSay(call.who.toUpperCase(), L.client[v], { emoji: "🙂", color: "#00695C", auto: 0, person: H.cast.client });
        H.speaker = null; LW.ruling = null; LW.beat = null;
        H.verdict = v;
    } });
    return {
        id: CASE_ID, town: null, title: call.name.toUpperCase(), priority: 9, oneADay: false, solo: false, cast,
        label: `⚖️ Your case: ${call.name}`,
        available: () => LW.active,
        hearings: [{ title: "legal aid, for the defence", steps }],
        // she's on her feet at the defence table (the scene seats "lulu" in the gallery by itself: moved here)
        setup(H, api) { LW.stood = false; LW.shake = 0; api.place(H.cast.lulu, DEF_TABLE); H.onStand = true; H.seat.lulu = "petCounsel"; try { H.cast.lulu.update(0.01, { sit: false }); } catch (e) { /* */ } },
        // (her client stands beside her; the gavel shakes the picture a little)
        own: ["client"],
        tick(H, dt) {
            const cl = H.cast.client;
            if (cl && cl.update) cl.update(dt, { talk: H.speaker === "client" });
            if (LW.shake > 0) { LW.shake = Math.max(0, LW.shake - dt * 3.5); try { const cam = ctx.view && ctx.view.camera; if (cam) cam.position.y += Math.sin(H.t * 70) * 0.03 * LW.shake; } catch (e) { /* */ } }
        },
        shot: who => (view === "judge" ? SHOTS.judge() : view === "pair" ? SHOTS.pair() : who === "lulu" ? SHOTS.lulu() : who === "witness" ? SHOTS.witness() : who === "client" ? SHOTS.pair() : null),
        done(H) { onDone(H.verdict || verdictOf(qs.length ? qs : ["okay"]), qs.slice()); },
    };
}
/** A beat of the scene (tests / pictures can stretch them: LW.force.slow). */
const pause = s => new Promise(r => setTimeout(r, s * 1000 * (LW.force.slow || 1)));
/** A comic WORD held on the picture for a beat (OBJECTION! · DISMISSED! · FINED! · GUILTY!): drawn letters, not a box. */
function word(text, color, secs) {
    try {
        const el = document.createElement("div");
        el.className = "careers-word"; el.textContent = text;
        el.style.cssText = `position:fixed;left:50%;top:27%;z-index:60;pointer-events:none;font:900 min(15vw,13vh)/1 "Fredoka","Baloo 2",system-ui,sans-serif;letter-spacing:.02em;color:${color};-webkit-text-stroke:.09em #fff;paint-order:stroke fill;text-shadow:0 .08em 0 rgba(43,27,46,.35);transform:translate(-50%,-50%) rotate(-7deg) scale(.2);opacity:0;transition:transform .22s cubic-bezier(.2,1.6,.4,1),opacity .15s;white-space:nowrap`;
        document.body.appendChild(el);
        requestAnimationFrame(() => { el.style.opacity = "1"; el.style.transform = "translate(-50%,-50%) rotate(-7deg) scale(1)"; });
        setTimeout(() => { el.style.opacity = "0"; el.style.transform = "translate(-50%,-50%) rotate(-7deg) scale(1.25)"; setTimeout(() => el.remove(), 260); }, secs * 1000 * (LW.force.slow || 1));
        LW.stats.words++;
    } catch (e) { /* no document */ }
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
