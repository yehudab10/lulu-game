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
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { say as dlgSay, choose as dlgChoose } from "../../core/dialog.js";
import { ui } from "../../core/uisfx.js";
import LAWYER from "./roles/lawyer.js";
import * as R from "./rules.js";
import { S, K, live, endShift, pushResult, INDOOR, sideOf, EXAMS, now } from "./engine.js";
import { current } from "../interiors/engine.js";
import { exam as pickedExam, deskDebug } from "./desks.js";

const ID = "lawyer", CASE_ID = "careers_law", BAR_ID = "careers_bar";
export const LW = { active: false, last: null, pending: false, force: {}, side: "", stats: { hearings: 0, words: 0, objections: 0 } };
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
const PTS = { well: 2, okay: 1, bad: 0 };
/** The hearing's quality from her three moments: 5–6 points = well · 3–4 = okay · less = bad. */
export const verdictOf = qs => { const n = qs.reduce((s, q) => s + (PTS[q] || 0), 0); return n >= 5 ? "well" : n >= 3 ? "okay" : "bad"; };
const pickOf = (list, dice) => list[Math.floor(dice() * list.length)];
const DEF_TABLE = [-1.95, 0, -0.35, Math.PI];
/** THE DA (plan §6.2; SWITCH.da): she stands at the PROSECUTION table (the mirror of the defence's), the courtroom's own
 *  suited prosecutor is moved over to the defence table as Mr. Lefkowitz, the defendant beside him; put back after. */
const PROS_TABLE = [1.95, 0, -0.35, Math.PI], PROS_HOME = [3.25, 0, -0.35, Math.PI];
const mirror = s => [[-s[0][0], s[0][1], s[0][2]], [-s[1][0], s[1][1], s[1][2]], s[2]];
/** The gallery's first two rows sit right behind her and the defendant in the DA's close shots: they step out of those
 *  shots (law/court.js's own crowd; every one back with `prosHome`). */
const galleryOff = (C, off) => { try { for (const p of (C && C.crowd) || []) p.obj.visible = !(off && p.obj.position.z < 4.8); } catch (e) { /* */ } };
const prosHome = C => { galleryOff(C, false); try { const p = C && C.prosecutor; if (p && p.obj) { p.obj.position.set(PROS_HOME[0], PROS_HOME[1], PROS_HOME[2]); p.obj.rotation.y = PROS_HOME[3]; } } catch (e) { /* */ } };
let lastC = null;
// ── 🌍 a friend watches her case, either side (golden rule 11; dawatch.js is the friend's side) ──
// The hearing is a set scene, not a room: its cast rides in its own snapshot extra, d.x.da = { z: her town, s: her side
// ("da" | "def"), c: the case, r: rows } — the rows of together/rooms.js › shareCast ([who, x×10, z×10, y×10, facing×10, bits]), ids and poses only,
// never lines. who: "lulu" · "judge" · "counsel" (the other lawyer: Mr. Lefkowitz for the DA, the prosecutor for the
// defence) · "d" (the defendant: her client, or the People's) · "w" (the witness). bits:
// 32 her arm up (OBJECTION!) · 64 the gavel down · 4 cheering · 128 a face in a hand.
const SHARE = { last: "" };
export function shareDa(v) {
    const on = !!(ctx.party && ctx.party.active && ctx.party.setX);
    const k = on && v ? JSON.stringify(v) : "";
    if (k === SHARE.last) return;
    SHARE.last = k;
    try { if (ctx.party && ctx.party.setX) ctx.party.setX("da", k ? v : null); } catch (e) { /* */ }
}
export const castRow = (who, o, bits) => [who, Math.round(o.position.x * 10), Math.round(o.position.z * 10), Math.round(o.position.y * 10), Math.round(Math.atan2(Math.sin(o.rotation.y), Math.cos(o.rotation.y)) * 10), bits | 0];
export { prosHome, PROS_TABLE, DEF_TABLE };
/** Her case's own shots (courts.js › a case's `shot(who)`), for a phone on its side and upright: sideways the dialogue
 *  box covers the bottom half, so the lens looks DOWN a little and the faces sit in the band above it. */
