// features/robbery/cage.js — 🎰 L5b: THE CASINO CAGE (Resorts Whirled by JFK — features/casino's room; nothing of casino's
// is touched: on `interior:enter` "casino" a second ✋ goes at the cage's side door, and one at the cage's window for the
// chips). The top job:
//   👀 case it     count night (ONE night a week, seeded — rules.js › countNight) after midnight the cage is fat; any other
//                  time it holds the change for the slots — and who's watching (the casino keeps her photo: CAGE.forget)
//   🤫 the cart    through the side door while the count cart rolls · 🗣️ "Gaming Commission" (a bluff) ·
//   🃏 Feivel      the count clerk owes the Don — a family MEMBER only (careers' family), he takes his cut
// Wrong → SECURITY: two men in blazers walk her out with nothing, into the cops' arms (fast). Right → HOT, and the eye in the
// sky may have her face (a warrant). 🎰 Chips for the hot money at the window: the house edge — if the eye looks away.
import { ctx, on, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { saveSoon, wallet } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { CAGE, SWITCH, LINES } from "./data.js";
import * as R from "./rules.js";
import { S, RB, ENTRIES, live, free, pick, fill, record, riskNow, rollWrong, copOutside, hourNow, seize, log } from "./index.js";
import { alertOf, caseDone, oddsLine } from "./careful.js";
import { kidsHere } from "./till.js";

const KEY = "cage@jfk";
// (casino/room.js › CAGE = { x: −8.6, z: 0 }: the casino's own ✋ "💵 The cage" is at x + 1.3 — the side door is beside it)
const DOOR = { x: -7.4, z: 1.7 }, WIN = { x: -7.3, z: -1.2 };
let clockFn = () => new Date();
import("../storefronts/hours.js").then(m => { clockFn = () => m.clock(); }).catch(() => {});
const dnNow = () => (RB.force.day != null ? RB.force.day : R.dayNum(clockFn().getTime()));
/** What's in the cage now (count night: fat). */
export const cageHere = () => { const h = hourNow(); return R.cageNow(dnNow(), h == null ? 12 : h, S.cageDay != null ? S.cageDay : null); };
const alert = () => alertOf(KEY, CAGE.forget);
const member = () => { try { return !!(ctx.careers && ctx.careers.family && ctx.careers.family.member()); } catch (e) { return false; } };

on("interior:enter", ({ id } = {}) => {
    if (id !== "casino" || !live() || SWITCH.cage === false) return;
    const rt = current();
    if (!rt) return;
    const go = () => { if (!rt.disposed && rt.def.id === id) dress(rt); };
    if (rt.ready) go(); else { let n = 0; const iv = setInterval(() => { if (rt.disposed || ++n > 400) return clearInterval(iv); if (rt.ready) { clearInterval(iv); go(); } }, 50); }
});
function dress(rt) {
    if (rt.data.robCage) return;
    rt.data.robCage = true;
    rt.hot({ id: "robCage", x: DOOR.x, z: DOOR.z, r: 0.8, who: "cage", label: () => (live() ? CAGE.btn : null), enabled: () => free() && !RB.job,
        action: () => { menu(rt).catch(e => console.error("[robbery] cage", e)); } });
    rt.hot({ id: "robChips", x: WIN.x, z: WIN.z, r: 0.7, who: "cage", label: () => (live() && SWITCH.chips !== false && S.hot > 0 ? fill(CAGE.chips.row, { n: S.hot, back: R.washed(S.hot, CAGE.chips.rate) }) : null),
        enabled: () => free() && !RB.job && S.hot > 0, action: () => { chips(rt).catch(e => console.error("[robbery] chips", e)); } });
    // (the casino remembers: a guard's line when she walks in)
    if (alert() > 0.2) rt.wait(2.4).then(() => { const k = rt.byId.cage; if (!rt.disposed && k) rt.bubble(pick(CAGE.watched), k.p.obj, 3); });
}
const frame = (rt, secs = 6) => { const k = rt.byId.cage; if (k) rt.useShot = { t: secs, u: { obj: k.p.obj } }; };

/** → "case" | "kid" | "nofeivel" | "ok" | "ok-seen" | "security" | "" */
export async function menu(rt) {
    const k = rt.byId.cage, kp = k ? k.p : null;
    frame(rt, 3);
    const more = ENTRIES.cage.filter(e => e.label());
    const i = RB.force.menu != null ? RB.force.menu : await rt.choose("🎰 The cage", "", [...CAGE.opts.slice(0, 4), ...more.map(e => e.label()), CAGE.opts[4]], { person: kp });
    if (rt.disposed || i < 0 || i === 4 + more.length) return "";
    if (i === 0) {
        const n = cageHere();
        rt.bubble(pick(n >= CAGE.fat[0] ? CAGE.fatL : CAGE.thinL), rt.lulu.obj, 3.2);
        log("cageCase", { n, alert: Math.round(alert() * 100) / 100 });
        await rt.wait(3.3);
        caseDone(KEY);
        if (!rt.disposed) rt.bubble(pick(alert() > 0.2 ? CAGE.watched : CAGE.calm), rt.lulu.obj, 3);
        await rt.wait(3.1);
        if (!rt.disposed) rt.bubble(oddsLine(riskNow(CAGE.sneak + Math.max(0, alert() - alertOf(KEY)), KEY, Math.min(4, rt.people.length - 1))), rt.lulu.obj, 3);
        return "case";
    }
    if (kidsHere(rt)) { rt.bubble(pick(LINES.notKid), rt.lulu.obj, 2.6); return "kid"; }
    if (i > 3) return viaEntry(rt, more[i - 4]);
    const way = ["sneak", "talk", "inside"][i - 1];
    if (way === "inside" && !member()) { rt.bubble(pick(CAGE.noFeivel), rt.lulu.obj, 2.8); return "nofeivel"; }
    RB.job = { place: "cage", way: "cage", t: Date.now() }; rt.onGone(() => { RB.job = null; });
    frame(rt, 9);
    try {
        const n = cageHere();
        const base = CAGE[way] + Math.max(0, alert() - alertOf(KEY));      // (the casino's slower forgetting)
        const p = riskNow(base, KEY, Math.min(4, rt.people.length - 1)), wrong = rollWrong(p);
        log("cageTry", { way, n, p: Math.round(p * 100) / 100, wrong });
        rt.bubble(pick(way === "sneak" ? CAGE.sneakHer : way === "talk" ? CAGE.talkHer : CAGE.insideHer), rt.lulu.obj, 2.8);
        if (rt.lulu.act) rt.lulu.act(way === "talk" ? "give" : "reach");
        await rt.wait(2.6);
        if (rt.disposed) return "";
        S.cageDay = dnNow(); saveSoon();
        if (wrong) {
            if (kp) rt.bubble(pick(way === "talk" ? CAGE.talkNo : CAGE.seen), kp.obj, 2.8, { own: true });
            rumble(0.6, 0.8, 300, true);
            record({ place: KEY, way: "cage", take: 0, till: true, seen: true, charge: CAGE.charge, witnesses: ["cage"] });
            await rt.wait(2.4);
            if (rt.disposed) return "security";
            rt.bubble(pick(CAGE.walked), rt.lulu.obj, 3);
            await rt.wait(2.2);
            copOutside([CAGE.charge], { fast: true });
            if (!rt.disposed) rt.leave();
            return "security";
        }
        const take = way === "inside" ? Math.round(n * (1 - CAGE.feivel)) : n;
        const eye = RB.force.eye != null ? !!RB.force.eye : Math.random() < CAGE.eye;
        const got = record({ place: KEY, way: "cage", take, till: true, seen: eye, charge: CAGE.charge, witnesses: eye ? ["cage"] : [] });
        rt.bubble(fill(pick(CAGE.ok), { n: got }), rt.lulu.obj, 2.8);
        H.toast(`🔥 +${got} hot money`, "gold", { prio: 3, key: "robHot" });
        if (eye) { await rt.wait(3); if (!rt.disposed) rt.bubble(pick(CAGE.eyeL), rt.lulu.obj, 2.8); }
        return eye ? "ok-seen" : "ok";
    } finally { RB.job = null; }
}

/** 🚪 In another feature's way (index.js › ENTRIES): its act, then this job's own roll, record and cops. */
export async function viaEntry(rt, E) {
    const n = cageHere();
    RB.job = { place: "cage", way: "cage", via: E.id, t: Date.now() }; rt.onGone(() => { RB.job = null; });
    frame(rt, 12);
    try {
        const A = await E.approach(rt, { n, fat: n >= CAGE.fat[0] });
        if (!A || rt.disposed) return "";
        const p = riskNow(A.base + Math.max(0, alert() - alertOf(KEY)), KEY), wrong = rollWrong(p);
        log("cageTry", { way: E.id, n, p: Math.round(p * 100) / 100, wrong });
        S.cageDay = dnNow(); saveSoon();
        if (wrong) {
            rumble(0.6, 0.8, 300, true);
            record({ place: KEY, way: "cage", take: 0, till: true, seen: true, charge: CAGE.charge, witnesses: ["cage"] });
            const more = (await A.wrong()) || [];
            if (more.length && ctx.law && ctx.law.addWanted) try { ctx.law.addWanted(more); } catch (e) { /* */ }
            copOutside([CAGE.charge, ...more], { fast: true });
            if (!rt.disposed) { rt.bubble(pick(CAGE.walked), rt.lulu.obj, 3); await rt.wait(1.8); }
            if (!rt.disposed) rt.leave();
            return "security";
        }
        const whole = Math.round(n * (A.share || 1)), take = Math.round(whole * (1 - (A.cut || 0)));
        const eye = RB.force.eye != null ? !!RB.force.eye : Math.random() < A.eye;
        const got = record({ place: KEY, way: "cage", take, till: true, seen: eye, charge: CAGE.charge, witnesses: eye ? ["cage"] : [] });
        H.toast(`🔥 +${got} hot money`, "gold", { prio: 3, key: "robHot" });
        await A.right(got, whole - take);
        if (eye && !rt.disposed) rt.bubble(pick(CAGE.eyeL), rt.lulu.obj, 2.8);
        return eye ? "ok-seen" : "ok";
    } finally { RB.job = null; }
}

/** 🎰 the hot purse into chips and out again (the house edge) — or the eye in the sky calls it in (seized + a warrant). */
export async function chips(rt) {
    const k = rt.byId.cage, kp = k ? k.p : null, n = S.hot | 0;
    if (n <= 0) return "";
    frame(rt, 5);
    const caught = RB.force.roll != null ? !!RB.force.roll : Math.random() < CAGE.chips.eye + 0.05 * (ctx.rob ? ctx.rob.status() : 0);
    log("chips", { n, caught });
    if (caught) {
        if (kp) rt.bubble(pick(CAGE.chips.no), kp.obj, 3, { own: true });
        seize("chips");
        try { if (ctx.law && ctx.law.addWanted) ctx.law.addWanted([CAGE.chips.charge]); } catch (e) { /* */ }
        return "seized";
    }
    const back = R.washed(n, CAGE.chips.rate);
    S.hot = 0; S.washed += n; saveSoon();
    if (back > 0) wallet.add(back);
    if (kp) rt.bubble(pick(CAGE.chips.ok), kp.obj, 3);
    H.toast(`🎰 +${back} 💰 clean`, "gold", { prio: 3, key: "robWash" });
    emit("rob:wash", { n, back, who: "casino" });
    return "ok";
}

export const cageDebug = { menu, chips, cageHere, KEY, DOOR, WIN };
on("boot", () => {
    if (!ctx.rob) return;
    ctx.rob.debug.cage = cageDebug;
    /** The day number now, and in how many days the next count night is (0 = tonight, still to come or on now). */
    ctx.rob.today = dnNow;
    ctx.rob.countIn = () => { const d = dnNow(); for (let k = 0; k < 15; k++) if (R.countNight(d + k) && S.cageDay !== d + k) return k; return null; };
});
