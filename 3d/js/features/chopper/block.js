// features/chopper/block.js — 🏘️ WHAT IT DOES TO THE BLOCK: the wind off the blades takes Mr. Blech's papers (he was nearly done), pulls the laundry
// off the line, sets off the cars; the block counts, and one day Mrs. Feldheim stands there with a clipboard. What the noise costs is hers to settle:
// sign it herself, new windows, a seat by the window, or let it ripen until City Hall reads it.
import * as THREE from "three";
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import { Bag } from "../works/parts.js";
import { disposeObj } from "../decor/props.js";
import { buyExtra } from "../garage/buy.js";
import { tone, noise } from "../interiors/fx.js";
import { BLOCK, BLECH, FELDHEIM, L } from "./data.js";

let S = null, T = null; const B = { group: null, papers: [], wash: [], blech: null, feld: null, t: 0, blownAt: -99, done: 0, talking: false, thanked: false };
export const debug = B;
/** Made here for this visit: disposeObj frees only what says it is its own (six shapes a visit stayed on the graphics card for good). */
const own = m => { m.userData.ownGeometry = m.userData.ownMaterial = true; return m; };
/** index.js hands over the save and the site that stands (null: it's gone). */
export function dress(save, site) {
    clear(); S = save; T = site; if (!T || T.kind !== "roof" || !T.hoch) return; const g = B.group = new THREE.Group(); g.name = "HochBlock"; T.group.add(g);
    // his card table at the edge of the yard, and the block's laundry line, up on Hoch's roof (nobody told him: he has never been there)
    const b = new Bag(), [x, z] = BLOCK.table; b.box(1.1, 0.06, 0.8, "#2E7D32", x, 0.72, z); for (const s of [-1, 1]) for (const q of [-1, 1]) b.beam([x + s * 0.48, 0, z + q * 0.33], [x + s * 0.48, 0.7, z + q * 0.33], 0.05, "#8A8F99"); b.box(0.46, 0.05, 0.44, "#6D4C41", x, 0.44, z - 0.85); b.box(0.46, 0.5, 0.05, "#6D4C41", x, 0.72, z - 1.07); for (const s of [-1, 1]) b.beam([x + s * 0.2, 0, z - 0.85], [x + s * 0.2, 0.44, z - 0.85], 0.05, "#5D4037");
    const [ax, az, bx, bz] = BLOCK.line, Y = BLOCK.up; for (const [px, pz] of [[ax, az], [bx, bz]]) b.beam([px, Y, pz], [px, Y + 2.3, pz], 0.09, "#E8EEF2"); b.beam([ax, Y + 2.2, az], [bx, Y + 2.2, bz], 0.025, "#CFD8DC"); g.add(b.build("HochBlockThings", { shadow: true }));
    const paper = new THREE.PlaneGeometry(0.26, 0.36), pm = new THREE.MeshLambertMaterial({ color: "#FFFDF5", side: THREE.DoubleSide }); for (let i = 0; i < BLOCK.papers; i++) { const m = own(new THREE.Mesh(paper, pm)); g.add(m); B.papers.push({ m, home: [x - 0.1 + (i % 3) * 0.1, 0.77 + i * 0.012, z + (i % 2) * 0.05], at: null, from: null, u: 1, got: true }); }
    BLOCK.cloth.forEach(([w, h, c], i) => { const m = own(new THREE.Mesh(new THREE.PlaneGeometry(w, h, 5, 4), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }))), u = (i + 0.5) / BLOCK.cloth.length; m.rotation.y = Math.atan2(bx - ax, bz - az) - Math.PI / 2; g.add(m); B.wash.push({ m, h, i, home: [ax + (bx - ax) * u, Y + 2.2 - h / 2, az + (bz - az) * u], u: 0, off: false }); });
    B.blech = man(BLECH, x, z - 0.85, 0); if (S.noise >= BLOCK.clip && !S.petition) feldheim(); lay();
}
function man(d, x, z, ry) { const p = spawnPerson(d.key, { colors: d.colors }); p.obj.position.set(x, 0, z); p.obj.rotation.y = ry; B.group.add(p.obj); p.home = { x, z, ry }; return p; }
function feldheim() { if (B.feld || !B.group) return; B.feld = man(FELDHEIM, ...BLOCK.feld, 0.25); const k = new Bag(); k.box(0.3, 0.4, 0.03, "#8D6E63", 0, 0, 0); k.box(0.25, 0.33, 0.035, "#FFFDF5", 0, -0.01, 0.005); const o = k.build("Clipboard"); o.position.set(0.02, -0.5, 0.12); o.rotation.x = -1.0; const a = B.feld.limbs && B.feld.limbs.Arm_L; if (a) a.add(o); }
/** Everything where it belongs. */
function lay() { for (const p of B.papers) { p.got = true; p.u = 1; p.m.position.fromArray(p.home); p.m.rotation.set(-Math.PI / 2, 0, 0.1); } for (const w of B.wash) { w.off = false; w.u = 0; w.m.position.fromArray(w.home); } B.done = 0; }
function clear() { if (B.group) disposeObj(B.group); Object.assign(B, { group: null, papers: [], wash: [], blech: null, feld: null, blownAt: -99, done: 0, thanked: false, talking: false }); }
const say = (p, t, s = 3.6) => { try { if (p && t) ctx.foot.say(p.obj, t, s, { own: true }); } catch (e) { /* not on foot */ } };
const near = () => { const f = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos); return f && T ? Math.hypot(f.x - T.at.x, f.z - T.at.z) : 99; };

