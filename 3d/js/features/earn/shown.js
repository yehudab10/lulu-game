// features/earn/shown.js — 🎭 golden rule 11: her earn business, seen by the players near her (ctx.mp.showMine — on her
// existing update, ≤ 3 things, drawn as harmless puppets within 110 m; since main 1be015ce it goes out on foot too).
//   earn_boxes     the stack of boxes by the truck while she works a makolet / clothes shift
//   earn_boxheld   the box she's carrying in (above her head, as on her own screen)
//   earn_lost      a lost wallet / keys on the pavement she's walking toward
//   earn_valetcar  the guest's car waiting at the ballroom's kerb for her to park
//   earn_rider<n>  the person waving for her ride (rides.js registers those)
// The puppets are tiny code-built meshes put in the shared `models` table at boot — the same names + shapes on every
// screen (a kind nobody registered is never drawn). Nothing to earn for anyone else; the coins stay hers.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { models } from "../../models.js";

const card = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
function boxes(n, y0 = 0) {
    const g = new THREE.Group(), geo = new THREE.BoxGeometry(0.5, 0.36, 0.4), m = card("#C8A46E");
    for (let i = 0; i < n; i++) { const b = new THREE.Mesh(geo, m); b.position.set((i % 2) * 0.55 - 0.27, y0 + 0.18 + Math.floor(i / 2) * 0.37, 0); g.add(b); }
    return g;
}
function lost() {
    const g = new THREE.Group();
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.18), card("#6D4C41")); w.position.y = 0.05; g.add(w);
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshStandardMaterial({ color: "#FFF59D", emissive: "#FFF59D", emissiveIntensity: 0.6 })); s.position.y = 0.32; g.add(s);
    return g;
}
const herPos = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.pos ? ctx.foot.pos : null);
on("boot", () => {
    if (!models.earnBoxes) models.earnBoxes = boxes(4);
    if (!models.earnBoxHeld) { const g = boxes(1); g.children[0].position.set(0, 1.95, 0); models.earnBoxHeld = g; }
    if (!models.earnLost) models.earnLost = lost();
    if (!ctx.mp || !ctx.mp.showMine) return;
    const S = () => ctx.earnShifts && ctx.earnShifts.debug && ctx.earnShifts.debug.SH;
    ctx.mp.showMine("earn_boxes", { model: "earnBoxes", source: () => { const sh = S(), c = sh && sh.cur; return c && c.truck && sh.boxes && sh.boxes.children.length ? [{ x: c.truck.x, z: c.truck.z, h: 0 }] : []; } });
    ctx.mp.showMine("earn_boxheld", { model: "earnBoxHeld", source: () => { const sh = S(), c = sh && sh.cur, p = herPos(); return c && c.carrying && p ? [{ x: p.x, z: p.z, h: 0 }] : []; } });
    ctx.mp.showMine("earn_lost", { model: "earnLost", source: () => { const l = ctx.earnOdd && ctx.earnOdd.lost; return l ? [{ x: l.x, z: l.z, h: 0 }] : []; } });
    ctx.mp.showMine("earn_valetcar", { model: "sedan", source: () => { const v = ctx.earnValet && ctx.earnValet.debug.VA.car; return v ? [{ x: v.x, z: v.z, h: v.h }] : []; } });
});
