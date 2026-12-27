// features/deadsea/float.js — 🌊 SHE CAN'T SINK (ci/il-sea). She walks in; at the depth of her hips the water takes her feet away
// and she is lying down. From there it is a toy: the stick paddles, JUMP tries to stand (never for long), ROLL rocks her (two in
// time and her face goes in: eyes.js), ✋ talks to whoever floats beside her or opens the paper — and a reader drifts. Past the
// buoys the lifeguard hauls her back on a rope. Coming in, she sits on the bottom and gets up. The maths is physics.js.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { input, glyph } from "../../input.js";
import { tone } from "../interiors/fx.js";
import { FLOAT as K, SAY, PAPER, GUARD } from "./data.js";
import { SHORE, BUOY, TOWER, ORIGIN, toWorld } from "./layout.js";
import { C, S, addPiece, herLocal, F_, say, pick, shut, here, swim } from "./index.js";
import * as PH from "./physics.js";
import { lay } from "./pose.js";
import { rip } from "./water.js";
import { floaters, nearFloater, talkTo, bumpLine, paperMesh } from "./people.js";
import { sting } from "./eyes.js";

export const FL = { on: false, B: null, read: 0, reading: false, row: 0, rope: 0, up: 0, sec: 0, said: {}, ripT: 0, paper: null, line: null, guard: null, first: 0, near: null, pageT: 0, leaving: false };
const once = (k, gap = 30) => { const t = FL.said[k]; if (t != null && ctx.time - t < gap) return false; FL.said[k] = ctx.time; return true; };
const splash = (x, z, n = 14, k = 1) => { const w = toWorld(x, z); rip(w.x, w.z, 1.6 * k); if (ctx.car && ctx.car.fx && ctx.car.fx.burst) ctx.car.fx.burst(w.x, 0.2, w.z, n, 2.4 * k, [0.85, 0.97, 1], 0.14, 0.7); tone(210 + Math.random() * 60, 0.16, "sine", 0.07, 90); tone(1500, 0.12, "sawtooth", 0.006, 500); };
export { splash };
/** The lifeguard, from his chair. */
export function guard(line, sec = 3) { if (FL.guard && ctx.foot.say) ctx.foot.say(FL.guard, line, sec); tone(520, 0.12, "square", 0.02, 480); }

/** How deep she stands, from her place. */
const past = z => SHORE - z;
const wade = () => { const p = herLocal(); return p ? PH.depthAt(past(p.z)) : 0; };

export function start(quick = false) {
    const F = F_(), p = herLocal(); if (FL.on || !F || !p || !ctx.foot.script) return false; if (!C.swim) swim(true, true);
    const B = FL.B = PH.make(p.x, p.z, F.lulu.obj.rotation.y); FL.lookT = 9; FL.side = p.x > 10 ? -1 : 1;
    B.vx = (F.vel ? F.vel.x : 0) * 0.5; B.vz = Math.min(F.vel ? F.vel.z : 0, -0.4) * 0.6; B.vt = quick ? 1 : 2.6; B.vy = 1.7; B.h = Math.PI;
    Object.assign(FL, { on: true, read: 0, reading: false, row: 0, rope: 0, up: 0, sec: 0, leaving: false, near: null });
    if (ctx.cam.blend) ctx.cam.blend(0.5);          // (from where the lens is now, not from the last scene's shot)
    const ok = ctx.foot.script({ hand: true, handWord: "", noPickups: true, keepVel: false, update, camera, abort: stop });
    if (!ok) { FL.on = false; return false; }
    S.floats = (S.floats | 0) + 1; saveSoon();
    splash(B.x, B.z, 22, 1.2); tone(300, 0.35, "sine", 0.08, 760);
    say(S.floats === 1 ? SAY.lift[0] : pick(S.floats < 4 ? SAY.lift : SAY.liftAgain), 2.4);
    if (S.floats === 1) setTimeout(() => { if (FL.on) guard(GUARD.in[0]); }, 2600);
    if (S.floats <= 2) FL.first = 14;
    emit("deadsea:float", { ev: "up" }); emit("stat", { id: "dsFloats", n: 1 });
    return true;
}
function stop() {
    const F = F_(), o = F && F.lulu && F.lulu.obj;
    if (o) { const h = FL.B ? FL.B.h : o.rotation.y; o.rotation.set(0, h, 0); o.position.y = 0.05; }
    FL.on = false; FL.reading = false; hidePaper(); if (FL.line) FL.line.visible = false; H.prompt("");
}
function hidePaper() { if (FL.paper) FL.paper.visible = false; }
const yaw = () => (ctx.foot.frameYaw != null && ctx.cam && ctx.cam.free ? ctx.cam.free.yaw : Math.PI);

