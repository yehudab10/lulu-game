// features/cityhall/protest.js — 🪧 PROTESTS ABOUT ABSURD LOCAL ISSUES (stage 4). During a town's protest hours
// (PROTEST_HOURS, the device clock), a small picket line walks a loop on the sidewalk in front of the topic's spot (city
// hall, or the pizza shop for the sauce): ~9 neighbours on homes' instanced rigs (~5 draw calls per body type), each with a
// hand-written sign (one InstancedMesh per slogan + one for the sticks), a chant passed down the line in bubbles. The topic
// follows the real day (PROTESTS); if she got the loud-honk surcharge today, the protest is about HER honking.
//   ✋ 🪧 THE PROTEST: 🪧 join in → a short rhythm chant (foot's script: press ✕ when each word lights up; 4 beats) → the
//   crowd's verdict · 📢 what's it about? · 🚶‍♀️ walk on. Honking near it: "HONK IF YOU AGREE!" — the crowd cheers.
// Nothing pays, nothing is remembered but a stat. Never real-world politics.
// 🌍 THE SAME PROTEST FOR EVERYONE THERE (ci/protest-sync; sync.js): on a shared clock (a group's, or the world's online) the
// picket line is in the same place of its loop on every screen, and the protest hours follow the shared sky. Friends in a
// group in the same town agree on ONE topic: each publishes its own (d.x.chp = [town, topic id, cheers]); her honking wins
// (the protest is about a friend's honking), else the friend with the lowest id. A friend's chant / honk → my crowd cheers
// too. Old copies publish nothing and keep their own crowd. 🧍 The crowd is SOFT-SOLID: on foot she bumps off the marchers
// (footBump, after her step each frame), in the car she's slowed and nudged back to the street with a "HEY!" — nobody is hurt (cartoon).
import * as THREE from "three";
import { ctx, on, emit, css } from "../../core/ctx.js";
import { choose, say } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { Rig, LodCrowd, crowdMaterial } from "../homes/rig.js";
import { SkinRig, skinnable, skinWorks, townSkinWanted } from "../homes/skinrig.js";
import * as H from "../../hud.js";
import { ID, PROTESTS, PROTEST_HONK, PROTEST_HOURS, PROTEST_LINES as PL, PROTEST_TUNE as K } from "./data.js";
import { S, saveSoon, inTown, townId, stat, hour, force } from "./state.js";
import { signTexture } from "./rooms.js";
import { edictTopic } from "./mayor.js";
import { MAYOR31, EDICTS } from "./data.js";
import { mode as syncMode, now as syncNow, friendsIn, setX } from "./sync.js";

const PERSON = ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"];
const LOOKS = { man: "npcMan", woman: "npcWoman" };
const TOPS = ["#E53935", "#8E24AA", "#1E88E5", "#43A047", "#FDD835", "#FB8C00", "#00ACC1", "#F06292", "#6D4C41"];
const pick = a => a[Math.floor(Math.random() * a.length)];
const h01 = (s, i) => { let h = 2166136261; const str = s + ":" + i; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
css("cityhall-chant", `
.ch-chant { position: fixed; left: 50%; bottom: 22%; transform: translateX(-50%); display: flex; gap: 8px; flex-wrap: wrap; justify-content: center;
  max-width: 92vw; pointer-events: none; z-index: 30; }
.ch-chant span { background: rgba(43,27,46,.72); color: #FFE082; border-radius: 999px; padding: 6px 14px; font: 700 18px var(--font); opacity: .55;
  transition: transform .12s, opacity .12s, background .12s; }
.ch-chant span.on { opacity: 1; transform: scale(1.18); background: #E91E63; color: #fff; }
.ch-chant span.hit { background: #43A047; color: #fff; opacity: 1; }
@media (max-width: 560px) and (min-height: 481px) { body.touch .ch-chant { bottom: 356px; } }      /* (upright: over the ✋ she claps with, not on it) */
@media (max-height: 480px) { body.touch .ch-chant { bottom: 142px; max-width: calc(100vw - 420px); gap: 5px; } body.touch .ch-chant span { font-size: 15px; padding: 4px 11px; } }      /* (sideways: the same) */
`);
export const PR = { on: null, log: [], said: false, honkT: 0, cheers: 0, seen: {}, peers: {}, pend: null, pendT: 0, bumpT: 0, bumps: 0, carBumps: 0 };
function log(ev, d = {}) { PR.log.push(Object.assign({ ev }, d)); if (PR.log.length > 40) PR.log.shift(); }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _dp = new THREE.Vector3();
const q3 = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, "XYZ"));
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun");
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
const bubble = (m, text, sec = 2.2) => { try { if (ctx.foot && ctx.foot.say && !ctx.skipping && m && m.anchor) ctx.foot.say(m.anchor, text, sec); } catch (e) { /* none */ } };

