// features/hungry/people.js — 🧑‍🍳 the twelve, their bibs, Mr. Swain and two waiters: who stands where, sits, walks, turns. One place moves them all.
import * as THREE from "three";
import { wear } from "../broadway/onstage.js";
import { thinSkin } from "../homes/skinrig.js";
import { ctx } from "../../core/ctx.js";
import { _m } from "../wallst/kit.js";
import { CAST, SWAIN, WAITERS } from "./data.js";
import { seatOf, low } from "./room.js";

/** Where they pass the time in the parlor: [x, z, facing]. The rug in the middle stays free. */
export const SPOTS = { edna: [-4.6, -9.45, 0, "sit"], nochum: [4.4, -11.3, Math.PI, "sit"], tannen: [-5.6, -5.4, -1.5], krantz: [2.9, -9.6, -0.6], shmelke: [3.3, -4.4, -2.4], rivka: [2.6, -11.5, 1.3], malka: [-2.6, -11.3, 0.7], perel: [-3.0, -9.0, 2.5], tamar: [-2.9, -4.0, 2.2], abish: [5.6, -5.6, 1.9], lazer: [5.3, -8.8, 1.1], zelnik: [0.2, -2.9, 0] };

export function shade(q, on) { on = on && !low(); if (q.hgShade === on) return; q.hgShade = on; q.p.obj.traverse(m => { if (m.isMesh) m.castShadow = on; }); }
function dressed(rt, q, list) { try { if (list && list.length) rt.own({ dispose: wear(q.p, list) }); } catch (e) { /* plain */ } if (low()) { q.hgShade = null; q.p.obj.traverse(m => { if (m.isMesh) m.castShadow = false; }); q.hgShade = false; } }

export function cast(rt, B, gone, list = CAST) {
    B.Q = new Map(); B.move = [];
    for (const c of list) {
        if (gone.includes(c.id)) continue;
        const [x, z, ry, how] = SPOTS[c.id], q = rt.person("hg:" + c.id, c.key, { x, z, ry }, { name: c.name, colors: c.colors, faceLulu: false }); q.cid = c.id; q.c = c; dressed(rt, q, c.wear); if (how === "sit") q.pose = { sit: true }; q.turn = 2 + Math.random() * 4; q.ry = ry; B.Q.set(c.id, q);
    }
    B.swain = rt.person("hg:swain", SWAIN.key, { x: 1.7, z: -12.4, ry: 0 }, { name: SWAIN.name, colors: SWAIN.colors, faceLulu: false }); dressed(rt, B.swain, SWAIN.wear);
    B.waiters = WAITERS.colors.map((colors, i) => { const q = rt.person("hg:w" + i, WAITERS.key, { x: -8.6, z: -11.2 + i, ry: 1.57 }, { name: "A waiter", colors, collide: false, faceLulu: false }); q.p.obj.visible = false; if (low()) dressed(rt, q, null); return q; });
}
export const alive = B => CAST.map(c => c.id).filter(id => B.Q.has(id));
/** In their chair at the table. */
export function sitAt(B, id) { const q = B.Q.get(id), s = seatOf(id); if (!q) return; B.move = B.move.filter(m => m.q !== q); q.stunt = false; q.collide = false; q.p.obj.visible = true; q.p.obj.position.set(s.x, 0.03, s.z); q.p.obj.rotation.set(0, s.ry, 0); q.ry = s.ry; q.pose = id === "nochum" ? { sit: true, sleep: true } : { sit: true }; q.still = true; shade(q, false); }
/** Back in the parlor, or standing anywhere. */
export function standAt(B, id, x, z, ry, sit = false) { const q = B.Q.get(id); if (!q) return; B.move = B.move.filter(m => m.q !== q); q.stunt = false; q.collide = true; q.p.obj.visible = true; q.p.obj.position.set(x, 0, z); q.p.obj.rotation.set(0, ry, 0); q.ry = ry; q.pose = sit ? { sit: true } : {}; q.still = false; shade(q, true); }
export const toParlor = B => { for (const id of alive(B)) { const [x, z, ry, how] = SPOTS[id]; standAt(B, id, x, z, ry, how === "sit"); } };
/** Walk along a path; resolves there. */
export function send(B, q, path, speed = 1.6) { B.move = B.move.filter(m => m.q !== q); return new Promise(res => { q.stunt = true; q.p.obj.visible = true; B.move.push({ q, path: path.slice(), speed, res }); }); }

