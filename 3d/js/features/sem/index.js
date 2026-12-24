// ─────────────────────────────────────────────────────────────────────────
//  features/sem — 🍋 MIDRESHET TEQUILA (ci/sem; the owner, 2026-12-06: "Add Midreshet Tehila and parody it as Midreshet
//  tequila sem in Jerusalem where Lulu is in sem somehow"). A parody sem on a gated hillside campus across Yaffo St from
//  the shuk, named for its donors, the Tekilah family of Boca ("It's pronounced te-KEE-lah. It's a FAMILY name.") — and
//  Lulu is ENROLLED: Ima signed her up, and the first time she walks in she's on the list ("You're also eleven weeks late").
//
//    campus.js  the outside (Jerusalem's frame, jerusalem/index.js › addPiece): the lane, the gate + THE SIGN + the small
//               sign correcting it, the main building, the dorm, the other sems (shut), Avi's booth, olives, benches
//    rooms.js   semMain (the office · the classroom · the dining room) + semDorm (the Eim Bayit · her room) on the interiors engine
//    state.js   her sem: enrolled, Israel's clock (curfew, classes, meals), today's class / schnitzel / chessed, Ima's texts
//  Her bed is Jerusalem's `beds` row with `owner: "sem"` on the ONE stays engine (features/ilhotel — ctx.ilhotel.own): free,
//  sleep → Rested, the next run abroad starts in her bunk; booked elsewhere → the choice every desk gives.
//  Nothing pays coins (golden rule 5) — a class → ☕ Coffee, the schnitzel → 🍽️ Fed, her chessed → 🍽️ Fed + her name on
//  the board (the first visit: earn's small first, once for good). No new pop-ups: news is a line someone says, a text from
//  Ima, a note on the board. Dina's mode: nothing. Behind THE SWITCH (data.js › SWITCH): `?sem=1` / `?sem=0`.
//  ctx.sem = { on, enrolled, enrol, curfew(), classNow(), today(), spots(), go(where), debug }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { toWorld, PL } from "../town/plan.js";
import { TOWNS } from "../town/towns/index.js";
import { addPiece } from "../jerusalem/index.js";
import { buildCampus, CB, guardObj, guardTalk } from "./campus.js";
import { RM, MAIN, DORM, semMainDef, semDormDef } from "./rooms.js";
import * as SM from "./state.js";
import { SWITCH, LOT, OTHERS, GUARD, GANZ, HOME, LULU, LIST, GOOD, PIN, BED, GIVES, NAME } from "./data.js";

// ── THE SWITCH ──
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("sem");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bsem\b/.test(Q);

const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
const here = () => SM.on() && inJlm();
const pick = a => a[Math.floor(Math.random() * a.length)];
const W = (x, z) => toWorld(x, z, {});
const V = { said: {}, outAt: null, outT: 0, near: null, talking: false, last: "" };

// ── the campus: built with Jerusalem (only while the switch is on) ──
addPiece("sem", g => (SM.on() ? buildCampus(g) : {}));

// ── her bed: Jerusalem's `beds` row with owner "sem" — ilhotel books it, sleeps it, starts the next run in it ──
if (ctx.ilhotel && ctx.ilhotel.own) ctx.ilhotel.own("sem", { room: "semDorm", on: () => SM.on(), info: { name: BED.name, he: BED.he, emoji: BED.emoji, good: GOOD, rested: { dorm: GIVES.restedMins } } });
on("boot", () => {
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    // the campus + the lane are her ground (no far fence there): foot's bounds ask
    if (ctx.foot && ctx.foot.bounds && ctx.foot.bounds.free) ctx.foot.bounds.free.push((x, z) => inCampus(x, z));
    // 📍 on the 📱 Map, with what she gets there
    if (ctx.pins && ctx.pins.add && !ctx.pins.get(PIN.id)) {
        ctx.pins.add({ id: PIN.id, name: PIN.name, icon: PIN.icon, cat: "town", town: "jerusalem", local: [LOT.main.door.x, LOT.main.door.z - 3], essential: true, sub: PIN.sub,
            hidden: () => !here() });
        if (ctx.pins.good) ctx.pins.good(PIN.id, GOOD);
    }
    // the door spots: the main building + the dorm (walk-ins), and the people + doors to talk at
    if (ctx.foot && ctx.foot.addSpot) {
        ctx.foot.addSpot({ pos: () => doorPos(), r: 2.6, door: true, short: "GO IN",
            walkIn: { id: () => (V.door ? V.door.room : "semMain"), n: 0.4 }, label: () => (V.door ? V.door.label() : ""), act: () => enterDoor(V.door) });
        ctx.foot.addSpot({ pos: () => talkPos(), r: 2.0, short: "TALK", label: () => (V.talk ? V.talk.label() : ""), act: () => talkAt(V.talk) });
    }
});
/** Inside the campus walls or on the lane (local). */
function inCampus(x, z) {
    if (!here()) return false;
    const o = PL.ORIGIN, c = Math.cos(-PL.ROT), s = Math.sin(-PL.ROT), dx = x - o.x, dz = z - o.z;
    const lx = dx * c + dz * s, lz = -dx * s + dz * c;          // (world → local: the inverse of toWorld)
    if (lx > LOT.x0 - 0.5 && lx < LOT.x1 && lz > LOT.z0 && lz < LOT.z1) return true;
    return lx > LOT.lane.x0 - 2 && lx <= LOT.x0 + 0.5 && Math.abs(lz - LOT.lane.z) < LOT.lane.half + 2;
}

