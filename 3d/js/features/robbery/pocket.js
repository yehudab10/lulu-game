// features/robbery/pocket.js — 🤏 PICKPOCKETING a passer-by on the sidewalk (homes' crowd, through ctx.homes.pedNear: the
// crowd stays instanced, the person is a small handle). The ✋ "🤏 Lift the wallet" shows only when she is close BEHIND
// someone who could be a mark (a man, a woman, a shopper, a bochur, a delivery guy — never a kid, a stroller, a dog walker,
// the mail carrier, the lemonade stand; never near a shul). Walking up to someone's FACE is still 💬 SAY HI.
// The bump (her reach — friends see it: foot's pose 12), then the world answers by who it was:
//   not felt   → the wallet's hers (HOT), they walk on
//   felt       → a plea ("my rent money…": ↩️ give it back, or keep it — then they shout) · a shout (a witness: her name gets
//                known, nothing on file) · they run after her a few steps · they call a cop (a foot chase, PICKPOCKETING)
// A person she robbed knows her face for the rest of the visit (no second try on them).
import { ctx, on, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { POCKET, LINES, CON, MUG, SWITCH } from "./data.js";
import * as R from "./rules.js";
import { S, RB, live, free, pick, fill, townId, record, riskNow, rollWrong, copOutside, log } from "./index.js";
import { watch, watched, streetPay } from "./careful.js";

const HOLY = ["shul", "shtiebel", "yeshiva", "kollel", "mikvah"];
/** Within 30 m of anything holy: never there. */
function nearHoly(x, z) {
    const T = ctx.town;
    if (!T || !T.spot) return false;
    for (const n of HOLY) { try { const s = T.spot(n); if (s && Math.hypot(s.x - x, s.z - z) < 30) return true; } catch (e) { /* no such spot */ } }
    return false;
}
const VISIT = { town: "", knows: new Set() };
on("town:enter", () => { VISIT.knows.clear(); });

let mark = null;
/** Is she behind this person (inside a 110° cone at their back)? */
function behind(p, me) {
    const fx = Math.sin(p.h), fz = Math.cos(p.h), dx = me.x - p.x, dz = me.z - p.z, l = Math.hypot(dx, dz) || 1;
    return (dx * fx + dz * fz) / l < -0.35;
}
/** Never anyone with a child: no kid within KID_R m of them (a parent on the walk, a kid on a scooter beside them). */
const KID_R = 3.5;
export const kidNear = (x, z) => { try { return !!(ctx.homes && ctx.homes.near && ctx.homes.near(x, z, KID_R).some(q => q.top < 1.5)); } catch (e) { return true; } };
export const fair = p => R.markable(p) && !kidNear(p.x, p.z);
const ok = me => p => fair(p) && behind(p, me);

export const pocketSpot = {
    r: 1.9, short: "LIFT", ambient: true,
    pos() {
        mark = null;
        if (!SPOT_ON() || !ctx.foot || !ctx.foot.active || !ctx.foot.pos || ctx.foot.phase !== "walk" || !ctx.homes || !ctx.homes.pedNear) return null;
        const me = ctx.foot.pos;
        // (a few seconds close behind the same person and she knows which pocket: careful.js › watch)
        const m0 = ctx.homes.pedNear(me.x, me.z, POCKET.tailR, ok(me));
        if (m0 && !VISIT.knows.has(m0.id)) watch("ped" + m0.id);
        const m = m0 && Math.hypot(m0.x - me.x, m0.z - me.z) <= POCKET.reach ? m0 : null;
        if (!m || VISIT.knows.has(m.id) || nearHoly(m.x, m.z)) return null;
        mark = m;
        // (a hair toward her: beside a passer-by's 💬 SAY HI at the same person, the lift wins only from behind)
        const dx = me.x - m.x, dz = me.z - m.z, l = Math.hypot(dx, dz) || 1;
        return { x: m.x + dx / l * 0.35, z: m.z + dz / l * 0.35 };
    },
    label() { return mark ? LINES.pocket.btn : null; },
    act() {
        const m = mark;
        if (!m) return;
        // (rule 13: the ✋ asks — lift the wallet, or 👛 the dropped-wallet bit; the lift is the first, as before)
        if (SWITCH.con === false) { lift(m).catch(e => console.error("[robbery] pocket", e)); return; }
        chooseOnStreet(m, CON.menu, "🤏 " + (m.type === "woman" || m.type === "shopper" ? "Her" : "Him")).then(i => {
            if (i === 0) return lift(m);
            if (i === 1) return con(m);
            if (i === 2) return mug(m);
            return "";
        }).catch(e => console.error("[robbery] pocket", e));
    },
};
const SPOT_ON = () => live() && free() && !RB.job && !!ctx.town && !!ctx.town.active;

on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(pocketSpot); if (ctx.rob && ctx.rob.debug) ctx.rob.debug.fair = fair; });

const herSay = (t, dur = 2) => { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, dur); } catch (e) { /* */ } };
const wait = s => new Promise(res => setTimeout(res, s * 1000 / Math.max(0.05, (ctx.timeScale || 1))));

