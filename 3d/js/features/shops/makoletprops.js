// features/shops/makoletprops.js — 🧊🍬 THE MAKOLET'S FRONT: a chest freezer + a gumball machine on the pavement beside its
// counter (ci/roomprops — the owner: "if there's any items or props that Lulu could use but aren't usable in any way — make
// them usable with animation"). The makolet has no room — its counter is out on the street (counter.js) — so these are
// OUTDOOR props on ci/useit's foot-spot rule (`addUse` / `useAt`: one ✋ for the nearest thing she faces; the makolet's
// counter and every door still win) and the shared KINDS table (features/usables: "open", "buy").
//   🧊 the freezer — ✋ an ice pop · 1 coin: the lid swings up, she reaches in, the lid drops; no heal, nothing pays.
//   🍬 the gumball machine — ✋ a gumball · 1 coin: the knob turns, she chews.
// The coin goes quietly (her one line says "*clink* 1 💰" through the shared speech budget — no toast). Each prop is ONE
// merged mesh (vertex colours; the freezer's lid a second) built when she's in a town with a makolet and drawn only within
// VIS m of her. Others see her reach (foot's pose 12).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, addActor } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { tween } from "../../core/tween.js";
import { addUse, useAt, facing, footF } from "../useit/index.js";
import { solidProps, along } from "../town/props.js";

const VIS = 45, REACH = 1.6, COIN = 1;
const M = { key: "", g: null, lid: null, freezer: null, gumball: null, actor: null };
const solid = solidProps();        // (she walks round the freezer, never through it)
const pick = a => a[Math.floor(Math.random() * a.length)];

/** A box / cylinder with one colour, placed — for merging. */
function part(geo, color, x, y, z, ry = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(k)) g.deleteAttribute(k);
    return g;
}
const MAT = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 });

function build(sp) {
    const g = new THREE.Group();
    g.name = "makoletProps";
    // (in = toward the shop, from the town's own building centre (spot cx / cz) — whichever way the spot's n points; the
    //  props stand either side of the counter at its keeper's depth, facing out; she stands on the pavement in front)
    const k = (sp.cx != null ? (sp.cx - sp.x) * sp.nx + (sp.cz - sp.z) * sp.nz : -1) > 0 ? 1 : -1, ix = sp.nx * k, iz = sp.nz * k;
    const h = Math.atan2(-ix, -iz);
    // 🧊 the freezer: against the front wall, to the right of the counter
    const fx = sp.x + sp.ux * 2.4 + ix * 1.3, fz = sp.z + sp.uz * 2.4 + iz * 1.3;
    const body = mergeGeometries([
        part(new THREE.BoxGeometry(1.2, 0.8, 0.7), "#ECEFF1", 0, 0.4, 0),
        part(new THREE.BoxGeometry(1.0, 0.18, 0.02), "#1E88E5", 0, 0.55, 0.36),          // (its ICE POPS band)
        part(new THREE.BoxGeometry(1.24, 0.06, 0.74), "#B0BEC5", 0, 0.03, 0),
    ]);
    const fr = new THREE.Mesh(body, MAT()); fr.position.set(fx, 0, fz); fr.rotation.y = h; g.add(fr);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.8, -0.35); fr.add(hinge);
    const lid = new THREE.Mesh(mergeGeometries([part(new THREE.BoxGeometry(1.22, 0.06, 0.72), "#CFE8F2", 0, 0.03, 0.36)]), MAT()); hinge.add(lid);
    // 🍬 the gumball machine: to the left of the counter
    const gx = sp.x - sp.ux * 2.1 + ix * 1.3, gz = sp.z - sp.uz * 2.1 + iz * 1.3;
    const gm = mergeGeometries([
        part(new THREE.CylinderGeometry(0.06, 0.14, 0.75, 10), "#C62828", 0, 0.38, 0),
        part(new THREE.BoxGeometry(0.3, 0.22, 0.3), "#C62828", 0, 0.86, 0),
        part(new THREE.SphereGeometry(0.19, 14, 10), "#B3E5FC", 0, 1.15, 0),
        part(new THREE.SphereGeometry(0.05, 8, 6), "#EC407A", 0.06, 1.1, 0.05), part(new THREE.SphereGeometry(0.05, 8, 6), "#FFEE58", -0.07, 1.12, 0.02),
        part(new THREE.SphereGeometry(0.05, 8, 6), "#66BB6A", 0.0, 1.2, -0.07), part(new THREE.SphereGeometry(0.05, 8, 6), "#42A5F5", -0.02, 1.07, -0.08),
        part(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), "#C62828", 0, 1.35, 0),
    ]);
    const gb = new THREE.Mesh(gm, MAT()); gb.position.set(gx, 0, gz); gb.rotation.y = h; g.add(gb);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 8), new THREE.MeshStandardMaterial({ color: "#B0BEC5", metalness: 0.7, roughness: 0.3 }));
    knob.rotation.x = Math.PI / 2; knob.position.set(0, 0.86, 0.17); gb.add(knob);
    // where she stands: on the pavement in front of each, facing it
    M.freezer = { x: fx - ix * 1.0, z: fz - iz * 1.0, px: fx, pz: fz };
    M.gumball = { x: gx - ix * 0.75, z: gz - iz * 0.75, px: gx, pz: gz };
    M.g = g; M.hinge = hinge; M.knob = knob;
    M.solid = [...along(fx, fz, sp.ux, sp.uz, 1.2, 0.34), [gx, gz, 0.16]];
    return g;
}
function clear() { if (M.g) { M.g.removeFromParent(); M.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); } solid.clear(); M.g = null; M.key = ""; M.freezer = M.gumball = null; }

