// features/ruckus — 👊 HER SIDE: one button (the item button's place), one thumb.
//   hands down:  a TAP is what it always was (houseitems) — empty-handed near somebody she puts her fists up. Nobody is hit by a tap.
//                HOLD = a wind-up they can see; let go = the hit; roll = called off.
//   fists up (TUNE.dukes s after a hit or that tap): a TAP is a quick one, HOLD the big one. ✋ (talking) puts them down again.
// And what happens to her when somebody hits back: over she goes, a heart when it was a big one (never below today's knock-out rules).
import { ctx } from "../../core/ctx.js";
import { knockout as runKnockout } from "../../core/driving.js";
import * as H from "../../hud.js";
import { input, rumble } from "../../input.js";
import { usePepper } from "../garage/items.js";
import { shared } from "../../core/save.js";
import { footMove } from "../moves/foot.js";
import { TUNE, WEAPONS, weaponOf, LINES } from "./data.js";
import { RigBody } from "./body.js";
import { SWINGS, guard, Tumble, clamp } from "./moves.js";
import { offers, placeSays, natureOf } from "./people.js";
import { guests } from "./guests.js";
import { onAnimal, hitPed, impact, tumbleFx, solid, wideSolid, shake, HER, ACT, say1, tell, turn, fighting, soft } from "./engine.js";
import { throwIt, feed, onFace, startFight, gooOn } from "./food.js";
import { thingNear, thingAt, smash } from "./things.js";
import { fire, boom, TY } from "./toys.js";
import { fightOn, palTarget, palWeapon, blow } from "./pals.js";
import { snd } from "./sound.js";
import * as fx from "./fx.js";

export const R = { down: -1, dukes: 0, mode: "", tgt: null, k: 0, P: 0, W: null, wid: "hands", tum: null, body: null, cool: 0, near: null, nearT: 0, saidT: 0, hurt: 0, rollNext: false, live: () => false, shiner: 0, idle: 9, force: {} };
const F = () => (ctx.foot && ctx.foot.debug && ctx.foot.debug.F) || null;
export const walking = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.phase === "walk" && !ctx.dialogOpen && !ctx.paused);
const say = (t, own = true) => { try { ctx.foot.say(ctx.foot.obj, t, 2.4, own ? { own: true } : undefined); } catch (e) { /* */ } };
/** What she'd hit with: the thing in her hand, else her hands. */
export const inHand = () => { try { const h = ctx.houseitems && ctx.houseitems.hand, id = weaponOf(h ? h.id || h : "hands"); return fightOn() ? palWeapon(id) : id; } catch (e) { return "hands"; } };

/** The one she means: near, and the way the stick (or she) points. */
export function aim(r = null) {
    const me = ctx.foot && ctx.foot.pos; if (!me) return null;
    if (fightOn()) return palTarget(r == null ? lookR() : r);          // (🤝 a friend who said yes: her, and nobody else)
    const hh = ctx.foot.facing || 0, fy = ctx.foot.frameYaw != null ? ctx.foot.frameYaw : hh, l = Math.hypot(input.moveX, input.moveY);
    let ux = Math.sin(hh), uz = Math.cos(hh);
    if (l > 0.35) { ux = Math.sin(fy) * -input.moveY - Math.cos(fy) * input.moveX; uz = Math.cos(fy) * -input.moveY + Math.sin(fy) * input.moveX; ux /= l; uz /= l; }
    let best = null, bs = -9;
    if (r == null) r = lookR();
    const list = offers(me.x, me.z, r).map(o => ({ p: o.p, d: o.d, x: o.p.x, z: o.p.z }));
    for (const a of ACT) if (a.mode === "fight" || a.mode === "lawyer" || a.mode === "back" || a.mode === "mug" || a.mode === "collect") list.push({ p: a.p, d: Math.hypot(a.b.S.x - me.x, a.b.S.z - me.z) - 0.6, x: a.b.S.x, z: a.b.S.z });
    for (const o of guests(me.x, me.z, r + 0.8)) list.push({ p: o.p, d: o.d - 0.8, x: o.p.x, z: o.p.z });          // (a cop on her tail, a crook: he comes at her)
    for (const o of list) {
        if (o.d > r) continue;
        const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz) || 1, dot = (dx * ux + dz * uz) / d, s = dot * 1.2 - o.d / r;
        if (d > 3 && dot < 0.55) continue;          // (thrown: only at somebody she faces)
        if (s > bs) { bs = s; best = o.p; }
    }
    if (best) return best;
    return thingNear(me, ux, uz, inHand() === "hands" ? 1.7 : 2.1, inHand() !== "hands");          // (nobody there: the melons)
}
/** How far what's in her hand gets. */
const lookR = () => { const W = WEAPONS[inHand()]; return W.far && !(R.gentle && R.gentle() && inHand() !== "pie") ? W.far : TUNE.look; };
/** 🍳 features/houseitems' BONK (one press, the thing in her hand, at a crook / the cop on her tail): the same press, a real hit. → is it ours? */
export function bonk(person) {
    if (!R.live() || !walking() || R.mode || R.tum || weaponOf(inHand()) === "hands") return false;
    const me = ctx.foot.pos, g = guests(me.x, me.z, 3.4).map(o => o.p).find(p => p.person === person);
    return !!g && begin(false, g);
}
/** Would the button do something here? */
export const lit = () => R.live() && (R.dukes > 0 || !!R.near);
/** The item button is ours right now (houseitems keeps its hands off): she's winding up / her fists are up. */
export const owns = () => R.live() && (R.dukes > 0 || R.mode !== "" || (R.down >= TUNE.hold && !!R.near));

