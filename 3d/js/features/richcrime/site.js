// features/richcrime/site.js — 🦺 COMMUNITY SERVICE, PLAYED: Mrs. Wasserman at a folding table by the courthouse, an orange vest, a stick, and
// what people drop. One piece of litter is one hour. Built only while there is service to do and she is near; nothing runs otherwise.
//   the table (✋ Mrs. Wasserman: the vest · a break · pay the fine after all · how do you count) → litter down the block (✋ GRAB: a paper that
//   runs from her, gum that stretches, a pigeon with a bagel, a wallet, her own parking ticket) → back to the table: it's signed, and she stands up.
// Whose hours they are: hers (S.svc) or, one day, Lola's (S.svc.forLola — lola.js).
import * as THREE from "three";
import { ctx, on, hook, css } from "../../core/ctx.js";
import { choose, say } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { kerbAt } from "../places/out.js";
import { Kit } from "../decor/props.js";
import { S, emit, saveSoon, wallet, here, holy, fill, pick, note, letter, warrant, did, convictions, onDay } from "./state.js";
import { VEST, VEST_L as L, LITTER, LOLA_L } from "./data.js";
import { hoursFor, buyOut, lateness } from "./rules.js";
import { vestOn, vestOff, wearing } from "./vest.js";

export const W = { g: null, sp: null, town: "", boss: null, stand: 0, bits: [], ring: null, busy: false, t: 0, sayT: 6, halfway: false, chip: null, err: null, force: {} };
/** lola.js: (dt, W, me) every frame while the table is there · rows for the table · what happens to her service. */
export const PLUG = { tick: null, drop: null, done: null };
const svc = () => S.svc;
const foot = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active ? ctx.foot.pos : null);
const her = () => { try { return ctx.foot.debug.F.lulu; } catch (e) { return null; } };
export const hers = (t, sec = 2.8) => { const p = her(); if (p && t) ctx.foot.say(p.obj, t, sec, { own: true }); };
const O = () => ({ emoji: L.emoji, color: L.color, person: W.boss });

// ── a service begins, a service ends ──
/** The judge gave her `hours` instead of `fine` coins. */
export function give(fine, charges = [], opts = {}) {
    const hours = opts.hours || hoursFor(fine, convictions());
    S.svc = { hours, done: 0, breaks: 0, fine: Math.round(fine), charges: charges.slice(0, 6), since: S.played, told: "", on: false, seed: Math.floor(Math.random() * 1e6), used: {}, i: 0, forLola: !!opts.forLola };
    saveSoon(); note("given", { hours, fine });
    if (!opts.forLola) { letter(L.boss, L.letterGiven(hours), L.emoji, L.color); emit("richcrime:service", { phase: "given", hours, fine }); }
    return S.svc;
}
export function end(phase) {
    const s = svc(); if (!s) return;
    offDuty(true); S.svc = null; clearBits(); chip(); saveSoon();
    note("end", { phase }); emit("richcrime:service", { phase, hours: s.hours, done: s.done, breaks: s.breaks, lola: !!(s.forLola || s.byLola) });
}
/** Buying herself out, at the table or on the phone. → the line, or "" (she can't) */
export function payOut() {
    const s = svc(); if (!s || s.forLola) return "";
    const n = buyOut(s.fine, s.hours, s.done);
    if (!wallet.spend(n)) return L.broke(n);
    S.sheet.paid = (S.sheet.paid | 0) + 1; end("paid"); return L.paid;
}
onDay(() => {
    const s = svc(); if (!s || s.on || s.forLola || holy() || (S.lola && S.lola.job)) return;
    const w = lateness(S.played - s.since); if (!w || w === s.told) return;
    s.told = w;
    if (w === "late") return letter(L.boss, L.letterLate, L.emoji, L.color);
    letter(L.boss, L.letterSkipped, L.emoji, L.color); S.sheet.skipped++; warrant(VEST.charge); end("skipped");
});

// ── where ──
/** A point by the kerb in front of the courthouse: `a` m along the street, `inn` m in from the parking lane. → { x, z, h (to the street) } | null (a corner, a wall) */
export function at(a, inn, sp = W.sp) {
    if (!sp) return null; const k = kerbAt(sp, a), x = k.x - sp.nx * inn, z = k.z - sp.nz * inn;
    try { const n = ctx.world.road.nearest(x, z, k.s, {}); if (Math.abs(Math.abs(n.d) - Math.abs(k.d) - inn) > 0.8) return null; } catch (e) { return null; }
    try { if (ctx.foot.debug.camSolid(x, z)) return null; } catch (e) { /* no colliders yet */ }
    return { x, z, h: Math.atan2(sp.nx, sp.nz) };
}
const spotHere = () => { try { return ctx.civic && ctx.civic.spot ? ctx.civic.spot("court") : null; } catch (e) { return null; } };
function tablePlace() { for (const inn of [4.7, 4.2, 3.6, 3.1]) for (const a of [-7, -8.5, -10, 9, 10.5, 12, -12, 14]) { const p = at(a, inn); if (p && at(a - 1.4, inn) && at(a + 1.4, inn) && at(a, inn + 0.7)) return Object.assign(p, { a }); }      // (back by the grass: people walk past her, not through her)
    const p = at(-7, 2.4) || { x: W.sp.x, z: W.sp.z, h: Math.atan2(W.sp.nx, W.sp.nz) }; return Object.assign(p, { a: -7 }); }

