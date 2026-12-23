// ─────────────────────────────────────────────────────────────────────────
//  features/soldiers — 🪖 SOLDIERS ON THE STREETS OF ISRAEL (roadmap 62, ci/soldiers; the owner, 2026-12-07: "there should be
//  soldiers who walk around Israel especially in certain areas of Jerusalem and they should act kind of like cops who don't
//  let Lulu or others cause trouble").
//
//  Only in a town abroad (ctx.region il + Jerusalem / Tel Aviv), never in Dina's mode, never in a 🎉 party. What she meets:
//   • PAIRS on patrol (a sidewalk there and back / a loop, on the world clock — friends see the same pair in the same place,
//     0 messages) and pairs on POST (Zion Square, the shuk's mouth, HaDavidka, Jaffa Gate; Dizengoff Square in Tel Aviv),
//     young, in olive: the cap, the beret folded under the strap, the radio, boots, a pack (figures.js — the crowd's own rig)
//   • OFF DUTY, living their day: a falafel on a Ben Yehuda bench, the huge pack at the sherut stop, on the phone with his
//     mother (not on Shabbos) — ✋ each has their own few lines; anyone on duty: say hi · ask the way (they point + 📍)
//   • a LIGHT REFEREE (never the American law — fines, court and jail stay US_ONLY): trouble she makes in a soldier's sight
//     (rules.js › canSee: range + cone + plan.js › sightBlocked) → a whistle, the pair walks over, ONE warning in a bubble;
//     again within a while → they sit her on the nearest bench behind a short black card: 20 s of play when trouble is
//     simply refused ("They're still watching.") — Dodah Ruchie hears (ctx.react's gossip, else one text); the third time
//     that day is comedy ("You AGAIN?"), never more. No coins, no hearts, nobody hurt, never kept out of anywhere.
//   • now and then THEY stop someone else's small trouble (a scooter on the walking street, the falafel line, a runaway
//     ball) — ≤ 1 every few minutes, only when she's near and nothing else is on; lines in bubbles, no pop-up
//   • the Kotel's approach: two standing quietly. No lines, no ✋, no reactions.
//  Trouble that exists abroad today (the inventory, 3d/docs/next/ci-soldiers.md): standing in the tram's way
//  (useit/station.js › "town:tramNudge"), riding a rented scooter fast through walkers (telaviv/scooter.js — read here),
//  rolling / sliding INTO people (moves/foot.js › footInfo — read here). Refused while they watch: renting a scooter and the
//  roll button (one guarded line in each: ctx.soldiers.refuse(kind)).
//  Behind THE SWITCH (data.js › SWITCH): `?soldiers=1` / `?soldiers=0`; a test page only with `&enable=…soldiers…`.
//  ctx.soldiers = { on, live, refuse(kind), trouble(kind), cooling, debug }
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook, css, addActivity } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { store, saveSoon } from "../../core/save.js";
import { PL, toWorld, toLocal, streetPoint, sightBlocked } from "../town/plan.js";
import { C as CROWD } from "../homes/crowd.js";
import { footInfo } from "../moves/foot.js";
import { scooterDebug } from "../telaviv/scooter.js";
import { sfx } from "../interiors/fx.js";
import { TELL } from "../react/data.js";
import { Figures } from "./figures.js";
import * as RU from "./rules.js";
import { SWITCH, TUNE, LOOK, CIV, NAMES, PLACES, L, SCENES, SCENE_ORDER } from "./data.js";

// ── THE SWITCH ──
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("soldiers");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bsoldiers\b/.test(Q);

const pick = a => a[Math.floor(Math.random() * a.length)];
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || !!G.dina || /^dina/.test(ctx.state || ""); };
const party = () => !!(ctx.party && ctx.party.active);
const townId = () => (ctx.town && ctx.town.active ? ctx.town.id : "");
const il = () => { const r = ctx.region; if (r && r.id) return r.id === "il"; const d = ctx.town && ctx.town.def; return !!(d && d.region === "il"); };
const shabbos = () => { try { return !!(ctx.region && ctx.region.ilTime && ctx.region.ilTime().shabbos); } catch (e) { return false; } };
/** Is the feature live right here, right now? */
export const live = () => SWITCH.on && !dina() && !party() && !!PLACES[townId()] && il();
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
const F_ = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
const clock = () => ((ctx.worldClock && ctx.worldClock.synced ? ctx.worldClock.now() : Date.now()) / 1000);

const S = store("soldiers", { day: "", cools: 0, talks: 0, scenes: 0, warns: 0, texts: "" });
export const V = {
    town: "", group: null, figs: null, ents: [], t: 0, st: { warnT: -1e9, coolUntil: 0, cools: 0, day: "" }, lastTrouble: -1e9,
    act: null, scene: null, sceneT: -1e9, sceneChk: 0, near: null, talking: null, refuseT: -9, bowlN: -1, hey: null,
    log: [], seen: 0, unseen: 0, card: null, drawn: 0,
};
const note = (ev, o = {}) => { V.log.push(Object.assign({ ev, t: +V.t.toFixed(1) }, o)); if (V.log.length > 60) V.log.shift(); };
const today = () => { try { return ctx.region && ctx.region.ilTime ? ctx.region.ilTime().date.toDateString() : new Date().toDateString(); } catch (e) { return new Date().toDateString(); } };
const col = h => new THREE.Color(h);

