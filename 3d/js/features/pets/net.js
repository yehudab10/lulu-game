// features/pets/net.js — 🐾 EVERY PLAYER SEES IT (AGENTS golden rule 11): her pet rides the update she already sends.
//   OUT  `d.pe = [wire, letter, dx×10, dz×10, heading×100]` — which pet (rules.js › toWire: species, look, picked name,
//        clothes, ≤ 9 characters), what it is doing (companion.js › STATE: w follow · s sit · l lie · c in her car ·
//        p on her shoulder · d waiting at a door) and where, from where SHE is. ~30 bytes on her 5-a-second update:
//        0 extra messages. In a 🎉 group the same five ride the group's snapshot (`d.x.pe`).
//        A trick / a pat / a throw = ONE small reliable event (`ctx.mp.event("pet", { a: [kind, trick] })`; ≥ 2 s apart).
//   IN   a real animal from the kit beside each player near her (≤ MAX, the nearest), in the street, in her car, on her
//        shoulder, in a public room, waiting where she left it. Nothing is trusted: a bad wire form = no pet.
//   ✋   another player can pet it: a heart on both screens (one "petpat" event, ≥ TUNE.strangerPetGap s) — nothing paid,
//        nothing taken, nothing that could annoy: the owner's pet wiggles, that's all.
// Never edits the relay: `d.pe` is relayed verbatim like every other field.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { current as room } from "../interiors/engine.js";
import { floater } from "../foot/bubbles.js";
import { TUNE, ITEMS, NAMES, TRICKS } from "./data.js";
import { Companion, STATE } from "./companion.js";
import { live, isOn, S, wearDefs, along } from "./index.js";
import { W, worldApi, seatY, seatScale } from "./world.js";
import * as R from "./rules.js";
import { lookup } from "./names.js";
import { under } from "./ground.js";

const MAX = 4, SEAT = [-0.52, 0.6, -0.3], SHOULDER = [-0.42, 1.36, 0.0];
export const N = { pups: new Map(), lastShow: -9, lastPat: -9, t: 0, near: null, sent: 0, got: 0, log: [], wait: [] };
const party = () => !!(ctx.party && ctx.party.active);
const _v = new THREE.Vector3();

// ── OUT ──
/** Her pet for the wire right now (null = none with her). multiplayer/index.js asks every tick. */
export function wireNow() {
    const c = W.comp;
    if (!live() || !c || !W.petId) return null;
    const p = along();
    if (!p || p.id !== W.petId) return null;
    let letter = c.letter, dx = 0, dz = 0, h = c.h;
    if (W.where === "car") { if (!c.group.visible) return null; letter = STATE.car; h = 0; }
    else if (W.where === "shoulder") { letter = STATE.perch; h = 0; }
    else if (W.room && W.room.waits) { letter = STATE.wait; const f = ctx.foot && ctx.foot.pos; if (!f) return null; dx = c.x - f.x; dz = c.z - f.z; }
    else if (W.room) { const rt = room(); if (!rt || !rt.lulu) return null; dx = c.x - rt.lulu.obj.position.x; dz = c.z - rt.lulu.obj.position.z; }
    else if (W.where === "foot") { const f = ctx.foot && ctx.foot.pos; if (!f || !c.group.visible) return null; if (!ctx.foot.petAt) { dx = c.x - f.x; dz = c.z - f.z; } }
    else return null;
    const q = v => Math.max(-400, Math.min(400, Math.round(v * 10)));
    return [R.toWire(p), letter, q(dx), q(dz), Math.round((((h % 6.2832) + 6.2832) % 6.2832) * 100)];
}
let lastX = "";
function partyOut() {
    if (!ctx.party || !ctx.party.setX) return;
    const w = party() ? wireNow() : null, k = w ? w.join() : "";
    if (k !== lastX) { lastX = k; try { ctx.party.setX("pe", w); } catch (e) { /* not in a group */ } }
}
on("pets:show", e => {
    if (!e || N.t - N.lastShow < 2) return;
    N.lastShow = N.t; N.sent++;
    const a = [e.kind, e.trick || ""];
    try { if (ctx.mp && ctx.mp.event) ctx.mp.event("pet", { a }); } catch (err) { /* offline */ }
    try { if (party() && ctx.party.broadcast) ctx.party.broadcast("pet", a[0], a[1]); } catch (err) { /* alone */ }
});

