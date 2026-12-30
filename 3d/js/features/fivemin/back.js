// features/fivemin/back.js — WHOEVER COMES BACK TO THE BENCH (chapter 3, docs section 5). The question is asked in ch3.js; here are the scenes. B · straight back: she has only just sat down.
// Played on the same bench, with the same means (bench.js): this file only has what's different. It comes in from the street she was driving in, or from nothing (a reload). Names begin with sb.
import { planeGone } from "../atmos/life.js";
import { ctx } from "../../core/ctx.js";
import { input, glyph, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import * as COAT from "./coat.js";
import { Rail, carOn, hands } from "./drrail.js";
import { cue, promptAt } from "./night.js";
import { facts } from "./state.js";
import { mirelTo, world } from "./stage.js";
import { wx, wz, wH } from "../town/plan.js";
import * as THREE from "three";
const PK = K.PK, G = PK.ground, AT = B.AT, face = B.face, _v = new THREE.Vector3(), N = () => B.now();
/** Round the block, for somebody who does nothing: up the side road, Avenue K, East 8th, Avenue L, and there's the bench. top: metres a second. gone: that far away, or that long, and she hasn't come back. */
const BLOCK = [[-233.5, 118], [-233.5, 131], [-232.4, 140.4], [-227, 145.7], [-218, 146.75], [-182, 146.75], [-173.6, 145.9], [-168, 142.3], [-164.7, 136.4], [-163.6, 129], [-163.6, 64], [-164.6, 54.4], [-168.4, 47.4], [-174.6, 44.0], [-183, 43.25], [-215, 43.25], [-224.6, 43.9], [-231, 47.6], [-233.3, 55], [-233.5, 64], [-233.5, 97]];
/** The town parks along East 8th where she drives by here. */
export const clear = pc => Math.abs(pc.x + 163.1) < 1 && pc.z > 45 && pc.z < 145;
export const SB = { top: 13, near: 6.5, idle: 4, far: 235, long: 130 };
/** Where they stand: Lulu, coming up to them; Mirel on her feet, her back to the street; at the car. */
const LU = [-238.5, 103.75], UP = [-238.35, 102.3], RED = [-238.1, 104.9];
const SHOT = {
    // the two of them look up
    sbcome: { t: [[-238.0, 1.5, 106.6], [-239.7, 1.05, 102.95], 52], w: [[-239.1, 1.48, 105.75], [-240.1, 1.0, 102.7], 38] },
    sbher: { t: [[-238.35, 1.26, 104.45], [-240.3, 1.0, 102.95], 44], w: [[-238.95, 1.26, 104.75], [-240.25, 1.0, 102.72], 36] },
    // she's up, and down again: there has to be room for it
    sbup: { t: [[-238.75, 1.40, 105.1], [-240.1, 1.10, 102.85], 52], w: [[-238.7, 1.38, 105.2], [-240.1, 1.10, 102.65], 38] },
    sbbub: { t: [[-238.2, 1.30, 102.9], [-240.35, 1.02, 102.35], 44], w: [[-238.2, 1.30, 102.9], [-240.3, 1.04, 102.45], 32] },
    // on her feet, her chin up, looking the other way; behind her the car comes in
    sbwait: { t: [[-239.35, 1.42, 105.1], [-237.95, 1.18, 101.7], 54], w: [[-239.5, 1.38, 105.3], [-237.4, 1.12, 101.4], 42] },
    sbtwice: { t: [[-236.75, 1.62, 100.35], [-238.45, 1.24, 102.45], 42], w: [[-236.7, 1.58, 100.3], [-238.5, 1.22, 102.5], 32] },
    // round to her door
    sbdoor: { t: [[-239.0, 1.52, 98.2], [-237.3, 0.98, 102.3], 58], w: [[-239.2, 1.48, 98.0], [-236.9, 1.0, 102.2], 38] },
    // both of them through the windshield; behind them the bench
    sbwin: { t: [[-234.85, 1.66, 105.6], [-235.93, 1.26, 101.6], 46], w: [[-234.7, 1.6, 105.5], [-235.95, 1.2, 101.6], 32] },
    sbhands: { t: [[-238.35, 1.36, 103.6], [-240.35, 0.96, 102.25], 44], w: [[-238.35, 1.36, 103.6], [-240.3, 0.98, 102.35], 32] },
};
/** The street is ours again: whoever was playing in it goes, the car stands at the hydrant, the two sit there. */
export function set() {
    planeGone(); let n = N(), T = K.now(); if (!n) { if (T.guest) { T.guest.dispose(); T.guest = null; } n = B.take({ mirel: "bench", nobody: true }); } if (n.first) { const f = n.first; n.first = null; f(); } Object.assign(n.shots, SHOT); if (n.malka) { n.malka.obj.visible = false; } n.L.feel("calm"); n.her.room(true, true); n.her.look(null); return n;
}
const stand = (f, at, to) => B.stand(f, at, to);
/** Down the lane by the bench, near enough to stop. */
const by = p => Math.abs(p.x - PK.lane) < 3 && p.z > PK.g - 13 && p.z < PK.g + 9;
/** In at the kerb, from where she is: nose first, or, if she's too far along, back into it. */
function inn(n, p) { const back = p.z > PK.car - 6; n.rail = back ? new Rail([[p.x, p.z], [PK.lane + 0.2, Math.max(p.z + 0.6, PK.car + 5.9), 1], [PK.row, PK.car]], p.h, 0) : new Rail([[p.x, p.z], [PK.lane - 0.5, p.z + (PK.car - p.z) * 0.45], [PK.row, PK.car]], p.h, 0); n.rs = 0; n.sb = "in"; n.asked = false; H.prompt(""); film(n, true); B.shot("sbwait"); }
export const film = (n, on) => { n.film = on; if (!on) { n.pic = n.cam = null; if (ctx.cam) ctx.cam.snap(); } document.body.classList.toggle("sm-film", on); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = on ? "0" : ""; };
/** Her wheel, once round. */
function drives(ctl, dt) {
    const n = N(), c = ctx.car, p = K.at({}); if (n.sb === "in") { const l = n.rail.len - n.rs, v = Math.max(0.35, Math.min(n.rv || 4, l * 0.95 + 0.2)); n.rv = Math.min(4.2, Math.max(2.2, n.rv || c.speed)); n.rs = carOn(n.rail, n.rs, v, ctl, dt); if (n.rs >= n.rail.len - 0.02) { n.sb = "still"; c.vx = c.vz = 0; c.jolt && c.jolt(0, 0.35); cue("park.still", () => { }); } return true; }
    if (n.sb !== "round") { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); c.vx = c.vz = 0; return true; }
    ctl.boost = false; const mine = ctl.throttle > 0.05 || ctl.brake > 0.05 || Math.abs(ctl.steer) > 0.1; n.idle = mine ? 0 : (n.idle || 0) + dt; n.away = Math.max(n.away || 0, Math.abs(p.z - PK.g) + Math.abs(p.x - PK.lane)); const near = n.away > 60 && by(p); n.near = near;
    if (n.idle > SB.idle) { if (!n.self) n.self = { rail: new Rail(BLOCK) }; const far = n.self.rail.at((n.self.s || 0) + 5 + c.speed, {}), bend = Math.abs(Math.atan2(Math.sin(far.h - p.h), Math.cos(far.h - p.h))); hands(ctl, n.self, p, Math.max(5, SB.top - 1.5 - bend * 7)); n.stuck = c.speed < 0.6 ? (n.stuck || 0) + dt : 0; if (n.stuck > 2.5) { const q = n.self.rail.at((n.self.s || 0) + 1, {}); c.place(wx(q.x, q.z), wz(q.x, q.z), wH(q.h)); n.stuck = 0; } if (near && p.z > PK.car - 8) inn(n, p); return true; } n.self = null;
    const top = near ? SB.near : SB.top; if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + 1) ctl.brake = Math.max(ctl.brake, 0.4); }
    if (near && (input.pressed.interact || input.pressed.confirm || c.speed < 1)) { input.pressed.interact = false; inn(n, p); } return true;
}
function each(dt) {
    const n = N(); if (n.sb !== "round") return; const M = n.M, p = K.at({}); n.gone = (n.gone || 0) + dt; n.her.look(n.near ? ctx.car.obj : null); n.L.steer = ctx.car.steerVal || 0;
    if (n.near && !ctx.paused) { _v.set(wx(PK.row, PK.car), 0.5, wz(PK.row, PK.car)); promptAt(glyph("interact"), _v, ctx.camera, 0); n.asked = true; } else if (n.asked) { n.asked = false; H.prompt(""); }
}
addTouchButton({ id: "sbPull", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N() && N().sb === "round" && N().near) });
/** In front, beside Lulu; the coat is on her lap no more than it was. */
function aboard() { const n = N(), M = n.M; n.out = false; n.sat = false; M.go = null; COAT.unseat(); M.wear({ coat: false, bag: true }); mirelTo("car"); M.look(null); if (!n.inn) B.luluIn(); }
export const ACT = {
    /** Out of the drive, and in front of them. */
    sbset: () => {
        const n = set(), L = n.L; n.sb = ""; n.each = each; n.drive = drives; B.sits(true); film(n, true);
        if (facts().sent) return void upright(n); stand(L, [-237.35, 104.3], LU); B.go(L, [LU], 1.5, AT.seat); L.look(face(n.M)); n.M.look(face(L)); n.her.look(face(L)); B.shot("sbcome");
    },
    sblook: () => B.shot("sbher"),
    /** She stands up. She sits down. */
    sbup: async () => { const n = N(), M = n.M; B.shot("sbup"); M.feel("proud"); await M.rise(1.0); n.sat = false; await B.wait(1.1); cue("bench.sit", () => { }); M.settle(1.3); await B.wait(1.3); n.sat = true; },
    sbbub: () => { const n = N(); B.shot("sbbub"); n.her.feel("polite"); n.her.look(face(n.L)); },
    sbask: () => { const n = N(); n.her.look(null); B.shot("sbcome"); n.M.look(face(n.L)); },
    /** Into the car, and off. The second half of it is the player's. */
    sboff: async () => { const n = N(), L = n.L; facts().sent = 1; K.clear(clear); n.her.feel("calm"); L.look(null); B.go(L, [[-237.3, 104.6]], 1.7); await B.wait(0.7); B.shot("away"); n.M.look(ctx.car.obj); await B.pulls(); const c = ctx.car, v = 5.2; c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; n.sb = "round"; n.drive = drives; film(n, false); upright(n, true); },
    /** She turns round. */
    sbturns: async () => { const n = N(), M = n.M; if (n.sb !== "still") { ctx.car.place(wx(PK.row, PK.car), wz(PK.row, PK.car), wH(0)); n.sb = "still"; } film(n, true); B.shot("sbtwice"); facts().came = "back"; B.go(M, [], 1, [PK.row, PK.car - 0.6]); await B.wait(0.55); M.look(face(n.L)); n.L.look(face(M)); await B.wait(0.5); },
    sbfront: async () => { const n = N(), M = n.M, D = ctx.carDoors, car = ctx.car.model; B.shot("sbdoor"); n.her.look(face(M)); M.look(null); if (D && D.has(car, -1)) D.swing(car, -1, 1, 0.45); cue("late.frontdoor", () => A.sfxCarDoor("open")); await B.go(M, [[-237.5, 102.1]], 1.0, [PK.row, 102.0]); if (D && D.has(car, -1)) D.set(car, -1, 0); aboard(); B.shot("sbwin"); cue("bench.door", () => A.sfxCarDoor("shut")); await B.wait(0.5); n.L.look(face(M)); M.pose(M.def.seat, 0.5); await B.wait(1.2); M.look(face(n.L)); await B.wait(0.4); },
    sbhands: async () => { const n = N(); B.shot("sbhands"); n.her.look(null); n.her.feel("away"); n.her.pose("hands", 0.7); n.L.look(null); await B.wait(2.4); },
    sbgo: async () => { const n = N(); n.M.look(null); B.shot("away"); await B.pulls(); },
    /** She isn't coming back just now. Nothing happens because of it. */
    sbloose: () => { B.loose.on = true; H.prompt(""); },
};
/** On her feet, everything where it belongs, and looking at something else. */
function upright(n, later) { const M = n.M; M.go = null; n.sat = false; M.feel("proud"); stand(M, UP, [UP[0] - 0.35, UP[1] + 3]); M.pose("stand", 0); M.look(null); if (!later) { n.sb = "still"; n.L.go = null; B.luluIn(); B.shot("sbwait"); } }
export const COND = {
    sbsent: () => !!facts().sent, sbsat: () => !!N() && N().sat, sbhere: () => { const n = N(); if (!n) return false; if (n.sb === "still") return true; if (n.sb !== "round") return false; const p = K.at({}); return n.away > 60 && !n.near && B.near(p, ctx.car.speed) || Math.hypot(p.x - PK.lane, p.z - PK.g) > SB.far || n.gone > SB.long; },
    sbstopped: () => !!N() && (N().sb === "still" || N().away > 60 && B.near(K.at({}), ctx.car.speed)), sbparked: () => facts().link !== "spot",
};
export const BEATS = [
    { id: "straight", from: { place: "alone", mirel: "none" }, enter: "sbset", steps: [
        ["if", "sbsent", [0.9], [0.9, ["do", "sblook"], "forgetwhat", 0.3, "nothingforgot", "yourkeys", "movedcar", 0.7, ["go", "sbup"], "cameback", ["until", "sbsat"], "justsat", ["do", "sbbub"], "justcomfy", ["do", "sbask"], 0.4, "goagain", 0.5, "aroundblock", ["go", "sboff"], 2.6, "thenback", ["until", "sbhere"], ["if", "sbstopped", [0.7], [["do", "sbloose"], ["beat", "spot"]]]]],
        ["do", "sbturns"], "twice", 0.4, ["do", "sbfront"], "thispart", ["do", "sbhands"], ["if", "sbparked", [["beat", "gold"]]], ["do", "sbgo"], ["beat", "spot"]] },
];