// ── the people: a pair, a post, off duty, quiet, a scene's ──
let nameK = 0;
function person(o) {
    const w = !!o.w;
    const e = Object.assign({
        id: "s" + V.ents.length, kind: "patrol", x: 0, y: 0, z: 0, h: 0, s: 1, phase: Math.random() * 6, t: Math.random() * 10, seed: Math.random() * 6,
        state: "route", walkV: 0, faceTo: null, faceT: 0, talkT: 0, pointT: 0, waveT: 0, stopT: 0, shakeT: 0, kickT: 0, sayT: 0, li: Math.floor(Date.now() / 86400000), met: false, anchor: null,
        w, name: (w ? NAMES.w : NAMES.m)[nameK++ % 8], quiet: false, sit: false, hand: null,
    }, o);
    if (!e.cols) e.cols = { top: col(LOOK.top), bot: col(LOOK.bot), hair: col(LOOK.hair[Math.floor(Math.random() * LOOK.hair.length)]) };
    if (!e.kit) e.kit = { base: true, duty: e.kind !== "off", boots: true, pony: w, big: false, hand: null };
    V.ents.push(e);
    return e;
}
/** A route's points (LOCAL) from its data. */
function routePts(r) {
    if (r.pts) return r.pts.map(p => p.slice());
    const st = PL.byName && PL.byName[r.st];
    if (!st) return null;
    const d = r.d != null ? r.d : (r.side || 1) * ((st.outer + st.walk) / 2);
    const a = streetPoint(st, r.from, d, {}), b = streetPoint(st, r.to, d, {});
    return [[a.x, a.z], [b.x, b.z]];
}
const W = (x, z) => toWorld(x, z, {});
function build(id) {
    drop();
    const P = PLACES[id];
    V.town = id;
    V.group = new THREE.Group(); V.group.name = "Soldiers";
    ctx.scene.add(V.group);
    V.figs = Figures.make(V.group, TUNE.maxFig);
    nameK = id === "telaviv" ? 3 : 0;
    // patrols: the pair walks the route side by side (the world clock: everyone sees them at the same place)
    for (const p of P.patrols) {
        const pts = routePts(p.route);
        if (!pts) continue;
        const loop = !!p.route.pts, path = (loop ? pts : RU.pingPong(pts)).map(q => { const w = W(q[0], q[1]); return [w.x, w.z]; });
        const len = RU.length(path, true), u0 = (p.id.length * 0.137) % 1;
        const a = person({ kind: "patrol", grp: p.id, role: "a", path, len, u0, lat: -0.42, w: p.w === 0 || p.w === 2 });
        const b = person({ kind: "patrol", grp: p.id, role: "b", path, len, u0, lat: 0.42, w: p.w === 1 || p.w === 2 });
        a.mate = b; b.mate = a;
        for (const e of [a, b]) { placeOnRoute(e); e.x = e.rx; e.z = e.rz; e.h = e.rh; }
    }
    // posts + the Kotel's quiet two: standing side by side, facing their square
    for (const [list, quiet] of [[P.posts, false], [P.quiet || [], true]]) for (const p of list) {
        const at = W(p.at[0], p.at[1]), fc = W(p.face[0], p.face[1]), h = Math.atan2(fc.x - at.x, fc.z - at.z), px = Math.cos(h), pz = -Math.sin(h);
        const mk = (sd, role, w) => person({ kind: quiet ? "quiet" : "post", grp: p.id, role, quiet, x: at.x + px * sd * 0.55, z: at.z + pz * sd * 0.55, h, home: { x: at.x + px * sd * 0.55, z: at.z + pz * sd * 0.55, h }, w });
        const a = mk(-1, "a", p.w === 0 || p.w === 2), b = mk(1, "b", p.w === 1 || p.w === 2);
        a.mate = b; b.mate = a;
    }
    // off duty
    for (const o of P.off) {
        let at = null, h = 0, sit = false;
        if (o.seat) {
            const w = W(o.seat[0], o.seat[1]), U = ctx.useit && ctx.useit.debug;
            const near = U && U.seatsNear ? U.seatsNear(w.x, w.z, 3).slice().sort((p, q) => Math.hypot(p.x - w.x, p.z - w.z) - Math.hypot(q.x - w.x, q.z - w.z))[0] : null;
            if (near) { const s = near.seat != null ? near.seat : 0.18; at = { x: near.x + Math.sin(near.rot) * s, z: near.z + Math.cos(near.rot) * s }; h = near.rot; sit = true; }
        }
        if (!at && o.at) { at = W(o.at[0], o.at[1]); const fc = W(o.face[0], o.face[1]); h = Math.atan2(fc.x - at.x, fc.z - at.z); }
        if (!at) continue;
        const kit = { base: true, duty: false, boots: true, pony: !!o.w, big: o.kind === "sherut", hand: o.kind === "falafel" ? "falafel" : o.kind === "phone" ? "phone" : null };
        person({ kind: "off", off: o.kind, grp: o.id, x: at.x, z: at.z, h, home: { x: at.x, z: at.z, h }, sit, kit, w: !!o.w, name: o.name, notShabbos: !!o.notShabbos });
    }
    V.st = { warnT: -1e9, coolUntil: 0, cools: S.day === today() ? S.cools : 0, day: S.day };
    note("build", { town: id, n: V.ents.length });
}
function drop() {
    endCard(true);
    if (V.figs) { try { V.figs.dispose(); } catch (e) { /* gone */ } }
    if (V.group && V.group.parent) V.group.parent.remove(V.group);
    V.group = null; V.figs = null; V.ents = []; V.town = ""; V.act = null; V.scene = null; V.talking = null; V.near = null;
}
function placeOnRoute(e) {
    const r = RU.along(e.path, clock() * TUNE.walk / e.len + e.u0, true);
    const px = Math.cos(r.h), pz = -Math.sin(r.h);
    e.rx = r.x + px * e.lat; e.rz = r.z + pz * e.lat; e.rh = r.h;
    return e;
}

