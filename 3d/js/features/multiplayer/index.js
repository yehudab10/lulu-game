// features/multiplayer — 🌐 SHARED ROAD (port of src/10f-multiplayer.js).
//
// 2D and 3D players on the SAME relay (protocol v1, MULTIPLAYER.md): ghosts with
// nametags (3D: translucent cars in their skin colour / walking Lulus), honks +
// waves + the six emotes, curated rider names, the EVERYONE lobby and 4-letter
// FRIEND rooms (switch without disconnecting), FRIEND RACES to 200k, TAG, BONK!,
// SLIPSTREAM (+8%), CONVOY (×1.5 score), party record toasts, the daily
// leaderboard + wanted posters board, and PARTY PARKING (a friend room shares
// one seeded lot; members' cars appear as ghosts in it).
//
// Files: net.js (protocol, party logic, the 2D↔3D scale) · ghosts.js (3D ghosts)
//        ui.js (screen, HUD chips, overlay, emote wheel).
//
// Service ctx.mp: { open(from), connect(room), disconnect(), emote(idx), connected, riders,
//   parkingRng(), parkingSpotIndex(), parkingGhosts(), postWanted(charges), wantedList(), scoresList() }
// Events emitted: mp:status, mp:riders, mp:race, mp:honk, stat {mpEmotes, mpRaceWins, mpBonks}
// Consumed: run:start (cruise auto-join), run:end (daily score), honk, arrest / law:arrest / jail (wanted board)
import * as THREE from "three";
import { ctx, on, emit, hook, addMenuItem } from "../../core/ctx.js";
import { save3d, shared } from "../../core/save.js";
import { startRun } from "../../core/driving.js";
import { addTouchButton, input, rumble } from "../../input.js";
import * as H from "../../hud.js";
import { showTitle } from "../../core/screens.js";
import * as N from "./net.js";
import * as WC from "./worldclock.js";
import { roomFor, baseOf } from "./place.js";
import * as MEMORY from "./memory.js";
import "./roommem.js";      // (🧠 ctx.roomMemory — a room remembers, golden rule 11 (d))
import { MP, DI_PER_M, X_PER_M, X_MID } from "./net.js";
import { updateGhosts, clearGhosts, ghostStats, ghostAt, tagOnScreen, encDebug, eachGhost } from "./ghosts.js";
import * as U from "./ui.js";
import { tone } from "../parking/sfx.js";
import { worldClockAt } from "../../core/daytime.js";

const tmp = {};

/** One emote system: the party feature's 8-gesture wheel is THE wheel (strangers too); the old 6-emoji one only without it. */
const partyWheel = () => !!ctx.emotes && ctx.enabled("party");

// ── the service other features (and parking) use ─────────────────────────
ctx.mp = {
    open: from => U.openSharedRoad(from),
    connect: (room = "lobby") => N.connect(room, room === "lobby" ? "everyone" : "friend"),
    disconnect: (optOut = true) => N.disconnect(optOut),
    emote: idx => N.sendEmote(idx),
    /** One of the party's 8 gestures (party/emotes.js) to everyone around — on the emote event already sent. */
    gesture: g => N.sendGesture(g),
    /** 🛣️ Other players on the highway near highway spot `near` (on its lap): [{ s, d }] — the shared traffic holds back
     *  behind them on this screen (party/index.js › worldRoadTick). */
    roadPeers: near => {
        const out = [];
        for (const id in MP.peers) {
            const p = MP.peers[id], W = p.w;
            if (!W || W.z !== "" || MP.clock - W.at > 4 || p.in) continue;
            const s = N.lapNear(W.ca, near);
            if (Math.abs(s - near) < 400 && Number.isFinite(W.cb)) out.push({ s, d: W.cb });
        }
        return out;
    },
    /** Other players around and she's out in the world (the emote wheel's for them). */
    get social() { return !!(me.social && me.inWorld); },
    get connected() { return MP.connected; },
    get riders() { return N.riderCount(); },
    get room() { return MP.roomKind === "place" ? "lobby" : MP.room; },   // (🌍 a place room is "the everyone world" to the rest of the game)
    get placeRoom() { return MP.roomKind === "place" ? MP.room : null; },
    parkingRng: N.parkingRng,
    parkingSpotIndex: N.parkingSpotIndex,
    parkingGhosts: N.parkingGhosts,
    postWanted: N.postWanted,
    wantedList: N.wantedList,
    scoresList: N.scoresList,
    _debug: MP,
};

// ── where am I? (driving, walking or parking) ───────────────────────────
function footPos() {
    const f = ctx.foot;
    if (!f) return null;
    const p = f.pos || (f.obj && f.obj.position) || (f.person && f.person.obj && f.person.obj.position) || (f.lulu && (f.lulu.position || (f.lulu.obj && f.lulu.obj.position)));
    return p && typeof p.x === "number" ? p : null;
}
const me = { s: 0, d: 0, sp: 0, foot: false, driving: false, sending: false, hidden: false, inWorld: false, vk: "car",
    zone: "", lx: 0, lz: 0, h: 0, w: null };