export function peopleTick(rt, B, dt, fast) {
    for (let i = B.move.length - 1; i >= 0; i--) {
        const m = B.move[i], o = m.q.p.obj, w = m.path[0]; if (!w) { B.move.splice(i, 1); m.q.stunt = false; m.q.ry = o.rotation.y; m.res(); continue; }
        const dx = w[0] - o.position.x, dz = w[1] - o.position.z, d = Math.hypot(dx, dz), s = m.speed * dt * (fast ? 5 : 1);
        if (d <= Math.max(0.05, s)) { o.position.x = w[0]; o.position.z = w[1]; m.path.shift(); } else { o.position.x += dx / d * s; o.position.z += dz / d * s; m.q.p.face(w[0], w[1], dt, 9); }
        m.q.p.update(dt, Object.assign({ walk: m.speed }, m.q.pose && m.q.pose.sit ? {} : m.q.pose));
    }
    // (they look about: whose back is turned, and for how long)
    if (B.mill) for (const q of B.Q.values()) {
        if (q.stunt || q.still || q.pose.sit || q.held > 0) { if (q.held > 0) q.held -= dt; if (!(q.held > 0)) continue; }
        if (!(q.held > 0) && (q.turn -= dt) <= 0) { q.turn = 4 + Math.random() * 5; q.ry += (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 1.3); if (Math.random() < 0.3) q.p.act(["shrug", "sigh", "look", "yawn", "fiddle"][Math.floor(Math.random() * 5)]); }
        const o = q.p.obj, d = Math.atan2(Math.sin(q.ry - o.rotation.y), Math.cos(q.ry - o.rotation.y)); o.rotation.y += d * Math.min(1, dt * 3);
    }
}
/** The bibs, on whoever is there (and on her). */
export function bibs(rt, B) {
    const I = B.T.I.bib; let i = 0; const put = p => { const b = p.limbs.Body || p.obj; b.updateWorldMatrix(true, false); I.setMatrixAt(i++, b.matrixWorld); };
    for (const q of B.Q.values()) if (q.p.obj.visible && !q.noBib && !(q.camA < 0.6) && i < 12) put(q.p);
    if (B.bibbed && rt.lulu.obj.visible && !(rt.selfFaded && rt.selfA < 0.6) && !B.noLulu) put(rt.lulu); const n = i; for (; i < 13; i++) I.setMatrixAt(i, _m.makeScale(0.0001, 0.0001, 0.0001)); I.count = Math.max(1, n); I.instanceMatrix.needsUpdate = true;
}
/** Fifteen real people in one room: a few steps off each is drawn with a lighter copy of the same figure (made one a frame, thrown away with the room). */
const THIN = { low: 3.2, medium: 6.0 };
export function lighter(rt, B) {
    const at = THIN[(ctx.gfx && ctx.gfx.tier) || "medium"]; if (!at) return; const cam = rt.set.camera.position; let made = false; B.thin || (B.thin = new Map());
    for (const q of rt.people) {
        const m = q.p.obj.children[0], G = q.p.bake && q.p.bake.geo; if (!G || !m || m.name !== "NpcSkin" || !q.p.obj.visible) continue; const o = q.p.obj.position, d = Math.hypot(o.x - cam.x, o.y + 1 - cam.y, o.z - cam.z), far = d > at + (q.hgThin ? -0.5 : 0.5); if (far === !!q.hgThin) continue;
        if (far && !B.thin.has(G)) { if (made) continue; made = true; try { B.thin.set(G, rt.own(thinSkin(G, 0.05, 0.6))); } catch (e) { B.thin.set(G, G); } } q.hgThin = far; m.geometry = far ? B.thin.get(G) : G;
    }
}
export const unthin = rt => { for (const q of rt.people || []) if (q.hgThin) { q.p.obj.children[0].geometry = q.p.bake.geo; q.hgThin = false; } };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