/** Is it protest time in this town right now? */
export function protestHours(town = townId()) {
    if (force.protest != null) return !!force.protest;
    const h = hour();
    return (PROTEST_HOURS[town] || []).some(([a, b]) => h >= a && h < b);
}
/** Today's topic in this town (the real day; her honking takes over the day she got the surcharge). */
/** careers' elected mayor: TOPIC_HOOK.mayor(town) → a topic about what she actually did (her tax, her meters…) | null;
 *  TOPIC_HOOK.byId(id) resolves its "mayor:<gripe>" ids for friends. */
export const TOPIC_HOOK = { mayor: null, byId: null };
export function topicToday(town = townId()) {
    if (force.topic) return force.topic === "honk" ? PROTEST_HONK : PROTESTS.find(p => p.id === force.topic) || PROTESTS[0];
    const fees = S.fees || {};
    const d = (ctx.worldDate ? ctx.worldDate() : new Date()), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    if (fees.day === day && fees.kinds && fees.kinds.honk) return PROTEST_HONK;
    try { const m = TOPIC_HOOK.mayor && TOPIC_HOOK.mayor(town); if (m) return m; } catch (e) { /* */ }      // (her policy, protested)
    if (town === "midwood") { const e = edictTopic(); if (e) return e; }        // (roadmap 31: Midwood protests the mayor's edict of the day)
    const n = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000) + (town === "midwood" ? 2 : 0);
    return PROTESTS[n % PROTESTS.length];
}

/** A topic by its id ("eruv", "honk", "edict:grocery"…) — what a friend's copy published. → topic | null */
export function topicById(id) {
    if (typeof id !== "string") return null;
    if (id === "honk") return PROTEST_HONK;
    if (/^mayor:/.test(id)) { try { return TOPIC_HOOK.byId ? TOPIC_HOOK.byId(id) : null; } catch (e) { return null; } }
    if (/^edict:/.test(id)) { const e = EDICTS.find(x => "edict:" + x.id === id); return e ? { id, at: "cityhall", signs: e.signs, chant: e.chant, about: e.about } : null; }
    return PROTESTS.find(p => p.id === id) || null;
}
/** The topic the protest in `town` is about on MY screen: my own (topicToday), or — with friends in a group in that town —
 *  the one the group agrees on: a friend's honking wins, else the lowest player id's topic. → { topic, uid } */