const r1 = v => Math.round(v * 10) / 10;
function myPose() {
    const car = ctx.car;
    const def = ctx.states[ctx.state] || {};
    const foot = !!(ctx.foot && ctx.foot.active);
    // out in the open world (a road, a town, on foot outside) — anywhere else (indoors, a scene, a menu, Dina's
    // mode) she's "~": hidden from everyone, ghosts hidden from her, the horn / emotes don't go out
    // (a 🎉 party: only its 🌍 Free Roam is the open world — a race / dash / tag / road trip keeps strangers out)
    const pa = ctx.party && ctx.party.active ? ctx.party : null;
    const partyBusy = !!pa && !(pa.activity && pa.activity.k === "roam");
    me.inWorld = (!!def.driving || ctx.state === "footRun") && !partyBusy;
    // inside a PUBLIC room (a shop, the bank, the terminal, the lanes… — together/rooms.js › publicRoom; never a house,
    // never Ima's) she stays online: her spot in the room rides along as d.in, and nobody draws her out on the street
    const pr = !partyBusy && ctx.state === "interior" && ctx.together && ctx.together.publicRoom ? ctx.together.publicRoom() : null;
    me.in = pr ? [pr.id, pr.inst, pr.x, pr.z, pr.h, pr.bits] : null;
    me.ic = pr && pr.rc ? pr.rc : null;                    // (…and the people of the scene she's in there — ids + poses, ≤ 8 rows)
    me.pt = pa && pa.code ? N.partyTag(pa.code) : null;
    me.foot = foot;
    me.driving = !!def.driving && !foot;
    me.parking = ctx.state === "parking";
    me.sending = (me.inWorld && !ctx.view) || me.parking || !!me.in;
    // riding along in a friend's car (openworld's ride): strangers see the driver's car, not a second one under it
    const riding = !!(ctx.openworld && ctx.openworld.riding);
    me.hidden = !me.sending;
    me.s = car ? car.s : 0; me.d = car ? car.d : 0; me.sp = car ? car.speed : 0;
    const T = ctx.town, inTown = !!(T && T.active && T.plan);
    let wx = car ? car.pos.x : 0, wz = car ? car.pos.z : 0, yaw = car ? car.h : 0;
    if (me.in && me.outAt) { wx = me.outAt.x; wz = me.outAt.z; }
    if (foot) {
        const fp = footPos();
        if (fp) { wx = fp.x; wz = fp.z; }
        const fv = ctx.foot.netVel;
        me.sp = fv ? Math.hypot(fv.x, fv.z) : typeof ctx.foot.speed === "number" ? ctx.foot.speed : 1.3;
        if (typeof ctx.foot.facing === "number") yaw = ctx.foot.facing;
        if (fp && ctx.world && !inTown) {
            const n = ctx.world.road.nearest(fp.x, fp.z, car.s, tmp);
            me.s = n.s; me.d = n.d;
        }
    }
    if (me.parking || me.in) me.sp = 0;
    if (me.inWorld) me.outAt = { x: wx, z: wz };       // (the last spot outside: where she's "standing" while in a room)
    me.zone = !me.sending || me.parking || riding ? "~" : inTown ? String(T.id || "") : "";
    if (me.zone === "" && ctx.world) {
        // the highway: road distance + offset + heading relative to the road (riders' roads can bend differently)
        ctx.world.road.point(me.s, 0, tmp);
        me.h = yaw - tmp.h;
        me.w = ["", r1(me.s), r1(me.d), Math.round(Math.atan2(Math.sin(me.h), Math.cos(me.h)) * 100) / 100];
    } else if (inTown && me.zone !== "~") {
        const O = T.plan.ORIGIN;
        me.lx = wx - O.x; me.lz = wz - O.z; me.h = yaw;
        me.w = [me.zone, r1(me.lx), r1(me.lz), Math.round(Math.atan2(Math.sin(yaw), Math.cos(yaw)) * 100) / 100];
        // a 2D rider sees a 3D rider in town as parked by that town's exit
        me.s = T.highwayS || me.s; me.d = 9; me.sp = 0;
    } else me.w = ["~", 0, 0, 0];
    // (ci/fedprison) a room that is ONE place for everyone (together's ZONED — the federal camp): a fixed zone on the wire,
    //  so every player inside, wherever she was arrested, lands in one place room ("WT" + zone) and sees the others
    if (pr && pr.zone && me.zone !== "~") { me.zone = pr.zone; me.w = [pr.zone, 0, 0, 0]; }
    const veh = ctx.foot && ctx.foot.vehicle;   // a borrowed ride, if the foot feature exposes one
    if (!foot && veh && veh.kind) { me.vk = "borrowed"; me.ct = veh.ct || 0; me.co = veh.color || "#E53935"; }
    else me.vk = (ctx.G && ctx.G.vehicleKind) || "car";
    // her look, so everyone sees her the way friends do (stage 3, "no ghosts"): hair colour + the outfit's compact
    // form (features/clothes) — read every couple of seconds, not per frame
    if (!me.lookAt || performance.now() - me.lookAt > 2000) {
        me.lookAt = performance.now();
        const s2 = shared.get();
        me.hc = typeof s2.luluHair === "string" && /^#[0-9a-fA-F]{6}$/.test(s2.luluHair) ? s2.luluHair : null;
        me.dc = typeof s2.decor === "string" && s2.decor !== "none" && /^[a-z0-9_]{1,16}$/.test(s2.decor) ? s2.decor : null;   // (her bling)
        me.hn = typeof s2.horn === "string" && s2.horn !== "beep" && /^[a-z0-9_]{1,16}$/.test(s2.horn) ? s2.horn : null;      // (her horn)
        me.hs = typeof s2.luluHairStyle === "string" && s2.luluHairStyle !== "sheitel" && /^[a-z]{1,12}$/.test(s2.luluHairStyle) ? s2.luluHairStyle : null;
        let ot = null;
        try { if (ctx.clothes && ctx.clothes.encode) { const o = ctx.clothes.encode(ctx.clothes.shown()); ot = /[^,]/.test(o) ? o : null; } } catch (e) { ot = null; }
        me.ot = ot;
    }
    // what's in her hand / on her head on foot (features/houseitems) — everyone sees the same props she does
    const HI = foot && ctx.houseitems ? ctx.houseitems : null;
    me.hi = HI ? HI.shown : null; me.hw = HI ? HI.worn : null;
    me.ha = HI ? HI.wireAct : null;          // (what she just DID with it — [code, seq], ~1.2 s; ci/props)
    // 🛣️ her world claims still standing (a car she stopped / flagged): for whoever arrives after the one-time event
    { let cl = null; try { cl = ctx.party && ctx.party.worldClaimList ? ctx.party.worldClaimList() : null; } catch (e) { cl = null; } me.cl = cl; }
    // in a police chase: her heat (law's stars) — everyone near her draws the cruisers on her tail (ghosts.js chaseTick)
    me.ch = MP.testHeat ? Math.min(5, MP.testHeat | 0) : ctx.law && ctx.law.chasing ? Math.max(1, Math.min(5, ctx.law.wanted | 0)) : 0;   // (MP.testHeat: tests)
    // 🎭 her encounter's cars near her (≤ 3, within 110 m): strangers see them as puppets around her (net.js ENC_KINDS) — not
    // in a group (friends get the group's own presence), not law's units (the chase above draws those)
    me.ec = !(ctx.party && ctx.party.active) ? encounterCars(foot) : null;       // (on foot too: measured from where she walks)
    // 🐾 her pet (features/pets/net.js › mine: null when she has none with her) — everyone near her draws it
    { let pe = null; try { pe = ctx.pets && ctx.pets.wireNow ? ctx.pets.wireNow() : null; } catch (e) { pe = null; } me.pe = pe; }
    { let dl = null; try { dl = ctx.drlulu && ctx.drlulu.wireNow ? ctx.drlulu.wireNow() : null; } catch (e) { dl = null; } me.dl = dl; try { me.dm = ctx.drlulu && ctx.drlulu.mineWire ? ctx.drlulu.mineWire() : null; } catch (e) { me.dm = null; } }
    { let az = null; try { az = ctx.animals && ctx.animals.wire ? ctx.animals.wire() : null; } catch (e) { az = null; } me.az = az; }      // (🐑 the loose animals she is moving: features/animals)
    me.mh = ctx.hands && ctx.hands.wire ? ctx.hands.wire() : null;          // (🙌 her hands on something several people hold: features/hands)
    // 🎳 her game in the alley (a public room): everyone in the alley watches it on its lane (lanes/net.js publicWire)
    { let bw = null; try { bw = me.in && me.in[0] === "lanes" && ctx.lanes && ctx.lanes.publicWire ? ctx.lanes.publicWire() : null; } catch (e) { bw = null; } me.bw = bw; }
    // 🏓 her game at a table in a public room: everyone in it watches (pingpong/net.js)
    { let tt = null; try { tt = me.in && ctx.pingpong && ctx.pingpong.publicWire ? ctx.pingpong.publicWire() : null; } catch (e) { tt = null; } me.tt = tt; }
    // 🎡 at the casino: when she walked in + the roulette spin she has a bet on (features/casino/roulette.js — who draws the shared wheel's number)
    { let cr = null; try { cr = me.in && me.in[0] === "casino" && ctx.casino && ctx.casino.publicWire ? ctx.casino.publicWire() : null; } catch (e) { cr = null; } me.cr = cr; }
    // her foot code — the same one friends get (d.x.f): a roll / slide / vault / dance…, the jumpsuit or a disguise, a jump's
    // height; all zero (a plain walk in her own clothes) isn't sent
    { const F = foot ? ctx.foot : null, f = F ? [F.animCode | 0, F.lookCode | 0, F.heightCode | 0] : null;
      const pc = F && F.propCode != null ? F.propCode : -1;
      if (f && pc >= 0) f.push(pc);                       // (d.f[3]: the prop she sits on / uses — ctx.foot.pose)
      me.f = f && (f[0] || f[1] || f[2]) ? f : null;
      // 🚪 into / out of a car (8, or 3 over the door): the code lasts ~½ s — sent at once, so every screen plays her door
      const a = f ? f[0] : 0;
      if (a !== me.lastA) { if (a === 8 || a === 3) N.flush(1); me.lastA = a; } }
    // her car as she sees it: the skin she's in NOW (the hello only has the one she joined with), a Tushla's configuration,
    // its condition (car care: dirt, dents) — read with the look, every couple of seconds
    { const J = car && car.aloft && !me.foot && ctx.play && ctx.play.jump; me.jy = J && J.y > 0.2 ? Math.round(J.y * 10) : 0; }
    if (!me.carAt || performance.now() - me.carAt > 2000) {
        me.carAt = performance.now();
        const k = car && car.skinKey;
        me.sk = k || null;
        try { me.ev = k && ctx.dealers && ctx.dealers.myCfg ? ctx.dealers.myCfg(k) : null; } catch (e) { me.ev = null; }
        try { me.cc = k && ctx.carcare && ctx.carcare.shown ? ctx.carcare.shown(k) : null; } catch (e) { me.cc = null; }
    }
    // 🌙 on the moon (features/space/moon/shared.js puts `wire` there with her first flight to it; null anywhere else): one place room for everybody up there
    const mo = ctx.space && ctx.space.moon && ctx.space.moon.wire ? ctx.space.moon.wire() : null; if (mo) Object.assign(me, mo);
    return me;
}

