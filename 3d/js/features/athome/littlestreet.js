// features/athome/littlestreet.js — THE CORNER THAT'S DOWN HERE BECAUSE ITS GLUE HAS TO DRY (3.3; docs/next/home/up.md, board.md): some wooden houses, a street made of ribbon, a thimble for a fountain, coat buttons for cars. Three of its things slide.
//     const C = new Corner(own, half)     C.g: put it on the table · half: how far the street goes to either side · C.flag (where the bus stop stands), C.awn (0 open … 1 shut), C.row (eight places): what the player leaves behind, in metres along the street
//     C.slide(x) → notches it went over · C.push(i, x) → gaps that closed (each a click) · C.shut(k) · C.lift(thing, k): what isn't meant to be moved comes up a hand's breadth, wobbles, and goes back
// There's nobody on it. Nothing on it is lit. Nothing's quite like the real street.
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { pic } from "./front.js";
const PI = Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x));
/** a notch of the ribbon · how big a coat button is, how thick · the street's middle, the two curbs */
export const NOTCH = 0.02, BTN = 0.050, ROW = 8, Z = { street: 0.06, far: 0.008, near: 0.092, houses: -0.075 }, SHOP = -0.40, GREEN = 0.36;          // (SHOP, GREEN: along the street, as parts of `half`)
const WOOL = ["#B5483C", "#2F6F73", "#D9A23A", "#5E7FA0", "#C98BA0", "#6E7F3A", "#8E5A9B", "#C9772E"];
/** one house: painted wood, a little crooked, a roof of whatever there was */
function house(b, w, h, d, wall, roof, o = {}) { b.box(w, h, d, wall, 0, h / 2, 0); if (o.flat) b.box(w + 0.012, 0.010, d + 0.012, roof, 0, h + 0.004, 0); else { const s = Math.hypot(d / 2 + 0.010, 0.030); for (const u of [-1, 1]) b.box(w + 0.014, 0.007, s, roof, 0, h + 0.014, u * d / 4, u * 0.62); } const n = Math.max(1, Math.floor(w / 0.034)), m = Math.floor((h - 0.045) / 0.032); for (let r = 0; r < m; r++) for (let i = 0; i < n; i++) b.box(0.014, 0.017, 0.003, o.pane || "#54483E", (i - (n - 1) / 2) * w / n, h - 0.022 - r * 0.032, d / 2 + 0.001); b.box(0.017, 0.030, 0.004, o.door || "#7A4A2A", o.dx || 0, 0.015, d / 2 + 0.001); return b; }
const tree = (b, x, z, c, k = 1) => b.rod([x, 0, z], [x, 0.040 * k, z], 0.0028, "#7A5234", 5).ball(0.021 * k, 0.018 * k, 0.021 * k, c, x, 0.050 * k, z, 7).ball(0.014 * k, 0.013 * k, 0.014 * k, c, x + 0.012 * k, 0.062 * k, z + 0.004, 6);

