// features/town — LIFE on the streets: the people (talk to them on foot; they heckle as
// she drives by), the geese that run at cars (or a town's timid flock: Midwood's pigeons
// under the bridge), bochurim on e-bikes weaving through traffic (or delivery bikes the
// wrong way down a one-way), speed bumps that rattle her teeth, the 4-way stops nobody
// stops at, one-way streets she goes down the wrong way, the patrol car that saw ALL of it,
// and the group chat that knew before she got home.
// Everything here reads the town's data (def.people / flock / geese / bikes / notices / lines).
import { soon } from "../../core/soon.js";
import * as THREE from "three";
import { ctx, emit, pick, claimHooks } from "../../core/ctx.js";
import { save3d, store, saveSoon } from "../../core/save.js";
import { models, findNodes, cloneWithColors } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { farLod, shadowProxy } from "../../lod.js";
import { rumble } from "../../input.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import * as SFX from "./sfx.js";
import { PL, LANE, toLocal, toWorld, wH, streetOfS, streetPoint, streetCoords, nodeAlong, movesFrom, headingOf, segmentBlocked } from "./plan.js";
import { C } from "./cars.js";
import { shared, clock, rng, smooth, seeded } from "./shared.js";

export const LIFE = { on: false, T: null, def: null, people: [], geese: [], bikes: [], said: new Set(), told: {}, gossipT: 0, visitN: -1, live: [],
    bumps: 0, stopsRun: 0, prev: null, appr: null, yellT: 3, sightT: 0, witness: false, talk: null, honkT: 0, firstLines: [], wrongT: 0, wrongSt: null, wrongCalm: 0 };
export const PEOPLE_MODELS = ["town_brooklyn", "town_local", "town_mom", "town_agent", "town_bochur", "town_goose", "town_ebike", "npcMan", "npcWoman", "npcKid"];

const TOPS = ["#81C784", "#4FC3F7", "#FFB74D", "#F06292", "#9575CD", "#FFFFFF", "#4DB6AC", "#FFD54F", "#90A4AE"];
const BOTTOMS = ["#37474F", "#283593", "#212121", "#5D4037", "#1565C0", "#455A64"];
const _v = new THREE.Vector3(), _l = {}, _c = {};
const _w = {};
const W = (lx, lz) => { toWorld(lx, lz, _w); return _v.set(_w.x, 0, _w.z); };
const chatter = () => (save3d.settings && save3d.settings.chatter) || "normal";
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
function luluPos() { return onFoot() ? ctx.foot.pos : ctx.car.pos; }

// ── voices ───────────────────────────────────────────────────────────────
/** Lulu says one of her lines for `cat` (big = a story beat: still said on Quiet, sometimes). */
const TOLD = store("townsaid", {});
/** Somebody with a few lines starts on another one every day (they all began on their first, every single time she came). */
const today = () => Math.floor(Date.now() / 86400000);
export function luluSay(cat, big = false) {
    const pool = LIFE.def && LIFE.def.lines.LULU[cat];
    if (!pool || ctx.skipping) return false;
    const c = chatter();
    if (c === "quiet" && !(big && Math.random() < 0.6)) return false;
    if (c === "normal" && !big && Math.random() < 0.3) return false;
    // (kept in her save: it began again at every visit, so the first line of each pool was the only one a day ever got — the same hydrant every morning)
    const T = TOLD[LIFE.def.id] = TOLD[LIFE.def.id] || {}, k = T[cat] | 0;
    T[cat] = (k + 1) % pool.length; LIFE.told[cat] = (LIFE.told[cat] || 0) + 1; saveSoon();
    const text = pool[k % pool.length];
    try {
        if (onFoot() && ctx.foot.say && ctx.foot.obj) return !!ctx.foot.say(ctx.foot.obj, text, 3);
        if (cat !== "enter" && ctx.calm && ctx.calm.ambient && !ctx.calm.ambient({ text, dur: 3 })) return false;     // (driving: the road's one turn — ci/calmdrive; only her arrival line always speaks)
        if (ctx.banter && ctx.banter.say) return !!ctx.banter.say(text);
    } catch (e) { console.error("[town] say", e); }
    H.toast(`💬 ${text}`, "pink");
    return true;
}
/** The group chat pings (or a toast without the phone). One of each kind, twice a visit at most. */
export function gossip(kind, force = false) {
    const L = LIFE.def && LIFE.def.lines;
    if (!L || !L.GOSSIP[kind]) return false;
    const n = LIFE.told["g:" + kind] || 0;
    if (!force && (ctx.time < LIFE.gossipT || n >= 2)) return false;
    LIFE.told["g:" + kind] = n + 1;
    LIFE.gossipT = ctx.time + ({ quiet: 90, chatty: 12 }[chatter()] || 30);     // (ci/calm: was 9 s — a phone text is a pop-up too)
    const msg = L.GOSSIP[kind][(n + LIFE.visitN) % L.GOSSIP[kind].length];      // (rotates per visit, so a kind's later lines get their turn)
    if (L.KVETCH_LIVE && L.KVETCH_LIVE[kind]) LIFE.live.unshift(Object.assign({ t: Date.now() }, L.KVETCH_LIVE[kind]));
    SFX.ping();
    try {
        if (ctx.phone && ctx.phone.text) { ctx.phone.text({ from: L.GROUP.from, emoji: L.GROUP.emoji, color: L.GROUP.color, msg, dur: 4.6 }); }
        else H.toast(`${L.GROUP.emoji} ${msg}`, "");
    } catch (e) { H.toast(`${L.GROUP.emoji} ${msg}`, ""); }
    emit("town:gossip", { kind, msg });
    emit("stat", { id: "townGossip", n: 1 });
    return true;
}
/** 🌍 A line over someone everyone nearby sees: online the words come from the shared clock (ctx.mp.pick — the same
 *  on every screen in that slot), offline the dice as before. key: a TOWN-LOCAL id (never world x, z: a town stands
 *  somewhere else on another lap). */