const PEER_KEEP = 15;
export function agreedTopic(town = townId()) {
    const mine = topicToday(town);
    let best = { topic: mine, uid: syncMode() === "party" && ctx.party ? String(ctx.party.uid || "") : "" };
    if (!best.uid) return best;
    // (what each friend last said, kept PEER_KEEP s: one late update must not flip the crowd and back)
    const T = ctx.time || 0;
    for (const f of friendsIn(town)) {
        const a = f.x && f.x.chp;
        if (Array.isArray(a) && a[0] === town && topicById(a[1])) PR.peers[f.uid] = { town, id: a[1], at: T };
    }
    const members = ctx.party && ctx.party.members ? new Set(ctx.party.members().map(String)) : new Set();
    for (const [uid, r] of Object.entries(PR.peers)) {
        if (T - r.at > PEER_KEEP || !members.has(String(uid))) { delete PR.peers[uid]; continue; }
        if (r.town !== town) continue;
        const t = topicById(r.id), f = { uid };
        if (!t) continue;
        const honk = t.id === "honk", bh = best.topic.id === "honk";
        if (honk !== bh) { if (honk) best = { topic: t, uid: String(f.uid) }; continue; }
        if (String(f.uid) < best.uid) best = { topic: t, uid: String(f.uid) };
    }
    return best;
}