/** Empty-handed beside somebody the item button waits to see: a tap or a hold (features/garage's pepper spray asks — a tap still sprays, if she has any). */
export const takes = () => R.live() && emptyHands() && (lit() || just());
/** The FISTS / HIT button was there a moment ago (her fists came down, or they walked off, as the finger came down): the tap was meant for it,
 *  not for the pepper spray — it read "No pepper spray!" in red, and with some in her pocket it sprayed. */
const just = () => ctx.time - (R.upAt ?? -9) < 0.45 || (pepper() <= 0 && ctx.time - (R.litAt ?? -9) < 0.45);
export const pepper = () => { try { return shared.get().pepperSpray | 0; } catch (e) { return 0; } };

TY.R = R; R.refuse = why => refuse(why);
export function refuse(why) {
    if (R.saidT > ctx.time) return; R.saidT = ctx.time + 3;
    say(say1(why === "kids" ? LINES.kids : why === "day" ? LINES.day : LINES.holy)); tell("refused", { why });
}
/** 🌍 Everyone near her sees it: a code on her own update (houseitems' `ha`: no message of its own) — index.js › playOther draws it there. */
const shown = (wid, big) => { try { ctx.houseitems.showAct(`RK:${wid}:${big ? 1 : 0}`); } catch (e) { /* no houseitems */ } };
/** Put them up. */
export function dukes(quiet = false) { const was = R.dukes > 0; R.dukes = TUNE.dukes; if (!was && !quiet) { say(say1(LINES.dukes)); snd("boing"); tell("dukes"); } }
export function lower() { R.dukes = 0; }