// ── IN ──
const valid = pe => (Array.isArray(pe) && pe.length === 5 ? R.fromWire(pe[0]) : null);
function pup(key, pe) {
    const d = valid(pe);
    if (!d) return null;
    let P = N.pups.get(key);
    if (P && P.wire !== pe[0]) { P.comp.dispose(); N.pups.delete(key); P = null; }
    if (!P) {
        if (N.pups.size >= MAX + 2) return null;
        const wear = wearDefs(d.wear);
        P = { key, wire: pe[0], d, comp: new Companion({ sp: d.sp, look: d.look }, { wear, remote: true, tier: "low" }), name: NAMES[d.sp][d.name], who: null, seen: 0, letter: "", parent: null, x: 0, z: 0 };
        N.pups.set(key, P);
    }
    P.seen = N.t; P.letter = pe[1];
    return P;
}
const FEET = { y: 0, rt: null }, ground = (c, dt) => (FEET.rt ? (FEET.rt.groundAt ? FEET.rt.groundAt(c.x, c.z) || 0 : 0) : under(c, FEET.y, dt));
/** Put a puppet where its owner says: base = her place on THIS screen (+ what to hang it on for a car / a shoulder). */
function drive(P, pe, base, dt, o) {
    const c = P.comp, g = c.group, letter = pe[1];
    const attach = letter === STATE.car ? o.car : letter === STATE.perch ? o.person : null;
    if (letter === STATE.car || letter === STATE.perch) {
        if (!attach) { g.visible = false; return; }
        if (g.parent !== attach) attach.add(g);
        const s = letter === STATE.car ? SEAT : SHOULDER;
        g.visible = true; g.position.set(s[0], letter === STATE.car ? seatY(c, s[1]) : s[1], s[2]); g.rotation.set(0, 0, 0);
        g.scale.setScalar(c.animal.scale / (attach.scale.x || 1) * (letter === STATE.car ? seatScale(c) : 1.2));
        if (letter === STATE.car) { g.rotation.y = -0.35; c.animal.mood((o.speed || 0) > 3 ? 1 : 0.3); }
        if (c.animal.blob) c.animal.blob.visible = false;
        if (letter === STATE.car) c.animal.flap(Math.max(0, Math.min(1, ((o.speed || 0) - 3) / 14)));
        if (!c.busy) c.animal.set(letter === STATE.car ? "ride" : "perch"); else { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; }
        c.animal.update(dt);
        attach.getWorldPosition(_v); P.x = _v.x; P.z = _v.z; c.x = P.x; c.z = P.z;
        return;
    }
    if (g.parent !== o.scene) { o.scene.add(g); c.placed = false; g.scale.setScalar(c.animal.scale); g.rotation.set(0, 0, 0); c.animal.flap(0); if (c.animal.blob) c.animal.blob.visible = true; }
    g.visible = true;
    const ride = o.seat >= 0 && ctx.mp && ctx.mp.sitSpot && ctx.mp.sitSpot(o.seat, o.person && o.person.parent), at = ride && ride.pet;          // (its owner is at a ship's wheel: it sits where that seat keeps a pet)
    if (at) { c.x = at.x; c.y = at.y; c.z = at.z; c.h = at.h; c.v = 0; c.fresh = true; c.animal.set(c.animal.clips.sit ? "sit" : "idle"); c.animal.update(dt); c.sync(); }
    else { FEET.y = o.y || 0; FEET.rt = o.rt || null; c.puppet(base.x + pe[2] / 10, base.z + pe[3] / 10, pe[4] / 100, letter, dt, ground); }
    if (o.scene === ctx.scene) c.walkOn(o.person ? o.person.userData.person || null : null, !!o.person && letter !== STATE.wait && !c.busy, dt);
    P.x = c.x; P.z = c.z;
}
function tick(dt) {
    N.t += dt;
    partyOut();
    const want = [], rt = ctx.state === "interior" ? room() : null, cam = ctx.camera && ctx.camera.position;
    if (!rt && ctx.mp && ctx.mp.eachGhost) {
        ctx.mp.eachGhost((id, p, g) => {
            if (!p.pe) return;
            const shown = g.shown && g.obj.visible;
            if (shown) want.push({ who: p.un ? { room: p.room || (ctx.mp.roomPath ? ctx.mp.roomPath() : ""), rid: p.id, t: p.un } : null, key: id, pe: p.pe, base: g.obj.position, d: cam ? g.obj.position.distanceToSquared(cam) : 0, o: { scene: ctx.scene, car: p.m === 0 ? g.obj : null, person: g.person ? g.person.obj : null, speed: p.drawnMps || 0, y: p.f ? p.f[2] / 10 : 0, seat: p.f && p.f[0] === 11 && p.f.length > 3 ? p.f[3] : -1 } });
        });
        // a pet WAITING at a door stays where it sat down while its owner is inside (her ghost is gone; her pet isn't)
        const peers = ctx.mp._debug && ctx.mp._debug.peers;
        if (peers) for (const [key, P] of N.pups) { const p = peers[key]; if (p && p.pe && p.pe[1] === STATE.wait && !want.some(w => w.key === key) && P.letter && P.comp.group.parent === ctx.scene) want.push({ key, pe: p.pe, hold: true, d: cam ? cam.distanceToSquared(_v.set(P.x, 0, P.z)) : 0 }); }
    }
    if (rt && rt.ready && !rt.disposed && ctx.mp && ctx.mp.roomPeers) {
        let peers = []; try { peers = ctx.mp.roomPeers() || []; } catch (e) { peers = []; }
        for (const p of peers) if (p.pe && p.in && p.pe[1] !== STATE.wait && p.pe[1] !== STATE.car) want.push({ who: p.un ? { room: p.room || (ctx.mp.roomPath ? ctx.mp.roomPath() : ""), rid: p.id, t: p.un } : null, key: "r:" + p.id, pe: p.pe, base: { x: p.in[2] / 100, z: p.in[3] / 100 }, d: 0, o: { scene: rt.set.scene, car: null, person: null, rt } });
    }
    if (!rt && party() && ctx.party.members && ctx.party.remoteCar) {
        let ms = []; try { ms = ctx.party.members() || []; } catch (e) { ms = []; }
        for (const m of ms) {
            const uid = m && (m.uid || m.id || m), pr = uid && ctx.party.peer(uid), rc = uid && ctx.party.remoteCar(uid), pe = pr && pr.x && pr.x.pe;
            if (!pe || !rc || !rc.shown || !valid(pe)) continue;
            want.push({ key: "pt:" + uid, pe, base: { x: rc.x, z: rc.z }, d: cam ? cam.distanceToSquared(_v.set(rc.x, 0, rc.z)) : 0, o: { scene: ctx.scene, car: !rc.foot && rc.v ? rc.v.root : null, person: rc.walker ? rc.walker.obj : null, speed: rc.speed || 0, y: rc.footY || 0, seat: rc.anim === 11 ? rc.prop : -1 } });
        }
    }
    want.sort((a, b) => a.d - b.d);
    const keep = new Set();
    for (const w of want.slice(0, MAX)) {
        const P = pup(w.key, w.pe);
        if (!P) continue;
        keep.add(w.key);
        if (w.who) P.who = w.who;
        if (w.hold) { FEET.y = P.comp.gy || 0; FEET.rt = null; P.comp.puppet(P.x, P.z, P.comp.h, STATE.wait, dt, ground); continue; }
        drive(P, w.pe, w.base, dt, w.o);
    }
    for (const [key, P] of N.pups) if (!keep.has(key)) { P.comp.dispose(); N.pups.delete(key); }
    // (a show that came before its pet was drawn — the room she just joined says hello before her new room's states
    //  rebuild the visiting pets: it waits here a moment for the pet, then plays)
    if (N.wait.length) { const w = N.wait; N.wait = []; for (const x of w) show(x.key, x.kind, x.trick, x.peer, x.until); }
    // two dogs say hello: hers looks at the nearest visiting dog, and it looks back (each screen does its own half)
    N.near = null;
    const c = W.comp, me = ctx.foot && ctx.foot.pos;
    let bd = 2.6, np = null, hd = 2.2;
    for (const P of N.pups.values()) {
        if (P.letter === STATE.car || P.letter === STATE.perch || !P.comp.group.visible) continue;
        if (c && W.where === "foot" && c.sp === "dog" && P.d.sp === "dog") { const d = Math.hypot(P.x - c.x, P.z - c.z); if (d < bd) { bd = d; np = P; } }
        if (me && ctx.state === "footRun") { const d = Math.hypot(P.x - me.x, P.z - me.z); if (d < hd) { hd = d; N.near = P; } }
    }
    if (np && !c.busy && !W.fetch) { W.greet = 0.3; W.greetAt = { x: np.x, z: np.z }; if (!np.comp.busy) { np.comp.animal.lookAt(_v.set(c.x, 0.3, c.z)); np.comp.animal.wag(1); } }
}
hook("tick", dt => { if (!isOn() || ctx.paused) { if (N.pups.size && !isOn()) clear(); return; } tick(dt); });
function clear() { for (const P of N.pups.values()) P.comp.dispose(); N.pups.clear(); N.wait.length = 0; }
on("title", clear);
on("interior:enter", clear); on("interior:exit", clear);