const wide = () => innerWidth > innerHeight;
const SHOTS = {
    lulu: () => (wide() ? [[-0.75, 1.8, -3.2], [-2.45, 1.32, -0.35], 42] : [[-0.95, 1.85, -4.0], [-1.95, 1.42, -0.35], 46]),
    // OBJECTION: from her right side, so the arm she throws up is in profile against the wall (from the front her own
    // hand would cover her face), with room over her head for the word
    object: () => (wide() ? [[0.35, 1.7, -1.9], [-1.95, 1.62, -0.5], 40] : [[1.0, 1.8, -2.4], [-1.95, 1.62, -0.5], 42]),
    // the witness, chest up: the stand's rail under her, the judge's bench a hint behind (room above her head for a word)
    witness: () => (wide() ? [[2.55, 1.95, -3.55], [3.9, 1.5, -5.05], 34] : [[2.5, 2.1, -3.45], [3.9, 1.85, -5.05], 38]),
    // the judge for the ruling: his head in the lower-middle, clear wall above it for the word
    judge: () => (wide() ? [[0.3, 2.45, -3.3], [0, 2.95, -6.6], 30] : [[0.45, 2.5, -2.9], [0, 3.3, -6.6], 32]),
    // the two of them after the ruling, from her right: side by side filling the frame, the wall behind (not the gallery)
    // THE DA's own (her at the prosecution table, waist-up — the lectern and her briefcase in front, the empty front
    // pews and the wall behind: the gallery's first two rows step out of these shots, `galleryOff`; the defendant turned
    // to her when he answers, a window behind him; the last word with the two of them spaced at the defence table)
    daLulu: () => (wide() ? [[1.15, 1.5, -2.8], [1.9, 1.22, -0.35], 28] : [[0.85, 1.45, -3.2], [1.95, 1.15, -0.35], 44]),
    defendant: () => (wide() ? [[-3.6, 1.5, -2.8], [-3.25, 1.32, -0.35], 32] : [[-1.5, 1.4, -2.9], [-3.25, 1.1, -0.35], 44]),
    daPair: () => (wide() ? [[-1.0, 1.5, -2.9], [-2.5, 1.0, -0.35], 42] : [[-0.6, 1.6, -3.6], [-2.5, 1.22, -0.35], 46]),
    pair: () => (wide() ? [[-0.9, 1.5, -2.6], [-2.35, 0.95, -0.35], 40] : [[-0.5, 1.6, -3.3], [-2.35, 1.22, -0.35], 44]),
};
const WORD = { well: "DISMISSED!", okay: "FINED!", bad: "GUILTY!" };
const DA_WORD = { well: "GUILTY!", okay: "WARNED!", bad: "DISMISSED!" };