// ── a strike, as a scripted moment on foot (she's planted; the camera stays) ─
function begin(quick, at = null) {
    const me = ctx.foot.pos, why = fighting() || fightOn() ? "" : R.force.place != null ? R.force.place : placeSays(me.x, me.z);
    if (why) { if (!at) refuse(why); return false; }
    R.wid = R.gentle && R.gentle() && inHand() !== "pillow" && inHand() !== "pie" ? "hands" : inHand(); R.W = WEAPONS[R.wid]; R.tgt = at || aim(); R.auto = !!at; R.quick = quick && !R.W.launch; R.k = 0; R.kick = 0; R.P = 0; R.w = 0; R.freeze = 0; R.done = false;
    const def = { update: stepStrike, abort: endStrike, footY: 0 };
    R.mode = "wind";
    if (!ctx.foot.script(def)) { R.mode = ""; return false; }
    const f = F();
    R.body = new RigBody(f.lulu, (x, z) => { f.pos.x = x; f.pos.z = z; });
    f.vel.set(0, 0, 0);
    R.eyed = false; R.ticks = 0;
    return true;
}
function endStrike() { const b = R.body; R.body = null; R.mode = ""; if (b) b.free(); }
function stepStrike(dt, P) {
    const S = R.body.S, W = R.W, how = R.quick ? W.quick : W.how, me = ctx.foot.pos;
    // who: the stick can still change her mind while she winds up
    if (R.mode === "wind") {
        if (!R.quick && Math.hypot(input.moveX, input.moveY) > 0.5) R.tgt = aim(lookR() + 0.8) || R.tgt;
        const t = R.tgt; if (t) turn(S, Math.atan2(t.x - S.x, t.z - S.z), dt, 10);
        R.w += dt;
        const slow = 0.7 + W.weight * 0.6;
        R.k = clamp(R.w / (R.quick ? 0.13 : 0.2 * slow + 0.06), 0, 1);
        R.P = R.quick ? 0 : clamp((R.w - 0.1) / (TUNE.full * slow), 0, 1);
        SWINGS[how](S, R.k, R.P, R.w);
        if (!R.quick) {
            if ((R.ticks -= dt) <= 0) { R.ticks = 0.15 - R.P * 0.08; snd("windup", R.P); }
            if (W.launch && R.P > 0.92 && Math.random() < dt * 11) { snd("rattle"); fx.burst(S.x + Math.sin(S.h) * 0.6, 1.3, S.z + Math.cos(S.h) * 0.6, W.pal, 1, 1.2, 0.3, 0.4); }          // (overwound: let GO)
            if (R.P > 0.85 && Math.random() < dt * 14) fx.burst(S.x, 0.15, S.z, "dust", 2, 1.4, 0.5, 0.4);
            if (t && !t.stunt && !t.guest && !t.thing) { t.holdT = 0.5; t.chatT = Math.max(t.chatT || 0, 0.5); }          // (nobody strolls on under a raised frying pan)
            // they notice
            if (t && !t.guest && !t.thing && !R.eyed && R.w > 0.28 && !t.stunt) { R.eyed = true; t.lookAt = { x: S.x, z: S.z }; t.lookAtT = 2; t.chatT = Math.max(t.chatT || 0, 1.6); if (Math.random() < 0.5) tell("eyed", { p: t, line: say1(LINES.eye) }); }
            if (P.roll || P.interact || P.jump || ctx.dialogOpen) { R.rollNext = !!P.roll; SWINGS[how](S, 0, 0, 0); tell("cancelled"); endStrike(); R.cool = 0.15; return false; }
        }
        R.body.apply(dt);
        if (R.k >= 1 && (R.quick || (R.auto && !input.itemHeld) || !(input.itemHeld || R.force.held) || R.w > 3.2)) { R.mode = "blow"; R.w = 0; snd("whoosh", R.P); R.power = R.gentle && R.gentle() ? 0.22 : R.auto ? Math.max(0.62, 0.42 + 0.58 * R.P) : R.quick ? 0.16 + W.weight * 0.1 : 0.42 + 0.58 * R.P; }
        return true;
    }
    // the blow: she goes to them, it lands, both stop dead for a moment, then the follow-through
    if (R.freeze > 0) { R.freeze -= dt; return true; }
    R.w += dt;
    const D = R.quick ? 0.3 : 0.42, k = 1 + R.w / D, t = R.tgt;
    if (!R.done && t) {
        const dx = t.x - S.x, dz = t.z - S.z, d = Math.hypot(dx, dz) || 1, want = W.launch || (W.far && d > 2.1) ? 99 : t.thing ? 1.15 : W.reach * 0.72;
        turn(S, Math.atan2(dx, dz), dt, 24);
        if (d > want) { const st = Math.min(d - want, (R.quick ? 9 : 17) * dt); if (!solid(S.x + dx / d * (st + 0.3), S.z + dz / d * (st + 0.3))) { S.x += dx / d * st; S.z += dz / d * st; } }
    }
    SWINGS[how](S, Math.min(2, k), R.P, R.w);
    if (R.kick > 0) { const st = R.kick * dt; R.kick = Math.max(0, R.kick - dt * 26); if (!solid(S.x - Math.sin(S.h) * (st + 0.4), S.z - Math.cos(S.h) * (st + 0.4))) { S.x -= Math.sin(S.h) * st; S.z -= Math.cos(S.h) * st; } }          // (it kicks)
    if (!R.done && R.w >= (R.quick ? 0.05 : 0.07)) {
        R.done = true;
        if (!W.launch && !fightOn()) shown(R.wid, R.power >= 0.45);
        if (W.launch) {
            const st = fire(R.wid, W, t, t ? Math.hypot(t.x - S.x, t.z - S.z) : 99, S, R.power); if (st === false) refuse("kids"); else { if (!R.boom) shown(R.wid, true); R.freeze = st; try { rumble(0.4, 0.7, 170); } catch (e) { /* */ } }
            dukes(true); R.body.apply(dt); return true;
        }
        if (fightOn()) { const f = palTarget(3); if (f && Math.hypot(f.x - S.x, f.z - S.z) < W.reach + 1) { blow(R.wid, R.power, S); R.freeze = 0.06; } else { fx.word(S.x + Math.sin(S.h), 2.0, S.z + Math.cos(S.h), "WHIFF!", false); tell("miss"); } dukes(true); R.body.apply(dt); return true; }
        const d = t ? Math.hypot(t.x - S.x, t.z - S.z) : 9, throws = W.throws || (R.wid === "kugel" && d > 2.1), far = throws || W.jet;
        const from = { x: S.x, z: S.z }, a = !far && t && !t.thing && d < W.reach + 0.55 ? hitPed(t, W, R.power, from) : null;
        if (throws) hurl(t, d, S);
        else if (W.jet) squirt(t, d, S);
        else if (t && t.thing && d < W.reach + 0.9) { smash(t.o, "hit", W, R.power); R.freeze = 0.07; try { rumble(0.5, 0.7, 160); } catch (e) { /* */ } }
        else if (a) { R.freeze = a.tum.stop; try { rumble(0.25 + R.power * 0.5, 0.35 + R.power * 0.6, 90 + R.power * 160); } catch (e) { /* */ } }
        else if (t && R.force.static && R.force.static(t)) R.freeze = 0.08;
        else { fx.word(S.x + Math.sin(S.h), 2.0, S.z + Math.cos(S.h), "WHIFF!", false); if (!R.quick) say(say1(LINES.miss)); tell("miss"); }
        dukes(true);
    }
    R.body.apply(dt);
    if (P.roll && R.done && R.w > 0.12) { R.rollNext = true; endStrike(); return false; }
    if (R.w >= D) { S.pose.w = 0; S.sx = S.sy = S.sz = 1; S.roll = S.y = 0; endStrike(); R.cool = R.quick ? 0.08 : 0.22; return false; }
    return true;
}

