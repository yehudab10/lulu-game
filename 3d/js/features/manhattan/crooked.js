// features/manhattan/crooked.js — RULE 14 AT THE TOLL: every official road has a crooked one, and each can go wrong.
//   1. TAILGATE: a car ahead pays (a plaza car rolls through the middle lane now and then while she's coming up); its arm
//      stays up a moment after it — follow close and she's through. The plaza camera reads her plate most of the time:
//      a toll-evasion notice by mail (City Hall's ledger, TOLL.mailFine × the toll) + the booth remembers the car.
//   2. A "BORROWED" EASY-PEASY PASS (ctx.manhattan.pass.give("borrowed") — sources are other features', e.g. ci/finance):
//      the outer lane reads it rolling, no stop. Until the owner reports it: then the lane flashes, the collector calls it
//      in (the law's call-in: a cruiser comes looking for the car) and the pass is gone. Her OWN pass (give("own")) just
//      works — and still pays (its price on City Hall's ledger, by mail, like a real tag).
//   3. TALK YOUR WAY THROUGH: stopped at a booth, arm down, unpaid — honk: Lulu tries a line. Sometimes it works; when it
//      doesn't, the booth remembers the plate, and after two marks nobody listens.
//   4. RUN THE ARM (toll.js): it snaps up — the camera flashes, the booth calls it in, the ledger gets the notice.
// Nothing here pays her: every road ends at the price or worse (golden rule 5).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { models, ensureModels } from "../../models.js";
import { MOUTH, TOLL } from "./data.js";
import { mouthAt } from "./mouth.js";
import { sayAt } from "../world/places.js";

const P = MOUTH.plaza, RD = MOUTH.road.d;
export const CR = store("manhattan", { v: 1, marks: 0, pass: "", passUses: 0, notices: 0, talks: 0, talked: 0 });
export const CROOK = { npc: null, nextNpc: 0, rnd: Math.random, force: { caught: null, talk: null, report: null, known: null } };
const roll = (p, f) => (f != null ? !!f : CROOK.rnd() < p);
const pick = a => a[Math.floor(CROOK.rnd() * a.length)];
const LN = {
    caught: ["The camera got your plate, sweetheart. The Dead Battery sends its regards. By mail.", "Smile! You're on Toll Camera. The envelope's on its way."],
    luckyTail: ["*the arm drops a half-second behind her bumper* …Nobody saw. Probably."],
    talk: ["My aunt's in the hospital!", "I'm a reporter! For the… Shmooze!", "I'm Marv's cousin! …You're Marv? Hi, cousin!", "I left my wallet in my other car. This IS my other car."],
    talkYes: ["…Fine. Go. Tell your aunt I said feel better.", "Ugh. Go. Before I change my mind. I changed it. Go anyway."],
    talkNo: ["Nice try. I'm writing your plate down, sweetheart.", "Everybody's got an aunt. Eight coins."],
    talkKnown: ["Oh, it's YOU. The aunt's still sick? Eight coins.", "I know this car. I dream about this car. Eight coins."],
    passOk: ["*beep* — the Easy-Peasy lane lights green."],
    passBad: ["*BZZZT* — the Easy-Peasy lane flashes red. \"That pass was reported, hon. I'm calling it in.\"", "*BZZZT* \"Stolen tag! Marv, get the phone!\""],
};
/** Book a toll-evasion notice by mail on City Hall's ledger (+ the booth remembers the car). */
export function mailNotice(where) {
    // (no hard limits — the world answers: each notice costs more than the last, and from the second time on the booth
    //  phones it in and a cruiser comes looking — golden rule 14 › No hard limits either)
    const fine = Math.round(TOLL.price * TOLL.mailFine * (1 + 0.5 * CR.notices));
    CR.marks++; CR.notices++;
    const T = ctx.cityhall && ctx.cityhall.tax;
    if (T && T.addLine) T.addLine("fine", `📬 Toll evasion — ${where} (plaza camera)`, fine);
    if (CR.notices >= 2) callIn(`📞 The ${where} toll called it in again: that pink car. A cruiser is waiting past the tube.`);
    saveSoon();
    emit("manhattan:evade", { where, fine });
}
function callIn(msg) { try { if (ctx.law && ctx.law.callIn) ctx.law.callIn("toll evasion", { msg }); } catch (e) { /* the law's own rules */ } }