// ── the table ──
function signTex() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
    g.fillStyle = "#FF6D00"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#FFF3E0"; g.beginPath(); g.roundRect(16, 16, 480, 224, 22); g.fill();
    g.fillStyle = "#3E2723"; g.textAlign = "center"; g.font = "800 50px Fredoka, Arial, sans-serif"; g.fillText(L.sign[0], 256, 92, 440);
    g.fillStyle = "#E65100"; g.font = "900 84px Fredoka, Arial, sans-serif"; g.fillText(L.sign[1], 256, 190, 440);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function build(sp) {
    W.sp = sp; W.town = ctx.town.id; const P = W.place = tablePlace(), g = W.g = new THREE.Group(); g.name = "WassermansTable"; g.position.set(P.x, 0, P.z); g.rotation.y = P.h; ctx.scene.add(g);
    const k = new Kit();
    // (she faces the street: the table in front of her, the vests on a rail beside her, the sticks in a bucket)
    k.box(1.25, 0.05, 0.6, "#F4EFE4", 0, 0.72, 0.62); k.box(1.25, 0.1, 0.02, "#D9CFBC", 0, 0.665, 0.915);
    for (const s of [-1, 1]) { k.box(0.03, 0.7, 0.03, "#8D97A0", s * 0.55, 0.35, 0.4); k.box(0.03, 0.7, 0.03, "#8D97A0", s * 0.55, 0.35, 0.84); k.box(0.02, 0.02, 0.44, "#8D97A0", s * 0.55, 0.16, 0.62); }
    k.box(0.48, 0.04, 0.44, "#2E7D32", 0, 0.42, -0.06); k.box(0.48, 0.4, 0.04, "#2E7D32", 0, 0.74, -0.29, { rx: -0.12 }); for (const s of [-1, 1]) { k.box(0.028, 0.46, 0.028, "#B0BEC5", s * 0.23, 0.21, 0.12); k.box(0.028, 0.92, 0.028, "#B0BEC5", s * 0.23, 0.45, -0.29, { rx: -0.08 }); k.box(0.05, 0.03, 0.4, "#5D4037", s * 0.26, 0.63, -0.08); }
    k.box(0.24, 0.015, 0.32, "#8D6E4B", 0.2, 0.753, 0.62, { ry: 0.12 }); k.box(0.2, 0.006, 0.26, "#FFFFFF", 0.2, 0.765, 0.61, { ry: 0.12 }); k.box(0.07, 0.02, 0.03, "#B0BEC5", 0.215, 0.77, 0.48, { ry: 0.12, m: "shiny" });
    k.cyl(0.05, 0.05, 0.24, "#1565C0", -0.36, 0.865, 0.56); k.cyl(0.052, 0.052, 0.06, "#ECEFF1", -0.36, 1.0, 0.56, { m: "shiny" }); k.cyl(0.036, 0.03, 0.07, "#ECEFF1", -0.22, 0.78, 0.7); k.cyl(0.03, 0.03, 0.005, "#6D4C41", -0.22, 0.812, 0.7);
    k.cyl(0.055, 0.065, 0.05, "#37474F", 0.5, 0.77, 0.45); k.cyl(0.045, 0.045, 0.13, "#FFE9A8", 0.5, 0.86, 0.45, { m: "glow" }); k.cyl(0.055, 0.055, 0.03, "#37474F", 0.5, 0.94, 0.45); k.torus(0.05, 0.007, "#37474F", 0.5, 0.96, 0.45, {}, Math.PI, 10);      // (the lantern: she sits there at night too)
    k.box(0.16, 0.05, 0.12, "#C9A66B", -0.03, 0.77, 0.74, { ry: 0.4 }); k.box(0.12, 0.02, 0.09, "#E2B874", -0.03, 0.8, 0.74, { ry: 0.4 });      // (something from home, in foil)
    // the rail: two vests, one on its hanger waiting
    for (const s of [-1, 1]) k.box(0.035, 1.62, 0.035, "#90A4AE", 1.38 + s * 0.42, 0.81, -0.1); k.box(0.9, 0.035, 0.035, "#90A4AE", 1.38, 1.62, -0.1); for (const s of [-1, 1]) k.box(0.035, 0.03, 0.5, "#90A4AE", 1.38 + s * 0.42, 0.02, -0.1);
    for (const [x, c] of [[1.2, "#FF6D00"], [1.56, "#FF8F00"]]) { k.box(0.3, 0.46, 0.06, c, x, 1.28, -0.1); k.box(0.305, 0.045, 0.066, "#E6FF3A", x, 1.32, -0.1); k.box(0.305, 0.045, 0.066, "#E6FF3A", x, 1.14, -0.1); k.box(0.1, 0.1, 0.062, "#5D4037", x, 1.49, -0.1, { rz: 0.78 }); k.torus(0.03, 0.006, "#B0BEC5", x, 1.585, -0.1, {}, Math.PI * 1.4, 10); }
    k.cyl(0.17, 0.13, 0.32, "#78909C", 0.86, 0.16, 0.5); for (const [a, b] of [[0.1, 0.12], [-0.12, 0.2], [0.05, -0.14]]) { k.cyl(0.012, 0.012, 0.95, "#CFD8DC", 0.86 + a * 0.6, 0.6, 0.5, { rz: a * 1.4, rx: b }); k.box(0.05, 0.05, 0.03, "#E53935", 0.86 + a * 0.6 - a * 0.65, 1.07, 0.5 + b * 0.46, { rz: a }); }
    // the board on the pavement
    k.box(0.96, 0.5, 0.03, "#BF360C", -1.22, 0.62, 0.72, { ry: 0.25 }); for (const s of [-1, 1]) k.box(0.04, 0.9, 0.04, "#6D4C41", -1.22 + s * 0.44 * Math.cos(0.25), 0.44, 0.71 - s * 0.44 * Math.sin(0.25), { ry: 0.25 });
    const tex = signTex(), face = k.extra(new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.46), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }))); face.position.set(-1.216, 0.62, 0.738); face.rotation.y = 0.25; W.tex = tex; W.face = face;
    g.add(k.build("ServiceTable", { shadow: true }));
    const dir = (x, z) => { const c = Math.cos(P.h), s = Math.sin(P.h); return { x: P.x + x * c + z * s, z: P.z - x * s + z * c }; }; W.dir = dir;
    if (ctx.town.addCollider) W.cols = [[0, 0.5, 0.6], [1.38, -0.1, 0.45], [-1.2, 0.7, 0.42]].map(([x, z, r]) => { const q = dir(x, z); return ctx.town.addCollider({ x: q.x, z: q.z, r, kind: "table" }); });
    // the rings on the pavement: where there is something to pick up
    W.ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.34, 0.44, 22), new THREE.MeshBasicMaterial({ color: "#FFB300", transparent: true, opacity: 0.8, depthWrite: false }), VEST.out + 2); W.ring.name = "LitterRings"; W.ring.frustumCulled = false; W.ring.count = 0; ctx.scene.add(W.ring);
    ensureModels(["npcWoman", "luluPerson"]).then(() => {
        if (W.g !== g || !models.npcWoman) return; const b = W.boss = spawnPerson("npcWoman", { colors: { Top: "#FF6D00", Bottom: "#37474F", Hair: "#CFC8C0" }, role: "seat" }); b.obj.position.copy(new THREE.Vector3(dir(0, -0.06).x, 0.06, dir(0, -0.06).z)); b.obj.rotation.y = P.h; b.obj.name = "MrsWasserman"; ctx.scene.add(b.obj);
    }).catch(e => { W.err = String(e); });
}
export function drop() {
    if (PLUG.drop) PLUG.drop(); clearBits(); if (W.boss) { W.boss.obj.removeFromParent(); W.boss = null; }
    if (W.g) { W.g.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); W.face.material.dispose(); W.tex.dispose(); W.g.removeFromParent(); W.g = null; }
    if (W.ring) { W.ring.geometry.dispose(); W.ring.material.dispose(); W.ring.dispose(); W.ring.removeFromParent(); W.ring = null; }
    if (W.cols) { for (const c of W.cols) if (c) c.x = c.z = 1e7; W.cols = null; }      // (the town keeps its list: nothing stands there any more)
    W.sp = null; W.stand = 0; W.doors = null; W.hold = 0;
}

