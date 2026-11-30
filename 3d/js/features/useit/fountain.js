// features/useit — BATCH 3: 💧 a DRINKING FOUNTAIN on each city hall plaza (code-built, light: four boxes and a cylinder,
// one group per town visit). ✋ TAKE A DRINK: she bends to it, a little arc of water, a line. Nothing pays; the first
// sip is an earn "first". It stands mirror-wise to the mayor's statue (cityhall/models.js: the statue at model
// (12.2, 8.4) → the fountain at (−12.2, 8.6)), clear of the planters and the benches.
import * as THREE from "three";
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { addUse, facing, useAt } from "./index.js";
import { modelPt } from "./town.js";

const AT = { x: -12.2, z: 8.6, stand: 9.45, spoutY: 0.98 };
const LDRINK = ["Ahh. Municipal.", "Tastes like… pennies. Civic pennies.", "Cold! Okay, that's actually good.", "The People's Water. Free. For now."];
const W = { group: null, town: null, stream: null };
let mats = null;
function build(sp) {
    mats = mats || {
        stone: new THREE.MeshStandardMaterial({ color: "#B8B2A6", roughness: 0.9 }),
        steel: new THREE.MeshStandardMaterial({ color: "#9EA7AD", metalness: 0.6, roughness: 0.35 }),
        water: new THREE.MeshStandardMaterial({ color: "#7FD3F7", transparent: true, opacity: 0.75, roughness: 0.1 }),
    };
    const g = new THREE.Group();
    g.name = "useit_fountain";
    const box = (m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    box(mats.stone, 0.62, 0.08, 0.62, 0, 0.04, 0);          // the base
    box(mats.stone, 0.36, 0.82, 0.36, 0, 0.45, 0);          // the pedestal
    box(mats.steel, 0.56, 0.1, 0.46, 0, 0.9, 0.04);         // the bowl
    const sp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.1, 8), mats.steel); sp1.position.set(0, 0.98, 0.12); g.add(sp1);
    // the arc of water (shown while she drinks): a thin bent tube
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 1.02, 0.12), new THREE.Vector3(0, 1.2, 0.2), new THREE.Vector3(0, 0.96, 0.3));
    W.stream = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.012, 5, false).translate(0, -1.02, -0.12), mats.water);
    W.stream.position.set(0, 1.02, 0.12);          // (its pivot at the spout: it grows out of it — ci/animate)
    W.stream.visible = false;
    g.add(W.stream);
    const p = modelPt(sp, AT.x, AT.z);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = sp.rot;          // (its spout faces the street, like the plaza)
    return g;
}
function drop() {
    if (!W.group) return;
    W.group.removeFromParent();
    W.group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    W.group = null; W.town = null; W.stream = null;
}
function ensure() {
    const t = ctx.town && ctx.town.active && ctx.town.spot && ctx.town.id;
    if (!t) { drop(); return null; }
    if (W.group && W.town === t) return W.group;
    drop();
    const sp = ctx.town.spot("cityhall");
    if (!sp || sp.cx == null) return null;
    W.group = build(sp); W.town = t;
    ctx.scene.add(W.group);
    return W.group;
}
on("town:enter", () => { if (ctx.enabled("useit")) ensure(); });
on("town:leave", drop);

function spot() {
    if (!ctx.town || !ctx.town.active || !ensure()) return null;
    const sp = ctx.town.spot("cityhall"), P = ctx.foot.pos;
    const a = modelPt(sp, AT.x, AT.z), w = modelPt(sp, AT.x, AT.stand);
    if (Math.hypot(w.x - P.x, w.z - P.z) > 2.2 || !facing(a.x, a.z, 0.3)) return null;
    return { x: w.x, z: w.z, px: a.x, pz: a.z };
}
addUse({ id: "fountain", short: "DRINK", label: "💧 TAKE A DRINK", find: spot, act(c) {
    let said = false;
    useAt(c, { g: "place", at: 0.25, dur: 2.2, kind: "drink",
        beat(t, o) {
            const F = ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu;
            if (L && t > 0.55 && t < 1.7 && L.acting !== "place") L.act("place", 1.3);          // (bent to it a while)
            // 🎞️ the water arcs out of the spout and falls back (it used to blink on / off): scaled from the spout end
            if (W.stream) { const k = Math.min(1, Math.max(0, (t - 0.5) / 0.18)) * Math.min(1, Math.max(0, (1.75 - t) / 0.18)), e = k * k * (3 - 2 * k);
                W.stream.visible = e > 0.01; W.stream.scale.set(1, 0.3 + 0.7 * e, 0.15 + 0.85 * e); }
            if (!said && t > 1.8) { said = true; if (Math.random() < 0.7) ctx.foot.say(o, pick(LDRINK), 2.2); }
        },
        end(o) {
            if (W.stream) { W.stream.visible = false; W.stream.scale.set(1, 1, 1); }
            if (!o) return;
            emit("useit:drink", {});
            if (ctx.earn && ctx.earn.first) ctx.earn.first("fountain", "Your first sip from the city hall fountain");
        } });
} });

export const fountainDebug = { W, AT, ensure, spot };
