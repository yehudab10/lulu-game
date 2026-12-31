// features/athome/forwhat.js — 6.7 "WHAT IS IT FOR?" (chapter 6, docs/next/home/yourturn.md). storymode.html?storymode=1&athome=forwhat
//     open(o) → the scene; o.end(): it's over (6.8 begins at the same table, alone) · o.from: "late" | "blow" | "six" | "gus": from there on (trial page, tests)
// The room is 6.6's (seven.js): the lamp down, its cord wound, seven o'clock. The telephone rings and nobody at the table moves. Then they go, one at a time, and each time the picture stays on the open door until one can't hear the slippers on the stairs any more.
//     ✋ three times: pick up · hang up · blow the cloud away. Whoever doesn't: she does it by herself (WAITS). NOBODY GOES FASTER BECAUSE SOMEBODY PRESSES: no hand hurries a line, a step or the door
//     THE DOOR isn't three times the same picture, and only the light on the stairs makes it so (whatroom.js › hall): for the two it goes on and their shadows go down along the wall · for the leg it flickers, once · behind Gus it goes out, and that's the first place in this chapter where it's dark
//     THE TABLE ANSWERS all the time: a finger on it, and the houses play; a little quieter each time somebody's gone, and after Gus it's one tone. Nobody says so
import { input, rumble } from "../../input.js";
import * as THREE from "three";
import { hammering, given } from "../fivemin/lap.js";
import { needFullroom, TOP, BACK } from "./fullroom.js";
import { Seven, need as need6 } from "./seven.js";
import { roofing } from "./rooftops.js";
import { readyOutside, HALF } from "./answers.js";
import { ready4 } from "../fivemin/four.js";
import { hangs } from "./hairspoon.js";
import { phone63 } from "./bowphone.js";
import { CROWD, TIRED, layout67, shots67, things67 } from "./whatroom.js";
import { ears67, DOWN } from "./whatears.js";
import { V3, cl } from "./walkin.js";
const PI = Math.PI, ease = k => (k = cl(k), k * k * (3 - 2 * k));
export const need = () => Promise.all([need6(), needFullroom(), ready4("peg", "winston", "connie", "gus"), readyOutside()]);
export const open = async (o = {}) => { await need(); return new ForWhat({ ...o, crowd: CROWD }); };
/** seconds until she does it by herself · every: from one ring to the next */
export const WAITS = { phone: 10, hang: 6, cloud: 4 }, EVERY = 4, OFF = 2.6;
export class ForWhat extends Seven {
    constructor(o) {
        super(o); const C = this.C, u = this.u, D = this.D7 = { t: 0, takes: 0, has: 0, clamps: 0, alone: true, at: null, held: new V3(), hat: 0, folds: { connie: 0, winston: 0 }, gone: {}, wakes: 0, dusts: 0, palm: 0, back: 0, nod: 0, turn: 0 }; C.p = C.raw = this.out = 1; C.turns = 2; C.tied = true; this.past.length = 0; this.since = 0;
        const own = q => this.own(q); hangs(u.who.lulu.p, own); u.who.six.p.takes(true); layout67(u, D); u.set67 = this.room; this.Q = things67(u, this.B, D); this.T7 = phone63(u); this.T7.at = "hung"; this.E7 = ears67(); Object.assign(this.SHOTS, shots67(u, D, this.Q)); this.said_ = []; this.left = 1; this.birds = this.V.obj.getObjectByName("Pigeons"); this.bubbe = this.V.obj.getObjectByName("Bubbe"); this.hand_.g.visible = false; this.runs = [];
        this.light(0); this.shows("sit67"); this.cut("table"); this.Q.hall.dims(0.55); this.beat = "ring"; this.rung = EVERY - 0.5; this.go(() => this.plays());
    }
    *makes(o) { const g = roofing(this.V, o); this.r0 = g.next().value; }
    shows(n) { this.u.scene(n); this.Q && this.Q.chairs(); this.u.gaze(null, 0); this.u.says(null); }
    /** k from 0 to 1 in s seconds: await it, or let it run */
    over_(s, f) { return new Promise(res => { this.runs.push({ t: 0, s, f, res }); }); }
    turns_(dt) { for (const r of [...this.runs]) { r.t += dt; r.f(cl(r.t / r.s)); if (r.t >= r.s) { this.runs.splice(this.runs.indexOf(r), 1); r.res(); } } }
    /** a line, and whose lips go with it. (None of Platz's: she's in the receiver) */
    async says_(id, who = null) { this.said_.push(id); if (who) this.u.says(who); await this.say(id); if (who) this.u.says(null); }
    // ── hands
    finger() {
        const el = document.getElementById("scene"); const down = e => { if (this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; if (this.asks) { this.asks.hit = true; return; } if (hammering(true)) return; if (e.target === el) this.touches(e.clientX, e.clientY); };
        window.addEventListener("pointerdown", down); this.unhand = () => window.removeEventListener("pointerdown", down);
    }
    /** a finger on the table: the houses play, and the two beside the gap look at each other */
    touches(x, y) { const R = this.rc ||= new THREE.Raycaster(), r = document.getElementById("scene").getBoundingClientRect(); this.room.camera.updateMatrixWorld(); R.setFromCamera(_v2.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.room.camera); const o = R.ray.origin, d = R.ray.direction, t = (TOP + 0.03 - o.y) / d.y; if (!(t > 0)) return; const X = o.x + d.x * t, Z = o.z + d.z * t; if (Math.hypot(X, Z) < 1.6) this.answers_(X); }
    answers_(x = 0) { if (!this.E7.plays(x, this.left)) return; this.look7 = 0; this.said_.push("tune"); rumble(0.08, 0.05, 25); }
    // ── the order of it
    async plays() {
        const F = this.o.from; if (!F) { await this.phone_(); await this.hat_(); await this.both_(); } else { this.beat = "table"; this.E7.kitchen(1); if (F === "late") { await this.hat_(); await this.both_(); } else this.leaves_("connie", "winston"); }
        if (!F || ["late", "blow"].includes(F)) await this.blows_(); if (F !== "gus") await this.six_(); else this.leaves_("six"); await this.gus_(); this.beat = "end"; this.done = true; this.said_.push("end"); if (this.o.end) this.o.end();
    }
    async phone_() {
        const T = this.T7, D = this.D7, u = this.u, E = this.E7, up = () => T.G.Receiver; await this.wait(1.1); this.asked = "phone"; await this.hand(() => _a.set(...D.phone).add(_b.set(0, 0.02, 0.08)), WAITS.phone); this.beat = "call"; this.shows("call67"); this.cut("call");
        // (off its hook and to her ear: where that is, the telephone says itself)
        T.at = "hung"; T.update(0); const from = up().position.clone(), q0 = up().quaternion.clone(); D.at = from.clone(); await this.over_(0.40, k => { D.takes = k; }); E.picks(); this.said_.push("picks"); rumble(0.2, 0.15, 40); await this.over_(0.75, k => { T.at = "lulu"; T.update(0); const p = up().position.clone(), q = up().quaternion.clone(); k = ease(k); T.at = "mine"; this.rec = [from.clone().lerp(p, k), q0.clone().slerp(q, k)]; this.rec[0].z += 0.10 * Math.sin(PI * k); }); this.rec = null; T.at = "lulu"; E.breath(1); u.who.lulu.p.look(new V3(D.phone[0] + 0.95, 1.22, BACK + 2.6)); await this.wait(0.5);
        await this.says_("ninehours"); u.who.lulu.p.feel({ browL: 0.45, browR: 0.45, wide: 0.10 }); await this.wait(0.9); await this.says_("forwhat6"); await this.wait(0.35);
        // she opens her mouth, and looks up at the lamp. The light's really very nice
        this.beat = "lamp"; this.shows("lamp67"); this.cut("lamp"); const l = u.who.lulu; l.p.feel({ open: 0.32, browL: 0.55, browR: 0.55, wide: 0.15 }); await this.wait(0.8); l.p.look(new V3(u.L.lamp[0], 2.25, u.L.lamp[2])); l.p.feel({ open: 0.20, smile: 0.12, browL: 0.7, browR: 0.7, wide: 0.35 }); await this.wait(2.9); await this.says_("lulu6"); await this.wait(1.0);
        this.beat = "hang"; this.shows("call67"); l.p.look(new V3(D.phone[0], D.phone[1], D.phone[2])); l.p.feel({ sad: 0.25, press: 0.2, browL: 0.4, browR: 0.4 }); this.cut("call"); await this.wait(0.3); this.asked = "hang"; await this.hand(() => _a.set(...D.phone).add(_b.set(0, 0.02, 0.08)), WAITS.hang); await this.says_("inaminute", "lulu");
        T.at = "lulu"; T.update(0); const p1 = up().position.clone(), q1 = up().quaternion.clone(); await this.over_(0.65, k => { k = ease(k); T.at = "mine"; this.rec = [p1.clone().lerp(from, k), q1.clone().slerp(q0, k)]; this.rec[0].z += 0.08 * Math.sin(PI * k); }); this.rec = null; T.at = "hung"; E.breath(0); E.hangs(); this.said_.push("hangs"); rumble(0.3, 0.2, 50); await this.over_(0.45, k => { D.takes = 1 - k; });
        // and nothing at all
        this.beat = "table"; this.shows("sit67"); this.cut("room"); await this.wait(0.8); E.kitchen(1); await this.wait(2.2);
    }
    async hat_() {
        const D = this.D7, u = this.u, W = u.who.winston, C = u.who.connie; this.beat = "late"; this.shows("sit67"); this.cut("hat"); await this.wait(0.5); this.said_.push("hat"); let off = false; await this.over_(1.8, k => { D.hat = k; if (k > 0.36 && !off) { off = true; this.E7.hat(); } }); await this.wait(0.35); W.p.feel(TIRED.late); await this.says_("itslate6", "winston"); await this.wait(0.75); C.p.feel(TIRED.isnt); C.now.sees = [D.where.winston[0], 1.25, D.where.winston[2]]; this.cut("isnt"); await this.wait(0.45); await this.says_("isntlate", "connie"); await this.wait(0.7);
    }
    async both_() {
        const D = this.D7, u = this.u, E = this.E7, w = u.who, [cx, cz] = D.where.connie, P = this.Q.P; this.beat = "both"; D.hat = 0; this.shows("pack67"); this.cut("pack"); w.winston.p.feel(TIRED.kind); P.connie.visible = true; this.carry = true; D.plate = D.gives = 0; void this.over_(0.45, k => { D.folds.connie = k; }); E.folds(); u.goes("connie", [D.beside], { v: 1.0, from: [cx + 0.18, cz + 0.12] }); await this.wait(0.7); await this.when(() => !w.connie.way, 3); await this.over_(0.45, k => { D.plate = k; });
        this.carry = false; P.connie.position.set(this.Q.at.winston[0] + 0.006, TOP + 0.0145, this.Q.at.winston[1] + 0.004); E.plate(0); this.said_.push("plates"); await this.over_(0.35, k => { D.gives = k; }); E.folds(0.1); await this.over_(0.75, k => { D.press = k; D.folds.winston = cl((k - 0.25) / 0.6); }); D.press = 0; await this.wait(0.25);
        // out of the small house's windows: a hat, and earrings
        this.beat = "pegs"; D.wall = true; this.shows("bare67"); this.cut("pegs"); await this.wait(0.35); await this.takes_("winston"); await this.takes_("connie", 1); await this.wait(0.15); this.leaves_("connie", "winston", true);
        // the door. He turns round once more, as if he'd forgotten something, and hasn't
        this.beat = "door"; this.shows("two67"); this.cut("door"); w.winston.now.sees = [-0.3, 0.9, 0.2]; void this.over_(0.55, k => { D.turn = k; }); await this.wait(1.30); w.winston.now.sees = null; await this.over_(0.45, k => { D.turn = 1 - k; }); const m = D.sill, d = u.L.door[1]; u.goes("connie", [[m + 0.20, -3.24], [d + 1.0, -3.42]], { v: 0.72, plain: true }); u.goes("winston", [[m - 0.20, -3.20], [d + 1.0, -3.36]], { v: 0.72, wait: 0.10, plain: true });
        await this.when(() => w.connie.z < BACK + 0.10, 3); E.light(true); this.said_.push("light"); void this.over_(0.14, k => { this.Q.hall.dims(0.55 * (1 - k)); }); this.down("two", ["connie", "winston"]); await this.stairs("two");
    }
    /** they're not at the table any more (their plates stay) */
    leaves_(...l) { const quick = l[l.length - 1] !== true, D = this.D7; if (!quick) l.pop(); for (const n of l) { D.gone[n] = true; if (quick) { if (D.folds[n] != null) D.folds[n] = 1; if (n !== "six") this.Q.pegs.takes(n, 1); } } if (quick) { D.wall = true; this.Q.P.connie.position.set(this.Q.at.winston[0] + 0.006, TOP + 0.0145, this.Q.at.winston[1] + 0.004); this.Q.hall.dims(0); } layout67(this.u, D); this.left = D.gone.gus ? 0 : D.gone.six ? 0.33 : D.gone.connie ? 0.66 : 1; }
    async takes_(n, i = 0) { let had = false; await this.over_(1.0, k => { this.Q.pegs.takes(n, k); if (k > 0.45 && !had) { had = true; this.E7.peg(i); this.said_.push("peg " + n); rumble(0.12, 0.08, 20); } }); }
    down(which, l) { this.stepped = this.t; this.which = which; this.E7.steps(which); this.E7.hums(0.62); for (const n of l) { const w = this.u.who[n]; void this.when(() => w.x > this.u.L.door[1] + 0.75, 9).then(() => { w.obj.visible = false; w.way = null; }); } }
    /** THE PICTURE STAYS until one can't hear them any more, and only then does the next one move */
    async stairs(which) { const s = DOWN[which][1]; await this.when(() => this.t - this.stepped >= s, s + 3); this.said_.push("down " + which); this.E7.hums(1); }
    async blows_() {
        const u = this.u, Q = this.Q, W = this.wide; this.beat = "cloud"; this.shows("bare67"); this.cut("cord"); Q.cloud.visible = true; this.drift = 0; this.puff = null; await this.wait(0.7); this.asked = "cloud"; await this.hand(() => Q.cloud.getWorldPosition(_a), WAITS.cloud); this.said_.push("blows"); this.shows("blow67"); this.cut("blows"); const l = u.who.lulu; await this.wait(0.30); this.E7.blow(); l.p.feel({ oo: 0.9, cheeks: 0.5, browL: 0.4, browR: 0.4 }); this.puff = this.t + HALF; await this.wait(0.65);
        // it goes. She looks round, to see who saw it
        this.shows("bare67"); this.cut("cord"); await this.wait(1.25); this.shows("blow67"); this.cut("blows"); l.p.feel({ smile: 0.65, glad: 0.2, browL: 0.6, browR: 0.6, wide: 0.2 }); l.p.look(new V3(u.L.win, 1.6, BACK)); await this.wait(0.45); l.p.look(new V3(this.D7.where.connie[0] - (W ? 0.4 : 0.9), 1.15, BACK + 0.6)); await this.wait(0.65); l.p.feel({ smile: 0.10, sad: 0.15, browL: 0.35, browR: 0.35 }); await this.wait(0.55); this.said_.push("gap"); this.shows("bare67"); this.cut("gap"); await this.wait(1.4); Q.cloud.visible = false;
    }
    async six_() {
        const u = this.u, D = this.D7, E = this.E7, s = u.who.six, L = u.L; this.beat = "six"; this.shows("wakes67"); D.wakes = 0; this.cut("wakes"); await this.wait(0.7); s.p.feel({ wide: 0.10, blink: 0.35, sad: 0.10, browL: 0.35, browR: 0.35 }); this.said_.push("wakes"); await this.over_(0.9, k => { D.wakes = k; }); s.p.feel({ squint: 0.25, sad: 0.15, browL: 0.45, browR: 0.35 }); s.now.sees = [L.win + 0.2, 1.75, BACK - 2]; await this.wait(0.9);
        s.now.sees = [D.phone[0], 1.92, BACK]; await this.wait(0.35); this.cut("clock"); this.said_.push("clock"); await this.wait(1.05); this.cut("wakes"); s.now.sees = [L.win + 0.2, 1.2, 0.6]; s.p.feel({ smile: 0.35, sad: 0.10, browL: 0.55, browR: 0.55 }); await this.wait(0.35); /* ("Good morning": only his lips) */ u.says("six"); await this.wait(0.75); u.says(null); await this.wait(0.45);
        // he stops in the door and looks at the table, as if he were going to say something. And then he doesn't
        this.leaves_("six", true); this.beat = "door"; this.shows("leg67"); this.cut("door"); const m = D.sill; u.goes("six", [[m, -2.36]], { v: 0.95, plain: true }); await this.wait(0.4); await this.when(() => s.z < -2.30, 4); s.wait = undefined; s.goes = new V3(0, 0.95, 0.3); await this.wait(0.75); s.p.feel({ open: 0.26, smile: 0.20, sad: 0.12, browL: 0.6, browR: 0.6 }); await this.wait(0.85); s.p.feel({ press: 0.25, smile: 0.22, sad: 0.10, browL: 0.3, browR: 0.3 }); await this.wait(0.45); s.goes = null;
        u.goes("six", [[m, -3.26], [L.door[1] + 1.0, -3.40]], { v: 0.72, plain: true }); await this.when(() => s.z < BACK + 0.05, 4); this.down("leg", ["six"]); void this.wait(2.6).then(() => { this.said_.push("flicker"); this.E7.light(true); return this.over_(0.42, k => { this.Q.hall.dims(k < 0.25 || k > 0.45 && k < 0.62 ? 0.62 : 0); }); }); await this.stairs("leg");
    }
    async gus_() {
        const u = this.u, D = this.D7, E = this.E7, Q = this.Q, g = u.who.gus; this.beat = "gus"; D.palm = D.back = D.nod = 0; D.dusts = 1; this.shows("dust67"); g.now.sees = [D.gusAt[0] - 0.1, 0.8, D.gusAt[1] + 0.6]; this.cut("dust"); this.said_.push("dusts"); E.cloth(); await this.wait(1.0); E.cloth(); await this.wait(0.85); const me = [0.15, 1.40, 2.2]; g.now.sees = me; await this.over_(1.0, k => { D.palm = k; }); this.said_.push("palm"); await this.wait(0.9);
        await this.says_("myturn"); this.cut("gusface"); await this.wait(1.25); this.said_.push("nods"); await this.over_(0.75, k => { D.nod = k; }); g.p.feel(TIRED.kind); await this.over_(0.6, k => { D.back = k; });
        // his pencil, his plate, his peg
        this.shows("bare67"); g.obj.visible = false; this.cut("pencil"); this.said_.push("pencil"); let lies = false; await this.over_(1.9, k => { Q.lays(k); if (k > 0.52 && !lies) { lies = true; E.pencil(); } }); this.leaves_("gus", true); this.shows("bare67"); this.cut("plate"); E.plate(2); this.said_.push("plate"); Q.P.gus.position.set(Q.at.winston[0] - 0.004, TOP + 0.029, Q.at.winston[1] - 0.005); await this.wait(1.15); this.cut("peg"); await this.wait(0.2); await this.takes_("gus", 2);
        this.beat = "door"; this.shows("gus67"); this.cut("door"); const m = D.sill; u.goes("gus", [[m, -2.30], [m, -3.24], [u.L.door[1] + 1.0, -3.40]], { v: 0.82, plain: true }); await this.when(() => g.z < BACK + 0.05, 6); this.down("gus", ["gus"]); void this.wait(4.2).then(() => { this.said_.push("dark"); E.light(false); return this.over_(0.10, k => { Q.hall.dims(k); }); }); await this.stairs("gus"); E.kitchen(0); await this.wait(1.0);
    }
    every(dt, use) {
        const D = this.D7, u = this.u, Q = this.Q, T = this.T7, x = input.moveX || 0, y = input.moveY || 0; this.since += dt; D.t += dt; this.turns_(dt); if (this.beat === "ring" && (this.rung += dt) >= EVERY) { this.rung = 0; this.E7.rings(); this.said_.push("ring"); }
        if (use && !this.asks && !hammering() && !given()) this.answers_(0); { const l = Math.hypot(x, y); if (l < 0.25) this.let7 = true; else if (l > 0.55 && this.let7 && !given()) { this.let7 = false; this.answers_(x * 0.5); } }
        this.look7 = (this.look7 ?? 9) + dt; if (this.look7 < 4) this.B.looks(this.look7 < 3.2 ? this.left * (0.5 - 0.5 * Math.cos(this.look7 / 0.42 * PI)) : 0);
        // the telephone: it jumps a little as long as it rings
        const G = T.G, r = this.beat === "ring" && this.rung < 1.9 && Math.floor(this.rung / 0.95) >= 0 && this.rung % 0.95 < 0.7 ? 1 : 0; G.Wall.position.set(D.phone[0] + 0.0035 * r * Math.sin(this.t * 90), D.phone[1], D.phone[2]); G.Wall.rotation.z = 0.012 * r * Math.sin(this.t * 77);
        if (this.puff != null) { const s = this.t - this.puff; if (s > 0) this.drift += dt * (0.4 + 5.2 * Math.min(1, s / 0.9)); } if (Q.cloud.visible) { const X = (this.wide ? 0.55 : 0.10) + 0.03 * Math.sin(this.t * 0.7) + this.drift; Q.cloud.position.set(X, (this.wide ? 1.62 : 1.70) + 0.02 * Math.sin(this.t * 0.9) + 0.10 * this.drift, -3.4); Q.cloud.scale.setScalar(this.wide ? 0.9 : 0.78); }
        const s = this.stepped == null ? -1 : this.t - this.stepped - 1.5; if (this.which === "two") for (const [n, late] of [["connie", 0], ["winston", 0.45]]) Q.hall.shadows(n, s - late);
        this.light(dt); this.r0.shine(); this.K.update(dt); this.D.update(dt); this.V.update(dt); if (this.birds) this.birds.visible = false; if (this.bubbe) this.bubbe.visible = this.shot === "cord"; this.B.update(dt); this.X.update(dt); u.update(dt); Q.update();
        if (this.rec) { T.at = "held"; D.held.copy(this.rec[0]); T.update(dt); G.Receiver.quaternion.copy(this.rec[1]); } else T.update(dt); if (D.takes > 0) D.at = G.Receiver.position.clone(); if (this.carry) { const c = u.who.connie, H = c.p.world().propL; Q.P.connie.position.copy(c.obj.localToWorld(_a.copy(H.p))); Q.P.connie.position.y += 0.012; u.obj.worldToLocal(Q.P.connie.position); }
        this.draws(); this.E7.tick(dt); this.hand_.g.visible = false;
    }
    away() { this.E7.stop(); this.T7.dispose(); this.Q.dispose(); super.away(); }
}
const _a = new V3(), _b = new V3(), _v2 = new THREE.Vector2();