// ── what lies on the pavement ──
const MADE = {
    cup(k) { k.cyl(0.075, 0.055, 0.2, "#FFFFFF", 0, 0.075, 0, { rz: 1.5 }); k.cyl(0.08, 0.08, 0.022, "#5D4037", 0.11, 0.08, 0, { rz: 1.5 }); k.cyl(0.071, 0.063, 0.09, "#A1745B", 0, 0.077, 0, { rz: 1.5 }); k.cyl(0.16, 0.16, 0.004, "#7B5B45", 0.24, 0.004, 0.04, { sz: 0.7 }); },
    chips(k) { k.box(0.2, 0.05, 0.27, "#D32F2F", 0, 0.045, 0, { ry: 0.5, rz: 0.1 }); k.box(0.21, 0.052, 0.06, "#FDD835", 0, 0.046, 0, { ry: 0.5, rz: 0.1 }); k.box(0.2, 0.012, 0.03, "#ECEFF1", -0.065, 0.05, -0.12, { ry: 0.5, m: "shiny" }); for (const [x, z] of [[0.2, 0.1], [0.26, -0.04], [0.16, 0.2]]) k.cyl(0.035, 0.035, 0.008, "#F6C453", x, 0.01, z, { rx: 0.15 }); },
    can(k) { k.cyl(0.055, 0.055, 0.18, "#29B6F6", 0, 0.055, 0, { rz: 1.57, m: "shiny" }); k.cyl(0.056, 0.056, 0.06, "#FFFFFF", 0, 0.055, 0, { rz: 1.57 }); k.cyl(0.048, 0.048, 0.19, "#CFD8DC", 0, 0.055, 0, { rz: 1.57, m: "shiny" }); },
    paper(k) { k.box(0.34, 0.012, 0.25, "#FAF6EA", 0, 0.05, 0, { rx: 0.25, rz: -0.16 }); k.box(0.3, 0.014, 0.035, "#37474F", 0, 0.068, -0.07, { rx: 0.25, rz: -0.16 }); k.box(0.12, 0.014, 0.1, "#B0BEC5", -0.075, 0.05, 0.03, { rx: 0.25, rz: -0.16 }); for (const z of [0, 0.035, 0.07]) k.box(0.13, 0.014, 0.012, "#90A4AE", 0.075, 0.046 - z * 0.2, z, { rx: 0.25, rz: -0.16 }); },
    gum(k) { k.ball(0.1, "#F48FB1", 0, 0.012, 0, { sy: 0.24 }); k.ball(0.055, "#F8BBD0", 0.05, 0.025, 0.02, { sy: 0.4 }); },
    sock(k) { k.box(0.1, 0.05, 0.24, "#ECEFF1", 0, 0.03, 0, { ry: 0.4 }); k.box(0.1, 0.05, 0.16, "#ECEFF1", 0.09, 0.03, 0.11, { ry: 1.5 }); k.box(0.104, 0.052, 0.03, "#E53935", -0.04, 0.03, -0.09, { ry: 0.4 }); k.box(0.104, 0.052, 0.03, "#1E88E5", -0.02, 0.03, -0.045, { ry: 0.4 }); k.ball(0.055, "#D7CCC8", 0.16, 0.03, 0.12, { sy: 0.5 }); },
    letter(k) { k.box(0.24, 0.008, 0.3, "#FFF3F6", 0, 0.03, 0, { rx: 0.1, ry: 0.3 }); for (let i = 0; i < 5; i++) k.box(0.17 - (i % 2) * 0.05, 0.009, 0.008, "#5C6BC0", -0.01, 0.036 - i * 0.004, -0.09 + i * 0.04, { rx: 0.1, ry: 0.3 }); k.ball(0.028, "#E91E63", 0.07, 0.03, 0.11, { sy: 0.4 }); },
    umbrella(k) { k.cone(0.34, 0.2, "#3949AB", 0, 0.14, 0, { rx: 2.3, rz: 0.4 }, 8); k.cyl(0.012, 0.012, 0.6, "#90A4AE", 0.08, 0.12, 0.2, { rx: 1.25, rz: 0.3 }); k.torus(0.05, 0.014, "#5D4037", 0.15, 0.06, 0.47, { ry: 1 }, Math.PI, 10); for (const a of [0.4, 1.9, 3.3]) k.cyl(0.006, 0.006, 0.34, "#CFD8DC", Math.cos(a) * 0.2, 0.14, Math.sin(a) * 0.2, { rz: a, rx: 1 }); },
    herring(k) { k.box(0.42, 0.008, 0.28, "#ECE7D8", 0, 0.01, 0, { ry: 0.2 }); k.ball(0.17, "#78909C", 0, 0.05, 0, { sx: 1, sy: 0.3, sz: 0.38, ry: 0.2 }); k.ball(0.15, "#CFD8DC", 0.01, 0.042, 0.02, { sx: 1, sy: 0.25, sz: 0.35, ry: 0.2 }); k.cone(0.07, 0.1, "#607D8B", -0.2, 0.05, 0.04, { rz: -1.57, ry: 0.2, sz: 0.4 }); k.ball(0.014, "#111111", 0.13, 0.075, 0.01); k.box(0.12, 0.006, 0.12, "#FFFFFF", 0.25, 0.015, 0.14, { ry: 0.7 }); },
    bagel(k) { k.torus(0.075, 0.038, "#D79A4B", 0, 0.04, 0, { rx: 1.57 }, Math.PI * 2, 18); for (let i = 0; i < 9; i++) k.ball(0.008, "#FFF8E1", Math.cos(i * 0.7) * 0.078, 0.078, Math.sin(i * 0.7) * 0.078); },
    ticket(k) { k.box(0.14, 0.008, 0.3, "#FFF176", 0, 0.02, 0, { ry: 0.5 }); k.box(0.141, 0.009, 0.05, "#E53935", -0.055, 0.021, -0.1, { ry: 0.5 }); for (let i = 0; i < 4; i++) k.box(0.1, 0.009, 0.01, "#5D4037", 0.01 + i * 0.012, 0.021, -0.03 + i * 0.035, { ry: 0.5 }); },
    wallet(k) { k.box(0.2, 0.05, 0.15, "#5D4037", 0, 0.035, 0, { ry: 0.3 }); k.box(0.202, 0.012, 0.152, "#3E2723", 0, 0.036, 0, { ry: 0.3 }); k.box(0.1, 0.006, 0.07, "#A5D6A7", 0.09, 0.05, 0.03, { ry: 0.5 }); },
};
const GEO = new Map();
function model(kind) { if (!GEO.has(kind)) { const k = new Kit(); MADE[kind](k); GEO.set(kind, k.build("Litter_" + kind, { shadow: false })); } const g = GEO.get(kind).clone(); g.scale.setScalar(1.55); return g; }
const kinds = Object.keys(LITTER);
function nextKind(s) {
    const f = W.force.kind; if (f) return f;
    const pool = kinds.filter(k => !(LITTER[k].once && s.used[k]) && !(k === "wallet" && s.done < 2) && !(k !== "cup" && k !== "chips" && W.bits.some(b => b.kind === k))); let u = Math.random() * pool.reduce((n, k) => n + LITTER[k].w, 0);
    for (const k of pool) if ((u -= LITTER[k].w) < 0) return k; return "cup";
}
/** Doors on this block that are walked straight into: nothing to pick up lies there (she bent for a paper and was inside the precinct). */
function doorsNear() {
    if (W.doors && W.doorsT > W.t - 20) return W.doors; const out = []; for (const sp of ctx.foot && ctx.foot.spots ? ctx.foot.spots() : []) { if (!sp.door && !sp.walkIn) continue; try { const q = sp.pos ? sp.pos() : sp; if (q && q.x != null && Math.hypot(q.x - W.place.x, q.z - W.place.z) < 50) out.push({ x: q.x, z: q.z }); } catch (e) { /* not built */ } }
    W.doors = out; W.doorsT = W.t; return out;
}
export const byDoor = (x, z, r = 3.6) => doorsNear().some(d => Math.hypot(d.x - x, d.z - z) < r);
function litterPlace() {
    for (let i = 0; i < 24; i++) {
        const near = i < 12 ? 24 : 34, p = at((Math.random() * 2 - 1) * near, 1.75 + Math.random() * 1.5); if (!p) continue;
        if (Math.hypot(p.x - W.place.x, p.z - W.place.z) < 3 || Math.hypot(p.x - W.sp.x, p.z - W.sp.z) < 2.2) continue;
        if (W.bits.some(b => Math.hypot(b.x - p.x, b.z - p.z) < 3.6) || byDoor(p.x, p.z)) continue; return p;
    }
    return null;
}
export function addBit(kind = null, p = null) {
    const s = svc(); if (!s) return null; const k = kind || nextKind(s); p = p || litterPlace(); if (!p) return null;
    if (LITTER[k].once) s.used[k] = 1; const o = model(k); o.position.set(p.x, 0.05, p.z); o.rotation.y = Math.random() * 6.28; ctx.scene.add(o);
    const b = { kind: k, x: p.x, z: p.z, o, n: LITTER[k].n || 1, runs: LITTER[k].runs || 0, bird: null, fly: null, tries: 0, slide: null }; W.bits.push(b);
    if (LITTER[k].bird) import("../pets/companion.js").then(m => { if (!W.bits.includes(b)) return; const c = new m.Companion({ sp: "pigeon", look: "" }, {}); c.scale0 = c.animal.scale * 1.15; c.group.scale.setScalar(c.scale0); c.place(b.x + 0.28, b.z, Math.random() * 6); ctx.scene.add(c.group); b.bird = c; }).catch(() => { /* a bagel alone */ });
    return b;
}
function dropBit(b) { const i = W.bits.indexOf(b); if (i >= 0) W.bits.splice(i, 1); b.o.removeFromParent(); if (b.bird) { b.bird.dispose(); b.bird = null; } }
function clearBits() { for (const b of W.bits.slice()) dropBit(b); }
/** The piece ✋ means: the nearest one lying still. */
export function nearestBit(p = foot(), r = 1.9) { let best = null, d = r; if (p) for (const b of W.bits) { if (b.fly || b.slide) continue; const q = Math.hypot(b.x - p.x, b.z - p.z); if (q < d) { d = q; best = b; } } return best; }

