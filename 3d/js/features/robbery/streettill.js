// features/robbery/streettill.js — 🛒 L5a: A STREET TILL — the makolet's counter at its door (shops/counter.js: Zissy in
// Lakewood, Yanky in Midwood). Nothing of shops' is touched: a second ✋ beside the keeper ("🧾 The makolet's till"), the
// same four ways as a room's till (till.js) on the street's dialog, the same TILL row maths (data.js › TILL.makolet).
// Only while the keeper is there (the shop is open — shops' own hours; shut on Shabbos like everything here).
import { ctx, on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { TILL, WAYS, LINES, SWITCH, HANDS } from "./data.js";
import { tone, noise } from "../interiors/fx.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, townId, record, riskNow, rollWrong, copOutside, tillHere, log } from "./index.js";
import { alertOf, caseDone, oddsLine } from "./careful.js";
import { kidNear, pocketDebug } from "./pocket.js";
import { linger, herSay, objSay, wait, choose, beat, faceTo } from "./kit.js";

const PLACE = "makolet", T = TILL[PLACE];
const lineOf = (k, def) => (T.lines && T.lines[k]) || def;
const NAMES = { lakewood: "Zissy", midwood: "Yanky" };
const keeper = () => (ctx.scene ? ctx.scene.getObjectByName("ShopKeeper_makolet") : null);
const onFoot = () => live() && free() && !RB.job && SWITCH.makolet !== false && !!ctx.town && !!ctx.town.active && ctx.state === "footRun" && !!ctx.foot && !!ctx.foot.pos && ctx.foot.phase === "walk";
let at = null, hand = null;      // hand: her hand is in the drawer (byHand)
export const makoletTill = {
    r: 0.8, short: "TILL", ambient: true, get first() { return !!hand; },
    pos() {
        if (hand) return hand.p;
        at = null;
        const sp = onFoot() && ctx.town.spot ? ctx.town.spot("makolet") : null, k = keeper();
        if (!sp || !k || !k.visible || sp.ux == null) return null;
        const p = { x: sp.x + sp.ux * 1.45 + sp.nx * 0.15, z: sp.z + sp.uz * 1.45 + sp.nz * 0.15 }, me = ctx.foot.pos;
        if (Math.hypot(p.x - me.x, p.z - me.z) > 2) return null;
        at = { p, k, sp };
        return p;
    },
    label() { return hand ? hand.label() : at ? "🧾 " + T.name[0].toUpperCase() + T.name.slice(1) : null; },
    act() { if (hand) return hand.take(); const a = at; if (a) menu(a).catch(e => console.error("[robbery] makolet", e)); },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(makoletTill); });

/** → "case" | "kid" | "ok" | "put-back" | "ran" | "called" | "bonk" | "" */
export async function menu(a) {
    if (RB.job || !live()) return "";
    const k = a.k, who = NAMES[townId()] || "The keeper", key = `${PLACE}@${townId() || "lakewood"}`;
    faceTo(k.position.x, k.position.z);
    beat(k.position.x, k.position.z, 1.62, 3.2);
    const i = await choose("🧾 " + who + "'s till", [LINES.caseBtn, WAYS.sneak.label, WAYS.talk.label, WAYS.stickup.label, "↩️ Not now"]);
    if (i < 0 || i === 4) return "";
    if (i === 0) {
        const n = tillHere(PLACE, key), alert = alertOf(key);
        caseDone(key);
        herSay(fill(pick(n >= 150 ? LINES.case.full : n >= 75 ? LINES.case.mid : LINES.case.thin), { till: Math.round(n / 5) * 5, who }), 3);
        await wait(3.2);
        herSay(fill(pick(alert > 0.15 ? lineOf("alert", LINES.case.alert) : lineOf("calm", LINES.case.calm)), { who }), 3);
        await wait(3.1);
        herSay(oddsLine(riskNow(WAYS.sneak.risk, key, 0)), 3);
        return "case";
    }
    if (kidNear(a.p.x, a.p.z) || pocketDebug.nearHoly(a.p.x, a.p.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: PLACE }); return "kid"; }
    const way = ["sneak", "talk", "stickup"][i - 1], W = WAYS[way];
    RB.job = { place: PLACE, way, t: Date.now() };
    try {
        const till = tillHere(PLACE, key), p = riskNow(W.risk, key, 0), wrong = rollWrong(p), take = R.takeOf(way, till);
        log("try", { place: key, way, till, p: Math.round(p * 100) / 100, wrong });
        const face = () => { try { k.rotation.y = Math.atan2(ctx.foot.pos.x - k.position.x, ctx.foot.pos.z - k.position.z); } catch (e) { /* */ } };
        if (way === "sneak") {
            objSay(k, fill(pick(lineOf("turned", ["{who} reaches up to the top shelf…", "{who} turns to stack the kugel pans…"])), { who }), 1.8);
            const G = await byHand(a, { p, take, till });
            if (G.how === "none") { herSay(pick(LINES.hands.none), 2); return ""; }
            if (G.how === "ok") { herSay(pick(LINES.sneak.ok), 2.2); return done(record({ place: key, way, take: G.take, till: true, seen: false, charge: W.charge }), G.take); }
            face(); objSay(k, pick(LINES.sneak.seen), 2.6); rumble(0.5, 0.7, 260, true);
            await wait(1);
            const c = await choose(who, ["↩️ Put it back", "🏃 Run for it"]);
            if (c !== 1) { objSay(k, pick(lineOf("putBack", ["…Good."])), 2.6); record({ place: key, way, take: 0, till: true, seen: true }); return "put-back"; }
            record({ place: key, way, take: G.take, till: true, seen: true, charge: W.charge });
            copOutside([W.charge]);
            return "ran";
        }
        if (way === "talk") {
            herSay(pick(LINES.talk.her), 3);
            await wait(2.6);
            if (!wrong) { objSay(k, pick(LINES.talk.ok), 2.8); await wait(1.4); return done(record({ place: key, way, take, till: true, seen: false, charge: W.charge }), take); }
            face(); objSay(k, pick(LINES.talk.seen), 3);
            record({ place: key, way, take: 0, till: true, seen: true, charge: W.charge });
            copOutside([W.charge]);
            return "called";
        }
        herSay(pick(LINES.stickup.her), 2.6);
        await wait(2.2);
        face();
        if (!wrong) {
            objSay(k, pick(LINES.stickup.ok), 3);
            await wait(1.6);
            const got = record({ place: key, way, take, till: true, seen: true, charge: W.charge });
            herSay(pick(LINES.stickup.always), 2.4);
            await wait(2.2);
            done(got, take);
            copOutside([W.charge], { late: true });
            return "ok";
        }
        objSay(k, pick(lineOf("bonkLine", ["A NOTE? At MY counter? *grabs a kugel pan*", "*reads it* …HA! *swings the kugel pan*"])), 2.6);
        await wait(1);
        herSay(pick(LINES.stickup.bonk), 1.6);
        rumble(0.9, 0.9, 320, true);
        try { if (ctx.foot && ctx.foot.stars) ctx.foot.stars(ctx.foot.obj); } catch (e) { /* */ }
        record({ place: key, way, take: 0, till: true, seen: true, charge: W.charge });
        copOutside([W.charge]);
        return "bonk";
    } finally { await linger(); RB.job = null; }
}
/** 🫳 Fistful by fistful, as in a room (tillplay.js › grab, the same HANDS sums): the keeper is at the top shelf and looks round now and then,
 *  with a word first. ✋ = one more; she walks off when it's enough. → { how: "ok" | "none" | "seen", n, take } */
