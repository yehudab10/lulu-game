// features/react/walkup.js — 🚶 THE PERSON HERSELF walks up (the coordinator's review: "a player must SEE the person").
// A street situation (or a named street line — a rival, an overheard secret) is the cast member's OWN figure: her look is
// fixed per person (LOOKS: a town model + her colours, the same every time — core/people.js › spawnPerson, the way the
// town's people and the cameos are made). She appears ~8 m off, walks up to ~1.8 m from Lulu (or stops a few steps away),
// turns to her and waves; the one line goes in a bubble over HER head; the ✋ sits on her. If no clear, on-screen spot can
// be found (a wall, a building, the camera) she isn't placed at all — the caller waits and tries later (never a ✋ on
// empty ground, never a stranger wearing her name). leave(): she turns and walks off a few steps, then she's gone.
// One figure at a time; an actor only while she's out (no per-frame cost otherwise).
import * as THREE from "three";
import { ctx, addActor } from "../../core/ctx.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { LIFE } from "../town/life.js";
import { person } from "./cast.js";

const OLD_W = "town_mw_bubby", MOM = "town_mom", LOCAL = "town_local", MAN = "npcMan", WOMAN = "npcWoman", KID = "npcKid", YOUNG = "town_brooklyn", SUIT = "town_agent";
/** Each person's look: [model, colours] (Top / Bottom / Hair / Shoes — the town models' material names). */
export const LOOKS = {
    feldman: [OLD_W, { Top: "#7B1FA2", Bottom: "#4A148C", Hair: "#BDBDBD" }],
    grossman: [LOCAL, { Top: "#8D6E63", Bottom: "#3E2723", Hair: "#E0E0E0" }],
    pincus: [LOCAL, { Top: "#33691E", Bottom: "#263238", Hair: "#F5F5F5" }],
    gold: [MOM, { Top: "#AD1457", Bottom: "#263238", Hair: "#3E2723" }],
    yanky: [KID, { Top: "#1565C0", Bottom: "#263238", Hair: "#5D4037" }],
    malka: [WOMAN, { Top: "#C2185B", Bottom: "#37474F", Hair: "#BF360C" }],
    yossi: [YOUNG, { Top: "#00838F", Bottom: "#212121", Hair: "#212121" }],
    kvetchman: [MOM, { Top: "#455A64", Bottom: "#212121", Hair: "#9E9E9E" }],
    ima: [MOM, { Top: "#7E57C2", Bottom: "#311B92", Hair: "#4E342E" }],
    rubin: [OLD_W, { Top: "#FFF8E1", Bottom: "#A1887F", Hair: "#D7CCC8" }],
    chaim: [MAN, { Top: "#5D4037", Bottom: "#212121", Hair: "#3E2723" }],
    gabbai: [LOCAL, { Top: "#212121", Bottom: "#212121", Hair: "#9E9E9E" }],
    rebbetzin: [MOM, { Top: "#8E24AA", Bottom: "#212121", Hair: "#212121" }],
    knish: [SUIT, { Top: "#283593", Bottom: "#1A237E" }],
    pomerantz: [SUIT, { Top: "#1A3A6B", Bottom: "#0D1B3E" }],
    moti: [MAN, { Top: "#FFFFFF", Bottom: "#D84315", Hair: "#212121" }],
    mayor: [SUIT, { Top: "#4E342E", Bottom: "#212121" }],
    sal: [SUIT, { Top: "#C9A227", Bottom: "#212121" }],
    lefkowitz: [WOMAN, { Top: "#00695C", Bottom: "#212121", Hair: "#5D4037" }],
};
const FALLBACK = [LOCAL, MAN, WOMAN, "luluPerson"];

export const W = { fig: null, actor: null };
const SPEED = 1.5, STAND = 1.8, FROM = 8, AWAY = 7;
const _v = new THREE.Vector3();