const sharedPick = (key, list, every = 3) => (ctx.mp && ctx.mp.pick ? ctx.mp.pick(`${(LIFE.def && (LIFE.def.base ? LIFE.def.base.id : LIFE.def.id)) || "town"}:${key}`, list, { every }) : pick(list));
function bubble(obj, text, dur = 2.6, cls = "angry") {
    if (!obj || !text || ctx.skipping) return;
    if (onFoot() && ctx.foot.say) { ctx.foot.say(obj, text, dur); return; }
    if (ctx.banter && ctx.banter.bubble) ctx.banter.bubble(text, obj, { dur, cls });
}

// ── setup / teardown ─────────────────────────────────────────────────────
/** later: one person a frame (she starts at home: the pizza line is streets away, and all of them at once held up the first picture 50 ms) */
export function startLife(T, def, later = false) {
    stopLife();
    LIFE.visitN = TOLD.visits = (TOLD.visits | 0) + (TOLD.visits == null ? 0 : 1);      // (kept too: every day was "the first visit", with the first text of every kind)
    Object.assign(LIFE, { on: true, T, def, said: new Set(), told: {}, gossipT: ctx.time + 3, bumps: 0, stopsRun: 0, prev: null, appr: null, yellT: 2, sightT: 0, witness: false, talk: null, wrongT: 0, wrongSt: null, wrongCalm: 0 });
    const L = def.lines;
    // (🌍 online: each person / goose rolls from its OWN world-seeded generator — the same on every screen however
    //  the rest of the game used its randoms first)
    const sh = shared() && !(ctx.party && ctx.party.active);
    const own = (key, fn) => (sh ? seeded(def.id + ":" + key, fn) : fn());
    const put = later ? (key, fn) => soon("life:" + key, () => { if (LIFE.on && LIFE.T === T) own(key, fn); }) : own;
    // people at their spots
    for (const p of def.people || []) put("p:" + p.id + ":" + p.at, () => {
        const spot = T.spots[p.at];
        const who = L.PEOPLE[p.id];
        if (!spot || !who) return;
        const [u, n] = p.off || [0, 0];
        let base = spot.ux != null ? { x: spot.x + spot.ux * u + spot.nx * n, z: spot.z + spot.uz * u + spot.nz * n } : { x: spot.x + u, z: spot.z + n };
        let face = spot.cx != null ? Math.atan2(spot.cx - base.x, spot.cz - base.z) : spot.nx != null ? Math.atan2(spot.nx, spot.nz) : (spot.rot || 0) + Math.PI;
        if (spot.bench) { face = spot.rot; base = { x: spot.x - Math.sin(face) * 0.12, z: spot.z - Math.cos(face) * 0.12 }; }     // sitting on it
        const person = addPerson(models[who.key] ? who.key : "npcMan", base.x, base.z, face, who.colors, { id: p.id, lines: who.lines, name: who.name, alt: p.alt, sit: !!spot.bench });
        // the pizza line: a queue down the sidewalk
        if (p.line && spot.ux != null) {
            const n = (p.friday && new Date().getDay() === 5) ? p.friday : p.line;     // (Erev Shabbos: the challah line has its own zip code)
            for (let k = 1; k <= n; k++) put(`line:${p.id}:${k}`, () => {
                const key = pick(["npcMan", "npcWoman", "npcMan", "npcKid", "town_local"]);
                const colors = key === "town_local" ? null : { Top: pick(TOPS), Bottom: pick(BOTTOMS) };      // (rolled before the spawn: it may use randoms too)
                addPerson(models[key] ? key : "npcMan", base.x - spot.ux * k * 0.95 * -1, base.z - spot.uz * k * 0.95 * -1, Math.atan2(spot.ux, spot.uz), colors, { extra: true });
            });
            if (person) person.face = Math.atan2(spot.ux, spot.uz);
        }
    });
    // geese on the shore (or the town's own flock: { model, spot, n, timid })
    const FL = def.flock || { model: "town_goose", spot: "lake", n: def.geese || 0 };
    const lake = T.spots[FL.spot];
    LIFE.timid = !!FL.timid;
    if (lake && models[FL.model]) for (let k = 0; k < (FL.n || 0); k++) own("g:" + k, () => {
        const g = cloneWithColors(models[FL.model]);
        const x = lake.x - 3 + Math.random() * 6, z = lake.z0 + Math.random() * (lake.z1 - lake.z0);
        g.position.copy(W(x, z)); g.rotation.y = Math.random() * 6;     // (a goose's h is LOCAL: rotation.y = wH(h) once it moves)
        T.root.parent.add(g);
        LIFE.geese.push({ obj: g, x, z, h: g.rotation.y, home: { x, z }, mode: "graze", t: Math.random() * 5, wa: Math.random() * 6.283, wb: Math.random() * 6.283, honkT: 0, neck: findNodes(g, "Neck")[0], wings: [findNodes(g, "Wing_L")[0], findNodes(g, "Wing_R")[0]], legs: [findNodes(g, "Leg_L")[0], findNodes(g, "Leg_R")[0]], fly: 0 });
    });
    // bochurim on e-bikes
    const rider = def.bikeRider || "town_bochur";
    if (models.town_ebike && models[rider]) for (let k = 0; k < (def.bikes || 0); k++) {
        const st = PL.STREETS[(k * 3 + 1) % PL.STREETS.length];
        const along = st.cross.length ? (st.cross[0].a + st.cross[st.cross.length - 1].a) / 2 + k * 9 : 0;
        const grp = new THREE.Group();
        const bike = cloneWithColors(models.town_ebike);
        grp.add(bike);
        const rider = spawnPerson(def.bikeRider || "town_bochur");
        rider.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        rider.obj.position.set(0, 0.42, 0.18);
        grp.add(rider.obj);
        grp.rotation.order = "YXZ";
        T.root.parent.add(grp);
        // (bike + rider are ~20 draw calls: one far away — lod.js — and one in the MEDIUM / HIGH shadow pass)
        const lod = farLod(grp), shadow = shadowProxy(grp, { lod });
        LIFE.bikes.push({ obj: grp, rider, lod, shadow, wheels: [...findNodes(bike, "Wheel_F"), ...findNodes(bike, "Wheel_R")], st, dir: k % 2 ? 1 : -1, along, d: 2.6, speed: 9 + Math.random() * 3, t: Math.random() * 9, hitT: 0, h: 0, lastNode: null, k, tour: null });
    }
    // anchors for the jam's yelling
    LIFE.jamAnchors = [0, 1, 2].map(() => { const o = new THREE.Object3D(); T.root.add(o); return o; });
}
function addPerson(key, x, z, face, colors, info) {
    if (!models[key]) return null;
    const idle = Math.random() * 6;           // (rolled before the spawn — which may use randoms of its own)
    const p = spawnPerson(key, { colors: colors || null });
    p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
    p.obj.position.copy(W(x, z));
    p.obj.rotation.y = wH(face);
    LIFE.T.root.parent.add(p.obj);
    const rec = Object.assign({ p, key, colors, x, z, face, k: today(), talkT: 0, heckleT: 0, idle, idle0: idle }, info);
    LIFE.people.push(rec);
    return rec;
}
export function stopLife() {
    for (const r of LIFE.people) if (r.p.obj.parent) r.p.obj.parent.remove(r.p.obj);
    for (const g of LIFE.geese) if (g.obj.parent) g.obj.parent.remove(g.obj);
    for (const b of LIFE.bikes) { if (b.lod) b.lod.dispose(); if (b.shadow) b.shadow.dispose(); if (b.obj.parent) b.obj.parent.remove(b.obj); }
    LIFE.people.length = 0; LIFE.geese.length = 0; LIFE.bikes.length = 0;
    LIFE.on = false; LIFE.T = null; LIFE.talk = null; LIFE.jamAnchors = [];      // (…they hang on the town's root: one kept the whole town in memory, ~40 MB)
}

