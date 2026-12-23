// features/yacht/family.js — 🍲 the family comes for dinner on board (Ima brings her own food), and the after-party when it's a party night
// (features/highlife). Hooks into the room (room.js › HERE.hooks); people sit at the table for eight.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { ensureModels } from "../../models.js";
import { FAM } from "./data.js";
import { HERE, TB, chair } from "./room.js";
import { S, shut, note, pick } from "./index.js";
import * as SND from "./sound.js";

export const FM = { on: false, force: {} };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
HERE.hooks.push({ build(rt) {
    if (!rt.data.own || S.crewGone) return;
    if (!shut()) rt.hot({ id: "yFamily", x: TB.x - 2.5, z: TB.z, r: 1.1, label: FAM.label, enabled: () => !FM.on && !rt.byId.hlShades, action: r => dinner(r) });
    try { const P = ctx.highlife && ctx.highlife.party; if (P && !shut() && ((ctx.atmos && ctx.atmos.night) || 0) > 0.3 && P.due()) { P.start(rt, { x: 0.2, z: -4.6 }); rt.data.quiet = true; emit("yacht:party", {}); } } catch (e) { console.warn("[yacht] party", e); }
} });
/** One steady picture of the whole table while they talk (nothing in front of it fades away). */
const _f = new THREE.Vector3(), _l = new THREE.Vector3(), _at = new THREE.Vector3();
function lens(rt, dt, snap) {
    const c = rt.set.camera, tall = c.aspect < 1, t = rt.data.t; _f.set(tall ? -2.7 : -2.75, tall ? 2.2 : 1.72, tall ? -3.7 : -2.75 + Math.sin(t * 0.13) * 0.25); _l.set(tall ? 0.1 : 0.35, tall ? 0.55 : 0.62, -0.5); const k = snap || !rt.data.lensOn ? 1 : 1 - Math.exp(-dt * 2); rt.data.lensOn = true;
    c.position.lerp(_f, k); if (k === 1) _at.copy(_l); else _at.lerp(_l, k); c.lookAt(_at); const fov = tall ? 74 : 54; if (Math.abs(c.fov - fov) > 0.1) { c.fov += (fov - c.fov) * k; c.updateProjectionMatrix(); } return true;
}
/** What's on the table: Ima's whole cooler. */
function spread(rt) {
    const g = new THREE.Group(), add = (geo, c, x, y, z) => { const m = new THREE.Mesh(rt.own(geo), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }))); m.position.set(TB.x + x, 0.785 + y, TB.z + z); g.add(m); };
    add(new THREE.BoxGeometry(0.62, 0.36, 0.36), "#1E88E5", 1.5, 0.18, 0); add(new THREE.BoxGeometry(0.64, 0.07, 0.38), "#FFFFFF", 1.5, 0.4, 0); add(new THREE.CylinderGeometry(0.17, 0.15, 0.18, 18), "#C62828", 0.1, 0.09, 0); add(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 18), "#E0A030", 0.1, 0.185, 0); add(new THREE.BoxGeometry(0.42, 0.1, 0.28), "#D9A35B", -0.6, 0.05, 0.02); for (let k = 0; k < 5; k++) add(new THREE.BoxGeometry(0.16, 0.07, 0.12), ["#A5D6A7", "#FFE082", "#EF9A9A"][k % 3], 0.75 + (k % 2) * 0.2, 0.035 + Math.floor(k / 2) * 0.072, (k % 3 - 1) * 0.02);
    for (const i of [1, 2, 5, 6]) { const c = chair(i); add(new THREE.CylinderGeometry(0.13, 0.09, 0.02, 18), "#FAFAFA", c.x - TB.x, 0.01, (c.z - TB.z) * 0.42); add(new THREE.SphereGeometry(0.05, 8, 6), "#C98B4B", c.x - TB.x - 0.03, 0.045, (c.z - TB.z) * 0.42); add(new THREE.SphereGeometry(0.035, 7, 5), "#7CB342", c.x - TB.x + 0.05, 0.035, (c.z - TB.z) * 0.42); }
    rt.add(g); return g;
}
export async function dinner(rt) {
    if (FM.on) return; if (S.fam === today() && !FM.force.again) { await rt.say("Lulu", FAM.again, { emoji: "🚇" }); return; }
    FM.on = true; let food = null; const ids = Object.keys(FAM.who);
    try {
        await ensureModels(ids.map(k => FAM.who[k][1])); if (rt.disposed) return; S.fam = today(); saveSoon(); if (ctx.highlife && ctx.highlife.tab) ctx.highlife.tab(FAM.tab, FAM.cost);
        for (const k of ids) { const c = chair(FAM.seats[k]), [name, key] = FAM.who[k]; rt.person("y_" + k, key, { x: c.x, z: c.z, ry: c.ry }, { name, pose: { sit: true }, y: k === "dina" ? 0.22 : 0, collide: false, faceLulu: false }); }
        food = spread(rt); { const c = chair(5), L = rt.lulu.obj; rt.vel.set(0, 0, 0); L.position.set(c.x, 0.04, c.z); L.rotation.y = c.ry; rt.luluPose = { sit: true }; } rt.data.lensOn = false; rt.camFn = lens; SND.creak(); let ch = 0;
        for (const [who, text, rows] of FAM.beats) {
            if (rt.disposed) return; const m = /^([a-z]+)([0-3])$/.exec(who); if (m && +m[2] !== ch) continue; const id = m ? m[1] : who, W = FAM.who[id];
            if (rows) { const i = await rt.choose("", text, rows, { emoji: "🍲", color: "#6D4C41" }); ch = (/cooler/.test(text) ? 0 : 2) + Math.max(0, i); } else await rt.say(W ? W[0] : "", text, W ? { emoji: W[2], color: "#6D4C41", person: rt.byId["y_" + id] } : { emoji: "🍲", color: "#6D4C41" });
        }
        if (rt.disposed) return; if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { mins: 90, from: "Ima's cooler" }); S.dinners = (S.dinners | 0) + 1; saveSoon(); note("dinner"); emit("yacht:dinner", { n: S.dinners }); emit("stat", { id: "yachtDinners", n: 1 });
        await rt.wait(0.2); if (!rt.disposed) rt.bubble(pick(FAM.after), rt.lulu.obj, 3.4);
    } finally {
        FM.on = false; if (!rt.disposed) { rt.camFn = null; rt.luluPose = null; rt.lulu.obj.position.set(TB.x - 2.5, 0, TB.z); if (food) food.removeFromParent(); for (const k of ids) { const p = rt.byId["y_" + k]; if (!p) continue; p.p.obj.removeFromParent(); const i = rt.people ? rt.people.indexOf(p) : -1; if (i >= 0) rt.people.splice(i, 1); delete rt.byId["y_" + k]; } }
    }
}
Object.assign(ctx.yacht.debug, { FM, familyDinner: dinner });