function update(dt, P = {}, F) {
    const B = FL.B, L = F.lulu; if (!B || !L) { stop(); return false; }
    dt = Math.min(dt, 0.05); FL.sec += dt;
    const talk = ctx.dialogOpen || H.screenOpen();
    // the stick, seen from the lens
    const y = yaw(), mx = talk ? 0 : input.moveX, my = talk ? 0 : input.moveY;
    let ax = Math.sin(y) * -my - Math.cos(y) * mx, az = Math.cos(y) * -my + Math.sin(y) * mx; const m = Math.min(1, Math.hypot(ax, az));
    const fast = input.boost || (input.device === "gamepad" && input.throttle > 0.5) || (input.device === "touch" && m > 0.96);
    const I = { ax, az, fast, stand: !talk && !!P.jump, roll: !talk && P.roll ? (B.vr >= 0 ? 1 : -1) : 0 };
    if (FL.reading && (m > 0.25 || I.stand || I.roll)) { FL.reading = false; }
    // 🪢 the rope
    if (FL.rope > 0) {
        const tx = 5, tz = SHORE - 13, dx = tx - B.x, dz = tz - B.z, d = Math.hypot(dx, dz);
        I.ax = I.az = 0; I.stand = false; I.roll = 0; const v = Math.min(5.5, 1 + FL.rope * 3); FL.rope += dt;
        B.vx += (dx / d * v - B.vx) * Math.min(1, dt * 3); B.vz += (dz / d * v - B.vz) * Math.min(1, dt * 3); B.vh += PH.wrap(Math.atan2(-dx, -dz) + Math.PI - B.h) * dt * 3;
        if (d < 5) { FL.rope = 0; if (once("ropeEnd", 5)) say(pick(SAY.plop), 2); }
    }
    const e = PH.step(B, dt, I, FL.reading ? K.drift : 0.03 * Math.sin(FL.sec * 0.3));
    if (FL.reading) B.vz -= 0.028 * dt;
    // the shore in front of her: she sits on the bottom and gets up
    const dep = PH.depthAt(past(B.z));
    if (dep < K.ground && !FL.up && FL.sec > 1.2) { FL.up = 0.001; FL.reading = false; }
    if (FL.up) {
        FL.up += dt; const k = Math.min(1, FL.up / 0.85), s = k * k * (3 - 2 * k);
        B.vx *= 0.9; B.vz = Math.max(B.vz * 0.9, 0.5); B.tilt = Math.min(B.tilt, K.lie * (1 - s)); B.vt = 0; B.roll *= 1 - s; B.vr = 0; B.y *= 1 - s;
        if (k >= 1) { place(F, B); splash(B.x, B.z, 8, 0.6); stop(); if (F.vel) F.vel.set(0, 0, 0); if (once("out", 40)) say(pick(SAY.out), 2.4); emit("deadsea:float", { ev: "out", sec: FL.sec }); return false; }
    }
    if (B.x < BUOY.x0 - 9 || B.x > BUOY.x1 + 9 || B.z < BUOY.z - 6) { if (!FL.rope) { FL.rope = 0.01; guard(pick(GUARD.rope), 3.2); FL.reading = false; say(pick(SAY.far), 2.4); emit("deadsea:float", { ev: "rope" }); } }
    else if ((B.x < BUOY.x0 || B.x > BUOY.x1 || B.z < BUOY.z) && !FL.rope && once("far", 9)) guard(pick(FL.reading ? GUARD.paper : GUARD.far), 3.2);
    // what happened
    if (e.stand) { say(pick(SAY.stand), 1.4); splash(B.x, B.z, 8, 0.7); if (B.tries > 1 && once("gstand", 12)) guard(pick(GUARD.stand)); emit("deadsea:float", { ev: "stand", n: e.stand }); }
    if (e.plop) { splash(B.x, B.z, 12 + e.plop * 8, 0.9 + e.plop * 0.25); if (e.plop < K.tries) say(pick(SAY.plop), 1.8); }
    if (e.kick) { splash(B.x, B.z, 6, 0.5); if (Math.random() < 0.5) say(pick(SAY.roll), 1.4); }
    if (e.close && once("close", 7)) say(pick(SAY.close), 1.8);
    if (e.wet) { splash(B.x, B.z, 30, 1.6); hidePaper(); const at = { x: B.x, z: B.z }; stop(); sting(at); return false; }
    // who is beside her
    for (const f of floaters()) { const v = PH.bump(B, f.B, K.bump); if (v > 0.25) { splash((B.x + f.B.x) / 2, (B.z + f.B.z) / 2, 6, 0.5); bumpLine(f); FL.reading = false; } }
    FL.near = nearFloater(B.x, B.z, 2.6);
    if (!talk && P.interact && !FL.up && !FL.rope) {
        if (FL.near) talkTo(FL.near); else if (!FL.reading) { FL.reading = true; FL.pageT = 2.2; tone(1700, 0.09, "sawtooth", 0.012, 900); if (once("paper", 60)) say(PAPER.open[0], 1.8); emit("deadsea:float", { ev: "paper" }); } else { FL.pageT = 0; }
    }
    if (FL.reading && (FL.pageT -= dt) < 0) { FL.pageT = 6.5 + Math.random() * 2; FL.page = ((FL.page == null ? Math.floor(Math.random() * 9) : FL.page) + 1) % PAPER.lines.length; say(PAPER.lines[FL.page], 3.6); tone(1500, 0.08, "sawtooth", 0.01, 800); }
    words(); feel(dt, B);
    // her body
    FL.row += ((m > 0.08 && !FL.rope ? 1 : 0) - FL.row) * Math.min(1, dt * 6); FL.read += ((FL.reading ? 1 : 0) - FL.read) * Math.min(1, dt * 5);
    L.update(dt, { walk: 0, idle: false, mood: FL.reading ? "" : B.stand > 0 || Math.abs(B.vr) > 2 ? "wow" : "smile" });
    place(F, B); const w = toWorld(B.x, B.z); lay(L, w.x, w.z, B, { read: FL.read, row: FL.row, t: FL.sec });
    if (FL.paper) { FL.paper.visible = FL.read > 0.5; if (FL.paper.visible) { if (FL.paper.parent !== L.obj) L.obj.add(FL.paper); FL.paper.position.set(0, 1.19, 0.47); } }
    if (FL.line) { const on = FL.rope > 0; FL.line.visible = on; if (on) stretch(B); }
    if ((FL.ripT -= dt * (0.6 + Math.hypot(B.vx, B.vz) * 1.6 + Math.abs(B.vr))) < 0) { FL.ripT = 0.8; rip(w.x, w.z, 0.55 + Math.min(1, Math.hypot(B.vx, B.vz))); if (m > 0.2) tone(260 + Math.random() * 80, 0.09, "sine", 0.02, 180); }
    return true;
}
/** Her own lens out here: over one shoulder and above her, so her face, her toes and the hills are in one picture. The player turns
 *  it (stick, drag, mouse); left alone it comes round to her side. */