export class Corner {
    constructor(own, half = 0.30) {
        this.half = half; const g = this.g = new THREE.Group(), done = (b, n) => { const m = b.done(n); own(m.geometry); return m; }, S = this.S = half - 0.03; this.things = []; this.t = 0;
        // the piece of board it's glued to, sawn off by hand; paper pavements; the ribbon; matchsticks at the crossing
        { const b = new Bag(); b.box(half * 2, 0.012, 0.31, "#B98A56", 0, 0.006, 0.0).box(half * 2 - 0.01, 0.002, 0.125, "#D8CBB0", 0, 0.0125, -0.065).box(half * 2 - 0.01, 0.002, 0.048, "#D8CBB0", 0, 0.0125, 0.126).box(half * 2 + 0.05, 0.003, 0.083, "#6D7480", 0, 0.0135, 0.052).box(half * 2 + 0.05, 0.0006, 0.002, "#E8E2CF", 0, 0.0154, 0.018).box(half * 2 + 0.05, 0.0006, 0.002, "#E8E2CF", 0, 0.0154, 0.088); for (const s of [-1, 1]) b.box(0.020, 0.0035, 0.083, "#5B626D", s * (half + 0.022), 0.0125, 0.052, 0, 0, s * -0.12);
          for (let i = 0; i < 5; i++) b.box(0.036, 0.002, 0.005, "#EFE6CC", -half * 0.02, 0.0155, 0.022 + i * 0.014); for (let x = -S; x <= S + 1e-6; x += NOTCH) b.box(0.0014, 0.0012, 0.006, "#C9BFA4", x, 0.0152, Z.far + 0.014); const m = done(b, "Corner"); g.add(m); }
        const put = (id, x, z, build, r) => { const b = new Bag(); build(b); const m = done(b, id); m.position.set(x, 0.0135, z); g.add(m); const T = { id, m, x, z, r, y0: 0.0135, up: 0, to: 0 }; this.things.push(T); return T; }, H = half;
        put("house1", -H * 0.82, Z.houses, b => house(b, 0.082, 0.112, 0.070, "#C98F6B", "#6B4A3A"), 0.05); put("house2", -H * 0.06, Z.houses - 0.004, b => house(b, 0.070, 0.128, 0.066, "#D8C9A2", "#7E5B48", { flat: true, dx: 0.012 }), 0.05); put("house3", H * 0.80, Z.houses, b => house(b, 0.080, 0.098, 0.070, "#A9B7A0", "#5F4A40", { dx: -0.018 }), 0.05);
        // the house with a tiny green awning. It's the nicest place, and everybody can see that
        put("green", H * GREEN, Z.houses, b => { house(b, 0.088, 0.106, 0.070, "#E6D3BE", "#8A4F3D", { door: "#3F7D4E" }); b.box(0.046, 0.004, 0.026, "#3E8E57", 0, 0.043, 0.047, 0.42).box(0.046, 0.007, 0.003, "#3E8E57", 0, 0.036, 0.059); for (const u of [-1, 1]) b.rod([u * 0.021, 0, 0.058], [u * 0.021, 0.036, 0.058], 0.0013, "#6B4A3A", 5); }, 0.055);
        // the clock shop: its awning's a piece of its own, on two pins
        { const T = put("shop", H * SHOP, Z.houses, b => house(b, 0.104, 0.092, 0.070, "#D9B884", "#6B4A3A", { flat: true, dx: -0.034, pane: "#E9DFC8" }), 0.06), f = own(pic(256, 128, (x, w, h) => { x.fillStyle = "#6E2F2A"; x.fillRect(0, 0, w, h); x.fillStyle = "#F4E8CC"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 62px Fredoka, Arial"; x.fillText("CLOCKS", w / 2, h / 2 + 4); })), m = new THREE.Mesh(own(new THREE.PlaneGeometry(0.076, 0.022)), own(new THREE.MeshStandardMaterial({ map: f, roughness: 0.9 }))); m.position.set(0, 0.079, 0.0375); T.m.add(m);
          const a = this.shade = new THREE.Group(), b = new Bag(); a.position.set(0, 0.063, 0.036); for (let i = 0; i < 6; i++) b.box(0.0165, 0.004, 0.048, i % 2 ? "#F0E2CC" : "#C23B30", (i - 2.5) * 0.0165, 0, 0.024).box(0.0165, 0.010, 0.004, i % 2 ? "#F0E2CC" : "#C23B30", (i - 2.5) * 0.0165, -0.005, 0.048); a.add(this.cloth = done(b, "Awning")); T.m.add(a); this.shop = T; }
        // whatever anybody has glued on
        put("tree1", -H * 0.62, -0.050, b => tree(b, 0, 0, "#6F9A4A"), 0.03); put("tree2", H * 0.93, 0.138, b => tree(b, 0, 0, "#8AAA4E", 1.1), 0.03); put("tree3", H * 0.60, -0.020, b => tree(b, 0, 0, "#5F8F55", 0.9), 0.025); put("fountain", H * 0.10, 0.134, b => b.cyl(0.010, 0.013, 0.021, "#C9CED2", 0, 0.0105, 0, PI, 0, 0, 14).cyl(0.018, 0.018, 0.004, "#A9B4BA", 0, 0.002, 0, 0, 0, 0, 16), 0.03); put("bench", -H * 0.30, 0.137, b => b.box(0.040, 0.003, 0.012, "#A56B3C", 0, 0.012, 0).box(0.040, 0.012, 0.002, "#A56B3C", 0, 0.020, 0.007, 0.2).rod([-0.015, 0, 0], [-0.015, 0.012, 0], 0.0016, "#4A4F55", 5).rod([0.015, 0, 0], [0.015, 0.012, 0], 0.0016, "#4A4F55", 5), 0.03); put("ball", H * 0.34, 0.128, b => b.ball(0.006, 0.006, 0.006, "#D9463B", 0, 0.006, 0, 8), 0.02); put("can", H * 0.93, -0.024, b => b.cyl(0.006, 0.007, 0.012, "#5E8FA0", 0, 0.006, 0).rod([0.005, 0.004, 0], [0.015, 0.013, 0], 0.0014, "#5E8FA0", 5), 0.02);
        // the bus stop: a matchstick with a flag, on a bit of cork
        this.stop = put("flag", 0, Z.far, b => b.cyl(0.010, 0.011, 0.006, "#C49A6C", 0, 0.003, 0, 0, 0, 0, 12).rod([0, 0.004, 0], [0, 0.066, 0], 0.0019, "#E7D3A8", 6).ball(0.0032, 0.0038, 0.0032, "#B5483C", 0, 0.068, 0, 6).box(0.030, 0.018, 0.0015, "#2F5FA0", 0.016, 0.053, 0).box(0.016, 0.0028, 0.0018, "#F4EBD2", 0.016, 0.056, 0.0002).box(0.010, 0.0028, 0.0018, "#F4EBD2", 0.013, 0.050, 0.0002), 0.045); this.stop.m.scale.setScalar(1.55); this.flag = this.start = -Math.floor(S * 0.90 / NOTCH) * NOTCH; this.shown = this.flag; this.awn = 0; this.av = 0;
        // eight coat buttons, two holes each. (For a row that one end pushes together)
        this.btn = []; const gap = Math.min(0.022, (S * 2 - ROW * BTN - 0.05) / (ROW - 1)); this.row = []; for (let i = 0; i < ROW; i++) { const x = -S + BTN / 2 + i * (BTN + gap) + (i % 3) * 0.002; this.row.push(x); const T = put("button" + i, x, Z.near - 0.018, b => { b.cyl(BTN / 2, BTN / 2, 0.007, WOOL[i], 0, 0.0055, 0, 0, 0, 0, 20).add(new THREE.TorusGeometry(BTN / 2 - 0.003, 0.0022, 6, 20), WOOL[i], 0, 0.009, 0, PI / 2); for (const u of [-1, 1]) b.cyl(0.0026, 0.0026, 0.001, "#2B211C", u * 0.0042, 0.0095, 0, 0, 0, 0, 8); }, 0.03); T.m.rotation.y = i * 1.7; this.btn.push(T); } this.gap0 = gap; this.x0 = this.row[0]; this.held = null; this.rim = own(new THREE.MeshBasicMaterial({ color: "#FFF3CF", side: THREE.BackSide, transparent: true, depthWrite: false })); this.rim.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize(normal) * 0.0021;"); }; this.shows();
    }
    // ── the bus stop ──
    slide(x) { const was = Math.round(this.flag / NOTCH); this.flag = cl(Math.round(x / NOTCH), -Math.floor(this.S / NOTCH), Math.floor(this.S / NOTCH)) * NOTCH; return Math.abs(Math.round(this.flag / NOTCH) - was); }
    get green() { return this.half * GREEN; }
    // ── the awning ──
    shut(k) { this.awn = cl(k, 0, 1); }
    // ── the buttons: whoever's in the way is pushed along ──
    closed() { let n = 0; for (let i = 1; i < ROW; i++) if (this.row[i] - this.row[i - 1] < BTN + 0.0006) n++; return n; }
    push(i, x) {
        const R = this.row, before = R.map((v, j) => j && v - R[j - 1] < BTN + 0.0006), S = this.S; const lo = -S + BTN / 2 + i * BTN, hi = S - BTN / 2 - (ROW - 1 - i) * BTN; x = cl(x, lo, hi); R[i] = x; for (let j = i + 1; j < ROW; j++) R[j] = Math.max(R[j], R[j - 1] + BTN); for (let j = i - 1; j >= 0; j--) R[j] = Math.min(R[j], R[j + 1] - BTN); let n = 0; for (let j = 1; j < ROW; j++) if (!before[j] && R[j] - R[j - 1] < BTN + 0.0006) n++; return n;
    }
    /** a point of the board: what's there → a thing, or null */
    at(x, z, near = 0.045) { let b = null, d = near; for (const T of this.things) { const o = T.id === "flag" ? this.flag : T.id.startsWith("button") ? this.row[+T.id[6]] : T.x, e = Math.hypot(o - x, T.z + (T.id === "flag" || T.r > 0.04 ? 0.02 : 0) - z) - T.r * 0.4; if (e < d) { d = e; b = T; } } return b; }
    lift(T, on = 1) { T.to = on; }
    /** nobody's touching anything: the piece that's meant gives a little hop, by itself (one second) */
    stirs(T) { T.stir = 1; }
    /** the piece that's just being moved (null: none): it's a finger's breadth off the ground, with a pale edge round it */
    holds(T) {
        if (T === this.held) return; const mesh = q => q === this.shop ? this.cloth : q.m; if (this.held) this.held.hold = 0; this.held = T; if (!T) { if (this.edge) this.edge.visible = false; return; } T.hold = 1; const m = mesh(T); if (!this.edge) { this.edge = new THREE.Mesh(m.geometry, this.rim); this.edge.name = "Edge"; } this.edge.geometry = m.geometry; this.edge.visible = true; m.add(this.edge);
    }
    shows() { this.stop.m.position.x = this.shown; this.btn.forEach((T, i) => { T.m.position.x = this.row[i]; T.m.rotation.y = i * 1.7 + (this.row[i] - this.x0) * 9; }); this.shade.rotation.x = 0.42 + this.awn * 0.98 + 0.30 * Math.abs(Math.sin((this.shop.stir || 0) * 3 * PI)) * (1 - this.awn); }
    update(dt) { this.t += dt; this.shown += (this.flag - this.shown) * (1 - Math.exp(-dt * 30)); for (const T of this.things) { T.up += (T.to - T.up) * (1 - Math.exp(-dt * (T.to ? 12 : 9))); T.h = (T.h || 0) + ((T.hold && T !== this.shop ? 1 : 0) - (T.h || 0)) * (1 - Math.exp(-dt * 16)); T.stir = Math.max(0, (T.stir || 0) - dt); const j = T.stir && Math.sin(T.stir * PI) * Math.sin(this.t * 17); T.m.position.y = T.y0 + 0.030 * T.up + 0.006 * T.h + (T === this.shop ? 0 : 0.012 * Math.abs(j)); T.m.rotation.z = 0.11 * T.up * Math.sin(this.t * 13 + T.x * 30) + (T === this.shop ? 0 : 0.17 * j); } this.shows(); }
}

/** Hers: a clothes-peg with a round head, a bit of pink ribbon round it. No dots yet */
export const HEAD = 0.0145;
export class Peg {
    constructor(own) { const b = new Bag(), w = "#E3BE88"; b.ball(HEAD, HEAD, HEAD, w, 0, 0.098, 0, 20).cyl(0.0075, 0.010, 0.018, w, 0, 0.081, 0, 0, 0, 0, 16).cyl(0.0105, 0.0105, 0.030, w, 0, 0.060, 0, 0, 0, 0, 16); for (const u of [-1, 1]) b.rod([u * 0.006, 0.050, 0], [u * 0.0085, 0.004, 0], 0.0052, w, 10); b.add(new THREE.TorusGeometry(0.0098, 0.0030, 8, 20), "#E9518D", 0, 0.079, 0, PI / 2); for (const u of [-1, 1]) b.ball(0.0075, 0.0052, 0.003, "#E9518D", u * 0.0085, 0.079 + 0.001, 0.0115, 8); b.ball(0.003, 0.003, 0.003, "#C93A74", 0, 0.079, 0.0125, 6); const m = this.g = b.done("HerPeg"); own(m.geometry); this.own = own; this.dots = []; this.ink = own(new THREE.MeshStandardMaterial({ color: "#1E1713", roughness: 0.25 })); this.geo = own(new THREE.SphereGeometry(0.00185, 12, 8)); }
    /** a dot at (u, v) of its head, as it looks at one: -1 … 1 each. A second one on top of the first slips a little to the side */
    dot(u, v) { const l = Math.hypot(u, v); if (l > 0.86) { u *= 0.86 / l; v *= 0.86 / l; } for (const q of this.dots) { const d = Math.hypot(u - q[0], v - q[1]); if (d < 0.26) { u = q[0] + (u >= q[0] ? 0.26 : -0.26); } } u = cl(u, -0.86, 0.86); const m = new THREE.Mesh(this.geo, this.ink), z = Math.sqrt(Math.max(0.05, 1 - u * u - v * v)); m.position.set(u * HEAD, 0.098 + v * HEAD, z * HEAD); this.g.add(m); this.dots.push([+u.toFixed(2), +v.toFixed(2)]); return m; }
}