// ── the tick: our own rAF (runs every frame, before the game loop) ───────
let lastT = -1;
function frame() {
    requestAnimationFrame(frame);
    if (!ctx.car || ctx.state === "loading") return;
    const now = ctx.time;
    const dt = lastT < 0 ? 0 : Math.min(0.1, Math.max(0, now - lastT));
    lastT = now;
    if (dt <= 0) return;
    try {
        myPose();
        ambientTick(dt);
        N.tick(dt, me);
        const inRun = me.inWorld;
        updateGhosts(dt, me, inRun && !ctx.view);
        U.overlayTick();
        U.uiTick();
        // the emote wheel / 1–7 keys / 😀 button only while someone is actually around (or in a friend room): alone
        // on the road, the horn is just a horn
        // (in a 🎉 party the party's own wheel is the emote system — strangers just see your ghost)
        const social = !(ctx.party && ctx.party.active) && (N.friendRoom() || Object.values(MP.peers).some(p => p.onScreen));
        me.social = social;
        // (one emote system: with the party feature its 8-gesture wheel is the wheel for strangers too — party/emotes.js;
        //  the old 6-emoji wheel only without it)
        const own = !partyWheel();
        U.wheelTick(dt, own && inRun && social && !ctx.paused && !ctx.dialogOpen);
        U.setKeyInRun(own && inRun && social && !ctx.paused);
        titleRefresh();
    } catch (e) { console.error("[mp] frame", e); }
}
requestAnimationFrame(frame);