// ── moving ──
function walkTo(e, tx, tz, v, dt) {
    const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz);
    if (d < 0.06) { e.walkV = 0; return true; }
    const st = Math.min(d, v * dt);
    e.x += dx / d * st; e.z += dz / d * st;
    turn(e, Math.atan2(dx, dz), dt, 8);
    e.walkV = v;
    return d - st < 0.06;
}
function turn(e, want, dt, rate = 6) {
    let d = want - e.h;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    e.h += d * Math.min(1, dt * rate);
}
function her() { return onFoot() ? ctx.foot.pos : null; }
function step(e, dt, me) {
    e.t += dt;
    for (const k of ["talkT", "pointT", "waveT", "stopT", "shakeT", "faceT", "sayT"]) if (e[k] > 0) e[k] -= dt;
    if (e.kickT > 0) e.kickT -= dt;
    e.walkV = 0;
    if (e.kind === "civ") return;            // (a scene moves its own people)
    if (e.kind === "patrol") placeOnRoute(e);
    switch (e.state) {
        case "route":
            if (e.kind === "patrol") {
                const d = Math.hypot(e.rx - e.x, e.rz - e.z);
                if (d > 2.5) { walkTo(e, e.rx, e.rz, TUNE.brisk, dt); }     // (a jump in the clock: catch up)
                else { e.x = e.rx; e.z = e.rz; turn(e, e.rh, dt, 6); e.walkV = TUNE.walk; }
            } else if (e.home) {
                if (Math.hypot(e.home.x - e.x, e.home.z - e.z) > 0.1) walkTo(e, e.home.x, e.home.z, TUNE.walk, dt);
                else turn(e, e.home.h, dt, 3);
            }
            break;
        case "back": {
            const tx = e.kind === "patrol" ? e.rx : e.home.x, tz = e.kind === "patrol" ? e.rz : e.home.z;
            if (walkTo(e, tx, tz, TUNE.brisk * 0.75, dt)) e.state = "route";
            break;
        }
        case "go": if (e.to) walkTo(e, e.to.x, e.to.z, TUNE.brisk, dt); break;
        case "here": case "watch": case "talk": case "scene": break;
    }
    if (e.walkV > 0.05) e.phase += dt * (2.2 + e.walkV * 2.4);
    // face whoever they're dealing with; a soldier who isn't walking turns to her when she's close (not the Kotel's two)
    if (e.faceTo && (e.faceT > 0 || e.state === "here" || e.state === "watch" || e.state === "talk") && e.walkV < 0.05) turn(e, Math.atan2(e.faceTo.x - e.x, e.faceTo.z - e.z), dt, 7);
    else if (me && !e.quiet && e.walkV < 0.05 && e.state === "route" && e.kind !== "off" && Math.hypot(me.x - e.x, me.z - e.z) < 4) turn(e, Math.atan2(me.x - e.x, me.z - e.z), dt, 3);
}

// ── talking in bubbles ──
function anchorOf(e) {
    if (!e.anchor) { e.anchor = new THREE.Object3D(); e.anchor.name = "soldier:" + e.name; if (V.group) V.group.add(e.anchor); }
    e.anchor.position.set(e.x, e.y + (e.sit ? 1.55 : 1.95) * e.s, e.z);
    e.anchor.updateMatrixWorld(true);
    return e.anchor;
}
function bubble(e, text, dur = 3, own = true) {
    if (!text || ctx.skipping || !ctx.foot || !ctx.foot.say) return;
    try { ctx.foot.say(anchorOf(e), text, dur, { own }); } catch (err) { /* no bubbles */ }
    e.talkT = Math.min(dur, 2.2); e.sayT = dur;
    note("say", { who: e.name, text: text.slice(0, 40) });
}
function herSay(text, dur = 2.4) { const F = F_(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, text, dur, { own: true }); }

// ── TROUBLE ──
/** Something she did that a soldier would mind. kind: tram | scooter | bowl | any. → "refuse" | "unseen" | "warn" | "cool" | null */
export function trouble(kind, at = null) {
    if (!live()) return null;
    const me = at || her();
    if (!me) return null;
    if (V.t - V.lastTrouble < TUNE.gap) return null;
    const nx = RU.next(V.st, V.t, TUNE);
    if (nx.step === "refuse") { V.lastTrouble = V.t; watching(); note("trouble", { kind, step: "refuse" }); return "refuse"; }
    if (V.act) return null;                                    // (they're already on their way)
    const seer = whoSees(me);
    if (!seer) { V.unseen++; note("trouble", { kind, step: "unseen" }); emit("soldiers:trouble", { kind, step: "unseen" }); return "unseen"; }
    V.seen++;
    V.lastTrouble = V.t;
    V.st = RU.newDay(V.st, today());
    RU.apply(V.st, nx.step, V.t, TUNE);
    S.day = V.st.day; S.cools = V.st.cools; if (nx.step === "warn") S.warns++; saveSoon();
    walkOver(seer, nx.step, kind, nx.third);
    note("trouble", { kind, step: nx.step, third: nx.third, who: seer.name });
    emit("soldiers:trouble", { kind, step: nx.step, third: nx.third });
    return nx.step;
}
const _a = {}, _b = {};
/** The nearest soldier on duty who sees (me) — patrols + posts, never the Kotel's two or the off-duty ones. */
function whoSees(me) {
    const lp = toLocal(me.x, me.z, _a);
    let best = null, bd = 1e9;
    for (const e of V.ents) {
        if (e.kind !== "patrol" && e.kind !== "post") continue;
        if (e.state === "talk" || e.state === "scene") continue;
        const el = toLocal(e.x, e.z, _b), d = Math.hypot(lp.x - el.x, lp.z - el.z);
        if (d >= bd) continue;
        if (!RU.canSee(el.x, el.z, e.h - PL.ROT, lp.x, lp.z, TUNE, (ax, az, bx, bz) => sightBlocked(ax, az, bx, bz))) continue;
        best = e; bd = d;
    }
    return best;
}
function walkOver(a, step, kind, third) {
    const b = a.mate;
    V.act = { a, b, step, kind, third, phase: "go", t: 0 };
    try { if (!ctx.skipping) sfx.whistle(); } catch (e) { /* no audio */ }
    a.stopT = 1.2;
    for (const e of [a, b]) if (e) { e.state = "go"; e.to = { x: e.x, z: e.z }; }
}
function release() {
    const A = V.act;
    V.act = null;
    if (!A) return;
    for (const e of [A.a, A.b]) if (e && (e.state === "go" || e.state === "here" || e.state === "watch")) { e.state = "back"; e.faceTo = null; }
}
function tickAct(dt, me) {
    const A = V.act;
    if (!A) return;
    A.t += dt;
    const F = F_();
    if (A.phase === "go") {
        if (!me || ctx.state !== "footRun" || Math.hypot(me.x - A.a.x, me.z - A.a.z) > 40 || A.t > 14) { note("gaveUp"); release(); return; }
        // where they stop: in front of her, on their side; the second a step behind + to the side
        const dx = A.a.x - me.x, dz = A.a.z - me.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
        A.a.to.x = me.x + ux * TUNE.stand; A.a.to.z = me.z + uz * TUNE.stand;
        if (A.b) { A.b.to.x = me.x + ux * (TUNE.stand + 0.9) - uz * 0.9; A.b.to.z = me.z + uz * (TUNE.stand + 0.9) + ux * 0.9; }
        if (Math.hypot(A.a.to.x - A.a.x, A.a.to.z - A.a.z) < 0.15 || (A.t > 9 && d < 4)) {
            A.phase = "here"; A.t = 0;
            for (const e of [A.a, A.b]) if (e) { e.state = "here"; e.faceTo = { x: me.x, z: me.z }; }
            if (A.step === "warn") { bubble(A.a, pick(L.warn[A.kind] || L.warn.any), 3.6); A.a.pointT = 1.8; }
            else { bubble(A.a, A.third ? pick(L.again3) : pick(L.cool), 3.2); A.a.waveT = 0; A.a.pointT = 1.2; }
            if (F && F.lulu && me) { /* she looks at them */ F.lulu.obj.rotation.y = Math.atan2(A.a.x - me.x, A.a.z - me.z); }
        }
        return;
    }
    if (A.phase === "here") {
        if (me) for (const e of [A.a, A.b]) if (e) e.faceTo = { x: me.x, z: me.z };
        if (A.step === "warn") { if (A.t > 4) release(); return; }
        if (A.t > 2.8) startCard();
        return;
    }
    if (A.phase === "fadeIn" || A.phase === "hold" || A.phase === "fadeOut") { tickCard(dt); return; }
    if (A.phase === "watch") {
        if (me) for (const e of [A.a, A.b]) if (e) e.faceTo = { x: me.x, z: me.z };
        if (V.t >= V.st.coolUntil) {
            if (me && Math.hypot(me.x - A.a.x, me.z - A.a.z) < 25) bubble(A.a, pick(L.coolEnd), 3);
            A.a.waveT = 1.6;
            note("coolEnd");
            emit("soldiers:coolEnd", {});
            release();
        }
    }
}