/** Start the protest in the town she's in (tests: force). → bool */
export function protestStart(topic = null) {
    protestStop();
    const T = ctx.town;
    if (!T || !T.active || !T.spot) return false;
    topic = topic || agreedTopic(T.id).topic;
    const sp = (topic.at && T.spot(topic.at)) || T.spot("cityhall");
    if (!sp || sp.nx == null) return false;
    // the loop: two lines along the sidewalk's middle, LEN m long, GAP apart (n points to the street)
    const mid = { x: sp.x + sp.nx * 1.3 - sp.ux * 6, z: sp.z + sp.nz * 1.3 - sp.uz * 6 };      // (the other side of the door from the paving crew)
    const W = PR.on = { topic, town: T.id, x: mid.x, z: mid.z, ux: sp.ux, uz: sp.uz, nx: sp.nx, nz: sp.nz, len: 7, gap: 1.3, t: 0, ready: false,
        group: null, rigs: {}, signs: [], sticks: null, marchers: [], chantI: 0, chantT: 1.5, cheerT: 0, rm: null, joined: false };
    const id = T.id;
    ensureModels(Object.values(LOOKS)).then(() => { if (PR.on === W && ctx.town && ctx.town.id === id) build(W); }).catch(e => console.warn("[cityhall] protest models", e));
    if (ctx.foot && ctx.foot.addSpot) W.rm = ctx.foot.addSpot(spot);
    emit("cityhall:protest", { phase: "start", topic: topic.id, town: T.id });
    log("start", { topic: topic.id });
    return true;
}
function build(W) {
    W.group = new THREE.Group(); W.group.name = "CityhallProtest";
    ctx.scene.add(W.group);
    for (const [k, key] of Object.entries(LOOKS)) {
        if (!models[key]) continue;
        // (the town's own figures, whole up close, thinned from 12 m on, a few triangles from the far end of the avenue: they were 9 whole
        //  people of ~5,000 triangles, drawn from anywhere in town — ci/polish-home)
        let r = null;
        if (townSkinWanted() && skinnable(models[key]) && skinWorks(ctx.renderer, ctx.camera)) try { r = new SkinRig(models[key], K.marchers, { name: "protest-" + k, far: true, tier: ctx.gfx ? ctx.gfx.tier : "" }); } catch (e) { r = null; }
        W.rigs[k] = r || new Rig(models[key], PERSON, K.marchers, { name: "protest-" + k });
        W.group.add(W.rigs[k].group);
    }
    W.lod = new LodCrowd(K.marchers); W.group.add(W.lod.im);
    // the signs: one InstancedMesh per slogan (its own canvas) + one for the sticks
    const board = new THREE.BoxGeometry(0.9, 0.6, 0.03);
    W.ownGeo = [board];
    W.ownMat = [];
    W.topic.signs.forEach((txt, i) => {
        const tex = signTexture([txt], 0.9, 0.6, { bg: ["#FFFDE7", "#FFFFFF", "#FFF3E0"][i % 3], fg: ["#C62828", "#1A237E", "#1B5E20"][i % 3], font: 76 });
        const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
        W.ownMat.push(mat, tex);
        const im = new THREE.InstancedMesh(board, mat, K.marchers);
        im.count = 0; im.frustumCulled = false; im.castShadow = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        W.group.add(im); W.signs.push(im);
    });
    const stick = new THREE.BoxGeometry(0.04, 0.9, 0.04); W.ownGeo.push(stick);
    const sm = new THREE.MeshStandardMaterial({ color: "#A1887F", roughness: 0.9 }); W.ownMat.push(sm);
    W.sticks = new THREE.InstancedMesh(stick, sm, K.marchers);
    W.sticks.count = 0; W.sticks.frustumCulled = false; W.sticks.castShadow = false; W.sticks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    W.group.add(W.sticks);
    for (let i = 0; i < K.marchers; i++) {
        const r = h01(W.town + W.topic.id, i);
        const look = r < 0.5 ? "woman" : "man";
        const anchor = new THREE.Object3D(); W.group.add(anchor);
        W.marchers.push({ anchor, i, look, sign: i % W.topic.signs.length, phase: h01("p" + W.town, i) * 6, at: i / K.marchers,
            colors: { top: new THREE.Color(TOPS[Math.floor(h01("t" + W.town, i) * TOPS.length)]), bot: new THREE.Color(look === "woman" ? "#263238" : "#212121"), hair: new THREE.Color(look === "woman" ? "#5D4037" : "#3E2723") } });
    }
    W.ready = true;
}
export function protestStop() {
    const W = PR.on;
    if (!W) return;
    PR.on = null;
    if (W.rm) W.rm();
    for (const r of Object.values(W.rigs)) r.dispose();
    if (W.lod) W.lod.dispose();
    for (const im of W.signs) { if (im.parent) im.parent.remove(im); im.dispose(); }
    if (W.sticks) { if (W.sticks.parent) W.sticks.parent.remove(W.sticks); W.sticks.dispose(); }
    for (const g of W.ownGeo || []) g.dispose();
    for (const m of W.ownMat || []) m.dispose();
    if (W.group && W.group.parent) W.group.parent.remove(W.group);
    log("stop");
}
/** Loops a second (0.9 m/s along the loop). */
const loopSpeed = W => 0.9 / (2 * W.len + Math.PI * W.gap);
/** A marcher's place on the loop at loop-fraction f → { x, z, rot } */
function loopAt(W, f) {
    const L = W.len, G = W.gap, per = 2 * L + Math.PI * G, k = ((f % 1) + 1) % 1 * per;
    let a, n, dir;
    if (k < L) { a = k - L / 2; n = -G / 2; dir = 1; }
    else if (k < L + Math.PI * G / 2) { const th = (k - L) / (G / 2); a = L / 2 + Math.sin(th) * G / 2; n = -Math.cos(th) * G / 2; dir = Math.cos(th) > 0 ? 1 : -1; }
    else if (k < 2 * L + Math.PI * G / 2) { a = L / 2 - (k - L - Math.PI * G / 2); n = G / 2; dir = -1; }
    else { const th = (k - 2 * L - Math.PI * G / 2) / (G / 2); a = -L / 2 - Math.sin(th) * G / 2; n = Math.cos(th) * G / 2; dir = Math.cos(th) > 0 ? -1 : 1; }
    const x = W.x + W.ux * a + W.nx * n, z = W.z + W.uz * a + W.nz * n;
    return { x, z, rot: Math.atan2(W.ux * dir, W.uz * dir) };
}
function draw(W, dt) {
    for (const r of Object.values(W.rigs)) r.begin();
    W.lod.begin();
    const cam = ctx.camera.position;
    const signN = W.signs.map(() => 0);
    let sn = 0;
    const speed = loopSpeed(W);
    for (const m of W.marchers) {
        const P = loopAt(W, m.at + W.t * speed);
        if (m.dodge > 0) {             // (bumped: a little hop away from her, then back into the line)
            m.dodge = Math.max(0, m.dodge - dt);
            const k = Math.sin(Math.min(1, m.dodge / 0.7) * Math.PI) * 0.45;
            P.x += (m.dax || 0) * k; P.z += (m.daz || 0) * k;
        }
        m.x = P.x; m.z = P.z; m.anchor.position.set(P.x, 0, P.z);
        const ph = W.t * 5 + m.phase, bob = Math.abs(Math.cos(ph)) * 0.035;
        const cheer = W.cheerT > 0 && (m.i % 2 === 0);
        _m.compose(_v.set(P.x, bob + (cheer ? Math.abs(Math.sin(W.t * 9)) * 0.12 : 0), P.z), q3(0, P.rot, 0), _s);
        const rig = W.rigs[m.look];
        if (!rig) continue;
        // (2 m either way before a figure changes: nobody flips at a line)
        const far = Math.hypot(P.x - cam.x, P.z - cam.z), dot = m.dot = far > (m.dot ? 48 : 52), thin = m.thin = far > (m.thin ? 10 : 14), s = Math.sin(ph), sw = 0.45;
        const i = dot ? W.lod.add(m, m.colors, _m) : rig.add(m, m.colors, thin);
        if (i < 0) continue;
        if (dot) { /* placed */ }
        else if (rig.skinned) { const c = Math.cos(ph); rig.posePerson(i, _m, { armL: -2.5 + (cheer ? Math.sin(W.t * 12) * 0.3 : 0), armLz: 0.1, armR: cheer ? -2.6 : s * sw * 0.8, armRz: -0.12, legL: s * sw, legR: -s * sw, kneeL: 0.04 + 0.6 * Math.max(0, -c), kneeR: 0.04 + 0.6 * Math.max(0, c), elbowL: 0.12, elbowR: 0.3 }); }
        else {
        rig.pose(i, "Body", _m, null, _dp.set(0, 0, 0));
        rig.pose(i, "Arm_L", _m, q3(-2.5 + (cheer ? Math.sin(W.t * 12) * 0.3 : 0), 0, 0.1));
        rig.pose(i, "Arm_R", _m, q3(cheer ? -2.6 : s * sw * 0.8, 0, -0.12));
        rig.pose(i, "Leg_L", _m, q3(s * sw, 0, 0)); rig.pose(i, "Leg_R", _m, q3(-s * sw, 0, 0));
        if (rig.parts._rest) rig.pose(i, "_rest", _m);
        }
        // the sign above the left hand, facing the street
        const fx = Math.sin(P.rot), fz = Math.cos(P.rot), lx = Math.cos(P.rot), lz = -Math.sin(P.rot);
        const hx = P.x + lx * 0.28 + fx * 0.12, hz = P.z + lz * 0.28 + fz * 0.12;
        const y = 2.05 + bob + (cheer ? Math.abs(Math.sin(W.t * 9)) * 0.12 : 0);
        const face = Math.atan2(W.nx, W.nz) + Math.sin(W.t * 1.7 + m.phase) * 0.12;      // (held up to the street, swaying a little)
        _m.compose(_v.set(hx, y, hz), q3(0, face, 0), _s);
        W.signs[m.sign].setMatrixAt(signN[m.sign]++, _m);
        _m.compose(_v.set(hx, y - 0.6, hz), q3(0, face, 0), _s);
        W.sticks.setMatrixAt(sn++, _m);
    }
    for (const r of Object.values(W.rigs)) r.end();
    W.lod.end();
    W.signs.forEach((im, k) => { im.count = signN[k]; im.instanceMatrix.needsUpdate = true; });
    W.sticks.count = sn; W.sticks.instanceMatrix.needsUpdate = true;
}