// a trick / a pat / a throw from its owner
const WAIT_S = 2;
function show(key, kind, trick, peer, until = 0) {
    let P = N.pups.get(key) || N.pups.get("r:" + key);
    if (!P && peer) { const peers = (ctx.mp._debug && ctx.mp._debug.peers) || {}; for (const [k, Q] of N.pups) if (peers[k] === peer || (peer.id != null && k === "r:" + peer.id)) { P = Q; break; } }
    if (!P && (!until ? N.wait.length < 8 : N.t < until)) { N.wait.push({ key, kind, trick, peer, until: until || N.t + WAIT_S }); return; }
    if (!P) { N.log.push({ key, kind, miss: "nobody", have: [...N.pups.keys()].join() }); return; }
    if (P.comp.busy) { N.log.push({ key, kind, miss: "busy", have: [...N.pups.keys()].join() }); return; }
    N.got++;
    const t = TRICKS.find(x => x.id === trick), c = P.comp;
    if (kind === "trick" && t && t.for.includes(P.d.sp)) { c.act(t.anim, null); if (trick === "speak") worldApi.voice(P.d.sp); }
    else if (kind === "pet") c.act("happy", 1.4);
    else if (kind === "eat") c.act("eat", 2.2);
    N.log.push({ key, kind, trick }); if (N.log.length > 20) N.log.shift();
}
// (a "late" event came in the hello of a room she just joined — what happened there before she came. One from the last
//  few seconds is NOT old news: she was changing rooms as it happened (getting out of the car moves her from the lobby to
//  her place's room) — a trick done in that second was lost: the paw never showed on her screen. Older ones stay dropped.)
const FRESH_MS = 3000;
const stale = e => e.late && !(Number.isFinite(e.st) && ctx.worldClock && ctx.worldClock.synced && ctx.worldClock.now() - e.st <= FRESH_MS);
on("mp:event", e => {
    if (!e || !isOn() || stale(e)) return;
    if (e.k === "pet" && e.d && Array.isArray(e.d.a)) show(e.from, String(e.d.a[0]), String(e.d.a[1] || ""), e.peer);
    else if (e.k === "petpat") {                        // somebody petted MINE: only if they really are beside it
        const c = W.comp, p = e.peer;
        if (!c || !p || p.drawnX == null || W.where !== "foot" || c.busy || W.fetch) return;
        if (Math.hypot(p.drawnX - c.x, p.drawnZ - c.z) > 5) return;
        c.act("happy", 1.4); worldApi.heart(3);
        N.log.push({ key: e.from, kind: "patted", clip: c.animal.clip });
    }
});
on("party:bc", e => { if (e && e.k === "pet" && e.p && isOn()) show("pt:" + (e.p.uid || e.p), String((e.a || [])[0]), String((e.a || [])[1] || "")); });