async function byHand(a, { p, take, till }) {
    const HL = LINES.hands, k = a.k, was = k.rotation.y, away = was + Math.PI, me = () => ctx.foot && ctx.foot.pos;
    const toward = () => { const q = me(); return q ? Math.atan2(q.x - k.position.x, q.z - k.position.z) : was; };
    const h = hand = { p: a.p, n: 0, st: 0, idle: 0, state: "turn", over: "", cool: 0,
        label: () => (h.state === "peek" ? HL.wait : h.n ? `${HL.grab} · ${R.handTake(take, h.n, till)} so far` : HL.grab),
        take() {
            if (h.over || h.cool > 0 || h.state === "turn") return;
            h.cool = HANDS.cool; h.idle = 0; h.n++;
            if (h.state === "peek" || rollWrong(R.handRisk(p, h.n - 1))) { h.over = "seen"; return; }
            if (ctx.foot.pose) ctx.foot.pose(12, { secs: 0.4 });
            rumble(0.15, 0.25, 70, true); noise(0.09, 0.06, 2600); tone(900 + h.n * 90, 0.06, "triangle", 0.07);
            if (h.n >= HANDS.most) h.over = "ok";
        } };
    let next = 1.8, last = ctx.time; herSay(pick(HL.street), 2.4);
    try {
        while (!h.over) {
            await wait(0.05);
            const dt = Math.max(0, Math.min(0.2, ctx.time - last)), q = me(); last = ctx.time; h.st += dt; h.idle += dt; h.cool -= dt;
            if (!q || ctx.state !== "footRun" || !k.parent) { h.over = "none"; h.n = 0; break; }
            if (Math.hypot(q.x - a.p.x, q.z - a.p.z) > 1.7 || h.idle > 12) { h.over = h.n ? "ok" : "none"; break; }
            const to = h.state === "peek" ? toward() : away, d = Math.atan2(Math.sin(to - k.rotation.y), Math.cos(to - k.rotation.y));
            k.rotation.y += d * Math.min(1, dt * 10);
            if (h.state === "turn") { if (h.st > 0.7) { h.state = "work"; h.st = 0; } }
            else if (h.state === "work") { if (h.st > next) { h.state = "tell"; h.st = 0; objSay(k, pick(HL.tell), HANDS.tell + 0.3); tone(620, 0.08, "sine", 0.06); } }
            else if (h.state === "tell") { if (h.st > HANDS.tell) { h.state = "peek"; h.st = 0; herSay(pick(HL.innocent), 1.2); } }
            else if (h.st > HANDS.peek) { h.state = "work"; h.st = 0; next = HANDS.every[0] + Math.random() * (HANDS.every[1] - HANDS.every[0]); }
        }
    } finally { hand = null; if (h.over !== "seen") k.rotation.y = was; }
    log("grab", { place: PLACE, n: h.n, bust: h.over === "seen" });
    return { how: h.over, n: h.n, take: h.n ? R.handTake(take, h.n, till) : 0 };
}
function done(got, take) {
    if (take <= 0) { herSay(pick(LINES.after.empty), 2.6); return "ok"; }
    H.toast(`🔥 +${got} hot money`, "gold", { prio: 3, key: "robHot" });
    setTimeout(() => herSay(fill(pick(LINES.after.ok), { n: got }), 2.6), 2400);
    return "ok";
}

export const streetTillDebug = { makoletTill, menu, keeper, get hand() { return hand; } };
on("boot", () => { if (ctx.rob && ctx.rob.debug) ctx.rob.debug.makolet = streetTillDebug; });