// ── the bending ──
const working = () => { const s = svc(); return !!(s && s.on && W.g && s.done < s.hours); };
const V = new THREE.Vector3();
export function grab(b) {
    const s = svc(), p = her(); if (!b || !s || !working() || b.fly) return false;
    if (p) { const me = foot(); if (me) p.obj.rotation.y = Math.atan2(b.x - me.x, b.z - me.z); try { p.act("place", 0.7); } catch (e) { /* a body without gestures */ } }
    if (b.bird && b.tries < 2) { hers(L.bird[b.tries]); b.tries++; b.bird.act("speak", 0.8); tone(300, 0.2, "sine", 0.05, 270); if (b.tries < 2) return true; flyOff(b); }
    if (--b.n > 0) { hers(L.gum[Math.min(L.gum.length - 1, (LITTER[b.kind].n || 1) - b.n - 1)], 1.4); tone(180 + b.n * 40, 0.16, "sawtooth", 0.03, 120); b.o.scale.set(1.3, 1.55 + (LITTER[b.kind].n - b.n) * 1.6, 1.3); return true; }
    if (b.kind === "wallet") { wallet_(b); return true; }
    b.fly = { t: -0.16, x: b.x, z: b.z }; W.hold = W.t + 0.8;
    return true;
}
function flyOff(b) { const c = b.bird; b.bird = null; W.gone = W.gone || []; W.gone.push({ c, t: 0, a: Math.random() * 6.28 }); hers(L.birdOff, 2.2); }
function landed(b) {
    const s = svc(); dropBit(b); if (!s) return; s.done++; s.since = S.played; s.told = ""; S.sheet.pieces = (S.sheet.pieces | 0) + 1; saveSoon();
    tone(560 + Math.min(12, s.done) * 34, 0.07, "triangle", 0.09); tone(840 + Math.min(12, s.done) * 40, 0.1, "triangle", 0.07, 0, 0.07);
    emit("richcrime:service", { phase: "piece", kind: b.kind, done: s.done, hours: s.hours });
    const l = LITTER[b.kind].line; if (l.length && (b.kind !== "cup" && b.kind !== "chips" && b.kind !== "can" || s.done % 3 === 1)) hers(l[(s.seed + s.done) % l.length], 3.2);
    if (b.kind === "ticket") setTimeout(() => hers(L.ticket, 2.4), 3400);
    if (s.done === Math.floor(s.hours / 2) && W.boss) { setTimeout(() => W.boss && ctx.foot.say(W.boss.obj, L.halfway, 3.4, { y: 1.7 }), 900); }
    else if (s.done % 4 === 2) try { ctx.homes.stare(15, 2, L.street); } catch (e) { /* nobody out */ }
    if (s.done >= s.hours) { clearBits(); if (W.boss) ctx.foot.say(W.boss.obj, "BRUCK! Come here! Bring the stick!", 3.4, { y: 1.7 }); }
}
async function wallet_(b) {
    if (W.busy) return; W.busy = true;
    try {
        const i = await choose("Lulu", L.walletAsk, L.walletOpts, { emoji: "👛", person: her() }), s = svc(); if (!s) return;
        b.fly = { t: -0.1, x: b.x, z: b.z, quiet: true };
        if (i === 0) { s.done = Math.min(s.hours - 1, s.done + 1); did("wallet", { kind: 1, trusted: 1 }); if (W.boss) ctx.foot.say(W.boss.obj, L.walletGood, 5, { y: 1.7 }); note("wallet", { good: 1 }); emit("stat", { id: "walletsReturned", n: 1 }); }
        else { hers(L.walletBad, 4); did("walletBin", { trusted: -1 }); note("wallet", { good: 0 }); }
        saveSoon();
    } finally { W.busy = false; }
}