// live title card (crew joins / leaves, today's riders)
let titleKey = "";
function titleRefresh() {
    if (ctx.state !== "title" || !H.screenOpen() || !document.querySelector("#screenCard .logo")) return;
    const key = (MP.connected ? "c" : MP.want ? "w" : "o") + N.riderCount() + "|" + Object.values(MP.peers).map(p => p.name).join(",") + "|" + (MP.scoresCache.ok ? MP.scoresCache.data.length : -1);
    if (key !== titleKey) { if (titleKey) showTitle(true); titleKey = key; }
}

// ── party mechanics while driving (friend rooms) ─────────────────────────
let prevScore = 0, honkCd = 0;
// 🚗 Everyone follows the same bump rule (stage 3, "no ghosts"): two players' cars that touch get ONE harmless bounce
// (sparks + a thunk, never a heart, a coin or a star), then that player drives THROUGH her for a moment — so nobody can
// pin, drag, shove or trap anyone: a second bounce from the same player waits SB.PER s, and any bounce at all waits
// SB.ANY s. Judged on my own screen, on where I see her (ghosts.js: p.ws / p.wd, only while she's drawn).
const SB = { R: 2.3, PER: 2.5, ANY: 1.0, PUSH: 3.0 };
let sbAny = 0;
function strangerBump(p, car, dt) {
    if (p.m !== 0 || !p.onScreen || typeof p.ws !== "number" || ctx.foot && ctx.foot.active) { p.bonkOverlap = false; return; }
    const dx = car.pos.x - p.ws, dz = car.pos.z - p.wd, d = Math.hypot(dx, dz);
    const overlap = d < SB.R;
    if (overlap && !p.bonkOverlap && !(p.bonkCd > 0) && !(sbAny > 0) && d > 1e-3) {
        const nx = dx / d, nz = dz / d, side = nx * -Math.cos(car.h) + nz * Math.sin(car.h);
        car.applyImpulse(nx * SB.PUSH, nz * SB.PUSH, side * 0.3);
        p.bonkCd = SB.PER; sbAny = SB.ANY;
        // (no toast: the bounce, the sparks and the sound are the feedback)
        car.fx.burst(car.pos.x - nx * 1.0, 1.0, car.pos.z - nz * 1.0, 14, 4, [1, 0.94, 0.46], 0.35, 0.45);
        tone(150, 0.12, "square", 0.22, 90);
        rumble(0.45, 0.5, 160, true);
        MP.bumps = (MP.bumps || 0) + 1;
    }
    p.bonkOverlap = overlap;
}
hook("runStart", G => { prevScore = 0; G.mpPbDone = false; MP.scorePosted = false; MP.convoy.active = false; MP.convoy.t = 0; MP.draft.active = false; MP.draft.t = 0; });
hook("update", (dt, P, controlsOn) => {
    const G = ctx.G, car = ctx.car;
    honkCd = Math.max(0, honkCd - dt);
    // party record toast: I just beat my best score mid-run
    if (!G.mpPbDone && save3d.best > 0 && G.score > save3d.best && controlsOn) { G.mpPbDone = true; if (MP.connected) N.noteRecord(G.score); }
    if (!MP.connected || ctx.state !== "playing") { prevScore = G.score; return; }
    const friend = N.friendRoom();
    if (sbAny > 0) sbAny -= dt;            // (the shared bump cooldown: once a frame)
    let near = false, draftWin = false;
    const fx = Math.sin(car.h), fz = Math.cos(car.h), rx = -Math.cos(car.h), rz = Math.sin(car.h);
    for (const id in MP.peers) {
        const p = MP.peers[id];
        if (!p.seen) continue;
        const rel = p.rel;
        if (Math.abs(rel) < 500) near = true;
        if (!friend) { strangerBump(p, car, dt); continue; }
        if (p.m !== 0) { p.bonkOverlap = false; continue; }
        const ds = rel / DI_PER_M, dd = (p.x - X_MID) / X_PER_M - car.d;
        // SLIPSTREAM: a friend 10–36 m ahead, lined up
        if (rel > 120 && rel < 420 && Math.abs(dd) < 1.7) draftWin = true;
        // TAG pass (slightly bigger box) + BONK! (comedy bounce, no damage)
        const tagHit = Math.abs(dd) < 2.7 && Math.abs(ds) < 6;
        const T = MP.tag;
        if (tagHit && T && !T.over && !T.itIsMe && T.itPeer === id && MP.clock > (T.tagGuardUntil || 0)) N.tagBecomeIt();
        const overlap = Math.abs(dd) < 2.2 && Math.abs(ds) < 4.6;
        if (overlap && !p.bonkOverlap && !(p.bonkCd > 0)) {
            const dir = dd <= 0 ? 1 : -1;            // shove AWAY from the ghost (sideways)
            car.applyImpulse(rx * dir * 4.2, rz * dir * 4.2, dir * 0.35);
            p.bonkCd = 0.6;
            // (no toast: the bounce, the sparks and the sound are the feedback — a pop-up per bump flooded calm's budget)
            const cx = car.pos.x - rx * dir * 1.1, cz = car.pos.z - rz * dir * 1.1;
            car.fx.burst(cx, 1.0, cz, 14, 4, [1, 0.94, 0.46], 0.35, 0.45);
            tone(150, 0.12, "square", 0.22, 90);
            rumble(0.5, 0.6, 180, true);
            MP.bonks = (MP.bonks || 0) + 1;
            emit("stat", { id: "mpBonks", n: 1 });
        }
        p.bonkOverlap = overlap;
    }
    // CONVOY ×1.5 (friend rooms): a party member within 500 px for 2 s
    const C = MP.convoy;
    if (friend) {
        if (near) {
            C.grace = 0; C.t += dt;
            if (!C.active && C.t >= 2) { C.active = true; H.toast("🚗🚗 CONVOY! ×1.5 score", "gold"); tone(660, 0.14, "triangle", 0.2, 880); rumble(0.2, 0.4, 150); }
        } else if (C.active) { C.grace += dt; if (C.grace >= 3) { C.active = false; C.t = C.grace = 0; H.toast("convoy ended", ""); } }
        else C.t = 0;
    } else { if (C.active) H.toast("convoy ended", ""); C.active = false; C.t = C.grace = 0; }
    if (C.active && G.score > prevScore) G.score += (G.score - prevScore) * 0.5;
    prevScore = G.score;
    // SLIPSTREAM +8%: tuck in behind a friend for 1 s
    const D = MP.draft;
    if (friend && draftWin) {
        D.grace = 0; D.t += dt;
        if (!D.active && D.t >= 1) { D.active = true; tone(520, 0.16, "sine", 0.14, 900); rumble(0.1, 0.3, 120); H.toast("💨 SLIPSTREAM!", "pink"); }
    } else if (D.active) { D.grace += dt; if (D.grace >= 0.7) { D.active = false; D.t = D.grace = 0; } }
    else D.t = 0;
    if (D.active && controlsOn && input.throttle > 0.2 && car.vF > 6) {
        car.vx += fx * 2.4 * dt; car.vz += fz * 2.4 * dt;
        if (Math.random() < 0.7) for (const s of [-1, 1]) {
            car.fx.emit(car.pos.x + rx * s * (0.9 + Math.random() * 0.5) + fx * 2, 0.6 + Math.random() * 1.2, car.pos.z + rz * s * (0.9 + Math.random() * 0.5) + fz * 2,
                -fx * 22, 0, -fz * 22, 0.12, 0.25, [0.7, 0.9, 1]);
        }
    }
}, -5);