// ── on foot: talk to people ──────────────────────────────────────────────
let near = null;
export const talkSpot = {
    r: 2.4, short: "TALK",
    pos() {
        near = null;
        if (!LIFE.on || !onFoot()) return null;
        const f = ctx.foot.pos;
        let bd = 3.2;
        for (const r of LIFE.people) {
            if (!r.lines) continue;
            const d = Math.hypot(r.p.obj.position.x - f.x, r.p.obj.position.z - f.z);
            if (d < bd) { bd = d; near = r; }
        }
        return near ? { x: near.p.obj.position.x, z: near.p.obj.position.z } : null;
    },
    label() { if (!near) return null; const h = talkHookOf(near), l = h && h.label ? h.label(near) : null; return l || `💬 ${near.name || "TALK"}`; },
    act() { if (!near) return; const h = talkHookOf(near); if (h && h.act(near)) return; talkTo(near); },
};
/** More business on one of a town's people (AGENTS rule 13 — the ✋ asks what she came for: the hook's own menu, its
 *  "just chat" calls talkTo): TALK_HOOKS["<town>:<person id>"] = { label?(r) → string, act(r) → truthy when it took the ✋ }.
 *  ctx.town.talkHook(town, id, hook) sets one (features/jerusalem/do.js: the tour guide, the busker). */
export const TALK_HOOKS = {};
const talkHookOf = r => (LIFE.def && TALK_HOOKS[LIFE.def.id + ":" + r.id]) || null;
export function talkTo(r) {
    const line = r.lines[r.k++ % r.lines.length];
    r.talkT = 3.2;
    r.p.obj.rotation.y = Math.atan2(ctx.foot.pos.x - r.p.obj.position.x, ctx.foot.pos.z - r.p.obj.position.z);
    if (ctx.foot && ctx.foot.say) ctx.foot.say(r.p.obj, line, 3.4);
    LIFE.talk = { t: 0, r, replied: false };
    emit("town:talk", { id: r.id, line });
    emit("stat", { id: "townTalks", n: 1 });
    return line;
}

// ── per frame ────────────────────────────────────────────────────────────
export function tickLife(dt) {
    if (!LIFE.on) return;
    const T = LIFE.T, def = LIFE.def, L = def.lines, cam = ctx.camera.position;
    const lp = luluPos(), foot = onFoot(), car = ctx.car;
    // (🌍 online: the street's life runs on the world clock — shared.js)
    LIFE.shared = shared();
    LIFE.now = LIFE.shared ? clock() : 0;
    // people: idle, talk, heckle her as she drives by; far ones are hidden (cheap LOD)
    for (const r of LIFE.people) {
        const o = r.p.obj, dc = Math.hypot(o.position.x - cam.x, o.position.z - cam.z);
        o.visible = dc < (r.extra ? 30 : 42);       // townsfolk are ~5k triangles each: only the near ones
        if (!o.visible) continue;
        if (r.talkT > 0) r.talkT -= dt;
        if (LIFE.shared) r.idle = (LIFE.now + r.idle0 * 97) % 3600; else r.idle += dt;   // (the same chat beat on every screen)
        r.p.update(dt, { talk: r.talkT > 0 || (r.extra && Math.sin(r.idle * 0.7) > 0.6), wave: r.waveT > 0, sit: !!r.sit });
        if (r.waveT > 0) r.waveT -= dt;
        if (!foot && r.lines && ctx.time > r.heckleT) {
            const d = Math.hypot(o.position.x - lp.x, o.position.z - lp.z);
            if (d < 16 && car.speed > 2) { r.heckleT = ctx.time + 22; r.talkT = 2.4; bubble(o, r.lines[r.k++ % r.lines.length], 2.8, "nice"); }
        }
    }
    if (LIFE.talk) {
        const tk = LIFE.talk;
        tk.t += dt;
        if (!tk.replied && tk.t > 2.2 && foot && ctx.foot.obj) { tk.replied = true; ctx.foot.say(ctx.foot.obj, pick(L.LULU_REPLY), 2.2); }
        if (tk.t > 4) LIFE.talk = null;
    }
    tickGeese(dt, lp, foot);
    tickBikes(dt, lp, foot);
    tickJam(dt, lp, foot);
    if (!foot) { tickBumps(dt); tickStops(dt); tickOneway(dt); }
    tickPatrol(dt, foot);
    tickNotices(lp, foot);
}

