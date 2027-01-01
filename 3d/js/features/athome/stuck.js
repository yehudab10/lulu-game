// features/athome/stuck.js — 6.9 "IT'S STUCK" (chapter 6, docs/next/home/yourturn.md). storymode.html?storymode=1&athome=stuck
//     open(o) → the scene; o.end(): it's over (6.10 begins in this room: Lulu alone at her table, the door open, light on the stairs) · o.from: "peg" | "cake" | "door": from there on (trial page, tests)
// The room is the one 6.8 leaves (moreleaf.js › after). She sets the plate down and looks round for whoever saw it. ✋ The leaf: one hand, two, a foot against the table. It doesn't move a hair. "They don't come out, love."
//     ✋ the pot · ✋ the cord · ✋ the telephone, which rings five floors down. Whoever doesn't: she does it by herself (WAITS). NOTHING HERE GIVES, whatever a hand does, and nothing makes Peg go sooner
//     And then a piece of cake, a fork, a towel over the tap. "That's enough for me, love." Her peg, her pocket, two pats; and the slipper back under the door
import * as THREE from "three";
import { rumble } from "../../input.js";
import { hammering, given } from "../fivemin/lap.js";
import { ready4 } from "../fivemin/four.js";
import { TOP, BACK } from "./fullroom.js";
import { MoreLeaf, need as need8 } from "./moreleaf.js";
import { hangs } from "./hairspoon.js";
import { phone63 } from "./bowphone.js";
import { LAST, pegs67 } from "./whatroom.js";
import { layout69, shots69, things69 } from "./stuckroom.js";
import { ears69 } from "./stuckears.js";
import { V3, cl } from "./walkin.js";
const PI = Math.PI, ease = k => (k = cl(k), k * k * (3 - 2 * k));
export const need = () => Promise.all([need8(), ready4("peg")]);
export const open = async (o = {}) => { await need(); return new Stuck(o); };
/** seconds until she does it by herself */
export const WAITS = { leaf: 5, two: 2.4, foot: 2.4, pot: 3.2, cord: 2.6, phone: 2.6 };
const NAILY = TOP - 0.03;
export class Stuck extends MoreLeaf {
    constructor(o) {
        super({ ...o, after: true, crowd: ["peg"] }); const u = this.u, own = q => this.own(q), D = this.D9 = { t: 0, puts: 0, off: 0, both: 0, foot: 0, lean: 0, tug: 0, side: 0, up: 0, rubs: 1, takes: 0, has: 0, alone: true, at: null, held: new V3(), dial: 0, finger: 0, down: 0, give: 0, fork: 0, leave: 0, fold: 0, hang: 0, pocket: 0, pat: 0, taps: 0, slip: 0, cut: 0, cake: 0, picks: 0, nods: 0, slipAt: this.left7.slipAt, leafA: this.left7.leaf, nailAt: [this.x, NAILY, this.z + this.Lf.gap + 0.050] };
        this.done = false; this.said_ = []; this.runs = []; hangs(u.who.lulu.p, own); this.peg.obj.visible = false; layout69(u, D, this.Lf.gap); this.pegs = pegs67(u, this.B, own, LAST); D.peg0 = this.pegs.at("peg"); this.Q9 = things69(u, D, own); this.T9 = phone63(u); this.T9.at = "hung"; this.E9 = ears69(); this.E8.wind(0.7); Object.assign(this.SHOTS, shots69(u, D, this.SHOTS));
        // (the hall: its light's out since Gus; a dark pane right behind the door's frame, as in 6.7) 
        { const [a, b] = u.L.door, m = this.pane = new THREE.Mesh(own(new THREE.PlaneGeometry(b - a + 0.10, 2.20)), own(new THREE.MeshBasicMaterial({ color: "#1a1020", transparent: true, depthWrite: false, fog: false }))); m.position.set((a + b) / 2, 1.08, BACK - 0.085); m.renderOrder = 3; u.obj.add(m); this.dims(1); }
        this.beat = "puts"; this.shows("puts69"); this.cut("puts"); this.go(() => this.order());
    }
    dims(k) { this.dark = k; this.pane.material.opacity = 0.92 * k; const c = this.room.three && this.room.three[1]; if (c) c.intensity = 5.2 * (1 - k); }
    /** (what lies about has been drawn together with the room since 6.8: glue.js) */
    shows(n) { this.u.scene(n); const q = this.u.obj.getObjectByName("Laid"); if (q) q.visible = false; this.u.gaze(null, 0); this.u.says(null); }
    over_(s, f) { return new Promise(res => { this.runs.push({ t: 0, s, f, res }); }); }
    turns_(dt) { for (const r of [...this.runs]) { r.t += dt; r.f(cl(r.t / r.s)); if (r.t >= r.s) { this.runs.splice(this.runs.indexOf(r), 1); r.res(); } } }
    async says_(id, who) { this.said_.push(id); this.u.says(who); await this.say(id); this.u.says(null); }
    asks9(name, at, secs) { this.asked = name; return this.hand(at, secs); }
    // ── hands: a finger anywhere on the picture is the ✋ while there's one; otherwise the table answers it as in 6.8
    finger() {
        const el = document.getElementById("scene"), down = e => { if (this.gone || (e.target !== el && !(e.target.closest && e.target.closest(".prompt")))) return; if (this.asks) { this.asks.hit = true; return; } if (hammering(true)) return; if (e.target === el) this.touches(e.clientX, e.clientY); };
        window.addEventListener("pointerdown", down); this.unhand = () => window.removeEventListener("pointerdown", down);
    }
    // ── the order of it
    async order() {
        const F = this.o.from; if (!F) await this.puts_(); if (!F || F === "peg") { await this.pulls_(!!F); await this.words_(); await this.rest_9(); } if (F !== "door") await this.cake_(); await this.door_(); this.beat = "end"; this.done = true; this.said_.push("end"); if (this.o.end) this.o.end();
    }
    async puts_() {
        const D = this.D9, p = this.u.who.lulu.p, y = 1.25; await this.wait(0.35); await this.over_(0.55, k => { D.puts = k; }); this.E9.plate(); this.said_.push("plate"); void this.over_(0.4, k => { D.off = k; });
        // who saw it? Nobody on the left, nobody on the right
        await this.wait(0.35); p.look(new V3(-2.2, y, -0.9)); p.feel({ smile: 0.8, glad: 0.4, browL: 0.8, browR: 0.8, wide: 0.3 }); await this.wait(1.0); p.look(new V3(2.6, y, -0.9)); await this.wait(0.65); p.feel({ smile: 0.35, browL: 0.5, browR: 0.5, wide: 0.1 }); await this.wait(0.55); p.look(new V3(D.putAt[0], 0.6, 0)); p.feel({ smile: 0.10, sad: 0.15, browL: 0.4, browR: 0.4 }); await this.wait(0.65);
    }
    async pulls_(quick) {
        const D = this.D9, l = this.u.who.lulu.p, at = () => _a.set(D.endX - 0.02, TOP + 0.04, D.pullAt[1]); this.beat = "leaf"; this.shows("pull69"); this.cut("pull"); await this.wait(0.4); if (!quick) await this.asks9("leaf", at, WAITS.leaf);
        /* (from the second time on one looks over the table: the leaf, her two hands on it, and above them her face) */ const tug = async (k, s) => { this.said_.push("tug " + k); this.E9.tugs(k); rumble(0.25 + 0.2 * k, 0.2 + 0.15 * k, 160); this.jolt = 0.35 * k; this.F_.touch(-0.5 + 0.5 * k, 0.21); await this.over_(s, q => { D.lean = Math.sin(PI * Math.min(1, q * 1.15) * 0.86) * (0.35 + 0.22 * k); D.tug = q < 0.72 ? k : 0; }); D.tug = 0; };
        await tug(1, 0.95); await this.asks9("two", at, WAITS.two); l.feel({ press: 0.4, mad: 0.25, browL: 0.1, browR: 0.1 }); this.cut("two"); await this.over_(0.30, k => { D.both = k; }); await tug(2, 1.15); await this.asks9("foot", at, WAITS.foot); l.feel({ press: 0.7, mad: 0.45, squint: 0.4, cheeks: 0.4 }); this.cut("foot"); await this.over_(0.35, k => { D.foot = k; }); await tug(3, 1.7); D.lean = 0.35;
    }
    async words_() {
        const D = this.D9, u = this.u, l = u.who.lulu; this.beat = "words"; this.E9.kitchen(0); this.shows("peg69"); this.cut("peg"); await this.wait(0.7); await this.says_("dontcomeout", "peg"); await this.wait(0.35);
        const s = this.B.obj; void s; this.shows("pull69"); this.cut("say"); l.p.look(new V3(D.pegAt[0], 1.32, D.pegAt[1])); l.p.feel({ open: 0.25, wide: 0.45, browL: 0.7, browR: 0.7 }); await this.wait(0.55); l.p.feel({ mad: 0.35, wide: 0.35, browL: 0.35, browR: 0.35 }); await this.says_("didntsay6", "lulu"); await this.over_(0.4, k => { D.foot = 1 - k; D.lean = 0.35 * (1 - k); }); await this.wait(0.15);
        this.shows("peg69"); this.cut("peg"); await this.wait(0.3); await this.says_("didntask", "peg"); u.who.peg.p.feel({ smile: 0.35, squint: 0.1, browL: 0.45, browR: 0.45 }); await this.wait(0.9); D.both = 0;
    }
    /** the pot, the cord, the telephone */
    async rest_9() {
        const D = this.D9, u = this.u, E = this.E9, T = this.T9, up = () => T.G.Receiver, l = u.who.lulu; this.beat = "pot"; this.shows("none69"); this.cut("pot9"); await this.asks9("pot", () => _a.copy(this.potAt).add(_b.set(0, 0.03, 0.02)), WAITS.pot); this.said_.push("pot"); this.tries = 0; E.pot(); rumble(0.2, 0.15, 70); await this.wait(0.55); E.pot(); rumble(0.3, 0.2, 90); await this.wait(0.75); this.tries = null;
        this.beat = "knot"; this.cut("knot"); await this.asks9("cord", () => _a.set(...D.nailAt), WAITS.cord); this.said_.push("knot"); D.picks = 1; for (let i = 0; i < 4; i++) { E.picks(); rumble(0.08, 0.05, 20); await this.wait(0.36); } D.picks = 0; await this.wait(0.25);
        this.beat = "phone"; this.shows("dial69"); this.cut("dial"); await this.asks9("phone", () => _a.set(D.phone[0], D.phone[1], D.phone[2] + 0.08), WAITS.phone); T.at = "hung"; T.update(0); const from = up().position.clone(), q0 = up().quaternion.clone(); D.at = from.clone(); await this.over_(0.25, k => { D.takes = k; }); E.lifts(); this.said_.push("lifts"); const goes = s => this.over_(0.45, k => { T.at = "lulu"; T.update(0); const p = up().position.clone(), q = up().quaternion.clone(); k = ease(s > 0 ? k : 1 - k); T.at = "mine"; this.rec = [from.clone().lerp(p, k), q0.clone().slerp(q, k)]; this.rec[0].z += 0.08 * Math.sin(PI * k); }).then(() => { this.rec = null; }); await goes(1); T.at = "lulu"; void this.over_(0.25, k => { D.finger = k; }); await this.wait(0.2); for (const i of [0, 3]) { E.dials(i); await this.over_(0.24, k => { D.dial = k; }); await this.over_(0.34 + 0.05 * i, k => { D.dial = 1 - k; }); } await this.over_(0.25, k => { D.finger = 1 - k; });
        // it rings. It rings down there, and one hears it through the floor
        E.below(); this.said_.push("below"); l.p.feel({ wide: 0.3, browL: 0.7, browR: 0.7 }); await this.wait(0.7); l.p.look(new V3(D.phone[0] + 0.9, 0, BACK + 1.3)); await this.over_(0.5, k => { D.down = k; }); await this.wait(1.0); l.p.feel({ sad: 0.3, press: 0.3, browL: 0.35, browR: 0.35 }); await goes(-1); T.at = "hung"; E.hangs(); this.said_.push("hangs"); await this.over_(0.25, k => { D.takes = 1 - k; }); D.down = 0;
    }
    async cake_() {
        const D = this.D9, u = this.u, E = this.E9, K = u.who.peg; this.beat = "cake"; D.takes = 0; D.cake = 1; this.shows("none69"); this.cut("slice"); await this.wait(0.2); E.cuts(); this.said_.push("cuts"); await this.over_(1.0, k => { D.cut = k; }); await this.wait(0.15);
        this.shows("gives69"); this.cut("gives"); D.give = 0.001; await this.wait(0.15); await this.over_(0.65, k => { D.give = Math.max(0.001, k); }); E.plate(); this.said_.push("gives"); await this.wait(0.15); await this.over_(0.7, k => { if (D.fork <= 0.5 && k > 0.5) E.fork(); D.fork = k; }); this.said_.push("fork"); void this.over_(0.5, k => { D.leave = k; }); await this.wait(0.5); D.leave = 0;
        // the towel: folded once, and over the tap
        this.shows("tap69"); this.cut("tap"); D.rubs = 0; await this.wait(0.2); E.towel(); await this.over_(0.55, k => { D.fold = k; }); await this.over_(0.75, k => { D.hang = k; }); this.said_.push("towel"); await this.wait(0.25); this.shows("word69"); this.cut("word"); await this.wait(0.3); await this.says_("enoughlove", "peg"); K.p.feel({ smile: 0.4, squint: 0.15, browL: 0.45, browR: 0.45 }); await this.wait(0.4);
    }
    async door_() {
        const D = this.D9, u = this.u, E = this.E9, K = u.who.peg; D.cake = 1; D.cut = D.give = D.fork = D.hang = 1; this.beat = "peg"; this.shows("none69"); this.cut("last"); this.said_.push("looks"); let had = false; await this.over_(1.7, k => { this.pegs.takes("peg", k < 0.45 ? 0.40 * Math.min(1, k / 0.25) : 0.40 + 0.60 * (k - 0.45) / 0.55); this.seeks = k < 0.45 ? Math.sin(PI * cl(k / 0.45)) : 0; if (k > 0.55 && !had) { had = true; E.peg(); this.said_.push("peg"); rumble(0.12, 0.08, 20); } });
        this.beat = "pats"; this.shows("pats69"); this.cut("gives"); await this.over_(0.5, k => { D.pocket = k; }); this.said_.push("pocket"); await this.over_(0.3, k => { D.pat = k; }); E.pats(); await this.over_(0.75, k => { D.taps = 2 * k; }); this.said_.push("pats"); u.who.lulu.p.look(new V3(D.seat[0] - 0.42, 1.5, D.seat[1] + 0.1)); await this.wait(0.2); void this.over_(0.4, k => { D.leave = k; }); await this.wait(0.4); D.pat = 0;
        // she doesn't shut it behind her
        this.beat = "door"; const m = D.sill; E.steps(); this.shows("slip69"); this.cut("slip"); await this.wait(0.3); let on = false; await this.over_(0.75, k => { D.slip = k; if (k > 0.5 && !on) { on = true; E.slip(); this.said_.push("slipper"); rumble(0.12, 0.10, 35); } }); await this.wait(0.2);
        this.shows("goes69"); this.cut("out"); u.goes("peg", D.out, { v: 1.0, plain: true, from: [m, -2.20] }); await this.when(() => K.z < BACK + 0.05, 5); E.light(); this.said_.push("light"); void this.over_(0.14, k => { this.dims(1 - k); }); /* (and as soon as she's past the frame, that's it: nobody has to look at an empty door) */ await this.when(() => K.x > u.L.door[1] + 0.12 || !K.way, 6); K.obj.visible = false; K.way = null; await this.wait(0.15);
    }
    every(dt, use) {
        const D = this.D9; if (!D) return super.every(dt, use); D.t += dt; this.turns_(dt); super.every(dt, false); if (use && !this.asks && !hammering() && !given()) this.plays_(0);
        const T = this.T9, G = T.G; if (this.rec) { T.at = "held"; D.held.copy(this.rec[0]); T.update(dt); G.Receiver.quaternion.copy(this.rec[1]); } else T.update(dt); if (D.takes > 0) D.at = G.Receiver.position.clone();
        const s = this.left7.slip, k = ease((D.slip - 0.25) / 0.45), a = D.leafA; s.position.x = D.slipAt[0] - 0.13 * (1 - k) * Math.cos(a); s.position.z = D.slipAt[2] + 0.13 * (1 - k) * Math.sin(a); this.Q9.update(this.u.who.peg); this.E9.tick(dt);
        if (this.seeks > 0) { const h = this.pegs.hands.peg.g; h.position.x -= 0.052 * this.seeks * Math.sin(this.D9.t * 3.4); }
    }
    inside8(dt) { super.inside8(dt); if (!this.D9) return; this.peg.obj.visible = false; this.feet.visible = false; const D = this.D9, C = this.cake; C.visible = true; if (D.puts < 1 && this.u.now === "puts69") { const l = this.u.who.lulu; _b.copy(l.p.world().propL.p); l.obj.updateMatrixWorld(true); l.obj.localToWorld(_b); C.position.set(_b.x, _b.y + 0.012, _b.z); } else C.position.set(...D.plate0); }
    /** her hand: at the pot, which doesn't come up, and at the knot */
    poses8(dt) {
        if (!this.D9) return super.poses8(dt); const H = this.hand_, g = H.grip, D = this.D9, on = this.shot === "pot9" || this.shot === "knot" || this.shot === "slice"; H.g.visible = on; if (!on) return; let f, palm, fore, up; if (this.shot === "pot9") { const k = this.tries == null ? 0 : 1, a = k * (0.5 + 0.5 * Math.sin(this.t * 9)); _c.set(this.potAt.x + 0.004 + 0.0030 * k * Math.sin(this.t * 47), this.potAt.y + 0.012 + 0.0025 * a, this.potAt.z + 0.006 + (1 - k) * 0.07); f = [-0.45, -0.32, -0.83]; palm = [-0.50, -0.75, 0.20]; fore = [0.50, 0.34, 0.80]; up = [0.25, 0.10, 0.95]; if (this.wide) { f = [-0.75, -0.32, -0.58]; fore = [0.82, 0.30, 0.48]; } /* (sideways the arm comes from the side: from the front it covers the whole street) */ g.g = 0.55; g.ix = 0.42; g.th = 0.66; }
        else if (this.shot === "knot") { const k = D.picks; _c.set(D.nailAt[0] + 0.012 + 0.006 * k * Math.sin(this.t * 21) + 0.05 * (1 - k), D.nailAt[1] - 0.030 + 0.004 * k * Math.sin(this.t * 13), D.nailAt[2] + 0.012 + 0.05 * (1 - k)); f = [-0.70, 0.20, -0.68]; palm = [-0.35, -0.60, 0.20]; fore = [0.62, -0.42, 0.66]; up = [0.45, -0.50, 0.74]; g.g = 0.55; g.ix = 0.44; g.th = 0.66; }
        else { H.g.visible = false; const q = this.Q9.knife, c = D.cut, a = cl(c / 0.62), n = a * 2, z = n - Math.floor(n), C = D.bigAt; q.visible = c > 0 && c < 0.98; q.position.set(C[0] + (n < 1 ? 0.005 : 0.045), C[1] + 0.082 - 0.052 * Math.sin(PI * Math.min(1, z * 1.05)), C[2] + 0.16); q.rotation.set(-0.12, n < 1 ? -0.12 : 0.38, 0); return; }
        if (this.shot !== this.was9) { this.was9 = this.shot; this.at8.copy(_c); } this.at8.lerp(_c, 1 - Math.exp(-dt * 20)); const F = new V3(...f).normalize(), P = new V3(...palm); P.addScaledVector(F, -P.dot(F)).normalize(); H.put(this.at8, F, P, new V3(...fore).normalize(), new V3(...up).normalize(), dt);
    }
    away() { this.E9.stop(); this.T9.dispose(); this.pegs.dispose(); this.Q9.dispose(); super.away(); }
}
const _a = new V3(), _b = new V3(), _c = new V3();