// ── the spots (world positions, worked out once a visit) ──
let SPOTS = null;
function spots() {
    if (SPOTS && SPOTS.town === PL.ORIGIN.x + ":" + PL.ORIGIN.z) return SPOTS;
    const out = (d, n) => ({ x: d.x + Math.sin(d.ry || 0) * n, z: d.z + Math.cos(d.ry || 0) * n });
    const md = LOT.main.door, dd = LOT.dorm.door;
    const mo = out(md, 1.4), dor = out(dd, 1.4);
    SPOTS = {
        town: PL.ORIGIN.x + ":" + PL.ORIGIN.z,
        doors: [
            { id: "main", room: "semMain", at: W(mo.x, mo.z), out: W(md.x + Math.sin(md.ry) * 1.6, md.z + Math.cos(md.ry) * 1.6), h: md.ry + PL.ROT, label: () => "🍋 GO INTO MIDRESHET TEQUILA" },
            { id: "dorm", room: "semDorm", at: W(dor.x, dor.z), out: W(dd.x + Math.sin(dd.ry) * 1.6, dd.z + Math.cos(dd.ry) * 1.6), h: dd.ry + PL.ROT, label: () => (SM.isCurfew() ? "🌙 THE DORM (after curfew)" : "🛏️ GO INTO THE DORM") },
        ],
        talk: [
            { id: "guard", at: W(LOT.guard.x - 1.2, LOT.guard.z - 1.3), label: () => GUARD.label },
            { id: "ganz", at: W(LOT.ganz.x, LOT.lane.z + LOT.lane.half - 1.4), label: () => GANZ.label },
            ...LOT.others.doors.map((d, i) => ({ id: "other" + i, at: W(d.x, d.z + 1.4), label: () => `🚪 ${OTHERS[i].name}` })),
        ],
        sign: W(LOT.lane.x0 + 4, LOT.lane.z),
        gate: W(LOT.gate.x + 3, LOT.gate.z),
    };
    return SPOTS;
}
const canAct = () => here() && ctx.state === "footRun" && !V.talking && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) && !(ctx.foot && ctx.foot.chasing);
function nearest(list, r) {
    const p = ctx.foot && ctx.foot.pos;
    if (!p) return null;
    let best = null, bd = r;
    for (const s of list) { const d = Math.hypot(p.x - s.at.x, p.z - s.at.z); if (d < bd) { bd = d; best = s; } }
    return best;
}
function doorPos() {
    V.door = null;
    if (!canAct()) return null;
    const p = ctx.foot.pos;
    if (V.outAt && (ctx.time || 0) < V.outT && Math.hypot(p.x - V.outAt.x, p.z - V.outAt.z) < 1.4) return null;    // (just came out)
    const d = nearest(spots().doors, 6);
    if (!d) return null;
    const I = ctx.interiors[d.room]; if (I && I.warm) I.warm();
    V.door = d;
    return d.at;
}
function talkPos() {
    V.talk = null;
    if (!canAct()) return null;
    const t = nearest(spots().talk, 4);
    if (!t) return null;
    V.talk = t;
    return t.at;
}