// ── the table's ✋ ──
export function onDuty() { const s = svc(); if (!s || s.on) return; s.on = true; vestOn(); saveSoon(); W.sayT = 14; chip(); }
export function offDuty(quiet = false) { const s = svc(); if (s && s.on) { s.on = false; if (!quiet && s.done < s.hours) s.breaks++; } if (S.wore || wearing()) vestOff(); clearBits(); chip(); saveSoon(); }
async function table() {
    const s = svc(); if (W.busy || !W.boss) return; W.busy = true;
    try {
        if (S.lola.crown) { S.lola.crown = 0; saveSoon(); W.up = true; W.boss.act("show"); await say(L.boss, LOLA_L.bossStar, O()); W.up = false; if (!s) return; }
        if (!s || S.lola.job) { await say(L.boss, s ? L.busyLola : pick(L.after), O()); return; }
        if (s.done >= s.hours) return await signed();
        if (!s.met) { s.met = 1; saveSoon(); await say(L.boss, fill(s.done ? L.hi[1] : L.hi[0], { h: s.hours - s.done }), O()); }
        const rows = [], n = buyOut(s.fine, s.hours, s.done);
        if (s.on) rows.push(["stop", L.rows.stop]); else rows.push(["vest", L.rows.vest]);
        if (!s.forLola) rows.push(["pay", L.rows.pay(n)]);
        rows.push(["hours", L.rows.hours], ["no", L.rows.no]);
        const i = await choose(L.boss, fill(L.hi[1], { h: s.hours - s.done }).replace(/^.*?\. (?=\d)/, s.on ? "Nice bending. " : "So. "), rows.map(r => r[1]), O()), w = i >= 0 ? rows[i][0] : "no";
        if (w === "vest") { W.boss.act("show"); await say(L.boss, L.vestOn, O()); onDuty(); her() && her().act("wear"); }
        else if (w === "stop") { await say(L.boss, L.vestOff, O()); offDuty(); }
        else if (w === "pay") { const t = payOut(); W.boss.act("sigh"); await say(L.boss, t, O()); }
        else if (w === "hours") await say(L.boss, L.how, O());
    } catch (e) { W.err = String((e && e.stack) || e); console.error("[richcrime] table", e); } finally { W.busy = false; }
}
/** It's done: she gets up out of the chair. */
async function signed() {
    const s = svc(); W.up = true; W.boss.act("cheer"); tone(523, 0.12, "triangle", 0.1); tone(659, 0.12, "triangle", 0.1, 0, 0.12); tone(784, 0.3, "triangle", 0.1, 0, 0.24);
    await say(L.boss, fill(s.forLola ? LOLA_L.done : s.breaks > 2 ? L.doneBreaks : L.done[S.sheet.done % L.done.length], { h: s.hours }), O()); W.up = false;
    const mine = !s.forLola; if (mine) { S.sheet.done++; emit("stat", { id: "serviceDone", n: 1 }); did("vest", { kind: 1, trusted: 1, wild: 1 }, ["gold"]); letter(L.boss, L.letterDone, L.emoji, L.color); }
    const lolas = s.forLola; end("done"); if (lolas && PLUG.done) await PLUG.done();
}

