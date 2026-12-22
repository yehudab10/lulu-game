// features/animals/doors.js — 🚪 EVERY DOOR ANSWERS AN ANIMAL (rule 14: a person says no, the door is open anyway). Until now a room took
// her in and left the animal on the step without a word. Now it comes in with her (her own pet or a guest), whoever is in charge
// says something, the animal answers, they give up; and a goat finds the paperwork. In a place where that isn't right (data.js ›
// HOLD: a shul, a yeshiva, a school) it stays outside, and when she comes out somebody has been holding the rope.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { current } from "../interiors/engine.js";
import { W, worldApi } from "../pets/world.js";
import { TUNE, HOLD, NEVER, KIND, SAY, CHEWED, ANIMAL_WORD, VOICE_LINE, L } from "./data.js";
import { eatErrand, bleat } from "./mind.js";
import { SAY_GOOSE, SAY_VOICE } from "./jobs-data.js";
import { repeat } from "./parrot.js";
import { voice } from "../farm/voices.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)], fits = (id, list) => list.some(p => id === p || id.startsWith(p));
export const D = { rt: null, id: "", t: 0, kind: "", who: null, said: 0, chewAt: 0, ex: null, held: null, last: {}, seen: 0, answers: 0, log: [], wild: -1e9 };
const on1 = () => !!(ctx.animals && ctx.animals.on);
/** Which kind of place is this (data.js › KIND)? */
export const kindOf = id => KIND.find(([, ids]) => fits(id, ids)) || KIND[KIND.length - 1];
/** Does an animal stay outside here? (pets/index.js › waitsAt asks; before this feature nearly every room said yes) */
export const staysOut = id => fits(id, HOLD) || fits(id, NEVER);
export const held = id => fits(id, HOLD);

const _s = new THREE.Vector3();
/** Is this person in her picture right now (a joke said by somebody she can't see is no joke)? */
export function seen(o) {
    const cam = (ctx.view && ctx.view.camera) || ctx.camera; if (!cam || !o) return false;
    o.getWorldPosition(_s); _s.y += 1.5; _s.project(cam); return _s.z < 1 && Math.abs(_s.x) < 0.86 && Math.abs(_s.y) < 0.9;
}
const there = r => !!(r && r.p && r.p.obj && r.p.obj.visible);
/** Who answers: the one in charge, else whoever stands nearest — of the people she can see. */
function speaker(rt, who, any = false) {
    const ok = r => there(r) && (any || seen(r.p.obj));
    for (const id of who) { const r = (rt.people || []).find(p => String(p.id).startsWith(id) && ok(p)); if (r) return r; }
    const me = rt.lulu.obj.position; let best = null, bd = 14;
    for (const r of rt.people || []) { if (!ok(r)) continue; const o = r.p.obj.position, d = Math.hypot(o.x - me.x, o.z - me.z); if (d < bd) { bd = d; best = r; } }
    return best;
}
// (both a tick later: features/pets/rooms.js listens after this module — it puts the animal in the room / back on the step first)
on("interior:enter", e => { D.rt = null; D.out = ""; dropHolder(); D.into = (e && e.id) || ""; });
on("interior:exit", e => { D.out = (e && e.id) || D.id; D.rt = null; D.into = ""; });
function enter(e) {
    const rt = current(); if (!on1() || !rt || !W.comp || !W.room || W.room.waits) return;
    const [kind, , who] = kindOf(e.id), g = SAY[kind], sp = W.comp.sp, said = sp === "parrot" && !(rt.data && rt.data.V && rt.data.V.mode !== "guest") ? repeat() : null;
    let pool = sp === "goat" ? g.goat : sp === "goose" ? SAY_GOOSE[kind] : g.any; if (said && !(pool && pool.length)) pool = [["Nu? Where were you?"]];
    if (!pool || !pool.length) return;
    // (never the same exchange twice running at one kind of place)
    const k = kind + ":" + (sp === "goat" || sp === "goose" ? sp : "a"); let i = Math.floor(Math.random() * pool.length); if (i === D.last[k]) i = (i + 1) % pool.length; D.last[k] = i;
    Object.assign(D, { rt, id: e.id, kind, who, t: 0, said: 0, ex: said ? [pool[i][0], said.says, said.back] : pool[i], told: said && said.told, chewAt: sp === "goat" ? TUNE.chewAfter[0] + Math.random() * (TUNE.chewAfter[1] - TUNE.chewAfter[0]) + 4 : 0 });
}
const word = () => ANIMAL_WORD[W.comp.sp] || "animal", fill = t => t.replace(/\{a\}/g, word()).replace(/\{A\}/g, word()[0].toUpperCase() + word().slice(1));
export function doorsTick(dt) {
    if (D.into) { const id = D.into; D.into = ""; enter({ id }); }
    else if (D.out) { const id = D.out; D.out = ""; if (on1() && W.comp && !W.comp.shoulder && W.where === "foot" && held(id)) holder(); }
    holderTick(dt);
    const rt = D.rt; if (!rt) return;
    if (rt.disposed || current() !== rt || !W.comp) { D.rt = null; return; }
    if (ctx.dialogOpen || (rt.lulu && rt.luluPose)) return;      // (she's talking, she's sitting: it waits)
    D.t += dt; const c = W.comp;
    if (D.said === 0 && D.t > TUNE.roomSay) {
        const r = speaker(rt, D.who, D.t > 14); if (!r) { if (D.t > 14) D.said = 3; return; }
        D.said = 1; D.by = r; D.t = 0; D.answers++; rt.bubble(fill(D.ex[0]), r.p.obj, 2.6, {}); if (r.p.act) try { r.p.act("flinch"); } catch (e) { /* no such gesture */ }
        emit("animals:answer", { room: D.id, kind: D.kind }); D.log.push({ room: D.id, kind: D.kind, who: r.id, line: D.ex[0] }); if (D.log.length > 40) D.log.shift();
    } else if (D.said === 1 && D.t > 2.5) { D.said = 2; D.t = 0; if (c.sp === "goat") { if (!W.errand) bleat(c); } else if (c.sp === "goose") { voice("honk", c.group); if (!W.errand) c.act("speak", 1.2); } else worldApi.voice(c.sp); if (D.ex[1]) c.act("speak", 1.6); rt.bubble(D.ex[1] || pickOf(VOICE_LINE[c.sp] || SAY_VOICE[c.sp] || ["…"]), c.group, D.ex[1] ? 2.4 : 1.4, {}); if (D.told) { D.told(); D.told = null; } }
    else if (D.said === 2 && D.t > (D.ex[1] ? 2.4 : 1.5)) { D.said = 3; D.t = 0; const r = D.by; if (there(r)) rt.bubble(fill(D.ex[2]), r.p.obj, 3.0, {}); }
    else if (D.said === 3 && D.chewAt && (D.chewAt -= dt) <= 0) { D.chewAt = 0; paperwork(rt, c); }
}
/** The goat finds the paperwork: beside whoever is in charge. Whose file it was, it doesn't know. */
function paperwork(rt, c) {
    const r = (D.by && D.by.p.obj.visible && D.by) || speaker(rt, D.who, true); if (!r || W.errand) return;
    const o = r.p.obj.position, dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz) || 1; if (d > 11) return;
    const at = { x: o.x + dx / d * 1.35, z: o.z + dz / d * 1.35 }, to = { x: o.x + dx / d * 0.5, y: 0.85, z: o.z + dz / d * 0.5 };
    // (a counter in the way: it stops at the counter and reaches)
    W.errand = eatErrand(at, to, { scene: rt.set.scene || rt.set, run: 2.2, onOff: () => {
        let mine = false;
        if (D.kind === "city") { const F = ctx.animals.debug.force, t = ctx.cameras && ctx.cameras.tickets ? ctx.cameras.tickets().find(t => ["new", "mailed", "late"].includes(t.stage)) : null; if (t && (F.file != null ? F.file : Math.random() < TUNE.fileOdds)) mine = ctx.cameras.lose(t.id) > 0; }
        rt.bubble(pickOf(mine ? CHEWED.mine : CHEWED[D.kind] || CHEWED.shop), r.p.obj, 3, {}); if (r.p.act) try { r.p.act("flinch"); } catch (e) { /* */ }
        emit("animals:ate", { key: "room:" + D.id, kind: "room", mine }); D.log.push({ room: D.id, ate: true, mine });
        if ((ctx.time || 0) - D.wild > 600 && ctx.react && ctx.react.did) { D.wild = ctx.time || 0; try { ctx.react.did("goatPaper", { wild: 1 }, [], D.kind === "city" ? "hall" : ""); } catch (e) { /* react is off */ } }
        return true;
    } });
}