/** The bump and what follows. m: a crowd handle. */
export async function lift(m) {
    if (!SPOT_ON() || RB.job) return "";
    RB.job = { place: "street", way: "pocket", t: Date.now() };
    try {
        VISIT.knows.add(m.id);
        const type = m.type, key = `pocket@${townId() || "town"}`;
        const p = riskNow(POCKET.risk[type] || 0.28, null, 0, watched("ped" + m.id));
        const wrong = rollWrong(p);
        if (ctx.foot.pose) ctx.foot.pose(12, { secs: 0.8 });
        herSay(pick(LINES.pocket.her), 1.6);
        rumble(0.25, 0.3, 90, true);
        const paid = streetPay("pocket", R.pocketTake(type)), take = paid.take;
        log("pocketTry", { type, p: Math.round(p * 100) / 100, wrong, take });
        await wait(0.9);
        if (!wrong) {
            const got = record({ place: key, way: "pocket", take, seen: false, charge: POCKET.charge });
            herSay(paid.thin ? pick(LINES.tired) : fill(pick(LINES.pocket.ok), { n: got }), 2.2);
            H.toast(`🔥 +${got} hot`, "gold", { prio: 3, key: "robHot" });
            emit("rob:pocket", { type, take: got, felt: false });
            return "kept";
        }
        // felt it: they turn round
        const me = ctx.foot.pos;
        m.face(me.x, me.z, 3.5);
        if (m.hush) m.hush(8);      // (the one she just robbed isn't a 💬 SAY HI while they're shouting at her)
        // 🎥 the two-shot: her and the one who felt it (core/talkcam — the crowd's 💬 SAY HI does the same)
        try { if (ctx.talkcam && ctx.talkcam.beat) ctx.talkcam.beat({ spot: true, get x() { return m.x; }, get z() { return m.z; }, hh: 1.62, face: (x, z) => m.face(x, z, 1) }, 3.2); } catch (e) { /* no talkcam */ }
        const how = RB.force.react || R.reactOf(type);
        log("pocketFelt", { type, how });
        emit("rob:pocket", { type, take: 0, felt: true, how });
        if (how === "plea") {
            m.say(pick(LINES.pocket.plea), 3.2);
            await wait(1.2);
            const i = await chooseOnStreet(m, [LINES.pocket.handBack, LINES.pocket.keep]);
            if (i !== 1) {
                herSay(pick(LINES.pocket.back), 2.4);
                await wait(1.2);
                m.say(pick(LINES.pocket.thanks), 2.6);
                record({ place: key, way: "pocket", take: 0, seen: true, group: "street" });
                return "back";
            }
            // kept: the plea turns into a shout
            m.say(pick(LINES.pocket.shout), 2.6, "angry");
            record({ place: key, way: "pocket", take, seen: true, group: "street" });
            H.toast(`🔥 +${take} hot`, "gold", { prio: 3, key: "robHot" });
            return "kept-seen";
        }
        if (how === "shout") {
            m.say(pick(LINES.pocket.shout), 2.6, "angry");
            record({ place: key, way: "pocket", take, seen: true, group: "street" });
            H.toast(`🔥 +${take} hot`, "gold", { prio: 3, key: "robHot" });
            return "shout";
        }
        if (how === "chase") {
            m.say(pick(LINES.pocket.chase), 2.2, "angry");
            m.flee(m.x + (m.x - me.x), m.z + (m.z - me.z), 4.6, 1.4);     // (runs AT her a few steps — then puffs out)
            record({ place: key, way: "pocket", take, seen: true, group: "street" });
            H.toast(`🔥 +${take} hot`, "gold", { prio: 3, key: "robHot" });
            return "chase";
        }
        // a cop: the one on the beat comes running (law's foot chase); a warrant on file whatever happens
        m.say(pick(LINES.pocket.cop), 2.8, "angry");
        record({ place: key, way: "pocket", take, seen: true, charge: POCKET.charge, group: "street" });
        H.toast(`🔥 +${take} hot`, "gold", { prio: 3, key: "robHot" });
        copOutside([POCKET.charge]);
        return "cop";
    } finally { RB.job = null; }
}

