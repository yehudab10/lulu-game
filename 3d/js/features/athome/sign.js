// features/athome/sign.js — 1.12 THE SIGN (chapter 1, docs/next/home/key.md): storymode.html?storymode=1&athome=sign
// Clink. Clink. Clink. Somebody's ladder leans on the lamppost right beside the pink car. Lulu comes down in slippers, the ladle still in her hand. He tightens the last screw, folds the ladder up and goes. NO STOPPING. She looks at it, and at her car.
// Nobody has to do anything here. The end card has one sentence, and only when it's true (fivemin/flat.js › card).
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ctx } from "../../core/ctx.js";
import { SKINS } from "../../car.js";
import { ensureModels } from "../../models.js";
import { Kit } from "../decor/props.js";
import * as PP from "../fivemin/people.js";
import * as NB from "../fivemin/neighbors.js";
import * as FLAT from "../fivemin/flat.js";
import { SCREW } from "../fivemin/signman.js";
import { Scene, V3, PI, lerp, soft } from "./walkin.js";
import { Front, H, pic } from "./front.js";
import { Evening, blue } from "./outside.js";
import { ladle } from "./imaspot.js";
import { dark } from "./closes.js";
import { tone, noise } from "./sound.js";
/** The lamppost at the curb, the ladder's foot before it, the sign's middle (it hangs on the post by a band, the screw at its upper edge), and where she stops */
export const POST = [2.05, 7.95], FOOT = [2.05, 7.25], PLATE = [FOOT[0] + SCREW[0] + 0.02, SCREW[1] - 0.25, FOOT[1] + SCREW[2] + 0.015], SHE = [0.70, 5.30], LAST = [0.72, 6.55];
export async function open(o = {}) { await Promise.all([PP.ready("lulu", "signman"), ensureModels(["lulu"])]); return new Sign(o); }