// ── the cool-down: a short black card, she's sat on the nearest bench, they stand by for 20 s of play ──
css("soldiers", `
#soldCard { position: fixed; inset: 0; z-index: 940; background: #000; opacity: 0; pointer-events: none; transition: opacity .42s ease;
  display: flex; align-items: center; justify-content: center; padding: 0 28px; }
#soldCard.on { opacity: 1; }
#soldCard p { color: #F4EDE0; font: 700 clamp(17px, 2.6vw, 26px)/1.3 Fredoka, Arial, sans-serif; text-align: center; max-width: 30em; margin: 0;
  opacity: 0; transform: translateY(6px); transition: opacity .5s ease .25s, transform .5s ease .25s; }
#soldCard.on p { opacity: 1; transform: none; }
`);
function cardEl() {
    let el = document.getElementById("soldCard");
    if (!el) { el = document.createElement("div"); el.id = "soldCard"; el.innerHTML = "<p></p>"; document.body.appendChild(el); }
    return el;
}
function findSeat(me) {
    const U = ctx.useit && ctx.useit.debug;
    if (!U || !U.seatsNear || !me) return null;
    const FR = (ctx.useit.tune && ctx.useit.tune.FRONT) || 0.75;
    let best = null, bd = 1e9;
    for (const b of U.seatsNear(me.x, me.z, TUNE.seatR)) {
        if ((b.kind && b.kind !== "bench") || b.moving) continue;
        if (V.ents.some(e => e.sit && Math.hypot(e.x - b.x, e.z - b.z) < 1.2)) continue;      // (the falafel guy's bench is his)
        const d = Math.hypot(b.x - me.x, b.z - me.z);
        if (d < bd) { bd = d; best = b; }
    }
    if (!best) return null;
    const fr = best.front != null ? best.front : FR;
    return Object.assign({}, best, { sx: best.stand ? best.stand.x : best.x + Math.sin(best.rot) * fr, sz: best.stand ? best.stand.z : best.z + Math.cos(best.rot) * fr });
}
function startCard() {
    const A = V.act;
    const seat = findSeat(her());
    if (!seat) { A.phase = "watch"; V.st.coolUntil = V.t + TUNE.cool; coolStarted(A, null); return; }
    A.seat = seat; A.phase = "fadeIn"; A.t = 0;
    const el = cardEl();
    el.querySelector("p").textContent = L.card;
    el.classList.add("on");
    V.card = el;
}
function tickCard(dt) {
    const A = V.act;
    if (A.phase === "fadeIn" && A.t > 0.48) {
        // behind the black: she's on the bench, they stand in front of it
        const F = F_(), b = A.seat;
        if (F && F.pos && b) {
            F.pos.set(b.sx, 0, b.sz);
            if (F.vel) F.vel.set(0, 0, 0);
            if (F.lulu) { F.lulu.obj.position.set(b.sx, 0, b.sz); F.lulu.obj.rotation.y = b.rot + Math.PI; }
            const fx = Math.sin(b.rot), fz = Math.cos(b.rot), px = Math.cos(b.rot), pz = -Math.sin(b.rot);
            const spots = [[2.3, -0.55], [2.5, 0.6]];
            [A.a, A.b].forEach((e, i) => { if (!e) return; e.x = b.sx + fx * spots[i][0] + px * spots[i][1]; e.z = b.sz + fz * spots[i][0] + pz * spots[i][1]; e.h = b.rot + Math.PI; e.state = "watch"; e.faceTo = { x: b.sx, z: b.sz }; });
            // the picture: over her shoulder onto the two of them
            try { if (ctx.cam && ctx.cam.free) ctx.cam.free.reset(Math.atan2(fx, fz)); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); } catch (e) { /* */ }
            try { ctx.useit.debug.sit(b); } catch (e) { console.warn("[soldiers] sit", e); }
        }
        A.phase = "hold"; A.t = 0;
        return;
    }
    if (A.phase === "hold" && A.t > 1.3) { if (V.card) V.card.classList.remove("on"); A.phase = "fadeOut"; A.t = 0; return; }
    if (A.phase === "fadeOut" && A.t > 0.45) {
        endCard(); A.phase = "watch"; A.t = 0; V.st.coolUntil = V.t + TUNE.cool; coolStarted(A, A.seat);
        const a = A.a;
        bubble(a, pick(L.sit), 3);
        if (ctx.talkcam && ctx.talkcam.beat) { try { ctx.talkcam.beat({ spot: true, get x() { return a.x; }, get z() { return a.z; }, hh: 1.62, face: (x, z) => { a.faceTo = { x, z }; } }, 2.6); } catch (e) { /* */ } }
    }
}
function endCard(gone = false) {
    const el = V.card || (typeof document !== "undefined" && document.getElementById("soldCard"));
    if (el) el.classList.remove("on");
    V.card = null;
    if (gone && V.act && (V.act.phase === "fadeIn" || V.act.phase === "hold" || V.act.phase === "fadeOut")) V.act = null;
}
function coolStarted(A, seat) {
    note("cool", { seat: !!seat, third: !!A.third, cools: V.st.cools });
    emit("soldiers:cool", { seat: !!seat, third: !!A.third });
    emit("stat", { id: "soldiersBench", n: 1 });
    ruchie(A.third);
}
/** "They're still watching." — the trouble is refused while the time-out runs. */
function watching() {
    if (V.t - V.refuseT < 2.5) return;
    V.refuseT = V.t;
    herSay(pick(L.watching), 2.2);
}
// Dodah Ruchie hears: through the world-reacts gossip when it's on (a deed she — and so the family — knows), else one text;
// the third time that day, her comedy text either way (once a day)
let tellSet = false;
function ruchie(third) {
    const R = ctx.react;
    if (R && R.on && R.did) {
        if (!tellSet && TELL && TELL.kinds) { TELL.kinds["soldiers:cool"] = L.tell; tellSet = true; }
        try { R.did("soldiers:cool", { wild: 1 }, ["ruchie"], "street"); note("deed"); } catch (e) { /* */ }
        if (!third) return;
    }
    const key = today() + (third ? ":3" : ":1");
    if (S.texts === key || !ctx.phone || !ctx.phone.text) return;
    if (!third && V.st.cools > 1) return;
    S.texts = key; saveSoon();
    try { ctx.phone.text({ from: L.ruchie.from, emoji: "🧕", color: L.ruchie.color, msg: third ? L.ruchie.again : L.ruchie.first, thread: "ruchie", dur: 4 }); note("text", { third }); } catch (e) { /* */ }
}
/** A feature asks before a thing she'd do (renting a scooter, the roll button): true = refused now (she says why). */
export function refuse(kind = "") {
    if (!live() || V.t >= V.st.coolUntil) return false;
    watching();
    note("refused", { kind });
    return true;
}

