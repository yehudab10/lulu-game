// features/athome/lastmorning.js — 7.9, its first ten seconds (lastpicture.js; docs/next/home/cold.md): early light, the green awning, a new sign on a pole. THIS SPOT IS FOR PEOPLE WHO COME OVER. Nobody says a word, and there's nothing to do.
// After "told" and "nothing": somebody small and upright gets down from a ladder, holds her ruler up to it with one eye shut, and goes; in the lobby, under the old paper, many different hands: BRING CHAIRS, BRING A SPOON.
// After "kept": it's simply there in the morning. She comes by, holds up her ruler: it's straight. She looks up at the top floor for a moment, puts the ruler away. In the lobby hangs the same paper as always. ALL WELCOME.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { Kit } from "../decor/props.js";
import { ensureModels } from "../../models.js";
import * as PP from "../fivemin/people.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { RUNG, LEAN, WIDE, grips } from "../fivemin/homethings.js";
import { Scene, V3, PI, soft } from "./walkin.js";
import { Front, pic } from "./front.js";
import { papers } from "./lobbythings.js";
import { tone, noise } from "./sound.js";
/** Seconds: she gets down · to where she measures from · the ruler's up · it's straight · the plate, and she goes · the lobby */
export const T = { first: 0.7, down: 1.5, aim: 1.7, nod: 0.6, plate: 1.9, lobby: 2.2, comes: 2.0, up: 1.3 };
export const POLE = [2.05, 7.95], FOOT = [2.05, 7.27], SPOT = [2.05, 2.02, 8.02], SHE = [1.02, 7.55];
export const need = () => Promise.all([ensureModels(["lulu"]), PP.ready("lulu", "signman"), readyPlatz("all")]);
const Y = RUNG * Math.cos(LEAN), Z = RUNG * Math.sin(LEAN), TAN = Math.tan(LEAN);
export class Morning extends Scene {
    constructor(S) {
        super({}); this.S = S; this.kept = S.way === "kept"; const s = this.street = makeSet({ light: "day", shadows: gfx.T.shadows }), own = this.own = x => { s.own(x); return x; }; s.camera.far = 400; s.hemi.color.set("#DDE6F4"); s.hemi.groundColor.set("#9A8676"); s.hemi.intensity = 1.25; s.sun.color.set("#FFDDB0"); s.sun.intensity = 2.3; s.sun.position.set(16, 9, 22); s.sun.target.position.set(1.5, 0, 6); s.sun.target.updateMatrixWorld(); Object.assign(s.sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); s.sun.shadow.camera.updateProjectionMatrix(); s.keyLevel = 0;
        const F = this.front = new Front(own, s, { low: gfx.tier === "low" }); F.opens(0); if (F.pink) F.pink.visible = false;          /* (it's for people who come over: this morning nobody's in it) */ s.scene.background = own(pic(16, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#A9C6E4"); g.addColorStop(0.6, "#DCE4E8"); g.addColorStop(1, "#F8E3C6"); x.fillStyle = g; x.fillRect(0, 0, w, h); })); this.sign(); this.lobby();
        const p = this.P = this.person("platz", platz(), s), D = p.f.def.poses; p.f.coat(0); p.f.holds({ pen: 0, book: 0, rule: false }); p.f.obj.traverse(q => { if (q.isMesh) q.castShadow = true; }); const RAIL = [0, 1, TAN], y = 0.98, z = 0.11 + (y + 0.0125) * TAN; D.ladder9 = { ...D.stand, L: grips("L", [WIDE, y, z], RAIL, [-0.75, 0.1, -0.45], 1, { e: [1, -1, -0.3] }), R: grips("R", [-WIDE, y, z], RAIL, [0.75, 0.1, -0.45], 1, { e: [-1, -1, -0.3] }) }; p.steps = () => noise(0.04, 0.05, 900);
        // (the ruler in both hands, close before her eye, her elbows down: never one long arm)
        D.rule9 = { ...D.rule, chest: [0.02, 0, 0], head: [-0.05, 0, 0.05], L: { h: [0.105, 1.085, 0.265], e: [1, -1, -0.3], f: [-0.90, 0.35, 0.15], p: [-0.10, 0.05, -0.99], g: 0.80, ix: 0.75, th: 0.8 }, R: { ...D.rule.R, h: [-0.105, 1.085, 0.265], e: [-1, -1, -0.3] } };
        if (!this.kept) { const l = this.lad = PP.ladder(); l.position.set(FOOT[0], 0, FOOT[1]); s.scene.add(l); this.rung(3); p.pose("ladder9", 0); } else p.put(-3.4, 7.3, PI / 2); this.shots(); this.use(s, null); this.cut(this.kept ? "comes" : "down");
    }
    get camera() { return this.set.camera; }
    show() { this.set.show(); }
    update(dt) { this.step(dt, {}); }
    rung(n) { this.P.put(FOOT[0], FOOT[1] + n * Z - 0.055, 0, n * Y + 0.0125); }
    sign() {
        const own = this.own, k = new Kit(), [x, z] = POLE, I = "#5B6166", [px, py, pz] = SPOT; k.cyl(0.035, 0.035, 2.5, I, x, 1.25, z, { m: "shiny" }, 14); k.cyl(0.09, 0.11, 0.06, I, x, 0.03, z, {}, 14); k.ball(0.045, I, x, 2.51, z, { m: "shiny" }, 10); for (const s of [-1, 1]) k.box(0.10, 0.03, 0.05, "#8A8F96", px, py + s * 0.15, pz - 0.045, { m: "shiny" }); const o = k.build("Pole", { shadow: true }); o.traverse(q => q.geometry && own(q.geometry)); this.street.add(o);
        const W = 1024, H = 560, T9 = own(pic(W, H, (c, w, h) => { const rr = (a, b, u, v, r) => { c.beginPath(); c.roundRect(a, b, u, v, r); }; c.fillStyle = "#1C4A37"; c.fillRect(0, 0, w, h); c.strokeStyle = "#F7F5EE"; c.lineWidth = 12; rr(22, 22, w - 44, h - 44, 44); c.stroke(); c.fillStyle = "#F7F5EE"; c.textAlign = "center"; c.textBaseline = "middle"; const line = (t, y, px_, max) => { c.font = `700 ${px_}px 'Arial Narrow', Arial, sans-serif`; const m = c.measureText(t).width; c.save(); c.translate(w / 2, y); c.scale(Math.min(1, max / m), 1); c.fillText(t, 0, 0); c.restore(); }; line("THIS SPOT IS FOR", h * 0.34, 120, 760); line("PEOPLE WHO COME OVER.", h * 0.66, 120, 880); }));
        const side = own(new THREE.MeshStandardMaterial({ color: "#B9BDC2", roughness: 0.5 })), m = this.plate = new THREE.Mesh(own(new THREE.BoxGeometry(0.96, 0.525, 0.012)), [side, side, side, side, own(new THREE.MeshStandardMaterial({ map: T9, roughness: 0.55 })), side]); m.position.set(...SPOT); m.castShadow = true; this.street.add(m);
    }
    /** the wall by the elevator, and what hangs on it */
    lobby() {
        const s = this.hall = makeSet({ light: "indoor", shadows: false, sky: "#E9DCC6" }), own = x => { s.own(x); return x; }, k = new Kit(); k.box(4, 3, 0.1, "#E8DCC0", 0, 1.5, -0.05); k.box(4, 0.95, 0.03, "#6B4630", 0, 0.475, 0.015); k.box(4, 0.05, 0.05, "#8A6040", 0, 0.97, 0.02); k.box(1.02, 1.14, 0.03, "#8A5A34", 0, 1.62, 0.012); k.box(0.94, 1.06, 0.02, "#C8A272", 0, 1.62, 0.022); const w = k.build("Wall", { shadow: false }); w.traverse(q => q.geometry && own(q.geometry)); s.add(w); const g = papers(own); g.position.set(0, this.kept ? 1.62 : 1.76, 0.036); s.add(g);
        if (!this.kept) {
            /* everybody wrote what they had to say themselves: another pen, another hand, each word */ const HANDS = [["BRING", "#27407a", "700 92px Georgia, serif", -0.05, 170, 104], ["CHAIRS", "#A33A2E", "600 100px Fredoka, sans-serif", 0.04, 500, 96], ["BRING", "#2F6B4A", "italic 700 84px 'Trebuchet MS', sans-serif", 0.05, 130, 238], ["A", "#5a3a30", "700 104px Fredoka, sans-serif", -0.08, 318, 226], ["SPOON", "#6B3F7A", "italic 600 98px Georgia, serif", -0.04, 525, 246]];
            const t = own(pic(700, 330, (x, W, H) => { x.fillStyle = "#FBF7EA"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(60,90,140,.16)"; x.lineWidth = 2; for (let y = 55; y < H; y += 46) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.textAlign = "center"; x.textBaseline = "middle"; for (const [w_, c, f, a, u, v] of HANDS) { x.save(); x.translate(u, v); x.rotate(a); x.fillStyle = c; x.font = f; let q = -x.measureText(w_).width / 2 * 1.02; [...w_].forEach((l, i) => { const d = x.measureText(l).width; x.save(); x.translate(q + d / 2, ((i * 37) % 5 - 2) * 2.2); x.rotate((((i * 53) % 7) - 3) * 0.02); x.fillText(l, 0, 0); x.restore(); q += d * 1.03; }); x.restore(); } }));
            const m = new THREE.Mesh(own(new THREE.PlaneGeometry(0.56, 0.264)), own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }))); m.position.set(0.0, 1.76 - 0.42, 0.066); m.rotation.z = 0.02; s.add(m); const q = new Kit(); q.ball(0.011, "#E0B23A", -0.25, 1.448, 0.072, { m: "shiny" }, 8); q.ball(0.011, "#2E6FA5", 0.24, 1.456, 0.072, { m: "shiny" }, 8); const o = q.build("Pins", { shadow: false }); o.traverse(v => v.geometry && own(v.geometry)); s.add(o);
        }
        s.camera.far = 20;
    }
    shots() {
        const [px, py, pz] = SPOT; this.SHOTS = {
            down: { up: [1.80, 2.05, 13.6, 1.66, 1.42, 7.6, 43], wide: [2.3, 2.1, 13.2, 1.0, 1.72, 7.6, 25], to: { up: [1.72, 2.0, 13.3, 1.64, 1.40, 7.6, 43], wide: [2.1, 2.05, 12.9, 0.95, 1.70, 7.6, 25] }, sec: 5 },
            comes: { up: [1.72, 2.05, 13.6, 1.62, 1.42, 7.6, 43], wide: [1.6, 2.1, 13.2, 0.75, 1.72, 7.6, 25], to: { up: [1.66, 2.0, 13.3, 1.62, 1.40, 7.6, 43], wide: [1.5, 2.05, 12.9, 0.8, 1.72, 7.6, 25] }, sec: 6 },
            plate: { up: [px - 0.25, py - 0.10, pz + 3.1, px - 0.01, py - 0.05, pz, 44], wide: [px - 0.6, py - 0.10, pz + 3.1, px - 0.35, py - 0.02, pz, 19] },
            paper: { up: [0.10, 1.60, 1.75, 0, 1.55, 0, 44], wide: [0.20, 1.58, 1.9, 0, 1.56, 0, 36], to: { up: [0.02, 1.58, 1.62, 0, 1.55, 0, 44], wide: [0.06, 1.57, 1.76, 0, 1.56, 0, 36] }, sec: 3 },
        };
    }
    async plays() {
        const p = this.P, f = p.f, eye = new V3(SPOT[0], SPOT[1], SPOT[2]);
        if (!this.kept) {
            f.look(eye); f.feel("busy"); await this.wait(T.first); f.look(null); for (let n = 3; n > 0; n--) { await this.Z.over(T.down / 3 * 0.8, k => this.rung(n - soft(k))); tone(300 - n * 20, 0.05, "triangle", 0.05, 220); await this.wait(T.down / 3 * 0.2); } p.pose("stand", 0.25); await p.go([[1.62, 6.95], SHE], 1.35, 1.30);
        } else { f.feel("level"); await p.go([[SHE[0] - 0.9, SHE[1]], SHE], 1.7, 1.30); }
        f.look(eye); f.holds({ rule: true }); p.pose("rule9", 0.25); f.feel("aim"); noise(0.03, 0.03, 2400); await this.wait(T.aim);
        if (this.kept) { p.pose("stand", 0.35); f.feel("content"); await this.wait(0.45); f.look(new V3(-0.6, 33, 0)); f.feel("think"); await this.wait(T.up); f.look(null); f.holds({ rule: false }); f.feel("level"); this.cut("plate"); p.go([[4.4, 7.2]], 1.3); }
        else { f.feel("content"); f.holds({ rule: false }); p.pose("stand", 0.3); f.look(null); await this.wait(T.nod); this.cut("plate"); p.go([[-2.4, 7.0]], 1.3); }
        await this.wait(T.plate); this.use(this.hall, null); this.set.show(); this.cut("paper"); this.lens(0); await this.wait(T.lobby);
    }
    /** (not free(): that word is Scene's, whether she may walk) */
    drops() { if (this.gone) return; if (this.lad) this.lad.removeFromParent(); this.free_(); if (this.front.cars) this.front.cars.geometry.dispose(); this.hall.dispose(); this.street.dispose(); }
}