/** One of her cases as a Courtroom-2B case (courts.js › addCase). */
function caseDef(call, town, dice, onDone, side = "", ex = null) {
    const da = side === "da", DL = LAWYER.sides.da.L;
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
        // (the objection's arm is the tick's own pose: a gesture under it would be added to it)
        if (!isObj) try { me.act((st.lulu && st.lulu[o.q]) || "gab"); } catch (e) { /* */ }
        if (isObj) {
            // OBJECTION! — on her feet, arm out, the word; the witness flinches, the judge looks over
            LW.pointing = true; view = "object"; api.shotOn("lulu"); try { H.C.shot.cut(); } catch (e) { /* */ }
            await pause(0.22);                              // (her arm is up before the word lands)
            try { word("OBJECTION!", "#D81B60", 0.95, me.obj); ui("nope"); LW.stats.objections++; } catch (e) { /* */ }
            await pause(1.1);
            LW.pointing = false; view = null;
            if (gone()) return;
            try { api.shotOn("witness"); H.C.shot.cut(); H.cast.witness.act("flinch"); H.cast.judge.act("look"); } catch (e) { /* */ }
            await pause(0.8);
        } else {
            H.speaker = "lulu";
            await dlgSay("LULU", o.t.replace(/^\S+\s/, ""), Object.assign({ auto: 0 }, LU(H)));
        }
        if (gone() || !o.say) return;          // (the bar exam's "Nothing, Your Honor": the witness just goes on)
        // (who answers: the judge, the witness, the client / defendant — or nobody: the room, a line of what happens)
        const who = o.by || (kind === "close" ? "client" : "judge");
        if (who === "room") { await dlgSay("COURTROOM 2B", o.say, { emoji: "⚖️", color: "#4E342E", auto: 0 }); return; }
        const sp = H.c.cast[who];
        if (da && who === "client") try { H.cast.client.obj.rotation.y = Math.PI - 0.64; } catch (e) { /* */ }
        H.speaker = who; api.shotOn(who);
        await dlgSay(sp.name, o.say, { emoji: sp.emoji, color: sp.color, auto: 0, person: H.cast[who] });
        H.speaker = null;
    } });
    const cast = da ? {
        client: { name: call.who.toUpperCase(), emoji: "🙂", color: "#00695C", seat: "petitioner", model: MODEL[st.cast] || MODEL.man, colors: st.colors || null },
        defence: { name: "DEFENSE COUNSEL", emoji: "🧑‍💼", color: "#455A64", seat: "respCounsel" },
        witness: { name: W.who.toUpperCase(), emoji: "🙂", color: "#6A1B9A", seat: "stand", model: MODEL[W.cast] || MODEL.man, colors: W.colors || null },
        lulu: { name: "LULU", emoji: "💁‍♀️", color: "#283593", seat: "gallery" },
    } : {
        client: { name: call.who.toUpperCase(), emoji: "🙂", color: "#00695C", seat: "petitioner", model: MODEL[st.cast] || MODEL.man, colors: st.colors || null },
        pros: { name: "THE PROSECUTOR", emoji: "🧑‍💼", color: "#B71C1C", seat: "respCounsel" },
        witness: { name: W.who.toUpperCase(), emoji: "🙂", color: "#6A1B9A", seat: "stand", model: MODEL[W.cast] || MODEL.man, colors: W.colors || null },
        lulu: { name: "LULU", emoji: "💁‍♀️", color: "#283593", seat: "gallery" },
    };
    if (town === "midwood") cast.abba = { name: "ABBA", emoji: "👨", color: "#5D4037", seat: [-2.2, 0.07, 2.95, Math.PI], model: "lawAbba" };
    // THE BAR EXAM (ex: roles/lawyer.js › bar): the judge's one line, then the witness's three — after each she objects or
    // lets it go; the first objection (or the bad line let go) ends it. Passed = she objected on the one that doesn't hold up.
    const EXS = { over: false };
    const exSteps = () => {
        const out = [["judge", ex.ask]];
        W.says.forEach((line, k) => {
            const bad = k === ex.bad;
            out.push({ do: async (H, api) => {
                if (EXS.over || gone()) return;
                const sp = H.c.cast.witness; H.speaker = "witness"; api.shotOn("witness");
                await dlgSay(sp.name, line, { emoji: sp.emoji, color: sp.color, auto: 0, person: H.cast.witness });
                H.speaker = null;
            } });
            const m = moment("object", `"${line}" ${ex.prompt}`, [
                { t: ex.ground, q: bad ? "well" : "bad", say: bad ? ex.sustained : pickOf(ex.overruled, dice) },
                { t: ex.go, q: bad ? "bad" : "okay", say: bad ? ex.missed : "", by: "room" }]);
            out.push({ do: async (H, api) => { if (EXS.over || gone()) return; await m.do(H, api); if (qs[qs.length - 1] !== "okay") EXS.over = true; } });
        });
        return out;
    };
    const steps = ex ? exSteps() : da ? [
        ["judge", call.ask],
        ["defence", call.def[0]],
        moment("open", "The People's opening, counsel?", call.open),
        ["judge", "The defense may call its witness."],
        ["witness", W.says[0]],
        ["witness", W.says[1]],
        moment("object", "That can't be right. Do you object?", call.object.opts),
        ["defence", call.def[1]],
        moment("close", "Your closing, for the People.", call.opts),
    ] : [
        ["judge", call.ask],
        ["pros", call.pros[0]],
        moment("open", "Counsel for the defense?", call.open),
        ["judge", "The People may call their witness."],
        ["witness", W.says[0]],
        ["witness", W.says[1]],
        moment("object", "That can't be right. Do you object?", call.object.opts),
        ["pros", call.pros[1]],
        moment("close", "Your closing, counsel.", call.opts),
    ];
    if (cast.abba && !ex) steps.push(["abba", pickOf(da ? DL.abba : L.abba, dice)]);
    if (ex) steps.push({ do: async (H, api) => {
        if (gone()) return;
        // the exam's ruling: PASSED! / NOT YET over the judge, his line; no client beat (a mock client)
        const v = qs.includes("well") ? "well" : "bad";
        LW.ruling = v; view = "judge"; api.shotOn("judge"); try { H.C.shot.cut(); } catch (e) { /* */ }
        H.speaker = "judge";
        await pause(0.5);
        try { H.gavelT = 0.45; api.sfx.gavel(); LW.shake = 1; } catch (e) { /* */ }
        await pause(0.25);
        try { word(v === "well" ? "PASSED!" : "NOT YET!", v === "well" ? "#2E7D32" : "#C62828", 1.5, H.cast.judge.obj); } catch (e) { /* */ }
        await pause(1.4);
        if (gone()) return;
        await dlgSay("JUDGE FELDMAN", v === "well" ? ex.pass : ex.fail, { emoji: "👨‍⚖️", color: "#7E57C2", auto: 0, person: H.cast.judge });
        H.speaker = null; LW.ruling = null;
        H.verdict = v;
    } });
    else steps.push({ do: async (H, api) => {
        if (gone()) return;
        // THE RULING: close on the judge, the gavel comes down, the word; then the two of them at the table
        const v = verdictOf(qs);
        LW.ruling = v;
        view = "judge"; api.shotOn("judge"); try { H.C.shot.cut(); } catch (e) { /* */ }
        H.speaker = "judge";
        await pause(0.5);
        try { H.gavelT = 0.45; api.sfx.gavel(); LW.shake = 1; } catch (e) { /* */ }
        await pause(0.25);
        try { word((da ? DA_WORD : WORD)[v], v === "well" ? "#2E7D32" : v === "okay" ? "#EF6C00" : "#C62828", 1.5, H.cast.judge.obj); } catch (e) { /* */ }
        await pause(1.4);
        if (gone()) return;
        await dlgSay("THE JUDGE", da ? (v === "well" ? call.sentence : pickOf(DL.verdict[v], dice)) : pickOf(L.verdict[v], dice), { emoji: "👨‍⚖️", color: "#7E57C2", auto: 0, person: H.cast.judge });
        LW.beat = "client"; view = "pair"; api.shotOn("client"); try { H.C.shot.cut(); } catch (e) { /* */ }
        H.speaker = "client";
        try {
            const cl = H.cast.client, me = H.cast.lulu;
            if (da) {
                // (the defence table: the defendant and Mr. Lefkowitz, the same two-shot the defence's pair has; she stays
                //  at her table out of it — a win for the People is said by the judge, not cheered)
                const df = H.cast.defence;
                if (cl) { cl.obj.position.set(-3.05, 0, -0.35); cl.obj.rotation.y = Math.PI - 0.45; cl.act(v === "well" ? "sigh" : v === "okay" ? "shrug" : "clap"); }
                if (df && df.obj) { df.obj.rotation.y = Math.PI + 0.4; try { if (df.act) df.act(v === "bad" ? "nod" : "shrug"); } catch (e) { /* */ } }
                try { me.act(v === "well" ? "nod" : v === "okay" ? "shrug" : "sigh"); } catch (e) { /* */ }
            } else {
                if (cl) { cl.obj.position.set(-2.8, 0, -0.35); cl.obj.rotation.y = Math.PI - 0.45; cl.act(v === "well" ? "hug" : v === "okay" ? "nod" : "facepalm"); }
                // (a part-turn toward each other: both FACES stay to the lens)
                me.obj.rotation.y = Math.PI + 0.4; me.act(v === "well" ? "clap" : v === "okay" ? "shrug" : "sigh");
            }
            LW.stood = true;
        } catch (e) { /* */ }
        await pause(0.6);
        if (gone()) return;
        await dlgSay(call.who.toUpperCase(), da ? call.last[v] : L.client[v], { emoji: "🙂", color: "#00695C", auto: 0, person: H.cast.client });
        H.speaker = null; LW.ruling = null; LW.beat = null;
        H.verdict = v;
    } });
    return {
        id: ex ? BAR_ID : CASE_ID, town: null, title: call.name.toUpperCase(), priority: 9, oneADay: false, solo: false, cast,
        label: ex ? `⚖️ The bar exam: ${call.name}` : `⚖️ Your case: ${call.name}`,
        available: () => (ex ? BAR.live : LW.active),
        hearings: [{ title: ex ? "the bar exam's practice case" : da ? "for the People" : "legal aid, for the defense", steps }],
        // she's on her feet at the defence table (the scene seats "lulu" in the gallery by itself: moved here)
        setup(H, api) {
            // (the courtroom is drawn by its OWN camera: her rig's "is she on screen?" saving asks the world's camera,
            //  says no, and would never pose her — this figure is always in the picture, so it always animates)
            try { if (H.cast.lulu.every) H.cast.lulu.every = () => 1; } catch (e) { /* the plain model */ }
            LW.stood = false; LW.shake = 0; LW.pointing = false; LW.handUp = null; lastC = api.C;
            prosHome(api.C);
            if (da) { api.place(H.cast.lulu, PROS_TABLE); try { api.place(H.cast.defence, DEF_TABLE); } catch (e) { /* */ } }
            else api.place(H.cast.lulu, DEF_TABLE);
            H.onStand = true; H.seat.lulu = da ? "respCounsel" : "petCounsel"; try { H.cast.lulu.update(0, { sit: false }); } catch (e) { /* */ } },
        // (her client stands beside her; the gavel shakes the picture a little)
        own: ["client", "lulu"],
        tick(H, dt) {
            const cl = H.cast.client;
            if (cl && cl.update) cl.update(dt, { talk: H.speaker === "client" });
            // (her figure is the case's own: on her feet, talking when it's her line, her arm OUT while she objects)
            const me = H.cast.lulu;
            // (the courtroom's own Lulu-in-the-dock stands at this same table: she must stay hidden, or she covers ours)
            try { const dock = H.C && H.C.me; if (dock && dock.obj && dock !== me && dock.obj.visible) { dock.obj.visible = false; LW.stats.dock = (LW.stats.dock || 0) + 1; } } catch (e) { /* */ }
            // OBJECTION: her hand goes UP (the lectern hides anything at chest height from the front)
            // (her rig lays the talking nod and a gesture's lean ON TOP of the bone each frame: from its rest, every frame,
            //  or her head ends the hearing bowed under her fringe)
            try { const B = me && me.bones; for (const k of ["Head", "Spine"]) if (B && B[k] && B[k].userData.rest) B[k].quaternion.copy(B[k].userData.rest); } catch (e) { /* the plain model */ }
            if (me && me.update) me.update(dt, { talk: H.speaker === "lulu" && !LW.pointing, wave: !!LW.pointing, sit: false });
            // (for the test: is her hand really up? — her forearm's height against her head's, on the skinned rig)
            try { const B = me && me.bones; if (B && B.ForeArmR && B.Head) { const y = b => b.getWorldPosition(_hv).y; LW.hand = +(y(B.ForeArmR) - y(B.Head)).toFixed(2); if (LW.pointing) LW.handUp = Math.max(LW.handUp == null ? -9 : LW.handUp, LW.hand); } else LW.hand = null; } catch (e) { /* */ }
            if (!ex) {
                // 🌍 her hearing, shared (either side): ids + poses, never lines (dawatch.js shows it to a friend)
                const rows = [], v = LW.ruling, glad = da ? v === "bad" : v === "well", glum = da ? v === "well" : v === "bad";
                try {
                    if (me && me.obj) rows.push(castRow("lulu", me.obj, LW.pointing ? 32 : 0));
                    if (H.cast.judge && H.cast.judge.obj) rows.push(castRow("judge", H.cast.judge.obj, (H.gavelT || 0) > 0 ? 64 : 0));
                    const cs = da ? H.cast.defence : H.cast.pros;
                    if (cs && cs.obj) rows.push(castRow("counsel", cs.obj, 0));
                    if (cl && cl.obj) rows.push(castRow("d", cl.obj, LW.beat === "client" ? (glad ? 4 : glum ? 128 : 0) : 0));
                    if (H.cast.witness && H.cast.witness.obj) rows.push(castRow("w", H.cast.witness.obj, 0));
                } catch (e) { /* */ }
                shareDa({ z: (ctx.town && ctx.town.active && ctx.town.id) || "", s: da ? "da" : "def", c: call.id, r: rows });
            }
            if (LW.shake > 0) { LW.shake = Math.max(0, LW.shake - dt * 3.5); try { const cam = ctx.view && ctx.view.camera; if (cam) cam.position.y += Math.sin(H.t * 70) * 0.03 * LW.shake; } catch (e) { /* */ } }
        },
        shot: who => {
            const k = view === "object" ? "object" : view === "judge" ? "judge" : view === "pair" ? (da ? "daPair" : "pair")
                : who === "lulu" ? (da ? "daLulu" : "lulu") : who === "witness" ? "witness" : who === "client" ? (da ? "defendant" : "pair")
                : who === "defence" ? "lulu" : null;
            LW.shotKey = k;
            if (da) galleryOff(lastC, k === "daLulu" || k === "defendant" || k === "object");
            return !k ? null : da && k === "object" ? mirror(SHOTS.object()) : SHOTS[k]();
        },
        done(H) { prosHome(H.C); shareDa(null); onDone(H.verdict || verdictOf(qs.length ? qs : ["okay"]), qs.slice()); },
    };
}
/** A beat of the scene (tests / pictures can stretch them: LW.force.slow). */
export const pause = s => new Promise(r => setTimeout(r, s * 1000 * (LW.force.slow || 1)));
/** A comic WORD held on the picture for a beat (OBJECTION! · DISMISSED! · FINED! · GUILTY!): drawn letters, not a box.
 *  It sits in the clear space ABOVE the head of whoever the shot is on (never over a face): the head's top is found on
 *  the screen and the word goes above it; a head too near the top of the picture puts the word beside it instead. */