// ── the wind ──
on("chopper:wind", e => {
    if (!e || !S) return; alarms(e); if (!B.group || Math.hypot(e.x - T.at.x, e.z - T.at.z) > 30) return; S.noise = Math.min(BLOCK.top, (S.noise || 0) + 1); saveSoon();
    if (S.noise >= BLOCK.clip) feldheim(); if (S.noise >= BLOCK.hall && !S.petition) ripen();
    if (ctx.time - B.blownAt < 6) return; B.blownAt = ctx.time; B.done = 0; B.thanked = false;
    B.papers.forEach((p, i) => { p.got = false; p.u = -i * 0.05; p.from = p.m.position.toArray(); const s = BLOCK.lands[i % BLOCK.lands.length]; p.at = [s[0], 0.06 + i * 0.002, s[1]]; }); B.wash.forEach((w, i) => { if (i < 2) { w.off = true; w.u = 0; } }); say(B.blech, pick(L.blech.blown), 4.4); noise(0.5, 0.06, 900);
});
/** The two parked cars nearest the wind have an opinion (features/life owns what an alarm is). */
function alarms(e) {
    if (!ctx.life || !ctx.life.alarmAt || !ctx.town || !ctx.town.active) return; const D = ctx.town.debug && ctx.town.debug.S.T, cars = D && D.pcars; if (!cars) return; const P = ctx.town.plan;
    const L2 = cars.map(c => { const w = P.world(c.x, c.z); return { x: w.x, z: w.z, h: P.wh(c.rot || 0), d: Math.hypot(w.x - e.x, w.z - e.z) }; }).filter(c => c.d < 40).sort((a, b) => a.d - b.d).slice(0, 2); L2.forEach(c => ctx.life.alarmAt(c.x, c.z, c.h));
}
/** Nobody settled it: City Hall reads it out, the paper has a slow week. */
function ripen() {
    S.petition = 1; S.noise = BLOCK.clip; saveSoon(); const X = ctx.cityhall && ctx.cityhall.tax; if (X && X.addLine) X.addLine("fine", L.hallLine, BLOCK.fine); try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ size: 1, src: "chopper", head: pick(L.heads) }); } catch (e) { /* no paper */ } emit("chopper:petition", { how: "hall" });
}

