// features/athome/coldsoup.js — COLD SOUP (season 2, chapter 7: 7.6; docs/next/home/cold.md), place "coldsoup": the curb in front of the Parkway Arms, night, quite an ordinary one. Three of them, one pot, one spoon; and her pots come home by themselves (coldpots.js). By itself: storymode.html?storymode=1&try=coldsoup (&from=eats | pots | six | eight)
// WHAT SHE WANTS: that Ima gets some, too, before it's quite cold. She has been carrying that pot for nine hours. ✋ The first spoonful Lulu holds out to HER; the next one is Lulu's own; then the spoon goes between her and Platz without anybody asking (so there's something to do all the way), and the last one is Ima's again. Nothing counts them. Whoever does nothing does it a little later, and everything comes just the same.
// Nobody helps the silences along: the one at the beginning, and the one after "There should be six", when Platz has counted five.
// Meters: 0 / 0 is the edge of the curb in front of the awning, x along the street (to the right, as one sees it), z out into the street, y = 0 the street.
import * as THREE from "three";
import { hangs } from "./hairspoon.js";
import { ctx, hook } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { input, glyph, rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import * as FOLK from "../fivemin/people.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import { platz, readyPlatz, spread } from "../fivemin/platz.js";
import { rolls } from "../fivemin/platzlunch.js";
import { pic } from "./front.js";
import { promptAt } from "../fivemin/night.js";
import { waits } from "../fivemin/waits.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { NEEDS, LOOPS, load, free, mouth } from "../fivemin/sound.js";
import { SHAPES, nearCarObject, dropCarObject } from "../town/carshape.js";
import { Evening } from "./evetown.js";
import { glows } from "./towtruck.js";
import { open as potOpen, pot as potShut } from "./imaspot.js";
import { pot as rolling, R } from "./coldpots.js";
import { Kit } from "../decor/props.js";
import "./coldlines.js";
void LOOPS; NEEDS.coldsoup = ["night-out", "engine-idle", "engine-off", "light-clunk", "slippers", "front-door", "sleeve", "sheet", "spoon", "soup-sip", "clock-throat", "clocks-300", "pot-home-1", "pot-home-2", "pot-home-3", "pot-home-4", "pot-home-5"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r), both = f => ({ L: f(1), R: f(-1) });
/** at: the edge of the curb, in the town's own meters (its door is east of it) · time: when · x: where they sit · still: so long nobody says a word at the beginning · turn: a spoonful, and handing it on · alone: hands off for so long, and Lulu takes hers herself · after: the second pot, and the two together, so long after the first one has set off (between those two 1.2 s, or they touch) · none: so long after Platz has counted five there's nothing on the road · strike: so long after the first clock she looks up from her watch */
export const CS = { at: [-230.05, 201], time: 0.62, bright: { hemi: 1.75, sun: 1.0 }, x: { lulu: -0.56, ima: 0, platz: 0.55 }, still: 2.0, turn: [1.5, 0.45], alone: [3.8, 2.8], after: [1.3, 2.5, 3.7], none: 2.5, strike: 2.0 };
/** The lens: at their eyes' level, from Platz's side · road: along the curb, the way the pots come · count: from in front, when Platz counts what's lying there. Upright and sideways alike (sideways it stood in one place for over a minute, and the pots were far away) */
const WIDE = [[2.95, 1.02, 2.45], [-0.72, 0.70, 0.12], 32], SHOT = {
    three: { t: [[2.30, 0.92, 1.66], [0.02, 1.00, 0.12], 50], w: WIDE },
    road: { t: [[4.25, 1.22, 0.86], [-2.0, 0.78, 0.54], 51], w: [[3.45, 1.05, 1.50], [-2.0, 0.56, 0.42], 28] },
    count: { t: [[-0.46, 2.75, 4.65], [-0.29, 0.16, 0.45], 50], w: [[-0.25, 1.85, 5.1], [-0.25, 0.44, 0.50], 28] },
};
/** on the curb: low, the knees high */
const SITS = {
    ima: { sit: true, knee: [0, 1, 0.5], hips: [0, -0.60, -0.04], spine: [0.10, 0, 0], chest: [0.10, 0, 0], neck: [0.02, 0, 0], head: [-0.10, 0, 0], fL: [0.085, 0, 0.42, 0.10, 0], fR: [-0.085, 0, 0.40, -0.10, 0], ...both(g => ({ h: [g * 0.175, 0.575, 0.300], e: [g, -0.2, -0.6], f: [-0.45 * g, -0.10, 0.85], p: [-0.90 * g, 0, -0.35], g: 0.28 })) },
    platz: { sit: true, stiff: true, knee: [0, 1, 0.5], hips: [0, -0.545, -0.02], spine: [-0.01, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [-0.03, 0, 0], fL: [0.052, 0, 0.36, 0.04, 0], fR: [-0.052, 0, 0.36, -0.04, 0], ...both(g => ({ h: [g * 0.075, 0.470, 0.300], e: [g, -0.2, -0.6], f: [-0.45 * g, -0.15, 0.85], p: [0, -1, -0.2], g: 0.25 })) },
};
/** Whose hand has the spoon (the one next to the pot), and which hand comes from her side of it; m: her mouth, in her head's own meters */
const EATS = { lulu: { s: "L", m: [0, 0.015, 0.165], rest: [-0.21, 0.755, 0.40], off: [-0.09, -0.165, 0.00] }, ima: { s: "R", m: [0, 0.015, 0.165], rest: [-0.05, 0.765, 0.40], off: [-0.13, -0.06, 0.05] }, platz: { s: "R", m: [0, 0.015, 0.150], rest: [0.21, 0.745, 0.40], off: [0.09, -0.165, 0.00] } };
/** the way the spoon goes, again and again */
const ROUND = ["lulu", "platz"];          // (Lulu's first time is for Ima: feeds)
/** who's on their way home: parts, colors, from where to where (x, z), how fast */
const HOME = [["body trousers blouse short", "#4f9a62", "#33415c", "#5a3a26", -5.5, -1.3, -21, -1.5, 0.62], ["body dress bun bag", "#8a5ab0", "#8a5ab0", "#8f8a86", -8.6, -2.0, -12.6, -7.2, 0.45], ["body trousers coat fedora beard", "#33415c", "#2f3036", "#3f2b23", -14, -1.2, -25, -6.5, 0.55], ["body dress bob", "#c94f64", "#c94f64", "#5a3a26", -17.5, -1.8, -31, -2.0, 0.6], ["body trousers blouse wreath mustache glasses", "#a9d3ea", "#7a6a52", "#8f8a86", -10.5, -3.6, -10.5, -3.6, 0]];
/** what stands along the curb behind them: shape, paint, x, after how many seconds its lights go off (the first one still has to get there) */
const CARS = [["sedan", "#8d3b34", -11.5, 3.4], ["minivan", "#4f6b78", -17.5, 1.2], ["sedan", "#c9a24a", -23.5, 2.3], ["wagon", "#3f5a49", -29.7, 0.5], ["sedan", "#8D9CA5", -36, 2.9]];
let N = null; export const now = () => N; const ok = n => N === n;
export const need = () => Promise.all([ctx.town.load("midwood"), FOLK.ready("lulu", "ima"), readyPlatz("all"), readyCrowd(), void load("coldsoup")]);
/** a spoon, a bit bigger than a real one, so that one sees it on a small phone: 0 is where one holds it, its bowl 0.145 along +z */
function spoon(own) { const k = new Kit(), m = {}; k.cyl(0.008, 0.008, 0.18, "#EEF2F4", 0, 0, 0.045, { ...m, rx: PI / 2 }, 8); k.ball(0.028, "#FBFDFE", 0, 0, 0.145, { ...m, sy: 0.36, sz: 1.25 }, 12); const o = k.build("ColdSpoon", { shadow: true }); o.traverse(q => { if (q.geometry) own(q.geometry); }); return o; }
/** the yellow dish towel over her pot, its ends in a knot (as on the step, chapter 5) */
function towel(own) { const k = new Kit(), c = "#e6cf8c", d = "#d9bf78"; k.cyl(0.146, 0.146, 0.034, c, 0, 0.158, 0, {}, 28); k.ball(0.144, c, 0, 0.176, 0, { sy: 0.32 }, 20); for (const g of [-1, 1]) k.box(0.085, 0.012, 0.034, d, g * 0.045, 0.232, 0.014 * g, { ry: g * 0.5, rz: g * 0.4 }); k.ball(0.026, c, 0, 0.226, 0, { sy: 0.85 }, 12); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.ball(0.021, i % 2 ? "#dcc47e" : c, Math.cos(a) * 0.143, 0.140, Math.sin(a) * 0.143, { sy: 0.9, sx: 0.7, sz: 0.7 }, 8); } const o = k.build("PotTowel", { shadow: true }); o.traverse(q => { if (q.geometry) own(q.geometry); }); return o; }
/** a checked cloth over her knees, which are up */
const ROAD = 0.046;          // (the asphalt lies so much higher than these meters' 0)
const lap = (f, w, d) => spread(f, undefined, w, d, null, 0.27);
class ColdSoup {
    constructor(W, o) {
        this.o = o; this.trash = []; const own = this.own = x => (this.trash.push(x), x), eve = this.eve = new Evening(W, { time: CS.time, bright: CS.bright }), root = this.root = new THREE.Group(), at = this.at = new THREE.Group(); root.name = "smColdSoup"; eve.town.root.add(root); root.add(at); at.position.set(CS.at[0], 0.03, CS.at[1]); at.rotation.y = -PI / 2; at.updateWorldMatrix(true, false); eve.car({ x: CS.at[0] - 4, z: CS.at[1] - 25, h: 0 });
        this.t = 0; this.Z = waits(); this.M = mouth(); for (const k of "abcdefgh") this["_" + k] = new V3(); this.v = new V3(); this.q = new V3(); this.qq = new THREE.Quaternion(); this.low = gfx.tier === "low";
        const L = FOLK.lulu(), I = FOLK.ima(), p = platz(), F = this.F = { lulu: L, ima: I, platz: p }; this.L = L; this.I = I; this.p = p; I.def.poses.curb = SITS.ima; p.def.poses.curb = SITS.platz; for (const k in F) { const f = F[k]; f.obj.position.set(CS.x[k], 0, 0.04); f.pose(k === "lulu" ? "kerb" : "curb", 0); at.add(f.obj); } p.shoes(false); I.wear({ towel: false }); I.feel("calm"); L.feel("spent"); p.feel("level"); for (const k in F) F[k].update(0.001, { sit: true });
        this.H = {}; for (const k in F) this.H[k] = { L: { p: new V3(), w: 0, to: null, left: true, r: 7 }, R: { p: new V3(), w: 0, to: null, left: false, r: 7 } };
        const P = this.pot = new THREE.Group(); P.add(this.full = potOpen(own), this.shut = towel(own)); this.full.visible = false; { const g = potShut(own); P.add(this.lid = g); } P.scale.setScalar(1.06); this.py = 0.475; at.add(P); this.soup = 0;
        const sp = this.sp = spoon(own); at.add(sp); this.has = "hair"; this.hair = hangs(this.L, own); sp.scale.setScalar(1.35 * this.L.obj.scale.y); this.turn = -1; this.bite = 0; this.rolls = []; this.lights(own); this.cars(own); this.folks(); this.sky_ = [ctx.world.clouds, ctx.scene.children.find(o => o.isInstancedMesh && o.userData.cover !== undefined)].filter(Boolean); this.sky_.forEach(o => { o.visible = false; }); /* (at night, right over them, they look like rocks) */ this.shot = "three"; this.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior");
        const down = e => { if (e.button <= 0 && !ctx.paused && this.asks && !(e.target.closest && e.target.closest("button, a, input, select, [role=button], .prompt"))) this.hers(true); }; document.addEventListener("pointerdown", down); this.off = () => document.removeEventListener("pointerdown", down); void this.runs(o.from || "").catch(e => console.error("[coldsoup]", e));
    }
    // ── what's there
    /** the lamp by the awning: warm on three faces, and blue behind them */
    lights() { const l = this.lamp = new THREE.SpotLight("#FFCF96", 30, 11, 0.62, 0.8, 1.5); l.position.set(2.2, 3.1, 4.2); l.target.position.set(-0.05, 0.75, 0.1); this.at.add(l, l.target); const b = new THREE.PointLight("#7FA0FF", 3.0, 5, 1.4); b.position.set(-1.5, 1.9, -1.7); this.at.add(b); }
    cars(own) {
        const D = this.dulls = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(1, 1)), own(new THREE.MeshStandardMaterial({ color: "#4a5560", roughness: 0.4 })), CARS.length * 2); D.count = 0; D.frustumCulled = false; this.at.add(D);          // (all of them in one go; there from the first picture on, so that nothing has to be made when the lights go off)
        this.autos = CARS.map(([s, c, x, off]) => { const g = new THREE.Group(), m = nearCarObject(s, c, true); g.add(m); g.rotation.y = PI / 2; g.position.set(x, 0, 1.16); this.at.add(g);
            // (its lamps are white glass, day and night: once they're off, there's a dull pane in front of each)
            const S = SHAPES[s], hx = S.W * 0.7616 * 0.955 * 0.66, dull = [-1, 1].map(e => new THREE.Matrix4().compose(new V3(e * hx, S.noseY - 0.06 - S.head[1] / 2, S.L + 0.014), new THREE.Quaternion(), new V3(S.head[0] * 1.04, S.head[1] * 1.08, 1))); return { g, m, dull, hx, y: S.noseY - 0.06 - S.head[1] / 2, L: S.L, x, off, on: 1 }; }); this.autos[0].drives = true; this.G = glows(CARS.length * 2 + 1, this.own); this.at.add(this.G.mesh); this.warm = new THREE.Color("#FFE3B0"); this.face = new THREE.Quaternion();
    }
    folks() {
        const c = this.c = crowd({ n: 0, area: [-32, 2, -8, -1], cast: HOME.map(([p, top, bottom, hair], i) => ({ name: "h" + i, p, top, bottom, hair })), seed: 5, shadow: false }); this.at.add(c.obj); this.goes = HOME.map(([, , , , x, z, tx, tz, v], i) => { const p = c.cast["h" + i]; c.put(p, x, z, v ? Math.atan2(tx - x, tz - z) : PI, 0.115); return { p, x, z, tx, tz, v }; });
        c.set(this.goes[4].p, { armL: 1.35, armR: 1.15, lean: 0.22 });          // (somebody's straightening a hedge)
    }
    // ── hands
    /** her hand goes there: to = a function that says where (in these meters), null: it goes back to what it did. s: "L" | "R" */
    hand(who, s, to, r = 7) { const h = this.H[who][s]; if (to && h.w < 0.02) { this.at.worldToLocal(this.F[who].B["hand" + s].getWorldPosition(h.p)); } h.to = to; h.r = r; return this.Z.wait(2.6 / r); }
    hands(dt) {
        for (const k in this.H) { const f = this.F[k], a = this.H[k]; f.hand = f.hand2 = null; for (const s of ["L", "R"]) { const h = a[s]; h.w += ((h.to ? 1 : 0) - h.w) * tau(dt, h.r * 1.3); if (h.to) h.p.lerp(h.to(this._h), tau(dt, h.r)); if (h.w < 0.01) continue; const w = this.at.localToWorld(this._g.copy(h.p)), H = { x: w.x, y: w.y, z: w.z, w: h.w, left: h.left }; if (f.hand) f.hand2 = H; else f.hand = H; } }
    }
    headOf(who, o, up = 0) { this.F[who].B.head.getWorldPosition(o); this.at.worldToLocal(o); o.y += up; return o; }
    mouthOf(who, o) { o.set(...EATS[who].m); this.F[who].B.head.localToWorld(o); return this.at.worldToLocal(o); }
    /** the spoon: in Lulu's hair · in a hand, on its way from the pot to her mouth (bite 0 … 1) · between two hands (pass 0 … 1) */
    spoons(dt) {
        const S = this.sp, a = this._a, b = this._b, c = this._c, H = this.hair, hung = this.has === "hair"; H.visible = hung; S.visible = !hung; /* (as long as it hangs there it's the one from the other scenes; mine lies exactly in it, so that nothing jumps when she takes it) */ if (hung) { H.updateWorldMatrix(true, false); this.at.updateWorldMatrix(true, false); const m = this._m || (this._m = new THREE.Matrix4()); m.copy(this.at.matrixWorld).invert().multiply(H.matrixWorld).decompose(S.position, S.quaternion, S.scale); return; }
        const who = this.has, f = this.F[who], s = EATS[who].s, g = s === "L" ? 1 : -1, x0 = CS.x[who]; if (this.bite > 0 && this.bite < 1) { this.bite = Math.min(1, this.bite + dt / CS.turn[0]); if (this.bite >= 1) this.bitten(); }
        const k = this.bite, dip = ease(k / 0.22) * (1 - ease((k - 0.26) / 0.12)), up = ease((k - 0.30) / 0.24) * (1 - ease((k - 0.68) / 0.26)); this.up = up; const rest = b.set(...EATS[who].rest); void x0; if (this.pass) rest.lerp(this.pass, this.passK); const tip = a.copy(rest).lerp(c.set(0.02 * -g, this.py + 0.235 - 0.06 * dip, 0.34), ease(k / 0.18) * (1 - ease((k - 0.34) / 0.1))).lerp(this.mouthOf(this.feeds || who, this._d), up);
        this.tip = (this.tip || new V3()).copy(tip); const O = EATS[who].off, off = this._e.set(...O).lerp(c.set(O[0] * 0.35, 0.085, 0.03), dip).lerp(this.feeds ? c.set(-0.115, -0.055, 0.075) : c.set(-g * 0.030, -0.095, 0.140), up); if (this.wipe) off.set(-0.09, 0.03, -0.03); off.multiplyScalar(1.2); (this.grip = this.grip || new V3()).copy(tip).add(off); const hv = this.at.worldToLocal(f.B["fg" + s + "1"].getWorldPosition(this._f)); S.position.copy(hv); b.copy(tip).sub(hv); if (b.lengthSq() < 1e-5) b.set(0, 0, 1); S.quaternion.setFromUnitVectors(c.set(0, 0, 1), b.normalize());
    }
    takes(who) { this.has = who; this.bite = 0; this.pass = null; const s = EATS[who].s; this.hand(who, s, o => o.copy(this.grip || o), 9); }
    /** from one to the next: they meet halfway */
    async hands_on(to) {
        const from = this.has, a = CS.x[from], b = CS.x[to], m = this.pass_ = new V3((a + b) / 2, 0.69, 0.42), s = EATS[to].s; this.pass = m; this.passK = 0; void this.hand(to, s, o => o.copy(m).add(this._e.set((b > a ? 1 : -1) * 0.05, -0.02, 0.0)), 6); await this.Z.over(CS.turn[1], k => { this.passK = k; }); this.has = to; this.pass = m; this.passK = 1; this.hand(from, EATS[from].s, null, 5); this.hand(to, s, o => o.copy(this.grip), 9); await this.Z.over(0.35, k => { this.passK = 1 - k; }); this.pass = null;
    }
    eats() { this.bite = 1e-3; const who = this.feeds || this.has, n = this; void this.Z.wait(CS.turn[0] * 0.26).then(() => ok(n) && n.M.play("spoon", { vol: 0.16, rate: 1.15, pan: 0.1 })); void this.Z.wait(CS.turn[0] * 0.60).then(() => ok(n) && n.M.play("soup-sip", { vol: who === "platz" ? 0.05 : 0.12, rate: who === "lulu" ? 1.12 : 1 })); this.chews = { who, t: -CS.turn[0] * 0.72 }; }
    bitten() { this.bite = 0; this.soup++; this.spoonful = (this.spoonful || 0) + 1; if (this.feeds) { this.fed = (this.fed || 0) + 1; this.feeds = null; } else if (this.has === "lulu") this.ate = (this.ate || 0) + 1; }
    hers(mine) { if (!this.asks || this.hold) return; this.asks = false; this.mine = (this.mine || 0) + (mine ? 1 : 0); HUD.prompt(""); if (mine) rumble(0.08, 0.05, 60); this.eats(); }
    /** The spoon goes round, for as long as nobody has anything better to do */
    async round() {
        for (let i = 0; !this.done; i++) {
            await this.Z.when(() => !this.hold); if (this.done) return; const who = this.last ? "lulu" : i ? ROUND[(i - 1) % 2] : "lulu"; if (this.has !== who) await this.hands_on(who); await this.Z.when(() => !this.hold && talk.speaking() !== who); if (this.done) return; if (this.last && who !== "lulu") continue;
            if (who === "lulu") { if (!i || this.last) { this.feeds = "ima"; this.sees("lulu", "ima"); this.sees("ima", this.last ? null : "pot"); /* (she doesn't see it: one sees her face) */ } this.idle = 0; this.asks = true; await this.Z.when(() => !this.asks); if (this.feeds) this.sees("ima", null); } else this.eats(); await this.Z.when(() => !this.bite); if (this.last) { this.lastly = true; return; } await this.Z.wait(0.2); if (!i) await this.Z.when(() => this.tasted, 6);
        }
    }
    // ── the pots
    comes(k) { const o = potShut(this.own), P = rolling(k), g = new THREE.Group(), i = new THREE.Group(); o.position.y = -0.095; i.add(o); g.add(i); this.at.add(g); const q = { P, g, i, t: 0, k, a: {} }, s = q.s = new THREE.Mesh(this.disc || (this.disc = this.own(new THREE.PlaneGeometry(0.48, 0.48).rotateX(-PI / 2))), this.dark || (this.dark = this.own(new THREE.MeshBasicMaterial({ map: this.own(pic(64, 64, x => { const c = x.createRadialGradient(32, 32, 6, 32, 32, 31); c.addColorStop(0, "rgba(10,8,14,.75)"); c.addColorStop(0.55, "rgba(10,8,14,.55)"); c.addColorStop(1, "rgba(10,8,14,0)"); x.fillStyle = c; x.fillRect(0, 0, 64, 64); })), transparent: true, depthWrite: false })))); s.renderOrder = 3; s.scale.setScalar(P.size); this.at.add(s); i.scale.setScalar(P.size); this.rolls.push(q); this.M.play("pot-home-" + (k + 1), { vol: 0.95, pan: -0.25 }); return q; }
    rolling(dt) {
        for (const q of this.rolls) { if (q.lies) continue; q.t += dt; const a = q.P.at(q.t, q.a), g = q.g; g.position.set(a.x, a.y + ROAD, a.z); q.s.position.set(a.x, ROAD + 0.006, a.z); g.scale.setScalar(ease(q.t / 0.5)); g.rotation.set(0, 0, 0); const i = q.i;
            // on its side: its axis lies across the way it goes; standing: straight up, askew toward where its rim touches, and that runs round
            const side = this.qq.setFromEuler(this.e1.set(a.lean, a.way, 0, "YXZ")), roll = this.q2.setFromAxisAngle(this.X, a.roll), lay = this.q3.setFromAxisAngle(this.Zz, PI / 2); side.multiply(roll).multiply(lay); const up = this.q4.setFromAxisAngle(this._a.set(Math.cos(a.turn), 0, Math.sin(a.turn)), a.tilt); i.quaternion.copy(side).slerp(up.multiply(this.q5.setFromAxisAngle(this.Y, a.way)), 1 - a.lie); if (a.over) { q.lies = true; q.last = this.t; i.quaternion.setFromAxisAngle(this.Y, a.way); g.position.y = 0.095 * q.P.size + ROAD; g.scale.setScalar(1); } }
        const L = this.rolls.filter(q => !q.lies && q.a.x > -10); this.pots = L.length ? L[L.length - 1] : null;
    }
    e1 = new THREE.Euler(); q2 = new THREE.Quaternion(); q3 = new THREE.Quaternion(); q4 = new THREE.Quaternion(); q5 = new THREE.Quaternion(); X = new V3(1, 0, 0); Y = new V3(0, 1, 0); Zz = new V3(0, 0, 1);
    /** where they look */
    sees(who, to) { (this.S || (this.S = {}))[who] = to; }
    eyes() {
        const S = this.S || {}, w = v => this.at.localToWorld(v); for (const k in this.F) { const f = this.F[k], to = S[k]; let q = null; if (to === "road") q = w(this["_l" + k].set(-7, 0.7, 4.6)); else if (to === "pots" && this.pots) q = w(this["_l" + k].copy(this.pots.g.position)); else if (to === "pots" && this.rolls.length) q = w(this["_l" + k].copy(this.rolls[this.rolls.length - 1].g.position)); else if (to === "pot") q = w(this["_l" + k].copy(this.pot.position).setY(this.py + 0.05).setZ(1.5)); else if (to && this.F[to]) q = this.F[to].B.head.getWorldPosition(this["_l" + k]); else if (Array.isArray(to)) q = w(this["_l" + k].set(...to)); if (this.has === k && this.bite > 0 && !this.up) q = w(this["_l" + k].set(0, 0.45, 1.3)); else if (this.has === k && this.up > 0.1) q = null; f.look(q); }
    }
    _llulu = new V3(); _lima = new V3(); _lplatz = new V3();
    // ── one after the other
    async runs(from) {
        const n = this, { Z, M, L, I, p, H } = n, skip = ["", "eats", "pots", "six", "eight"].indexOf(from); void H;
        if (skip < 1) { await Z.wait(0.9); M.play("front-door", { vol: 0.12, pan: -0.5 }); await Z.wait(CS.still - 0.9); n.quietTill = n.t; await n.lays(); await n.combs(); } else { n.opened(); n.cloths(1); n.takes("lulu"); for (const c of n.autos) { c.off = 0; c.drives = false; } }
        const eats = n.round(); void eats; if (skip < 2) { await Z.when(() => n.fed > 0); await Z.wait(0.55); n.sees("ima", "pot"); n.tasted = true; /* (and while she says so, Lulu has the next one) */ await talk.say("gottencold", 0.1); I.feel("warm"); n.sees("ima", "lulu"); await Z.when(() => n.ate > 0, 9); await Z.wait(0.2); n.sees("lulu", "ima"); L.feel("surprised"); await talk.say("wholetime", 0.1); n.wipes = 1; n.hand("ima", "L", o => o.set(0.165 + 0.015 * Math.sin(n.t * 7), n.py + 0.10 + 0.035 * Math.cos(n.t * 7), 0.40), 7); n.sees("ima", "pot"); await Z.wait(0.15); /* (and there's the area) */ n.pots1 = n.t; n.comes(0); await talk.say("inthearea", 0.1); L.feel("smile"); n.hand("ima", "L", null, 4); n.sees("ima", null); } else { n.fed = n.ate = 1; n.tasted = true; }
        // her pots
        if (skip < 3) { if (!n.rolls.length) { n.pots1 = n.t; n.comes(0); } const late = n.t - n.pots1, at_ = s => Z.wait(Math.max(0, s - late)); const look = async () => { await at_(1.9); n.sees("platz", "pots"); await Z.wait(0.5); n.sees("lulu", "pots"); L.feel("calm"); await Z.wait(0.5); n.shot = "road"; await Z.wait(1.0); n.sees("ima", "pots"); }; void look(); void at_(CS.after[0]).then(() => ok(n) && n.comes(1)); void at_(CS.after[1]).then(() => ok(n) && n.comes(2)); await at_(CS.after[2]); n.comes(3); void Z.wait(n.rolls[3].P.secs - CS.turn[0] - 0.7).then(() => { if (ok(n)) n.hold = true; }); /* (nobody starts on another spoonful now: they look at what's lying there) */ await Z.when(() => n.rolls.length > 3 && n.rolls.every(q => q.lies || q.t > q.P.rolls + 0.9)); /* (the last one's still wobbling while she says it) */ } else { for (const k of [0, 1, 2, 3]) { const q = n.comes(k); q.t = 99; } M.stop(0); n.M = mouth(); }
        if (skip < 4) {
            await Z.wait(0.15); n.hold = true; await Z.when(() => !n.bite && !n.pass, 4); n.shot = "count"; L.feel({ browL: 0.55, browR: 0.55, smile: 0.25 }); n.sees("ima", [0, 0.3, 2.0]); n.sees("lulu", [-0.1, 0.3, 2.0]); await Z.wait(0.25); await talk.say("shouldbesix", 0.1); await n.counts(); await Z.wait(CS.none); const s = n.comes(4); n.sixth = n.t; await Z.wait(1.5); for (const k of ["platz", "lulu", "ima"]) { n.sees(k, "pots"); await Z.wait(0.4); } await Z.when(() => s.lies || s.t > s.P.rolls + 1.1); await Z.wait(0.2); n.nod = 1e-3; p.feel("content"); await Z.wait(0.5); I.feel("warm"); n.last = true; if (n.asks) { n.feeds = "ima"; n.idle = 0; } n.hold = false; n.shot = "three"; n.sees("platz", null); n.sees("ima", null); n.sees("lulu", null); L.feel("smile"); await Z.when(() => n.lastly || n.last && n.bite > 0.62, 9);
        }
        // eight
        n.hold = true; M.play("clock-throat", { vol: 0.8, pan: -0.45 }); await Z.wait(0.8); const c = M.play("clocks-300", { vol: 0.75, pan: -0.1 }); n.stops = true; n.sees("lulu", [-6, 2.6, 4.0]); L.feel("surprised"); n.sees("ima", [-5, 1.6, 5.0]); await Z.wait(1.5); n.watch = true; p.feel("level"); n.hand("platz", "L", o => o.set(CS.x.platz - 0.03, 0.565, 0.40), 6); n.hand("platz", "R", o => o.set(CS.x.platz + 0.04, 0.535, 0.45), 5); n.sees("platz", [CS.x.platz - 0.05, 0.25, 0.85]); await Z.wait(CS.strike - 1.5); if (c) c.end(2.4); n.hand("platz", "L", null, 4); n.hand("platz", "R", null, 4); n.sees("platz", "ima"); await Z.wait(0.5); await talk.say("itiseight", 0.1); n.turns_ = true; n.sees("ima", "lulu"); I.feel("warm"); n.sees("lulu", "ima"); await Z.wait(0.3); await talk.say("clearatable", 0.1); L.feel("smile"); await Z.wait(0.5); n.sees("lulu", [-2.0, 4.2, 5]); n.sees("ima", null); await Z.wait(0.6); n.done = true; n.asks = false; HUD.prompt(""); n.ended = true;
        const o = n.o; if (o.then || o.empty) { await stage.fade(1, 0.9); if (o.then) o.then(); else { o.empty(); stage.fade(0, 0.6); } }
    }
    /** the towel off, and a cloth for each of them */
    async lays() {
        const { Z, M, p, I } = this, n = this; this.sees("ima", "pot"); await Promise.all([this.hand("ima", "L", o => o.set(0.055, n.py + 0.255, 0.35), 8), this.hand("ima", "R", o => o.set(-0.055, n.py + 0.255, 0.35), 8)]); M.play("sleeve", { vol: 0.35 }); await Z.over(0.35, k => { n.shut.scale.set(1 + 0.05 * k, 1, 1 + 0.05 * k); }); M.play("sheet", { vol: 0.25, rate: 1.5 }); await Z.over(0.45, k => { n.shut.position.set(-0.05 * k, 0.16 * k, 0.05 * k); n.shut.rotation.z = 0.5 * k; }); this.opened(); I.wear({ towel: true }); this.hand("ima", "L", null, 5); this.hand("ima", "R", null, 5); this.sees("platz", [CS.x.platz, 0.2, 1.1]);
        this.cloth = {}; const roll = (who, f) => { const c = this.cloth[who] = who === "ima" ? lap(f, 0.48, 0.38) : lap(f), r = rolls(c); r(0); M.play("sleeve", { vol: 0.25, rate: 1.2 }); return Z.over(0.55, r); }; this.hand("platz", "L", o => o.set(CS.x.platz + 0.09, 0.50, 0.44), 6); const first = roll("platz", p).then(() => this.hand("platz", "L", null, 5)); await Z.wait(0.15); this.sees("platz", [-0.1, 0.2, 1.1]); void this.Z.over(0.4, k => { this.py = 0.475 + 0.07 * k; }); await this.hand("platz", "R", o => o.set(0.12, 0.50, 0.42), 6); const mine = roll("ima", I); this.cloth.ima.position.y += 0.085; await mine; await first; this.hand("platz", "R", null, 5); void Z.over(0.35, k => { this.py = 0.545 - 0.055 * k; }); this.sees("platz", null); this.sees("ima", null);
    }
    cloths() { this.cloth = { platz: lap(this.p), ima: lap(this.I, 0.48, 0.38) }; this.cloth.ima.position.y += 0.085; this.py = 0.49; }
    opened() { this.shut.visible = false; this.lid.visible = false; this.full.visible = true; }
    /** One pot, no spoon. She takes it out of Lulu's hair, and doesn't look */
    async combs() {
        const { Z, M, L } = this, n = this; this.sees("ima", "pot"); await Z.wait(0.12); this.sees("ima", [-0.3, 0.9, 6]); await this.hand("ima", "R", o => o.copy(n.sp.position), 5.5); await Z.wait(0.12); M.play("spoon", { vol: 0.22, rate: 1.3 }); L.feel("surprised"); this.has = "ima"; this.grip = this.H.ima.R.p.clone(); this.wipe = true; this.bite = 0; const to = this.pass = new V3().copy(n.sp.position); this.passK = 1; this.hand("ima", "R", o => o.copy(n.grip), 9); this.sees("lulu", "ima"); const lap = new V3(-0.10, 0.56, 0.47), a = to.clone(); await Z.over(0.5, k => to.lerpVectors(a, lap, k)); this.sees("ima", [-0.1, 0.3, 1.1]); await Z.over(0.55, k => { to.copy(lap); to.x += 0.05 * Math.sin(k * PI * 5); to.z += 0.02 * Math.sin(k * PI * 5); }); M.play("sleeve", { vol: 0.2, rate: 1.5 }); this.wipe = false; this.pass = null; this.sees("ima", "lulu"); L.feel("calm"); await this.hands_on("lulu"); this.sees("lulu", "pot"); this.sees("ima", null);
    }
    /** She counts, with one finger: the one on Ima's lap, and those down there. Five. Then she looks up the road, and so do the others */
    async counts() {
        const n = this, { Z, p } = this, X = CS.x.platz, T = [[0, 0.62, 0.55], ...this.rolls.map(q => [q.g.position.x, 0.1, q.g.position.z])], at = new V3(); p.feel("aim"); this.points = true; let c = T[0]; this.hand("platz", "R", o => { at.set(c[0], c[1], c[2]).sub(this._e.set(X - 0.08, 0.72, 0.10)); at.y *= 0.35; at.normalize().multiplyScalar(0.40 + (n.stab || 0)); return o.set(X - 0.08, 0.72, 0.10).add(at); }, 9); for (let i = 0; i < T.length; i++) { c = T[i]; this.sees("platz", T[i]); await Z.over(0.17, () => 0); await Z.over(0.27, k => { n.stab = 0.05 * Math.sin(k * PI); }); this.count = i + 1; } this.five = this.t;
        await Z.wait(0.35); this.points = false; this.hand("platz", "R", null, 4); p.feel("level"); this.sees("platz", "road"); await Z.wait(0.5); this.shot = "road"; this.sees("ima", "road"); await Z.wait(0.45); this.sees("lulu", "road"); this.L.feel("calm"); void X;
    }
    // ── once a frame
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); this.eve.quiet(); thumbs.pedals(false); thumbs.stick("off"); this.Z.tick(dt); if (N !== this) return; const M = this.M, sp = talk.speaking(); this.rolling(dt); this.eyes(); this.hands(dt); this.pot.position.set(0, this.py, 0.33); 
        if (this.nod) { this.nod += dt; if (this.nod > 0.9) this.nod = 0; } const P0 = this.p.def.poses.curb; for (const k in this.F) { const f = this.F[k], S = f.def.poses[k === "lulu" ? "kerb" : "curb"], h = S[EATS[k].s], own = this.g0 || (this.g0 = {}); if (!own[k]) own[k] = { ...h }; const pt = k === "platz" && this.points, sp_ = this.has === k; h.g = pt ? 1 : sp_ ? 0.85 : own[k].g; h.ix = pt ? 0 : sp_ ? 0.7 : own[k].ix === undefined ? h.g : own[k].ix; } P0.head = [-0.03 + (this.nod ? 0.20 * Math.sin(cl(this.nod / 0.8) * PI) : 0), 0, 0]; for (const k in this.F) this.F[k].update(dt, { sit: true, talk: sp === k }); this.spoons(dt);
        const c = this.chews; if (c) { c.t += dt; if (c.t > 0 && c.t < 2.2 && sp !== c.who) { const f = this.F[c.who].face_, a = 0.5 + 0.5 * Math.sin(c.t * 10); if (f && f.W && f.D.press !== undefined) f.W[f.D.press] = 0.18 + 0.34 * a; } }
        for (const q of this.autos) { if (q.drives) { const k = cl(this.t / 3.0); q.g.position.x = lerp(q.x - 13, q.x, 1 - (1 - k) ** 2); q.g.position.z = lerp(2.5, 1.16, ease((k - 0.35) / 0.6)); q.g.rotation.y = PI / 2 + 0.22 * Math.sin(PI * ease((k - 0.35) / 0.6)); if (k >= 1) { q.drives = false; M.play("engine-off", { vol: 0.18, pan: -0.4 }); } } const on = this.t < q.off ? 1 : 0; if (!on && q.on > 0.99 && this.t < 9) M.play("light-clunk", { vol: q.x > -8 ? 0.16 : 0.05, rate: 1.5, pan: -0.5 }); q.on += (on - q.on) * tau(dt, on ? 9 : 14); if (q.on < 0.5 && q.dull) { const D = this.dulls; q.g.updateMatrix(); for (const m of q.dull) D.setMatrixAt(D.count++, m.premultiply(q.g.matrix)); D.instanceMatrix.needsUpdate = true; q.dull = null; } }
        for (const g of this.goes) { let v = this.stops ? 0 : g.v; if (g.v && !this.stops) { const dx = g.tx - g.x, dz = g.tz - g.z, d = Math.hypot(dx, dz); if (d > 0.1) { g.x += dx / d * v * dt; g.z += dz / d * v * dt; } else v = 0; } if (this.turns_) { g.turn = (g.turn || 0) + dt; } this.c.put(g.p, g.x, g.z, this.turns_ ? lerp(g.p.yaw, 1.2, tau(dt, 3)) : g.p.yaw, 0.115); this.c.set(g.p, { stride: v ? 0.55 : 0, ...(this.stops && !this.turns_ && g.v ? { armR: 1.35 } : this.turns_ ? { armR: 0, armL: 0, lean: 0 } : {}) }); } this.c.update(dt);
        M.to("night-out", 0.34, { tc: this.o.then ? 0.12 : 1.2 }); /* (in the chapter it's been there since the town came to rest: leftears.js) */ M.to("engine-idle", this.autos[0].drives ? 0.10 : 0, { tc: 0.3, rate: 0.9 }); M.tick();
        if (this.asks && this.hold) HUD.prompt(""); else if (this.asks) { this.idle += ctx.paused ? 0 : dt; const Q = input.pressed || {}; if (Q.interact || Q.confirm) { Q.interact = Q.confirm = false; this.hers(true); } else if (this.idle > CS.alone[this.fed ? 1 : 0]) this.hers(false); if (this.asks) promptAt(glyph("interact"), this.sp.getWorldPosition(this.q), ctx.camera, 34); }
    }
    look(dt, cam) {
        const wide = innerHeight < innerWidth, S = SHOT[this.shot][wide ? "w" : "t"], [a, b, fov] = S, v = this.v.set(...a), q = this.q.set(...b); this.at.localToWorld(v); this.at.localToWorld(q); cam.up.set(0, 1, 0); cam.position.copy(v); cam.lookAt(q); if (Math.abs(cam.fov - fov) > 0.005) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
        const G = this.G; G.clear(); this.at.getWorldQuaternion(this.face).invert().multiply(cam.quaternion); for (const c of this.autos) if (c.on > 0.02) for (const s of [-c.hx, c.hx]) { const y = c.g.rotation.y, x = c.g.position.x + Math.sin(y) * (c.L + 0.05) + Math.cos(y) * s, z = c.g.position.z + Math.cos(y) * (c.L + 0.05) - Math.sin(y) * s; G.put(x, c.y, z, 1.5 * c.on, this.warm, this.face); } G.done();
    }
    dispose() { this.off(); this.sky_[0].visible = true; this.M.stop(0.5); free("coldsoup"); input.stick2d = this.stick; document.body.classList.remove("lulu-interior"); for (const c of Object.values(this.cloth || {})) { c.removeFromParent(); c.geometry.dispose(); } for (const f of Object.values(this.F)) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } for (const q of this.autos) dropCarObject(q.m); if (this.c.free) this.c.obj.removeFromParent(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
hook("prerender", () => { if (N && N.sky_ && ctx.state === "playing") for (const o of N.sky_) o.visible = false; }, 70);          // (after the sky has had its say)
export const PLACES = { coldsoup: { need, make(W) { N = new ColdSoup(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
/** what the place opens with next: { then: when it's over, from: where in it } */
export const opens = (o = {}) => { make.o = { ...o, from: o.from || (o.then ? "" : new URLSearchParams(location.search).get("from") || "") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "coldsoup", mirel: "none" }); ctx.coldsoup = { get now() { return N; }, CS, SHOT, THREE }; }
void R;