// my honks go out to the room (rate-limited)
on("honk", () => { if (MP.connected && honkCd <= 0) { honkCd = 0.5; N.sendEvent("honk"); } });
// a peer honks nearby → 📣 + a little two-tone honk
on("save:elsewhere", () => { if (MP.want) N.disconnect(false); });      // (the game is open in another tab: this one sleeps, and isn't on the road any more)
on("mp:honk", ({ peer }) => {
    if (!(peer && peer.onScreen && Math.abs(peer.rel) < 320)) return;
    // (her own horn — d.hn, the one she bought — the way friends hear it; without the garage: the old two-tone)
    if (ctx.garage && ctx.garage.playHorn && ctx.garage.playHorn(peer.hn || "beep", 262)) return;
    tone(415, 0.18, "square", 0.08); tone(523, 0.18, "square", 0.08);
});

// ── run lifecycle: cruise auto-join, daily leaderboard, wanted board ─────
// 🌐 EVERYONE IN THE SAME WORLD: out in the open world she's online by default (the EVERYONE room — drop-in, no
// lobby, no code). Off: ⚙️ Settings › Play online (or the phone's "Go solo"), a party (it has its own room),
// Dina's mode (disconnects; back in the world it reconnects). Offline / relay down → silently solo: the socket just
// keeps backing off (≤ 10 s), nothing on screen says so.
const AMB = { t: 0, resume: null };
export const onlineOn = () => !shared.get().mpAutoOff;
const dinaMode = () => /^dina/.test(ctx.state || "") || !!(ctx.G && ctx.G.mode === "dina");
function ambientTick(dt) {
    if ((AMB.t -= dt) > 0) return;
    AMB.t = 0.5;
    if (!N.allowed()) return;
    if (dinaMode()) { if (MP.want) { AMB.resume = { room: MP.room, kind: MP.roomKind }; N.disconnect(false); } return; }
    if (!onlineOn() || MP.want || !me.inWorld) return;
    const r = AMB.resume; AMB.resume = null;
    N.connect(r ? r.room : "lobby", r ? r.kind : "everyone");
}
/** ⚙️ Play online on / off (the shared save's mpAutoOff — the 2D game reads the same flag). */
export function setOnline(on) {
    shared.update(s => { s.mpAutoOff = !on; });
    if (!on) { AMB.resume = null; if (MP.want) N.disconnect(true); }
    else AMB.t = 0;
    emit("mp:online", { on: !!on });
}
function encounterCars(foot = false) {
    const car = ctx.car, tr = ctx.traffic;
    // (from where her figure is drawn on other screens: her car, or her on foot — never her parked car while she walks)
    const at = foot && ctx.foot && ctx.foot.pos ? ctx.foot.pos : car && car.pos;
    if (!at || !tr) return null;
    const list = [], px = at.x, pz = at.z;
    const push = (kind, x, z, h) => { const dx = x - px, dz = z - pz, d2 = dx * dx + dz * dz; if (d2 < 110 * 110 && Number.isFinite(dx) && Number.isFinite(dz) && Number.isFinite(h)) list.push({ kind, dx, dz, h, d2 }); };
    for (const c of tr.cars) {
        const D = c.data || {}, reg = N.ENC_REG.get(c.kind);
        if (!reg || !reg.traffic || D.party || D.partyClaim || D.law || D.spawned || (reg.only && !reg.only(D))) continue;
        push(c.kind, c.x, c.z, c.h);
    }
    for (const [kind, reg] of N.ENC_REG) {
        if (!reg.source) continue;
        let out = null;
        try { out = reg.source(); } catch (e) { out = null; }
        if (Array.isArray(out)) for (const o of out.slice(0, 3)) if (o) push(kind, o.x, o.z, o.h || 0);
    }
    if (!list.length) return null;
    list.sort((a, b) => a.d2 - b.d2);
    const out = [];
    for (const e of list.slice(0, 3)) out.push(e.kind, Math.round(e.dx * 10), Math.round(e.dz * 10), Math.round((((e.h % 6.2832) + 6.2832) % 6.2832) * 100));
    return out;
}
ctx.mp.setOnline = setOnline;
ctx.mp.encDebug = encDebug;
ctx.mp.showMine = N.showMine;
/** The other players in the public room she's in now (strangers + friends outside her group): [peer] — features/lanes. */
ctx.mp.roomPeers = () => (me.in ? N.peersIn(me.in[0], me.in[1], me.w ? me.w[0] : "") : []);
// 🌍 the relay's claims + room notes (steps 4 + 5 — memory.js; null while the flags are off)
N.MEMH.hello = MEMORY.memHello; N.MEMH.in = MEMORY.memIn;
Object.assign(ctx.mp, { claim: MEMORY.claim, note: MEMORY.note, unnote: MEMORY.unnote, memKey: MEMORY.memKey, claimsOn: MEMORY.claimsOn, memoryOn: MEMORY.memoryOn,
    claims: () => MEMORY.MEM.claims, notes: () => MEMORY.MEM.notes, memDebug: MEMORY.memDebug });           // (any feature: show her business to the players near her — net.js)             // (tests: the other players' encounter puppets drawn here)