/** The model for `id` (her own, or the nearest loaded stand-in in HER colours). */
function lookOf(id) {
    const L = LOOKS[id] || [MAN, { Top: person(id).color || "#607D8B" }];
    const key = [L[0]].concat(FALLBACK).find(k => models[k]);
    return key ? { key, colors: L[1] } : null;
}
const occl = () => { try { return (ctx.town && ctx.town.active && ctx.town.occluders) || []; } catch (e) { return []; } };
const inRect = (x, z, R, m = 0.7) => R.some(r => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
function clearLine(ax, az, bx, bz, R) {
    for (let k = 0; k <= 8; k++) { const t = k / 8; if (inRect(ax + (bx - ax) * t, az + (bz - az) * t, R)) return false; }
    return true;
}
function onScreen(x, y, z, lim = 0.82) {
    const cam = ctx.camera;
    if (!cam) return true;
    _v.set(x, y + 1.2, z).project(cam);
    return _v.z < 1 && Math.abs(_v.x) < lim && Math.abs(_v.y) < lim;
}
/** A spot for her: { sx, sz (where she appears), tx, tz (where she stops) } — clear of buildings, on screen; null = none. */
export function findSpot(stand = STAND, from = FROM) {
    const me = ctx.foot && ctx.foot.pos;
    if (!me) return null;
    const R = occl(), y = (ctx.foot.obj && ctx.foot.obj.position.y) || 0;
    const cam = ctx.camera ? ctx.camera.position : { x: me.x, z: me.z - 5 };
    const toCam = Math.atan2(cam.x - me.x, cam.z - me.z);
    // beside her, a little toward the camera first (so the player sees her face), then wider
    const offs = [0.9, -0.9, 0.6, -0.6, 1.3, -1.3, 0.35, -0.35, 1.7, -1.7];
    for (const o of offs) {
        const a = toCam + o, ux = Math.sin(a), uz = Math.cos(a);
        const tx = me.x + ux * stand, tz = me.z + uz * stand, sx = me.x + ux * from, sz = me.z + uz * from;
        if (inRect(tx, tz, R) || inRect(sx, sz, R) || !clearLine(sx, sz, tx, tz, R)) continue;
        if (!onScreen(tx, y, tz)) continue;
        return { sx, sz, tx, tz, y };
    }
    return null;
}

/** Bring `id` out to her. opts { say (the line), stand, pass (true: a line in passing — no ✋, she walks on) } →
 *  the figure { id, p, obj, state } | null (couldn't place her: try again later). */
export function bring(id, opts = {}) {
    if (W.fig) return null;
    if (ctx.state !== "footRun" || !ctx.foot || !ctx.foot.pos) return null;
    const look = lookOf(id);
    if (!look) return null;
    const at = findSpot(opts.stand || (opts.pass ? 4 : STAND), opts.pass ? 6 : FROM);
    if (!at) return null;
    let p;
    try { p = spawnPerson(look.key, { colors: look.colors }); } catch (e) { return null; }
    p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
    p.obj.position.set(at.sx, at.y, at.sz);
    p.obj.userData.reactWho = id;
    p.obj.name = "react:" + id;
    const parent = (LIFE.on && LIFE.T && LIFE.T.root && LIFE.T.root.parent) || ctx.scene;
    parent.add(p.obj);
    const fig = W.fig = { id, p, obj: p.obj, state: "in", t: 0, to: { x: at.tx, z: at.tz }, say: opts.say || "", said: false, waveT: 0, pass: !!opts.pass, talkT: 0, onArrive: opts.onArrive || null };
    p.obj.rotation.y = Math.atan2(at.tx - at.sx, at.tz - at.sz);
    W.actor = addActor({ foot: true, update: dt => tick(dt) });
    return fig;
}
/** She turns and walks off (a few steps, then she's gone). */
export function leave() {
    const f = W.fig;
    if (!f || f.state === "out") return;
    const me = ctx.foot && ctx.foot.pos;
    const ax = me ? f.obj.position.x - me.x : 1, az = me ? f.obj.position.z - me.z : 0, n = Math.hypot(ax, az) || 1;
    f.to = { x: f.obj.position.x + (ax / n) * AWAY, z: f.obj.position.z + (az / n) * AWAY };
    f.state = "out"; f.t = 0;
}
/** Gone at once (she left the street: a car, a room, the run ended). */
export function drop() {
    const f = W.fig;
    W.fig = null;
    if (f && f.obj.parent) f.obj.parent.remove(f.obj);
}
/** She's talking (the dialog is open): face her, talk. */
export function talking(on = true) { if (W.fig) W.fig.talkT = on ? 999 : 0; }

function tick(dt) {
    const f = W.fig;
    if (!f) return false;
    if (ctx.state !== "footRun" && ctx.state !== "footScript") { drop(); return false; }
    f.t += dt;
    const o = f.obj, me = ctx.foot && ctx.foot.pos;
    let walk = 0;
    if (f.state === "in" || f.state === "out") {
        const dx = f.to.x - o.position.x, dz = f.to.z - o.position.z, d = Math.hypot(dx, dz);
        if (d > 0.08 && f.t < 12) {
            const step = Math.min(d, SPEED * dt);
            o.position.x += dx / d * step; o.position.z += dz / d * step;
            f.p.face(f.to.x, f.to.z, dt, 10);
            walk = SPEED;
        } else if (f.state === "in") {
            f.state = "here"; f.t = 0; f.waveT = 1.6;
            if (f.say && !f.said) { f.said = true; try { ctx.foot.say(o, f.say, 3.4, { own: true }); } catch (e) { /* */ } }
            if (f.onArrive) { try { f.onArrive(f); } catch (e) { /* */ } }
        } else { drop(); return false; }
    }
    if (f.state === "here") {
        if (me) f.p.face(me.x, me.z, dt, 8);
        if (f.pass && f.t > 3.6) leave();
    }
    if (f.waveT > 0) f.waveT -= dt;
    if (f.talkT > 0) f.talkT -= dt;
    try { f.p.update(dt, { walk, wave: f.waveT > 0, talk: f.talkT > 0 || (f.state === "here" && f.t < 3) }); } catch (e) { /* */ }
    return true;
}

/** Tests: where she is to Lulu → { id, d, facing (cos of the angle between her facing and Lulu), onScreen, state } */
export function probe() {
    const f = W.fig, me = ctx.foot && ctx.foot.pos;
    if (!f || !me) return null;
    const o = f.obj, dx = me.x - o.position.x, dz = me.z - o.position.z, d = Math.hypot(dx, dz) || 1;
    const fx = Math.sin(o.rotation.y), fz = Math.cos(o.rotation.y);
    return { id: f.id, d: Math.round(d * 100) / 100, facing: Math.round((fx * dx / d + fz * dz / d) * 100) / 100, onScreen: onScreen(o.position.x, o.position.y, o.position.z, 1), state: f.state, inScene: !!o.parent };
}