// ── the detectors: what she does that's trouble (tram: an event; the scooter + a roll: read here) ──
on("town:tramNudge", () => { if (live()) trouble("tram"); });
function bump(p, me) {
    p.jumpT = 0.45; p.pointT = 1.4; p.lookAt = { x: me.x, z: me.z }; p.lookAtT = 2;
    if (p.kind === "walker" && !p.flee) { const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz) || 1; p.flee = { vx: dx / d * 3, vz: dz / d * 3, t: 0.5 }; }
    if (!V.hey) { V.hey = new THREE.Object3D(); if (V.group) V.group.add(V.hey); }
    V.hey.position.set(p.x, (p.look === "kid" ? 1.3 : 1.85), p.z); V.hey.updateMatrixWorld(true);
    try { if (ctx.foot.say && !ctx.skipping) ctx.foot.say(V.hey, pick(L.hey), 1.4); } catch (e) { /* */ }
}
function nearPed(me, r) {
    if (!CROWD.on) return null;
    let best = null, bd = r;
    for (const p of CROWD.peds) {
        if (p.quiet || p.kind === "bike" || p.pray) continue;
        const d = Math.hypot(p.x - me.x, p.z - me.z);
        if (d < bd) { bd = d; best = p; }
    }
    return best;
}
function detect(me) {
    if (!me || ctx.state !== "footRun") return;
    const F = F_();
    // 🛴 a rented scooter, fast, right through walkers (Tel Aviv)
    const R = scooterDebug && scooterDebug.R;
    if (R && R.on && F && F.vel) {
        const sp = Math.min(scooterDebug.SC.maxV, Math.hypot(F.vel.x, F.vel.z) * scooterDebug.SC.mul);
        if (sp > TUNE.scooterV) { const p = nearPed(me, TUNE.scooterR); if (p && V.t - V.lastTrouble >= TUNE.gap) { bump(p, me); trouble("scooter"); } }
    }
    // 🤸 a roll / a slide INTO somebody
    let fi = null;
    try { fi = footInfo(); } catch (e) { fi = null; }
    if (fi && fi.on && (fi.kind === "roll" || fi.kind === "slide") && fi.n !== V.bowlN) {
        const p = nearPed(me, TUNE.bowlR);
        if (p) { V.bowlN = fi.n; bump(p, me); trouble("bowl"); }
    }
}