export class Sign extends Scene {
    constructor(o) {
        super(o); const s = this.street = makeSet({ light: "night", shadows: gfx.T.shadows }), own = this.own = x => { s.own(x); return x; }; s.camera.far = 400; blue(s, 1.1); s.sun.position.set(-7, 16, -3); s.sun.target.position.set(1.5, 0, 6); s.sun.target.updateMatrixWorld(); Object.assign(s.sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); s.sun.shadow.camera.updateProjectionMatrix();
        const F = this.front = new Front(own, s, { low: gfx.tier === "low" }), E = this.evening = new Evening(F); E.on(); F.opens(0); if (F.pink) { const sk = SKINS[(ctx.car && ctx.car.skinKey) || "pink"] || SKINS.pink; F.pink.traverse(q => { if (!q.isMesh) return; q.castShadow = true; const k = { Body: "body", BodyLight: "light", BodyDark: "dark" }[q.material.name]; if (k) { q.material = own(q.material.clone()); q.material.color.set(sk[k]); } }); }
        this.post(); const l = this.light = new THREE.PointLight("#FFD9A0", 26, 13, 1.5); l.position.set(POST[0] - 0.1, 5.7, POST[1] + 0.5); const d = new THREE.PointLight("#FFCE8C", 9, 8, 1.5); d.position.set(0, 2.7, 2.6); s.scene.add(l, d);
        this.L = this.person("lulu", NB.lulu(), s); this.M = this.person("signman", PP.signman(), s); for (const p of this.folk) p.f.obj.traverse(q => { if (q.isMesh) q.castShadow = true; }); this.lad = PP.ladder(); this.lad.position.set(FOOT[0], 0, FOOT[1]); s.scene.add(this.lad); const M = this.M.f; M.atop(this.lad); this.M.pose("work", 0); M.feel("works"); M.onTurn = () => this.clink(); M.onClack = () => { noise(0.05, 0.3, 1600); tone(420, 0.12, "triangle", 0.12, 260); }; this.M.steps = () => noise(0.05, 0.07, 480);
        this.shoes(); this.spoon = ladle(own); s.scene.add(this.spoon); this.L.put(0.10, 0.75, 0); this.L.f.obj.visible = false; this.L.steps = () => { noise(0.07, 0.075, 380); noise(0.04, 0.03, 1100, 0.05); };          // (slip, slap)
        this.shots(); this.use(s, null); this.go(() => this.plays());
    }
    clink() { tone(2100, 0.10, "triangle", 0.10, 1900); tone(3150, 0.22, "sine", 0.05); noise(0.02, 0.14, 3200); }
    /** the lamppost, and what's on it */
    post() {
        const own = this.own, k = new Kit(), [x, z] = POST, I = "#2E3236"; k.cyl(0.07, 0.10, 6.2, I, x, 3.1, z); k.cyl(0.15, 0.18, 0.5, I, x, 0.25, z); k.box(0.1, 0.1, 1.5, I, x, 6.2, z + 0.7); k.ball(0.24, "#FFE9B8", x, 6.05, z + 1.4, { m: "glow" }); for (const s of [-1, 1]) k.cyl(0.098, 0.098, 0.035, "#8A8F96", x, PLATE[1] + s * 0.20, z, { m: "shiny" }, 16); for (const s of [-1, 1]) k.box(x - PLATE[0], 0.03, 0.025, "#8A8F96", (x + PLATE[0]) / 2, PLATE[1] + s * 0.20, (z + PLATE[2]) / 2 + 0.03, { m: "shiny" }); const q = k.build("Post", { shadow: true }); q.traverse(o => { if (o.geometry) own(o.geometry); }); this.street.add(q);
        const T = own(pic(512, 720, (c, w, h) => { const rr = (a, b, u, v, r) => { c.beginPath(); c.moveTo(a + r, b); c.arcTo(a + u, b, a + u, b + v, r); c.arcTo(a + u, b + v, a, b + v, r); c.arcTo(a, b + v, a, b, r); c.arcTo(a, b, a + u, b, r); c.closePath(); }; c.fillStyle = "#F7F5EE"; c.fillRect(0, 0, w, h); c.strokeStyle = "#C4242B"; c.lineWidth = 16; rr(22, 22, w - 44, h - 44, 34); c.stroke(); c.fillStyle = "#C4242B"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 168px 'Arial Narrow', Arial, sans-serif"; c.fillText("NO", w / 2, 170); c.font = "700 96px 'Arial Narrow', Arial, sans-serif"; c.save(); c.translate(w / 2, 325); c.scale(Math.min(1, 410 / c.measureText("STOPPING").width), 1.15); c.fillText("STOPPING", 0, 0); c.restore(); c.fillRect(70, 430, w - 140, 6); c.font = "700 37px 'Arial Narrow', Arial, sans-serif"; ["BY ORDER OF THE", "COMMISSIONER", "OF PARKING"].forEach((l, i) => c.fillText(l, w / 2, 492 + i * 56)); }));
        const m = this.plate = new THREE.Mesh(own(new THREE.BoxGeometry(0.50, 0.70, 0.012)), [0, 1, 2, 3, 4].map(() => own(new THREE.MeshStandardMaterial({ color: "#B9BDC2", roughness: 0.5 }))).concat(own(new THREE.MeshStandardMaterial({ map: T, roughness: 0.55, emissive: "#ffffff", emissiveMap: T, emissiveIntensity: 0.26 })))); m.position.set(...PLATE); m.castShadow = true; this.street.add(m); this.askew = 0.09; m.rotation.z = this.askew;
    }
    /** slippers: big, soft, pink, and each with a pompon */
    shoes() { const f = this.L.f, own = this.own; f.barefoot(true); f.pose("stand", 0); f.update(0, {}); f.obj.updateWorldMatrix(true, true); for (const n of ["footL", "footR"]) { const b = f.B[n], k = new Kit(), p = b.getWorldPosition(new V3()); f.obj.worldToLocal(p); k.ball(0.066, "#F29AB8", 0, 0.036, 0.055, { sy: 0.62, sz: 1.55 }, 12); k.box(0.10, 0.022, 0.215, "#C96F92", 0, 0.012, 0.030); k.ball(0.034, "#FFF3F7", 0, 0.082, 0.095, {}, 8); const q = k.build("Slipper", { shadow: true }); q.traverse(o => { if (o.geometry) own(o.geometry); }); q.position.set(p.x, 0, p.z); f.obj.add(q); q.updateMatrixWorld(true); b.attach(q); } }
    shots() {
        const [px, py, pz] = PLATE; this.SHOTS = {
            works: { up: [3.55, 1.30, 4.0, 1.70, 1.80, 7.6, 54], wide: [3.9, 1.35, 3.9, 1.05, 1.62, 7.8, 42], to: { up: [3.35, 1.38, 4.3, 1.75, 1.90, 7.6, 52], wide: [3.7, 1.4, 4.1, 1.15, 1.68, 7.8, 41] }, sec: 5 },
            comes: { up: [1.35, 1.45, 7.9, 0.30, 1.22, 1.6, 44], wide: [1.7, 1.40, 7.9, 0.10, 1.35, 1.6, 34], about: ["L"] },
            she: { up: [1.30, 1.62, 8.15, 0.66, 1.24, 5.2, 46], wide: [1.30, 1.60, 8.0, 0.45, 1.42, 5.2, 36], about: ["L"] },
            he: { up: [1.34, 1.55, 4.95, 1.90, 2.18, 7.3, 46], wide: [1.30, 1.55, 4.85, 1.72, 2.12, 7.3, 36], about: ["M"] },
            down: { up: [3.15, 1.45, 2.9, 1.55, 1.38, 7.3, 54], wide: [3.7, 1.45, 3.1, 1.15, 1.42, 7.4, 42] },
            plate: { up: [px - 0.10, py - 0.18, pz - 1.75, px, py - 0.01, pz, 34], wide: [px - 0.10, py - 0.14, pz - 1.60, px, py, pz, 30] },
            both: { up: [1.62, 1.30, 3.20, 1.04, 1.50, 8.0, 60], wide: [2.75, 1.25, 3.0, 0.65, 1.42, 8.0, 44], to: { up: [1.66, 1.34, 3.05, 1.04, 1.46, 8.0, 60], wide: [2.80, 1.3, 2.8, 0.65, 1.40, 8.0, 44] }, sec: 7 },
        };
    }
    async plays() {
        const { L, M } = this, eye = new V3(PLATE[0], PLATE[1], PLATE[2]), car = new V3(0.2, 0.7, 10.2); this.cut("works"); await this.wait(3.7);
        this.cut("comes"); L.f.obj.visible = true; L.f.feel("surprised"); L.f.look(M.f.B.head); const there = L.go([[0.25, 2.6], SHE], 1.55, Math.atan2(FOOT[0] - SHE[0], FOOT[1] - SHE[1])); await this.when(() => L.z > 4.3, 6);
        this.cut("she"); L.f.feel("smile"); this.waves = 1; await there; const a = this.say("iliveupthere"); await this.wait(0.25); M.pose("over", 0.5); M.f.look(L.f.B.head); await a; this.waves = 0;
        this.cut("he"); M.f.feel("congrats"); await this.wait(0.35); await this.say("congrats"); await this.wait(0.35);
        // the last screw: now it hangs straight. And down
        M.f.look(null); M.f.feel("works"); M.pose("work", 0.4); await this.Z.over(1.3, k => { this.askew = 0.09 * (1 - soft(k)); }); this.cut("down"); L.f.feel("calm"); M.f.look(null); await M.f.down(1.5); await M.f.folds(1.9); const o = M.f.obj; M.put(o.position.x, o.position.z, o.rotation.y); M.pose("stand", 0.2); M.f.feel("calm"); const off = M.go([[3.3, 5.9], [11, 5.4]], 1.35); await this.wait(0.9);
        this.cut("plate"); L.f.look(eye); L.go([LAST], 0.9, Math.atan2(PLATE[0] - LAST[0], PLATE[2] - LAST[1])); await this.wait(2.7);
        this.cut("both"); L.f.feel("doubt"); L.turn = Math.atan2(PLATE[0] - L.x, PLATE[2] - L.z); await this.wait(1.7); L.f.look(car); L.turn = Math.atan2(car.x - L.x, car.z - L.z); await this.wait(1.6); L.f.look(eye); await this.wait(1.0); L.f.look(car); void off; await this.wait(2.4);
        await this.Z.over(1.2, k => dark(k)); if (FLAT.card()) { this.card(); FLAT.said(); this.told = true; await this.wait(4.2); if (this.el) this.el.style.opacity = 0; await this.wait(0.8); } this.done = true; if (this.o.then) this.o.then(this);
    }
    card() { const e = this.el = document.createElement("div"); e.id = "ahEnd"; e.textContent = "The apartment is yours in the regular game, too."; e.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 12vw;z-index:28;pointer-events:none;color:#fdf6e6;font:600 24px/1.45 Fredoka,system-ui,sans-serif;text-wrap:balance;opacity:0;transition:opacity .7s"; document.body.appendChild(e); requestAnimationFrame(() => requestAnimationFrame(() => { e.style.opacity = 1; })); }
    every() { this.plate.rotation.z = this.askew + 0.01 * Math.sin(this.t * 21) * (this.M.f.cur.name === "work" ? 1 : 0); }
    /** the ladle, wherever her right hand is; while she calls up to him it's in the air */
    late(dt) {
        const f = this.L.f, o = f.obj, B = f.B.handR; if (!o.visible) { this.spoon.visible = false; return; } this.spoon.visible = true; this.wv = (this.wv || 0) + ((this.waves || 0) - (this.wv || 0)) * (1 - Math.exp(-dt * 8)); const w = this.wv, sw = Math.sin(this.t * 9) * 0.05 * w; o.updateWorldMatrix(true, false); const p = o.localToWorld(new V3(-0.20 - 0.10 * w + sw, lerp(1.02, 1.52, w), lerp(0.24, 0.20, w))); this.L.hand = { x: p.x, y: p.y, z: p.z, w: 1, left: false };
        B.updateWorldMatrix(true, false); const h = B.getWorldPosition(new V3()), d = new V3(-0.15 + sw * 4, lerp(0.75, 1, w), lerp(0.65, 0.25, w)).normalize().applyQuaternion(o.quaternion); this.spoon.quaternion.setFromUnitVectors(new V3(0, -1, 0), d); this.spoon.position.copy(h).addScaledVector(d, 0.20);
    }
    away() { dark(0); if (this.el) this.el.remove(); if (this.M.f.has) this.M.f.takes(null); this.lad.removeFromParent(); this.street.dispose(); }
}
void H; void PI;