const _hv = new THREE.Vector3(), _hb = new THREE.Box3();
export function word(text, color, secs, over = null) {
    try {
        let top = 24, left = 50;
        const cam = ctx.view && ctx.view.camera;
        if (over && cam) {
            _hb.setFromObject(over); _hv.set((_hb.min.x + _hb.max.x) / 2, _hb.max.y + 0.06, (_hb.min.z + _hb.max.z) / 2).project(cam);
            const hx = (_hv.x + 1) * 50, hy = (1 - _hv.y) * 50, up = innerHeight > innerWidth, h = up ? 7 : 12;     // (the word's half height, % of the screen)
            // (a long word needs the middle of a narrow screen: it never runs off an edge)
            const lo = up ? 50 - Math.max(0, 9 - text.length) * 3 : 30, hi = 100 - lo;
            if (hy - h * 1.4 >= 9) { top = hy - h * 1.25; left = Math.max(lo, Math.min(hi, hx)); }
            else { top = Math.max(14, hy + h * 0.4); left = hx < 50 ? Math.min(78, hx + (up ? 34 : 26)) : Math.max(22, hx - (up ? 34 : 26)); }
        }
        const el = document.createElement("div");
        el.className = "careers-word"; el.textContent = text;
        el.style.cssText = `position:fixed;left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;z-index:60;pointer-events:none;font:900 min(13vw,13vh)/1 "Fredoka","Baloo 2",system-ui,sans-serif;letter-spacing:.02em;color:${color};-webkit-text-stroke:.09em #fff;paint-order:stroke fill;text-shadow:0 .08em 0 rgba(43,27,46,.35);transform:translate(-50%,-50%) rotate(-7deg) scale(.2);opacity:0;transition:transform .22s cubic-bezier(.2,1.6,.4,1),opacity .15s;white-space:nowrap`;
        document.body.appendChild(el);
        requestAnimationFrame(() => { el.style.opacity = "1"; el.style.transform = "translate(-50%,-50%) rotate(-7deg) scale(1)"; });
        setTimeout(() => { el.style.opacity = "0"; el.style.transform = "translate(-50%,-50%) rotate(-7deg) scale(1.25)"; setTimeout(() => el.remove(), 260); }, secs * 1000 * (LW.force.slow || 1));
        LW.stats.words++; LW.word = { text, top, left };
    } catch (e) { /* no document */ }
}