// ── ✋ the protest ──
const spot = {
    r: 3.6, short: "PROTEST",
    pos() { const W = PR.on; return W && W.ready && onFoot() && !W.chant ? { x: W.x, z: W.z } : null; },
    label() { return PL.spot; },
    act() { talk(); },
};
async function talk() {
    const W = PR.on;
    if (!W || ctx.dialogOpen) return;
    const i = await choose("🪧 The protest", W.topic.signs[0] + "!", PL.opts, { emoji: "🪧" });
    if (PR.on !== W) return;
    if (i === 0) { await say("🪧 The protest", PL.join, { emoji: "📢" }); if (PR.on === W) startChant(W); }
    else if (i === 1) await say("🪧 The protest", W.topic.about, { emoji: "📢" });
}
/** The rhythm chant: 4 beats; press ✕ while the beat's word is lit (± PROTEST_TUNE.window s). foot's script holds her. */
export function startChant(W = PR.on) {
    if (!W || W.chant || !ctx.foot || !ctx.foot.script) return false;
    const words = W.topic.chant;
    const el = document.createElement("div");
    el.className = "ch-chant";
    el.innerHTML = words.map((w, i) => `<span data-i="${i}">${w}</span>`).join("");
    document.body.appendChild(el);
    const C = W.chant = { t: -0.6, beat: -1, hits: 0, pressed: {}, el, done: false };
    const ok = ctx.foot.script({
        tap: true,      // (a tap anywhere is the chant's press — foot's scriptTap)
        update(dt, P) {
            if (PR.on !== W) return false;
            C.t += dt;
            const b = Math.floor(C.t / K.beat);
            const into = C.t - b * K.beat;
            if (b !== C.beat && b >= 0 && b < words.length) {
                C.beat = b;
                const sp = el.querySelectorAll("span");
                sp.forEach((s, k) => s.classList.toggle("on", k === b));
                const m = W.marchers[(b * 2) % Math.max(1, W.marchers.length)];
                if (m && m.x != null) bubble(m, words[b], K.beat * 0.9);
            }
            if (P && P.interact && b >= 0 && b < words.length && !C.pressed[b]) {
                C.pressed[b] = true;
                const hit = into < K.window || into > K.beat - K.window * 0.5;
                if (hit) { C.hits++; const s = el.querySelector(`span[data-i="${b}"]`); if (s) s.classList.add("hit"); }
                P.interact = false;
            }
            if (C.t > words.length * K.beat + 0.4) { finishChant(W); return false; }
            return true;
        },
        abort() { finishChant(W, true); },
    });
    if (!ok) { el.remove(); W.chant = null; return false; }
    log("chant", { phase: "start" });
    return true;
}
function finishChant(W, aborted = false) {
    const C = W.chant;
    if (!C || C.done) return;
    C.done = true;
    if (C.el) C.el.remove();
    W.chant = null;
    if (aborted) return;
    W.joined = true;
    W.cheerT = C.hits >= 3 ? 3.5 : 1.5;
    PR.cheers = (PR.cheers + 1) % 1000;            // (friends' crowds cheer too — d.x.chp)
    stat("cityhallProtests");
    S.protests = (S.protests || 0) + 1; saveSoon();
    emit("cityhall:protest", { phase: "chant", topic: W.topic.id, hits: C.hits });
    log("chant", { phase: "done", hits: C.hits });
    const line = C.hits >= 3 ? pick(PL.great) : C.hits >= 2 ? pick(PL.ok) : pick(PL.bad);
    const m = W.marchers[0];
    if (m && m.x != null) bubble(m, line, 3.2);
    PR.lastHits = C.hits;
}

