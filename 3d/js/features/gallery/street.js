// features/gallery/street.js — 💡 THE WINDOW IS ALWAYS LIT: one bright plane behind the potato (one draw, only while she is near), day and night; on Shabbos it is on a
// timer, low. Whoever passes stops and looks at the potato: the town's own crowd does the walking, a line is said now and then.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { sayAt } from "../world/places.js";
import { SPOT } from "./data.js";
import { artOn } from "./own.js";
export const W = { m: null, said: 40, err: null };
const LINES = ["Is it for sale?", "My mother makes those.", "It's about loneliness. All potatoes are about loneliness.", "Twenty-eight thousand? For THAT? …Is it organic?", "I come here on my lunch. I look at my lunch."];
const drop = () => { if (!W.m) return; W.m.removeFromParent(); W.m.geometry.dispose(); W.m.material.map.dispose(); W.m.material.dispose(); W.m = null; };
let t = 0, n = 0;
hook("hud", dt => {
    if ((t -= dt || 0.016) > 0) return; t = 0.5; try {
        const s = artOn() && ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot(SPOT) : null, F = ctx.foot && ctx.foot.active && ctx.foot.pos, c = ctx.camera && ctx.camera.position; if (!s || !c || Math.hypot(c.x - s.cx, c.z - s.cz) > 170) return drop(); const holy = ctx.art.debug.shut() === "holy";
        if (!W.m) { const q = document.createElement("canvas"); q.width = 128; q.height = 50; const g = q.getContext("2d"), a = g.createRadialGradient(64, 12, 4, 64, 24, 74); a.addColorStop(0, "#FFFDF4"); a.addColorStop(0.5, "#FBF1DC"); a.addColorStop(1, "#E4D6BC"); g.fillStyle = a; g.fillRect(0, 0, 128, 50); const tx = new THREE.CanvasTexture(q); tx.colorSpace = THREE.SRGBColorSpace; W.m = new THREE.Mesh(new THREE.PlaneGeometry(10.95, 4.28), new THREE.MeshBasicMaterial({ map: tx })); W.m.name = "NuWindow"; const h = Math.atan2(s.nx, s.nz); W.m.rotation.y = h; W.m.position.set(s.cx + s.nx * 4.06 - Math.cos(h) * 1.9, 2.87, s.cz + s.nz * 4.06 + Math.sin(h) * 1.9); ctx.scene.add(W.m); }
        W.m.material.color.setScalar(holy ? 0.55 : 1); if (F && Math.hypot(F.x - s.x, F.z - s.z) < 11 && !holy && !ctx.dialogOpen && (W.said -= 0.5) < 0) { W.said = 55; const o = new THREE.Object3D(); o.position.set(s.x + s.nx * 1.2 - s.ux * 7, 0.1, s.z + s.nz * 1.2 - s.uz * 7); ctx.scene.add(o); sayAt(LINES[n++ % LINES.length], o, { y: 2 }); setTimeout(() => o.removeFromParent(), 5000); }
    } catch (e) { if (!W.err) { W.err = String(e && e.stack || e); console.error("[gallery] window", e); } }
});