INDOOR[ID] = async function lawShift(rt, r, o) {
    const sh = S().shift, C = ctx.civic && ctx.civic.courts;
    if (!sh || sh.role !== ID) return;
    if (!C || !C.addCase) { endShift("walked"); return; }
    // (her side: the DA prosecutes one of ITS cases — the shift's own pick, seeded; LW.force.case may name one)
    const side = sideOf(ID); LW.side = side;
    const DAC = LAWYER.sides.da.cases;
    let call;
    if (side === "da") {
        call = DAC.find(x => x.id === LW.force.case) || DAC.find(x => x.id === sh.calls[0].id) || DAC[(sh.calls[0].pick >>> 0) % DAC.length];
        sh.calls[0] = Object.assign({}, sh.calls[0], { id: call.id });      // (📱's rows name the case she's really on)
    } else call = r.calls.find(x => x.id === (LW.force.case || sh.calls[0].id)) || r.calls[0];
    const town = (ctx.town && ctx.town.active && ctx.town.id) || null;
    const dice = R.rng((sh.seed ^ 0x51ed270b) >>> 0);
    K.indoor = "court"; LW.active = true; LW.pending = false;
    const def = C.addCase(caseDef(call, town, dice, (v, qs) => {
        // the hearing is over (played or skipped): the result is hers; the pay is said back in the lobby
        LW.last = { v, qs, case: call.id, side }; LW.stats.hearings++;
        if (v === "well") { const s = S(); s.n = s.n || {}; s.n.lawWins = (s.n.lawWins | 0) + 1; }      // (ten of these and the bench will look at her: roles/judge.js)
        if (S().shift && S().shift.role === ID) pushResult(v === "bad" ? "bad" : v);
        LW.active = false; LW.pending = true;
        setTimeout(settle, 2500);                     // (the lobby's own soft cut first; settle() is safe to call twice)
    }, side));
    try { const p = C.progress(def); p.n = 0; p.day = ""; } catch (e) { /* */ }
    let ok = false;
    try { const M = await import("../places/courts.js"); ok = await M.sitIn(def, () => !!(ctx.civic && ctx.civic.enter && ctx.civic.enter("court"))); } catch (e) { console.error("[careers] lawyer hearing", e); }
    if (!ok) { LW.active = false; K.indoor = false; endShift("walked"); }
};
/** Back in the lobby (or 2.5 s after the hearing): the shift ends, paid. */
function settle() {
    if (!LW.pending) return;
    if (ctx.state === "placesHearing") { setTimeout(settle, 800); return; }
    LW.pending = false; K.indoor = false; prosHome(lastC);
    const s = S().shift;
    if (s && s.role === ID) endShift(s.back ? "done" : "walked");
}
on("interior:enter", e => { if (e && e.id === "courthouse" && LW.pending) setTimeout(settle, 600); });
// (out of the courtroom by any door — a skip, a quit: the prosecutor goes home, the share stops)
on("state", e => { if (e && e.from === "placesHearing") { prosHome(lastC); shareDa(null); } });