function tickNotices(lp, foot) {
    // first sight of each landmark → one line from Lulu
    const T = LIFE.T, S = T.spots;
    toLocal(lp.x, lp.z, _l);
    const seen = (key, x, z, r, cat, big) => {
        if (LIFE.said.has(key) || Math.hypot(x - _l.x, z - _l.z) > r) return;
        LIFE.said.add(key);
        luluSay(cat, big);
    };
    if (T.jam.length) seen("jam", T.jam[0].x, T.jam[0].z - 20, 34, "jam", true);
    if (PL.circle) seen("circle", PL.circle.x, PL.circle.z, 32, "circle", true);
    if (S.pizza) seen("pizza", S.pizza.x, S.pizza.z, 22, "pizza");
    if (S.hall) seen("hall", S.hall.x, S.hall.z, 30, "hall");
    if (S.construction) seen("construction", S.construction.x, S.construction.z, 34, "construction");
    if (S.chair) seen("chair", S.chair.x, S.chair.z, 16, "parking");
    const lc = {};
    for (const c of C.cars) if (c.kind === "town_bus") { toLocal(c.x, c.z, lc); seen("bus", lc.x, lc.z, 16, "bus"); }
    for (const b of LIFE.bikes) { toLocal(b.obj.position.x, b.obj.position.z, lc); seen("bike", lc.x, lc.z, 9, "bike"); }
    // the town's own landmarks (def.notices: a build spot, or a kind of vehicle coming by)
    for (const n of LIFE.def.notices || []) {
        if (n.spot && S[n.spot]) seen(n.spot, S[n.spot].x, S[n.spot].z, n.r || 24, n.cat, n.big);
        if (n.kind && !LIFE.said.has(n.kind)) for (const c of C.cars) if (c.kind === n.kind && Math.hypot(toLocal(c.x, c.z, lc).x - _l.x, lc.z - _l.z) < (n.r || 24)) {
            seen(n.kind, lc.x, lc.z, n.r || 24, n.cat, n.big);
            if (n.gossip) gossip(n.gossip);
            break;
        }
    }
}

// ── geese ────────────────────────────────────────────────────────────────
function tickGeese(dt, lp, foot) {
    const car = ctx.car;
    toLocal(lp.x, lp.z, _l);
    for (const g of LIFE.geese) {
        g.t += dt;
        const dx = _l.x - g.x, dz = _l.z - g.z, dist = Math.hypot(dx, dz);
        if (LIFE.timid) {
            // pigeons don't charge: they burst up when she gets close, and come back to the same spot (it's THEIR spot)
            if ((g.mode === "graze" || g.mode === "home") && dist < (foot ? 3.2 : 9)) {
                g.mode = "fly"; g.fly = 1.6 + Math.random() * 0.8; SFX.coo(Math.max(0.2, 1 - dist / 30));
                if (Math.random() < 0.3) bubble(g.obj, sharedPick("g:" + LIFE.geese.indexOf(g), LIFE.def.lines.GOOSE, 1.4), 1.4);
                if (!LIFE.said.has("geese")) { LIFE.said.add("geese"); luluSay("geese", true); gossip("geese"); emit("town:geese", {}); }
            }
        } else if (g.mode === "graze" && dist < 24 && ctx.enabled("town") && !((g.calmT = (g.calmT || 0) - dt) > 0)) { g.mode = "charge"; g.chaseT = 0; if (!LIFE.said.has("geese")) { LIFE.said.add("geese"); luluSay("geese", true); } }
        let sp = 0, want = g.h;
        if (g.mode === "charge") {
            g.chaseT += dt;
            want = Math.atan2(dx, dz); sp = 5.2;
            g.honkT -= dt;
            if (g.honkT <= 0) { g.honkT = 0.7 + Math.random() * 0.6; SFX.goose(Math.max(0.15, 1 - dist / 40)); if (Math.random() < 0.35) bubble(g.obj, sharedPick("g:" + LIFE.geese.indexOf(g), LIFE.def.lines.GOOSE, 1.4), 1.4); }
            if (dist < (foot ? 1.0 : 2.0)) {
                // contact: the goose wins (no damage, all dignity)
                if (!foot && car.speed > 6) { g.mode = "fly"; g.fly = 1.4; car.fx.burst(g.obj.position.x, 0.8, g.obj.position.z, 14, 3, [0.9, 0.9, 0.88], 0.4, 0.9); }
                else { g.mode = "peck"; g.peckT = 1.2; }
                if (!foot) { car.vx *= 0.82; car.vz *= 0.82; ctx.G.shake = Math.max(ctx.G.shake || 0, 0.25); rumble(0.2, 0.4, 120); }
                else if (ctx.foot.pos) { ctx.foot.pos.x += dx / (dist || 1) * 0.6; ctx.foot.pos.z += dz / (dist || 1) * 0.6; }
                gossip("geese");
                emit("town:geese", {});
            }
            if (g.chaseT > 11 || dist > 46) g.mode = "home";
        } else if (g.mode === "peck") { g.peckT -= dt; want = Math.atan2(dx, dz); if (g.peckT <= 0) g.mode = dist < 3 ? "charge" : "home"; }
        else if (g.mode === "eat") {
            // 🍞 crumbs on the ground (features/useit: she fed them): waddle over, peck, forget all about her for a while
            g.eatT -= dt;
            const ex = g.food.x - g.x, ez = g.food.z - g.z, ed = Math.hypot(ex, ez);
            if (ed > 0.6) { want = Math.atan2(ex, ez); sp = 2.2; }
            if (g.eatT <= 0) { g.mode = "home"; g.calmT = 6; }
        }
        else if (g.mode === "fly" || g.mode === "flee") {
            g.fly -= dt; sp = g.mode === "fly" ? 7 : 6; want = Math.atan2(-dx, -dz);
            if (g.fly <= 0) g.mode = "home";
        } else if (g.mode === "home") {
            // (🌍 shared: home = where the world clock has it grazing right now)
            const hm = LIFE.shared ? grazeAt(g, LIFE.now, _gz) : g.home;
            const hx = hm.x - g.x, hz = hm.z - g.z;
            want = Math.atan2(hx, hz); sp = 2.4;
            if (Math.hypot(hx, hz) < 1) g.mode = "graze";
        } else if (LIFE.shared) { grazeAt(g, LIFE.now, _gz); g.blend = Math.min(1, (g.blend || 0) + dt); }
        else if (Math.sin(g.t * 0.6 + g.home.z) > 0.7) { sp = 0.6; want = g.h + Math.sin(g.t) * 0.02; }
        if (g.mode !== "graze" || !LIFE.shared) g.blend = 0;
        if (g.mode === "graze" && LIFE.shared) {
            // grazing online: the world clock's pose (eased in over a second after a chase / a scare — her own)
            const k = g.blend >= 1 ? 1 : Math.min(1, dt * 4);
            g.x += (_gz.x - g.x) * k; g.z += (_gz.z - g.z) * k;
            let dh = _gz.h - g.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
            g.h += dh * (g.blend >= 1 ? 1 : k);
            g.t = LIFE.now + g.wa * 10; sp = _gz.sp;
        } else {
        let dh = want - g.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
        g.h += dh * Math.min(1, dt * 6);
        g.x += Math.sin(g.h) * sp * dt; g.z += Math.cos(g.h) * sp * dt;
        }
        g.obj.visible = Math.hypot(g.obj.position.x - ctx.camera.position.x, g.obj.position.z - ctx.camera.position.z) < 70;
        const y = g.mode === "fly" ? Math.sin(Math.max(0, g.fly) / 1.4 * Math.PI) * 2.2 : 0;
        toWorld(g.x, g.z, _w);
        g.obj.position.set(_w.x, y, _w.z);
        g.obj.rotation.y = wH(g.h);
        const flap = g.mode === "charge" || g.mode === "fly" || g.mode === "flee";
        if (g.neck) g.neck.rotation.x = g.mode === "charge" ? -0.7 + Math.sin(g.t * 9) * 0.15 : g.mode === "peck" || (g.mode === "eat" && Math.hypot(g.food.x - g.x, g.food.z - g.z) < 0.8) ? -1.0 + Math.abs(Math.sin(g.t * 12)) * 0.6 : Math.sin(g.t * 1.3) * 0.4 - 0.2;
        g.wings.forEach((w, i) => { if (w) w.rotation.y = flap ? (i ? -1 : 1) * (0.4 + Math.sin(g.t * 18) * 0.5) : 0; });
        g.legs.forEach((l, i) => { if (l) l.rotation.x = sp > 0.3 ? Math.sin(g.t * 14 + i * Math.PI) * 0.7 : 0; });
    }
}
const _gz = { x: 0, z: 0, h: 0, sp: 0 };
/** 🍞 Crumbs at world (x, z): every goose within `r` m stops whatever it was doing (a charge included) to eat them for a
 *  while, then wanders home and leaves her alone a few seconds more (features/useit's FEED THE GEESE). → how many came. */