// ── in + out of the buildings ──
function toCampus(d) {
    return () => {
        setState("footRun", { resume: "interior" });
        const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, o = d.out;
        if (F && o) {
            F.pos.set(o.x, 0, o.z); if (F.vel) F.vel.set(0, 0, 0);
            if (F.lulu) { F.lulu.obj.position.set(o.x, 0, o.z); F.lulu.obj.rotation.y = d.h; }
            F.h = F.camYaw = d.h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = d.h;
        }
        V.outAt = o; V.outT = (ctx.time || 0) + 6;
        emit("sem:out", { door: d.id });
    };
}
/** Walk in at door d ("main" | "dorm" | a door record). opts.late forces the after-curfew dorm (tests). → bool */
export function enterDoor(d, opts = {}) {
    if (typeof d === "string") d = spots().doors.find(x => x.id === d);
    if (!d || !SM.on()) return false;
    const I = ctx.interiors[d.room];
    if (!I) return false;
    emit("stat", { id: "footInteriors", n: 1 });
    const o = { from: "foot", exit: toCampus(d) };
    if (d.room === "semDorm") {
        o.place = SM.bedPlace();
        o.late = opts.late != null ? !!opts.late : SM.isCurfew();
        if (!o.late && SM.onTime() && SM.S.enrolled) SM.curfewResult("onTime");
        if (o.late) { SM.S.late = (SM.S.late | 0) + 1; }
    }
    return I.enter(o);
}

// ── the people + doors outside: Avi, Mrs. Ganz (her chessed), the other sems' shut doors ──
async function talkAt(t) {
    if (!t || V.talking) return;
    V.talking = true;
    try {
        if (t.id === "guard") return await guard();
        if (t.id === "ganz") return await ganz();
        const i = +t.id.replace("other", "");
        herSay(OTHERS[i].line, 3.6);
        emit("sem:other", { i });
    } catch (e) { console.error("[sem] talk", e); } finally { V.talking = false; }
}
const herSay = (t, sec = 3) => { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, t, sec); };
async function guard() {
    const o = { emoji: "🛡️", color: "#37474F" };
    guardTalk(4);
    if (!SM.S.enrolled) { await say("Avi (the guard)", LIST.guardFirst, o); emit("sem:guard", { first: true }); return; }
    const fav = ctx.guys && ctx.guys.biz ? ctx.guys.biz("avi") : null, hi = ctx.guys && ctx.guys.greet ? ctx.guys.greet("avi") : "";       // (ci/il-office: features/guys)
    if (fav) { const i = await choose("Avi (the guard)", hi || pick(GUARD.lines), [fav.label, "‹ Walk straight ahead"], o); if (i === 0) await fav.act(); emit("sem:guard", { first: false }); return; }
    if (hi) { await say("Avi (the guard)", hi, o); emit("sem:guard", { first: false }); return; }
    const night = SM.isCurfew() || SM.ilHour() >= 21;
    await say("Avi (the guard)", night ? GUARD.night : pick(GUARD.lines), o);
    emit("sem:guard", { first: false });
}
async function ganz() {
    const who = "Mrs. Ganz", o = { emoji: "💛", color: "#F9A825" };
    emit("sem:ganz", { phase: "door" });
    const fav = ctx.guys && ctx.guys.biz ? ctx.guys.biz("ganz") : null, hi = ctx.guys && ctx.guys.greet ? ctx.guys.greet("ganz") : "";       // (ci/il-office: features/guys)
    if (SM.chessedToday()) { if (fav) { const i = await choose(who, hi || GANZ.again, [fav.label, "‹ Say goodbye"], o); if (i === 0) await fav.act(); return; } await say(who, hi || GANZ.again, o); return; }
    const jobs = GANZ.jobs, job = jobs[(SM.S.chessed | 0) % jobs.length];
    const i = await choose(who, `${GANZ.hello} ${job.ask}`, [GANZ.opts.help + "<small>a small visit · her honey cake → 🍽️ Fed · your name on the sem's board</small>", GANZ.opts.later], o);
    if (i !== 0) { await say(who, GANZ.later, o); return; }
    SM.chessedDone();
    await say(who, `${job.done} ${GANZ.cake}`, o);
    herSay(pick(["Mrs. Ganz. My chessed. My favorite.", "She calls me 'a doll'. I'm framing it.", "Honey cake! Fed! Chessed! All at once!"]), 3);
}