/** 👛 THE DROPPED-WALLET BIT: she "finds" a wallet at their feet and asks a finder's fee — or they see through it. */
export async function con(m) {
    if (!SPOT_ON() || RB.job) return "";
    if (kidNear(m.x, m.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: "con" }); return "kid"; }
    RB.job = { place: "street", way: "con", t: Date.now() };
    try {
        VISIT.knows.add(m.id);
        const type = m.type, key = `con@${townId() || "town"}`;
        const p = riskNow(CON.risk[type] || 0.3, null, 0, watched("ped" + m.id));
        const wrong = rollWrong(p);
        const me = ctx.foot.pos;
        m.face(me.x, me.z, 3.5);
        if (m.hush) m.hush(8);
        if (m.stop) m.stop(4);
        try { if (ctx.talkcam && ctx.talkcam.beat) ctx.talkcam.beat({ spot: true, get x() { return m.x; }, get z() { return m.z; }, hh: 1.62, face: (x, z) => m.face(x, z, 1) }, 3.4); } catch (e) { /* no talkcam */ }
        if (ctx.foot.pose) ctx.foot.pose(12, { secs: 0.8 });
        herSay(pick(CON.her), 2.6);
        const paid = streetPay("con", R.conTake(type)), take = paid.take;
        log("conTry", { type, p: Math.round(p * 100) / 100, wrong, take });
        await wait(2.2);
        if (!wrong) {
            m.say(pick(CON.ok), 2.6, "nice", true);
            const got = record({ place: key, way: "con", take, seen: false, charge: CON.charge });
            H.toast(`🔥 +${got} hot`, "gold", { prio: 3, key: "robHot" });
            return "paid";
        }
        m.say(pick(CON.seen), 2.8, "angry", true);
        const how = RB.force.react || R.reactOf(type);
        log("conSeen", { type, how });
        // (a shout: a witness, her name gets known; they call a cop: the beat cop comes — FRAUD on the sheet)
        record({ place: key, way: "con", take: 0, seen: true, charge: how === "cop" ? CON.charge : null, group: "street" });
        if (how === "cop") { await wait(1.2); m.say(pick(LINES.pocket.cop), 2.6, "angry", true); copOutside([CON.charge]); return "cop"; }
        return "seen";
    } finally { RB.job = null; }
}

/** 🥖 THE BLUFF: "the wallet — or the rolling pin gets it!" (held up, never swung). Face to face: they always see her. */
export async function mug(m) {
    if (!SPOT_ON() || RB.job || SWITCH.mug === false) return "";
    if (kidNear(m.x, m.z)) { herSay(pick(LINES.notKid), 2.4); log("notKid", { place: "mug" }); return "kid"; }
    RB.job = { place: "street", way: "mug", t: Date.now() };
    try {
        VISIT.knows.add(m.id);
        const type = m.type, key = `mug@${townId() || "town"}`;
        const p = riskNow(MUG.risk[type] || 0.45, null, 0, watched("ped" + m.id));
        const wrong = rollWrong(p);
        const me = ctx.foot.pos;
        m.face(me.x, me.z, 4);
        if (m.hush) m.hush(8);
        if (m.stop) m.stop(3);
        try { if (ctx.talkcam && ctx.talkcam.beat) ctx.talkcam.beat({ spot: true, get x() { return m.x; }, get z() { return m.z; }, hh: 1.62, face: (x, z) => m.face(x, z, 1) }, 3.6); } catch (e) { /* no talkcam */ }
        if (ctx.foot.pose) ctx.foot.pose(12, { secs: 1.2 });
        herSay(pick(MUG.her), 2.8);
        rumble(0.3, 0.4, 140, true);
        log("mugTry", { type, p: Math.round(p * 100) / 100, wrong });
        await wait(2.4);
        if (!wrong) {
            const take = streetPay("mug", Math.round(R.pocketTake(type) * MUG.mult)).take;
            m.say(pick(MUG.ok), 2.6, "angry", true);
            // (handed over — then they call it in, often: the cop on the beat a beat later)
            const report = RB.force.report != null ? !!RB.force.report : Math.random() < MUG.report;
            const got = record({ place: key, way: "mug", take, seen: true, charge: report ? MUG.charge : null, group: "street" });
            H.toast(`🔥 +${got} hot`, "gold", { prio: 3, key: "robHot" });
            if (report) { await wait(1.4); m.say(pick(LINES.pocket.cop), 2.6, "angry", true); m.flee(me.x, me.z, 4, 2); copOutside([MUG.charge]); return "handed-cop"; }
            m.flee(me.x, me.z, 3.6, 2);
            return "handed";
        }
        const how = RB.force.mugNo || R.mugNo(type);
        log("mugNo", { type, how });
        record({ place: key, way: "mug", take: 0, seen: true, group: "street" });
        if (how === "laugh") { m.say(pick(MUG.laugh), 2.8, "nice", true); return "laugh"; }
        if (how === "run") { m.say(pick(MUG.run), 2, "angry", true); m.flee(me.x, me.z, 4.6, 2.4); return "run"; }
        m.say(pick(MUG.bonk), 2.4, "angry", true);
        rumble(0.8, 0.8, 280, true);
        try { if (ctx.foot.stars && ctx.foot.obj) ctx.foot.stars(ctx.foot.obj); } catch (e) { /* */ }
        return "bonk";
    } finally { RB.job = null; }
}

/** Two choices on the street (the dialog the street already uses: core/dialog's choose — the person framed). */
async function chooseOnStreet(m, options, title = null) {
    if (title && RB.force.menu != null) return RB.force.menu;
    if (!title && RB.force.choice != null) return RB.force.choice;
    try {
        const D = await import("../../core/dialog.js");
        return await D.choose(title || ("😟 " + (m.type === "woman" || m.type === "shopper" ? "Her wallet" : "His wallet")), "", options);
    } catch (e) { return 1; }
}

export const pocketDebug = { VISIT, lift, con, mug, behind, nearHoly, mark: () => mark };