// ── the plaza car (tailgating needs a car to tail): a puppet that rolls up the middle lane, pays, drives into the tube ──
function npcCar(c, her) {
    const src = models.sedan;
    if (!src) { ensureModels(["sedan"]).catch(() => null); return null; }     // (next time: a real car, never a box)
    const obj = src.clone(true);
    const g = new THREE.Group(); g.add(obj); g.name = "MhPlazaCar";
    c.group.add(g);
    return { c, g, u: Math.max(22, her + 12) /* (ahead of her: it used to appear inside her car) */, v: 9, lane: 1, stop: 0, paid: false };
}
/** Each frame on the lap near a mouth (after toll.js). */
export function tickCrooked(dt, copies, shutNow) {
    const car = ctx.car;
    if (!car || (ctx.town && ctx.town.active)) { if (CROOK.npc) { CROOK.npc.g.parent && CROOK.npc.g.parent.remove(CROOK.npc.g); CROOK.npc = null; } return; }
    const at = mouthAt(car.s);
    const c = at && [...copies.values()].find(k => k.m.id === at.id && Math.abs(k.S + at.u * at.m.dir - car.s) < 1);
    // the plaza car: when she's coming up the slip / approach and the lanes are open
    if (c && !CROOK.npc && !shutNow() && at.u > -60 && at.u < 30 && performance.now() > CROOK.nextNpc) { CROOK.npc = npcCar(c, at.u); if (!CROOK.npc) CROOK.nextNpc = performance.now() + 1500; }
    const N = CROOK.npc;
    if (N) {
        const a = N.c.arms[N.lane];
        // (her car in front of it, or an arm that's up for HER: it waits behind, it doesn't drive through her)
        const mine = c === N.c, gap = mine ? at.u - N.u : 99, front = gap > -1 && gap < 7.5 && Math.abs((car.d - RD) * at.m.dir - P.lanes[N.lane]) < 2.6;
        if (front) N.v = 0;
        else if (!N.paid && N.u >= P.booths - 1) { N.stop += dt; N.v = 0; const hers = a.want === 1 && a.by !== "npc" && mine && at.u > P.u0 && at.u < P.arms + 6 && Math.abs((car.d - RD) * at.m.dir - P.lanes[N.lane]) < 2.6; if (N.stop > 2.2 && !hers) { N.paid = true; if (!a.broken) { a.want = 1; a.by = "npc"; a.closeAt = 0; a.asked = false; } N.v = 2; } }
        else N.v = Math.min(9, N.v + dt * 3);
        N.u += N.v * dt;
        if (N.paid && N.u > P.arms + 5.5 && a.by === "npc" && !a.closeAt) a.closeAt = performance.now() + 1400;
        const p = N.c.F.pt(N.u, RD + N.c.m.dir * P.lanes[N.lane], {});
        N.g.position.set(p.x, 0, p.z); N.g.rotation.y = p.h + (N.c.m.dir > 0 ? 0 : Math.PI);
        if (N.u > MOUTH.tube.u0 + 25 || !copies.has(N.c.m.id + ":" + N.c.S)) { if (N.g.parent) N.g.parent.remove(N.g); CROOK.npc = null; CROOK.nextNpc = performance.now() + 20000; }
    }
    if (!c || at.u < P.u0 || at.u > P.arms + 6) return;
    const off = (car.d - RD) * at.m.dir, i = P.lanes.findIndex(l => Math.abs(off - l) < 1.75);
    if (i < 0) return;
    const a = c.arms[i], who = c.m.id === "a" ? "Marv (toll)" : "Dolores (toll)", head = c.heads[Math.min(i, c.heads.length - 1)];
    if (shutNow()) return;
    const v = Math.hypot(car.vx, car.vz);
    // 2. the Easy-Peasy lane (the outer one): a pass reads rolling
    if (i === P.lanes.length - 1 && CR.pass && a.want === 0 && at.u > P.booths - 10 && at.u < P.arms - 0.5 && v < 9 && !a.read) {
        a.read = true; CR.passUses++;
        if (CR.pass === "borrowed" && roll(0.2, CROOK.force.report)) {
            CR.pass = ""; CR.marks++; saveSoon();
            sayAt(pick(LN.passBad), head, { who, cls: "angry" });
            callIn(`📞 ${who.split(" ")[0]} at the ${c.m.short} called in a reported Easy-Peasy pass — a pink car.`);
            emit("manhattan:toll", { id: c.m.id, how: "pass-reported" });
        } else {
            a.want = 1; a.by = "her"; a.closeAt = performance.now() + 30000;
            if (CR.pass === "own") { const T = ctx.cityhall && ctx.cityhall.tax; if (T && T.addLine) T.addLine("fee", `🛣️ Easy-Peasy — ${c.m.short}`, TOLL.price); }
            sayAt(pick(LN.passOk), head, { who: "Easy-Peasy" });
            emit("manhattan:toll", { id: c.m.id, how: "pass-" + CR.pass });
        }
        saveSoon();
        setTimeout(() => { a.read = false; }, 6000);
    }
    // 1. tailgating: through an arm that's up for somebody else
    if (a.want === 1 && a.by === "npc" && at.u > P.arms && at.u < P.arms + 2.5 && !a.tailed) {
        a.tailed = true; setTimeout(() => { a.tailed = false; }, 4000);
        if (roll(0.7, CROOK.force.caught)) { mailNotice(c.m.name); sayAt(pick(LN.caught), head, { who, cls: "angry" }); }
        else sayAt(pick(LN.luckyTail), head, { who: "" });
        emit("manhattan:toll", { id: c.m.id, how: "tailgate" });
    }
}
// 3. talking: a honk at a closed booth she hasn't paid at
on("honk", () => {
    const car = ctx.car;
    if (!car || (ctx.town && ctx.town.active) || !ctx.manhattan || !ctx.manhattan.on) return;
    const at = mouthAt(car.s);
    if (!at || at.u < P.booths - 7 || at.u > P.arms - 0.4 || Math.hypot(car.vx, car.vz) > 1.6) return;
    const copies = ctx.manhattan.debug.MOUTH_STATE.copies, c = [...copies.values()].find(k => k.m.id === at.id && Math.abs(k.S + at.u * at.m.dir - car.s) < 1);
    if (!c) return;
    const off = (car.d - RD) * at.m.dir, i = P.lanes.findIndex(l => Math.abs(off - l) < 1.75);
    if (i < 0 || i > c.heads.length - 1) return;
    const a = c.arms[i];
    if (a.want === 1 || a.talkT > performance.now()) return;
    a.talkT = performance.now() + 5000;
    const who = c.m.id === "a" ? "Marv (toll)" : "Dolores (toll)", head = c.heads[i];
    CR.talks++;
    try { if (ctx.banter && ctx.banter.say) ctx.banter.say(pick(LN.talk)); } catch (e) { /* none */ }
    setTimeout(() => {
        // (the booth knows her car: the more marks, the less a story works — never a hard "no")
        if (roll(Math.min(0.9, 0.3 * CR.marks), CROOK.force.known)) { sayAt(pick(LN.talkKnown), head, { who }); return; }
        if (roll(0.35, CROOK.force.talk)) { CR.talked++; a.want = 1; a.by = "talk"; a.closeAt = performance.now() + 30000; sayAt(pick(LN.talkYes), head, { who }); emit("manhattan:toll", { id: c.m.id, how: "talk" }); }
        else { CR.marks++; sayAt(pick(LN.talkNo), head, { who }); emit("manhattan:toll", { id: c.m.id, how: "talk-no" }); }
        saveSoon();
    }, 1100);
});
/** 4. after running an arm (toll.js): the notice + the call-in. */
export function ranArm(c, over = false) {
    mailNotice(c.m.name);
    callIn(`📞 The ${c.m.short} toll called it in: ${over ? "something white went OVER the arm" : "a pink car ran the arm"}.`);
}
export const passApi = {
    /** ci/finance etc.: hand her a pass — "own" (bought: still pays by mail) or "borrowed" (a crooked one). */
    give(kind) { if (kind !== "own" && kind !== "borrowed") return false; CR.pass = kind; saveSoon(); return true; },
    take() { CR.pass = ""; saveSoon(); },
    get has() { return CR.pass || null; },
    get marks() { return CR.marks; },
};