export function tick(dt) {
    if (S && S.noise > 0 && !ctx.paused && !ctx.view) S.noise = Math.max(0, S.noise - dt / BLOCK.calm); if (!B.group || !T) return; const d = near(); if (d > 90) return; B.t += dt;
    const f = ctx.foot && ctx.foot.active && ctx.foot.phase === "walk" ? ctx.foot.pos : null, windy = ctx.time - B.blownAt < 7 ? 1 : 0.18;
    for (const w of B.wash) { const P = w.m.geometry.attributes.position, h = w.h; if (w.off && w.u < 1) { w.u = Math.min(1, w.u + dt * 0.4); const u = w.u; w.m.position.set(w.home[0] + (BLOCK.sheet[0] + w.i * 1.7 - w.home[0]) * u, w.home[1] * (1 - u) + 0.1 * u + Math.sin(u * Math.PI) * 1.6, w.home[2] + (BLOCK.sheet[1] - w.home[2]) * u); w.m.rotation.x = -Math.PI / 2 * u; if (u >= 1) w.m.position.y = 0.09 + w.i * 0.03; } const lying = w.off && w.u >= 1; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = lying ? 0.02 : (0.5 - y / h) * (0.05 + windy * 0.3); P.setZ(i, Math.sin(B.t * (3 + windy * 5) + P.getX(i) * 3 + y * 2) * k); } P.needsUpdate = true; }
    B.papers.forEach((p, i) => {
        if (p.u < 1) { p.u += dt * 0.55; const u = Math.max(0, Math.min(1, p.u)), q = p.from, z = p.at; p.m.position.set(q[0] + (z[0] - q[0]) * u + Math.sin(u * 9 + i) * 0.5 * (1 - u), q[1] + (z[1] - q[1]) * u + Math.sin(u * Math.PI) * (1.6 + (i % 3) * 0.7), q[2] + (z[2] - q[2]) * u); p.m.rotation.set(-Math.PI / 2 + (1 - u) * u * 9, 0, i + u * 5); return; }
        if (!p.got && f) { p.m.getWorldPosition(_v); if (Math.hypot(_v.x - f.x, _v.z - f.z) < 1.15) { p.got = true; p.m.position.fromArray(p.home); p.m.rotation.set(-Math.PI / 2, 0, i * 0.1); B.done++; tone(520 + B.done * 60, 0.06, "triangle", 0.06); if (B.done === B.papers.length) say(B.blech, pick(L.blech.back), 4.6); } }
    });
    for (const p of [B.blech, B.feld]) if (p) { if (f) { _v.set(f.x, 0, f.z); T.group.worldToLocal(_v); const h = Math.hypot(_v.x - p.home.x, _v.z - p.home.z); if (h < 6 && p.lookAt) p.lookAt(_v.x, _v.z, 0.4); } p.update(dt, { sit: p === B.blech && B.papers.every(q => q.got), wave: p === B.blech && !B.papers.every(q => q.got), talk: B.talking && p === B.feld }); }
}
const _v = new THREE.Vector3();

// ── ✋ ──
async function blech() {
    if (B.talking || !B.blech) return; const io = { emoji: "📄", person: B.blech }, all = B.papers.every(p => p.got);
    if (!all) return void say(B.blech, L.blech.left(B.papers.filter(p => !p.got).length), 3.6); if (B.done >= B.papers.length && !B.thanked) { B.thanked = true; S.noise = Math.max(0, S.noise - 1); S.blech = (S.blech || 0) + 1; saveSoon(); return void (await dlgSay(BLECH.name, pick(L.blech.thanks), io)); } say(B.blech, pick(L.blech.idle), 4.4);
}
/** Mrs. Feldheim and the clipboard: four ways out, each ends it differently and she remembers which. */
export async function petition(pickOf = choose) {
    if (B.talking || !B.feld) return; B.talking = true; const io = { emoji: "📋", person: B.feld }, F = L.feld;
    try {
        const i = await pickOf(FELDHEIM.name, S.petition ? F.again : pick(F.hello), [F.sign, F.windows(BLOCK.windows), ...(S.feldFlew ? [] : [F.seat]), F.no], io), row = [F.sign, "windows", ...(S.feldFlew ? [] : ["seat"]), F.no][i];
        const end = async (how, line, left) => { S.noise = left; S.petition = 0; S.feld = how; saveSoon(); emit("chopper:petition", { how }); await dlgSay(FELDHEIM.name, line, io); B.feld.obj.removeFromParent(); B.feld = null; };
        if (row === F.sign) { await end("signed", F.signed, 0.5); if (T && T.hoch) say(T.hoch, F.hoch, 4.6); }
        else if (row === "windows") { if (wallet.coins < BLOCK.windows || !buyExtra("chopper", "windows", BLOCK.windows).ok) return void (await dlgSay(FELDHEIM.name, F.broke, io)); await end("windows", F.quiet, 0); }
        else if (row === "seat") { S.feldFlew = 1; await end("seat", F.yes, 0); }
        else if (i != null) say(B.feld, F.later, 3.4);
    } finally { B.talking = false; }
}
export function hookSpots() {
    const at = p => (p && B.group ? p.obj.getWorldPosition(_v) && { x: _v.x, z: _v.z } : null);
    ctx.foot.addSpot({ r: 2.2, short: "TALK", pos: () => (B.blech && !ctx.chopper.flying ? at(B.blech) : null), label: () => BLECH.name, act: blech });
    ctx.foot.addSpot({ r: 2.4, short: "TALK", pos: () => (B.feld && !ctx.chopper.flying ? at(B.feld) : null), label: () => FELDHEIM.name + ", with a clipboard", act: () => petition() });
}