function tick() {
    const T = ctx.town, sp = T && T.active && T.spot ? T.spot("makolet") : null;
    if (!sp || !ctx.scene) { if (M.g) clear(); return true; }
    const key = `${T.id}:${sp.x.toFixed(1)}:${sp.z.toFixed(1)}`;
    if (key !== M.key) { clear(); M.key = key; ctx.scene.add(build(sp)); }
    solid.set(key, M.solid);
    const her = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    M.g.visible = !!her && Math.hypot(her.x - sp.x, her.z - sp.z) < VIS;
    return true;
}
on("town:enter", () => { if (!M.actor || !ctx.actors.includes(M.actor)) M.actor = addActor({ foot: true, update: () => { try { return tick(); } catch (e) { console.error("[makolet props]", e); return true; } } }); });
on("town:leave", clear);

// ── the ✋ (ci/useit's foot spots: the nearest thing she faces; the counter + doors still win) ──
const near = c => { const P = ctx.foot && ctx.foot.pos; return !!(c && P && M.g && M.g.visible && Math.hypot(c.x - P.x, c.z - P.z) < REACH && facing(c.px, c.pz)); };
const say = t => { const F = footF(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, t, 2.6); };
const anim = (o, props, opt) => (ctx.anim && ctx.anim.to ? ctx.anim.to(o, props, opt) : tween(o, props, opt));

addUse({ id: "makoletFreezer", short: "ICE POP", r: REACH, label: () => `🧊 An ice pop · ${COIN} 💰`, find: () => (near(M.freezer) ? M.freezer : null),
    act: c => {
        if (!wallet.spend(COIN)) { say("*peers into the freezer* …no coin. The ice pops stay frozen. Like her bank account."); return; }
        useAt(c, { g: "reach", kind: "open", at: 0.35, dur: 1.6,
            beat: (t) => { if (M.hinge && t < 0.1) anim(M.hinge, { "rotation.x": -1.15 }, { dur: 0.35, ease: "back", key: "lid" }); },
            end: () => { if (M.hinge) anim(M.hinge, { "rotation.x": 0 }, { dur: 0.3, ease: "out", key: "lid" }); say(pick([`*clink* A blue raspberry ice pop. Her tongue is a crime scene.`, `*clink* The ice pop is frozen to the wrapper. Classic.`, `*clink* *slurp* Summer, on a stick.`])); } });
    } });
addUse({ id: "makoletGumball", short: "GUMBALL", r: REACH, label: () => `🍬 A gumball · ${COIN} 💰`, find: () => (near(M.gumball) ? M.gumball : null),
    act: c => {
        if (!wallet.spend(COIN)) { say("*pats her pockets* …not even one coin. The gumballs judge her."); return; }
        useAt(c, { g: "reach", kind: "buy", at: 0.3, dur: 1.4,
            beat: (t) => { if (M.knob && t < 0.1) anim(M.knob, { "rotation.y": M.knob.rotation.y + Math.PI }, { dur: 0.45, ease: "inOut", key: "knob" }); },
            end: () => say(pick([`*clink* *chomp* It tastes like 1987.`, `*clink* A green one. Lime? Mint? A mystery.`])) });
    } });

export const makoletPropsDebug = { M, tick };