export function feedGeese(x, z, r = 22) {
    if (LIFE.timid) return 0;
    toLocal(x, z, _l);
    let n = 0;
    LIFE.geese.forEach((g, i) => {
        if (Math.hypot(g.x - _l.x, g.z - _l.z) > r) return;
        const a = i * 2.4;
        g.mode = "eat"; g.eatT = 7 + (i % 3); g.food = { x: _l.x + Math.cos(a) * 0.7, z: _l.z + Math.sin(a) * 0.7 };
        n++;
    });
    return n;
}
/** 🌍 A grazing goose's pose on the world clock (t s): a slow wander round its seeded spot on the shore. */
export function grazeAt(g, t, o = {}) {
    const a = 0.09 + (g.wa % 1) * 0.04, b = 0.07 + (g.wb % 1) * 0.04;
    o.x = g.home.x + 1.4 * Math.sin(a * t + g.wa); o.z = g.home.z + 1.4 * Math.sin(b * t + g.wb);
    const vx = 1.4 * a * Math.cos(a * t + g.wa), vz = 1.4 * b * Math.cos(b * t + g.wb);
    o.h = Math.atan2(vx, vz); o.sp = Math.hypot(vx, vz);
    return o;
}
/** Honking scatters the geese. */
export function honked() {
    const lp = luluPos();
    toLocal(lp.x, lp.z, _l);
    for (const g of LIFE.geese) if (Math.hypot(_l.x - g.x, _l.z - g.z) < 30) { g.mode = "flee"; g.fly = 2.5; }
    // …and honking in Lakewood is a group-chat event
    if (Math.random() < 0.35) gossip("honk");
}