// ── what leaves her hand ─────────────────────────────────────────────────
const useUp = id => { try { ctx.houseitems.useUp(id); } catch (e) { /* tests: a hand without a bag */ } };
/** A pie (a kugel at somebody further off) goes where they are now: whoever walked on has walked on. */
function hurl(t, d, S) {
    const wid = R.wid, power = R.power, W = WEAPONS[wid], from = { x: S.x, y: 1.45, z: S.z }, sx = Math.sin(S.h), sz = Math.cos(S.h);
    const at = t ? { x: t.x, y: t.thing ? 0.9 : 1.5, z: t.z } : { x: S.x + sx * 6, y: 0.1, z: S.z + sz * 6 };
    useUp(wid);
    const land = () => {
        const o = t && t.thing ? t.o : thingAt(at.x, at.z, 0.7); if (o && (!t || t.thing)) return smash(o, "food", W, power);
        if (!t || Math.hypot(t.x - at.x, t.z - at.z) > 1.25) { tell("miss"); return false; }
        const a = feed(t, wid, power, from); if (!a) return false;
        try { rumble(0.3, 0.5, 140); } catch (e) { /* */ }
        if (ctx.ruckus.foodfights !== false) startFight(a); return true;
    };
    if (d < 1.7) land(); else throwIt(wid, { x: S.x + sx * 0.5, y: 1.5, z: S.z + sz * 0.5 }, at, land);
}
/** The seltzer: a hard stream, straight ahead; it pushes them down the street. */
function squirt(t, d, S) {
    const sx = Math.sin(S.h), sz = Math.cos(S.h), f = ctx.car && ctx.car.fx, n = Math.min(5.5, d + 0.4), W = WEAPONS.seltzer; useUp("seltzer"); snd("hiss");
    if (f && f.emit && !ctx.skipping) for (let i = 0; i < 26; i++) { const u = i / 26, sp = 9 + Math.random() * 3; f.emit(S.x + sx * (0.5 + u * n * 0.5), 1.35 + Math.random() * 0.1, S.z + sz * (0.5 + u * n * 0.5), sx * sp + (Math.random() - 0.5), 0.6 + Math.random() * 0.7, sz * sp + (Math.random() - 0.5), 0.34, n / sp * (0.6 + 0.4 * u), i % 3 ? [0.8, 0.93, 1] : [1, 1, 1]); }
    if (!t || d > 6) { fx.word(S.x + sx * 2, 2, S.z + sz * 2, "FFFT!", false); tell("miss"); return; }
    if (t.thing) { fx.burst(t.x, 0.8, t.z, "water", 12, 2); return; }
    if (hitPed(t, W, Math.max(0.3, R.power * 0.8), { x: S.x, z: S.z })) R.freeze = 0.05;
}
/** One lands on HER (food.js): cream on her face, a step back. Rolling, jumping, or just up: it goes past. */
HER.food = (wid, x, z) => {
    const me = ctx.foot && ctx.foot.pos, G = ctx.G; if (!me || !G || R.tum || R.mode || G.invT > 0.3 || ctx.foot.phase !== "walk" || ctx.foot.airborne || ctx.dialogOpen) return false;
    const dx = me.x - x, dz = me.z - z, l = Math.hypot(dx, dz) || 1, W = WEAPONS[wid];
    if (!HER.hit({ dx: dx / l, dz: dz / l, W, power: 0.2 })) return false;
    onFace("her", () => { const f = F(); if (!f || !ctx.foot.active) return null; if (R.body) { R.body.S.tall = 1.5; return R.body.S; } return { x: f.pos.x, y: 0.05, z: f.pos.z, h: f.lulu.obj.rotation.y, tall: 1.5 }; }, wid, 6);
    tell("creamed", {}); return true;
};