// ── ✋ talk to a soldier (not the Kotel's two) ──
const talkable = e => !e.quiet && e.kind !== "civ" && e.drawn && (e.state === "route" || e.state === "back" || e.state === "talk") && !(e.notShabbos && shabbos());
const spot = {
    r: TUNE.talkR, short: "TALK",
    pos() {
        V.near = null;
        if (!live() || !onFoot() || V.act || V.scene) return null;
        const me = ctx.foot.pos;
        let bd = TUNE.talkR + 0.4;
        for (const e of V.ents) { if (!talkable(e)) continue; const d = Math.hypot(e.x - me.x, e.z - me.z); if (d < bd) { bd = d; V.near = e; } }
        return V.near ? { x: V.near.x, z: V.near.z } : null;
    },
    label() { return V.near ? `🪖 TALK TO ${V.near.name.toUpperCase()}` : null; },
    act() { if (V.near) talk(V.near); },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
const reactOn = () => !!(ctx.react && ctx.react.on);
export async function talk(e) {
    if (!e || V.talking) return;
    V.talking = e;
    const me = her(), pair = [e, e.mate].filter(Boolean);
    for (const x of pair) { x.prevState = x.state; x.state = "talk"; x.faceTo = me ? { x: me.x, z: me.z } : null; }
    S.talks++; saveSoon();
    if (ctx.talkcam && ctx.talkcam.beat) { try { ctx.talkcam.beat({ spot: true, get x() { return e.x; }, get z() { return e.z; }, hh: e.sit ? 1.1 : 1.62, face: (x, z) => { e.faceTo = { x, z }; } }, 3); } catch (err) { /* */ } }
    const who = `🪖 ${e.name}`, o = { emoji: "🪖", color: "#556B2F" };
    try {
        const own = e.kind === "off" ? L.off[e.off] : null;
        const first = own ? own[e.li++ % own.length] : e.met ? pick(L.duty) : pick(L.hello);
        e.met = true; e.talkT = 3;
        const opts = [L.menu.hi, L.menu.way];
        if (reactOn()) opts.push(L.menu.nice, L.menu.rank);
        opts.push(L.menu.no);
        const i = await choose(who, first, opts, o);
        const pickd = opts[i];
        if (pickd === L.menu.hi) { e.waveT = 1.4; await say(who, own ? own[e.li++ % own.length] : L.duty[e.li++ % L.duty.length], o); }
        else if (pickd === L.menu.way) await way(e, who, o);
        else if (pickd === L.menu.nice) { e.waveT = 1.8; emit("soldiers:nice", {}); await say(who, pick(L.nice), o); await way(e, who, o); }
        else if (pickd === L.menu.rank) { e.talkT = 3; await say(who, pick(L.rank), o); }
        note("talk", { who: e.name, chose: String(pickd || "").slice(0, 12) });
    } catch (err) { console.warn("[soldiers] talk", err); }
    for (const x of pair) { x.state = x.kind === "patrol" ? "back" : "route"; if (x.pointT <= 0) x.faceTo = null; }
    V.talking = null;
}
async function way(e, who, o) {
    const list = (L.way[V.town] || []).filter(w => ctx.pins && ctx.pins.get && ctx.pins.get(w.pin));
    if (!list.length) { await say(who, L.wayNone, o); return; }
    const i = await choose(who, L.wayAsk, list.map(w => w.label).concat([L.wayNo]), o);
    const w = list[i];
    if (!w) return;
    const t = W(w.to[0], w.to[1]);
    e.faceTo = { x: t.x, z: t.z }; e.faceT = 4.5; e.pointT = 4.5;
    try { ctx.pins.ping(w.pin, { from: "soldiers" }); } catch (err) { /* */ }
    note("way", { pin: w.pin });
    emit("soldiers:way", { pin: w.pin });
    await say(who, w.line, o);
}

// ── the little scenes: they stop someone else's small trouble ──
const _p = new THREE.Vector3();
function onScreen(x, z) { const cam = ctx.camera; if (!cam) return true; _p.set(x, 1.2, z).project(cam); return _p.z < 1 && Math.abs(_p.x) < 0.85 && Math.abs(_p.y) < 0.85; }
function civ(o) { return person(Object.assign({ kind: "civ", state: "scene", kit: {}, cols: { top: col(pick(CIV.tops)), bot: col(pick(CIV.bots)), hair: col(pick(CIV.hair)) } }, o)); }
function sceneCheck(dt, me) {
    if (V.scene) { tickScene(dt, me); return; }
    V.sceneChk -= dt;
    if (V.sceneChk > 0) return;
    V.sceneChk = 1;
    let pair = null;
    if (me) for (const e of V.ents) {
        if (e.kind !== "patrol" || e.role !== "a" || e.state !== "route" || !e.mate || e.mate.state !== "route") continue;
        const d = Math.hypot(e.x - me.x, e.z - me.z);
        if (d > TUNE.sceneNear || d < 6 || !onScreen(e.x, e.z)) continue;
        pair = e; break;
    }
    const env = { t: V.t, last: V.sceneT, engaged: !!(ctx.engaged && ctx.engaged("abroad")), dialog: !!ctx.dialogOpen, busy: !!(ctx.calm && ctx.calm.busy),
        walking: ctx.state === "footRun" && !!(F_() && F_().phase === "walk"), cool: V.t < V.st.coolUntil || !!V.act, near: !!pair };
    if (!RU.sceneOk(env, TUNE)) return;
    startScene(SCENE_ORDER[S.scenes % SCENE_ORDER.length], pair);
}
/** Start a scene by the pair led by `a` (tests: ctx.soldiers.debug.scene(kind)). */
export function startScene(kind, a) {
    if (!a || V.scene || !SCENES[kind]) return false;
    const b = a.mate, h = a.h, fx = Math.sin(h), fz = Math.cos(h), px = Math.cos(h), pz = -Math.sin(h);
    for (const e of [a, b]) { e.state = "scene"; e.faceTo = null; }
    const sc = V.scene = { kind, a, b, t: 0, beat: 0, beatT: 0, people: [], phase: "in" };
    if (kind === "scooter") {
        const x = civ({ x: a.x + fx * 14, z: a.z + fz * 14, h: h + Math.PI, y: 0.16, ride: true });
        sc.people.push(x); sc.x = x;
    } else if (kind === "line") {
        const cx = a.x + fx * 3.4 + px * 0.6, cz = a.z + fz * 3.4 + pz * 0.6;
        const x = civ({ x: cx + fx * 0.6, z: cz + fz * 0.6, h: h + Math.PI }), y = civ({ x: cx - fx * 0.6, z: cz - fz * 0.6, h });
        x.cols.bot = col("#212121"); y.cols.top = col("#FFFFFF");
        sc.people.push(x, y); sc.x = x; sc.y = y; sc.mid = { x: cx + px * 0.75, z: cz + pz * 0.75 };
    } else if (kind === "ball") {
        const x = civ({ x: a.x + fx * 8 - px * 2.4, z: a.z + fz * 8 - pz * 2.4, h: 0, s: 0.62 });
        x.h = Math.atan2(a.x - x.x, a.z - x.z);
        sc.people.push(x); sc.x = x; sc.ball = { x: x.x, z: x.z, tx: a.x + fx * 0.6, tz: a.z + fz * 0.6, v: 3.2, owner: { cols: null } };
    }
    S.scenes++; saveSoon();
    V.sceneT = V.t;
    note("scene", { kind });
    emit("soldiers:scene", { kind, phase: "start" });
    return true;
}
function beat(sc, i) {
    const [who, line] = SCENES[sc.kind].beats[i];
    const e = who === "a" ? sc.a : who === "b" ? sc.b : who === "x" ? sc.x : sc.y;
    if (e) bubble(e, line, 2.4, true);
}
function tickScene(dt, me) {
    const sc = V.scene, a = sc.a, b = sc.b;
    sc.t += dt;
    for (const e of sc.people) { e.t += dt; for (const k of ["talkT", "shakeT", "waveT", "pointT"]) if (e[k] > 0) e[k] -= dt; e.walkV = 0; }
    const beats = SCENES[sc.kind].beats;
    const say1 = () => { if (sc.beat < beats.length && sc.t >= sc.beatT) { beat(sc, sc.beat); sc.beat++; sc.beatT = sc.t + 2.5; } };
    if (sc.kind === "scooter") {
        const x = sc.x;
        if (sc.phase === "in") {
            const d = Math.hypot(x.x - a.x, x.z - a.z);
            if (d < 8) { a.stopT = 1; turn(a, Math.atan2(x.x - a.x, x.z - a.z), dt, 6); }
            if (d > 2.6) { walkTo(x, a.x, a.z, 3.8, dt); x.walkV = 0; } else { sc.phase = "talk"; sc.beatT = 0; }
        } else if (sc.phase === "talk") {
            a.faceTo = { x: x.x, z: x.z }; turn(a, Math.atan2(x.x - a.x, x.z - a.z), dt, 6); turn(b, Math.atan2(x.x - b.x, x.z - b.z), dt, 4);
            say1();
            if (sc.beat >= beats.length && sc.t > sc.beatT) { sc.phase = "out"; sc.outT = 0; x.ride = false; x.y = 0; sc.away = { x: x.x + (x.x - a.x) * 6, z: x.z + (x.z - a.z) * 6 }; }
        } else {
            sc.outT += dt;
            walkTo(x, sc.away.x, sc.away.z, 1.1, dt); x.phase += dt * 5;
            if (sc.outT > 7) endScene();
        }
        return;
    }
    if (sc.kind === "line") {
        const x = sc.x, y = sc.y;
        if (sc.phase === "in") {
            x.talkT = y.talkT = 1;
            if (sc.beat < 2) say1();
            else if (walkTo(b, sc.mid.x, sc.mid.z, 1.6, dt)) { b.phase += 0; sc.phase = "talk"; }
            else b.phase += dt * 6;
        } else if (sc.phase === "talk") {
            turn(b, Math.atan2(x.x - b.x, x.z - b.z), dt, 4);
            if (sc.beat === 2) { say1(); x.shakeT = y.shakeT = 0; }
            else if (sc.beat >= 3) { x.shakeT = y.shakeT = 1; turn(x, Math.atan2(y.x - x.x, y.z - x.z), dt, 6); turn(y, Math.atan2(x.x - y.x, x.z - y.z), dt, 6); }
            if (sc.beat >= 3) say1();
            if (sc.beat >= beats.length && sc.t > sc.beatT) { sc.phase = "out"; sc.outT = 0; }
        } else {
            sc.outT += dt;
            walkTo(x, x.x + (x.x - y.x) * 3, x.z + (x.z - y.z) * 3, 1.2, dt); walkTo(y, y.x + (y.x - x.x) * 3, y.z + (y.z - x.z) * 3, 1.2, dt);
            x.phase += dt * 5; y.phase += dt * 5;
            if (sc.outT > 6) endScene();
        }
        return;
    }
    if (sc.kind === "ball") {
        const x = sc.x, B = sc.ball;
        if (sc.phase === "in") {
            if (sc.beat === 0) say1();
            const dx = B.tx - B.x, dz = B.tz - B.z, d = Math.hypot(dx, dz);
            if (d > 0.1) { const st = Math.min(d, B.v * dt); B.x += dx / d * st; B.z += dz / d * st; turn(a, Math.atan2(B.x - a.x, B.z - a.z), dt, 5); }
            else { sc.phase = "kick"; a.kickT = 0.4; sc.beatT = 0; B.tx = x.x; B.tz = x.z; B.v = 4.2; }
        } else if (sc.phase === "kick") {
            if (sc.beat === 1) say1();
            const dx = B.tx - B.x, dz = B.tz - B.z, d = Math.hypot(dx, dz);
            if (d > 0.4) { const st = Math.min(d, B.v * dt); B.x += dx / d * st; B.z += dz / d * st; }
            else { sc.phase = "talk"; x.waveT = 1.6; }
        } else if (sc.phase === "talk") {
            say1();
            if (sc.beat >= beats.length && sc.t > sc.beatT) { sc.phase = "out"; sc.outT = 0; sc.away = { x: x.x + (x.x - a.x) * 4, z: x.z + (x.z - a.z) * 4 }; }
        } else {
            sc.outT += dt; walkTo(x, sc.away.x, sc.away.z, 1.4, dt); x.phase += dt * 6;
            B.x = x.x + Math.sin(x.h) * 0.4; B.z = x.z + Math.cos(x.h) * 0.4;
            if (sc.outT > 6) endScene();
        }
    }
}
function endScene() {
    const sc = V.scene;
    if (!sc) return;
    V.ents = V.ents.filter(e => !sc.people.includes(e));
    for (const e of sc.people) if (e.anchor && e.anchor.parent) e.anchor.parent.remove(e.anchor);
    for (const e of [sc.a, sc.b]) if (e) { e.state = "back"; e.faceTo = null; }
    V.scene = null;
    note("sceneEnd", { kind: sc.kind });
    emit("soldiers:scene", { kind: sc.kind, phase: "end" });
}

// ── drawing (only near her: a full figure within TUNE.draw, the crowd's far figure out to TUNE.far, nothing beyond) ──
const _fwd = new THREE.Vector3();
const POSE = { walk: 0, sit: false, eat: false, phone: false, talk: false, point: false, wave: false, stop: false, shake: false, kick: 0, calm: false, hands: false, still: false };
function draw(me) {
    const Fg = V.figs;
    if (!Fg) return;
    const cx = me ? me.x : ctx.camera.position.x, cz = me ? me.z : ctx.camera.position.z;
    Fg.begin();
    let n = 0;
    const shab = shabbos();
    // the phone budget (Zion Square already sits near 600k triangles sideways): nothing behind the camera, and only the
    // nearest TUNE.full people get a full figure — anyone else near is the one-draw far figure
    const cam = ctx.camera;
    if (cam) cam.getWorldDirection(_fwd);
    const near = [];
    for (const e of V.ents) {
        e.drawn = false; e._d = -1;
        if (e.notShabbos && shab) continue;
        const d = Math.hypot(e.x - cx, e.z - cz);
        if (d > TUNE.far) continue;
        if (cam) {
            const vx = e.x - cam.position.x, vz = e.z - cam.position.z, vd = Math.hypot(vx, vz) || 1;
            if (vd > 3 && (vx * _fwd.x + vz * _fwd.z) / vd < -0.35) continue;      // behind the camera: not drawn at all
        }
        e._d = d;
        if (d <= TUNE.draw) near.push(e);
    }
    // (whoever is in a scene / a talk / walking over to her comes first: they're the ones on stage)
    const key = e => e._d - (e.kind === "civ" || (e.state && e.state !== "route") ? 1000 : 0);
    near.sort((a, b) => key(a) - key(b));
    const cap = V.scene ? TUNE.full + 2 : TUNE.full;      // (a scene's two people on top, for its minute)
    for (let i = cap; i < near.length; i++) near[i]._d = TUNE.draw + 1;
    for (const e of V.ents) {
        if (e._d < 0) continue;
        const d = e._d;
        if (d > TUNE.draw) { Fg.far(e); continue; }
        const o = POSE;
        o.walk = e.walkV || (e.kind === "civ" && e.ride ? 0 : 0); o.sit = e.sit; o.eat = e.off === "falafel"; o.phone = e.off === "phone";
        o.talk = e.talkT > 0 || (e.kind === "civ" && V.scene && V.scene.kind === "line" && V.scene.phase === "in");
        o.point = e.pointT > 0; o.wave = e.waveT > 0; o.stop = e.stopT > 0; o.shake = e.shakeT > 0; o.kick = e.kickT > 0 ? 1 - e.kickT / 0.4 : 0;
        o.calm = e.quiet; o.hands = (e.kind === "post" || e.quiet) && e.state === "route"; o.still = false;
        if (Fg.pose(e, o)) { e.drawn = true; n++; }
        if (e.ride) Fg.thing("scooter", e, e.x, 0, e.z, e.h);
    }
    if (V.scene && V.scene.kind === "scooter" && V.scene.x && !V.scene.x.ride) { const x = V.scene.x; Fg.thing("scooter", x, x.x + Math.cos(x.h) * 0.45, 0, x.z - Math.sin(x.h) * 0.45, x.h); }
    if (V.scene && V.scene.ball) { const B = V.scene.ball; Fg.thing("ball", B.owner, B.x, 0, B.z, 0); }
    Fg.end();
    V.drawn = n;
}

// ── every frame while she's in a town abroad ──
addActivity("soldiers", () => live() && (!!V.act || V.t < V.st.coolUntil));
hook("hud", dt => {
    dt = Math.min(0.1, dt || 1 / 60);
    if (!live()) { if (V.group) drop(); return; }
    if (V.town !== townId() || !V.figs) { build(townId()); if (!V.figs) return; }
    V.t += dt;
    const me = her();
    for (const e of V.ents) step(e, dt, me);
    tickAct(dt, me);
    detect(me);
    sceneCheck(dt, me);
    draw(me);
});
on("town:leave", () => drop());
on("title", () => drop());

ctx.soldiers = {
    get on() { return SWITCH.on; },
    live, refuse, trouble,
    get cooling() { return live() && V.t < V.st.coolUntil; },
    debug: {
        V, S, SW: SWITCH, TUNE, RU, talk, startScene, endScene, build, drop, findSeat, whoSees,
        stats: () => (V.figs ? V.figs.stats() : { calls: 0, tris: 0 }),
        /** Tests: the people out now → [{ id, kind, name, x, z, h, state, drawn, quiet, grp }] */
        list: () => V.ents.map(e => ({ id: e.id, kind: e.kind, off: e.off || "", name: e.name, x: +e.x.toFixed(2), z: +e.z.toFixed(2), h: +e.h.toFixed(2), state: e.state, drawn: !!e.drawn, quiet: !!e.quiet, grp: e.grp || "", role: e.role || "" })),
        /** Tests: put a pair's leader (or any by id) where she can / can't see (world x, z, heading). */
        place(id, x, z, h) { const e = V.ents.find(q => q.id === id); if (!e) return false; e.x = x; e.z = z; e.h = h; if (e.kind === "patrol") { e.path = [[x, z], [x + Math.sin(h) * 0.01, z + Math.cos(h) * 0.01]]; e.len = 1e9; e.u0 = 0; e.lat = 0; } else e.home = { x, z, h }; return true; },
        reset() { V.st = { warnT: -1e9, coolUntil: 0, cools: 0, day: "" }; V.lastTrouble = -1e9; V.act = null; V.sceneT = -1e9; V.log.length = 0; V.seen = V.unseen = 0; S.day = ""; S.cools = 0; S.texts = ""; S.scenes = 0; endCard(); saveSoon(); },
    },
};