// ── e-bikes ──────────────────────────────────────────────────────────────
// 🌍 online (shared.js): each bike rides a seeded CLOSED TOUR of the town's streets — a random ride of ~24 crossings,
// then the shortest way back to where it began — at a speed that is a pure function of the world clock, so its place
// on the tour is too: the same bike at the same spot on every screen. Her close shave is a wobble on her own screen
// only (it never slows the shared bike).
const TOUR_MOVES = 24, CORNER = 3;
/** A bike's tour: legs [{ st, dir, a0, len, u0 }] (street, travel direction, start along, length, start arc) + len. */
export function buildTour(key) {
    const R = rng("bike:" + key), nodes = PL.NODES || [];
    if (!nodes.length) return null;
    const n0 = nodes[Math.floor(R() * nodes.length)];
    const legs = [];
    const edge = (n, m) => ({ st: PL.STREETS[m.street], dir: m.dir, a0: nodeAlong(PL.STREETS[m.street], n), len: m.len, to: m.node });
    let n = n0, prev = null;
    for (let i = 0; i < TOUR_MOVES; i++) {
        const ms = movesFrom(n).filter(m => m.node && !(prev && m.street === prev.street && m.dir === -prev.dir));
        if (!ms.length) break;
        const m = ms[Math.floor(R() * ms.length)];
        legs.push(edge(n, m)); prev = m; n = m.node;
    }
    // home again: the fewest crossings back to n0 (breadth-first over the same moves)
    if (n !== n0) {
        const back = new Map([[n, null]]), q = [n];
        while (q.length && !back.has(n0)) { const a = q.shift(); for (const m of movesFrom(a)) if (m.node && !back.has(m.node)) { back.set(m.node, { from: a, m }); q.push(m.node); } }
        if (!back.has(n0)) return null;
        const path = [];
        for (let x = n0; x !== n; x = back.get(x).from) path.unshift(back.get(x));
        for (const p of path) legs.push(edge(p.from, p.m));
    }
    if (!legs.length) return null;
    let u = 0;
    for (const L of legs) { L.u0 = u; u += L.len; }
    return { legs, len: u, phase: R() * u, w: R() * 6.283 };
}
/** Distance ridden by time t (s): v(t) = 9 + 2.5 sin(0.3 t + w) → its integral. */
const ridden = (T, t) => 9 * t - (2.5 / 0.3) * Math.cos(0.3 * t + T.w);
const legPoint = (L, f, d, o) => streetPoint(L.st, L.a0 + L.dir * f, L.dir * d, o);
const _b1 = {}, _b2 = {};
/** 🌍 A bike's pose at world time t: { x, z (local), h, leg, f, speed, lane }. Pure. */
export function bikeAt(b, t, o = {}) {
    const T = b.tour, n = T.legs.length;
    let u = ((ridden(T, t) + T.phase) % T.len + T.len) % T.len, i = 0;
    while (i < n - 1 && u >= T.legs[i + 1].u0) i++;
    const L = T.legs[i], f = u - L.u0;
    // the weave: the lane edge, the parking lane, now and then the wrong side (eased across, never a jump)
    const tt = t + T.w * 30, wrong = smooth((Math.sin(tt * 0.13) - 0.8) / 0.1);
    const lane = (2.7 + Math.sin(tt * 0.55) * 1.3) * (1 - 2 * wrong);
    legPoint(L, f, lane, o);
    // round a corner: ease from this street onto the next (or off the last) over ±CORNER m
    if (f > L.len - CORNER) { const N = T.legs[(i + 1) % n], w = smooth((f - (L.len - CORNER)) / (2 * CORNER)) ; legPoint(N, f - L.len, lane, _b1); o.x += (_b1.x - o.x) * w; o.z += (_b1.z - o.z) * w; }
    else if (f < CORNER) { const P = T.legs[(i + n - 1) % n], w = 1 - smooth((f + CORNER) / (2 * CORNER)); legPoint(P, P.len + f, lane, _b2); o.x += (_b2.x - o.x) * w; o.z += (_b2.z - o.z) * w; }
    o.h = headingOf(L.st, L.dir); o.leg = L; o.f = f; o.lane = lane;
    o.speed = 9 + 2.5 * Math.sin(0.3 * t + T.w);
    return o;
}
const _bp = {}, _bq = {};
function tickBikeShared(b, dt, t) {
    if (b.tour === null) b.tour = buildTour((LIFE.def ? LIFE.def.id : "") + ":" + b.k) || false;
    if (!b.tour) return false;
    bikeAt(b, t, _bp);
    // (the heading from where it's going, so the corner ease turns it too)
    bikeAt(b, t + 0.25, _bq);
    const want = Math.hypot(_bq.x - _bp.x, _bq.z - _bp.z) > 0.05 ? Math.atan2(_bq.x - _bp.x, _bq.z - _bp.z) : _bp.h;
    let dh = want - b.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    b.h += dh * Math.min(1, dt * 8);
    // (kept in step for the offline ride: going offline carries on from here)
    b.st = _bp.leg.st; b.dir = _bp.leg.dir; b.along = _bp.leg.a0 + _bp.leg.dir * _bp.f; b.d = _bp.leg.dir * _bp.lane; b.speed = _bp.speed; b.t = t;
    b.lastNode = null;
    return true;
}
/** m: the e-bikes are drawn within this of her (the homes crowd's reach, crowd.js TUNE.FAR). */
const BIKE_FAR = 96;
function tickBikes(dt, lp, foot) {
    const car = ctx.car, Lb = LIFE.def.lines.BIKE_YELLS;
    for (const b of LIFE.bikes) {
        if (LIFE.shared && tickBikeShared(b, dt, LIFE.now)) { bikeLook(b, dt, lp, foot, car, Lb); continue; }
        b.t += dt;
        const st = b.st;
        let along = b.along + b.dir * b.speed * dt;
        // at a crossing: anywhere goes (stop signs are for cars)
        for (const c of st.cross) {
            if ((b.along - c.a) * (along - c.a) <= 0 && c.node !== b.lastNode) {
                b.lastNode = c.node;
                const moves = movesFrom(c.node).filter(m => m.node && !(m.street === st.id && m.dir === -b.dir));
                const m = moves.length ? pick(moves) : null;
                if (m && m.street !== st.id) {
                    const nst = PL.STREETS[m.street];
                    toLocal(b.obj.position.x, b.obj.position.z, _w);
                    streetCoords(nst, _w.x, _w.z, _c);
                    b.st = nst; b.dir = m.dir; along = nodeAlong(nst, c.node) + m.dir * 0.6; b.d = _c.d;
                } else if (!m) b.dir = -b.dir;
                break;
            }
        }
        if (along < b.st.a0 + 3 || along > b.st.a1 - 3) { b.dir = -b.dir; along = Math.max(b.st.a0 + 3, Math.min(b.st.a1 - 3, along)); }
        b.along = along;
        // weave: the lane edge, the parking lane, sometimes the wrong side
        const lane = b.dir * (2.7 + Math.sin(b.t * 0.55) * 1.3) * (Math.sin(b.t * 0.13) > 0.85 ? -1 : 1);
        b.d += (lane - b.d) * Math.min(1, dt * 1.2);
        const p = streetPoint(b.st, b.along, b.d, _l);
        toWorld(p.x, p.z, _w);
        const wx = _w.x, wz = _w.z;
        const want = headingOf(b.st, b.dir) + (lane - b.d) * 0.06 * b.dir;
        let dh = want - b.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
        b.h += dh * Math.min(1, dt * 5);
        b.obj.position.set(wx, 0, wz);
        bikeLook(b, dt, lp, foot, car, Lb);
        b.speed = b.hitT > 0 ? 5 : 9 + Math.sin(b.t * 0.3) * 2.5;
    }
}
/** Draw a bike at its pose (b.obj placed for the offline ride / from _bp online) + her close shaves (her own screen). */
function bikeLook(b, dt, lp, foot, car, Lb) {
    if (LIFE.shared && b.tour) { toWorld(_bp.x, _bp.z, _w); b.obj.position.set(_w.x, 0, _w.z); }
    const wx = b.obj.position.x, wz = b.obj.position.z;
    b.obj.rotation.y = wH(b.h);
    b.hitT = Math.max(0, b.hitT - dt);
    b.obj.rotation.z = b.hitT > 0 ? Math.sin(b.hitT * 18) * 0.25 : Math.sin(b.t * 0.55) * 0.06;
    // (past BIKE_FAR from her it isn't drawn — the homes crowd's own e-bikes + walkers stop at the same reach (crowd.js
    //  TUNE.FAR): a far copy of bike + rider is still ~5.5k triangles (the rider's whole figure), two of them down a long
    //  street put Lakewood's precinct view over the town's triangle budget)
    const dist = Math.hypot(wx - lp.x, wz - lp.z);
    b.obj.visible = dist <= BIKE_FAR;
    if (!b.obj.visible) return;
    for (const w of b.wheels) w.rotation.x += b.speed * dt / 0.34;
    b.rider.update(dt, { sit: true, talk: b.hitT > 0 });
    // close shaves with Lulu
    if (dist < (foot ? 1.2 : 2.0) && b.hitT <= 0) {
        b.hitT = 1.6;
        SFX.bell();
        bubble(b.obj, sharedPick("b:" + LIFE.bikes.indexOf(b), Lb, 2), 1.8);
        if (!foot && car.speed > 3) { A.sfxBump(); ctx.G.shake = Math.max(ctx.G.shake || 0, 0.18); car.vx *= 0.93; car.vz *= 0.93; }
        emit("town:bike", {});
    }
}

