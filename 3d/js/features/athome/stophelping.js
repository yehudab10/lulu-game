// features/athome/stophelping.js — 7.2, "STOP HELPING!" (chapter 7; docs/next/home/cold.md). GRAY so far. storymode.html?storymode=1&athome=helps
// Lulu rolls up her sleeves and puts things right on the small house's street, whatever one likes and in any order; and whatever she does there happens to this room, LATE seconds later, and larger (rollroom.js: the floor, the beat, everybody in slippers).
// THE HANDS   a finger on one of the five things, or the stick from one to the next and the button · whoever's had enough: the wood at the end of the table (always there after the first time), she leans on it · nobody does anything: she straightens her chair, and that alone sets off three rolls.
//             a tap beside all of them, in the lower two thirds: the one with the hand on it.
// IT BEGINS as dark as 7.1 ends, and Peg turns the lamp up: that's where the light comes from, and everybody's still here.
// TWO PICTURES take turns: her hand on the small street, and the room. The whole house only once, at the beginning; after that the lens is near the people, at the right wall, at the left one, in the middle (roll0 … roll2). It never rolls along.
// Over (o.end): { turned }: the door's where the piano was. The end of the table is down, nobody's hand is on it any more (coldtable.js: tip(1)).
import { TorusGeometry as RING } from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import { Bag } from "../fivemin/guests.js";
import { hand, TOP } from "../fivemin/upstairs.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Indoors } from "./indoors.js";
import { Hand } from "./hand.js";
import { stood } from "./fullroom.js";
import { LAST, FRONTS } from "./coldtable.js";
import { rollRoom, needRoll, LATE, BEAT, LEANS, ARMS } from "./rollroom.js";
import { ears72 } from "./rollears.js";
import "./coldlines.js";
export const need = () => needRoll();
export const open = async (o = {}) => { await need(); return new Helps(o); };
/** most: so many things, whichever she likes: after "Stop HELPING!" she only wants to catch her breath (cold.md, 10.2; five took longer than doing nothing) · seconds. dark: Peg at the switch, before it gets light · turns: how long the lamp takes · first: the whole house, before the first thing · waits: nobody touches anything, then she straightens her chair; later: the same, once something has happened · hand: how long her hand takes to get there · back: after the second wall, till one's at the small street again · leans: from her hands on the edge till it goes down · stands: the last picture */
export const T72 = { most: 3, dark: 0.95, turns: 0.5, first: 1.9, waits: 9, later: 7, hand: 0.42, back: 0.8, leans: 0.75, stands: 2.6 };
/** The five things, on the table (x, height, z), where a hand has hold of them and which way it goes with them; r: how large a finger may think it is, meters */
export const THINGS = wide => ({
    book: { at: [-0.34, 0.035, 1.02], pull: [0.05, 0.02, 0.20], grip: [0.55, 0.45, 0.7] }, shop: { at: [0.30, 0.085, 0.03], pull: [0, 0, 0], grip: [0.45, 0.30, 0.7] }, knot: { at: [wide ? 0.62 : 0.36, 0.028, wide ? 1.70 : 1.76], pull: [0.07, 0.01, 0.05], grip: [0.6, 0.5, 0.8] },
    crumb: { at: [-0.10, 0.045, 0.335], pull: null }, leaf: { at: [0.10, 0.03, 0.600], pull: [0, 0.01, 0.045], grip: [0.7, 0.55, 0.8] }, lean: { at: [wide ? -0.50 : -0.24, 0.02, 1.78], pull: null },
});
const DIM = 0.12, KNOT = 1.5, ORDER = ["shop", "book", "crumb", "leaf", "knot"], LENS72 = { hand: { up: [0.02, 3.20, 2.15, 0.02, 0.72, 0.98, 45], wide: [0.02, 2.95, 2.35, 0.02, 0.72, 0.98, 42] } };
export class Helps extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: false, sky: "#1d1512" }), wide = this.wide = isWide(), low = this.low = !gfx.T.shadows; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] };
        const R = this.R = rollRoom({ wide, low }), u = this.u = R.u; s.add(u.obj); u.lights(s); R.light = s.three[0]; this.lean7(); this.E = ears72(); R.on = (k, ...a) => this.hears(k, ...a); this.X = THINGS(wide); this.helped = []; this.n = 0; this.most = o.most || T72.most; this.fx = {}; this.props(); this.lamp7(); const h = this.hand_ = new Hand({ size: 1.02, sleeve: 2.6, thin: 0.8 }); h.grip = { g: 0.35, ix: 0.3, th: 0.5 }; s.add(h.g); this.at = new V3(0.30, TOP + 0.3, 1.9);
        const c = R.cam[wide ? "wide" : "up"]; this.SHOTS = { ...LENS72, room: { up: c, wide: c }, ...this.near() }; this.use(s, null); u.lamp(DIM); this.show("peg"); this.finger(); this.go(() => this.script());
    }
    // ── the things on the table that aren't part of the board
    props() {
        const R = this.R, own = this.mine = [], X = this.X, put = (b, n, to) => { const m = b.done(n); own.push(m.geometry); m.castShadow = false; to.add(m); return m; }, on = R.C.on, g = n => { const q = this.fx[n] = { k: 0, g: new (on.constructor)() }; on.add(q.g); if (n === "knot") q.g.scale.setScalar(KNOT); q.g.position.set(...X[n].at); return q.g; };
        { const b = new Bag().box(0.155, 0.045, 0.215, "#e8bf3a", 0, 0, 0).box(0.150, 0.038, 0.218, "#f3ead0", 0.004, 0, 0).box(0.10, 0.002, 0.05, "#3a3f44", 0, 0.0235, 0.05); put(b, "PhoneBook", g("book")).rotation.y = 0.25; const hill = put(new Bag().ball(0.24, 0.075, 0.20, "#a9bd92", 0, 0, 0, 16), "Hill", on); hill.position.set(X.book.at[0] - 0.02, 0.004, X.book.at[2] - 0.15); this.hill = hill; }
        put(new Bag().ball(0.034, 0.026, 0.030, "#c98a4e", 0, 0, 0, 8).ball(0.020, 0.018, 0.022, "#d99a5e", 0.022, 0.008, 0.010, 7).ball(0.022, 0.008, 0.020, "#e79aa0", -0.004, 0.024, 0, 7), "Crumb", g("crumb")); put(new Bag().add(new RING(0.040, 0.0085, 8, 20), "#e0a92e", 0, 0.022, 0.018, 1.15).box(0.050, 0.008, 0.030, "#b98a3a", 0, 0.004, -0.024), "Ring", g("leaf"));
        { const k = g("knot"), c = "#efe2c4", b = new Bag().add(new RING(0.026, 0.0085, 6, 14), c, 0, 0, 0, 0.3, 0.5, 0).add(new RING(0.022, 0.0085, 6, 14), c, 0.008, 0.004, 0, 1.4, 0.2, 0.6).rod([0.01, -0.01, 0], [0.05, -0.10, 0.02], 0.007, c, 6).ball(0.018, 0.026, 0.018, "#c4803c", 0.052, -0.115, 0.021, 9); put(b, "Knot", k); /* (the cord comes over the edge on the right, and goes over the edge in front) */ const [kx, , kz] = X.knot.at, q = new Bag(), way = [[1.42, -0.10, 1.10], [1.36, 0.012, 1.02], [1.16, 0.010, 1.20], [0.98, 0.010, 1.46], [kx + 0.18, 0.010, kz - 0.06], [kx, 0.012, kz], [kx - 0.10, 0.010, kz + 0.09], [kx - 0.12, 0.010, FRONTS + 0.005], [kx - 0.12, -0.25, FRONTS + 0.02]]; for (let i = 1; i < way.length; i++) q.rod(way[i - 1], way[i], 0.0075, c, 6); put(q, "Cord", on); }
        const sh = R.B.parts.shop.g; sh.rotation.y = 0.45; this.shop = sh;
    }
    /** k 0 … 1: what she's done to it */
    thing(id, k) { const q = this.fx[id], P = this.X[id]; if (q) q.k = k; if (id === "shop") this.shop.rotation.y = 0.45 * (1 - soft(k)); if (id === "book") { q.g.position.set(P.at[0] + P.pull[0] * soft(k), P.at[1] - 0.012 * k, P.at[2] + P.pull[2] * soft(k)); this.hill.scale.y = 1 - 0.93 * soft(k * 1.3 - 0.3); this.hill.visible = k < 0.98; } if (id === "crumb") { q.g.position.set(P.at[0] + 0.9 * k * k, P.at[1] + 0.10 * Math.sin(PI * Math.min(1, k)), P.at[2] - 0.25 * k); q.g.rotation.z = -9 * k; q.g.visible = k < 0.98; } if (id === "leaf") q.g.position.set(P.at[0], P.at[1], P.at[2] + P.pull[2] * k); if (id === "knot") { q.g.scale.setScalar(KNOT * Math.max(0.001, 1 - soft(k))); } }
    // ── the end of it: she at the long end, Gus under the table, the others on the far side
    lean7() {
        const u = this.u, w = this.wide, N = (x, z, ry, how, more = {}) => ({ xz: [x, z], ry, how, ...more }), hang = "hangs", at = (x, z) => Math.atan2(-1.2 - x, 0.6 - z), H = { mood: { wide: 0.3, browL: 0.5, browR: 0.5 } }, her = this.herend = [-2.24, 0.16], ry = PI / 2, D = this.D = { lean: 0, off: 0 };
        const arms = (k, L) => ({ ...stood, hips: [0, -0.02, 0.02], spine: [0.10, 0, 0], chest: [0.10, 0, 0], head: [-0.05, 0, 0], L: hand(k, 1, [0.17, TOP + 0.035, 0.30], [1, -0.2, -0.6], [-0.2, -0.10, 0.95], [0, -0.99, -0.1], { g: 0.25 }), R: hand(k, -1, [0.17, TOP + 0.035, 0.30], [1, -0.2, -0.6], [-0.2, -0.10, 0.95], [0, -0.99, -0.1], { g: 0.25 }), live(S) { const e = D.lean, f = D.off; S.hips[1] -= 0.07 * e * (1 - f); S.hips[2] += 0.10 * e * (1 - f); S.spine[0] += 0.22 * e * (1 - f); S.chest[0] += 0.12 * e * (1 - f); S.head[0] += 0.16 * L.nod * (1 - f) + 0.22 * f; for (const [g, d] of [["L", 1], ["R", -1]]) { S[g].h = S[g].h.map((x, i) => lerp(x + (i === 1 ? -0.115 * L.down / k : 0), [d * 0.24, 0.98, 0.24][i] / (i === 0 ? k : k), f)); S[g].f = S[g].f.map((x, i) => lerp(x, [-d * 0.25, 0.75, 0.55][i], f)); S[g].p = S[g].p.map((x, i) => lerp(x, [-d * 0.3, 0.3, -0.9][i], f)); S[g].e = [d, -0.6 + 0.2 * (1 - f), -0.5]; } } });
        D.nod = 0; D.down = 0; u.adds("lean7", { glass: true, lay: "none", cam: [0, 0, 0], chairs: [], lulu: { xz: her, ry, mood: { smile: 0.05, wide: 0.1 }, look: [-1.0, 0.7, 0.4], how: k => arms(k, D) }, people: { peg: N(w ? -0.9 : -0.55, -1.98, at(-0.6, -1.98), hang, H), robe: N(0.0, -1.95, at(0, -1.95), hang, H), curls: N(0.52, -1.90, at(0.5, -1.9), hang, H), connie: N(1.05, -1.66, at(1.05, -1.66), hang, H), mother: N(1.52, -1.16, at(1.5, -1.16), "baby", H), six: N(-1.32, -1.72, at(-1.3, -1.7), hang, H), wants: N(1.80, -0.55, at(1.8, -0.5), hang, H),
            /* (on his stomach, on his elbows, his head out from under the wood: he's laid down in show()) */ gus: N(-0.98, 0.40, 0.12, k => ({ ...stood, fL: [0.10, 0, -0.02, 0.2, 0], fR: [-0.10, 0, -0.02, -0.2, 0], spine: [-0.12, 0, 0], chest: [-0.16, 0, 0], neck: [-0.35, 0, 0], head: [-0.64, 0.10, 0.06], L: hand(k, 1, [0.17, 1.52, 0.30], [1, -0.3, 0.8], [-0.55, 0.85, -0.05], [-0.1, 0, 1], { g: 0.35 }), R: hand(k, -1, [0.17, 1.50, 0.30], [1, -0.3, 0.8], [-0.55, 0.85, 0], [-0.1, 0, 1], { g: 0.5 }) }), { mood: { browL: 0.6, browR: 0.3, smile: 0.1 } }) } });
    }
    // ── the beginning of it: Peg at the switch by the hall's door, her pan in the other hand (her elbow stays down)
    lamp7() {
        const R = this.R, w = this.wide, x = R.me.half[1], P = this.peg = [x - 0.50, -1.42], K = this.K = { turn: 0 }, b = new Bag().box(0.02, 0.17, 0.12, "#efe6d2", 0, 0, 0).box(0.012, 0.145, 0.095, "#d8cbb0", -0.008, 0, 0), k = new Bag().cyl(0.030, 0.034, 0.030, "#8a5a30", -0.028, 0, 0, 0, 0, PI / 2, 14).box(0.012, 0.030, 0.007, "#f0d9a0", -0.046, 0.012, 0);
        const g = this.plate = b.done("Switch7"), n = this.knob = k.done("Knob7"); for (const m of [g, n]) { this.mine.push(m.geometry); m.castShadow = false; m.position.set(x - 0.012, 1.24, P[1] + 0.10); R.u.obj.add(m); }
        this.PEG = { f: R.u.who.peg.p }; R.u.adds("lamp7", { glass: true, lay: "none", cam: [0, 0, 0], chairs: [], people: {
            peg: { xz: P, ry: 0.10, how: k => ({ ...stood, chest: [0.03, 0.10, 0], head: [0.05, 0.42, 0], R: ARMS.pan(k).R, L: hand(k, 1, [0.43, 1.22, 0.14], [0.2, -1, -0.5], [0.95, 0.25, 0.10], [0.1, -0.2, 0.95], { g: 0.6, th: 0.6 }), live(S) { S.L.h = [S.L.h[0], S.L.h[1] + 0.03 * K.turn / k, S.L.h[2]]; S.head[1] -= 0.75 * K.turn; S.head[0] -= 0.05 * K.turn; } }), mood: { smile: 0.2, squint: 0.2 } },
            robe: { xz: [w ? 1.55 : 1.02, -1.98], ry: 0.55, how: "hangs", mood: { wide: 0.3, browL: 0.4, browR: 0.4 } }, curls: { xz: [w ? 1.02 : 0.52, -1.90], ry: 0.4, how: "hangs", mood: { wide: 0.3, browL: 0.4, browR: 0.4 } } } });
    }
    near() {
        const q = this.R.items, c = q.connie, w = this.wide, h = this.herend, both = P => ({ up: P, wide: P }), [px, pz] = this.peg, roll = (x, x2) => ({ up: [x, 7.1, 11.7, x, 0.75, 1.5, 32.5], wide: [x2, 8.0, 16.4, x2, 0.95, 1.7, 12.6] }); return {
            peg: { up: [px - 0.50, 1.42, pz + 2.15, px + 0.10, 1.12, pz, 48], wide: [px - 0.85, 1.42, pz + 2.10, px - 0.42, 1.20, pz, 34], about: ["PEG"] }, roll0: roll(0.60, 0.35), roll1: roll(-0.78, -0.35), roll2: roll(0, 0),
            lulu: { up: [0.02, 1.62, 0.52, 0.09, 1.22, 2.25, 50], wide: [-0.10, 1.55, 0.40, 0.30, 1.16, 2.25, 34] }, connie: both([c.home - 0.42, 1.50, c.z - 1.60, c.home + 0.02, w ? 1.345 : 1.26, c.z, w ? 36 : 45]) /* (the curlers have to be under the words, not behind them) */,
            lean: both(w ? [-0.60, 1.62, 3.9, -1.10, 0.92, 0.1, 36] : [-1.15, 1.72, 4.45, -1.50, 0.90, 0.1, 54]), under: { up: [-0.86, 0.46, 3.55, -0.94, 0.50, 1.6, 44], wide: [-0.72, 0.42, 3.4, -0.80, 0.44, 1.6, 34] },
            above: both(w ? [h[0] + 0.55, 2.55, 1.35, h[0] + 0.75, 0.62, 0.16, 40] : [h[0] + 0.50, 2.65, 1.30, h[0] + 0.52, 0.62, 0.12, 46]) };
    }
    // ── what one hears
    hears(k, ...a) { const E = this.E; if (k === "cause") { E.cause(a[0]); if (a[0] === "book" || a[0] === "leaf" || a[0] === "shop") rumble(0.5, 0.35, 90); } if (k === "roll") E.rolls(a[0], a[1]); if (k === "land") { E.lands(a[0], a[1]); rumble(0.25, 0.3, 60); } }
    // ── a picture; and what belongs to it
    show(n) {
        const inside = ["peg", "lulu", "connie", "lean", "under", "above"].includes(n), end = ["lean", "under", "above"].includes(n); this.R.shell.visible = inside; this.R.doll.obj.visible = !inside; this.plate.visible = this.knob.visible = n === "peg"; if (n === "peg") this.R.scene("lamp7"); else if (!end && this.R.still) this.R.scene(null); if (end && !this.R.still) { this.R.scene("lean7"); if (this.stays) this.R.cart.visible = this.R.piano.visible = false; this.R.cart.visible = false; } this.R.bare = n === "hand" ? true : n === "connie" ? ["curls", "six", "wants", "lulu"] : n === "lulu" ? ["robe", "neighbor", "gus"] : n === "lean" && !this.met ? ["gus"] : null; if (n === "under") this.met = true; if (end) { const G = this.u.who.gus.obj; G.rotation.order = "YXZ"; G.rotation.x = 1.48; G.position.y = 0.13; } this.room.camera.near = n === "room" ? 2 : /^roll/.test(n) ? 0.5 : 0.1; this.room.camera.updateProjectionMatrix(); this.cut(n);
    }
    // ── the hands
    get left() { return ORDER.filter(n => !this.helped.includes(n)).concat(this.n ? ["lean"] : []); }
    place(n, v) { const P = this.X[n]; return this.R.C.on.localToWorld(v.set(...(this.fx[n] && this.shot !== "hand" ? P.at : P.at))); }
    does(n) { if (!this.picks || this.chose) return; this.chose = n; }
    finger() {
        const el = document.getElementById("scene"), down = e => { if (this.gone || !this.picks || (e.target !== el && !(e.target.closest && e.target.closest(".prompt"))) ) return; if (e.target !== el) return void this.does(this.sel); let best = null, d0 = Math.max(48, innerWidth * 0.16); for (const n of this.left) { const [x, y] = this.px(this.place(n, _b)), d = Math.hypot(x - e.clientX, y - e.clientY); if (d < d0) { d0 = d; best = n; } } if (best) this.does(best); else if (e.clientY > innerHeight / 3) this.does(this.sel); else this.rests = Math.min(this.rests, T72.later - 1); };
        window.addEventListener("pointerdown", down); this.unhand = () => window.removeEventListener("pointerdown", down);
    }
    every(dt, use) {
        this.dt_ = dt; this.rests = (this.rests || 0) + dt; if (this.picks) {
            const L = this.left; if (!L.includes(this.sel)) this.sel = L[0]; const x = input.moveX || 0, y = input.moveY || 0; if (Math.hypot(x, y) > 0.5) { if (!this.held) { this.held = true; this.rests = 0; const [a, b] = this.px(this.place(this.sel, _b)); let best = null, m = 1e9; for (const n of L) if (n !== this.sel) { const [c, d] = this.px(this.place(n, _b)), dx = c - a, dy = d - b, on = dx * x + dy * y, off = Math.abs(dx * y - dy * x); if (on > 6 && on + 2 * off < m) { m = on + 2 * off; best = n; } } if (best) this.sel = best; } } else this.held = false;
            if (use) this.does(this.sel);
        }
        this.spot = this.picks && !this.chose && this.sel ? () => this.place(this.sel, _b).add(_d.set(this.sel === "knot" ? -0.14 : 0, 0.02, this.sel === "knot" || this.sel === "lean" ? 0 : 0.17)) : null; this.R.update(dt); this.moves(dt); this.E.tick(dt);
    }
    /** her hand: hovers by what's next, takes hold, does it */
    moves(dt) {
        const h = this.hand_, on = this.shot === "hand", n = this.busy || this.sel, P = n && this.X[n], g = h.grip; h.g.visible = on; if (!on || !P) return; this.place(n, _c); const k = this.busy ? this.k_ || 0 : 0, near = this.busy ? soft(cl((this.near_ || 0))) : 0; if (P.pull) _c.add(_d.set(...P.pull).multiplyScalar(soft(k))); _c.add(_d.set(0.05, 0.15, 0.10).multiplyScalar(1 - near)); if (!P.pull) _c.add(_d.set(0.12, 0.03, 0.12)); this.at.lerp(_c, tau(dt, this.busy ? 16 : 5));
        const G = P.grip || [0.3, 0.2, 0.4], open = [0.25, 0.2, 0.3]; ["g", "ix", "th"].forEach((q, i) => { g[q] = lerp(g[q], this.busy && near > 0.6 ? G[i] : open[i], tau(dt, 12)); }); const f = _d.set(-0.18, -0.62, -0.76).normalize(), palm = _e.set(-0.25, -0.70, 0.55); palm.addScaledVector(f, -palm.dot(f)).normalize(); h.put(this.at, f, palm, _f.set(0.34, 0.42, 0.84).normalize(), _g.set(0.25, 0.35, 0.90).normalize(), dt);
    }
    /** the room, for the next roll: another place each time */
    rolls_() { this.show("roll" + this.n % 3); }
    async slowly(s, f) { let k = 0; await this.when(() => { k = cl(k + this.dt_ / s); f(k); return k >= 1; }); }
    /** till she's done something. → which · null: nobody has touched anything · "lean" */
    async choose() { this.chose = null; this.picks = true; this.rests = 0; this.held = true; const most = this.n ? T72.later : T72.waits; await this.when(() => this.chose || this.rests > most, 60); this.picks = false; return this.chose; }
    /** what she does to the small street, and the room, LATE seconds after */
    async helps(id) {
        this.busy = id; this.near_ = this.k_ = 0; await this.slowly(T72.hand, k => { this.near_ = k; }); this.E.does(id); if (id === "crumb") this.E.blows(); let t = 0; const late = LATE, cut = 0.52; await this.when(() => { t += this.dt_; this.k_ = cl(t / 0.34); this.thing(id, this.k_); return t >= cut; }); this.busy = null; this.helped.push(id); this.thing(id, 1); this.rolls_(); await this.wait(late - cut); await this.rolls(id);
    }
    async rolls(id) { const n = this.n++; this.R.does(id, n); const R = this.R; await this.when(() => R.t > LEANS + 2 * BEAT + (n === 1 || n === 2 ? 0.45 : T72.back), 12); if (n === 1) { this.show("lulu"); R.settle(); this.u.who.lulu.p.feel({ sad: 0.75, wide: 0.55, browL: 0.55, browR: 0.55, head: [-0.05, 0, 0.05] }); await this.wait(0.25); this.u.says("lulu"); await this.say("gentle7"); this.u.says(null); await this.wait(0.25); } if (n === 2) { this.show("connie"); R.settle(); this.u.who.connie.p.feel({ mad: 0.45, wide: 0.5, browL: 0.1, browR: 0.1 }); await this.wait(0.2); this.u.says("connie"); await this.say("stophelping"); this.u.says(null); await this.wait(0.45); } }
    async script() {
        const K = this.K, peg = this.u.who.peg.p; await this.wait(T72.dark); this.E.lamp(); await this.slowly(T72.turns, k => { K.turn = soft(k); this.knob.rotation.x = -1.9 * K.turn; this.u.lamp(lerp(DIM, 1, K.turn)); }); peg.look(this.u.who.robe.obj); peg.feel({ smile: 0.7, squint: 0.3, browL: 0.3, browR: 0.3 }); await this.wait(0.4); this.show("room");
        await this.wait(T72.first); while (this.helped.length < this.most) {
            this.show("hand"); await this.wait(0.35); const q = await this.choose(); if (q === "lean") break;
            // (nobody's touched anything: she straightens her chair. That's enough)
            if (!q) { this.rolls_(); this.E.chair(); await this.wait(0.55); do { await this.rolls(null); if (this.n < 3) this.rolls_(); } while (this.n < 3); break; }
            await this.helps(q); 
        }
        await this.ends();
    }
    /** only to catch her breath */
    async ends() {
        const D = this.D, R = this.R, C = R.C, lu = this.u.who.lulu.p; R.n = -1; this.show("lean"); lu.feel({ blink: 0.6, open: 0.3, smile: 0.1 }); await this.slowly(T72.leans, k => { D.lean = soft(k); D.nod = soft(k); }); await this.wait(0.35); this.E.tips(); let v = 0, k = 0; await this.when(() => { v += 9 * this.dt_; k += v * this.dt_; if (k >= 1) { k = 1; v *= -0.28; if (Math.abs(v) < 0.35) { C.tip(1); D.down = 1; return true; } } C.tip(k); D.down = k; return false; }, 4); this.E.down(); rumble(0.5, 0.4, 80); lu.feel({ wide: 0.9, browL: 0.9, browR: 0.9, open: 0.2 }); await this.wait(0.7);
        this.show("under"); await this.wait(0.5); this.u.says("gus"); await this.say("noleg"); this.u.says(null); await this.wait(0.35); this.show("lean"); await this.wait(0.5); await this.slowly(0.45, k_ => { D.off = soft(k_); }); await this.wait(1.0); this.show("above"); await this.wait(T72.stands); this.over_ = true; if (this.o.end) this.o.end({ turned: R.stays.turned });
    }
    away() { this.unhand(); this.E.stop(); this.hand_.free(); this.mine.forEach(g => g.dispose()); this.R.dispose(); this.room.dispose(); }
}

const [_b, _c, _d, _e, _f, _g] = Array.from({ length: 6 }, () => new V3()); void LAST;
Helps.prototype.px = Indoors.prototype.px;