const _from = new THREE.Vector3(), _look = new THREE.Vector3();
function camera(dt) {
    const f = ctx.cam && ctx.cam.free, B = FL.B; if (!f || !B || !ctx.cam.cinematic) return false;
    const inv = 1, dy = -(input.lookX || 0) * 2.6 * dt - (input.lookDX || 0), dp = ((input.lookY || 0) * 1.6 * dt + (input.lookDY || 0)) * inv, on = dy || dp || input.lookDrag;
    if (on) { f.yaw += dy; f.pitch += dp; FL.lookT = 0; } else FL.lookT = (FL.lookT || 0) + dt;
    if (!on && FL.lookT > 1 && (B.calm > 0.35 || FL.sec < 2) && !FL.rope) { const d = PH.wrap(B.h + 0.95 * (FL.side = Math.cos(B.h + 0.95) < Math.cos(B.h - 0.95) - (FL.side > 0 ? -0.3 : 0.3) ? 1 : -1) - f.yaw); f.yaw += d * Math.min(1, dt * (FL.sec < 2.5 ? 2.6 : 1.1)); }
    if (f.pitch < 0.36) f.pitch += (0.36 - f.pitch) * Math.min(1, dt * 5);
    const tall = innerHeight > innerWidth, D = tall ? 4.7 : 3.9, p = Math.max(0.3, f.pitch), y = f.yaw, w = toWorld(B.x, B.z);
    _look.set(w.x, 0.42, w.z); _from.set(w.x - Math.sin(y) * Math.cos(p) * D, 0.42 + Math.sin(p) * D, w.z - Math.cos(y) * Math.cos(p) * D); _look.y += tall ? 0.1 : 0.12;
    ctx.cam.cinematic(_from, _look, dt, on ? 30 : 9, tall ? 62 : 50); return true;
}
function place(F, B) { const w = toWorld(B.x, B.z); F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(B.vx, 0, B.vz); F.y = 0; }
/** What the ✋ would do, in a word, and the two other buttons the first times. */
function words() {
    const F = F_(), w = FL.near ? "TALK" : FL.reading ? "TURN PAGE" : "PAPER"; if (F && F.script) { F.script.handWord = w; F.script.netAnim = FL.B.stand > 0 ? 0 : 4; F.script.footY = 0.2; }          // (friends see her on her back on the water, not sitting in it)
    if (FL.first > 0) { FL.first -= 1 / 60; H.prompt(FL.near ? `✋ ${FL.near.def.name}` : input.device === "touch" ? `ROLL · STAND UP · ✋ ${w}` : `${glyph("footMove")} ROLL · ${glyph("jump")} STAND UP · ✋ ${w}`); return; }
    H.prompt(FL.near ? `✋ ${FL.near.def.name}` : FL.reading ? "✋ TURN THE PAGE" : FL.B.calm > 2.5 ? PAPER.label.replace("📰", "✋") : "");
}
function feel(dt, B) {
    S.swam = (S.swam || 0) + dt;
    if (FL.sec > K.rest && !FL.rested) { FL.rested = true; if (ctx.perks && ctx.perks.give) { try { ctx.perks.give("rested", { mins: 45, from: "the Dead Sea" }); } catch (e) { /* */ } } say(SAY.rested[0], 3); emit("deadsea:float", { ev: "rested" }); }
    const n = (ctx.atmos && ctx.atmos.night) || 0, ph = ctx.atmos && ctx.atmos.info ? "" : "";
    void ph; if (FL.sec > 9 && n > 0.6 && once("night", 400)) say(pick(SAY.night), 3.4); else if (FL.sec > 9 && n > 0.12 && n < 0.5 && once("eve", 400)) say(pick(SAY.evening), 3.2);
    void B; void dt;
}
const _p = new THREE.Vector3(), _d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function stretch(B) { const a = _p.set(TOWER.x, 2.9, TOWER.z - 0.6), b = _d.set(B.x, 0.25, B.z), d = b.sub(a), l = d.length(); FL.line.position.copy(a).addScaledVector(d, 0.5); FL.line.scale.set(1, l, 1); FL.line.quaternion.setFromUnitVectors(UP, d.normalize()); }

