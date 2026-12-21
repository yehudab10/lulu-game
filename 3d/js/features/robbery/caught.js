// features/robbery/caught.js — 🚓 CAUGHT IS A SCENE SHE PLAYS, not only a bill (L2). When the cop on the beat gets his hand
// on her shoulder after one of her jobs (foot's chase, through ctx.foot.onCaught — he holds still while she decides):
//   🏃 twist free and run   it may work (he's shaken off a moment, the chase is back on) — or it's RESISTING on the sheet
//   🍩 the kugel fund       underworld's crooked cop, if he's the one (ctx.underworld.bustOffer — his price, his sting);
//                           an honest cop adds BRIBING AN OFFICER
//   🗣️ talk                 he may take the hot money "as evidence" and let her go — or "tell it to the judge"
//   🙌 go quietly           the arrest, booking, court (law's own flow)
// Only for HER jobs' charges (robbery's + the break-in's BURGLARY); any other foot arrest is law's as always.
import { ctx, on, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { CAUGHT, WAYS, POCKET, ENVELOPE, CON, BREAKIN, SWITCH } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, pick, status, seize, rollWrong, log } from "./index.js";

const MINE = new Set([...Object.values(WAYS).map(w => w.charge), POCKET.charge, ENVELOPE.charge, CON.charge, BREAKIN.charge]);
export const mine = charges => Array.isArray(charges) && charges.some(c => MINE.has(c));

const copSay = (ch, t, sec = 2.6) => { try { if (ctx.foot && ctx.foot.say && ch && ch.p) ctx.foot.say(ch.p.obj, t, sec, { cls: "cop" }); } catch (e) { /* */ } };
const herSay = (t, sec = 2.4) => { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, sec); } catch (e) { /* */ } };
const wait = s => new Promise(res => setTimeout(res, s * 1000 / Math.max(0.05, (ctx.timeScale || 1))));
async function choose(title, opts) {
    if (RB.force.caught != null) return RB.force.caught;
    try { const D = await import("../../core/dialog.js"); return await D.choose(title, "", opts); } catch (e) { return 3; }
}

/** The scene. → { to: "arrest" | "run" | "free", charges?, line?, secs? } */
export async function scene(charges, ch) {
    const st = status();
    try { if (ctx.talkcam && ctx.talkcam.beat && ch && ch.p) ctx.talkcam.beat({ spot: true, get x() { return ch.p.obj.position.x; }, get z() { return ch.p.obj.position.z; }, hh: 1.7, face: () => {} }, 3); } catch (e) { /* no talkcam */ }
    copSay(ch, pick(CAUGHT.cop), 2.4);
    await wait(0.9);
    const i = await choose("🚓 " + ((ch && ch.name) || "The officer"), CAUGHT.opts);
    log("caughtPick", { i, st });
    emit("rob:caught", { pick: ["run", "bribe", "talk", "quiet"][i] || "quiet", charges });
    if (i === 0) {
        if (rollWrong(1 - R.caughtChance("run", st)) === false) { herSay(pick(CAUGHT.runOk), 1.8); log("caughtRun", { ok: true }); return { to: "run", secs: CAUGHT.runSecs }; }
        copSay(ch, pick(CAUGHT.runNo), 2.4); await wait(1.4);
        log("caughtRun", { ok: false });
        return { to: "arrest", charges: [CAUGHT.runCharge, ...charges.filter(c => c !== CAUGHT.runCharge)] };
    }
    if (i === 1) {
        const deal = ctx.underworld && ctx.underworld.bustOffer ? ctx.underworld.bustOffer({ reason: charges[0] }) : null;
        if (!deal) {
            copSay(ch, pick(CAUGHT.honest), 2.8); await wait(1.6);
            log("caughtBribe", { deal: false });
            const bribe = (ctx.underworld && ctx.underworld.COP && ctx.underworld.COP.charge) || "BRIBING AN OFFICER (KUGEL FUND)";
            return { to: "arrest", charges: [...charges, bribe] };
        }
        // he IS the crooked one: his own pitch, his price (and maybe his sting)
        copSay(ch, deal.pitch && deal.pitch[0] ? deal.pitch[0][1] : "The kugel fund accepts donations.", 2.8);
        await wait(1.2);
        const j = await choose("🍩 " + (deal.name || "The officer"), deal.options);
        const r = deal.answer(j);
        log("caughtBribe", { deal: true, outcome: r && r.outcome });
        if (r && r.lines && r.lines.length) copSay(ch, (r.lines[0] && r.lines[0][1]) || String(r.lines[0]), 2.6);
        await wait(1.2);
        if (r && r.outcome === "free") return { to: "free", line: "“Never saw you.” 🍩" };
        return { to: "arrest", charges: r && r.charges ? [...charges, ...r.charges.filter(c => !charges.includes(c))] : charges };
    }
    if (i === 2) {
        herSay(pick(CAUGHT.talkHer), 2.6); await wait(2.2);
        if (rollWrong(1 - R.caughtChance("talk", st)) === false) {
            copSay(ch, pick(CAUGHT.talkOk), 3);
            const n = seize("talk");
            log("caughtTalk", { ok: true, seized: n });
            await wait(1.6);
            return { to: "free", line: "He walks off with her hot money. 😮‍💨" };
        }
        copSay(ch, pick(CAUGHT.talkNo), 2.4); await wait(1.4);
        log("caughtTalk", { ok: false });
        return { to: "arrest", charges };
    }
    herSay(pick(CAUGHT.quiet), 2.4); await wait(1.2);
    return { to: "arrest", charges };
}

on("boot", () => {
    if (!ctx.foot || !ctx.foot.onCaught) return;
    ctx.foot.onCaught((charges, ch) => {
        if (!live() || SWITCH.caught === false || !mine(charges) || RB.caughtBusy) return null;
        RB.caughtBusy = true;
        return scene(charges, ch).catch(e => { console.error("[robbery] caught", e); return { to: "arrest", charges }; }).finally(() => { RB.caughtBusy = false; });
    });
});
on("title", () => { RB.caughtBusy = false; });

export const caughtDebug = { scene, mine, MINE };
