// ─────────────────────────────────────────────────────────────────────────
//  features/feds — 🕴️ FEDERAL AGENTS, AND A STATE LINE YOU CAN CROSS (ci/feds; the owner, 2026-12-24: "incorporate maybe federal agents … for more
//  serious crimes or cross-state crimes, depending on the agency, with a different aspect to it"). Plan: 3d/docs/next/ci-feds.md.
//    data.js every word + number · rules.js the case file (pure) · state.js her save, the clock · stateline.js the place · handoff.js the locals stop there
//    crossing.js what goes over the line with her · lineoffice.js THE LINE OFFICE's director: graycar.js the car, agents.js Lyne and Dott on foot, box.js the box
//    on the highway + the calm window · marshals.js Marshal Dooley, already at her counter, eating · audit.js Revenue & Regret's table on her sidewalk · board.js the string board in 📱
//  ctx.feds = { on, state ("NY" | "NJ" | ""), file (a copy), fact(k, what, w), debug } · events feds:cross { from, to, serious, … } · feds:stage { stage, how }
//  Nothing here pays a coin. Nothing in Dina's mode, on Shabbos / Yom Tov, abroad, in a group (the line itself works there). `?feds=0` off.
// ─────────────────────────────────────────────────────────────────────────
import { ctx } from "../../core/ctx.js";
import { SWITCH } from "./data.js";
import * as R from "./rules.js";
import { S, FORCE, LOG, live, stateNow } from "./state.js";
import { lineDebug } from "./stateline.js";
import { handDebug } from "./handoff.js";
import { crossDebug, fact } from "./crossing.js";
import { officeDebug } from "./lineoffice.js";
import { marshalDebug } from "./marshals.js";
import { auditDebug } from "./audit.js";
import { boardSvg, render } from "./board.js";

ctx.feds = {
    get on() { return live(); },
    get state() { return stateNow(); },
    /** The two officers walking up to her window at the state line: [{ x, z, h }] (law › partyOut shows them to a friend in her group). */
    get officers() { const s = handDebug.H && handDebug.H.scene; return s ? [s.a, s.b].filter(Boolean).map(q => ({ x: q.obj.position.x, z: q.obj.position.z, h: q.obj.rotation.y })) : []; },
    get file() { return JSON.parse(JSON.stringify(S)); },
    /** Another feature saw her do something that crossed a line: fact("load", "A truck of pickles", 2). → bool */
    fact: (k, what, w = 1, o = {}) => live() && !!fact(k, what, w, o),
    debug: { S, R, FORCE, LOG, SWITCH, line: lineDebug, hand: handDebug, cross: crossDebug, office: officeDebug, marshal: marshalDebug, audit: auditDebug, board: { svg: boardSvg, render }, reset() { Object.assign(S, R.blank()); Object.assign(marshalDebug.M, R.blankM()); Object.assign(auditDebug.A, R.blankA()); LOG.length = 0; } },
};
