// features/athome/below.js — 5.4 FROM BELOW (season 2, chapter 5; docs/next/home/downthehall.md): storymode.html?storymode=1&athome=below (&pic=above | down: from there on)
// Dusk, the same room as in nine.js with everything where it stands now. Lulu brings in a lamp. Pushed to the window it's on the sill, and Platz goes: out of the door, without her raincoat. Across the Parkway, to the spot where the gray car's always parked. From down there one sees two lamps side by side.
// ✋ off, on. Nothing happens down there. Off, on. Then she raises one hand, no higher than her shoulder, and keeps it there. Nobody says a word, there's no music, only the street.
// Whoever does nothing: Lulu carries the lamp to the sill herself; later it gets brighter by itself, and she raises her hand all the same.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { glyph } from "../../input.js";
import * as HUD from "../../hud.js";
import { Kit } from "../decor/props.js";
import * as X from "../fivemin/sound.js";
import { promptAt } from "../fivemin/night.js";
import { Nine, need as needNine, THINGS, TIGHT } from "./nine.js";
import { Down, needDown, LAMPS, HER } from "./belowset.js";
import { isWide } from "./still.js";
import { tone, noise } from "./sound.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
X.NEEDS.below = ["room-night", "night-out", "ding", "motor", "lamp-on", "lamp-off", "shutter-pull", "tires-dry"];
/** Seconds. idle: then Lulu takes the lamp there herself · window: then she goes to it by herself · off: how long the lamp's out · press: how long one has for each time · hand: how long she keeps it up, before it's over */
export const TIME = { idle: 12, most: 40, tries: 3, window: 6, off: 0.75, press: 9, hand: 5.5 };
export const need = () => Promise.all([needNine(), needDown(), X.load("below")]);
export const open = async o => { await need(); return new Below(o); };
/** [upright, sideways] = [at, to, fov]. near: over her shoulder · far: the whole house, and she's the smallest thing in the picture · above: out of the window, down */
export const LENS = { near: [[[1.12, 1.62, 46.9], [1.4, 9.5, 20], 62], [[1.55, 1.55, 46.9], [2.2, 8.6, 20], 46]], far: [[[2.3, 0.70, 60.0], [0.95, 17.2, 20], 56], [[2.9, 0.55, 56.5], [0.9, 10.1, 20], 36]], above: [[4.5, 29.75, 1.6], [40, 21]] };
const SILL = { z: 2.70, y: 0.86 };
export class Below extends Nine {
    constructor(o = {}) { super({ ...o, board: 8 }); }
    /** nothing stands along the wall any more: what's in the room is what she has kept, where it stood when 5.3 was over */
    stood() {
        const X0 = this.X, got = this.o.knows && this.o.knows("platzroom"), L = Array.isArray(got) && got.length > 3 ? got.map(q => [...q]) : THINGS.filter(d => d.step).map(d => { const b = !isWide() && TIGHT[d.id] || d.best; return [d.id, b[0], b[1], /^chair/.test(d.id) ? (isWide() && d.id === "chair2" ? -PI / 2 : 0) : 0]; }); if (!L.some(q => q[0] === "plant")) { const b = !isWide() && TIGHT.plant || [1.75, 0.85]; L.push(["plant", b[0], b[1], 0]); }
        if (!isWide()) for (const q of L) if (q[0] === "plant") { q[1] = 0.66; q[2] = 1.50; } /* (closer to the window, upright: the way to the door stays free) */
        for (const [id, x, z, ry] of L) { const d = THINGS.find(q => q.id === id); let q = this.things[id]; if (!q) { if (!d) continue; q = this.add(d, [x, z]); } q.p.set(X0 + x, id === "clock" ? 1.28 : 0.008, id === "clock" ? -2.74 : z); q.to.copy(q.p); q.ry = q.ryTo = ry || 0; q.waits = false; q.hung = id === "clock"; q.tip = q.tipTo = 0; q.slot = null; if (id === "plant") q.look.traverse(m => { if (m.name === "Belt") m.visible = false; }); }
        for (const id of ["table", "chair", "chair2"]) if (!L.some(q => q[0] === id)) { /* (never without a table and two chairs) */ const d = THINGS.find(q => q.id === id), b = !isWide() && TIGHT[id] || d.best, q = this.add(d, b), s = this.spot(q, X0 + b[0], b[1]); q.p.set(s[0], 0.008, s[1]); q.to.copy(q.p); q.waits = false; q.slot = null; }
        // the windowsill: that's where one looks in from
        const k = new Kit(); k.box(9, 0.05, 0.30, "#CFC2AA", 0, SILL.y - 0.025, 0); k.box(9, 0.05, 0.10, "#B3A488", 0, SILL.y - 0.07, 0.10); k.box(9, 1.6, 0.06, "#7d4a3c", 0, SILL.y - 0.85, 0.08); /* (under it the wall: one looks in from outside) */ const s = this.sill = k.build("Sill", { shadow: true }); s.traverse(m => { if (m.geometry) this.own(m.geometry); m.receiveShadow = true; }); this.set.add(s);
        // the lamp, the only one: a round foot, a shade the colour of honey
        this.lampM = this.own(new THREE.MeshStandardMaterial({ color: "#EBC77E", emissive: "#FFC25A", emissiveIntensity: 0, roughness: 0.8, side: THREE.DoubleSide })); this.lamp = this.add({ id: "lamp", half: [0.15, 0.15], small: true }, [0, -2.9]); this.lamp.waits = true; this.lamp.off = true; this.light = new THREE.PointLight("#FFC878", 0, 7, 1.3); this.set.add(this.light); this.lit = 0; this.dusk = 1;
    }
    /** the ✋ is on the lamp, until it stands in the window */
    offer() { const S = this.still, q = this.lamp; return S.open && this.offers && !S.drag && q && !q.off && !this.onSill ? q : null; }
    // (only the lamp can still be pushed)
    shove(q, ...a) { if (q !== this.lamp || q.off) return 0; q.want = a[1]; return super.shove(q, ...a); }
    /** at the window, or on its way there and only caught behind a chair: that's what was meant */
    get there() { const q = this.lamp; return Math.max(q.p.z, q.want ?? -9) > (isWide() ? 0.95 : 0.8); }
    lets(q) { if (q !== this.lamp || q.off) return; if (this.there) { this.judged.push(q); return; } if (Math.hypot(q.p.x - q.from_[0], q.p.z - q.from_[1]) < 0.08) return void this.onward(); if (!this.fits(q, q.p.x, q.p.z)) { const s = this.spot(q, q.p.x, q.p.z); q.p.x = q.to.x = s[0]; q.p.z = q.to.z = s[1]; } noise(0.05, 0.08, 420); this.judged.push(q); }
    /** Only tapped, taken and put down on the same spot: it goes on by itself. First a good bit toward the window (upright onto the rug: farther on Platz would hide it), and Platz looks from it to the window; the next time onto the sill */
    onward() {
        const q = this.lamp; if (this.once) { q.want = 9; this.judged.push(q); return; } this.once = true; const X0 = this.X, [x, z] = this.spot(q, X0 + (isWide() ? 1.05 : 0.80), isWide() ? 0.35 : -0.70), a = q.p.clone(); q.busy = true; noise(0.25, 0.05, 420);
        this.Z.over(0.8, k => { q.p.x = lerp(a.x, x, soft(k)); q.p.z = lerp(a.z, z, soft(k)); q.p.y = a.y + 0.10 * Math.sin(PI * k); q.to.copy(q.p); }).then(() => { q.busy = false; if (this.gone || this.onSill) return; noise(0.04, 0.08, 520); this.judged.push(q); });
    }
    /** (the button: it's been carried on once already, so now to the window) */
    presses(use) { const S = this.still; if (use && this.once && !S.held && this.offer() && !this.lamp.busy) { S.sel = null; S.open = false; this.onward(); return; } super.presses(use); }
    /** a finger that's on nothing, or on what stays where it is: there's only the lamp to do, so it's the lamp, and it goes on by itself (walkin.js › ONE) */
    finger(e, on) { const S = this.still; if (!on && !S.held && S.open && this.offers && !this.onSill && S.pick(e.clientX, e.clientY).T !== this.lamp) return; super.finger(e, on); }
    anywhere() {
        const S = this.still, q = this.lamp; if (!S.open || !this.offers || this.onSill || S.drag && S.drag.T === q) return super.anywhere();
        S.drag = null; S.pulled = null; S.sel = null; S.leanTo = 0; if (!q.busy && !q.off) { this.touched(); this.onward(); } return true;
    }
    make(id) { if (id !== "lamp") return null; const k = new Kit(); k.cyl(0.085, 0.105, 0.03, "#8A5A34", 0, 0.015, 0, {}, 24); k.cyl(0.013, 0.017, 0.26, "#8A5A34", 0, 0.15, 0, {}, 12); k.ball(0.036, "#8A5A34", 0, 0.09, 0, {}, 12); const g = k.build("LampFoot", { shadow: true }); g.traverse(m => m.geometry && this.own(m.geometry)); const s = new THREE.Mesh(this.own(new THREE.CylinderGeometry(0.095, 0.165, 0.19, 32, 1, true)), this.lampM); s.position.y = 0.33; s.castShadow = false; g.add(s); return g; }
    get sillX() { return this.mid + (isWide() ? 0.95 : 0.34); }
    follow() { super.follow(); const s = this.sill; if (!s) return; s.position.set(this.mid, 0, SILL.z); const c = this.set.camera; if (isWide()) c.position.y = 2.60; else { /* (upright: until the lamp's in the window one looks in from closer and higher, down to her shoes) */ const k = this.back_v ?? 1, e = soft(k); if (e < 1) { c.position.y = lerp(2.95, c.position.y, e); c.position.z = lerp(3.70, c.position.z, e); c.rotation.x = lerp(-33 * PI / 180, c.rotation.x, e); c.fov = lerp(60, c.fov, e); c.updateProjectionMatrix(); } } if (this.onSill) { const q = this.lamp; q.p.set(this.sillX, SILL.y, SILL.z); q.to.copy(q.p); } }
    // ── Lulu ──
    async lulu(x, z, ry = null, v = 1.25) {
        const keep = this.L, L = keep.obj, was = keep; this.L = this.p; let way; try { way = this.path([L.position.x, L.position.z], [x, z]); } finally { this.L = was; } const carry = this.held_ ? "carry" : null; if (!carry) keep.pose("walk", 0.25);
        await this.Z.when(dt => { dt = dt || 0; const q = way[0]; if (!q) return true; const dx = q[0] - L.position.x, dz = q[1] - L.position.z, d = Math.hypot(dx, dz), s = v * dt; if (d <= s + 0.01) { L.position.x = q[0]; L.position.z = q[1]; way.shift(); return !way.length; } L.rotation.y += wrap(Math.atan2(dx, dz) - L.rotation.y) * (1 - Math.exp(-dt * 9)); L.position.x += dx / d * s; L.position.z += dz / d * s; this.lw = v; return false; }, 9); this.lw = 0; if (!carry) keep.pose("stand", 0.3); if (ry != null) await this.turnL(ry);
    }
    turnL(ry) { const o = this.L.obj; return this.Z.when(dt => { const d = wrap(ry - o.rotation.y); o.rotation.y += d * (1 - Math.exp(-(dt || 0) * 8)); return Math.abs(d) < 0.05; }, 1.5); }
    /** in both her hands */
    holds(on) { const L = this.L; this.held_ = on; this.lamp.off = on; if (!on) { this.lh = this.lh2 = null; } }
    carries() { const q = this.lamp, o = this.L.obj, s = Math.sin(o.rotation.y), c = Math.cos(o.rotation.y), y = 0.80; q.p.set(o.position.x + s * 0.30, y, o.position.z + c * 0.30); q.to.copy(q.p); const h = g => ({ x: q.p.x + c * 0.075 * g, y: y + 0.10, z: q.p.z - s * 0.075 * g, w: 1, left: g > 0 }); this.lh = h(1); this.lh2 = h(-1); }
    async setsDown(to, secs = 0.55) { const q = this.lamp, a = q.p.clone(); this.holds(false); q.off = true; await this.Z.over(secs, k => { q.p.lerpVectors(a, to, soft(k)); q.to.copy(q.p); }); q.off = false; noise(0.04, 0.08, 520); }
    // ── the scene ──
    async run() {
        const L = this.L, p = this.p, X0 = this.X, q = this.lamp, M = this.M = X.mouth(), win = () => new V3(this.mid, 2.2, 6); this.p.look(null); this.still.open = true; if (Q.get("pic")) { this.puts(); this.on_ = 1; return this.outside(Q.get("pic") === "down"); }
        p.look(win()); this.back_v = 0; if (!isWide()) p.obj.position.z = 1.70; { /* (a little light on her face from out here: the sun's nearly gone) */ const f = this.face_ = new THREE.PointLight("#ffe2c6", 1.25, 3.2, 1.2), o = p.obj.position; f.position.set(o.x - 0.5, 1.75, o.z + 0.62); this.set.add(f); } L.obj.position.set(X0 - 0.02, 0.008, -2.62); L.obj.rotation.y = 0; this.holds(true); await this.wait(0.5); const [x, z] = this.spot(q, X0 + 0.75, isWide() ? -1.15 : -1.50); const go = this.lulu(x - 0.30, z - 0.22, 0.4); await this.wait(0.8); p.look(L.B.head); await go; await this.setsDown(new V3(x, 0.008, z)); q.waits = true; p.look(q.g); await this.lulu(X0 - 0.80, -2.36, 0.35); L.feel("smile"); this.idle = 0; this.hands = false; this.offers = true; let tries = 0; const t0 = this.t;
        for (;;) {
            await this.Z.when(() => this.judged.length || this.idle > TIME.idle || this.t - t0 > TIME.most, 1e9); if (this.gone) return; const got = this.judged.length; this.judged.length = 0;
            if (!got || ++tries > TIME.tries && !this.there) { this.frees(); await this.takes(); break; } if (this.there) break;
            // in the corner: she looks at it, and looks at the window
            const soon = s => this.Z.when(() => this.judged.length && this.there, s); p.look(q.g); await soon(1.2); p.look(win()); await soon(1.4); this.idle = Math.min(this.idle, TIME.idle - 4);
        }
        this.still.open = false; if (this.still.held) { this.still.stop_(this.still.held); this.still.held = null; } void this.Z.over(1.3, k => { this.back_v = k; }); if (!this.onSill) { const a = q.p.clone(); q.off = true; await this.Z.over(Math.max(0.7, a.distanceTo(new V3(this.sillX, SILL.y, SILL.z)) / 2.6), k => { q.p.lerpVectors(a, new V3(this.sillX, SILL.y, SILL.z), soft(k)); q.p.y += 0.22 * Math.sin(k * PI); if (!isWide()) q.p.x += 0.30 * Math.sin(k * PI); /* (round her, not behind her back) */ q.to.copy(q.p); }); noise(0.04, 0.09, 520); this.onSill = true; }
        await this.wait(0.35); M.play("lamp-on", { vol: 0.5 }); await this.Z.over(0.25, k => { this.on_ = k; }); p.feel("oh"); p.look(new V3(this.sillX, SILL.y + 0.62, SILL.z)); L.look(q.g); await this.wait(0.6); p.feel({ press: 0.12, browL: 0.55, browR: 0.55, wide: 0.12 }); /* (is the light any good? Strict, but not cross: her brows stay up and she looks at the shade, not at its foot, or from this high up it would be a frown) */ await this.wait(0.3);
        // she breathes in. And goes
        const y = p.obj.position.y; noise(0.55, 0.035, 1500); await this.Z.over(0.9, k => { p.obj.position.y = y + 0.022 * soft(k); }); await this.wait(0.35); await this.Z.over(0.35, k => { p.obj.position.y = y + 0.022 * (1 - k); }); p.feel("level"); p.look(null); L.look(p.B.head); await this.leaves();
        // Lulu, alone. The door. The chairs: she turns one a little and turns it back
        L.look(null); await this.turnL(Math.atan2(X0 - L.obj.position.x, -2.8 - L.obj.position.z)); await this.wait(0.8); const ch = this.things.chair || this.things.chair2;
        if (ch) { L.look(ch.g); const was = this.p; this.p = this.L; let b; try { b = this.beside(ch, 0.30); } finally { this.p = was; } await this.lulu(b[0], b[1], b[2]); const r = ch.ry, h = this.lh = { x: ch.p.x, y: 0.84, z: ch.p.z, w: 0 }; await this.Z.over(0.35, k => { h.w = k; }); noise(0.10, 0.06, 420); ch.ryTo = r + 0.38; await this.wait(0.9); noise(0.10, 0.06, 380); ch.ryTo = r; await this.wait(0.6); await this.Z.over(0.35, k => { h.w = 1 - k; }); this.lh = null; }
        L.look(q.g); await this.hand(() => new V3(this.sillX, SILL.y + 0.74, SILL.z), TIME.window); await this.lulu(this.sillX - 0.55, 1.95, 0.15, 1.5); await this.wait(0.35); return this.outside(false);
    }
    async hand(where, most) { const a = this.asks = { where, hit: false }; const ok = await this.Z.when(() => a.hit, most); if (this.asks === a) this.asks = null; return ok; }
    puts() { this.onSill = true; this.lamp.off = false; }
    /** (nobody pushed it there: Lulu picks it up again and carries it to the window) */
    async takes() { const q = this.lamp; this.still.open = false; await this.lulu(q.p.x - 0.28, q.p.z - 0.24, 0.8); const a = q.p.clone(); q.off = true; const o = this.L.obj; await this.Z.over(0.5, k => { q.p.lerpVectors(a, new V3(o.position.x + Math.sin(o.rotation.y) * 0.3, 0.80, o.position.z + Math.cos(o.rotation.y) * 0.3), soft(k)); q.to.copy(q.p); }); this.holds(true); await this.lulu(this.sillX - 0.15, 1.95, 0.2); await this.setsDown(new V3(this.sillX, SILL.y, SILL.z), 0.5); this.onSill = true; }
    /** out of the door; one hears the elevator */
    async leaves() { const o = this.p.obj, p = this.p; await this.goes_(this.X, -2.35, PI); p.pose("walk", 0.2); await this.Z.over(0.5, k => { o.position.z = -2.35 - 0.62 * k; this.walk = 1.2; }); this.walk = 0; o.visible = false; await this.wait(0.7); this.M.play("ding", { vol: 0.22, hz: 2600 }); await this.wait(0.7); this.M.play("shutter-pull", { vol: 0.14, hz: 1800 }); this.motor = 0.22; await this.wait(1.6); }
    // ── outside ──
    async outside(down) {
        const D = this.D = this.D || new Down({ low: gfx.tier === "low" }), p = D.p, o = p.obj, Z = this.Z; this.room = this.room || this.set; this.set = D.set; this.set.show(); this.motor = 0; this.hemi_ = D.set.hemi.intensity; D.lamp(1); this.pic = "above"; this.at_ = new V3(0, 0, 4); let v = 0; D.walk = 0;
        const goes = async (a, b, s, press) => { o.position.set(a[0], a[2] || 0, a[1]); this.at_.set(a[0], 0, a[1] + (a[1] < 9 ? 3.4 : 0.8)); this.snap_ = true; o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.pose("walk", 0); D.walk = s; await Z.over(l / s, k => { o.position.x = lerp(a[0], b[0], k); o.position.z = lerp(a[1], b[1], k); }); D.walk = 0; p.pose("stand", 0.25); void press; }, turns = async (ry, s = 0.35) => { const a = o.rotation.y, d = wrap(ry - a); await Z.over(s, k => { o.rotation.y = a + d * soft(k); }); };
        if (!down) {
            await goes([0, 2.6], [2.5, 8.0], 1.9); await turns(0.75); await this.wait(0.35); await turns(-0.75, 0.5); await this.wait(0.35); await turns(0, 0.3);
            await goes([2.5, 20.6, -0.19], [2.2, 23.2, -0.19], 2.0); o.position.y = 0; await goes([2.2, 24.2], [1.8, 28.6], 2.0); await turns(0.75, 0.3); await this.wait(0.4); await turns(-0.75, 0.5); await this.wait(0.4);
            await goes([1.4, 40.0, -0.19], [HER[0], 43.9, -0.19], 2.0); o.position.y = 0; await goes([HER[0], 44.3], HER, 1.5); await turns(PI, 0.7); p.look(new V3(LAMPS.hers[0], LAMPS.hers[1], 0)); await this.wait(1.3);
        }
        o.position.set(HER[0], 0, HER[1]); o.rotation.y = PI; p.pose("stand", 0); p.look(new V3(LAMPS.hers[0], LAMPS.hers[1], 0)); this.pic = "down"; this.k = 0; await this.wait(0.8); const back = Z.over(4.2, k => { this.k = soft(k); }); await this.wait(2.2);
        // ✋ the lamp: off, on. Nothing. Off, on
        const lamp = () => new V3(LAMPS.hers[0], LAMPS.hers[1], 0.3); this.times = 0; for (let i = 0; i < 2; i++) { if (!await this.hand(lamp, i ? TIME.press * 0.7 : TIME.press)) break; this.times++; this.M.play("lamp-off", { vol: 0.16, hz: 2400 }); await Z.over(0.10, k => D.lamp(1 - k)); await this.wait(TIME.off); this.M.play("lamp-on", { vol: 0.16, hz: 2400 }); await Z.over(0.14, k => D.lamp(k)); await this.wait(1.5); }
        await back; if (!this.times) await Z.over(2.6, k => D.lamp(1 + 0.45 * soft(k))); await this.wait(0.9); this.raised = true; p.pose("signal", 1.1); /* (and the lens comes a little nearer again, slowly) */ void Z.over(TIME.hand, k => { this.k = 1 - 0.42 * soft(k); }); await this.wait(TIME.hand); void v; this.ends();
    }
    ends() { this.done = true; if (this.o.then) { this.over = true; this.then_ = this.o.then; } }
    update(dt, P) {
        dt = Math.min(dt, 0.05); const M = this.M, out = this.pic; if (M) { M.to("room-night", out ? 0 : 0.30, { tc: 0.5 }); M.to("night-out", out === "down" ? 0.55 : out ? 0.38 : 0.10, { tc: 0.5, hz: out ? 12000 : 900 }); M.to("motor", this.motor || 0, { tc: 0.5, hz: 700 }); M.tick(); }
        if (!out) { if (this.held_) this.carries(); super.update(dt, P); if (this.gone || this.pic) return; const q = this.lamp, k = this.on_ || 0; this.lampM.emissiveIntensity = 0.62 * k; /* (its light a step into the room, or it would burn the shade out) */ if (isWide()) this.light.position.set(q.p.x - 0.15, q.p.y + 0.62, q.p.z - 0.75); else this.light.position.set(q.p.x - 0.95, q.p.y + 0.85, q.p.z - 0.65); /* (upright she stands right in front of it: from the side, or it would burn out her face, too) */ this.light.intensity = 4.6 * k; if (this.face_) this.face_.intensity = 1.25 * (1 - k); return; }
        this.speaks(dt); this.t += dt; const D = this.D, c = this.set.camera, w = +isWide(), use = !!(P && (P.interact || P.confirm)); if (use && this.asks) this.asks.hit = true; D.update(dt, D.walk); this.Z.tick(dt); if (this.gone) return;
        if (this.pic === "above") { const o = D.p.obj.position, A = LENS.above, e = this.snap_ ? 1 : 1 - Math.exp(-dt * 2.5); this.snap_ = false; this.at_.lerp(new V3(o.x, 0.6, o.z + (o.z < 9 ? 3.0 : 0.8)), e); const far = cl(this.at_.z / 45); c.near = 3; c.up.set(0, 0, 1); D.set.hemi.intensity = 2.5; c.position.set(...A[0]); c.fov = lerp(A[1][w], A[1][w] * 0.42, soft(far)); c.updateProjectionMatrix(); c.lookAt(this.at_); }
        else { c.near = 0.1; c.up.set(0, 1, 0); D.set.hemi.intensity = this.hemi_; const [a, A, f] = LENS.near[w], [b, B, g] = LENS.far[w], k = this.k; c.position.set(...a.map((v, i) => lerp(v, b[i], k))); c.fov = lerp(f, g, k); c.updateProjectionMatrix(); c.lookAt(...A.map((v, i) => lerp(v, B[i], k))); } c.updateMatrixWorld();
        const a = this.asks; if (a && !ctx.paused) promptAt(glyph("interact"), a.where(), c, 46); else HUD.prompt("");
    }
    free() { this.gone = true; if (this.M) this.M.stop(0.5); X.free("below"); if (this.room) this.set = this.room; super.free(); if (this.D) this.D.dispose(); }
}