/** The name THIS player sees on someone else's pet: the typed one only when the relay has passed it; else its list name. */
const nameFor = P => (P.d.cn && P.who && lookup(P.who, P.d.cn)) || P.name;
// ✋ another player's pet
const spot = {
    r: 2.0, short: "PET", ambient: true,
    pos() { const P = N.near; return P && isOn() && ctx.state === "footRun" && !W.menu ? { x: P.x, z: P.z } : null; },
    label() { return N.near ? `🐾 PET ${nameFor(N.near).toUpperCase()}` : null; },
    act() {
        const P = N.near; if (!P) return;
        if (!P.comp.busy) P.comp.act("happy", 1.4);
        floater(P.comp.group, "♥", "#FF6B9A", 1.2, 0.9);
        if (N.t - N.lastPat >= TUNE.strangerPetGap) { N.lastPat = N.t; try { if (ctx.mp && ctx.mp.event) ctx.mp.event("petpat", {}); } catch (e) { /* offline */ } }
    },
};
if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); else on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });       // (this module loads after boot)

/** The names of the farm animals other players near her have along (the herd doesn't draw those twice). */
export const guests = () => { const o = []; for (const P of N.pups.values()) if (P.d.sp === "goat" || P.d.sp === "goose") o.push(P.name); return o; };
export const netDebug = () => ({ sent: N.sent, got: N.got, log: N.log.slice(), mine: wireNow(), pups: [...N.pups.values()].map(P => ({ key: P.key, sp: P.d.sp, look: P.d.look, name: P.name, shown: nameFor(P), typed: P.d.cn || 0, wear: P.d.wear, letter: P.letter, x: +P.x.toFixed(2), z: +P.z.toFixed(2), y: +P.comp.y.toFixed(2), clip: P.comp.animal.clip, visible: P.comp.group.visible, attached: P.comp.group.parent && P.comp.group.parent !== ctx.scene ? (P.comp.group.parent.type || "obj") : "" })) });