// ── the chip (one line, she can put it away) ──
css("richcrime", `.rc-chip { display: inline-flex; align-items: center; gap: 8px; background: rgba(43,27,46,.86); color: #fff; border-radius: 999px; padding: 4px 14px 4px 6px; font-weight: 700; font-size: 14px; }
.rc-chip svg { width: 26px; height: 26px; } .rc-chip .rc-bar { width: 62px; height: 7px; border-radius: 99px; background: rgba(255,255,255,.22); overflow: hidden; } .rc-chip .rc-bar i { display: block; height: 100%; background: #FF9100; transition: width .3s; }
body.tv .rc-chip { font-size: 22px; } body.tv .rc-chip svg { width: 38px; height: 38px; }`);
export const VEST_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 4h6c0 6 3 9 5 12 2-3 5-6 5-12h6c0 7 1 10 4 13v19H5V17c3-3 4-6 4-13z" fill="#FF6D00" stroke="#3E1D00" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 5v30M28 5v30" stroke="#E6FF3A" stroke-width="3.2"/><path d="M6.4 26h27.2" stroke="#E6FF3A" stroke-width="3.2"/><path d="M20 16v20" stroke="#3E1D00" stroke-width="2"/></svg>`;
export function chip() {
    const s = svc(), show = !!(s && s.on && foot()); if (!show) { if (W.chip) { W.chip.remove(); W.chip = null; } return; }
    if (!W.chip || !W.chip.isConnected) { W.chip = document.createElement("div"); W.chip.className = "rc-chip"; H.hudSlot("center").appendChild(W.chip); H.objective(W.chip, { prio: H.OBJ.mission, id: "richcrimeVest", label: L.row }); }
    const h = `${VEST_SVG}<span>${s.done >= s.hours ? "Back to Mrs. Wasserman" : L.chip(s.done, s.hours)}</span><span class="rc-bar"><i style="width:${Math.round(100 * s.done / s.hours)}%"></i></span>`; if (W.chip._h !== h) { W.chip._h = h; W.chip.innerHTML = h; }
}