// ── the jam on Route 9 (and the honking) ────────────────────────────────
function tickJam(dt, lp, foot) {
    const T = LIFE.T;
    if (!T.jam.length) return;
    // 🌍 online: WHEN a jam car yells, which one and what it yells come from the shared clock (ctx.mp.beat / pick) — two
    //    players stuck in the same jam hear the same driver say the same thing; offline: her own timer + dice as before
    const n = ctx.mp && ctx.mp.beat ? ctx.mp.beat("jam", 7) : null;
    if (n != null) { if (n === LIFE.jamN) return; LIFE.jamN = n; }
    else {
        LIFE.yellT -= dt;
        if (LIFE.yellT > 0) return;
        LIFE.yellT = 5 + Math.random() * 4;      // (was 2.2–4.7 s: a jam's yells were ~half of a minute's pop-ups on foot — ci/polish)
    }
    toLocal(lp.x, lp.z, _l);
    const idx = n != null ? T.jam.indexOf(sharedPick("jamCar", T.jam, 7)) : -1;
    const close = idx >= 0 ? [T.jam[idx]].filter(j => Math.hypot(j.x - _l.x, j.z - _l.z) < 55) : T.jam.filter(j => Math.hypot(j.x - _l.x, j.z - _l.z) < 55);
    if (!close.length) return;
    const j = idx >= 0 ? close[0] : pick(close), a = LIFE.jamAnchors[Math.floor(Math.random() * LIFE.jamAnchors.length)];
    a.position.set(j.x, 2.1, j.z);
    a.updateMatrixWorld(true);
    SFX.minivanHorn(Math.max(0.2, 1 - Math.hypot(j.x - _l.x, j.z - _l.z) / 60));
    // (never the same yell twice running — "THERE'S NO LIGHT, WHY ARE WE STOPPED?!" came back 5 s later)
    if (n != null) { if (sharedPick("jamSay", [1, 1, 1, 0, 0], 7)) { const y = sharedPick("jamYell", LIFE.def.lines.JAM_YELLS, 7); LIFE.lastYell = y; bubble(a, y, 2.2); } }
    else if (Math.random() < 0.6) { const Y = LIFE.def.lines.JAM_YELLS, y = pick(Y.length > 1 ? Y.filter(x => x !== LIFE.lastYell) : Y); LIFE.lastYell = y; bubble(a, y, 2.2); }
}

// ── speed bumps ──────────────────────────────────────────────────────────
function tickBumps() {
    const car = ctx.car, st = streetOfS(car.s);
    const prev = LIFE.prev;
    LIFE.prev = st ? { st, along: car.s - st.base } : null;
    if (!st || !prev || prev.st !== st) return;
    const along = car.s - st.base;
    for (const b of LIFE.T.bumps) {
        if (b.street !== st.id || (prev.along - b.along) * (along - b.along) > 0 || Math.abs(car.d) > st.outer) continue;
        const sp = car.speed;
        if (sp < 3) continue;
        LIFE.bumps++;
        ctx.G.shake = Math.max(ctx.G.shake || 0, Math.min(0.9, 0.12 + sp / 28));
        car.pitch = (car.pitch || 0) - Math.min(0.12, sp / 200);
        rumble(Math.min(1, sp / 25), 0.6, 130, true);
        SFX.thunk(sp / 18);
        if (LIFE.bumps === 3 || LIFE.bumps === 11 || LIFE.bumps === 30) luluSay("bumps", LIFE.bumps === 3);
        if (sp > 17) { gossip("bumps"); if (sp > 20) H.toast("💨 SPEED BUMP AIRTIME", "gold"); }
        emit("town:bump", { speed: sp });
    }
}

