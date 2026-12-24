// features/useit — 🚦 PUSH TO WALK: a crosswalk button on two corners of every crossing where an avenue (two lanes or
// more) meets another street, in both towns (code-built, instanced: a post + a yellow box). ✋ PUSH → three beeps, the
// little sign on the post shows the orange hand (WAIT), then the walking man (WALK). The traffic doesn't care — it never
// did (the joke everybody in Midwood already knows). Free; the first push is an earn "first". None in a town where nobody
// drives (its data's `noStops`: Jerusalem, Tel Aviv, Coney Island) — there is nothing to wait for.
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { PL, toWorld } from "../town/plan.js";
import { addUse, facing, useAt, cue } from "./index.js";

const LPUSH = ["The button's a placebo. Everybody knows. I push it anyway.", "Push. Wait. Push again. Faster that way.", "WALK! …nobody stopped. Classic.", "I pressed it. My part is done."];
const X = { town: null, list: [], post: null, box: null, sign: null, signT: 0 };
let geo = null, mats = null;

/** The buttons for the town she's in: two corners (diagonally opposite) of each avenue crossing → world. */
function plan() {
    const out = [];
    if (ctx.town.def && ctx.town.def.noStops) return out;
    for (const n of PL.NODES || []) {
        if (n.circle) continue;
        const a = PL.STREETS[n.ns], b = PL.STREETS[n.ew];
        if (!a || !b || a.axis !== "ns" || b.axis !== "ew" || Math.max(a.lanes || 1, b.lanes || 1) < 2) continue;
        for (const [sx, sz] of [[1, 1], [-1, -1]]) {
            const lx = n.x + sx * (a.outer + 0.5), lz = n.z + sz * (b.outer + 0.5);
            const p = toWorld(lx, lz, {}), q = toWorld(lx - sx, lz - sz, {});      // (it faces the crossing)
            out.push({ x: p.x, z: p.z, fx: q.x - p.x, fz: q.z - p.z, i: out.length });
        }
    }
    return out;
}
function drop() { for (const o of [X.post, X.box]) if (o) { o.removeFromParent(); o.dispose(); } if (X.sign) X.sign.removeFromParent(); Object.assign(X, { town: null, list: [], post: null, box: null }); }
function ensure() {
    const t = ctx.town && ctx.town.active && ctx.town.id;
    if (!t || !ctx.enabled("useit")) { if (X.town) drop(); return false; }
    if (X.town === t) return true;
    drop();
    X.town = t; X.list = plan();
    if (!X.list.length) return true;
    geo = geo || { post: new THREE.CylinderGeometry(0.04, 0.05, 1.3, 6).translate(0, 0.65, 0), box: new THREE.BoxGeometry(0.16, 0.22, 0.12).translate(0, 1.1, 0.06) };
    mats = mats || { post: new THREE.MeshStandardMaterial({ color: "#5D6D7E", metalness: 0.4, roughness: 0.6 }), box: new THREE.MeshStandardMaterial({ color: "#F4D03F", roughness: 0.5 }) };
    X.post = new THREE.InstancedMesh(geo.post, mats.post, X.list.length);
    X.box = new THREE.InstancedMesh(geo.box, mats.box, X.list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    X.list.forEach((b, j) => { q.setFromAxisAngle(up, Math.atan2(b.fx, b.fz)); m.compose(v.set(b.x, 0, b.z), q, one); X.post.setMatrixAt(j, m); X.box.setMatrixAt(j, m); });
    X.post.name = "useit_xwalk"; ctx.scene.add(X.post, X.box);
    return true;
}
on("town:enter", () => { if (ctx.enabled("useit")) ensure(); });
on("town:leave", drop);

// the little WAIT / WALK sign over the button she pushed (one at a time, made on the first push)
let can = null, tex = null;
function showSign(b, walk) {
    if (!can) { can = document.createElement("canvas"); can.width = can.height = 64; tex = new THREE.CanvasTexture(can); if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace; }
    const g = can.getContext("2d");
    g.fillStyle = "#111"; g.fillRect(0, 0, 64, 64);
    g.font = "42px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(walk ? "🚶" : "✋", 32, 34);
    tex.needsUpdate = true;
    if (!X.sign) { X.sign = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); }
    X.sign.position.set(b.x, 1.62, b.z); X.sign.rotation.set(0, Math.atan2(-b.fx, -b.fz), 0);
    if (!X.sign.parent) ctx.scene.add(X.sign);
}
hook("prerender", dt => { if (X.sign && X.sign.parent && (X.signT -= dt || 0.016) <= 0) X.sign.removeFromParent(); });

function spot() {
    if (!ensure() || !X.list.length) return null;
    const P = ctx.foot.pos;
    let best = null, bd = 1.8;
    for (const b of X.list) {
        const d = Math.hypot(b.x - P.x, b.z - P.z);
        if (d >= bd || !facing(b.x, b.z, 0.2)) continue;
        bd = d; best = b;
    }
    if (!best) return null;
    // (she stands a step out from the post, toward the crossing it faces — her back to the corner)
    const l = Math.hypot(best.fx, best.fz) || 1;
    return { x: best.x + best.fx / l * 0.55, z: best.z + best.fz / l * 0.55, px: best.x, pz: best.z, b: best };
}
addUse({ id: "crosswalk", short: "PUSH", label: "🚦 PUSH TO WALK", find: spot, act(c) {
    let k = 0, walk = false;
    useAt(c, { g: "reach", at: 0.25, dur: 4.2,
        beat(t) {
            if (k < 3 && t > 0.5 + k * 0.25) { k++; cue("click"); if (k === 1) { showSign(c.b, false); X.signT = 99; } }
            if (!walk && t > 3.0) { walk = true; showSign(c.b, true); X.signT = 3; cue("bell"); }
        },
        end(o) {
            if (!walk) X.signT = 0.1;
            if (!o) return;
            if (Math.random() < 0.7 && ctx.foot.say) ctx.foot.say(o, pick(LPUSH), 2.4);
            emit("useit:crosswalk", {});
            if (ctx.earn && ctx.earn.first) ctx.earn.first("crosswalk", "Your first push of a crosswalk button");
        } });
} });

export const crosswalkDebug = { X, ensure, spot, plan };
if (ctx.useit && ctx.useit.debug) ctx.useit.debug.crosswalk = crosswalkDebug;