// ── outside a shul: somebody held the rope ──
function dropHolder() { if (D.held) { D.held.p.obj.removeFromParent(); D.held = null; } }
function holder() {
    dropHolder(); const c = W.comp, key = "npcMan";
    if (!models[key]) { ensureModels([key]).catch(() => {}); return; }
    const p = spawnPerson(key, { colors: { Shirt: "#F4F1EA", Pants: "#2B2B33" } }), her = ctx.foot.pos, a = Math.atan2(c.x - her.x, c.z - her.z);
    p.obj.position.set(c.x + Math.sin(a) * 1.15, 0, c.z + Math.cos(a) * 1.15); p.obj.name = "RopeHolder"; ctx.scene.add(p.obj);
    D.held = { p, t: 0, said: false, a };
}
function holderTick(dt) {
    const H = D.held; if (!H) return;
    H.t += dt; const o = H.p.obj, her = ctx.foot && ctx.foot.pos, c = W.comp;
    if (!her || !c || ctx.state === "interior" || H.t > 16) return dropHolder();
    if (H.t < 4.6) { H.p.face(her.x, her.z, dt, 5); H.p.update(dt, { talk: H.t > 0.8 && H.t < 3.6 }); if (!H.said && H.t > 0.8) { H.said = true; D.answers++; ctx.foot.say(o, pickOf(c.sp === "goat" ? L.held : L.heldPet), 3.4, { y: 2.2, own: true }); } return; }
    if (H.t < 5.4) { H.p.update(dt, { wave: true }); return; }
    const vx = Math.sin(H.a) * 1.5, vz = Math.cos(H.a) * 1.5; o.position.x += vx * dt; o.position.z += vz * dt; H.p.face(o.position.x + vx, o.position.z + vz, dt, 6); H.p.update(dt, { walk: 1.5 });
}