// ── somebody hits HER ────────────────────────────────────────────────────
HER.down = () => !!R.tum || !!(ctx.foot && ctx.foot.phase === "script" && !R.mode) || !!(ctx.G && ctx.G.invT > 0.3);
HER.hit = ({ dx, dz, W, power, slip = false, up = 0, free = false }) => {
    const G = ctx.G, f = F(); if (!f || !G || R.tum) return false;
    if (ctx.foot.phase === "script" && !R.mode) return false;                  // (rolling / a scripted moment: it goes past her)
    if (ctx.foot.phase !== "walk" && !R.mode) return false;
    if (G.invT > 0 || ctx.foot.airborne || ctx.dialogOpen) return false;
    if (R.mode) endStrike();
    const big = power >= 0.55, party = !!(ctx.party && ctx.party.active);
    const def = { update: stepHurt, abort: endHurt, footY: 0 };
    if (!ctx.foot.script(def)) return false;
    f.vel.set(0, 0, 0);
    R.body = new RigBody(f.lulu, (x, z) => { f.pos.x = x; f.pos.z = z; });
    impact(R.body.S.x, 1.25, R.body.S.z, W, power, true);
    R.tum = new Tumble(R.body, { dx, dz, power: Math.min(0.85, power), W, solid: wideSolid, mind: onAnimal, on: tumbleFx(R.body, W, power), calm: soft(), slip, up });
    R.line = "";
    R.hurt++; R.fatal = false;
    try { rumble(0.9, 1, 320, true); } catch (e) { /* */ }
    if (big && !party && !free) {                                                       // (a jab knocks her over; a real one costs a heart — as a car's bump on foot does)
        G.hearts--; H.setHearts(G.hearts, G.maxHearts); H.flash(); R.shiner = 3600;
        R.fatal = G.hearts <= 0;
        tell("hurt", { hearts: G.hearts });
    }
    return true;
};
function endHurt() { const b = R.body; R.tum = null; R.body = null; if (b) b.free(); }
function stepHurt(dt) {
    const S = R.body.S, on = R.tum.update(dt);
    R.body.air = R.tum.ph === "fly" ? 1 : 0;
    if (R.fatal && R.tum.ph === "down" && R.tum.t > 0.3) {                      // (out of hearts: today's knock-out, where she lies)
        R.fatal = false; const ko = runKnockout({ why: "Lost a fight on the sidewalk", source: "ruckus" }, { where: "foot" }); R.tum.D += 0.9; tell("ko", { n: ko && ko.n });
        for (const a of ACT) if (a.mode === "fight") { a.mode = "leave"; a.t = 0; a.b.say(say1(a.N.won), 3); }
    }
    R.body.apply(dt);
    if (on && R.tum.ph !== "done") return true;
    S.pose.w = 0; ctx.G.invT = Math.max(ctx.G.invT || 0, 1.6); ctx.G.invSoft = true;
    endHurt(); say(R.line || say1(gooOn("her") ? LINES.yum : LINES.ow)); R.line = ""; dukes(true);
    return false;
}