on("honk", () => {
    const W = PR.on, p = herPos();
    if (!W || !W.ready || !p || Math.hypot(p.x - W.x, p.z - W.z) > 30 || ctx.time < PR.honkT) return;
    PR.honkT = ctx.time + 4;
    W.cheerT = 2.5;
    PR.cheers = (PR.cheers + 1) % 1000;
    const m = W.marchers[Math.floor(Math.random() * W.marchers.length)];
    if (m && m.x != null) bubble(m, W.topic.id === "honk" && topicToday().id === "honk" ? PL.pointHonk : pick(PL.honk), 2.0);
    log("honk");
});

/** A friend in the group chanted / honked at this protest → my crowd cheers too. */
function friendsCheer(W) {
    for (const f of friendsIn(W.town)) {
        const a = f.x && f.x.chp;
        if (!Array.isArray(a) || a[0] !== W.town || !Number.isFinite(a[2])) continue;
        const was = PR.seen[f.uid];
        PR.seen[f.uid] = a[2];
        if (was != null && was !== a[2]) { W.cheerT = Math.max(W.cheerT, 2.5); log("friendCheer", { uid: f.uid }); }
    }
}
// ── 🧍 the crowd is soft-solid (nobody is hurt: a bump, a line, the march goes on) ──
const BODY_R = 0.34;
const _bodies = [];
function bodies(p) {
    const W = PR.on;
    if (!W || !W.ready || !p || !onFoot() || Math.hypot(p.x - W.x, p.z - W.z) > W.len + 4) return null;
    _bodies.length = 0;
    for (const m of W.marchers) if (m.x != null) _bodies.push({ x: m.x, z: m.z, r: BODY_R, hit: (ax, az) => bumped(m, ax, az) });
    return _bodies;
}
/** (ax, az): the way AWAY from her — he hops that way, never back onto her. */
function bumped(m, ax = 0, az = 0) {
    PR.bumps++;
    m.dodge = 0.5; m.dax = ax; m.daz = az;
    if (ctx.time < PR.bumpT) return;
    PR.bumpT = ctx.time + 3.5;
    if (!H.bubbleOk || H.bubbleOk(1.6)) bubble(m, pick(PL.bump), 1.6);
    log("bump", { i: m.i });
}
/** Her car in the picket line: slowed to a crawl and nudged back off the crowd; a marcher hops aside with a "HEY!". */
export function carBump(W = PR.on, c = ctx.car) {
    if (!W || !W.ready || !c || !c.pos) return false;
    const cx = c.pos.x, cz = c.pos.z;
    if (Math.hypot(cx - W.x, cz - W.z) > W.len + 6) return false;
    const fx = Math.sin(c.h || 0), fz = Math.cos(c.h || 0), R = 1.0 + BODY_R;
    let hit = null, push = 0, nx = 0, nz = 0;
    for (const m of W.marchers) {
        if (m.x == null) continue;
        for (const o of [-1.2, 0, 1.2]) {
            const px = cx + fx * o, pz = cz + fz * o, dx = px - m.x, dz = pz - m.z, d = Math.hypot(dx, dz);
            if (d < R && d > 1e-4 && R - d > push) { push = R - d; nx = dx / d; nz = dz / d; hit = m; }
        }
    }
    if (!hit) return false;
    c.pos.x += nx * push; c.pos.z += nz * push;
    if (Math.abs(c.speed || 0) > 2.5) c.speed = Math.sign(c.speed) * 2.5;        // (a crawl through the crowd)
    const vn = (c.vx || 0) * nx + (c.vz || 0) * nz;
    if (vn < 0 && c.applyImpulse) try { c.applyImpulse(-vn * nx * 0.8, -vn * nz * 0.8, 0); } catch (e) { /* */ }
    hit.dodge = 0.7; hit.dax = -nx; hit.daz = -nz;
    PR.carBumps++;
    if (ctx.time >= PR.bumpT) { PR.bumpT = ctx.time + 3; if (!H.bubbleOk || H.bubbleOk(1.8)) bubble(hit, pick(PL.carBump), 1.8); log("carBump", { i: hit.i }); }
    return true;
}
/** On foot: push her out of the marchers she walked into (after her step this frame; below 1.6 m — she can hop over). → bool */
export function footBump() {
    const p = ctx.foot && ctx.foot.active && ctx.foot.pos;
    if (!p || (ctx.foot.height || 0) > 1.6) return false;
    const l = bodies(p);
    if (!l) return false;
    let hit = false;
    for (let pass = 0; pass < 3; pass++) for (const b of l) {
        const dx = p.x - b.x, dz = p.z - b.z, rr = b.r + HER_R, d2 = dx * dx + dz * dz;
        if (d2 >= rr * rr) continue;
        const d = Math.sqrt(d2) || 1e-3, ux = d2 > 1e-8 ? dx / d : W_NX(), uz = d2 > 1e-8 ? dz / d : W_NZ();
        p.x = b.x + ux * rr; p.z = b.z + uz * rr;
        if (!hit) b.hit(-ux, -uz);
        hit = true;
    }
    if (hit && ctx.foot.obj) { ctx.foot.obj.position.x = p.x; ctx.foot.obj.position.z = p.z; }
    return hit;
}
const HER_R = 0.32;
const W_NX = () => (PR.on ? PR.on.nx : 1), W_NZ = () => (PR.on ? PR.on.nz : 0);

