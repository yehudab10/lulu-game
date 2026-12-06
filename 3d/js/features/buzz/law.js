// features/buzz/law.js — 🚓 THE LAW'S SIDE (law's own flow: the stop, the arrest, the cell, the court — nothing new built):
//   • DUI STOPS: driving impaired (not on ⚡ AUTO), on the highway, out of any chase / activity → every DUI.every s a chance
//     of a stop: ctx.law.stop() pulls her over with the breath-test beat → DRIVING UNDER THE INFLUENCE → booked → court
//     (its weight + lines in law/data.js; fight it like any other charge). Pulled over for anything else while impaired:
//     the cop smells it — DUI goes on the sheet too.
//   • POSSESSION: carrying "Zoom" at a stop → searched (POSS.search; a DUI stop always) → the pills are gone + the charge.
//   • JFK: carrying them through the BEEP-O-MATIC (features/airport's scanner, `airport:scanned` — nothing of it edited) →
//     Rex sits down → arrested on the kerb.
import { ctx, on, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { DUI, POSS, LINES, CHARGES } from "./data.js";
import { S, live, impaired, auto, note, BZ } from "./index.js";

const rand = (a, b) => a + Math.random() * (b - a);
const LW = { t: DUI.first, stopping: false, impairedAtStop: false, airport: false };
export const lawDebug = LW;

on("boot", () => {
    try { if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(CHARGES.zoom); } catch (e) { console.warn("[buzz] charge", e); }
});

/** Can a DUI stop happen right now? → "" or why not. */
export function duiBlocked() {
    if (!live()) return "off";
    if (!impaired()) return "sober";
    if (auto()) return "auto";
    if (ctx.state !== "playing" || (ctx.foot && ctx.foot.active)) return "notDriving";
    if (!ctx.law || !ctx.law.stop || !ctx.enabled("law")) return "noLaw";
    if (ctx.town && ctx.town.active) return "town";
    if (ctx.region && ctx.region.abroad) return "abroad";
    if (ctx.law.chasing || ctx.law.fugitive) return "chase";
    if (ctx.engaged && ctx.engaged()) return "busy";
    if (ctx.G && (ctx.G.mode === "party" || ctx.G.mode === "dina")) return "party";
    return "";
}
/** Pull her over for DUI now (tests call it; the timer below does it now and then). → bool */
export function duiStop() {
    if (duiBlocked()) return false;
    const beat = LINES.beat.slice();
    if (S.pills > 0) beat.push(...LINES.searched);
    LW.stopping = true;
    note("duiStop", {});
    const ok = ctx.law.stop({ reason: DUI.charge, charges: [DUI.charge], beat });
    if (!ok) LW.stopping = false;
    return ok;
}
hook("update", dt => {
    if (duiBlocked()) { if (!impaired()) LW.t = DUI.first; return; }
    if ((LW.t -= dt) > 0) return;
    LW.t = rand(DUI.every[0], DUI.every[1]);
    if (BZ.force.dui === false) return;
    if (BZ.force.dui === true || Math.random() < DUI.chance) duiStop();
});

// any stop: impaired → DUI on the sheet; carrying → searched
on("state", e => {
    if (!e) return;
    if (e.to === "lawBust") { LW.impairedAtStop = live() && impaired() > 0 && !auto(); return; }
    if (e.from === "lawBust" && e.to === "lawArrest" && e.data && Array.isArray(e.data.charges) && e.data.charges.length) {
        const ch = e.data.charges;
        if (LW.impairedAtStop && !ch.includes(DUI.charge)) ch.push(DUI.charge);
        if (S.poss && !ch.includes(POSS.charge)) ch.push(POSS.charge);
        S.poss = false; saveSoon();
        LW.impairedAtStop = false; LW.stopping = false;
    }
    // let off at the window with the pills found: the search still counts — booked for possession
    if (e.from === "lawBust" && e.to !== "lawArrest" && S.poss) {
        S.poss = false; saveSoon();
        LW.stopping = false;
        note("possession", { at: "stop" });
        if (ctx.law && ctx.law.arrest) ctx.law.arrest([POSS.charge]);
    }
    if (e.from === "lawBust" && e.to !== "lawArrest") { LW.impairedAtStop = false; LW.stopping = false; }
});
on("law:bust", () => {
    if (!live() || S.pills <= 0) return;
    if (LW.stopping || BZ.force.search === true || (BZ.force.search !== false && Math.random() < POSS.search)) {
        S.pills = 0; S.fake = false; S.poss = true; saveSoon();
        note("searched", {});
    }
});

// ✈️ JFK's scanner (features/airport's BEEP-O-MATIC — its event; abroad's security step listens to the same one)
on("airport:scanned", () => {
    if (!live() || S.pills <= 0) return;
    S.pills = 0; S.fake = false; saveSoon();
    LW.airport = true;
    note("possession", { at: "airport" });
    const rt = current();
    try {
        if (rt && !rt.disposed) {
            if (rt.lulu) rt.bubble(LINES.airport, rt.lulu.obj, 3.2);
            rt.wait(1.6).then(() => { if (!rt.disposed) rt.leave(); });
        }
    } catch (e) { console.error("[buzz] airport", e); }
});
// the arrest happens on the kerb, once she's out of the terminal (the airport's own pattern)
on("state", e => {
    if (!LW.airport || !e || e.from !== "interior" || e.to === "interior") return;
    LW.airport = false;
    setTimeout(() => {
        try {
            const p = ctx.foot && ctx.foot.active && ctx.foot.pos;
            if (ctx.law && ctx.law.arrest) ctx.law.arrest([POSS.airport], p ? { onFoot: true, x: p.x, z: p.z, h: ctx.car ? ctx.car.h : 0 } : {});
        } catch (err) { console.error("[buzz] airport arrest", err); }
    }, 0);
});