ctx.mp.peersIn = N.peersIn;
ctx.mp.roomPath = N.roomPath;            // (pets: whose name ticket a pet's typed name is asked with — features/pets/names.js)
// 🌍 One sky for everyone online (ci/friends, the world clock's client half): the Cruise day + weather from the relay's
// clock and one world seed — every player on the road sees the same time of day and the same rain, in a group or not.
// Only while she's really online (connected, the clock measured, the relay's "clock" switch on); else her own day runs.
const WSKY = { BLOCK: 200, SEED: 0x5EA7 };          // (the day's length + curve: core/daytime.js; a weather block 200 s)
const wh01 = (a, b) => { let h = Math.imul(a ^ 0x2545F491, 0x9E3779B1) ^ Math.imul(b + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
ctx.mp.worldSky = {
    // (MP.want, not "connected this instant": a place-room switch — driving into a town — is a reconnect, and the clock
    //  stays good through it; the sky / the town's loops must not blink away for that second)
    on: () => !!((MP.connected || MP.want) && WC.flag("clock") && ctx.worldClock && ctx.worldClock.synced && onlineOn()),
    clock: () => worldClockAt(WC.now()),
    weather: () => skyBlock(Math.floor(WC.now() / 1000 / WSKY.BLOCK)),
    // (shared everything: the sky's details from the same blocks — the same for everyone online, nothing sent)
    /** A rainbow for the first 45 s after a rain block (3 in 4 of them). */
    rainbow: () => {
        const t = WC.now() / 1000, b = Math.floor(t / WSKY.BLOCK);
        return t - b * WSKY.BLOCK < 45 && skyBlock(b).kind === "clear" && skyBlock(b - 1).kind === "rain" && wh01(WSKY.SEED + 9, b) < 0.75;
    },
    /** The wind's direction this block ([x, z], −1.5…1.5 — atmos sets its strength) and the fair-weather cloud cover. */
    wind: () => { const b = Math.floor(WC.now() / 1000 / WSKY.BLOCK); return [wh01(WSKY.SEED + 10, b) * 3 - 1.5, wh01(WSKY.SEED + 11, b) * 3 - 1.5]; },
    fair: () => 0.12 + 0.3 * wh01(WSKY.SEED + 12, Math.floor(WC.now() / 1000 / WSKY.BLOCK)),
    /** In a heavy rain: the world-clock ms of this 8-s slot's lightning strike (or 0), and where it lands near (x, z) —
     *  a point in the same 800 m cell for everyone in that cell, so neighbours see the same bolt + hear the same thunder. */
    strikeAt: () => {
        const ms = WC.now(), w = skyBlock(Math.floor(ms / 1000 / WSKY.BLOCK));
        if (w.kind !== "rain" || w.strength <= 0.75) return 0;
        const sl = Math.floor(ms / 8000);
        return wh01(WSKY.SEED + 13, sl) < 0.7 ? sl * 8000 + Math.floor(wh01(WSKY.SEED + 14, sl) * 8000) : 0;
    },
    strikePos: (t, x, z) => {
        const sl = Math.floor(t / 8000), cx = Math.floor(x / 800), cz = Math.floor(z / 800);
        return [(cx + wh01(WSKY.SEED + 15 + cx, sl)) * 800, (cz + wh01(WSKY.SEED + 16 + cz, sl)) * 800];
    },
};
// 🗣️ ONE LINE FOR EVERYONE (ci/samestreet2, golden rule 11): a line over a person every nearby player sees (a parade
// spectator, a duck, two drivers arguing at a wreck…) is picked from a hash of (key, a clock slot) instead of each screen's
// own dice — the same words on every screen at the same time, nothing sent. The clock: the world clock online, else the
// party clock in a 🎉 party, else none (offline: today's random pick, the caller's own timer).
//   ctx.mp.pick(key, list, { every = 6 })    → an item of list (key: the person / event — a stable id, lap-local)
//   ctx.mp.beat(key, every)                   → the slot number now (n changes every `every` s, the same on every
//                                                screen) | null offline — speak when it changes, line = pick(key + n)
function lineClock() {
    if (ctx.mp.worldSky.on()) return WC.now();
    if (ctx.party && ctx.party.active && ctx.party.synced) return ctx.party.clock();
    return null;
}
const keyHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
ctx.mp.beat = (key, every = 6) => { const T = lineClock(); return T == null ? null : Math.floor(T / 1000 / Math.max(0.25, every)); };
ctx.mp.pick = (key, list, { every = 6 } = {}) => {
    if (!list || !list.length) return undefined;
    const n = ctx.mp.beat(key, every);
    if (n == null) return list[Math.floor(Math.random() * list.length)];
    return list[Math.floor(wh01(keyHash(String(key)), n) * list.length) % list.length];
};
function skyBlock(b) {
    const r = wh01(WSKY.SEED + 7, b), r2 = wh01(WSKY.SEED + 8, b);
    // ❄️ Chanukah (the world's date — meta's holiday): some of the clear blocks snow instead
    let chan = false;
    try { const h = ctx.meta && ctx.meta.holiday && ctx.meta.holiday(); chan = !!(h && h.h && h.h.id === "chanukah"); } catch (e) { chan = false; }
    if (chan && r >= 0.4 && r < 0.62) return { kind: "snow", strength: 0.6 + r2 * 0.4 };
    if (r < 0.62) return { kind: "clear", strength: 1 };
    if (r < 0.86) return { kind: "rain", strength: 0.5 + r2 * 0.5 };
    return { kind: "fog", strength: 0.7 + r2 * 0.3 };
}              // (features/together: other players inside the same public room)
// 📅 One DATE for everyone online (shared everything): the calendar day + wall-clock time in New York (where the game is) from
// the relay's clock — so "today" (Shabbos, the holidays, the day's household scenes, the mayor's edict, a parody day, the
// yeshiva's stares…) is the same for two players in different time zones. Offline: the device's own date, as always.
// Returned as a Date whose LOCAL fields read New York's (callers use getFullYear / getMonth / getDate / getHours as before).
const NYF = (() => { try { return new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }); } catch (e) { return null; } })();
const WD = { sec: -1, t: 0 };
ctx.worldDate = () => {
    if (!NYF || !ctx.mp.worldSky.on()) return new Date();
    const ms = WC.now(), sec = Math.floor(ms / 1000);
    if (sec !== WD.sec) {
        const p = {};
        for (const x of NYF.formatToParts(new Date(ms))) p[x.type] = +x.value;
        WD.t = new Date(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second).getTime();
        WD.sec = sec;
    }
    return new Date(WD.t);
};
ctx.worldDate.own = true;                 // (the real one, not a test's: features/jerusalem/clock.js)
ctx.mp.setFr = N.setFr;                 // (features/friends: ➕ a friend from 📍 Nearby)
ctx.mp.relabel = N.relabel;             // (features/friends: a friend recognised in EVERYONE → 👯 + her name over her ghost)
// Tap a NAME over a car (a ghost in EVERYONE) → 📍 Nearby's page for that driver (➕ ask to be friends — features/friends).
// A tap = short + still, not on a button / the phone; nothing for a hold (touch steering) or a drag.
ctx.mp.ghostAt = ghostAt;
/** The strangers drawn on THIS screen right now: [{ x, z, mps, foot }] (life/pigeons.js: a flock scatters from a player who
 *  runs / drives fast through it on every screen that draws her — no message, her drawn spot + speed). */
