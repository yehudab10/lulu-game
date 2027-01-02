// features/athome/shoes.js — 5.5 SHOES (season 2, chapter 5; docs/next/home/downthehall.md): storymode.html?storymode=1&athome=shoes (&pic=two: they're sitting already · sleeps)
// She's back in the doorway. Nine boards. She unties her shoes, first the left, then the right, and leaves them on the mat, side by side, and moves the left one by a centimeter. Her socks have ducks on them. Then across the whole room, to the window, and she sits down.
// A sandwich, broken in two without a ruler, and the bigger half's for Lulu. A few words. The windows across the street come on, and for once she isn't looking up. Then she's asleep, quite upright, with a cup in her hand.
// ✋ the cup. ✋ the lamp? It stays on. Whoever does nothing: they sit there a while, it's nice; then Lulu takes the cup herself.
import * as THREE from "three";
import * as X from "../fivemin/sound.js";
import * as talk from "../fivemin/talk.js";
import { Bag, lathe } from "../fivemin/guests.js";
import { thing, lunch } from "../fivemin/platz.js";
import { boardZ } from "./nine.js";
import { Below, need as needBelow } from "./below.js";
import { isWide } from "./still.js";
import { tone, noise } from "./sound.js";
import { pic } from "./front.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _d = new V3();
X.NEEDS.shoes = ["room-night", "night-out", "lace", "kettle-off", "paper-off", "crumb", "bite", "window-on", "tires-dry", "cup", "sleeve", "slippers"];
/** Seconds: how long they may sit there before Lulu takes the cup herself; how long one has for the lamp */
export const REST = { half: 3, cup: 12, lamp: 8 };
export const need = () => Promise.all([needBelow(), X.load("shoes")]);
export const open = async o => { await need(); return new Shoes(o); };
export class Shoes extends Below {
    // ── what the lens sees besides the room ──
    follow() {
        const v = this.view; if (!v) return super.follow(); super.follow(); const w = +isWide(), c = this.set.camera, X0 = this.X; let a, b, f;
        if (v === "mat") { a = [[X0 + 0.34, 0.36, -1.22], [X0 + 0.50, 0.34, -1.40]][w]; b = [[X0 + 0.14, 0.20, -2.42], [X0 + 0.16, 0.20, -2.42]][w]; f = [42, 30][w]; }
        else { const T = this.things.table.p, A = this.seat(0), B = this.seat(1), m = (A.x + B.x) / 2, n = (A.z + B.z) / 2, d = _d.set(T.x - m, 0, T.z - n).normalize(); /* (over the table, toward both of them; more from the window's side) */ d.z += w ? 0.8 : 3; d.normalize(); const r = w ? 1.95 : 1.80; a = [T.x + d.x * r + (w ? 0 : 0.10), 1.36, T.z + d.z * r]; b = [lerp(m, T.x, w * 0.35), w ? 0.93 : 0.90, lerp(n, T.z, w * 0.35)]; f = [50, 38][w]; }
        c.fov = f; c.updateProjectionMatrix(); c.position.set(...a); c.lookAt(...b);
    }
    seat(i) { const q = this.things[i ? "chair2" : "chair"]; return q.p; }
    sun() { super.sun(); const k = this.night ?? 0, S = this.set; S.sun.color.lerp(new THREE.Color("#7f8fd8"), k); S.sun.intensity = lerp(S.sun.intensity, 0.35, k); S.hemi.intensity = lerp(0.92, 0.50, k); S.hemi.color.lerp(new THREE.Color("#a9b4e6"), 0.75 * k); this.d_ = -1; }
    // ── things ──
    props() {
        const own = this.own, T = this.things.table, y = this.top = (T.box0 || T.box).max.y + 0.008, at = i => { const s = this.seat(i), d = new V3(s.x - T.p.x, 0, s.z - T.p.z), l = d.length() || 1; return d.multiplyScalar(0.27 / l).add(new V3(T.p.x, y, T.p.z)); }, twill = own(pic(128, 96, (x, w, h) => { x.fillStyle = "#fffdf6"; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const r = (i % 2) + (j % 2); x.fillStyle = r === 2 ? "#c9483c" : r === 1 ? "#e6a196" : "#fffdf6"; x.fillRect(i * 16, j * 16, 16, 16); } }));
        this.cloths = [0, 1].map(i => { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(0.34, 0.25).rotateX(-PI / 2)), this.clothM || (this.clothM = own(new THREE.MeshStandardMaterial({ map: twill, roughness: 0.95 })))), s = this.seat(i); m.position.copy(at(i)); m.position.y += 0.004; m.rotation.y = Math.atan2(T.p.x - s.x, T.p.z - s.z); m.receiveShadow = true; m.visible = false; this.set.add(m); return m; });
        const cup = c => { const b = new Bag(); lathe(b, [[0.001, 0.004], [0.026, 0.004], [0.034, 0.030], [0.038, 0.075], [0.034, 0.075], [0.030, 0.030], [0.001, 0.014]], c, 0, 0, 0, 22); lathe(b, [[0.001, 0.062], [0.035, 0.062]], "#8a5a2c", 0, 0, 0, 18); b.torus ? 0 : 0; const m = b.done("Cup"); own(m.geometry); m.visible = false; this.set.add(m); return m; }; this.cups = [cup("#EFEFEA"), cup("#E58A9B")];
        this.kettle = thing("kettle"); this.kettle.visible = false; this.set.add(this.kettle); const S = this.lunch = lunch(); S.obj.visible = false; this.set.add(S.obj); S.obj.position.copy(at(0)); S.obj.position.y += 0.008; S.obj.rotation.y = this.cloths[0].rotation.y; this.at0_ = at;
        // the shoes: the pair, each by itself
        const pair = this.p.loose("shoes"), g0 = pair.geometry, P = g0.attributes.position, ix = g0.index ? g0.index.array : null, half = s => { const g = g0.clone(), o = []; const n = ix ? ix.length : P.count; for (let i = 0; i < n; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2; if ((P.getX(a) + P.getX(b) + P.getX(c)) * s > 0) o.push(a, b, c); } g.setIndex(o); const m = new THREE.Mesh(own(g), pair.material); m.castShadow = true; return m; }; this.pair = new THREE.Group(); this.shoe = [half(1), half(-1)]; this.pair.add(...this.shoe); this.pair.visible = false; this.set.add(this.pair);
        const mat = new THREE.Mesh(own(new THREE.BoxGeometry(0.72, 0.014, 0.42)), own(new THREE.MeshStandardMaterial({ color: "#7b5a3c", roughness: 1 }))), rim = new THREE.Mesh(own(new THREE.BoxGeometry(0.64, 0.016, 0.34)), own(new THREE.MeshStandardMaterial({ color: "#a5805a", roughness: 1 }))); mat.position.set(this.X, 0.012, -2.42); rim.position.copy(mat.position); mat.receiveShadow = rim.receiveShadow = true; this.set.add(mat, rim);
        this.across = new THREE.PointLight("#ffcf8e", 0, 9, 1.0); this.across.position.set(this.mid + 0.5, 2.0, 3.9); this.set.add(this.across);
        const D = this.p.def.poses, sit = D.sit; D.untie = { ...D.stand, stiff: false, hips: [0, -0.43, -0.16], spine: [0.95, 0, 0], chest: [0.50, 0, 0], neck: [0.05, 0, 0], head: [0.25, 0, 0], down: 0.3, live: (S, t) => { const s = this.which ? -1 : 1, d = 0.012 * Math.sin(t * 9); S.L = { h: [0.052 * s + 0.050, 0.135 + d, 0.215], e: [1, 0.2, -0.3], f: [-0.45, -0.75, 0.35], p: [-0.7, 0, -0.4], g: 0.55, ix: 0.45, th: 0.6 }; S.R = { h: [0.052 * s - 0.050, 0.135 - d, 0.215], e: [-1, 0.2, -0.3], f: [0.45, -0.75, 0.35], p: [0.7, 0, -0.4], g: 0.55, ix: 0.45, th: 0.6 }; } };
        D.sitwatch = { ...sit, head: [0.16, 0.12, 0], L: { ...D.watch.L, h: [0.030, 0.985 - 0.19, 0.250] }, R: { ...D.watch.R, h: [0.045, 0.965 - 0.19, 0.330] } };
    }
    // ── the scene ──
    async run() {
        const L = this.L, p = this.p, X0 = this.X, M = this.M = X.mouth(), Z = this.Z; this.still.open = false; this.puts(); this.on_ = 1; this.props(); { const c = this.hands_; if (c) { c[0].rotation.z = -PI * 2 * (6.75 / 12); c[1].rotation.z = -PI * 2 * 0.75; } } const o = p.obj, jump = Q.get("pic"); this.night = 0.15; p.look(null);
        const K = this.things.table.p; L.obj.position.set(...(isWide() ? [K.x + 1.5, 0.008, 0.4] : [K.x + 1.25, 0.008, -0.6])); L.obj.rotation.y = Math.atan2(X0 - L.obj.position.x, -2.6 - L.obj.position.z); L.feel("smile"); o.position.set(X0, 0.008, -2.50); o.rotation.y = 0;
        if (!jump) {
            L.look(p.B.head); await this.wait(1.0); p.look(new V3(X0, 0, boardZ(4))); await this.wait(0.9); p.look(new V3(X0, 0, boardZ(8))); await this.wait(1.0); p.look(null); await this.wait(0.3);
            this.view = "mat"; o.position.set(X0, 0.012, -2.47); this.which = 0; p.pose("untie", 0.7); await this.wait(0.7); M.play("lace", { vol: 0.5 }); await this.wait(1.3); this.which = 1; await this.wait(0.35); M.play("lace", { vol: 0.5 }); await this.wait(1.2); p.pose("sides", 0.6); await this.wait(0.6);
            // out of them: they stay where they are
            this.pair.position.copy(o.position).setY(0.016); this.pair.rotation.y = 0; this.pair.visible = true; p.shoes(false); const a = o.position.clone(); p.pose("walk", 0.15); await Z.over(0.8, k => { o.position.set(a.x + 0.31 * soft(k), 0.012 + 0.05 * Math.sin(PI * cl(k * 1.4)), a.z + 0.05 * k); o.rotation.y = 0.5 * soft(k); this.walk = 0.5; }); this.walk = 0; p.pose("sides", 0.25); await Z.over(0.4, k => { o.rotation.y = lerp(0.5, -PI / 2, soft(k)); }); p.look(this.pair); await this.wait(0.7);
            // the left one: by a centimeter
            const s = this.shoe[0], c = new V3(this.pair.position.x + 0.052, 0.085, this.pair.position.z + 0.06), h = p.hand = { x: c.x + 0.02, y: c.y, z: c.z, w: 0 }; this.which = 0; p.pose("untie", 0.6); await Z.over(0.6, k => { h.w = k; }); await this.wait(0.2); noise(0.05, 0.05, 700); await Z.over(0.3, k => { s.position.x = 0.013 * k; s.position.z = 0.006 * k; h.x = c.x + 0.02 + 0.013 * k; }); await this.wait(0.35); await Z.over(0.3, k => { h.w = 1 - k; }); p.hand = null; p.pose("sides", 0.5); await this.wait(0.8); this.view = null; p.look(null);
            // across the whole room
            this.hang = "sides"; const go = this.sits(p, 0); await this.wait(2.0); await go;
        } else { p.shoes(false); this.pair.position.set(X0, 0.016, -2.47); this.pair.visible = true; await this.sits(p, 0, true); }
        // the kettle. Two cloths
        if (jump !== "sleeps") {
            if (!jump) { M.play("kettle-off", { vol: 0.25 }); await this.wait(0.8); } this.pours(jump); await this.sits(L, 1, !!jump); this.view = "two"; await this.wait(0.5);
            for (const i of [0, 1]) { const m = this.cloths[i]; m.visible = true; M.play("sleeve", { vol: 0.25 }); const h = p.hand = { x: m.position.x, y: m.position.y + 0.03, z: m.position.z, w: 0 }; await Z.over(0.5, k => { m.scale.set(0.35 + 0.65 * soft(k), 1, 0.35 + 0.65 * soft(k)); h.w = Math.min(1, k * 3); }); await Z.over(0.25, k => { h.w = 1 - k; }); }
            this.cups.forEach((c, i) => { c.visible = true; const a = this.at0_(i), s = this.seat(i), T = this.things.table.p, r = new V3(T.z - s.z, 0, -(T.x - s.x)).normalize(); c.position.copy(a).addScaledVector(r, -0.20); }); M.play("cup", { vol: 0.35 });
            // the sandwich, and no ruler
            const S = this.lunch; S.obj.visible = true; M.play("paper-off", { vol: 0.35 }); const h = p.hand = { x: S.obj.position.x, y: S.obj.position.y + 0.05, z: S.obj.position.z, w: 0 }; await Z.over(0.5, k => { S.obj.scale.setScalar(0.4 + 0.6 * soft(k)); h.w = k; }); await Z.over(0.3, k => { h.w = 1 - k; }); await this.wait(0.3);
            const o1 = p.obj, pk = () => new V3(-0.07, 0.90, 0.16).applyAxisAngle(new V3(0, 1, 0), o1.rotation.y).add(o1.position), v = pk(); p.look(null); Object.assign(h, { x: v.x, y: v.y, z: v.z }); await Z.over(0.45, k => { h.w = k; }); await this.wait(0.5); p.feel("think"); p.look(this.coat); await this.wait(1.1); await Z.over(0.35, k => { h.w = 1 - k; }); p.look(S.obj); p.feel("level"); await this.wait(0.4);
            Object.assign(h, { x: S.obj.position.x, y: S.obj.position.y + 0.05, z: S.obj.position.z }); p.hand2 = { x: h.x + 0.05, y: h.y, z: h.z, w: 0, left: true }; await Z.over(0.4, k => { h.w = p.hand2.w = k; }); M.play("crumb", { vol: 0.5 }); S.half[0].scale.set(0.80, 1, 1); S.half[1].scale.set(1.22, 1, 1); await Z.over(0.3, k => { S.cut(0.004 + 0.07 * soft(k)); }); await Z.over(0.3, k => { h.w = p.hand2.w = 1 - k; }); p.hand2 = null; await this.wait(0.4);
            // ✋ the bigger one: that one's for Lulu
            const big = S.half[1], a = big.getWorldPosition(new V3()); await this.hand(() => a.clone().add(new V3(0, 0.08, 0)), REST.half); this.set.scene.attach(big); const b = this.cloths[1].position.clone().setY(a.y); await Z.over(0.8, k => { big.position.lerpVectors(a, b, soft(k)); big.position.y += 0.05 * Math.sin(PI * k); Object.assign(h, { x: big.position.x, y: big.position.y + 0.05, z: big.position.z, w: Math.min(1, k * 4, (1 - k) * 4) }); }); p.hand = null; const small = S.half[0]; this.set.scene.attach(small); L.look(big); L.feel("warm"); await this.wait(0.5); this.food = [small, big];
            p.look(L.B.head); L.look(p.B.head); this.say("theodora"); await this.quiet(); await this.wait(0.8); this.say("lulu5"); await this.quiet(); await this.wait(1.0); this.say("itwasontheform"); await this.quiet(); L.feel("laugh"); await this.wait(0.9); L.feel("smile"); p.look(null); L.look(null);
            // they eat. The windows across the street come on, and she's looking across, not up
            const eats = Promise.all([this.bites(p, 0, 3), this.bites(L, 1, 3)]); p.look(new V3(this.mid + 0.3, 1.18, 9)); L.look(new V3(this.mid - 0.2, 1.5, 9)); for (let i = 0; i < 5; i++) { await this.wait(1.15 - 0.1 * i); M.play("window-on", { vol: 0.13, hz: 2200 }); const f = this.across.intensity; void Z.over(0.3, k => { this.across.intensity = f + 0.75 * k; this.night = 0.15 + 0.17 * (i + k); }); } await eats; this.night = 1;
            p.look(L.B.head); L.look(p.B.head); await this.wait(0.4); this.say("meetingtonight"); await this.quiet(); await this.wait(0.9); this.say("nobodygoes"); await this.quiet(); await this.wait(1.1); this.say("itsayscake"); await this.quiet(); await this.wait(0.4); if (this.hands_) { this.hands_[0].rotation.z = -PI * 2 * (7.333 / 12); this.hands_[1].rotation.z = -PI * 2 / 3; } p.look(null); p.pose("sitwatch", 0.45); await this.wait(1.6); p.pose("sit", 0.5); await this.wait(0.4);
        } else { this.pours(true); await this.sits(L, 1, true); this.cloths.forEach(m => { m.visible = true; }); this.cups.forEach((c, i) => { c.visible = true; c.position.copy(this.at0_(i)); }); this.night = 1; this.across.intensity = 3.7; this.view = "two"; }
        // the cup in her hand. Outside a light goes from red to green
        { const c = this.cups[0], o1 = p.obj, at = () => new V3(-0.085, 0.80, 0.27).applyAxisAngle(new V3(0, 1, 0), o1.rotation.y).add(o1.position), a = c.position.clone(), v = at(), h = this.grip_ = p.hand = { x: a.x, y: a.y + 0.045, z: a.z, w: 0 }; await Z.over(0.4, k => { h.w = k; }); await Z.over(0.7, k => { c.position.lerpVectors(a, v, soft(k)); Object.assign(h, { x: c.position.x, y: c.position.y + 0.045, z: c.position.z }); }); this.keeps_ = true; }
        p.look(new V3(this.mid + 0.3, 1.18, 9)); L.look(new V3(this.mid - 0.2, 1.4, 9)); const warm = this.across.color.clone(); await Z.over(0.4, k => { this.across.color.lerpColors(warm, new THREE.Color("#ff6a52"), k); }); await this.wait(1.7); M.play("window-on", { vol: 0.08, hz: 1500 }); await Z.over(0.3, k => { this.across.color.lerpColors(new THREE.Color("#ff6a52"), new THREE.Color("#7fe08e"), k); }); M.play("tires-dry", { vol: 0.10, hz: 1500, secs: 2 }); p.look(null); p.feel("shut"); this.asleep = true; await this.wait(1.4); L.look(p.B.head); L.feel("warm"); void Z.over(2.5, k => { this.across.color.lerpColors(new THREE.Color("#7fe08e"), warm, k); }); await this.wait(0.8);
        // ✋ the cup
        const c = this.cups[0]; await this.hand(() => c.position.clone().add(new V3(0, 0.10, 0)), REST.cup); { const a = c.position.clone(), b = this.at0_(0).add(new V3(0.04, 0, 0)), h = this.lh = { x: a.x, y: a.y + 0.05, z: a.z, w: 0 }; L.look(c); await Z.over(0.6, k => { h.w = k; }); this.keeps_ = false; void Z.over(0.6, k => { this.grip_.w = 1 - k; }).then(() => { p.hand = null; }); await Z.over(0.8, k => { c.position.lerpVectors(a, b, soft(k)); c.position.y += 0.05 * Math.sin(PI * k); this.lh = { x: c.position.x, y: c.position.y + 0.05, z: c.position.z, w: 1 }; }); M.play("cup", { vol: 0.18 }); const e = this.lh; await Z.over(0.4, k => { this.lh = { ...e, w: 1 - k }; }); this.lh = null; }
        // ✋ the lamp? It stays on
        await this.wait(0.4); this.view = null; L.look(this.lamp.g); await this.rises(L); await this.hand(() => new V3(this.sillX, 1.42, 2.70), REST.lamp); await this.lulu(this.sillX - 0.42, 1.95, 0.35, 0.95); { const h = { x: this.sillX - 0.06, y: 1.10, z: 2.62, w: 0 }; await Z.over(0.5, k => { this.lh = { ...h, w: 0.8 * k }; }); this.lh = { ...h, w: 0.8 }; await this.wait(0.15); L.look(p.B.head); await Z.over(0.7, () => { this.lh = { ...h, w: 0.8 }; }); await Z.over(0.6, k => { this.lh = { ...h, w: 0.8 * (1 - k) }; }); this.lh = null; } L.feel("smile"); await this.wait(0.5); L.look(null);
        // out on tiptoe, past the shoes
        this.toes = true; await this.lulu(X0 + 0.42, -2.0, null, 0.95); await this.lulu(X0 + 0.30, -2.42, null, 0.8); L.look(this.pair); await this.turnL(PI); await this.wait(0.5); L.look(null); const l = L.obj; await Z.over(0.8, k => { l.position.z = -2.42 - 0.6 * k; l.position.x = X0 + 0.30 - 0.25 * k; this.lw = 0.8; }); this.lw = 0; l.visible = false; await this.wait(3.0); this.ends();
    }
    /** until nobody's speaking any more */
    async quiet() { await this.wait(0.25); await this.Z.when(() => !talk.speaking(), 7); }
    /** the kettle, two cups: Lulu has them in her hands as she comes */
    pours(now) { const T = this.things.table.p; this.kettle.visible = true; { const w = isWide(); this.kettle.position.set(T.x + 0.24, this.top, T.z + 0.16); if (w) { /* (to the left of the lens: Lulu's half lies on the right) */ const A = this.seat(0), B = this.seat(1), d = _d.set(T.x - (A.x + B.x) / 2, 0, T.z - (A.z + B.z) / 2).normalize(); d.z += 0.8; d.normalize(); this.kettle.position.set(T.x - d.z * 0.30 + d.x * 0.06, this.top, T.z + d.x * 0.30 + d.z * 0.06); } } this.kettle.rotation.y = -0.4; if (now) return; this.brings = this.kettle; this.kettleTo = this.kettle.position.clone(); }
    async sits(f, i, now) {
        const q = this.things[i ? "chair2" : "chair"], o = f.obj, me = f === this.L; if (!now) { const was = this.p; let b; if (me) this.p = this.L; try { b = this.beside(q, 0.24); } finally { this.p = was; } if (me) await this.lulu(b[0], b[1], q.ry); else { await this.goes_(b[0], b[1], q.ry, 14); } }
        if (me && this.brings) { const k = this.brings, a = k.position.clone(), t = this.kettleTo; this.brings = null; await this.Z.over(0.5, e => { k.position.lerpVectors(a, t, soft(e)); k.position.y += 0.06 * Math.sin(PI * e); this.lh = { x: k.position.x, y: k.position.y + 0.18, z: k.position.z, w: 1 - e * e }; }); this.lh = null; noise(0.04, 0.07, 700); }
        const a = o.position.clone(), z = new V3(q.p.x, 0.008, q.p.z).add(new V3(0, 0, 0.02).applyAxisAngle(new V3(0, 1, 0), q.ry)), r = o.rotation.y, d = wrap(q.ry - r); f.pose("sit", now ? 0 : 0.6); if (me) this.lsit = true; else this.psit = true; if (now) { o.position.copy(z); o.rotation.y = q.ry; return; } this.pose_ = "x"; await this.Z.over(0.6, k => { o.position.lerpVectors(a, z, soft(k)); o.rotation.y = r + d * soft(k); }); noise(0.05, 0.05, 420);
    }
    async rises(f) { const q = this.things.chair2, o = f.obj, was = this.p; this.p = this.L; let b; try { b = this.beside(q, 0.26); } finally { this.p = was; } const a = o.position.clone(); this.lsit = false; f.pose("stand", 0.6); await this.Z.over(0.6, k => { o.position.set(lerp(a.x, b[0], soft(k)), 0.008, lerp(a.z, b[1], soft(k))); }); }
    /** her half: up to her mouth, and down again, a few times; each time it's a little smaller */
    async bites(f, i, n) {
        const m = this.food[i], a = m.position.clone(), s = m.scale.x, me = f === this.L, set = h => { if (me) this.lh = h; else this.p.hand = h; }, mouth = () => f.B.head.getWorldPosition(new V3()).add(new V3(0, 0.02, 0.20).applyAxisAngle(new V3(0, 1, 0), f.obj.rotation.y)); if (me) await this.wait(0.5);
        for (let k = 0; k < n; k++) { let w = 0; const mv = async (A, B, s_) => this.Z.over(s_, e => { m.position.lerpVectors(A(), B(), soft(e)); w = Math.min(1, w + 0.08); set({ x: m.position.x, y: m.position.y + 0.01, z: m.position.z, w }); }), at = () => a; await mv(at, mouth, 0.7); this.M.play("bite", { vol: 0.28 }); m.scale.x = s * (1 - 0.28 * (k + 1)); if (!me) f.feel("soft"); await this.wait(0.2); await mv(mouth, at, 0.6); await this.wait(0.7 + 0.2 * i); } m.visible = false; set(null); if (!me) f.feel("level");
    }
    update(dt, P) {
        const L = this.L; if (this.brings && L.obj) { const o = L.obj, s = Math.sin(o.rotation.y), c = Math.cos(o.rotation.y), k = this.brings; k.position.set(o.position.x + s * 0.30, 0.80, o.position.z + c * 0.30); this.lh = { x: k.position.x, y: k.position.y + 0.18, z: k.position.z, w: 1 }; }
        super.update(dt, P); if (this.toes && this.L.obj) this.L.obj.position.y = 0.008 + 0.035 * Math.abs(Math.sin(this.t * 5));
    }
    free() { X.free("shoes"); super.free(); }
}