// ── every frame ──
const M = new THREE.Matrix4(), Qr = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
let look = 0;
function tick(dt) {
    const s = svc(), me = foot() || (ctx.state === "playing" && ctx.car ? ctx.car.pos : null), want = !!(s || W.g) && here() && !!me && !holy();      // (…and when it's all signed the table stands there till she's gone)
    if ((look -= dt) <= 0) {
        look = 0.5; const sp = want ? spotHere() : null, d = sp ? Math.hypot(sp.x - me.x, sp.z - me.z) : 1e9;
        if (W.g && (!sp || d > VEST.drop || W.town !== ctx.town.id || Math.hypot(W.sp.x - sp.x, W.sp.z - sp.z) > 1)) { if (ctx.state !== "interior" || !sp) drop(); } else if (!W.g && d < VEST.near) build(sp);
        if (s && s.on && (!W.g || !foot() || Math.hypot(W.place.x - me.x, W.place.z - me.z) > VEST.leave) && ctx.state !== "interior" && !ctx.dialogOpen) offDuty();
        chip();
    }
    if (!W.g) return;
    W.t += dt; const f = foot(), t = W.t;
    if (W.boss) { const d = f ? Math.hypot(f.x - W.place.x, f.z - W.place.z) : 99; if (d < 40) { W.boss.obj.position.y = W.up ? 0.02 : 0.06; W.boss.update(dt, { sit: !W.up, talk: W.busy }); if (d < 9 && f) W.boss.lookAt(f.x, f.z, 0.5, true); } }
    if (working() && f) {
        if (W.bits.length < Math.min(VEST.out, s.hours - s.done) && Math.random() < dt * 5) addBit();
        for (const b of W.bits.slice()) {
            if (b.fly) { b.fly.t += dt * 2.6; const u = Math.max(0, Math.min(1, b.fly.t)); b.o.position.set(b.fly.x + (f.x - b.fly.x) * u, 0.05 + Math.sin(u * Math.PI) * 0.7 + u * 0.55, b.fly.z + (f.z - b.fly.z) * u); b.o.scale.setScalar(1.55 * (1 - u * 0.65)); b.o.rotation.x += dt * 9 * (u > 0 ? 1 : 0); if (u >= 1) landed(b); continue; }
            if (b.slide) { const q = b.slide; q.t += dt; const u = Math.min(1, q.t / q.d), e = 1 - (1 - u) * (1 - u); b.x = q.x + (q.tx - q.x) * e; b.z = q.z + (q.tz - q.z) * e; b.o.position.set(b.x, 0.05 + Math.abs(Math.sin(u * 14)) * 0.22 * (1 - u), b.z); b.o.rotation.y += dt * 8 * (1 - u); b.o.rotation.z = Math.sin(u * 20) * 0.5 * (1 - u); if (u >= 1) { b.slide = null; b.o.rotation.z = 0; } }
            else if (b.runs > 0 && Math.hypot(b.x - f.x, b.z - f.z) < 2.1) run(b, f);
            if (b.bird) { b.bird.animal.set("peck"); b.bird.finish(dt); }
        }
        if ((W.sayT -= dt) <= 0) { W.sayT = 24 + Math.random() * 14; try { ctx.homes.stare(14, 2, L.street); } catch (e) { /* nobody out */ } }
    }
    if (W.gone) { for (const g of W.gone.slice()) { g.t += dt; g.c.x += Math.cos(g.a) * dt * 5; g.c.z += Math.sin(g.a) * dt * 5; g.c.y = g.t * g.t * 2.4 + g.t * 1.4; g.c.h = Math.atan2(Math.cos(g.a), Math.sin(g.a)); g.c.animal.move(3); g.c.finish(dt); if (g.t > 2.6) { g.c.dispose(); W.gone.splice(W.gone.indexOf(g), 1); } } }
    let n = 0; if (working()) for (const b of W.bits) { if (b.fly) continue; const q = 1 + Math.sin(t * 4 + b.x) * 0.1; W.ring.setMatrixAt(n++, M.compose(P3.set(b.x, 0.085, b.z), Qr, S3.set(q, q, q))); } W.ring.count = n; if (n) W.ring.instanceMatrix.needsUpdate = true;
    if (PLUG.tick) PLUG.tick(dt, W, f);
}
function run(b, f) {
    b.runs--; const side = Math.sign((b.x - f.x) * W.sp.ux + (b.z - f.z) * W.sp.uz) || 1, len = 4 + Math.random() * 2;
    for (const k of [side, -side]) { const x = b.x + W.sp.ux * k * len, z = b.z + W.sp.uz * k * len, bad = (() => { try { return ctx.foot.debug.camSolid(x, z); } catch (e) { return false; } })() || byDoor(x, z); if (bad) continue; b.slide = { x: b.x, z: b.z, tx: x, tz: z, t: 0, d: 0.9 }; W.hold = W.t + 1.3; hers(L.runs[b.runs % L.runs.length], 1.8); tone(700, 0.25, "sine", 0.03, 1100); return; }
}
hook("hud", dt => { if (!svc() && !W.g && !W.chip) return; try { tick(Math.min(0.1, dt || 1 / 60)); } catch (e) { if (!W.err) { W.err = String((e && e.stack) || e); console.error("[richcrime] site", e); } } });
on("title", () => { drop(); if (S.svc) S.svc.on = false; chip(); }); on("run:start", () => { drop(); }); on("town:leave", () => { drop(); });
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 2.3, short: "TALK", pos: () => { if (!W.boss || W.busy || !foot()) return null; const q = W.dir(0, 1.15); return { x: q.x, z: q.z }; }, label: () => `💬 ${L.boss}`, act: () => { table(); } });
    // (W.hold: the paper just darted off / she is still bending: ✋ stays hers for that second, or the same press opened the nearest door)
    ctx.foot.addSpot({ r: 1.9, first: true, short: "GRAB", pos: () => { if (!working() || W.busy) return null; const b = nearestBit(); return b ? { x: b.x, z: b.z } : W.t < (W.hold || 0) ? foot() : null; }, label: () => "Pick it up", act: () => { grab(nearestBit()); } });
    // (a reload in the vest: it was a break)
    if (S.svc) S.svc.on = false; if (S.wore) setTimeout(() => { if (S.wore) vestOff(); }, 0);
});
export const siteDebug = { W, build, drop, tick, table, signed, litterPlace, spotHere, byDoor };