// ── 4-way stops: did she stop? (nobody does, but still) ─────────────────
function tickStops(dt) {
    const car = ctx.car, st = streetOfS(car.s);
    if (!st) { LIFE.appr = null; return; }
    const along = car.s - st.base, vAlong = (car.vx * Math.sin(wH(st.h)) + car.vz * Math.cos(wH(st.h)));
    const dir = vAlong >= 0 ? 1 : -1;
    // the stop line ahead in her direction of travel
    let stop = null, dist = 1e9;
    for (const s of LIFE.T.stops) {
        if (s.street !== st.id || s.dir !== dir) continue;
        const dd = (s.along - along) * dir;
        if (dd > -2 && dd < dist) { dist = dd; stop = s; }
    }
    const a = LIFE.appr;
    if (a && a.stop !== stop && a.dist < 3 && Math.abs(car.d) < st.outer) {
        // she just crossed a.stop's line
        if (a.minV > 3.2 && car.speed > 4.5) ranStop(a.stop);
        else if (a.minV <= 1.0 && !ctx.G.selfDriving) { ctx.G.score += 50; }      // (a self-driving car's full stop earns nothing)
    }
    if (!stop || dist > 22) { LIFE.appr = null; return; }
    if (!a || a.stop !== stop) LIFE.appr = { stop, minV: car.speed, dist };
    else { a.minV = Math.min(a.minV, car.speed); a.dist = dist; }
}
function ranStop(stop) {
    LIFE.stopsRun++;
    emit("town:stopSign", { street: PL.STREETS[stop.street].name });
    emit("stat", { id: "townStopSigns", n: 1 });
    if (LIFE.stopsRun === 1 || Math.random() < 0.3) luluSay("stopSign");
    gossip("stopSign");
    if (patrolSees() && !(ctx.firstDrive && ctx.firstDrive())) petty("RUNNING A STOP SIGN", "🚨 YOU RAN THE STOP — AND THE PATROL SAW!");
}

// ── one-way streets: the wrong way (delivery bikes do it; when SHE does it, the block notices) ──
function tickOneway(dt) {
    const car = ctx.car, st = streetOfS(car.s);
    if (!st || !st.oneway || Math.abs(car.d) > st.curb + 1) { LIFE.wrongCalm += dt; if (LIFE.wrongCalm > 4) { LIFE.wrongT = 0; LIFE.wrongSt = null; } return; }
    const v = (car.vx * Math.sin(wH(st.h)) + car.vz * Math.cos(wH(st.h))) * st.oneway;
    if (v > -3) { LIFE.wrongCalm += dt; if (LIFE.wrongCalm > 4) { LIFE.wrongT = 0; LIFE.wrongSt = null; } return; }
    LIFE.wrongCalm = 0;
    LIFE.wrongT += dt;
    if (LIFE.wrongT < 1.3 || LIFE.wrongSt === st) return;
    LIFE.wrongSt = st;
    emit("town:oneway", { street: st.name });
    emit("stat", { id: "townWrongWay", n: 1 });
    luluSay("oneway");
    gossip("oneway");
    if (patrolSees()) petty("WRONG WAY ON A ONE-WAY", "🚨 WRONG WAY — AND THE PATROL SAW!");
}

// ── the patrol car ───────────────────────────────────────────────────────
export function patrolSees(r = 52) {
    const p = C.patrol;
    if (!p || p.hit || !ctx.traffic.cars.includes(p)) return false;
    if (claimHooks("patrolBlind", p)) return false;        // (features/tamper: it's off to a noise call / looking at a car alarm)
    const lp = luluPos();
    if (Math.hypot(p.x - lp.x, p.z - lp.z) > r) return false;
    toLocal(p.x, p.z, _l); const ax = _l.x, az = _l.z;
    toLocal(lp.x, lp.z, _l);
    return !segmentBlocked(ax, az, _l.x, _l.z);
}
/** The patrol saw a crime: a chase starts and the patrol car itself takes up the pursuit. */
export function crime(charge, msg, heat = 1) {
    const law = ctx.law;
    if (!law || !law.startChase || law.chasing || ctx.state !== "playing") return false;
    LIFE.witness = true;
    law.startChase(charge, { msg, heat });
    LIFE.witness = false;
    gossip("cops");
    return true;
}
/** A PETTY one the patrol saw (a stop sign, the wrong way, speeding in the zone): law's warning step — the first
 *  is a ⚠️ warning (lights, a look), another before it drains is the chase. Old law (no notice): straight to crime(). */
export function petty(charge, msg) {
    const law = ctx.law;
    if (!law || !law.notice) return crime(charge, msg);
    if (law.chasing || ctx.state !== "playing") return false;
    LIFE.witness = true;
    const r = law.notice(charge, { msg, witness: true, src: LIFE, warn: pick(["🚓 The patrol gives you a LOOK — warning!", "🚓 \"I'll let it go. ONCE.\""]) });
    LIFE.witness = false;
    if (r === "chase") gossip("cops");
    return r === "chase";
}
function tickPatrol(dt, foot) {
    if (foot || !C.patrol || (ctx.law && ctx.law.chasing)) { LIFE.sightT = 0; return; }
    const mph = ctx.car.speed * 2.23694;
    if (mph > (LIFE.def.speedingMph || 48) && patrolSees(46)) {
        LIFE.sightT += dt;
        if (LIFE.sightT > 0.7) { LIFE.sightT = 0; petty(`SPEEDING (${LIFE.def.speedLimitMph || 25} ZONE)`, `🚨 ${Math.round(mph)} IN A ${LIFE.def.speedLimitMph || 25}?!`); }
    } else LIFE.sightT = Math.max(0, LIFE.sightT - dt);
}