ctx.mp.drawnPeers = (out = []) => { for (const id in MP.peers) { const p = MP.peers[id]; if (p.onScreen && Number.isFinite(p.drawnX)) out.push({ x: p.drawnX, z: p.drawnZ, mps: p.drawnMps || 0, foot: !!p.drawnFoot, id: p.id || id, f: p.f || null }); } return out; };
ctx.mp.tagOnScreen = id => { const p = MP.peers[id] ? null : ctx.mp.peerById && ctx.mp.peerById(id); return tagOnScreen(p && p.key ? p.key : id); };   // (a relay id or a key)
const TAP = { x: 0, y: 0, t: 0, id: -1 };
function tapOk(e) {
    if (!MP.connected || !(MP.room === "lobby" || MP.roomKind === "place") || !ctx.friends || !ctx.friends.ui) return false;
    if (!(ctx.state === "playing" || ctx.state === "footRun") || ctx.dialogOpen || (ctx.phone && ctx.phone.isOpen)) return false;
    const t = e.target;
    return !(t && t.closest && t.closest("button, a, input, select, .btn, #lpPhone, .lp-phone, .toast, #banner"));
}
window.addEventListener("pointerdown", e => { TAP.x = e.clientX; TAP.y = e.clientY; TAP.t = performance.now(); TAP.id = e.pointerId; }, true);
window.addEventListener("pointerup", e => {
    if (e.pointerId !== TAP.id || performance.now() - TAP.t > 350 || Math.hypot(e.clientX - TAP.x, e.clientY - TAP.y) > 12 || !tapOk(e)) return;
    // (ci/friendsfix: a tap on a FRIEND's car she's standing beside → ride with her — features/together; else the driver card)
    if (ctx.together && ctx.together.tapCar && ctx.together.tapCar(e)) return;
    const id = ghostAt(e.clientX, e.clientY), p = id && MP.peers[id];
    if (!p || !ctx.phone || !ctx.phone.openPhone) return;
    ctx.phone.openPhone("nearby", { driver: p.id || id, name: p.name });   // (the relay id — in place mode the key is "S:…")
}, true);
Object.defineProperty(ctx.mp, "myId", { get: () => (MP.connected ? MP.myId : null) });
Object.defineProperty(ctx.mp, "allowed", { get: () => N.allowed() });
Object.defineProperty(ctx.mp, "online", { get: onlineOn });
Object.defineProperty(ctx.mp, "near", { get: () => Object.values(MP.peers).filter(p => p.onScreen).length });
ctx.mp.ghostStats = ghostStats;
/** Every OTHER player drawn in the street right now: fn(id, peer, ghost { obj, body, person, shown }) — features/pets draws their pets. */
ctx.mp.eachGhost = eachGhost;
addMenuItem("settings", {
    id: "online", order: 58,
    visible: () => N.allowed(),
    label: () => `🌐 Play online <b>${onlineOn() ? "ON" : "OFF"}</b> <small style="opacity:.75">${onlineOn() ? "See other players driving around" : "Just you in the world"}</small>`,
    action: () => { setOnline(!onlineOn()); H.toast(onlineOn() ? "🌐 Online. You'll see other players out driving." : "🌐 Offline. It's just you now.", "", 2.5); },
});
on("run:end", ({ score, bestStreak = 0 }) => { N.postScore(Math.max(score || 0, bestStreak)); });   // (knock-outs bank streaks: post the run's best)
for (const ev of ["arrest", "law:arrest", "jail"]) on(ev, e => { if (e && e.charges) N.postWanted(e.charges); });
// a friend race starts while we're on the title → hop into a cruise in time for GO
on("mp:raceRun", () => { if (ctx.state === "title") { H.hideScreen(); startRun({ mode: "cruise" }); } });
on("clothes:shown", () => { me.lookAt = 0; }); on("clothes:changed", () => { me.lookAt = 0; });          // (what she has on, or is trying on: with the next update, not in two seconds)
on("mp:status", () => U.uiDirty());
// 🌍 one shared world (ci/oneserver): the relay's kill switches + clock at boot (and again every 10 min on a hello);
// when the relay is over its free daily allowance, ONE quiet line — play goes on solo
on("boot", () => { WC.config(true); });
on("mp:status", e => { if (e && e.connected) WC.config(); });
on("world:resting", e => {
    if (!e || !e.resting) return;
    const t = e.until ? new Date(e.until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "midnight";
    H.toast(`🌙 Online play is resting until ${t}. You can keep playing.`, "", { prio: 1, key: "worldResting" });
});
ctx.mp.event = (k, d) => N.sendRel(k, d);
ctx.mp.flush = n => N.flush(n);          // (my state now, not at the next beat: features/hands, as her hands go on)
/** Connected, and in the room of the place she's in (not still hopping there: an event sent on the way is heard by the last
 *  place's players only). true too when rooms don't go by place. */
ctx.mp.inPlace = () => !!MP.connected && (MP.roomKind === "friend" || !WC.flag("place") || !MP.me || (MP.roomKind === "place" && baseOf(MP.room) === roomFor(MP.me.w)));
// an emote as a reliable event (net.js sendEmote): shown once, with the same flood guard as the state's d.em; one that
// arrives late (a newcomer catching up on the last 20 s) is old news — not shown
on("mp:event", e => {
    if (!e || e.k !== "em" || e.late || !e.peer || !e.d) return;
    const p = e.peer, n = e.d.n, i = e.d.i | 0;
    if (typeof n !== "number" || p.emNonce === n) return;
    p.emNonce = n;
    if (!N.friendRoom() && MP.clock - (p.emAt || -9) < 1.5) { MP.recv++; return; }
    p.emAt = MP.clock; p.emT = 1.1; p.emEmoji = N.EMOTES[i] || "❤️";
    p.emG = N.gestureOf(e.d.g); p.emSeq = (p.emSeq || 0) + 1;     // (a gesture: her ghost plays it + its fixed phrase — ghosts.js)
});
// 🌍 step 3: a player by her relay id (Nearby / a tap pass that; in place mode MP.peers is keyed by room / session tag) —
// the one in my own room first
ctx.mp.peerById = id => { if (MP.peers[id]) return MP.peers[id]; let best = null; for (const k in MP.peers) { const p = MP.peers[k]; if (p.id === id) { if (!p.room || p.room === N.roomPath()) return p; best = best || p; } } return best; };          // 🌍 step 2: a reliable one-time event to the room (→ mp:event on the others)
on("accounts:names", () => { N.relabel(); U.uiDirty(); });          // (features/accounts: a name came back from the server / ⚙️ names on-off)
on("mp:riders", () => U.uiDirty());

// ── HUD + menus ──────────────────────────────────────────────────────────
hook("hud", () => U.hudTick());
// (the HUD hook only runs while she's out in the world: a join that teleports her from the wheel straight into a room
//  left the driving chips — "2 riders" — standing over the room's sign. Re-draw them on every state change.)
on("state", () => U.hudTick());
// With the party feature present, Shared Road is "🕹️ Classic 2D friends" in the title's ⚙️ More drawer,
// so the title has ONE multiplayer entry; without it, Shared Road keeps its own title button.
addMenuItem("title", {
    id: "sharedroad", order: 60, cls: "purple",
    label: () => MP.connected ? `🌐 Online · ${N.riderCount()} rider${N.riderCount() === 1 ? "" : "s"}` : MP.want ? "🌐 Connecting…" : "🌐 Shared Road",
    visible: () => N.allowed() && !ctx.party,
    action: () => U.openSharedRoad("title"),
});
// …and its Classic 2D cross-play room sits in ⚙️ More, beside "Classic 2D" (the 👯 Friends screen stays one button).
addMenuItem("title", { id: "mp2d", order: 98, group: "more", short: "2D friends", label: "🕹️ Classic 2D friends",
    sub: "Play with friends on the old 2D game", visible: () => N.allowed() && !!ctx.party, action: () => U.openSharedRoad("title") });
addMenuItem("pause", { id: "sharedroad", order: 40, label: "🕹️ Classic 2D friends",
    visible: () => N.allowed() && !(ctx.party && ctx.party.active), action: () => U.openSharedRoad("pause") });
addMenuItem("titleInfo", { id: "mpCrew", visible: () => MP.connected, label: () => U.titleCrewHtml() });
addMenuItem("titleInfo", { id: "mpBoard", visible: () => !!(N.allowed() && N.scoresList() && N.scoresList().length), label: () => U.titleBoardHtml() });
addTouchButton({ id: "mpEmote", emoji: "😀", label: "EMOTE", action: "mpEmote", visible: () => !partyWheel() && MP.connected && me.social && me.inWorld });
hook("update", (dt, P) => { if (P.mpEmote) { if (U.wheelOpen()) U.closeWheel(); else U.openWheel(false); } }, -6);

// tidy up ghosts when leaving a session
on("mp:status", e => { if (e && e.want === false) clearGhosts(); });