/** Wading in: slower, lower, and then the water has her. */
export const WADE = { d: 0 };
function tick() {
    if (FL.on || !here()) return;
    const F = F_(); if (!F || F.phase !== "walk" || ctx.state !== "footRun") { WADE.d = 0; return; }
    const p = herLocal(), d = WADE.d = wade(); if (!p || d <= 0) return;
    if (shut()) { if (d > 0.1) { F.pos.z += (toWorld(0, SHORE - 0.8).z - F.pos.z) * 0.2; if (F.vel) F.vel.z = Math.max(0, F.vel.z); if (once("shab", 14)) say(ctx.il.restSay(SAY.shabbos[0]), 3); } return; }
    if (ctx.pets && 0) return;
    if (d > 0.04) F.lulu.obj.position.y = 0.05 - d * 0.72;
    if ((FL.ripT -= 0.016 * Math.hypot(F.vel.x, F.vel.z)) < 0) { FL.ripT = 0.45; rip(F.pos.x, F.pos.z, 0.6); }
    if (d >= K.lift) start();
}
export function register() {
    addPiece("float", root => {
        const own = [], guardAt = FL.guard = new THREE.Object3D(); guardAt.position.set(TOWER.x, 2.4, TOWER.z); root.add(guardAt);
        FL.paper = paperMesh(own); FL.paper.visible = false; root.add(FL.paper);
        const rg = new THREE.CylinderGeometry(0.025, 0.025, 1, 5), rm = new THREE.MeshStandardMaterial({ color: "#F5E9D0", roughness: 0.9 }); own.push(rg, rm); FL.line = new THREE.Mesh(rg, rm); FL.line.visible = false; FL.line.frustumCulled = false; root.add(FL.line);
        FL.said = {}; FL.rested = false;
        return { tick, dispose() { if (FL.on) stop(); FL.paper.removeFromParent(); for (const o of own) o.dispose(); Object.assign(FL, { on: false, paper: null, line: null, guard: null }); WADE.d = 0; } };
    });
    const b = ctx.foot && ctx.foot.bounds; if (b && b.slow) b.slow.push(() => (here() && WADE.d > 0 ? 1 - Math.min(0.55, WADE.d * 1.05) : 1));
}
void ORIGIN;