// ── every frame on foot ──────────────────────────────────────────────────
export function tickHands(dt) {
    const P = input.pressed || {};
    if (R.cool > 0) R.cool -= dt; if (R.shiner > 0) R.shiner -= dt;
    if (R.rollNext && ctx.foot && ctx.foot.phase === "walk") { R.rollNext = false; footMove(); return; }
    if (!R.live() || !walking()) { R.pend = !!(input.itemHeld && (P.item || R.pend) && R.mode === ""); if (R.mode === "" && !R.tum) { R.down = -1; if (ctx.foot && ctx.foot.phase !== "script") R.dukes = 0; } return; }
    if (R.boom) boom(dt);
    if ((R.nearT -= dt) <= 0) { R.nearT = 0.12; R.near = aim(); }
    if (R.dukes > 0) {
        R.dukes = fighting() ? Math.max(R.dukes, 0.5) : R.dukes - dt;
        if (P.interact) lower();                                               // (she'd rather talk)
    }
    if (R.dukes > 0) R.upAt = ctx.time;
    if (lit()) R.litAt = ctx.time;
    const held = input.itemHeld || R.force.held;
    if ((P.item && R.cool <= 0.05) || (R.pend && held)) {
        R.down = 0; R.near = aim();                                             // (who she means stands still from the PRESS: a fast walker was 2 m further on before the wind-up began)
        if (R.near && !R.near.stunt && !R.near.guest && !R.near.thing) { R.near.holdT = Math.max(R.near.holdT || 0, 0.45); R.near.chatT = Math.max(R.near.chatT || 0, 0.45); }
    } else if (R.down >= 0 && held) R.down += dt;
    R.pend = !!(P.item && R.cool > 0.05);                                       // (pressed at the end of a roll / a swing: remembered while it's held)
    if (R.down < 0) return;
    if (held && R.down >= TUNE.hold) {
        if (R.dukes > 0 || R.near) { R.down = -1; begin(false); }
        else R.down = -1;
        return;
    }
    if (!held) {                                                               // (let go early: a tap)
        const was = R.dukes > 0; R.down = -1;
        if (was) { const g = aim(); if (g && g.guest && !g.friend) begin(false, g); else begin(true); }          // (a crook, a cop: one press is a real one)
        else if (R.near && emptyHands() && pepper() > 0) { const f = F(); if (f) usePepper(f.pos, f.lulu.obj.rotation.y, true); }
        else if (R.near && emptyHands()) { const me = ctx.foot.pos, why = R.force.place != null ? R.force.place : placeSays(me.x, me.z); if (why) refuse(why); else dukes(); }
    }
}
export const emptyHands = () => { try { const b = ctx.houseitems && ctx.houseitems.bag; return !(b && b.length); } catch (e) { return true; } };
/** Between moves her fists are really up (her walk goes on underneath). */
export function guardPose(dt) {
    const f = F(); if (!f || !f.lulu || R.body) return;
    const p = f.lulu;
    if (R.dukes > 0 && walking() && Math.hypot(f.vel.x, f.vel.z) < 3) {
        if (!R.gp) R.gp = { S: { y: 0, sx: 1, sy: 1, sz: 1, pose: { w: 1 } } };
        guard(R.gp.S, ctx.time);
        const a = p.action; if (!a || a.name === "ruckus") { if (!a) p.act("ruckus", 999, R.gp.S.pose); else a.t = Math.min(a.t, 1); }
    } else if (p.action && p.action.name === "ruckus" && p.action.dur > 10) { p.action.dur = 0.5; p.action.t = 0.3; }
}
export { natureOf };