// ── her lines walking up the lane / in at the gate (one each a visit; the street's own speech budget decides the rest) ──
const T = { t: 0 };
hook("hud", dt => {
    if ((T.t += dt) < 0.5) return;
    T.t = 0;
    try {
        if (!here() || ctx.state !== "footRun" || !(ctx.foot && ctx.foot.active)) return;
        const p = ctx.foot.pos, S2 = spots();
        if (!V.said.sign && Math.hypot(p.x - S2.sign.x, p.z - S2.sign.z) < 9) { V.said.sign = true; herSay(SM.S.enrolled ? pick(LULU.sign.slice(1)) : LULU.sign[0], 3.2); emit("sem:sign", {}); }
        else if (!V.said.gate && Math.hypot(p.x - S2.gate.x, p.z - S2.gate.z) < 4) { V.said.gate = true; const g = guardObj(); if (g && ctx.foot.say) { ctx.foot.say(g, SM.S.enrolled ? `${pick(["Lulu!", "Shalom, Lulu!", "Lulu! Boker tov!"])} ${pick(["Shira's looking for a highlighter.", "Your Ima called.", "The schnitzel's on."])}` : "Name? …Hey! Come here a second!", 2.8); guardTalk(3); } }
    } catch (e) { console.error("[sem] lines", e); }
});
// the on-foot sign names her area: the campus is "Midreshet Tequila" (only while the switch is on — so it's added here,
// not in the town's data)
const AREA = { name: NAME.name, x0: LOT.x0, x1: LOT.x1, z0: LOT.z0, z1: LOT.z1, sem: true };
on("town:enter", () => {
    V.said = {}; SPOTS = null;
    const def = TOWNS.jerusalem;
    if (!def) return;
    const sq = def.squares || (def.squares = []), i = sq.indexOf(AREA);
    if (SM.on() && i < 0) sq.unshift(AREA); else if (!SM.on() && i >= 0) sq.splice(i, 1);
});
on("town:leave", () => { V.said = {}; SPOTS = null; });

// ── calling home: Ima once a morning in her dorm; Dodah Ruchie on "the sem girls" ──
on("ilhotel:wake", e => { if (e && e.place === BED.id) { emit("sem:wake", { morning: !!e.morning }); SM.imaDaily(); } });
on("sem:sleep", () => SM.imaDaily());
// Dodah Ruchie's desk menu (ctx.ruchieBiz — features/jerusalem/list.js + ilhotel's couch; asked first, golden rule 13)
(ctx.ruchieBiz || (ctx.ruchieBiz = [])).push({
    offer: P => SM.on() && !!(P && /ruchie/.test(P.id || "")),
    label: () => "🍋 The sem girls<small>Ruchie on your sem</small>",
    async act(rt, who, o) {
        const n = (SM.S.ruchie | 0);
        SM.S.ruchie = n + 1;
        await rt.say(who, SM.S.enrolled ? HOME.ruchie[n % HOME.ruchie.length] : HOME.ruchieNew, o);
        if (!SM.S.enrolled) SM.pingGanz();
        emit("sem:ruchie", { n: n + 1 });
    },
});

// ── debug / tests ──
/** Tests: put her on foot at a campus place: "lane" | "gate" | "main" | "dorm" | "ganz" | "court" (local → world). */
function go(where = "court", h = null) {
    const S2 = spots(), F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
    const at = { lane: S2.sign, gate: S2.gate, main: S2.doors[0].at, dorm: S2.doors[1].at, ganz: S2.talk[1].at, guard: S2.talk[0].at, court: W(66, -172) }[where];
    if (!F || !at) return false;
    F.pos.set(at.x, 0, at.z); if (F.vel) F.vel.set(0, 0, 0); if (F.lulu) F.lulu.obj.position.set(at.x, 0, at.z);
    if (h != null) { if (F.lulu) F.lulu.obj.rotation.y = h; F.h = F.camYaw = h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = h; }
    return true;
}
ctx.sem = {
    get on() { return SM.on(); },
    get enrolled() { return !!SM.S.enrolled; },
    enrol: by => SM.enrol(by || "debug"),
    curfew: () => SM.isCurfew(),
    classNow: () => SM.classNow(),
    today: () => SM.todayLine(),
    spots: () => spots(),
    go, enterDoor,
    debug: { S: SM.S, SM, V, CB, RM, MAIN, DORM, LOG: SM.LOG, SWITCH, semMainDef, semDormDef, inCampus,
        talk: id => talkAt(spots().talk.find(t => t.id === id)), doorPos, talkPos,
        /** Local → world (tests). */ W,
        reset() { Object.assign(SM.S, { enrolled: 0, by: "", at: 0, chessed: 0, chessedDay: "", classes: {}, meal: "", imaDay: "", late: 0, sneaked: 0, caught: 0, onTime: 0, lastCurfew: "", onDay: "", ruchie: 0 }); } },
};
if (ctx.TEST) window.__sem = ctx.sem;
// (the town data names this feature's bed: tests read it from there)
export const BEDROW = () => (TOWNS.jerusalem && (TOWNS.jerusalem.beds || []).find(b => b.owner === "sem")) || null;
