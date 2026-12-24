// features/feds/lineoffice.js — 📏 THE LINE OFFICE, the director: once a second of play it moves the file's clock (rules.js › roll) and turns what comes next into something
// somebody says, a gray car, two people on the sidewalk, or three gray cars. Everything waits for a moment that fits; nothing happens while she's away.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { ensureModels, models } from "../../models.js";
import { OL, CAR } from "./data.js";
import * as R from "./rules.js";
import { S, FORCE, working, walking, onHighway, hunted, herPos, pick, note, roll, saveSoon, letter, looks } from "./state.js";
import { G, shoulder, tailTick, blink, dropAll, unpark } from "./graycar.js";
import { A, sendTwo, agentsTick, stage, dropTwo, visit } from "./agents.js";
import { marshalTick } from "./marshals.js";
import { auditTick, auditFrame, fold, Q } from "./audit.js";
import { B, start, clearRoad } from "./box.js";

export const D = { acc: 0, sign: null, signT: 0, fit: 0, save: 0 };
const signed = how => { D.sign = null; D.signT = 0; R.signed(S, roll); note("sign", { how, n: S.signs }); saveSoon(); emit("feds:sign", { how, n: S.signs }); };
/** One sign that somebody is asking about her, where she is now. The first by a neighbor or a gray car on the shoulder, then Ima. */
function sign(sec) {
    if (D.sign && !G.all.has(D.sign)) D.sign = null; if (D.sign) return; D.signT += sec;
    if (S.signs >= 1 && !(S.known & 2)) { if (D.signT < 4) return; S.known |= 2; letter("IMA", OL.ima, "👩", "#8E24AA"); return signed("ima"); }
    if (walking() && ctx.town && ctx.town.active && ctx.homes && ctx.homes.pedNear) {
        const p = herPos(), m = ctx.homes.pedNear(p.x, p.z, 9, q => q.look !== "kid" && q.type !== "mail"); if (m) { m.face(p.x, p.z, 4); m.say(pick(OL.neighbor), 4.2, "nice", true); return signed("neighbor"); }
    }
    if (onHighway() && ctx.car.speed > 12 && models.sedan) { const c = shoulder(CAR.ahead, () => { signed("car"); if (ctx.foot) ctx.foot.say(D.car.obj, pick(OL.munch), 2.6, { y: 2, edge: true }); }); if (c) D.sign = D.car = c; }
}
function second(sec) {
    if (!working()) { if (Q.set && !Q.busy) fold(); if (G.tail || G.kerb || A.two) { if (!ctx.dialogOpen) { dropAll(); dropTwo(); } } return; }
    if (!/^(playing|footRun|interior)$/.test(ctx.state || "") || B.on || ctx.dialogOpen) return;
    marshalTick(sec); auditTick(sec);
    if (!S.stage && !S.sure) return;
    const known = S.known, ev = R.roll(S, sec * FORCE.fast, { quiet: hunted() }, roll); if ((D.save += sec) > 12) { D.save = 0; saveSoon(); }
    if (ev === "cold") { if (known) letter("The Line Office", OL.cold, "📏"); dropAll(); dropTwo(); return stage("cold"); }
    if (ev === "tail" || ev === "visit") stage(ev);
    if (!S.stage || hunted()) return;
    if (S.stage === 1) { if (ev === "sign") sign(sec); return; }
    if (!A.two && S.stage !== 4) tailTick(sec);
    if (S.stage === 3 && walking() && ctx.town && ctx.town.active && !A.two && !A.busy) { D.fit += sec; if (D.fit > 4 && sendTwo()) D.fit = 0; } else if (S.stage !== 3) D.fit = 0;
    if (S.stage === 4 && ev === "plan" && onHighway() && ctx.car.speed > 14) start();
}
hook("prerender", dt => {
    if (ctx.paused) return; const d = Math.min(0.1, dt || 0.016);
    try { if (A.two) agentsTick(d); if (Q.set) auditFrame(d); if (G.all.size || G.kerb) blink(); if ((D.acc += d) >= 1) { D.acc -= 1; second(1); } } catch (e) { if (!D.err) { D.err = String(e && e.stack || e); console.error("[feds]", e); } }
});
on("cop:chase", e => { if (e && e.active) { dropTwo(); unpark(); } });
on("purpose:disguise", () => { if (S.stage) note("disguise"); });
on("boot", () => {
    try { if (ctx.fedprison && ctx.fedprison.tag) ctx.fedprison.tag(OL.court.key); if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(OL.court); } catch (e) { console.warn("[feds] charge", e); }
    if (S.stage) ensureModels(["npcMan", "npcWoman"]).catch(() => {});
});
export const officeDebug = { D, G, A, B, start, clearRoad, sendTwo, visit, second, sign, looks };
