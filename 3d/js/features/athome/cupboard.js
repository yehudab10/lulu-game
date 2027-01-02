// features/athome/cupboard.js — 1.6 THE CUPBOARD (chapter 1, docs/next/home/key.md): storymode.html?storymode=1&athome=cupboard
// Behind the mailboxes an iron cupboard: small brass switches, floor by floor, a letter under each, and on its side one big iron handle with dust on it. She flips the one that's on her key. Far up in the house something heavy goes: clack.
// THE HANDS   finger: a tap on the handle or on the switches (from far one goes near, near one flips the one that's touched); pulled along, the picture goes along.      controller, keys: stick / arrows from one to the next, one button. The hand begins on the handle.
// Whoever does nothing: he points, and after that he does it himself. A wrong one: something goes clack in somebody else's home, and he puts it back.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { Kit } from "../decor/props.js";
import { LETTERS, FLOORS, floorList, parse } from "../apartments/data.js";
import * as FLAT from "../fivemin/flat.js";
import { Indoors, need, scrape, thud } from "./indoors.js";
import { V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { Hand } from "./hand.js";
import { key } from "./lobbythings.js";
import { pic } from "./front.js";
import { tone, noise } from "./sound.js";
/** Seconds nobody touches anything: he points · he does it himself. And whoever does touch: after so many wrong ones he points, after so many more he does it; looks, all: seconds in front of the board altogether, when nothing has come of it (a hand that only taps beside them) */
export const T = { points: 7, does: 5.5, tries: 2, more: 2, looks: 16, all: 30 };
/** The board: its middle in the room, how far apart the switches are, the brass numbers between every three of them, how far the mailboxes roll aside */
const B = { at: [-6.395, 1.42, -0.42], dx: 0.108, dy: 0.100, num: 0.070, rows: 14, roll: 3.10 }, COLS = LETTERS.length, W = COLS * B.dx + 5 * B.num, H = B.rows * B.dy, OUT = 2.1;
const colX = c => -W / 2 + B.num * (1 + Math.floor(c / 3)) + (c + 0.5) * B.dx, rowY = r => -H / 2 + (r + 0.5) * B.dy;
/** the handle: beside the frame, its foot, how long */
const LEVER = { x: W / 2 + 0.24, y: -0.42, l: 0.72 };
export async function open(o = {}) { const [, g] = await Promise.all([need(), FLAT.hers() || FLAT.ask()]); return new Cupboard({ ...o, id: o.id || g.id }); }

export class Cupboard extends Indoors {
    constructor(o) {
        super(o, { mail: true }); const a = this.apt = parse(o.id), all = floorList(Math.max(FLOORS.top, a.floor)); let n = Math.max(0, Math.min(all.length - B.rows, all.indexOf(a.floor) - 6)); if (all.length <= B.rows) n = 0; this.floors = all.slice(n, n + B.rows); this.own_ = { c: a.unit - 1, r: this.floors.indexOf(a.floor) };
        this.board(); this.casts(); this.sw = this.levers.map(() => ({ k: 0, to: 0 })); this.ring_ = { on: "handle", c: 0, r: 7 }; this.fx_ = 0; this.fy_ = 0; this.tx = 0; this.ty = 0; this.mode = "film"; this.flips = 0; this.jig = 0; this.vj = 0;
        this.K.put(-3.2, -0.2, -PI / 2); this.L.put(-2.6, -1.7, -PI / 2); this.K.pose("stand", 0); this.K.f.feel("exact"); this.L.pose("stand", 0);
        this.shots(); this.use(this.room, null); this.taps = (x, y) => this.tapped(x, y); this.drags = (dx, dy) => this.pulled(dx, dy); this.go(() => this.plays());
    }
    // ── what there is ──
    board() {
        const own = this.own, g = this.g = new THREE.Group(); g.position.set(...B.at); g.rotation.y = PI / 2; this.room.add(g); const add = o => { o.traverse(q => { if (q.geometry) own(q.geometry); }); g.add(o); return o; }, low = this.low = W + 0.10, hh = H + 0.16, k = new Kit(), iron = "#66716F", dark = "#3C4547", brass = "#C39B46";
        k.box(low, hh, 0.010, "#55635C", 0, 0, -0.008); for (const s of [-1, 1]) { k.box(0.07, hh + 0.14, 0.075, iron, s * (low / 2 + 0.035), 0, 0.012); k.box(low + 0.14, 0.07, 0.075, iron, 0, s * (hh / 2 + 0.035), 0.012); k.box(0.016, hh, 0.05, dark, s * (low / 2 - 0.004), 0, 0.010); for (let i = 0; i < 9; i++) k.ball(0.011, "#6C7577", s * (low / 2 + 0.036), (i - 4) * hh / 8.6, 0.051, {}, 8); for (let i = 0; i < 9; i++) k.ball(0.011, "#6C7577", (i - 4) * low / 8.4, s * (hh / 2 + 0.036), 0.051, {}, 8); }
        for (let r = 0; r <= B.rows; r++) k.box(low - 0.03, 0.004, 0.006, "#27302D", 0, -H / 2 + r * B.dy, 0);
        const X = LEVER.x, Y = LEVER.y; k.box(0.15, 0.26, 0.03, dark, X, Y, 0.0); for (const s of [-1, 1]) for (const u of [-1, 1]) k.ball(0.012, "#6C7577", X + s * 0.055, Y + u * 0.105, 0.017, {}, 8); add(k.build("Cupboard", { shadow: true }));
        // the handle, by its foot; the dust lies on whatever looks up
        const h = this.lever = new THREE.Group(), q = new Kit(), dust = "#A8A296", l = LEVER.l; q.cyl(0.036, 0.036, 0.05, "#565E60", 0, 0, 0.020, { rx: PI / 2 }, 18); q.cyl(0.015, 0.021, l, "#3E4547", 0, l / 2, 0.034, {}, 12); q.cyl(0.024, 0.024, 0.15, "#33393B", 0, l - 0.09, 0.034, {}, 14); q.ball(0.036, "#3E4547", 0, l, 0.034, {}, 16); q.ball(0.034, dust, 0, l + 0.0055, 0.034, { sy: 0.92 }, 14); q.torus(0.0245, 0.004, dust, 0, l - 0.014, 0.034, { rx: PI / 2 }, PI * 2, 14); q.torus(0.033, 0.005, dust, 0, 0.022, 0.020, { rz: 0.5 }, PI * 0.7, 10); h.add(q.build("Handle", { shadow: true })); h.traverse(m => { if (m.geometry) own(m.geometry); }); h.position.set(X, Y, 0); g.add(h);
        // (somebody lives there)
        { const w = own(pic(128, 128, (x, S) => { x.clearRect(0, 0, S, S); x.strokeStyle = "rgba(232,230,220,.75)"; x.lineWidth = 1.3; for (let i = 0; i < 7; i++) { const a = i / 6 * PI / 2; x.beginPath(); x.moveTo(2, 2); x.lineTo(2 + Math.cos(a) * 122, 2 + Math.sin(a) * 122); x.stroke(); } for (let j = 1; j < 6; j++) { x.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 6 * PI / 2, r = j * 20 * (1 - 0.0 * i); if (!i) x.moveTo(2 + r, 2); else { const b = a - PI / 24; x.quadraticCurveTo(2 + Math.cos(b) * r * 0.90, 2 + Math.sin(b) * r * 0.90, 2 + Math.cos(a) * r, 2 + Math.sin(a) * r); } } x.stroke(); } })), o = new THREE.Mesh(own(new THREE.PlaneGeometry(0.15, 0.15)), own(new THREE.MeshBasicMaterial({ map: w, transparent: true, depthWrite: false }))); o.position.set(low / 2 + 0.07 + 0.075, hh / 2 - 0.02, 0.03); this.web = o; g.add(o); }
        // letters and numbers, one picture
        const px = Math.min(2048, W > 0 ? 2048 : 0), S = px / W, T = own(pic(px, Math.round(H * S), (x, w, hhh) => { x.clearRect(0, 0, w, hhh); x.textAlign = "center"; x.textBaseline = "middle"; const at = (X, Y) => [(X + W / 2) * S, (H / 2 - Y) * S]; this.floors.forEach((f, r) => { for (let c = 0; c < COLS; c++) { const [u, v] = at(colX(c), rowY(r) - 0.034); x.fillStyle = "#F0E4C4"; x.font = `700 ${Math.round(0.027 * S)}px Fredoka, Arial, sans-serif`; x.fillText(LETTERS[c], u, v); } for (let i = 0; i < 5; i++) { const [u, v] = at(-W / 2 + (i + 0.5) * B.num + i * 3 * B.dx, rowY(r)); x.fillStyle = brass; x.fillRect(u - 0.027 * S, v - 0.021 * S, 0.054 * S, 0.042 * S); x.fillStyle = "#2B1B0E"; x.font = `700 ${Math.round(0.034 * S)}px Fredoka, Arial, sans-serif`; x.fillText(String(f), u, v + 1); } }); })); T.anisotropy = 8;
        const p = new THREE.Mesh(own(new THREE.PlaneGeometry(W, H)), own(new THREE.MeshStandardMaterial({ map: T, transparent: true, roughness: 0.7 }))); p.position.z = 0.0015; g.add(p);
        // the switches: a brass nut, a little lever with a round tip. Up: off
        const mat = own(new THREE.MeshStandardMaterial({ color: "#F0C565", roughness: 0.34, metalness: 0.25 })), N = COLS * this.floors.length, nut = own(new THREE.CylinderGeometry(0.0135, 0.0155, 0.008, 14)); nut.rotateX(PI / 2); const nuts = new THREE.InstancedMesh(nut, mat, N), pin = own(new THREE.CapsuleGeometry(0.0062, 0.028, 4, 10)); pin.rotateX(PI / 2); pin.translate(0, 0, 0.019); this.pins = new THREE.InstancedMesh(pin, mat, N); this.levers = []; this.m = new THREE.Matrix4();
        for (let r = 0; r < this.floors.length; r++) for (let c = 0; c < COLS; c++) { const i = this.levers.length; this.levers.push([colX(c), rowY(r) + 0.012]); this.m.makeTranslation(colX(c), rowY(r) + 0.012, 0.004); nuts.setMatrixAt(i, this.m); } this.pins.frustumCulled = nuts.frustumCulled = false; this.pins.castShadow = false; g.add(nuts, this.pins); this.ring = new THREE.Mesh(own(new THREE.TorusGeometry(0.036, 0.0036, 8, 36)), own(new THREE.MeshBasicMaterial({ color: "#E91E63" }))); this.ring.visible = false; g.add(this.ring); for (let i = 0; i < N; i++) this.pin(i, 0);
        // (a cupboard that's opened has light in it from somewhere)
        this.bulb = new THREE.PointLight("#FFE6BE", 0, 5.5, 1.5); this.bulb.position.set(-4.75, 2.35, B.at[2] + 0.2); this.room.scene.add(this.bulb);
        // the key, up where one can read it, in her hand
        this.tag = key(own, this.apt.label); this.tag.visible = false; this.room.add(this.tag); this.hand_ = new Hand({ size: 0.80, sleeve: 0.9 }); this.hand_.grip = { g: 0.55, ix: 0.42, th: 0.62 }; this.hand_.g.visible = false; this.room.add(this.hand_.g);
        // three letters that had been behind it since who knows when
        const e = new Kit(); e.box(0.22, 0.004, 0.13, "#F2ECDC", 0, 0, 0); e.box(0.03, 0.006, 0.03, "#B5483C", 0.08, 0, -0.04); this.mails = [0, 1, 2].map(i => { const o = e.build("Letter", { shadow: true }); if (!i) o.traverse(q => { if (q.geometry) own(q.geometry); }); o.visible = false; this.room.add(o); return { o, t: -1, x: 0, z: 0 }; });
    }
    /** k: 0 up, 1 down */
    pin(i, k) { const [x, y] = this.levers[i], M = this.m; M.makeRotationX(lerp(-0.62, 0.62, k)); M.setPosition(x, y, 0.006); this.pins.setMatrixAt(i, M); this.pins.instanceMatrix.needsUpdate = true; }
    i(c, r) { return r * COLS + c; }
    /** a point of the board, in the room */
    out(x, y, z = 0) { return new V3(B.at[0] + z, B.at[1] + y, B.at[2] - x); }

    // ── the pictures ──
    /** how much of the board there is in the picture when one's near → [w, h] */
    span() { const a = innerWidth / innerHeight; return isWide() ? [0.86 * a, 0.86] : [0.70, 0.70 / a]; }
    shots() {
        const near = () => { const [, h] = this.span(), q = this.out(this.fx_, this.fy_); return [q.x + OUT, q.y, q.z, q.x, q.y, q.z, 2 * Math.atan(h / 2 / OUT) * 180 / PI]; }, z0 = B.at[2] - 0.20;
        this.SHOTS = {
            rolls: { up: () => this.along(), wide: [-2.3, 1.75, 2.0, -6.0, 1.30, -0.75, 40], about: ["K", "L"] },
            board: { up: [-0.85, 1.62, z0, -6.4, 1.40, z0, 50], wide: [-2.1, 1.60, z0, -6.4, 1.38, z0, 34], about: ["K", "L"] },
            near: { up: near, wide: near },
            hears: { up: [-5.45, 1.22, -3.1, -5.55, 1.52, 0.2, 44], wide: [-5.15, 1.22, -2.6, -5.35, 1.50, 0.2, 36], about: ["K", "L"] },
        };
    }
    /** Upright the picture is narrow: it doesn't get to the mailboxes before the two of them do, it looks after them on their way there (between her head and his) and comes to a stand with them */
    along() { const { L, K } = this, x = -1.62, z = 2.95, dir = p => Math.atan2(p.x - x, p.z - z), end = Math.atan2(-5.68 - x, -1.35 - z), to = this.rolls ? end : (dir(L) + dir(K)) / 2, dt = this.shot === "rolls" && this.st > this.seen_ ? this.st - this.seen_ : 0; this.seen_ = this.st; this.pan = this.pan == null || !this.st ? to : this.pan + (to - this.pan) * tau(dt, this.rolls ? 1.8 : 5); return [x, 1.80, z, x + Math.sin(this.pan) * 5.6, 1.08, z + Math.cos(this.pan) * 5.6, 50]; }
    // ── what happens ──
    async plays() {
        const { L, K } = this; this.cut("rolls"); K.f.look(this.out(0, 0.2)); L.f.look(K.f.B.head); K.go([[-5.0, -0.85], [-5.72, -1.02]], 1.3, -PI / 2); L.go([[-4.95, -1.85]], 1.05, -PI / 2 + 0.55); await this.when(() => K.v < 0.1 && this.t > 1 && !K.way.length, 6);
        // one of the little doors, and all of them go
        const b = [-6.27, 1.50, -1.10]; K.pose("flip", 0.3); K.hand = { x: b[0], y: b[1], z: b[2], w: 1, left: false }; await this.wait(0.55); noise(0.05, 0.14, 1900); tone(1500, 0.06, "square", 0.03, 1100); await this.wait(0.25); K.hand = null; K.pose("back", 0.4); K.f.look(null); L.f.look(this.out(0, 0.2)); this.rolls = { t: 0 }; scrape(1.7); await this.Z.over(1.7, k => { this.hall.mail.position.z = B.roll * k; this.hall.mail.position.y = Math.sin(k * 90) * 0.004 * Math.sin(k * PI); this.fell(k); this.bulb.intensity = 5.5 * k; }); thud(1); this.vj += 0.6; rumble(0.4, 0.3, 140); await this.wait(0.5); L.f.feel("wonder");
        await this.picks();
    }
    /** The letters fall out where it was */
    fell(k) { this.mails.forEach((m, i) => { if (m.t < 0 && k > 0.16 + i * 0.16) { m.t = 0; m.o.visible = true; m.x = -6.30; m.z = -1.55 + k * B.roll * 0.5 + i * 0.1; } }); }
    async picks() {
        const { L, K } = this; this.home(); this.cut("board"); this.mode = "board"; this.idle = 0; let hinted = 0; const t0 = this.t; this.done_ = null;
        for (;;) {
            const n = this.flips, hint = () => !this.busy && (this.idle > (hinted ? T.does : T.points) || this.flips >= (hinted ? n + T.more : T.tries) || !hinted && this.same > T.tries || this.t - t0 > (hinted ? T.all : T.looks)); /* (nor does he watch for ever how somebody tries them all) */ await this.when(() => this.done_ || hint(), 1e6); if (this.done_) break; const o = this.own_; if (!hinted) { hinted = 1; this.shown = true; await this.points(); } else { await this.kflips(this.i(o.c, o.r), true); break; }
        }
        // far up, something heavy
        this.mode = "film"; K.f.look(null); await this.wait(1.0); this.clack(); this.home(true); this.cut("hears"); L.f.look(new V3(-5.9, 5, 0.4)); K.f.look(new V3(-5.9, 5, -0.9)); L.f.feel("wonder"); K.f.feel("flat"); await this.wait(1.35); K.f.look(L.f.B.head); await this.say("pianos"); L.f.look(K.f.B.head); await this.wait(0.7); this.end();
    }
    /** where the two of them stand: she on the left with the key, he beside the handle */
    home(up) { const { L, K } = this; L.stop(); K.stop(); K.hand = null; if (up) { L.put(-5.86, 0.20, PI - 0.35); K.put(-5.06, 0.34, PI + 0.30, 0); } else { L.put(-5.55, 1.06, -PI / 2 - 0.45); K.put(-5.62, B.at[2] - LEVER.x - 0.50, -PI / 2 + 0.55, 0); } L.pose("stand", 0); K.pose(up ? "stand" : "back", 0); if (!up) { K.f.look(L.f.B.head); L.f.look(this.out(0, 0.1)); } this.tag.visible = this.hand_.g.visible = false; }
    clack() { tone(58, 0.55, "sine", 0.30, 34); noise(0.16, 0.30, 170); tone(210, 0.09, "square", 0.05, 120); noise(0.35, 0.05, 700, 0.16); tone(47, 0.7, "sine", 0.12, 36, 0.14); this.shake = 0.013; this.vj += 0.5; rumble(0.7, 0.5, 240); for (let i = 0; i < 46; i++) this.fx.emit(-6.2 + Math.random() * 1.6, 3.3 + Math.random() * 0.1, -1.6 + Math.random() * 3.0, (Math.random() - 0.5) * 0.12, -0.15 - Math.random() * 0.25, (Math.random() - 0.5) * 0.12, 0.006 + Math.random() * 0.012, 1.6 + Math.random() * 1.4, "#EFE6D2", 0.35); }
    // ── the hand ──
    use_() { if (this.busy || this.mode === "film") return; const R = this.ring_; if (R.on === "handle") return void this.handle(); if (this.mode === "board") return this.goes(colX(R.c), rowY(R.r)); this.flip(this.i(R.c, R.r)); }
    goes(x, y) { this.mode = "near"; const [a, b] = this.clamps(x, y); this.fx_ = this.tx = a; this.fy_ = this.ty = b; this.cut("near", 0.55); this.tag.visible = this.hand_.g.visible = true; noise(0.10, 0.03, 700); }
    clamps(x, y) { const [w, h] = this.span(), f = (v, a, b) => (a > b ? (a + b) / 2 : cl(v, a, b)); return [f(x, -W / 2 - 0.05 + w / 2, W / 2 + 0.05 - w / 2), f(y, -H / 2 - 0.36 + h / 2, H / 2 + 0.17 - h / 2)]; }
    back_() { this.mode = "board"; this.cut("board", 0.5); this.tag.visible = this.hand_.g.visible = false; }
    tapped(x, y) {
        if (this.busy || (this.mode !== "board" && this.mode !== "near")) return; /* (again and again on one and the same spot: then it isn't the spot that's meant. He points, and the next time it's hers that gets flipped) */ const S = this.sameAt; this.same = S && Math.hypot(x - S[0], y - S[1]) < 40 ? this.same + 1 : 1; this.sameAt = [x, y]; if (this.shown && this.same > T.tries) return void this.flip(this.i(this.own_.c, this.own_.r)); const top = this.px(this.out(LEVER.x, LEVER.y + LEVER.l, 0.03)), foot = this.px(this.out(LEVER.x, LEVER.y, 0.03)); if (Math.abs(x - (top[0] + foot[0]) / 2) < Math.max(26, Math.abs(foot[1] - top[1]) * 0.12) && y > top[1] - 26 && y < foot[1] + 26) { this.ring_.on = "handle"; return void this.handle(); }
        const R = this.ray(x, y), t = (B.at[0] + 0.02 - R.origin.x) / R.direction.x, u = -(R.origin.z + R.direction.z * t - B.at[2]), v = R.origin.y + R.direction.y * t - B.at[1]; if (Math.abs(u) > W / 2 + 0.10 || Math.abs(v) > H / 2 + 0.12) { if (this.mode === "near") this.back_(); return; } let i = 0, d = 9; this.levers.forEach(([a, b], j) => { const e = Math.hypot(a - u, b - 0.010 - v); if (e < d) { d = e; i = j; } }); this.ring_ = { on: "switch", c: i % COLS, r: Math.floor(i / COLS) }; if (this.mode === "board") return this.goes(u, v); if (d < 0.085) this.flip(i);
    }
    pulled(dx, dy) { if (this.mode !== "near" || this.busy) return; const [w] = this.span(), m = w / innerWidth; [this.tx, this.ty] = this.clamps(this.tx - dx * m, this.ty + dy * m); }
    /** stick, arrows: a step, and then one after the other */
    steers(dt) {
        const x = input.moveX || 0, y = -(input.moveY || 0), N = this.nav || (this.nav = { t: 0, d: "" }), l = Math.hypot(x, y); if (l < 0.45) { N.d = ""; N.t = 0; return; } const d = Math.abs(x) > Math.abs(y) ? (x > 0 ? "r" : "l") : y > 0 ? "u" : "d"; if (d === N.d && (N.t -= dt) > 0) return; N.t = d === N.d ? 0.13 : 0.34; N.d = d; this.idle = 0; if (this.busy || this.mode === "film") return; const R = this.ring_;
        if (R.on === "handle") { if (d === "l") { R.on = "switch"; R.c = COLS - 1; } else return; } else if (d === "r" && R.c === COLS - 1) { R.on = "handle"; if (this.mode === "near") this.back_(); } else { R.c = cl(R.c + (d === "r") - (d === "l"), 0, COLS - 1); R.r = cl(R.r + (d === "u") - (d === "d"), 0, this.floors.length - 1); }
        tone(520, 0.03, "sine", 0.03, 560); if (R.on === "switch") { if (this.mode === "board") this.goes(colX(R.c), rowY(R.r)); else [this.tx, this.ty] = this.clamps(colX(R.c), rowY(R.r)); }
    }
    // ── what it does ──
    async handle() {
        this.busy = true; const { K, L } = this, again = this.nope; this.nope = true; if (this.mode === "near") this.back_(); this.pulls = { t: 0 }; tone(170, 0.32, "sawtooth", 0.035, 120); noise(0.3, 0.06, 420); const p = this.out(LEVER.x, LEVER.y + LEVER.l, 0.05); for (let i = 0; i < 26; i++) this.fx.emit(p.x + 0.02, p.y - Math.random() * 0.25, p.z + (Math.random() - 0.5) * 0.07, 0.1 + Math.random() * 0.25, 0.05 - Math.random() * 0.2, (Math.random() - 0.5) * 0.2, 0.006 + Math.random() * 0.010, 0.8 + Math.random() * 0.8, "#CFC8B8", 0.5);
        K.pose("nope", 0.28); K.hand = { x: p.x + 0.16, y: p.y - 0.10, z: p.z - 0.02, w: 0.9, left: false }; K.f.feel("exact"); if (!again) await this.say("notthatone"); else await this.wait(1.5); K.hand = null; K.pose("back", 0.4); K.f.look(L.f.B.head); this.busy = false; this.idle = Math.min(this.idle, 2);
    }
    async flip(i) {
        this.busy = true; const o = this.own_, mine = i === this.i(o.c, o.r); this.flips++; this.click(i, 1); if (mine) { this.done_ = "lulu"; return; }
        await this.wait(0.75); tone(74, 0.35, "sine", 0.12, 46); noise(0.10, 0.12, 210); this.shake = 0.004; await this.wait(0.7); await this.kflips(i, false); this.busy = false; this.idle = 0;
    }
    click(i, k) { this.sw[i].to = k; noise(0.03, 0.20, 2600); tone(k ? 900 : 760, 0.05, "square", 0.05, k ? 500 : 620); rumble(0.25, 0.2, 50); }
    /** beside a switch, so that his finger gets there from the side. (For the upper ones he gets up on something: one doesn't see on what) */
    at(i) { const [x, y] = this.levers[i], s = this.out(x, y, 0.045); return { s, x: B.at[0] + 0.47, y: s.y - 1.69 /* (his feet aren't in the picture) */, z: s.z - 0.33 }; }
    async comes(i, pose) { const K = this.K, q = this.at(i); K.f.look(q.s); K.put(q.x + 0.25, q.z - 0.95, -PI / 2 + 0.42, q.y); K.pose(pose, 0); K.hand = { x: q.s.x + 0.25, y: q.s.y - 0.15, z: q.s.z - 0.7, w: 1, left: false }; const a = { ...K.hand }, z = K.z, x = K.x; await this.Z.over(0.55, k => { K.x = lerp(x, q.x, k); K.z = lerp(z, q.z, k); K.hand = { ...a, x: lerp(a.x, q.s.x + 0.03, k), y: lerp(a.y, q.s.y + 0.005, k), z: lerp(a.z, q.s.z - 0.02, k) }; }); }
    async goesAway() { const K = this.K, x = K.x, z = K.z, a = { ...K.hand }; await this.Z.over(0.45, k => { K.x = lerp(x, x + 0.25, k); K.z = lerp(z, z - 1.0, k); if (a.x) K.hand = { ...a, z: a.z - 0.9 * k, x: a.x + 0.2 * k }; }); K.hand = null; K.put(-5.62, B.at[2] - LEVER.x - 0.50, -PI / 2 + 0.55, 0); K.pose("back", 0); K.f.look(this.L.f.B.head); }
    /** He points at it. (One comes near for that) */
    async points() { this.busy = true; const o = this.own_, i = this.i(o.c, o.r); this.ring_ = { on: "switch", c: o.c, r: o.r }; this.goes(...this.levers[i]); await this.wait(0.3); await this.comes(i, "point"); tone(1300, 0.04, "sine", 0.03, 1300); this.busy = false; this.idle = 0; this.pointing = true; await this.when(() => this.done_ || this.busy || this.idle > T.does - 0.6 || Math.hypot(this.fx_ - this.tx, this.fy_ - this.ty) > 0.05, 9); const flipped = this.busy; this.busy = true; await this.goesAway(); if (!flipped) this.busy = false; this.pointing = false; }
    /** He does it: hers, or somebody's put back */
    async kflips(i, hers) { this.busy = true; if (this.mode === "board") this.goes(...this.levers[i]); await this.comes(i, "flip"); await this.wait(0.12); this.click(i, hers ? 1 : 0); const h = this.K.hand, y = h.y; await this.Z.over(0.12, k => { h.y = y + (hers ? -0.02 : 0.02) * k; }); await this.wait(0.3); await this.goesAway(); }

    every(dt, use) {
        if (use) this.use_(); this.steers(dt); for (let i = 0; i < this.sw.length; i++) { const s = this.sw[i]; if (s.k !== s.to) { s.k = s.to > s.k ? Math.min(1, s.k + dt * 14) : Math.max(0, s.k - dt * 14); this.pin(i, s.k); } }
        [this.tx, this.ty] = this.clamps(this.tx, this.ty); this.fx_ += (this.tx - this.fx_) * tau(dt, 9); this.fy_ += (this.ty - this.fy_) * tau(dt, 9); this.vj += (-this.jig * 160 - this.vj * 9) * dt; this.jig += this.vj * dt;
        const P = this.pulls; if (P) { P.t += dt; const k = P.t / 0.9; this.lever.rotation.z = k >= 1 ? 0 : -0.075 * Math.sin(Math.min(1, k * 2.2) * PI) * (1 - k * 0.4); if (k >= 1) this.pulls = null; }
        const R = this.ring_, o = this.ring; o.visible = input.device !== "touch" && !this.busy && (this.mode === "board" || this.mode === "near"); if (o.visible) { if (R.on === "handle") { o.position.set(LEVER.x, LEVER.y + LEVER.l, 0.075); o.scale.setScalar(1.75); } else { const [x, y] = this.levers[this.i(R.c, R.r)]; o.position.set(x, y - 0.004, 0.05); o.scale.setScalar(1); } }
        for (const m of this.mails) if (m.t >= 0 && m.t < 9) { m.t += dt; const k = cl(m.t / 0.75), i = this.mails.indexOf(m); m.o.position.set(m.x + 0.32 * k + 0.10 * Math.sin(k * 5 + i), lerp(1.15 - i * 0.2, 0.004 + i * 0.004, k * k * 0.6 + k * 0.4), m.z); m.o.rotation.set((1 - k) * (1.2 + i), i * 1.3 + k, (1 - k) * 0.8); if (k >= 1) m.t = 9; }
        void soft; void ctx;
    }
    late(dt) { if (this.tag.visible) this.holds(dt); }
    /** Her key, in a lower corner of the picture: a hand comes in and holds it up so that one can read it */
    holds(dt) {
        const w = isWide(), cam = this.room.camera, [sw, sh] = this.span(), d = 0.66, W1 = sw * d / OUT, H1 = sh * d / OUT, k = soft(cl((this.st - 0.15) / 0.45)), q = this.out(this.fx_, this.fy_), c = new V3(q.x + OUT - d, q.y - H1 / 2 + (w ? 0.052 : 0.060) - 0.12 * (1 - k), q.z - (W1 / 2 - (w ? 0.075 : 0.062))); void cam;
        this.tag.position.copy(c); this.tag.quaternion.setFromRotationMatrix(this.m.makeBasis(new V3(0, 0, -1), new V3(1, 0, 0), new V3(0, -1, 0))); this.tag.rotateY(0.10); const f = new V3(0.10, 0.62, 0.72).normalize(), p = new V3(-0.75, 0.30, 0.10); p.addScaledVector(f, -p.dot(f)).normalize(); const tip = c.clone().add(new V3(0.004, -0.018, -0.028)), fo = new V3(0.34, -0.82, -0.46).normalize(); this.hand_.put(tip, f, p, fo, new V3(0.5, -0.7, -0.5).normalize(), dt);
    }
    leaves() { this.hand_.free(); }
}