/** ~every frame from index.js: start / stop by the clock and the town; animate; the walk-by line. */
export function protestTick(dt) {
    const want = inTown() && ctx.enabled(ID) && protestHours() && !(ctx.state === "interior");
    // (my own topic on my update for friends in my group in this town; nothing when no protest is on here)
    setX("chp", inTown() && ctx.enabled(ID) && protestHours() && syncMode() === "party" ? [townId(), topicToday().id, PR.cheers] : null);
    const W = PR.on;
    if (!want) { if (W && (!inTown() || !protestHours())) protestStop(); return; }
    if (!W || W.town !== townId()) { PR.pend = null; protestStart(); return; }
    // the group's topic changed (a friend walked into town, a friend honked): switch after it has held a moment
    const ag = agreedTopic(W.town).topic;
    if (ag.id !== W.topic.id) {
        if (!PR.pend || PR.pend.id !== ag.id) { PR.pend = ag; PR.pendT = 0; }
        else if ((PR.pendT += dt) > 3) { PR.pend = null; protestStart(ag); return; }
    } else PR.pend = null;
    if (ctx.paused || !W.ready) return;
    // the clock: the group's / the world's when shared (the same place on the loop on every screen), else her own
    const sn = syncNow();
    if (sn != null) { const wrap = 100 / loopSpeed(W); W.t = ((sn % wrap) + wrap) % wrap; W.shared = syncMode(); }
    else { W.t += dt; W.shared = ""; }
    W.cheerT = Math.max(0, W.cheerT - dt);
    friendsCheer(W);
    if (ctx.state === "playing" && !(ctx.foot && ctx.foot.active)) carBump(W, ctx.car);
    else if (onFoot()) footBump();
    // the chant passes down the line every few seconds (only while she's near: a bubble nobody sees isn't spent)
    const p = herPos(), d = p ? Math.hypot(p.x - W.x, p.z - W.z) : 1e9;
    if (!W.chant && d < 35 && (W.chantT -= dt) <= 0) {
        W.chantT = 3.2;
        const m = W.marchers[(W.chantI * 3) % W.marchers.length];
        if (m && m.x != null && H.bubbleOk && H.bubbleOk(2)) bubble(m, W.topic.chant[W.chantI % W.topic.chant.length], 2.0);
        W.chantI++;
    }
    if (!PR.said && d < 22 && onFoot()) { PR.said = true; if (Math.random() < 0.6 && ctx.foot.obj) try { ctx.foot.say(ctx.foot.obj, W.topic.id === "honk" ? (topicToday().id === "honk" ? "…are they looking at me?" : "A protest about honking. …I know EXACTLY who that's about.") : pick(/^edict:/.test(W.topic.id) ? MAYOR31.lulu : PL.lulu), 2.6); } catch (e) { /* none */ } }
    if (d < 140) draw(W, dt);
}
on("town:leave", () => { protestStop(); PR.said = false; });
on("town:enter", () => { PR.said = false; });
on("title", () => protestStop());