// ── ⚖️ THE BAR EXAM, PLAYED (ci/careers-world; desks.js asks EXAMS.bar after the fee — roles/lawyer.js › bar) ──
// One mock hearing in 2B on the same courtroom kit: Judge Feldman, a witness with three lines, a mock client beside her.
// She objects on the one that doesn't hold up = passed (the exam on her record, then the clerk's licence step in the
// lobby, as the picked rounds did). Objected on a fine line / let the bad one go = not this time (tomorrow: one try a day).
// The case is seeded by the day (LW.force.bar names one). No courthouse kit = the picked rounds, as before.
export const BAR = { live: false, result: null, stats: { booked: 0, passed: 0, failed: 0 } };
EXAMS.bar = {
    async book(rt, r, o) {
        const C = ctx.civic && ctx.civic.courts, B = r.bar;
        const day = R.dayKeyOf(now()), dice = R.rng([...day].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11));
        const mc = B.cases.find(x => x.id === LW.force.bar) || B.cases[Math.floor(dice() * B.cases.length)];
        const fallback = async () => { const ok = await pickedExam(rt, r, o); if (!ok) { await rt.say(`📝 ${r.examName}`, r.examLines.fail, o); return false; } S().exams[r.exam || r.id] = { at: now(), ready: now() + (r.licenceWait || 0) * 864e5 }; return deskDebug.licence(rt, r, o, S().exams[r.exam || r.id]); };
        if (!C || !C.addCase) return fallback();
        BAR.stats.booked++;
        await rt.say(`📝 ${r.examName}`, r.examLines.bar, o && o.person ? { person: o.person, emoji: r.icon, color: r.color } : { emoji: "📝", color: r.color });
        const call = { id: mc.id, name: mc.name, who: B.client.who, stage: { cast: B.client.cast, colors: B.client.colors, lulu: { well: "point", okay: "gab", bad: "shrug" } },
            witness: { who: mc.witness.who, cast: mc.witness.cast, colors: mc.witness.colors, says: mc.says } };
        const ex = Object.assign({}, B, mc);
        BAR.live = true; BAR.result = null;
        const def = C.addCase(caseDef(call, null, dice, (v, qs) => { BAR.live = false; BAR.result = { pass: v === "well", qs, case: mc.id, role: r.id }; }, "", ex));
        try { const p = C.progress(def); p.n = 0; p.day = ""; } catch (e) { /* */ }
        let ok = false;
        try { const M = await import("../places/courts.js"); ok = await M.sitIn(def, () => !!(ctx.civic && ctx.civic.enter && ctx.civic.enter("court"))); } catch (e) { console.error("[careers] bar exam", e); }
        if (!ok) { BAR.live = false; return fallback(); }
        return false;
    },
};
/** Back in the lobby after the mock hearing: on her record + the licence step (passed), or the clerk's "tomorrow". */
async function barResult() {
    const res = BAR.result, rt = current();
    if (!res || !rt || ctx.state !== "interior") return;
    BAR.result = null;
    const r = LAWYER, s = S(), h = rt.hots && rt.hots.find(x => x.id === r.home.hot), EXO = { person: h && h.who ? rt.byId[h.who] || null : null, emoji: r.icon, color: r.color };
    K.log.push({ ev: "exam", role: r.id, right: res.pass ? 3 : 0, pass: res.pass, at: now(), bar: res.case });
    if (!res.pass) { BAR.stats.failed++; await rt.say(`📝 ${r.examName}`, r.examLines.fail, EXO); return; }
    BAR.stats.passed++;
    s.exams[r.exam || r.id] = { at: now(), ready: now() + (r.licenceWait || 0) * 864e5 };
    await deskDebug.licence(rt, r, EXO, s.exams[r.exam || r.id]);
}
on("interior:enter", e => { if (e && e.id === "courthouse" && BAR.result) setTimeout(() => barResult().catch(er => console.error("[careers] bar", er)), 700); });
on("state", e => { if (e && e.from === "placesHearing" && BAR.live) BAR.live = false; });

export const lawDebug = { LW, BAR, verdictOf, caseDef, settle };
on("run:start", () => { LW.active = LW.pending = false; });      // (taken home out of the hearing: it isn't waiting for her in tomorrow's court)
