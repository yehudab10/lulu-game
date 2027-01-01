// features/homes — 🏙️ THE LIVING TOWN: sidewalks full of people (families with strollers, kids on scooters,
// bochurim walking fast, ladies chatting, dog walkers, the mail carrier, delivery guys on e-bikes), people on
// porches and lawns (a man reading on his rocker, a kid's lemonade stand, a dad washing the minivan, raking /
// shovelling / watering by the season, kids playing ball), porch lights at night, kids' voices and a distant
// ice-cream truck. They react to Lulu: a wave, a gossip ("is that THE Lulu?" — memory's notoriety), scatter
// from a speeding car, yell at a honk.
//
// PERF: every figure is an instanced rig (rig.js): ~5 draw calls per body type for the whole town, only the
// near ones (≤ NEAR m, ≤ MAX_NEAR of them) get the full rig, the rest are one ~70-triangle LOD figure in ONE
// draw call, far / occluded ones are skipped; far peds simulate every 3rd frame. Props are instanced the same
// way. No shadows (a soft blob under the near ones). A 🎉 Free Roam town: layout + routes from the party seed
// (ctx.openworld.seeded) — reactions stay local (nothing to sync).
import { stepAside, glance } from "./aside.js";
import { neighbourSlip } from "./safes-talk.js";
import * as THREE from "three";
import { stepRate, stride } from "../../core/people.js";
import { ctx, emit, pick } from "../../core/ctx.js";
import { save3d, wallet } from "../../core/save.js";
import { models, findNodes } from "../../models.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { PL, streetPoint, streetCoords, otherAt, nodeAlong, headingOf as headingLocal, sightBlocked, toWorld, toLocal, wH } from "../town/plan.js";
/** A street direction's WORLD heading (the town can stand turned at its interchange). */
const headingOf = (st, dir) => wH(headingLocal(st, dir));
import { Rig, LodCrowd, crowdMaterial } from "./rig.js";
import { BLINK, SkinRig, skinnable, skinWorks, townSkinWanted, TOWNSKIN, FAR as SKIN_FAR } from "./skinrig.js";
import { shared as sharedTown, seeded as sharedSeeded, rng as sharedRng, clock as sharedClock, tri } from "../town/shared.js";
import { buildTour, bikeAt } from "../town/life.js";
import { PED, CROWD, TOPS, BOTTOMS, HAIRS, SHEITELS } from "./data.js";
import { idleAt, hn } from "../../core/idles.js";
import { SMALLTALK, SMALLTALK_LATE, SMALLTALK_KIDS } from "../memory/talk-data.js";
import { soon } from "../../core/soon.js";
import { AV, rowsOf, spawnAvenue, avenueAt, avenueTick } from "./avenue.js";

export const CROWD_MODELS = ["npcMan", "npcWoman", "npcKid", "town_bochur", "town_ebike", "homesMail", "homesDelivery", "homesDog", "homesStreet"];
const PERSON = ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"];
const LOOKS = { man: "npcMan", woman: "npcWoman", kid: "npcKid", bochur: "town_bochur", mail: "homesMail", delivery: "homesDelivery" };
const MAXR = { man: 12, woman: 14, kid: 14, bochur: 10, mail: 2, delivery: 6 };
const PROPS = { Stroller: 6, Scooter: 6, Rocker: 8, Newspaper: 8, LemonadeStand: 3, Bucket: 4, Rake: 4, Shovel: 4, Hose: 4, HoseCoil: 4, LeafPile: 4, SnowPile: 4, MailBag: 2, DeliveryBag: 6, Kickball: 4 };
/** Hooks other modules set: porch(p, d) → a line (a wave-in / her name) | null · sayHi(p, town) → a line instead of the
 *  person's own now and then (features/purpose: what they make of her outfit) | null. */
export const HOOKS = { porch: null, sayHi: null };
export const TUNE = { STAG: 3.5, HYST: 2.5, RING_FAR: 75, NEAR: 30, FAR: 96, MAX_NEAR: 26, SCATTER: 8.5, SCATTER_V: 8.5, RECYCLE: 105, BACK: [34, 80] };
/** 🧍 STANDERS (ci/jlm3 — the owner: "people in Jerusalem streets aren't real … don't have the same types of faces as regular
 *  people"): a town's people who stay PUT — two talking on a corner, a family waiting for the tram, a café table, a vendor
 *  behind a stall — as the SAME people as the walkers (these rigs: the faces, the hair, the clothes' slots, the idles, a ✋
 *  SAY HI; the one LOD figure far off, as everywhere). A feature registers them per town:
 *    addStanders(townId, fn(R) → [{ x, z, h (the town's LOCAL frame), look: man | woman | kid | bochur, sit?, chat?, y?,
 *                                   top? / bot? / hair? (colours), show?() → bool (out right now?), quiet? (no ✋, no
 *                                   reactions — a place to be quiet), pray? (a slow bow + sway, hands holding a
 *                                   book — the Kotel, ci/jlm3), lines? ([...] what they say to SAY HI) }])
 *  A town's crowd config may also carry `near: { max, rig }` (more full figures near her: the cap + × each look's pool),
 *  `lod` (the far figures' pool) and `talk` (the town's own SAY HI lines). */
export const STANDERS = {};
export function addStanders(town, fn) { STANDERS[town] = fn; }
/** 🚦 HOLDS (ci/jlm3): where a walker waits before stepping in — addHold(townId, fn(lx, lz) → true while that LOCAL point is
 *  no place to walk into right now: Jerusalem's trackway with a tram coming). One already in it walks on out. A town's crowd
 *  config `kerbEnds: true` also turns a walker back at the kerb of the street its own street ends at (a T), not in its middle. */
/** 🎥 A scene on the street keeps passers-by out of its own picture: MASK.fn(x, z) (world) → true = nobody walks there right now (ci/il-street). */
export const MASK = { fn: null };
export const HOLDS = {};
export function addHold(town, fn) { HOLDS[town] = fn; }
/** A street's walkable ends with kerbEnds: [lo, hi] along it (cached on the street). */
function kerbEnds(st) {
    if (st._kerb) return st._kerb;
    let lo = st.a0 + 4, hi = st.a1 - 4;
    for (const c of st.cross || []) {
        const cs = otherAt(c.node, st.id);
        if (!cs) continue;
        if (Math.abs(c.a - st.a1) < 1.5) hi = Math.min(hi, c.a - (cs.outer + 1.2));
        if (Math.abs(c.a - st.a0) < 1.5) lo = Math.max(lo, c.a + (cs.outer + 1.2));
    }
    return (st._kerb = hi - lo > 6 ? [lo, hi] : [st.a0 + 4, st.a1 - 4]);
}

export const C = { on: false, peds: [], rigs: {}, props: {}, dog: null, bike: null, lod: null, blobs: null, leash: null, lights: null, group: null,
    frame: 0, stats: { peds: 0, near: 0, far: 0, hidden: 0, ms: 0 }, said: 0, honkT: 0, kidsLoop: null, kidsAnchor: null, jingleT: 30, anchors: [], talk: null };

const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _l = {}, _p = {};
const _root = new THREE.Matrix4(), _m = new THREE.Matrix4(), _arm = new THREE.Matrix4(), _body = new THREE.Matrix4(), _dp = new THREE.Vector3();
const q3 = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, "XYZ"));
const col = hex => new THREE.Color(hex);
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
const luluPos = () => onFoot() ? ctx.foot.pos : ctx.car.pos;
const season = () => { const m = new Date().getMonth(); return m === 11 || m <= 1 ? "winter" : m >= 8 && m <= 10 ? "autumn" : "summer"; };

// ── setup ────────────────────────────────────────────────────────────────
/** Build the crowd for the town she just entered. homes: the door list (index.js), drives: driveway vans. */
// 🎞️ The skinned crowd (ci/animate: knees + elbows, one draw a template — skinrig.js) on MEDIUM + HIGH; LOW keeps today's
// rig exactly. Off with ?look=0 (the animated-Lulu kill switch) or ?crowdskin=0, and by itself when this device's WebGL
// can't build its shader (skinWorks). SKIN.force: tests / the look test flip it (null = the rule below).
// Wanted or not: skinrig.js › townSkinWanted (TOWNSKIN.DEFAULT: false until the owner has seen the before / after clip
// 3d/docs/qa/crowd-skin.mp4 — ?crowdskin=1 meanwhile; flipping DEFAULT to true is the whole roll-out).
export const SKIN = { force: null, on: false, get DEFAULT() { return TOWNSKIN.DEFAULT; } };
// 🎲 the crowd's dice (offline: who walks where, which way, the waves). Math.random for a player; a test pins them with
// crowdSeed(n) so the same crowd stands on the same street every run (scripts/tests3d/nightlife.js's budget). Online,
// the shared town's walkers already come from town/shared.js's seeded rng.
// (Math.random is read at each roll, not kept: a party seeds it for the whole room — homes test "seeded from the party")
let SEEDED = null;
const RND = () => (SEEDED ? SEEDED() : Math.random());
export function crowdSeed(n) {
    if (n == null) { SEEDED = null; return; }
    let a = n | 0;
    SEEDED = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function skinOn(q) {
    if (SKIN.force !== null) return (SKIN.on = !!SKIN.force && skinWorks(ctx.renderer, ctx.camera));
    SKIN.on = townSkinWanted() && skinWorks(ctx.renderer, ctx.camera);      // (LOW too, ci/polish-home: one draw a look, not five, knees + elbows, and a thinned figure from C.farAt on)
    return SKIN.on;
}
export function startCrowd(T, def, homes, opts = {}) {
    stopCrowd();
    if (!models.npcMan || !models.homesStreet) return false;
    const cfg = def.crowd || CROWD[def.id] || CROWD.lakewood;      // (a town can bring its own mix — ci/jerusalem)
    const party = !!(ctx.party && ctx.party.active);
    const q = (save3d.settings && save3d.settings.quality) || "auto";
    const scale = (q === "low" ? 0.6 : 1) * (party ? 0.7 : 1) * (opts.density || 1);
    C.group = new THREE.Group(); C.group.name = "HomesCrowd";
    ctx.scene.add(C.group);
    const skin = skinOn(q);
    for (const [k, key] of Object.entries(LOOKS)) if (models[key]) {
        let r = null;
        if (skin && skinnable(models[key])) { try { r = new SkinRig(models[key], Math.round(MAXR[k] * ((cfg.near && cfg.near.rig) || 1)), { name: k, far: true, tier: ctx.gfx ? ctx.gfx.tier : q }); } catch (e) { console.warn("[homes] skinned", k, e); r = null; } }
        C.rigs[k] = r || new Rig(models[key], PERSON, Math.round(MAXR[k] * ((cfg.near && cfg.near.rig) || 1)), { name: k });
        C.group.add(C.rigs[k].group);
    }
    if (models.homesDog) { C.dog = new Rig(models.homesDog, ["Body", "Leg_FL", "Leg_FR", "Leg_BL", "Leg_BR", "Tail"], 6, { name: "dog" }); C.group.add(C.dog.group); }
    if (models.town_ebike) { C.bike = new Rig(models.town_ebike, ["Wheel_F", "Wheel_R"], 6, { name: "ebike" }); C.group.add(C.bike.group); }
    models.homesStreet.updateMatrixWorld(true);
    for (const [name, n] of Object.entries(PROPS)) {
        const node = findNodes(models.homesStreet, "Prop_" + name)[0];
        if (node) { C.props[name] = new Rig(node, [], n, { name }); C.group.add(C.props[name].group); }
    }
    // (🛍️ the avenue's people — avenue.js: what she bought, the phone she's looking at)
    if (cfg.avenue) for (const [name, n] of [["ShopBag", 16], ["Phone", 6]]) { C.props[name] = new Rig(handProp(name), [], n, { name }); C.group.add(C.props[name].group); }
    C.lod = new LodCrowd(cfg.lod || 140); C.group.add(C.lod.im);
    // (LOW's figures have no lighter one for the middle distance, and a busy avenue filled the cap: +115k triangles on the weakest phones.
    //  AV.near is how many are whole there — more than were ever near her on a street before the avenue had people)
    const tier = ctx.gfx ? ctx.gfx.tier : q;
    // (the thinned figure sooner than skinrig's 15 m where every triangle counts: at 2× a phone's size nobody can tell it from the whole one at 5 m)
    C.farAt = tier === "high" ? SKIN_FAR.at : tier === "low" ? 6 : 7;
    C.nearCap = (cfg.near && cfg.near.max) || (cfg.avenue && AV.near[tier]) || TUNE.MAX_NEAR; C.nearR = TUNE.NEAR;
    // soft blobs under the near ones (one draw call)
    const bt = blobTex();
    C.blobMat = new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, color: "#000000", opacity: 0.32 });
    const bg = new THREE.PlaneGeometry(0.9, 0.9); bg.rotateX(-Math.PI / 2);
    C.blobs = new THREE.InstancedMesh(bg, C.blobMat, C.nearCap + 12); C.blobs.frustumCulled = false; C.blobs.count = 0; C.blobs.renderOrder = 1;
    C.group.add(C.blobs);
    // leashes (one line-segments draw call)
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6 * 2 * 3), 3));
    C.leash = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#C62828" })); C.leash.frustumCulled = false; C.group.add(C.leash);
    // porch lights (one points draw call, lit at night)
    const lp = new Float32Array(homes.length * 3);
    homes.forEach((h, i) => { lp[i * 3] = h.door.x + h.nx * 0.5; lp[i * 3 + 1] = h.lightY || 2.55; lp[i * 3 + 2] = h.door.z + h.nz * 0.5; });
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
    C.lights = new THREE.Points(pg, new THREE.PointsMaterial({ map: bt.glow, size: 1.5, color: "#FFD27A", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    C.lights.frustumCulled = false; C.lights.visible = false; C.group.add(C.lights);
    // bubble anchors
    C.anchors = [0, 1, 2, 3, 4].map(() => { const o = new THREE.Object3D(); o.userData.atHead = true; C.group.add(o); return { obj: o, ped: null, t: 0 }; });
    Object.assign(C, { on: true, def, T, homes, frame: 0, said: 0, honkT: 0, jingleT: 25 + RND() * 20, talk: null });

    const spawn = () => {
        const R = RND;
        // walkers on every street, weighted by length
        const streets = PL.STREETS.filter(st => st.walk - st.outer > 1.5);
        // (cfg.weights { street name: × } — a busier street gets more of them: ci/jerusalem2's Ben Yehuda + the shuk)
        const wOf = st => (cfg.weights && cfg.weights[st.name] != null ? cfg.weights[st.name] : 1);
        const len = streets.map(st => (st.a1 - st.a0) * wOf(st)), total = len.reduce((a, b) => a + b, 0);
        const nW = Math.round(cfg.walkers * scale);
        const mix = Object.entries(cfg.mix), mixW = mix.reduce((a, [, w]) => a + w, 0);
        // every town gets the signature walkers at least (a dice roll once left Lakewood with no dog at all)
        const must = ["dog", "dog", "stroller", "scooter", "mail"].filter(t => cfg.mix[t]);
        // 🌍 online (ci/sharedtowns): the walkers live on the WORLD — round their block's sidewalk on the world clock,
        // spread over the whole town at the density she used to see around her (only the nearest are drawn, as before)
        if (sharedTown() && spawnShared(def, cfg, nW, mix, mixW, must, scale)) { /* walkers placed */ }
        else for (let i = 0; i < nW; i++) {
            let r = R() * total, st = streets[0];
            for (let k = 0; k < streets.length; k++) { r -= len[k]; if (r <= 0) { st = streets[k]; break; } }
            let w = R() * mixW, type = mix[0][0];
            for (const [t, ww] of mix) { w -= ww; if (w <= 0) { type = t; break; } }
            if (i < must.length) type = must[i];
            addWalker(type, st, st.a0 + 6 + R() * (st.a1 - st.a0 - 12), R() < 0.5 ? 1 : -1, R() < 0.5 ? 1 : -1, R);
        }
        // 🛍️ the shopping streets' own people, by the hour (avenue.js)
        if (cfg.avenue) try {
            const key = sharedTown() ? sharedRng : () => R;
            const ave = (rows, only) => spawnAvenue({ rows, only, town: def.id, rng: key, scale, add: (look, type, AR) => {
                if (!C.rigs[look]) return null;
                const p = basePed({ kind: "walker", type, look, colors: colorsFor(look, AR), st: PL.STREETS[0], along: 0, dir: 1, side: 1, lat: 0, want: 0, rnd: AR(), lastNode: null, base: 1.2, errand: true });
                C.peds.push(p); return p;
            } });
            // (she has just started at home or driven in: Kings Highway is streets away, and its people took as long as all the others together. A row a frame, after them)
            // (online each row has its own dice: whoever drives in and whoever is put down here get the same people)
            const g = C.group, row = (L, i) => { if (C.group !== g) return; if (sharedTown() && !party) sharedSeeded(def.id + ":avenue:" + i, () => ave(L, i)); else ave(L, i); C.stats.peds = C.peds.length; };
            if (!opts.later || party) { const L = rowsOf(); L.forEach((_, i) => row(L, i)); } else soon("avenue", () => { if (C.group !== g) return; const L = rowsOf(); L.forEach((_, i) => soon("avenue:" + i, () => row(L, i))); });
        } catch (e) { console.error("[homes] avenue", e); }
        // porches, lawns, driveways
        const pm = Object.entries(cfg.porchMix), pmW = pm.reduce((a, [, w]) => a + w, 0);
        const cap = Math.round(40 * scale);
        let n = 0;
        // (🌍 shared: each home decides by its own seed — a lower-quality screen draws a subset of the same porches)
        const sh = sharedTown();
        for (const h of homes) {
            const HR = sh ? sharedRng("porch:" + h.id) : R;
            if (n >= cap || HR() > cfg.porches * scale) continue;
            let w = HR() * pmW, type = pm[0][0];
            for (const [t, ww] of pm) { w -= ww; if (w <= 0) { type = t; break; } }
            if (addPorch(type, h, HR, opts.drives || [])) n++;
        }
        // delivery e-bikes (not in a party: they'd ride through the shared traffic)
        if (!party && C.bike && C.rigs.delivery) for (let i = 0; i < Math.round(cfg.bikes * scale); i++) {
            const st = PL.STREETS[Math.floor(R() * PL.STREETS.length)];
            const b = addBike(st, st.a0 + 10 + R() * (st.a1 - st.a0 - 20), R() < 0.5 ? 1 : -1, R);
            // (🌍 shared: a seeded closed tour of the streets on the world clock — town/life.js's e-bike rides)
            if (b && sharedTown()) { const tour = buildTour(`${def.id}:delivery:${i}`); if (tour) { b.tour = tour; b.tourKey = `dlv:${i}`; b.colors = colorsFor("delivery", sharedRng(`dlv:${def.id}:${i}`)); } }
        }
        // 🌙 who's out only after dark (ci/nightlife)
        addNight(def, sh ? sharedRng("night:" + def.id) : R, streets, len, total);
        // 🧍 the town's standers (ci/jlm3) — seeded per town, so friends see the same people in the same places
        const sf = STANDERS[def.id];
        if (sf) {
            let list = [];
            try { list = sf(sh ? sharedRng("stand:" + def.id) : R) || []; } catch (e) { console.error("[homes] standers", e); }
            for (const o of list) addStander(o, R);
        }
    };
    if (party && ctx.openworld && ctx.openworld.seeded) ctx.openworld.seeded(def.id + ":crowd", spawn);
    else if (sharedTown()) sharedSeeded(def.id + ":crowd", spawn);       // (🌍 online: the same porches + crowd for everyone)
    else spawn();
    C.stats.peds = C.peds.length;
    return true;
}
/** Which homes are lived in has changed (one bought, sold, claimed): the porch people of a home that isn't any more go in, everybody else on
 *  the street carries on. (ci/polish-home: it stopped the crowd and started another: every figure baked again, every walker
 *  somewhere else, a few seconds after she had come to town, because the family's house and hers say so then.) → how many went in */
export function crowdHomesNow(homes) {
    const ids = new Set(homes.map(h => h.id)), stays = p => !p.home || p.home.id == null || ids.has(p.home.id), n = C.peds.length;
    C.homes = homes; C.peds = C.peds.filter(stays); C.stats.peds = C.peds.length;
    if (C.kids) C.kids = C.kids.filter(stays);
    for (const a of C.anchors) if (a.ped && !stays(a.ped)) { a.ped = null; a.t = 0; }
    return n - C.peds.length;
}
export function stopCrowd() {
    if (C.kidsLoop) { try { C.kidsLoop.stop(); } catch (e) { /* gone */ } C.kidsLoop = null; }
    for (const r of Object.values(C.rigs)) r.dispose();
    for (const r of Object.values(C.props)) r.dispose();
    for (const r of [C.dog, C.bike, C.lod]) if (r) r.dispose();
    if (C.blobs) { C.blobs.geometry.dispose(); C.blobs.dispose(); C.blobMat.map.glow.dispose(); C.blobMat.map.dispose(); C.blobMat.dispose(); }
    if (C.leash) { C.leash.geometry.dispose(); C.leash.material.dispose(); }
    if (C.lights) { C.lights.geometry.dispose(); C.lights.material.dispose(); }
    if (C.group && C.group.parent) C.group.parent.remove(C.group);
    Object.assign(C, { on: false, peds: [], rigs: {}, props: {}, dog: null, bike: null, lod: null, blobs: null, leash: null, lights: null, group: null, anchors: [], talk: null, kids: [], kidsAnchor: null });
}
function blobTex() {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.6, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.glow = new THREE.CanvasTexture(c);
    return t;
}

function colorsFor(type, R) {
    // (a town's own clothes — `crowd.tops` / `crowd.bottoms`: ci/telaviv's summer colours)
    const cc = C.def && C.def.crowd, TP = (cc && cc.tops) || TOPS, BT = (cc && cc.bottoms) || BOTTOMS;
    const top = type === "mail" ? "#90CAF9" : type === "delivery" ? "#00C853" : type === "bochur" ? "#FFFFFF" : TP[Math.floor(R() * TP.length)];
    const bot = type === "bochur" ? "#212121" : type === "mail" ? "#1A237E" : BT[Math.floor(R() * BT.length)];
    const hair = type === "woman" ? SHEITELS[Math.floor(R() * SHEITELS.length)] : HAIRS[Math.floor(R() * HAIRS.length)];
    return { top: col(top), bot: col(bot), hair: col(hair) };
}
function basePed(o) {
    return Object.assign({ id: C.peds.length, x: 0, z: 0, h: 0, speed: 0, phase: RND() * 6, t: RND() * 9, acc: 0, waveT: 0, talkT: 0, pointT: 0, jumpT: 0,
        flee: null, sayT: 0, waved: -99, gossiped: false, dist: 1e9, occ: false, lod: 2 }, o);
}

// ── 🌍 shared walkers: round the block on the world clock (ci/sharedtowns) ──
const DENS_R = 80;          // (her old crowd: nW walkers kept within ~80 m of her — the shared town gets that density everywhere)
/** A block's sidewalk ring (local): a rectangle inset by each side street's sidewalk middle → { pts, len } | null. */
function blockRing(b) {
    if (!b.sides || b.quad || (b.poly && b.poly.length !== 4)) return null;
    const side = id => { const st = PL.STREETS[id]; return st && st.axis !== "diag" && st.walk - st.outer > 1.5 ? (st.outer + st.walk) / 2 : null; };
    const w = side(b.sides.w), e = side(b.sides.e), so = side(b.sides.s), n = side(b.sides.n);
    if (w == null || e == null || so == null || n == null) return null;
    const X0 = b.x0 + w, X1 = b.x1 - e, Z0 = b.z0 + so, Z1 = b.z1 - n;
    if (X1 - X0 < 6 || Z1 - Z0 < 6) return null;
    const pts = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
    return { pts, len: 2 * (X1 - X0 + Z1 - Z0), area: (b.x1 - b.x0) * (b.z1 - b.z0) };
}
/** The avenue's clock: the world's online, the game's own otherwise (it stops with the game). */
const avenueClock = () => (sharedTown() || (ctx.party && ctx.party.active && ctx.worldClock) ? sharedClock() : ctx.time);
/** What she carries: a paper bag from a shop, a phone (a few boxes, one draw each for the whole town). */
function handProp(name) {
    const g = new THREE.Group(), box = (w, h, d, y, z, color, x = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.8 })); m.position.set(x, y, z); g.add(m); };
    if (name === "Phone") { box(0.075, 0.15, 0.014, 0.05, 0.03, "#263238"); box(0.062, 0.128, 0.004, 0.05, 0.02, "#B3E5FC"); return g; }
    box(0.26, 0.28, 0.13, -0.27, 0, "#E9D8B4"); box(0.264, 0.07, 0.134, -0.27, 0, "#D81B60"); box(0.2, 0.09, 0.08, -0.1, 0, "#FAFAFA");
    for (const x of [-0.07, 0.07]) box(0.014, 0.15, 0.014, -0.075, 0.05, "#C9B48A", x);
    return g;
}
/** A walker's local pose on its ring at world time t (s). */
function ringAt(p, t, o) {
    if (p.av) return avenueAt(p, t, o);
    if (p.blk.lane) {
        // up and down one street's sidewalk (the town's entry road: no block to go round)
        const L = p.blk, len = L.a1 - L.a0, x = (p.ph + p.base * t) / len, f = ((x % 2) + 2) % 2, dir = f < 1 ? 1 : -1;
        const pt = streetPoint(L.st, L.a0 + tri(x) * len, L.side * L.lat, o);
        o.x = pt.x + p.jx; o.z = pt.z + p.jz; o.h = headingLocal(L.st, dir);
        return o;
    }
    const L = p.blk, P = L.pts;
    let u = ((p.ph + p.rdir * p.base * t) % L.len + L.len) % L.len;
    for (let k = 0; k < 4; k++) {
        const a = P[k], b = P[(k + 1) % 4], sl = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
        if (u <= sl || k === 3) {
            const f = Math.min(1, u / sl);
            o.x = a[0] + (b[0] - a[0]) * f + p.jx; o.z = a[1] + (b[1] - a[1]) * f + p.jz;
            o.h = Math.atan2((b[0] - a[0]) * p.rdir, (b[1] - a[1]) * p.rdir);
            return o;
        }
        u -= sl;
    }
    return o;
}
function spawnShared(def, cfg, nW, mix, mixW, must, scale) {
    const rings = [];
    PL.BLOCKS.forEach((b, bi) => { const r = blockRing(b); if (r) rings.push({ b, bi, r }); });
    // the town's entry road (an attached town's approach): its sidewalks get walkers going up and down it
    const AP = PL.APPROACH;
    if (AP && AP.walk - AP.outer > 0.8) for (const side of [-1, 1]) {        // (its sidewalk's a narrow 1 m: one file)
        const a0 = AP.a0 + 8, a1 = AP.a1 - 8;
        if (a1 - a0 > 30) rings.push({ b: { key: `ap${side}`, st: AP }, bi: 900 + (side > 0 ? 1 : 0), r: { lane: true, st: AP, a0, a1, side, lat: (AP.outer + AP.walk) / 2, len: a1 - a0, area: (a1 - a0) * 14 } });
    }
    if (!rings.length) return false;
    // (the FULL density: a lower-quality screen keeps a seeded subset of the same walkers — never different ones)
    const dens = cfg.walkers / (Math.PI * DENS_R * DENS_R);
    let made = 0;
    for (const { b, bi, r } of rings) {
        // (cfg.weights: the busiest side street sets the block's density; a 0 — a street lined with stalls — keeps its ring empty)
        const ws = cfg.weights && b.sides ? Object.values(b.sides).map(id => { const w = PL.STREETS[id] && cfg.weights[PL.STREETS[id].name]; return w == null ? 1 : w; }) : [1];
        const bw = Math.min(...ws) === 0 ? 0 : Math.max(1, ...ws);
        const n = Math.min(14 * bw, Math.round(r.area * dens * bw + sharedRng(`walk:${def.id}:${b.key}`)() - 0.5));
        for (let k = 0; k < n; k++) {
            const R = sharedRng(`walk:${def.id}:${b.key}:${k}`);          // (each walker its own generator)
            let w = R() * mixW, type = mix[0][0];
            for (const [t, ww] of mix) { w -= ww; if (w <= 0) { type = t; break; } }
            if (bi * 16 + k < must.length * 3 && k === 0 && must[bi % must.length]) type = must[bi % must.length];   // (the signature walkers turn up somewhere)
            const ring = { ph: R() * r.len, rdir: R() < 0.5 ? 1 : -1, jx: (R() - 0.5) * 0.7, jz: (R() - 0.5) * 0.7 }, keep = R();
            if (keep > scale) continue;
            const p = addWalker(type, b.st || PL.STREETS[b.sides.s], 0, 1, 1, R);
            if (!p) continue;
            Object.assign(p, ring, { blk: r, ox: 0, oz: 0, id: 100000 + bi * 16 + k });
            if (r.lane) p.ph = R() * 2 * r.len;
            ringStep(p, 0, sharedClock());
            made++;
        }
    }
    return made > 0;
}
const _rp = {};
/** Place a ring walker for world time t (a scatter from her car is her own: an offset that eases back). */
function ringStep(p, dt, t) {
    ringAt(p, t, _rp);
    if (p.flee) { p.flee.t -= dt; p.ox += p.flee.vx * dt; p.oz += p.flee.vz * dt; if (p.flee.t <= 0) p.flee = null; }
    else if (p.holdT > 0) {                      // (💥 ci/ruckus: she's winding up at them / a fight close by — they stop and stare; the block's clock goes on)
        p.holdT -= dt; const x = p.x, z = p.z; toWorld(_rp.x, _rp.z, p); p.ox = x - p.x; p.oz = z - p.z;
    }
    else if (p.skyB) { const l = Math.hypot(p.ox, p.oz), k = Math.max(0, 1 - 1.1 * dt / (l || 1)); p.ox *= k; p.oz *= k; if (l < 0.05) p.ox = p.oz = p.skyB = 0; }      // (lookUp: she stood a while; a brisk walk back to where the clock has her)
    else if (p.ox || p.oz) { const l = Math.hypot(p.ox, p.oz), k = Math.max(Math.exp(-1.6 * dt), l > 2 ? 1 - 3.2 * dt / l : 0); p.ox *= k; p.oz *= k; if (Math.abs(p.ox) + Math.abs(p.oz) < 0.01) p.ox = p.oz = 0; }          // (a long way behind: at a run, not a slide)
    toWorld(_rp.x, _rp.z, p);
    p.x += p.ox; p.z += p.oz;
    p.lh = wH(_rp.h);
    if (p.av) p.base = _rp.v;
    p.speed = p.base + (p.skyB ? 1.1 : 0);
}
const _tb = {}, _tb2 = {};
/** A delivery bike on its tour for world time t. */
function tourStep(p, dt, t) {
    bikeAt(p, t, _tb); bikeAt(p, t + 0.25, _tb2);
    const w = toWorld(_tb.x, _tb.z, {}), w2 = toWorld(_tb2.x, _tb2.z, {});
    p.x = w.x; p.z = w.z;
    const want = Math.hypot(w2.x - w.x, w2.z - w.z) > 0.05 ? Math.atan2(w2.x - w.x, w2.z - w.z) : p.h;
    let d = want - p.h; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    p.h += d * Math.min(1, dt * 8);
    p.speed = _tb.speed; p.spin += p.speed * dt / 0.34;
}

// ── walkers ──────────────────────────────────────────────────────────────
function addWalker(type, st, along, dir, side, R) {
    const look = type === "pair" || type === "stroller" || type === "dog" || type === "shopper" ? "woman" : type === "scooter" ? "kid" : type;
    if (!C.rigs[look === "pair" ? "woman" : look]) return null;
    const sw = latFor(st);
    const p = basePed({ kind: "walker", type, look, colors: colorsFor(look, R), st, along, dir, side, lat: sw + (R() - 0.5) * 0.8, want: sw, rnd: R(), lastNode: null,
        base: type === "bochur" ? 1.75 + R() * 0.3 : type === "scooter" ? 2.8 + R() * 0.8 : type === "stroller" ? 1.0 : type === "mail" ? 1.1 : 1.2 + R() * 0.3 });
    p.speed = p.base;
    if (type === "pair") { p.buddy = { look: R() < 0.7 ? "woman" : "man", colors: colorsFor("woman", R) }; p.base = 1.0; p.speed = 1.0; }
    if (type === "dog" && C.dog) p.dogColors = { top: col((a => a[Math.floor(R() * a.length)])(["#C8A27A", "#3E2723", "#F5F5F5", "#E0B070", "#8D6E63"])), bot: col("#6D4C41"), hair: col("#000") };
    if (type === "dog" && R() < 0.5) { p.look = "man"; p.colors = colorsFor("man", R); }
    C.peds.push(p);
    place(p);
    return p;
}
function place(p) {
    const pt = streetPoint(p.st, p.along, p.side * p.lat, _p);
    toWorld(pt.x, pt.z, p);
    if (p.h === 0 && !p.turned) { p.h = headingOf(p.st, p.dir); p.turned = true; }
}
/** Where on a street a walker walks (lateral, from its centre line): the sidewalk's middle — or, with the town's
 *  `crowd.walkAt[street] = { d, p }` (ci/telaviv: Rothschild's tree walk, the Tayelet), at d for a share p of them. */
function latFor(st) { const w = C.def && C.def.crowd && C.def.crowd.walkAt && C.def.crowd.walkAt[st.name]; return w && RND() < w.p ? w.d : (st.outer + st.walk) / 2; }
/** A street the town's crowd keeps off (cfg.weights 0: ci/jerusalem2's shuk lane, lined with stalls). */
const noWalk = st => { const w = C.def && C.def.crowd && C.def.crowd.weights; return !!w && w[st.name] === 0; };
/** A street's share of the walkers put back near her, 0…1 (its weight over the town's busiest; 1 without weights). */
const weightOf = st => { const w = C.def && C.def.crowd && C.def.crowd.weights; if (!w) return 1; const m = Math.max(1, ...Object.values(w)), v = w[st.name] == null ? 1 : w[st.name]; return v / m; };
function stepWalker(p, dt) {
    if (p.flee) {                                   // jumping out of a car's way
        p.flee.t -= dt;
        p.x += p.flee.vx * dt; p.z += p.flee.vz * dt;
        toLocal(p.x, p.z, _l);
        const sc = streetCoords(p.st, _l.x, _l.z, _l);
        p.along = sc.along; p.lat = Math.abs(sc.d); p.side = Math.sign(sc.d) || 1;
        if (p.flee.t <= 0) p.flee = null;
        return;
    }
    const st = p.st;
    let along = p.along + p.dir * p.speed * dt;
    // the next crossing ahead: turn the corner, cross over, or turn back (once per node)
    for (const c of st.cross) {
        const cs = otherAt(c.node, st.id), edge = c.a - p.dir * (cs.outer + 1.2);
        if ((p.along - edge) * (along - edge) <= 0 && c.node !== p.lastNode) {
            p.lastNode = c.node;
            const r = RND();
            if (r < 0.42 && cs.walk - cs.outer > 1.5 && !noWalk(cs)) {
                // round the corner: the same point on the cross street's sidewalk, walking away from the node
                const pt = streetPoint(st, edge, p.side * p.lat, _p);
                const sc = streetCoords(cs, pt.x, pt.z, _l), na = nodeAlong(cs, c.node);
                p.st = cs; p.along = sc.along; p.side = Math.sign(sc.d) || 1; p.lat = Math.abs(sc.d);
                p.dir = sc.along >= na ? 1 : -1; p.want = latFor(cs);
                p.lastNode = c.node;
                place(p); return;
            } else if (r > 0.8) { p.dir = -p.dir; along = p.along; }
            break;
        }
    }
    const [lo, hi] = C.def && C.def.crowd && C.def.crowd.kerbEnds ? kerbEnds(st) : [st.a0 + 4, st.a1 - 4];
    if (along < lo || along > hi) { p.dir = -p.dir; along = Math.max(lo, Math.min(hi, along)); }
    // (a hold ahead — the tram's trackway with a tram coming: wait at its edge; one already on it walks on out)
    const hold = C.def && HOLDS[C.def.id];
    if (hold) {
        const nx = streetPoint(st, along, p.side * p.lat, _p), ax = nx.x, az = nx.z;
        if (hold(ax, az)) { const cur = streetPoint(st, p.along, p.side * p.lat, _p); if (!hold(cur.x, cur.z)) { along = p.along; p.speed = 0; p.held = (p.held || 0) + dt; } }
        else p.held = 0;
    }
    p.along = along;
    p.lat += (p.want - p.lat) * Math.min(1, dt * 0.8);
    place(p);
    p.speed += (p.base - p.speed) * Math.min(1, dt * 2);
}

/** Put a far-off walker / bike back on a sidewalk (street) 34–80 m from her, out of the way of the camera's middle. */
export function respawnNear(p, lp, _d) {
    toLocalXZ(lp.x, lp.z);
    const cam = ctx.camera.position, fx = ctx.car ? Math.sin(ctx.car.h) : 0, fz = ctx.car ? Math.cos(ctx.car.h) : 1;
    for (let k = 0; k < 14; k++) {
        const st = PL.STREETS[Math.floor(RND() * PL.STREETS.length)];
        if (p.kind === "walker" && (st.walk - st.outer < 1.5 || noWalk(st))) continue;
        if (p.kind === "walker" && RND() > weightOf(st)) continue;          // (cfg.weights: a quieter street gets fewer back)
        const sc = streetCoords(st, _l.x, _l.z, {});
        if (Math.abs(sc.d) > TUNE.BACK[1]) continue;
        const off = (RND() < 0.5 ? -1 : 1) * (TUNE.BACK[0] + RND() * (TUNE.BACK[1] - TUNE.BACK[0]));
        // (past the street's end = not here: held AT the end, everybody sent back near it stood on one spot — a dozen people
        //  marching in step at the end of every street she stood by, ci/polish-away)
        const along = sc.along + off;
        if (along < st.a0 + 8 || along > st.a1 - 8) continue;
        const side = RND() < 0.5 ? -1 : 1, lat = p.kind === "walker" ? latFor(st) + (RND() - 0.5) * 0.8 : 0;
        const pt = streetPoint(st, along, side * lat, _p), pw = toWorld(pt.x, pt.z, {}), wx = pw.x, wz = pw.z;
        const dl = Math.hypot(wx - lp.x, wz - lp.z);
        if (dl < TUNE.BACK[0] - 4 || dl > TUNE.BACK[1] + 12) continue;
        if (p.kind === "walker" && C.peds.some(q => q !== p && Math.abs(q.x - wx) < 1.6 && Math.abs(q.z - wz) < 1.6)) continue;      // (nor on top of somebody)
        // not popping in right in front of the camera
        const cx = wx - cam.x, cz = wz - cam.z, cd = Math.hypot(cx, cz);
        if (cd < 50 && (cx * fx + cz * fz) / (cd || 1) > 0.5 && !sightBlocked(toLocal(cam.x, cam.z, _cl).x, _cl.z, pt.x, pt.z)) continue;
        p.st = st; p.along = along; p.dir = RND() < 0.5 ? 1 : -1; p.lastNode = null;
        if (p.kind === "walker") { p.side = side; p.lat = lat; p.want = lat; place(p); p.h = headingOf(st, p.dir); }
        else { p.h = headingOf(st, p.dir); bikePlace(p); }
        p.gossiped = false;
        return true;
    }
    return false;
}
const toLocalXZ = (x, z) => toLocal(x, z, _l);
const _cl = {}, _pl = {};

// ── 🌙 NIGHT LIFE (ci/nightlife — the owner: "make the towns feel different after dark", the SAME for every player): who's
// out changes as the sky gets dark (atmos.night, off the shared day clock). Strollers, scooters, shoppers and the mail go
// home with the kids; dog walkers, bochurim and the delivery e-bikes stay out; and a few people come out ONLY at night —
// night-shift workers in hi-vis on their way, the late crowd hanging round outside the pizza shop. Built with the rest of the
// crowd from the town's seed (online: the shared seed), so every screen has the same ones. Never on Shabbos / Yom Tov / a
// fast (the town's own quiet, ctx.seasons) — nobody's hanging round a shut pizza shop then.
export const NIGHT = { at: 0.5, home: new Set(["stroller", "scooter", "shopper", "mail"]), stay: new Set(["dog", "bochur"]), shift: 2, late: 4 };
function quietDay() {
    try { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov || d.fast)); } catch (e) { return false; }
}
function addNight(def, R, streets, len, total) {
    // the night shift: a man in a hi-vis vest walking to work (two a town; online: round a block on the world clock, like
    // the shared walkers — the same two, in the same place, on every screen)
    const rings = [];
    if (sharedTown()) PL.BLOCKS.forEach((b, bi) => { const r = blockRing(b); if (r) rings.push({ b, bi, r }); });
    if (streets && streets.length && C.rigs.man) for (let i = 0; i < NIGHT.shift; i++) {
        let p = null;
        if (rings.length) {
            const RR = sharedRng(`night:${def.id}:shift:${i}`), g = rings[Math.floor(RR() * rings.length)];
            p = addWalker("man", g.b.st || PL.STREETS[g.b.sides.s], 0, 1, 1, RR);
            if (p) { Object.assign(p, { ph: RR() * g.r.len, rdir: RR() < 0.5 ? 1 : -1, jx: 0, jz: 0, blk: g.r, ox: 0, oz: 0, id: 200000 + i }); ringStep(p, 0, sharedClock()); }
        } else {
            let r = R() * total, st = streets[0];
            for (let k = 0; k < streets.length; k++) { r -= len[k]; if (r <= 0) { st = streets[k]; break; } }
            p = addWalker("man", st, st.a0 + 6 + R() * (st.a1 - st.a0 - 12), R() < 0.5 ? 1 : -1, R() < 0.5 ? 1 : -1, R);
        }
        if (!p) continue;
        p.nightOnly = true; p.shift = true;
        p.colors = { top: col("#FF8F00"), bot: col(i % 2 ? "#37474F" : "#1A237E"), hair: p.colors.hair };
    }
    // the late crowd outside the pizza shop: four friends on the pavement by its door, talking
    const T = ctx.town, sp = T && T.spot ? T.spot("pizza") : null;
    if (sp && sp.nx != null && C.rigs.man) {
        const k = sp.cx != null ? (((sp.cx - sp.x) * sp.nx + (sp.cz - sp.z) * sp.nz) > 0 ? -1 : 1) : 1, ox = sp.nx * k, oz = sp.nz * k;
        const cx = sp.x + ox * 2, cz = sp.z + oz * 2, look = ["man", "man", "bochur", "woman"];      // (2.6 m out one of them stood in the car at the kerb)
        for (let i = 0; i < NIGHT.late; i++) {
            const a = (i / NIGHT.late) * Math.PI * 2 + R() * 0.4, rr = 0.75 + R() * 0.2;
            const x = cx + Math.cos(a) * rr * (sp.ux || 1) * 1.2, z = cz + Math.sin(a) * rr;
            const lk = C.rigs[look[i]] ? look[i] : "man";
            const p = basePed({ kind: "porch", type: "late", look: lk, colors: colorsFor(lk, R), x, z, h: Math.atan2(cx - x, cz - z), still: true, chat: true, nightOnly: true, late: true });
            C.peds.push(p);
        }
    }
}

// ── porches / lawns / driveways (they stay put) ─────────────────────────
function addPorch(type, h, R, drives) {
    const O = (u, n) => ({ x: h.lot.x + h.ux * u + h.nx * n, z: h.lot.z + h.uz * u + h.nz * n });
    const face = Math.atan2(h.nx, h.nz), back = face + Math.PI;
    const st = (look, at, f, extra) => {
        if (!C.rigs[look]) return null;
        // (nobody stands inside the tree on the lawn: a step along the house front)
        const tree = q => !!(ctx.town && ctx.town.treeAt && ctx.town.treeAt(q.x, q.z, 0.62));
        if (tree(at)) at = [1, -1, 1.8, -1.8].map(k => ({ x: at.x + h.ux * k, z: at.z + h.uz * k })).find(q => !tree(q)) || at;
        const p = basePed(Object.assign({ kind: "porch", type, look, colors: colorsFor(look, R), x: at.x, z: at.z, h: f, home: h, still: true }, extra));
        C.peds.push(p); return p;
    };
    const side = R() < 0.5 ? -1 : 1, sideU = side * (h.w * 0.32);
    if (type === "reader") return st(R() < 0.5 ? "man" : "woman", O(sideU, -0.6), face, { sit: true, props: [["Rocker", 0, 0, 0], ["Newspaper", "hand"]], read: true });
    if (type === "chatters") { const a = O(sideU - 0.55, 0.6), b = O(sideU + 0.55, 0.6); const p = st("woman", a, Math.atan2(b.x - a.x, b.z - a.z), { chat: true }); st("woman", b, Math.atan2(a.x - b.x, a.z - b.z), { chat: true }); return p; }
    if (type === "family") { st("woman", O(sideU * 0.4, -0.4), face, { chat: true }); return st("kid", O(sideU, 1.2), face, { hop: true }); }
    if (type === "washer") {
        const v = drives.find(d => Math.hypot(d.x - h.lot.x, d.z - h.lot.z) < 10);
        if (!v) return null;
        const vx = Math.sin(v.rot), vz = Math.cos(v.rot), sx = Math.cos(v.rot), sz = -Math.sin(v.rot);
        const at = { x: v.x + sx * 1.45, z: v.z + sz * 1.45 };
        return st("man", at, Math.atan2(-sx, -sz), { scrub: true, props: [["Bucket", 0.5, 0, 0.4], ["Hose", "hand"]] });
    }
    if (type === "lemonade") { const s = O(sideU, 1.3); C.lemon = C.lemon || []; const p = st("kid", O(sideU, 0.7), face, { props: [["LemonadeStand", 0, 0, 0.6]], lemonade: true }); return p; }
    if (type === "yard") {
        const sz = season(), w = ctx.atmos && ctx.atmos.weather === "snow" ? "winter" : sz;
        const tool = w === "winter" ? "Shovel" : w === "autumn" ? "Rake" : "Hose", pile = w === "winter" ? "SnowPile" : w === "autumn" ? "LeafPile" : "HoseCoil";
        return st(R() < 0.6 ? "man" : "bochur", O(sideU, 1.0), face + (R() - 0.5) * 2, { rake: tool !== "Hose", water: tool === "Hose", yard: tool.toLowerCase(), props: [[tool, "hand"], [pile, 0, 0, 1.1]] });
    }
    if (type === "kids") {
        const a = st("kid", O(sideU - 1.4, 1.3), face, { play: 0 }), b = st("kid", O(sideU + 1.4, 1.3), face, { play: 1 });
        if (a && b) { a.mate = b; b.mate = a; a.facing = Math.atan2(b.x - a.x, b.z - a.z); b.facing = a.facing + Math.PI; a.h = a.facing; b.h = b.facing; a.ball = { t: 0 }; C.kids = C.kids || []; C.kids.push(a); }
        return a;
    }
    return null;
}

/** One stander (local o.x / o.z / o.h → world). */
function addStander(o, R) {
    const look = C.rigs[o.look] ? o.look : "man", w = toWorld(o.x, o.z, {});
    const c = colorsFor(look, R);
    if (o.top) c.top = col(o.top); if (o.bot) c.bot = col(o.bot); if (o.hair) c.hair = col(o.hair);
    const p = basePed({ kind: "porch", type: "stand", look, colors: c, x: w.x, z: w.z, h: wH(o.h || 0), still: true, stand: true,
        sit: !!o.sit, chat: !!o.chat, quiet: !!o.quiet, pray: !!o.pray, show: o.show || null, lines: o.lines || null, y: o.y || 0 });
    C.peds.push(p);
    return p;
}

/** 👀 A GATHERING (features/bigidea: people stopped at something): more standers, put there while the town is up, in WORLD
 *  coordinates. list: [{ x, z, h, look, sit?, chat?, top? / bot? / hair?, lines?, quiet?, pose?: "photo" (a phone held up) | "hold"
 *  (a sign over the head) | "nap" }] → { peds (the live people: x, z, h, pose, chat, hopT, pointT, go = how fast their legs walk
 *  while the caller moves them), alive() (false once the town's crowd was rebuilt), drop() } | null when no crowd is up. */
let gathered = 0;
export function crowdGather(list, R = Math.random) {
    if (!C.on) return null;
    const L = list.map(o => {
        const look = C.rigs[o.look] ? o.look : "man", c = colorsFor(look, R);
        if (o.top) c.top = col(o.top); if (o.bot) c.bot = col(o.bot); if (o.hair) c.hair = col(o.hair);
        const p = basePed({ kind: "porch", type: "stand", look, colors: c, x: o.x, z: o.z, h: o.h || 0, still: true, stand: true, gather: true, pose: o.pose || "", go: 0,
            sit: !!o.sit, chat: !!o.chat, quiet: !!o.quiet, lines: o.lines || null, y: o.y || 0 });
        p.id = 1000 + (gathered = (gathered + 1) % 5000); C.peds.push(p); return p;
    });
    return { peds: L, alive: () => C.on && (!L.length || C.peds.includes(L[0])), drop() { C.peds = C.peds.filter(p => !L.includes(p)); } };
}
/** Passers-by within r of (x, z) who haven't stopped here yet turn to it: they stop (one on the shared round only points on the
 *  way past), look, and point or hold a phone up. → how many. pick(p) → "point" | "photo" | "" */
export function crowdNotice(x, z, r, key, pick, secs = 3.2) {
    if (!C.on) return 0; let n = 0;
    for (const p of C.peds) {
        if (p.kind !== "walker" || p.flee || p.chatT > 0 || !p.out || p.sawKey === key || Math.abs(p.x - x) > r || Math.abs(p.z - z) > r || Math.hypot(p.x - x, p.z - z) > r) continue;
        p.sawKey = key; n++; const a = pick(p) || "";
        p.lookAt = { x, z }; p.lookAtT = secs;
        if (!p.blk) { p.chatT = secs; if (a === "photo") p.photoT = secs; }
        if (a === "point") p.pointT = Math.min(secs, 2);
    }
    return n;
}

/** 👀 Something in the sky at { x, z } (features/space: a launch): whoever of the people round her has a moment stops, turns that way and looks up; some point. One more person a call, each once per key, never
 *  more than n at a time. Her own screen only, like every reaction. secs: how long one of them looks (somebody on the shared round no longer than 5 s, then she walks a little faster for a while). → how many are looking */
export function lookUp(at, secs = 6, { key = "sky", n = 8, r = 24 } = {}) {
    if (!C.on) return 0; const lp = luluPos(); let on = 0, best = null, bd = r;
    for (const p of C.peds) {
        if (p.skyU > ctx.time && p.skyU - ctx.time < 30) { on++; continue; }
        if (p.skyK === key || !p.out || p.occ || p.stunt || p.flee || p.sit || p.skyB || p.chatT > 0 || p.holdT > 0 || p.jumpT > 0 || p.lemonade || (p.kind !== "walker" && p.kind !== "porch")) continue;
        const d = Math.hypot(p.x - lp.x, p.z - lp.z); if (d < bd) { bd = d; best = p; }
    }
    if (!best || on >= n) return on; const p = best; p.skyK = key;
    if (p.av && p.blk) { const t = avenueClock(); for (let s = 2; s <= 16; s += 2) if (avenueAt(p, t + s, _rp).act === "in") return on; }      // (she's on her way into a shop: she'd be gone in the middle of it)
    const T = p.blk ? Math.min(5, secs) : secs * (0.75 + (p.id % 7) / 14); p.skyT = p.chatT = p.lookAtT = T; p.skyU = ctx.time + T;      // (until when, on the clock: whoever goes out of sight meanwhile is done with it too)
    if (p.blk) p.holdT = T; p.lookAt = p.skyAt = { x: at.x, z: at.z }; return on + 1;
}
/** How she stands then: a little back, one arm up to show it, or a hand over her eyes. a = this frame's pose, k 0..1 */
function skyPose(a, p, o) {
    const u = p.skyA * p.skyA * (3 - 2 * p.skyA), to = (n, v) => { a[n] += (v - a[n]) * u; }; a.bodyX -= 0.13 * u; if (o.push || o.bike || o.stunt || o.hold || p.dogPos) return a;
    if (p.id % 3 === 0) { to("armR", -2.1); to("armRz", -0.08); if (a.elbowR != null) to("elbowR", 0.06); } else if (p.id % 3 === 1) { to("armR", -1.75); to("armRz", 0.3); to("elbowR", 1.95); } return a;
}

// ── e-bikes ──────────────────────────────────────────────────────────────
function addBike(st, along, dir, R) {
    const p = basePed({ kind: "bike", type: "delivery", look: "delivery", colors: colorsFor("delivery", R), st, along, dir, base: 7 + R() * 2.5, spin: 0, lastNode: null, ring: 0 });
    p.speed = p.base;
    C.peds.push(p);
    bikePlace(p);
    return p;
}
/** Where the bike is on its lane. With dt (riding), 🚲 (ci/lookpass5-townmove) it STEERS there:
 *  a new lane (a corner, a U-turn at the street's end — the other side of a two-lane street is 12 m over) is reached
 *  along a curve at up to BIKE.catchK × its speed, turning at most BIKE.turn rad/s — main put it there on one frame.
 *  Without dt (a respawn, out of sight) it's simply put there. */
export const BIKE = { catchK: 1.3, turn: 3.2, snap: 25 };
const _bk = { x: 0, z: 0 }, _av = { x: 0, z: 0 }, _avo = {};
function bikePlace(p, dt) {
    const lane = p.dir * (3.5 * (p.st.lanes || 1) - 0.9);
    const pt = streetPoint(p.st, p.along, lane, _p);
    toWorld(pt.x, pt.z, _bk);
    const want = headingOf(p.st, p.dir);
    const dx = _bk.x - p.x, dz = _bk.z - p.z, dd = Math.hypot(dx, dz);
    if (!dt || !p.rode || dd > BIKE.snap) { p.x = _bk.x; p.z = _bk.z; p.h = want; p.rode = !!dt; return; }
    const step = Math.max(0.02, p.speed * dt * BIKE.catchK);
    let goal = want;
    if (dd > step) {
        // off its line: ride toward it — the heading turns toward the point (capped), and it moves the way it faces
        goal = Math.atan2(dx, dz);
        let dh = goal - p.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
        p.h += Math.max(-BIKE.turn * dt, Math.min(BIKE.turn * dt, dh));
        const ahead = Math.max(0, Math.cos(dh));            // (facing away from it: turn first, then go)
        p.x += Math.sin(p.h) * step * (0.35 + 0.65 * ahead); p.z += Math.cos(p.h) * step * (0.35 + 0.65 * ahead);
        return;
    }
    p.x = _bk.x; p.z = _bk.z;
    let dh = want - p.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    p.h += Math.max(-BIKE.turn * dt, Math.min(BIKE.turn * dt, dh * Math.min(1, dt * 8)));
}
function stepBike(p, dt, lp) {
    const st = p.st;
    // slow for her car right ahead
    const car = ctx.car, fx = Math.sin(p.h), fz = Math.cos(p.h);
    const dx = car.pos.x - p.x, dz = car.pos.z - p.z, ahead = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
    const block = !onFoot() && ahead > 0 && ahead < 7 && lat < 2;
    p.speed += ((block ? 0 : p.base) - p.speed) * Math.min(1, dt * 3);
    let along = p.along + p.dir * p.speed * dt;
    for (const c of st.cross) {
        if ((p.along - c.a) * (along - c.a) <= 0 && c.node !== p.lastNode) {
            p.lastNode = c.node;
            if (RND() < 0.35) {
                const cs = otherAt(c.node, st.id), na = nodeAlong(cs, c.node);
                p.st = cs; p.dir = RND() < 0.5 ? 1 : -1; along = na + p.dir * 0.5;
            }
            break;
        }
    }
    if (along < p.st.a0 + 6 || along > p.st.a1 - 6) { p.dir = -p.dir; along = Math.max(p.st.a0 + 6, Math.min(p.st.a1 - 6, along)); }
    p.along = along;
    p.spin += p.speed * dt / 0.34;
    bikePlace(p, dt);
    if (block && p.ring <= 0) { p.ring = 4; sayAt(p, sayPick(p, "bell", ["DING DING!", "Move it, lady!", "Delivery! DELIVERY!", "*bell*"]), 1.6); }
    p.ring -= dt;
}

// ── per frame ────────────────────────────────────────────────────────────
export function tickCrowd(dt) {
    if (!C.on) return;
    const t0 = performance.now();
    C.frame++;
    const cam = ctx.camera.position, lp = luluPos(), car = ctx.car, foot = onFoot();
    const night = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0;
    const wet = ctx.atmos && (ctx.atmos.weather === "rain" || ctx.atmos.weather === "storm"), snowy = ctx.atmos && ctx.atmos.weather === "snow";
    const nightOut = night > NIGHT.at && !quietDay();
    C.honkT -= dt; C.said -= dt;
    if (C.frame % 60 === 1) C.known = Math.min(3, notoriety());
    const fast = !foot && car.speed > TUNE.SCATTER_V;
    const cfx = Math.sin(car.h), cfz = Math.cos(car.h);
    const nearCap = C.nearCap || TUNE.MAX_NEAR, nearR = Math.min(TUNE.NEAR, C.nearR || TUNE.NEAR);
    let nNear = 0, nFar = 0, nHid = 0, nNight = 0, nHome = 0, cand = 0, cand2 = 0;
    BLINK.value = (BLINK.value + dt) % 3600;
    for (const r of Object.values(C.rigs)) { r.begin(); r.keep = r.kept || 0; r.kept = 0; }      // (keep: last frame's full figures of this look not come to yet)
    let keep = C.kept || 0; C.kept = 0;
    for (const r of Object.values(C.props)) r.begin();
    if (C.dog) C.dog.begin(); if (C.bike) C.bike.begin();
    C.lod.begin();
    let blobs = 0, leashes = 0, wt = 0, at = 0;
    const lpos = C.leash.geometry.attributes.position;
    for (let i = 0; i < C.peds.length; i++) {
        const p = C.peds[i];
        // 🛍️ the avenue's people: where the clock has them, whether they're out at this hour (avenue.js) — nothing while she's far
        if (p.av && p.blk && !p.stunt) {
            const r = p.blk;
            if (r.fr !== C.frame) { r.fr = C.frame; toWorld(r.x + r.ux * r.len / 2, r.z + r.uz * r.len / 2, _av); r.on = Math.hypot(_av.x - lp.x, _av.z - lp.z) < AV.far + r.len / 2; }      // (once a row)
            if (!r.on) { p.vis = false; p.avOn = null; nHid++; p.out = false; continue; }
            if (p.wasNear || p.avOn === null || (C.frame + i) % 4 === 0) { avenueAt(p, at || (at = avenueClock()), _avo); toWorld(_avo.x, _avo.z, _av); if (p.avOn === null) { p.x = _av.x; p.z = _av.z; p.h = wH(_avo.h); } const v0 = p.vis; avenueTick(p, _avo, _av.x, _av.z);
                // (out of sight nobody moves them: whoever appears stands where the clock has them NOW. They were drawn for a frame or two where they had
                //  gone out of sight, in the middle of the picture for all anybody knew — the check in avenueTick looked at the new place)
                if (p.vis && !v0) { p.ox = p.oz = 0; p.flee = null; p.x = _av.x; p.z = _av.z; p.h = wH(_avo.h); } }
        }
        // who's out: kids + yard work go in at night, half the walkers stay in in the rain
        const out = p.av && p.blk ? p.vis || !!p.stunt : p.nightOnly ? nightOut
            : !((night > 0.55 && (p.look === "kid" || p.yard || p.lemonade || NIGHT.home.has(p.type))) || ((night > 0.55 || wet) && p.kind === "walker" && (p.id % 2 === 0) && !NIGHT.stay.has(p.type)) || (wet && p.kind === "porch" && (!p.sit || (p.home && p.home.model !== "town_mw_house"))) || (snowy && p.kind === "porch" && p.home && (p.sit || p.lemonade || p.scrub)));      // (a newspaper in the rain: only under a porch roof)
        p.out = !!out && !(p.show && !p.show()) && !(MASK.fn && !p.stand && MASK.fn(p.x, p.z));
        if (!p.out) { nHid++; if (!p.av && NIGHT.home.has(p.type)) nHome++; continue; }
        if (p.nightOnly) nNight++;
        // 💥 (ci/ruckus) somebody in a hit: features/ruckus moves + turns them (stuntPed below); the street's own life waits
        const sn = p.stunt || null;
        if (sn) { p.x = sn.x; p.z = sn.z; p.h = sn.h; p.occ = false; p.acc = 0; p.t += dt; }
        const dx = p.x - cam.x, dz = p.z - cam.z, d = Math.hypot(dx, dz);
        p.dist = d;
        // the town lives where SHE is: a walker / e-bike that's drifted far off comes back round a corner near her
        if (!sn && (p.kind === "walker" || p.kind === "bike") && !p.blk && !p.tour && (C.frame + i) % 8 === 0 && Math.hypot(p.x - lp.x, p.z - lp.z) > TUNE.RECYCLE && !p.flee) respawnNear(p, lp, d);
        // (the nearest get the full figure: with more people about than the cap — a busy square — the radius draws in a
        //  little, so it's always the closest ones, and a look whose pool is full takes the LOD rather than vanishing)
        if (d < nearR) cand++; if (d < nearR + 1.5) cand2++;
        const rg = C.rigs[p.look];
        // (👥 ci/lookpass5-crowd: not one hard line at nearR where everyone pops at once — each person has their own distance
        //  (± TUNE.STAG, from their id) and stays the full figure TUNE.HYST further out than where they became one, so
        //  nobody flickers between the two at the edge)
        const nr = Math.max(6, nearR + ((((p.id * 2654435761) >>> 0) % 1000) / 1000 * 2 - 1) * TUNE.STAG) + (p.wasNear ? TUNE.HYST + (ctx.time - p.nearAt < 1.1 ? 5 : 0) : 0);      // (just became one: a second's grace — she may be running the other way)
        // (…and whoever just became the far figure stays it for a second: in a crowd the radius draws in and out as she runs —
        //  and a look's pool fills and empties — faster than the slack above, and somebody popped there and back. Up close
        //  she's always the full figure at once)
        const near = sn ? d < TUNE.FAR && (!rg || rg.n < rg.max) : d < nr && nNear < nearCap && (!rg || p.kind === "bike" || rg.n < rg.max)
            && (p.wasNear || d < 16 || (!(ctx.time - p.farAt < 1.1) && nNear + keep < nearCap && (!rg || p.kind === "bike" || rg.n + rg.keep < rg.max)));
        // (a newcomer takes a FREE place in a look's pool, never one of somebody who has it: the pool went by the list's order,
        //  so whoever stood later in it lost her figure a moment after she got it)
        if (p.wasNear) { keep--; if (rg && p.kind !== "bike") rg.keep--; }
        if (near) { C.kept++; if (rg && p.kind !== "bike") rg.kept++; }
        if (p.wasNear && !near) p.farAt = ctx.time; else if (near && !p.wasNear) p.nearAt = ctx.time;
        p.wasNear = near;
        p.acc += dt;
        if (sn) { p.acc = 0; p.sdx = p.sdz = 0; }
        else if (near || (C.frame + i) % 3 === 0) {
            const sdt = Math.min(0.2, p.acc); p.acc = 0;
            if (p.sdx || p.sdz) { p.x -= p.sdx; p.z -= p.sdz; }      // (aside.js: where she stepped to let Lulu by; her own way goes on)
            if (p.av) ringStep(p, sdt, at || (at = avenueClock()));
            else if (p.blk) ringStep(p, sdt, wt || (wt = sharedClock()));
            else if (p.tour) tourStep(p, sdt, wt || (wt = sharedClock()));
            else if (p.kind === "walker" && !(p.chatT > 0)) stepWalker(p, sdt);
            if (p.chatT > 0) p.chatT -= sdt;      // (a walker she said hi to stops for the chat)
            else if (p.kind === "bike") stepBike(p, sdt, lp);
            p.t += sdt;
            react(p, sdt, lp, foot, fast, cfx, cfz);
            stepAside(p, sdt, lp, foot); if (near) glance(p, sdt, lp, foot);
            if (d > 22 && (C.frame + i) % 6 === 0) { toLocal(cam.x, cam.z, _cl); toLocal(p.x, p.z, _pl); p.occ = sightBlocked(_cl.x, _cl.z, _pl.x, _pl.z); }
            else if (d <= 22) p.occ = false;
        }
        if (d > TUNE.FAR || p.occ || (p.blk && d > TUNE.RING_FAR)) { nHid++; continue; }      // (🌍 ring walkers: the old crowd's reach, so the draw count holds)
        // heading: walkers face where they go (or flee), the still ones face their spot / whoever's talking
        if (sn) { /* (features/ruckus turns them) */ }
        else if (p.kind === "walker" && !(p.chatT > 0 && p.lookAt)) { const want = p.flee ? Math.atan2(p.flee.vx, p.flee.vz) : p.blk ? p.lh : headingOf(p.st, p.dir); let dh = want - p.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2; p.h += dh * Math.min(1, dt * 7); }
        else if (p.lookAt && p.lookAtT > 0) { p.lookAtT -= dt; const want = Math.atan2(p.lookAt.x - p.x, p.lookAt.z - p.z); let dh = want - p.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2; p.h += dh * Math.min(1, dt * 5); }
        let y = (p.y || 0) + (p.jumpT > 0 ? Math.sin(Math.min(1, p.jumpT / 0.45) * Math.PI) * 0.35 : 0);
        if (p.jumpT > 0) p.jumpT -= dt;
        if (sn) stuntRoot(sn); else
        _root.compose(_v.set(p.x, y, p.z), q3(0, p.h, 0), _s.set(1, 1, 1));
        if (!near) {
            if (sn) { nFar++; C.lod.add(p, p.colors, _root); continue; }
            nFar++;
            const sc = p.look === "kid" ? 0.72 : 1;
            // (far off, a walker still WALKS: the stand-in bobs + sways with her step instead of gliding along frozen)
            const fw = p.kind === "walker" && !(p.chatT > 0) ? (p.flee ? 4 : p.speed) : p.go || 0;
            if (fw > 0.05) { p.phase += dt * stepOf(p, fw); y += Math.abs(Math.cos(p.phase)) * 0.045 * Math.min(1, fw); }
            if (p.kind === "bike") { _m.compose(_v.set(p.x, 0.42, p.z), q3(0, p.h, 0), _s.set(1, 0.8, 1)); C.lod.add(p, p.colors, _m); }
            else { _m.compose(_v.set(p.x, y + (p.sit ? -0.05 : 0), p.z), q3(0, p.h, fw > 0.05 ? Math.sin(p.phase) * 0.05 : 0), _s.set(sc, sc * (p.sit ? 0.74 : 1), sc)); C.lod.add(p, p.colors, _m); }
            if (p.buddy) { _v.set(0.75, 0, 0).applyAxisAngle(UP, p.h); _m.compose(_v.add(_v2.set(p.x, 0, p.z)), q3(0, p.h, 0), _s.set(1, 1, 1)); C.lod.add(p.buddy, p.buddy.colors, _m); }
            continue;
        }
        nNear++;
        drawNear(p, dt);
        if (blobs < C.blobs.count + 999 && blobs < nearCap + 12) { _m.compose(_v.set(p.x, 0.06, p.z), _q.identity(), _s.set(p.look === "kid" ? 0.8 : 1, 1, p.look === "kid" ? 0.8 : 1)); C.blobs.setMatrixAt(blobs++, _m); }
        if (p.dogPos && leashes < 6) {
            lpos.setXYZ(leashes * 2, p.hand.x, p.hand.y, p.hand.z);
            lpos.setXYZ(leashes * 2 + 1, p.dogPos.x, 0.42, p.dogPos.z);
            leashes++;
        }
    }
    for (const r of Object.values(C.rigs)) r.end();
    for (const r of Object.values(C.props)) r.end();
    if (C.dog) C.dog.end(); if (C.bike) C.bike.end();
    C.lod.end();
    C.nearR = cand > nearCap ? Math.max(10, nearR - 0.5) : cand2 <= nearCap ? Math.min(TUNE.NEAR, nearR + 0.25) : nearR;
    C.blobs.count = blobs; C.blobs.visible = blobs > 0; if (blobs) C.blobs.instanceMatrix.needsUpdate = true;
    C.leash.geometry.setDrawRange(0, leashes * 2); C.leash.visible = leashes > 0; if (leashes) lpos.needsUpdate = true;
    // porch lights at night
    C.lights.visible = night > 0.08; C.lights.material.opacity = Math.min(1, night * 1.4);
    if (foot && !ctx.dialogOpen) overhear(dt, lp);
    tickAnchors(dt);
    tickSound(dt, lp, night, wet);
    Object.assign(C.stats, { near: nNear, far: nFar, hidden: nHid, nightOut: nNight, home: nHome, ms: C.stats.ms * 0.9 + (performance.now() - t0) * 0.1 });
}
const UP = new THREE.Vector3(0, 1, 0), _v2 = new THREE.Vector3();
/** 💥 Somebody in a hit (ci/ruckus): S = { x, y, z, h, pitch, roll, sx, sy, sz, piv, walk, pose } from features/ruckus/body.js — the
 *  figure turns about its middle (piv m up) and squashes from its feet. Same instanced figure: no new draw call. */
const _sq = new THREE.Matrix4();
function stuntRoot(S) {
    const pv = S.piv != null ? S.piv : 0.85;
    _root.compose(_v.set(S.x, S.y + pv, S.z), _q.setFromEuler(_e.set(S.pitch || 0, S.h, S.roll || 0, "YXZ")), _s.set(1, 1, 1));
    _root.multiply(_sq.makeScale(S.sx, S.sy, S.sz).setPosition(0, -pv, 0));
}
/** Take somebody of the street into a hit (S) / give them back to the street where they now stand (null). */
export function stuntPed(p, S) {
    if (S) { p.stunt = S; p.flee = null; p.chatT = 0; p.waveT = p.pointT = p.hopT = p.jumpT = 0; return; }
    p.stunt = null;
    if (p.blk) { const k = stuntHome(p, _p2); p.ox = p.x - k.x; p.oz = p.z - k.z; }
    else if (p.kind === "walker" && p.st && !p.tour) { toLocal(p.x, p.z, _l); const sc = streetCoords(p.st, _l.x, _l.z, _l); p.along = sc.along; p.lat = Math.abs(sc.d); p.side = Math.sign(sc.d) || 1; p.speed = 0; }
}
const _p2 = { x: 0, z: 0 };
/** Where the street wants them back (a ring walker: where the world clock has them; a porch / a stander: their spot); null = anywhere. */
export function stuntHome(p, out = { x: 0, z: 0 }) {
    if (p.blk) { ringAt(p, p.av ? avenueClock() : sharedClock(), _rp); toWorld(_rp.x, _rp.z, out); return out; }
    if (p.kind === "walker" && !p.tour) return null;
    return out;
}
export { sayAt as crowdSay };
/** Take down what they were saying (the hit cut them off). */
export function crowdHush(p) { for (const a of C.anchors) if (a.ped === p && a.t > 0) { a.t = 0; try { if (ctx.foot && ctx.foot.clearSay) ctx.foot.clearSay(a.obj); } catch (e) { /* */ } } }
const HAND = { man: 0.47, woman: 0.45, bochur: 0.47, mail: 0.47, delivery: 0.47, kid: 0.34 };

/** One near figure: the person rig (+ a buddy, a dog, props). */
function drawNear(p, dt) {
    const rig = C.rigs[p.look];
    const walk = p.stunt ? p.stunt.walk || 0 : p.kind === "walker" ? (p.flee ? 4 : p.chatT > 0 ? p.sgo || 0 : p.speed || p.sgo || 0) : p.go || p.sgo || 0;
    if (walk > 0.05) p.phase += dt * stepOf(p, walk);
    const pose = p.stunt ? { walk, stunt: true, talk: p.talkT > 0 } : { walk, sit: p.sit, wave: p.waveT > 0, talk: p.talkT > 0 || p.chat, point: p.pointT > 0, cheer: p.hop && Math.sin(p.t * 2) > 0.6,
        photo: p.pose === "photo" || p.photoT > 0, phone: !!p.phone && walk <= 0.05 && !(p.chatT > 0), hold: p.pose === "hold", nap: p.pose === "nap", push: p.type === "stroller", kick: p.type === "scooter", read: p.read, scrub: p.scrub, rake: p.rake, water: p.water, bike: p.kind === "bike" };
    if (p.kind === "bike") {
        // the bike, the rider on it, the bag on the rack
        const bi = C.bike.add(p, null);
        if (bi >= 0) { _m.copy(_root); C.bike.pose(bi, "_rest", _m); C.bike.pose(bi, "Wheel_F", _m, q3(p.spin, 0, 0)); C.bike.pose(bi, "Wheel_R", _m, q3(p.spin, 0, 0)); }
        _m.compose(_v.set(0, 0.42, 0.18), _q.identity(), _s.set(1, 1, 1)); _body.multiplyMatrices(_root, _m);
        poseRig(rig, p, _body, Object.assign(pose, { sit: true }));
        const bag = C.props.DeliveryBag;
        if (bag) { const k = bag.add(p, null); if (k >= 0) { _m.compose(_v.set(0, 0.66, -0.5), _q.identity(), _s.set(0.8, 0.8, 0.8)); bag.pose(k, "_rest", _m.premultiply(_root)); } }
        return;
    }
    poseRig(rig, p, _root, pose);
    if (p.buddy) {
        const brig = C.rigs[p.buddy.look];
        if (brig) {
            _m.compose(_v.set(0.75, 0, 0), _q.identity(), _s.set(1, 1, 1)); _body.multiplyMatrices(_root, _m);
            p.buddy.dist = p.dist;
            poseRig(brig, p.buddy, _body, { walk, talk: true }, p.phase + 1.3, p.t + 2);
        }
    }
    const hand = pose.phone ? "Phone" : p.bagOn && !p.stunt && !pose.wave && !pose.point ? "ShopBag" : null;
    if (hand && C.props[hand]) { const k = C.props[hand].add(p, null); if (k >= 0) { _m.compose(_v.set(0, -(HAND[p.look] || 0.47), 0.04), _q.identity(), _s.set(1, 1, 1)); C.props[hand].pose(k, "_rest", _m.premultiply(_arm)); } }
    // props: [name, "hand"] in the right hand, or [name, x, y, z] in the ped's frame
    for (const pr of p.props || []) {
        const R = C.props[pr[0]];
        if (!R) continue;
        const k = R.add(p, null);
        if (k < 0) continue;
        if (pr[1] === "hand") { _m.compose(_v.set(0, -(HAND[p.look] || 0.47), 0.04), _q.identity(), _s.set(1, 1, 1)); R.pose(k, "_rest", _m.premultiply(_arm)); }
        else { _m.compose(_v.set(pr[1], pr[2], pr[3]), _q.identity(), _s.set(1, 1, 1)); R.pose(k, "_rest", _m.premultiply(_root)); }
    }
    if (p.type === "stroller" && C.props.Stroller) { const k = C.props.Stroller.add(p, null); if (k >= 0) { _m.compose(_v.set(0, 0, 0.85), _q.identity(), _s.set(1, 1, 1)); C.props.Stroller.pose(k, "_rest", _m.premultiply(_root)); } }
    if (p.type === "scooter" && C.props.Scooter) { const k = C.props.Scooter.add(p, null); if (k >= 0) C.props.Scooter.pose(k, "_rest", _root); }
    if (p.type === "mail" && C.props.MailBag) { const k = C.props.MailBag.add(p, null); if (k >= 0) { _m.compose(_v.set(0.24, 0.92, 0.02), _q.identity(), _s.set(1, 1, 1)); C.props.MailBag.pose(k, "_rest", _m.premultiply(_root)); } }
    if (p.ball && C.props.Kickball) {
        // the ball flies between the two kids
        const b = p.ball, m = p.mate; b.t += dt / 1.3;
        const u = b.t % 2 < 1 ? b.t % 1 : 1 - (b.t % 1);
        const k = C.props.Kickball.add(p, null);
        if (k >= 0) { _m.compose(_v.set(p.x + (m.x - p.x) * u, Math.sin(u * Math.PI) * 1.6, p.z + (m.z - p.z) * u), _q.identity(), _s.set(1, 1, 1)); C.props.Kickball.pose(k, "_rest", _m); }
        p.hopT = u < 0.1 ? 0.3 : 0; m.hopT = u > 0.9 ? 0.3 : 0;
    }
    // the dog trots beside on its leash
    p.dogPos = null;
    if (p.type === "dog" && C.dog) {
        const k = C.dog.add(p, p.dogColors);
        if (k >= 0) {
            _v.set(-0.7, 0, 1.1).applyAxisAngle(UP, p.h);
            const dx = p.x + _v.x, dz = p.z + _v.z;
            _m.compose(_v.set(dx, 0, dz), q3(0, p.h + Math.sin(p.t * 1.7) * 0.25, 0), _s.set(1, 1, 1));
            const s = Math.sin(p.phase * 1.6) * Math.min(0.7, walk * 0.5);
            C.dog.pose(k, "Body", _m); C.dog.pose(k, "Leg_FL", _m, q3(s, 0, 0)); C.dog.pose(k, "Leg_BR", _m, q3(s, 0, 0));
            C.dog.pose(k, "Leg_FR", _m, q3(-s, 0, 0)); C.dog.pose(k, "Leg_BL", _m, q3(-s, 0, 0)); C.dog.pose(k, "Tail", _m, q3(0, Math.sin(p.t * 12) * 0.6, 0));
            p.dogPos = { x: dx + Math.sin(p.h) * 0.25, z: dz + Math.cos(p.h) * 0.25 };
            _v.set(0, -(HAND[p.look] || 0.47), 0).applyMatrix4(_arm);
            p.hand = { x: _v.x, y: _v.y, z: _v.z };
        }
    }
}
// 🎞️ (ci/alive) the idle layer for the crowd (core/idles.js idleAt — stateless, seeded per person): a standing / sitting
// person with nothing else to do shifts its weight, plays an idle clip now and then, and talks with its hands
const _ia = { armL: 0, armR: 0, armLz: 0, armRz: 0, legL: 0, legR: 0, sway: 0, lean: 0 };
function crowdIdle(p, o, walk, t, armL, armR, armLz, armRz, legL, legR) {
    const a = _ia;
    a.armL = armL; a.armR = armR; a.armLz = armLz; a.armRz = armRz; a.legL = legL; a.legR = legR; a.sway = 0; a.lean = 0;
    if (o.stunt || walk > 0.05 || o.push || o.kick || o.read || o.scrub || o.rake || o.water || o.bike || o.cheer || p.hopT > 0 || o.wave || o.point || o.photo || o.hold || o.nap) return null;
    if (p.iseed == null) p.iseed = hn((p.x || 0) * 10, (p.z || 0) * 10 + (p.phase || 0) * 100);
    if (p.pray && !o.sit) {
        // (praying: both hands in front holding a book, a slow bow forward and back up — each at their own pace)
        const ph = p.iseed * 6.283, f = 1.4 + p.iseed * 1.2;
        a.armL = a.armR = -0.95; a.armLz = 0.3; a.armRz = -0.3; a.lean = Math.max(0, Math.sin(t * f + ph)) * 0.17; a.sway = 0;
        return a;
    }
    if (o.talk && !o.sit) {
        const ph = p.iseed * 6.283, x = Math.sin(t * 3.3 + ph), y = Math.sin(t * 2.1 + ph * 2);
        a.armR = -0.55 + x * 0.3; a.armRz = -0.08 + y * 0.22; a.armL = -0.35 - y * 0.22; a.armLz = 0.1 - x * 0.12;
        return a;
    }
    return idleAt(a, p.iseed, t, !!o.sit);
}
/** Pose a person rig like core/people.js's Person.update (same angles), from root matrix `root`. Leaves the right arm's matrix in _arm. */
const stepOf = (p, w) => stepRate(w, Math.min(0.75, 0.25 + w * 0.22), p.look === "kid" ? 0.54 : 0.8);
function poseRig(rig, p, root, o, phase = p.phase, t = p.t) {
    if (!rig) return;
    // (🔭 a skinned person past SKIN_FAR.at m — each at their own distance — is drawn as the far figure: skinrig.js › thinSkin)
    // (hysteresis: 1.5 m each way, so nobody flips figure and back at the line — lookpass5crowd's flicker check)
    const far = !!rig.mid && p.dist > (C.farAt || SKIN_FAR.at) + (((((p.id | 0) * 2246822519) >>> 0) % 1000) / 1000 * 2 - 1) * SKIN_FAR.stag + (p.wasFar ? -1.5 : 1.5);
    p.wasFar = far;
    const i = rig.add(p, p.colors, far);
    if (i < 0) return;
    if (rig.skinned) return poseSkin(rig, i, p, root, o, phase, t);
    const walk = o.walk || 0, swing = walk > 0.05 ? Math.min(0.75, 0.25 + walk * 0.22) : 0, s = Math.sin(phase);
    const leg = swing ? stride(phase) * swing : 0; let legL = leg, legR = -leg, armL = -s * swing * 0.8, armR = s * swing * 0.8, armLz = 0.06, armRz = -0.06, bodyX = 0, bob = 0;
    if (walk > 0.05) bob = Math.abs(Math.cos(phase)) * 0.035 * Math.min(1, walk);
    bob += Math.sin(t * 2.2) * 0.015;
    // (no knees on this rig: a straight leg held level read as legs sticking out — angled down, it reads as sitting)
    // (ci/polish3: a rig whose legs have KNEES — LOW's townswomen, rig.js › the knee — sits properly: thighs along the seat,
    //  the shins down from the knee in the shader)
    if (o.sit) { legL = legR = rig.kneeOn ? -1.4 : -1.12; armL = armR = -0.5; }
    if (o.push) { armL = armR = -1.15; armLz = 0.12; armRz = -0.12; }
    if (o.kick) { legL = 0.1; legR = Math.sin(t * 5) > 0 ? 0.55 : -0.25; armL = armR = -1.0; swing && (bob = 0); }
    if (o.read) { armL = armR = -1.25; armLz = 0.32; armRz = -0.32; }
    if (o.scrub) { armR = -1.2 + Math.sin(t * 7) * 0.35; armRz = -0.2 + Math.cos(t * 7) * 0.2; armL = -0.4; bodyX = 0.12; }
    if (o.rake) { armL = armR = -0.75 + Math.sin(t * 2.6) * 0.35; bodyX = 0.15 + Math.sin(t * 2.6) * 0.08; armLz = 0.25; armRz = -0.05; }
    if (o.water) { armR = -0.9 + Math.sin(t * 0.7) * 0.15; armRz = -0.1 + Math.sin(t * 0.5) * 0.3; }
    // (ci/worldlook: a rider's legs reach DOWN to the pedals and go round with them — they stuck straight out forward)
    if (o.bike) { const cr = (p.spin || 0) / 2.2; armL = armR = -1.2; armLz = 0.18; armRz = -0.18; legL = -0.8 + Math.sin(cr) * 0.32; legR = -0.8 - Math.sin(cr) * 0.32; bodyX = 0.16; }
    if (o.cheer || p.hopT > 0) { armL = armR = -2.7 + Math.sin(t * 10) * 0.15; armLz = 0.25; armRz = -0.25; }
    if (o.wave) { armR = -2.6; armRz = -0.35 + Math.sin(t * 9) * 0.45; }
    if (o.photo) { armL = -1.5; armR = -1.62; armLz = 0.3; armRz = -0.3; bodyX = -0.06; }
    if (o.hold) { armL = -2.55; armLz = 0.12; armR = walk > 0.05 ? armR : -0.15; }
    if (o.nap) { armL = armR = -0.35; bodyX = 0.3 + Math.sin(t * 1.1) * 0.05; }
    if (o.point) { armR = -1.5; armRz = -0.05; }
    let sway = 0;
    const ia = crowdIdle(p, o, walk, t, armL, armR, armLz, armRz, legL, legR);
    if (ia) { armL = ia.armL; armR = ia.armR; armLz = ia.armLz; armRz = ia.armRz; legL = ia.legL; legR = ia.legR; sway = ia.sway; bodyX += ia.lean; }
    if (o.phone) { armR = -1.25; armRz = -0.2; }
    if (p.skyA > 0) ({ armR, armRz, bodyX } = skyPose({ armR, armRz, bodyX }, p, p.id % 3 === 1 ? { hold: true } : o));      // (no elbows on this rig: whoever would shade her eyes only looks)
    const sp = o.stunt && p.stunt ? p.stunt.pose : null;
    if (sp && sp.w > 0) { const w = sp.w; armL += (sp.armL - armL) * w; armR += (sp.armR - armR) * w; armLz += (sp.armLz - armLz) * w; armRz += (sp.armRz - armRz) * w; legL += (sp.legL - legL) * w; legR += (sp.legR - legR) * w; bodyX += sp.lean * w; }
    const talk = o.talk ? Math.abs(Math.sin(t * 12)) * 0.01 : 0;
    rig.pose(i, "Body", root, q3(bodyX + (o.talk ? Math.sin(t * 6) * 0.03 : 0), 0, sway), _dp.set(0, bob + talk + (o.sit ? -0.35 : 0), 0));
    const sdp = o.sit ? _v2.set(0, -0.35, 0) : null;
    rig.pose(i, "Arm_L", root, q3(armL, 0, armLz), sdp);
    const am = rig.pose(i, "Arm_R", root, q3(armR, 0, armRz), sdp);
    if (am) _arm.copy(am);
    // (ci/polish3: seated, the legs hang from the hips she sits on — they came out of her middle, 0.35 m up — and the skirt
    //  goes over the lap with them: rig.js › the drape, the thighs' angle when both go forward)
    rig.pose(i, "Leg_L", root, q3(legL, 0, 0), sdp); rig.pose(i, "Leg_R", root, q3(legR, 0, 0), sdp);
    if (rig.drapeOn) rig.sit(i, legL < 0 && legR < 0 ? Math.max(legL, legR) : 0);
    if (rig.parts._rest) rig.pose(i, "_rest", root);
}
/** (tests + scripts/looktest/lineup.js: pose a crowd person exactly as the crowd does, on either rig) */
export { poseRig as poseCrowdPerson, LOOKS as CROWD_LOOKS, PERSON as CROWD_PERSON };
/** The skinned rig's pose: poseRig's angles (the same, line for line) + knees + elbows — skinrig.js turns the limbs. */
function poseSkin(rig, i, p, root, o, phase, t) {
    const walk = o.walk || 0, swing = walk > 0.05 ? Math.min(0.75, 0.25 + walk * 0.22) : 0, s = Math.sin(phase), c = Math.cos(phase);
    const leg = swing ? stride(phase) * swing : 0; let legL = leg, legR = -leg, armL = -s * swing * 0.8, armR = s * swing * 0.8, armLz = 0.06, armRz = -0.06, bodyX = 0, bob = 0;
    // knees bend as the leg swings through (most when running), elbows carry a little bend, more as the arm comes forward
    const kk = walk > 0.05 ? (walk > 3.5 ? 1.05 : 0.65) * Math.min(1, swing / 0.5) : 0;
    let kneeL = 0.04 + kk * Math.max(0, -c), kneeR = 0.04 + kk * Math.max(0, c);
    let elbowL = 0.14 + (walk > 0.05 ? 0.18 + 0.35 * Math.max(0, -armL) : 0), elbowR = 0.14 + (walk > 0.05 ? 0.18 + 0.35 * Math.max(0, -armR) : 0);
    if (walk > 0.05) bob = Math.abs(c) * 0.035 * Math.min(1, walk);
    bob += Math.sin(t * 2.2) * 0.015;
    if (o.sit) { legL = legR = -1.4; armL = armR = -0.5; kneeL = kneeR = 1.4; elbowL = elbowR = 0.5; }
    if (o.push) { armL = armR = -1.15; armLz = 0.12; armRz = -0.12; elbowL = elbowR = 0.45; }
    if (o.kick) { legL = 0.1; legR = Math.sin(t * 5) > 0 ? 0.55 : -0.25; kneeL = 0.2; kneeR = legR < 0 ? 0.45 : 0.1; armL = armR = -1.0; elbowL = elbowR = 0.5; swing && (bob = 0); }
    if (o.read) { armL = armR = -1.25; armLz = 0.32; armRz = -0.32; elbowL = elbowR = 0.9; }
    if (o.scrub) { armR = -1.2 + Math.sin(t * 7) * 0.35; armRz = -0.2 + Math.cos(t * 7) * 0.2; armL = -0.4; bodyX = 0.12; elbowR = 0.55 + Math.sin(t * 7) * 0.25; }
    if (o.rake) { armL = armR = -0.75 + Math.sin(t * 2.6) * 0.35; bodyX = 0.15 + Math.sin(t * 2.6) * 0.08; armLz = 0.25; armRz = -0.05; elbowL = elbowR = 0.35; kneeL = kneeR = 0.12; }
    if (o.water) { armR = -0.9 + Math.sin(t * 0.7) * 0.15; armRz = -0.1 + Math.sin(t * 0.5) * 0.3; elbowR = 0.25; }
    if (o.bike) {
        const cr = (p.spin || 0) / 2.2;
        armL = armR = -1.2; armLz = 0.18; armRz = -0.18; elbowL = elbowR = 0.4; bodyX = 0.16;
        legL = -1.05 + Math.sin(cr) * 0.38; legR = -1.05 - Math.sin(cr) * 0.38;
        kneeL = 1.15 - Math.cos(cr) * 0.45; kneeR = 1.15 + Math.cos(cr) * 0.45;
    }
    if (o.cheer || p.hopT > 0) { armL = armR = -2.7 + Math.sin(t * 10) * 0.15; armLz = 0.25; armRz = -0.25; elbowL = elbowR = 0.25; }
    if (o.wave) { armR = -2.6; armRz = -0.35 + Math.sin(t * 9) * 0.45; elbowR = 0.25 + Math.sin(t * 9) * 0.12; }
    if (o.photo) { armL = -1.25; armR = -1.35; armLz = 0.26; armRz = -0.26; elbowL = elbowR = 0.75; bodyX = -0.06; }
    if (o.hold) { armL = -2.4; armLz = 0.1; elbowL = 0.3; if (walk <= 0.05) armR = -0.15; }
    if (o.nap) { armL = armR = -0.35; elbowL = elbowR = 0.7; bodyX = 0.3 + Math.sin(t * 1.1) * 0.05; }
    if (o.point) { armR = -1.5; armRz = -0.05; elbowR = 0.05; }
    const ia = crowdIdle(p, o, walk, t, armL, armR, armLz, armRz, legL, legR);
    if (ia) { armL = ia.armL; armR = ia.armR; armLz = ia.armLz; armRz = ia.armRz; legL = ia.legL; legR = ia.legR; bodyX += ia.lean; }
    if (o.phone) { armR = -0.72; armRz = -0.22; elbowR = 1.25; bodyX += 0.05; }
    if (p.skyA > 0) ({ armR, armRz, bodyX, elbowR } = skyPose({ armR, armRz, bodyX, elbowR }, p, o));
    const sp = o.stunt && p.stunt ? p.stunt.pose : null;
    if (sp && sp.w > 0) {
        const w = sp.w; armL += (sp.armL - armL) * w; armR += (sp.armR - armR) * w; armLz += (sp.armLz - armLz) * w; armRz += (sp.armRz - armRz) * w; legL += (sp.legL - legL) * w; legR += (sp.legR - legR) * w; bodyX += sp.lean * w;
        kneeL += (sp.knee - kneeL) * w; kneeR += (sp.knee - kneeR) * w; elbowL += (sp.elbow - elbowL) * w; elbowR += (sp.elbow - elbowR) * w;
    }
    const talk = o.talk ? Math.abs(Math.sin(t * 12)) * 0.01 : 0;
    const am = rig.posePerson(i, root, { armL, armLz, armR, armRz, legL, legR, kneeL, kneeR, elbowL, elbowR,
        bodyX: bodyX + (o.talk ? Math.sin(t * 6) * 0.03 : 0), bodyDy: bob + talk + (o.sit ? -0.35 : 0), headY: o.stunt || o.nap || o.bike ? 0 : o.phone || o.read ? p.hy * 0.4 || 0 : p.hy || 0 });
    if (am) _arm.copy(am);
}

// ── reactions ────────────────────────────────────────────────────────────
function notoriety() {
    let lv = 0;
    try { lv = ctx.memory && ctx.memory.notoriety ? ctx.memory.notoriety().level : 0; } catch (e) { lv = 0; }
    return lv + (C.burgled ? 1 : 0) + ((ctx.law && ctx.law.wanted) ? 1 : 0);
}
function react(p, dt, lp, foot, fast, cfx, cfz) {
    if (p.photoT > 0) p.photoT -= dt; if (p.waveT > 0) p.waveT -= dt; if (p.talkT > 0) p.talkT -= dt; if (p.pointT > 0) p.pointT -= dt; if (p.hopT > 0) p.hopT -= dt;
    if (p.skyT > 0 && p.skyU < ctx.time - 1) p.skyT = p.skyA = p.chatT = p.lookAtT = p.holdT = 0;      // (out of sight when the look ended: they come back into view as if nothing had been)
    if (p.skyT > 0 || p.skyA > 0) { p.skyT = Math.min(p.skyT - dt, p.skyU - ctx.time); const see = p.skyT > 0 && p.lookAt === p.skyAt && Math.cos(Math.atan2(p.skyAt.x - p.x, p.skyAt.z - p.z) - p.h) > 0.6; p.skyA = Math.max(0, Math.min(1, (p.skyA || 0) + dt * (see ? 2.4 : -2.8))); if (p.skyT <= 0) { p.skyT = 0; if (p.blk && (p.ox || p.oz)) p.skyB = 1; } }
    const dx = p.x - lp.x, dz = p.z - lp.z, d = Math.hypot(dx, dz);
    if (d > 30 || p.quiet) return;
    // a speeding car coming at them: out of the way!
    if (fast && d < TUNE.SCATTER && (dx * cfx + dz * cfz) > -1.5) {
        if (p.kind === "walker" && !p.flee) {
            const side = (dx * -cfz + dz * cfx) >= 0 ? 1 : -1;
            p.flee = { vx: -cfz * side * 4.2 + cfx * 1.2, vz: cfx * side * 4.2 + cfz * 1.2, t: 0.75 };
            p.jumpT = 0.45;
            if (C.said <= 0) { C.said = 1.1; sayAt(p, sayPick(p, "scatter", PED.scatter), 1.6, "angry"); emit("homes:scatter", { id: p.id }); emit("stat", { id: "homesScatters", n: 1 }); }
        } else if (p.kind === "porch" && p.jumpT <= 0 && d < 6) { p.jumpT = 0.45; p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 2; p.pointT = 1.5; }
        return;
    }
    const slow = foot || ctx.car.speed < 6;
    if (p.skyT > 0) return;      // (she can walk past: they're looking at something else just now)
    if (!slow || C.said > 0 || p.kind === "bike") return;
    // the gossip: is that THE Lulu?
    // (🗣️ what she's known for these days — memory/talk.js: the mayor, the stage, the robber she stopped, the night in the precinct)
    if (!p.gossiped && d < 7 && foot && !(C.gossT > ctx.time) && !p.chatT && p.type !== "talk" && ctx.blocktalk && RND() < 0.03) {
        const own = ctx.blocktalk.line(p.look === "kid" ? "kid" : "pass");
        C.gossT = ctx.time + (own ? 16 : 6);
        if (own) { p.gossiped = true; C.said = 4; p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 2.4; if (p.look === "kid") p.waveT = 1.6; sayAt(p, own, 2.8, "nice", true); emit("homes:gossip", { line: own, about: true }); emit("stat", { id: "homesGossip", n: 1 }); return; }
    }
    if (!p.gossiped && d < 10 && notoriety() >= 1 && !(ctx.blocktalk && ctx.blocktalk.topics().length) && RND() < 0.02) {
        p.gossiped = true; C.said = 5;
        const line = sayPick(p, "gossip", PED.gossip, 6).replace("{fam}", C.burgled ? (/(s|z|x|sh|ch)$/i.test(C.burgled) ? C.burgled + "es" : C.burgled + "s") : "Goldbergs");
        p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 3; p.pointT = 1.6;
        sayAt(p, line, 2.6, "nice");
        emit("homes:gossip", { line }); emit("stat", { id: "homesGossip", n: 1 });
        return;
    }
    // a porch she walks past: a family that knows her calls her name / waves her in (index.js → visits.js)
    if (foot && p.kind === "porch" && p.home && HOOKS.porch && d < 6.5 && ctx.time - p.waved > 20) {
        const line = HOOKS.porch(p, d);
        if (line) { p.waved = ctx.time; p.waveT = 2.2; p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 2.5; C.said = 2.6; sayAt(p, line, 2.6, "nice"); emit("homes:wave", { id: p.id, porch: p.home.key }); return; }
    }
    // a wave as she passes
    if (d < 5.5 && ctx.time - p.waved > 30 && RND() < 0.05) {
        p.waved = ctx.time; p.waveT = 1.6; p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 2; C.said = 2.2;
        if (RND() < 0.45) { const w = waveWords().filter(x => !(ctx.time - (SAID.get(x) ?? -99) < 35 && ctx.time >= SAID.get(x))); if (w.length) sayAt(p, pick(w), 1.8, "nice"); }          // (not what somebody else said half a minute ago)
        emit("homes:wave", { id: p.id });
    }
}
/** What a passer-by calls out today. "Good Shabbos!" only when it nearly is or is: Friday / Shabbos by the clock of where she is (it was
 *  said on a Tuesday); "Gut voch!" only once it's out: Motzei Shabbos (it was said on a Wednesday). */
export function waveWords() {
    const jd = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null, out = !!(jd && jd.wd === 0 && jd.evening);
    const dw = ctx.region && ctx.region.abroad && ctx.il && ctx.il.ilDay ? ctx.il.ilDay() : jd ? jd.wd : new Date().getDay(), sh = !out && (dw === 5 || dw === 6);
    return PED.wave.filter(w => (/Shabbos/.test(w) ? sh : out || !/voch/.test(w)) && fits(w, dw));
}
/** …and only what fits the hour and the sky: "Nice day!" was called out at midnight in the rain, "Snow on a Friday" on a Tuesday, the mailman's "Morning!" at four. */
function fits(line, dw = ctx.region && ctx.region.abroad && ctx.il && ctx.il.ilDay ? ctx.il.ilDay() : ctx.seasons && ctx.seasons.day ? ctx.seasons.day().wd : new Date().getDay()) {
    const a = ctx.atmos || {}, h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : 12;
    return /^Nice day!/.test(line) ? h >= 6 && h < 18 && !/rain|storm|snow/.test(a.weather || "") : /on a Friday/.test(line) ? dw === 5 : /^Morning!/.test(line) ? h >= 5 && h < 12 : true;
}
/** 💬 Two people on the pavement talk: one line, then the other's answer — about her now and then (memory/talk.js), else about
 *  nothing much. She hears it when she walks by. */
function overhear(dt, lp) {
    const O = C.over;
    if (O) { O.t -= dt; if (O.t <= 0) { C.over = null; if (O.b.vis && C.peds.includes(O.b)) { sayAt(O.b, O.l, 2.8, "nice", O.own); if (O.own) { O.b.lookAt = { x: lp.x, z: lp.z }; O.b.lookAtT = 1.6; } } } return; }
    if ((C.overT = (C.overT == null ? 3 : C.overT) - dt) > 0 || C.said > 0) return;
    C.overT = 1;
    let a = null, bd = 7.5;
    for (const p of C.peds) if (p.type === "talk" && p.vis && !p.stunt && !(p.chatT > 0)) { const d = Math.hypot(p.x - lp.x, p.z - lp.z); if (d < bd) { bd = d; a = p; } }
    if (!a) return;
    const b = C.peds.find(p => p !== a && p.type === "talk" && p.vis && !p.stunt && p.blk === a.blk && p.av.g === a.av.g);
    if (!b) return;
    const own = a.look !== "kid" && ctx.blocktalk && Math.random() < 0.5 ? ctx.blocktalk.line("chat") : null, h = ctx.daytime ? ctx.daytime.hourNow() : 12;
    const l = own || sayPick(a, "small", a.look === "kid" && b.look === "kid" ? SMALLTALK_KIDS : (h > 21.5 || h < 4) && Math.random() < 0.5 ? SMALLTALK_LATE : SMALLTALK, 20);
    if (!l) return;
    C.overT = 13 + RND() * 9; C.said = 6;
    sayAt(a, l[0], 2.6, "nice", !!own);
    C.over = { b, l: l[1], t: 2.7, own: !!own };
    emit("homes:overheard", { line: l[0], about: !!own });
}
/** She honked: the nearest folks react — a grown-up jumps and points (and yells, or a "Nu?!"), a kid waves back. */
export function crowdHonk() {
    if (!C.on || C.honkT > 0) return 0;
    C.honkT = 2.5;
    const lp = luluPos();
    const near = C.peds.filter(p => p.kind !== "bike" && Math.hypot(p.x - lp.x, p.z - lp.z) < 26).sort((a, b) => Math.hypot(a.x - lp.x, a.z - lp.z) - Math.hypot(b.x - lp.x, b.z - lp.z)).slice(0, 2);
    // (ci/life2: one reaction each instead of the same yell — a kid waves back, a grown-up is startled)
    for (const p of near) { p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 2.5; if (p.look === "kid") { p.waveT = 1.8; p.jumpT = 0.3; } else { p.pointT = 1.8; p.jumpT = 0.4; } }
    if (near.length) {
        const p = near[0], kid = p.look === "kid";
        sayAt(p, sayPick(p, "honk", kid ? PED.honkKid : sayPick(p, "nu", [true, false, false]) ? PED.honkNu : PED.honk), 2.2, kid ? "nice" : "angry");
        emit("homes:honked", { n: near.length, kid });
    }
    return near.length;
}

/** features/houseitems (ci/props): something she just did with a prop made the street look — the nearest folks within `r`
 *  turn to her (a kid hops + waves / laughs, a grown-up points), and the nearest grown-up says `lines` (one of them) if
 *  given. → the people who looked ([{x, z, kid}]) — for whoever remembers it. Cheap: no models, just their look targets. */
export function crowdStare(r = 14, n = 4, lines = null, kidLines = null) {
    if (!C.on) return [];
    const lp = luluPos();
    const near = C.peds.filter(p => p.kind !== "bike" && p.type !== "dog" && p.x != null && Math.hypot(p.x - lp.x, p.z - lp.z) < r)
        .sort((a, b) => Math.hypot(a.x - lp.x, a.z - lp.z) - Math.hypot(b.x - lp.x, b.z - lp.z)).slice(0, n);
    for (const p of near) { p.lookAt = { x: lp.x, z: lp.z }; p.lookAtT = 2.6; if (p.look === "kid") { p.waveT = 1.6; p.hopT = 0.8; p.jumpT = 0.3; } else p.pointT = 1.6; }
    const kid = near.find(p => p.look === "kid"), grown = near.find(p => p.look !== "kid");
    const who = (kidLines && kid) ? kid : grown;
    const pool = who === kid ? kidLines : lines;
    if (who && pool && pool.length) sayAt(who, pool[Math.floor(Math.random() * pool.length)], 2.4, who === kid ? "nice" : "angry");
    return near.map(p => ({ x: p.x, z: p.z, kid: p.look === "kid", id: p.id }));
}

// ── speech bubbles: pooled anchors that follow the speaker ───────────────
// 🌍 ONE LINE FOR EVERYONE (golden rule 11): a street person's reaction line (the bell, a scatter, the gossip, a honk) is
// picked from a hash of THAT person's stable id + a world-clock slot (ctx.mp.pick) — two players by the same person hear the
// same words; offline, today's dice. Lines said TO her (💬 SAY HI, the lemonade stand, a neighbour's gossip, a porch's
// greeting, a wave) stay her own.
const pkey = p => p.blk ? String(p.id) : p.home ? `porch:${p.home.key}:${p.look}` : p.tourKey || "p" + p.id;
export const sayPick = (p, what, list, every = 4) => (ctx.mp && ctx.mp.pick ? ctx.mp.pick(`homes:${(C.def && C.def.id) || ""}:${pkey(p)}:${what}`, list, { every }) : pick(list));
const SAID = new Map();          // line → when it was last said in the street
export function sayAt(p, text, dur = 2.2, cls = "nice", own = false) {
    if (ctx.skipping) return;
    if (SAID.size > 80) SAID.clear(); SAID.set(text, ctx.time);
    const a = C.anchors.find(x => x.t <= 0) || C.anchors[0];
    a.ped = p; a.t = dur;
    a.obj.position.set(p.x, (p.look === "kid" ? 1.3 : 1.85) + (p.kind === "bike" ? 0.45 : 0), p.z);
    a.obj.updateMatrixWorld(true);
    try {
        if (onFoot() && ctx.foot.say) ctx.foot.say(a.obj, text, dur, own ? { own: true } : undefined);
        else if (ctx.banter && ctx.banter.bubble) ctx.banter.bubble(text, a.obj, { dur, cls });
    } catch (e) { /* no bubbles */ }
    p.talkT = Math.max(p.talkT, Math.min(dur, 1.6));
}
function tickAnchors(dt) {
    for (const a of C.anchors) if (a.t > 0) { a.t -= dt; if (a.ped) { a.obj.position.x = a.ped.x; a.obj.position.z = a.ped.z; a.obj.updateMatrixWorld(true); } }
}

// ── on foot: talk to anyone (a lemonade stand takes tzedakah) ──────────
let nearPed = null;
export const crowdTalkSpot = {
    // (ambient: a passer-by — the ✋ is theirs only when no door / car / spot of her own is in reach: one walking past her
    //  at a door said 💬 SAY HI instead of the door / HOTWIRE; foot's interactables — ci/sweep-camera)
    r: 2.2, short: "TALK", ambient: true,
    pos() {
        nearPed = null;
        if (!C.on || !onFoot()) return null;
        const f = ctx.foot.pos;
        let bd = 2.3;
        for (const p of C.peds) {
            if (p.kind === "bike" || p.quiet || p.dist > TUNE.NEAR || !p.out) continue;
            const d = Math.hypot(p.x - f.x, p.z - f.z);
            if (d < bd) { bd = d; nearPed = p; }
        }
        return nearPed ? { x: nearPed.x, z: nearPed.z } : null;
    },
    label() { return !nearPed ? null : nearPed.lemonade ? "🍋 BUY LEMONADE (1 💰)" : "💬 SAY HI"; },
    act() {
        const p = nearPed;
        if (!p) return;
        p.lookAt = { x: ctx.foot.pos.x, z: ctx.foot.pos.z }; p.lookAtT = 3; p.chatT = 3;
        if (!p.lemonade && !(ctx.time - (p.hiAt == null ? -99 : p.hiAt) < 60)) { p.hiAt = ctx.time; emit("stat", { id: "footChats", n: 1 }); }      // (Ima's "say hi to 2 people" — only the highway's walkers ever counted; the same person counts once a minute)
        // 🎥 a two-shot for the chat (core/talkcam.js) — the figure is instanced: a live spot where they stand
        if (ctx.talkcam) ctx.talkcam.beat({ spot: true, get x() { return p.x; }, get z() { return p.z; }, hh: p.look === "kid" ? 1.15 : 1.62,
            face: (x, z) => { p.lookAt = { x, z }; p.lookAtT = Math.max(p.lookAtT || 0, 0.5); } }, 2.9);
        if (p.lemonade) {
            if (wallet.spend(1)) { sayAt(p, "THANK you!! It's for TZEDAKAH! 🍋", 2.4); H.toast("🍋 Lemonade! (tzedakah, −1 💰)", "gold"); emit("stat", { id: "homesLemonade", n: 1 }); }
            else sayAt(p, "...you can pay me LATER. My Abba says that's a LOAN.", 2.4);
            return;
        }
        // 🔐 near a house she's working on: a neighbour gossips (safes-talk.js — once a real day a house)
        // (…not in her first few hellos ever: those send her somewhere — connect/talk.js. The first thing a new player heard was whose safe is new)
        const slip = p.type !== "mail" && !(ctx.talk && ctx.talk.on && ctx.talk.fresh) ? neighbourSlip({ x: p.x, z: p.z }) : null;
        if (slip) { sayAt(p, slip, 4.2); p.waveT = 1; emit("homes:talk", { type: p.type, safe: true }); emit("stat", { id: "homesChats", n: 1 }); return; }
        // (features/purpose: now and then a passer-by says what she makes of Lulu's look — a line, nothing more)
        let hi = null;
        try { hi = HOOKS.sayHi && p.type !== "mail" && !p.lines ? HOOKS.sayHi(p, C.def && C.def.id) : null; } catch (e) { hi = null; }
        if (!hi && !p.lines && p.type !== "mail" && ctx.blocktalk && Math.random() < 0.6) hi = ctx.blocktalk.line(p.look === "kid" ? "kid" : "hi");
        if (hi) { sayAt(p, hi, Math.max(3.0, hi.length / 17), "nice", true); p.waveT = 1; emit("homes:talk", { type: p.type, look: true }); emit("stat", { id: "homesChats", n: 1 }); return; }
        const own = p.lines || (C.def && C.def.crowd && C.def.crowd.talk) || null;
        const pool = p.lines ? p.lines : p.read ? PED.reader : p.scrub ? PED.washer : p.yard === "rake" ? PED.rake : p.yard === "shovel" ? PED.shovel : p.water ? PED.hose : p.ball ? PED.kids : p.type === "mail" ? PED.mail : own || PED.talk;
        const now = pool.filter(l => fits(l));
        sayAt(p, pick(now.length ? now : pool), 2.8, "nice", true);      // (own: she pressed 💬 SAY HI — an answer is never rationed away)
        p.waveT = 1;
        emit("homes:talk", { type: p.type });
        emit("stat", { id: "homesChats", n: 1 });
    },
};

// ── ambient sound: kids playing, a distant ice-cream truck ──────────────
let defined = false;
function defineSounds() {
    if (defined || !A.spatial || !A.spatial.define) return;
    defined = true;
    // a playground bed: high little voice-ish chirps (formant-swept squares) + a ball's bounce, 3.2 s loop
    A.spatial.define("homesKids", { loop: true, ref: 6, max: 70, gain: 0.22, prio: 1, lift: 1.2, gen(sr) {
        const n = Math.round(3.2 * sr), b = new Float32Array(n);
        let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let k = 0; k < 9; k++) {
            const t0 = rnd() * 2.9, dur = 0.12 + rnd() * 0.35, f0 = 380 + rnd() * 320, f1 = f0 * (0.8 + rnd() * 0.7);
            const i0 = Math.floor(t0 * sr), m = Math.floor(dur * sr);
            let ph = 0;
            for (let i = 0; i < m && i0 + i < n; i++) {
                const u = i / m, f = f0 + (f1 - f0) * u, env = Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(u * 40));
                ph += 2 * Math.PI * f / sr;
                b[i0 + i] += (Math.sin(ph) * 0.6 + Math.sin(ph * 2.02) * 0.25 + Math.sin(ph * 3.1) * 0.12) * env * 0.5;
            }
        }
        for (const tb of [0.4, 1.7, 2.6]) { const i0 = Math.floor(tb * sr); for (let i = 0; i < sr * 0.08 && i0 + i < n; i++) b[i0 + i] += Math.sin(i / sr * 2 * Math.PI * 110) * Math.exp(-i / sr * 40) * 0.7; }
        for (let i = 0; i < 400; i++) { b[i] *= i / 400; b[n - 1 - i] *= i / 400; }
        return b;
    } });
}
function tickSound(dt, lp, night, wet) {
    if (!A.spatial || !A.spatial.ready || !ctx.enabled("homes")) return;
    defineSounds();
    // the kids on the nearest lawn
    let best = null, bd = 60;
    if (night < 0.5 && !wet) for (const k of C.kids || []) { const d = Math.hypot(k.x - lp.x, k.z - lp.z); if (d < bd) { bd = d; best = k; } }
    if (best) {
        if (!C.kidsAnchor) { C.kidsAnchor = new THREE.Object3D(); C.group.add(C.kidsAnchor); }
        C.kidsAnchor.position.set(best.x, 1, best.z);
        if (!C.kidsLoop || !C.kidsLoop.alive) C.kidsLoop = A.spatial.loop("homesKids", C.kidsAnchor, { gain: 0.9 });
    } else if (C.kidsLoop) { try { C.kidsLoop.stop(); } catch (e) { /* gone */ } C.kidsLoop = null; }
    // now and then, a distant ice-cream truck (somewhere 70–110 m off)
    // (🌍 online: the town's truck is on the world clock — one jingle a minute at a seeded street spot, heard by everyone
    //  within earshot of it, at the same moment)
    if (sharedTown()) {
        const t = sharedClock(), blk = Math.floor(t / 60), R = sharedRng(`jingle:${C.def.id}:${blk}`), at = blk * 60 + 5 + R() * 45;
        if (C.jingleBlk !== blk && t >= at && t < at + 3) {
            C.jingleBlk = blk;
            const st = PL.STREETS[Math.floor(R() * PL.STREETS.length)], pt = st ? streetPoint(st, st.a0 + R() * (st.a1 - st.a0), (R() < 0.5 ? -1 : 1) * 2, {}) : null;
            const w = pt ? toWorld(pt.x, pt.z, {}) : null;
            if (w && night < 0.5 && !wet && Math.hypot(w.x - lp.x, w.z - lp.z) < 140 && A.spatial.has && A.spatial.has("jingle")) {
                A.spatial.play("jingle", { x: w.x, y: 1.5, z: w.z }, { gain: 0.55 });
                emit("homes:jingle", { x: w.x, z: w.z, blk });
            }
        }
    } else {
    C.jingleT -= dt;
    if (C.jingleT <= 0) {
        C.jingleT = 45 + RND() * 40;
        if (night < 0.5 && !wet && A.spatial.has && A.spatial.has("jingle")) {
            const a = RND() * Math.PI * 2, r = 70 + RND() * 40;
            A.spatial.play("jingle", { x: lp.x + Math.cos(a) * r, y: 1.5, z: lp.z + Math.sin(a) * r }, { gain: 0.55 });
            emit("homes:jingle", {});
        }
    }
    }
}

/** Debug / tests: counts and the render footprint. */
/** 🌍 The shared crowd at world time t (s), pure (tests): ring walkers [id, type, x×100, z×100] + tour bikes [x×100, z×100]. */
export function crowdShared(t, local = false) {
    const r = v => Math.round(v * 100), o = {}, w = {}, put = (x, z) => (local ? (w.x = x, w.z = z, w) : toWorld(x, z, w));     // (local: the town's own frame — the same on every lap's copy)
    const walkers = C.peds.filter(p => p.blk).map(p => { ringAt(p, t, o); put(o.x, o.z); return [p.id, p.type, r(w.x), r(w.z)]; }).sort((a, b) => a[0] - b[0]);
    const bikes = C.peds.filter(p => p.tour).map(p => { bikeAt(p, t, o); put(o.x, o.z); return [r(w.x), r(w.z)]; });
    return { walkers, bikes, all: C.peds.length };
}
/** 🎥 The on-foot camera's people (foot's clip, ci/talkcam): how far (m, along the line from her pivot `tgt` toward the
 *  lens, dir (dx, dy, dz) unit) the lens may sit before a townsperson standing within CAM_BLOCK.near m of her — on that
 *  line, tall enough to cover it — fills the picture (sweepcamera: a bochur 1.5 m in front of her at the pizza shop's door
 *  hid her); null = nobody. The camera then comes in on her side of them, as with a wall, and eases back once they pass. */
// (ci/polish-connect: …once they have STAYED there: somebody walking past the lens took it from 8 m to the top of her head and back,
//  every few seconds on the avenue. stay s within move m of the same place beside her.)
export const CAM_BLOCK = { near: 3.0, r: 0.4, gap: 0.45, stay: 0.7, move: 0.35 };
export function crowdCamBlock(tgt, dx, dy, dz, D) {
    if (!C.on || !C.peds.length) return null;
    const hn = Math.hypot(dx, dz);
    if (hn < 0.2) return null;
    const ux = dx / hn, uz = dz / hn, smax = Math.min(CAM_BLOCK.near, D * hn);
    let best = null;
    for (const p of C.peds) {
        if (!p.out || p.kind === "bike" || p.stand) continue;      // (ci/jlm3: not the people who stand about — walking past a row of them pumped the lens 7 m in and out)
        const px = p.x - tgt.x, pz = p.z - tgt.z, sp = px * ux + pz * uz;
        if (sp < 0.5 || sp > smax) continue;
        if (Math.abs(px * uz - pz * ux) > CAM_BLOCK.r) continue;
        const t = sp / hn, top = (p.look === "kid" ? 1.3 : 1.85) + (p.y || 0);
        if (tgt.y + dy * t > top) continue;              // (the line passes over their head)
        if (!p.cbAt || Math.hypot(p.cbAt.x - px, p.cbAt.z - pz) > CAM_BLOCK.move) p.cbAt = { x: px, z: pz, t: ctx.time };
        if (ctx.time - p.cbAt.t < CAM_BLOCK.stay) continue;
        const lim = Math.max(0.6, (sp - CAM_BLOCK.gap) / hn);
        if (best == null || lim < best) best = lim;
    }
    return best;
}
/** The townspeople out within r m of (x, z): [{ x, z, top }] (the talk camera's bystanders — core/talkcam.js). */
/** 🦹 (ci/robbery) The nearest person out on the street within r of (x, z) that `ok(p)` accepts, as a small HANDLE another
 *  feature can act through (the crowd stays instanced; nothing else of a person is exposed): { id, type, look, x, z, h,
 *  say(text, dur, cls), face(x, z, t), flee(fromX, fromZ, speed, t), stop(t) } | null. */
export function crowdMark(x, z, r, ok) {
    if (!C.on) return null;
    let best = null, bd = r;
    for (const p of C.peds) {
        if (!p.out || p.dist > TUNE.NEAR || (ok && !ok(p))) continue;
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < bd) { bd = d; best = p; }
    }
    if (!best) return null;
    const p = best;
    return {
        id: pkey(p), type: p.type, look: p.look, kind: p.kind, lemonade: !!p.lemonade, get x() { return p.x; }, get z() { return p.z; }, get h() { return p.h; },
        say: (text, dur = 2.4, cls = "nice", own = true) => sayAt(p, text, dur, cls, own),     // (own: it answers what SHE just did — never rationed)
        face: (fx, fz, t = 2.5) => { p.lookAt = { x: fx, z: fz }; p.lookAtT = t; p.chatT = Math.max(p.chatT || 0, t); },
        flee: (fx, fz, speed = 4.2, t = 1.2) => { const dx = p.x - fx, dz = p.z - fz, l = Math.hypot(dx, dz) || 1; p.flee = { vx: dx / l * speed, vz: dz / l * speed, t }; },
        stop: (t = 2) => { p.chatT = Math.max(p.chatT || 0, t); },
        hush: (t = 6) => { const was = !!p.quiet; p.quiet = true; setTimeout(() => { p.quiet = was; }, t * 1000); },     // (no 💬 SAY HI to them for a while)
    };
}
export function crowdNear(x, z, r) {
    const out = [];
    if (!C.on) return out;
    for (const p of C.peds) if (p.out && Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) out.push({ x: p.x, z: p.z, top: (p.look === "kid" ? 1.3 : 1.85) + (p.y || 0) });
    return out;
}
export function crowdInfo() {
    const rigs = {};
    let tris = 0;
    for (const [k, r] of Object.entries(C.rigs)) { rigs[k] = r.n + (r.nMid || 0); tris += r.tris * r.n + (r.nMid ? r.midTris * r.nMid : 0); }
    return { on: C.on, skin: SKIN.on, peds: C.peds.length, walkers: C.peds.filter(p => p.kind === "walker").length, porch: C.peds.filter(p => p.kind === "porch").length,
        bikes: C.peds.filter(p => p.kind === "bike").length, dogs: C.peds.filter(p => p.type === "dog").length, strollers: C.peds.filter(p => p.type === "stroller").length,
        night: { shift: C.peds.filter(p => p.shift).length, late: C.peds.filter(p => p.late).length, out: C.stats.nightOut || 0, home: C.stats.home || 0 },
        near: C.stats.near, far: C.stats.far, hidden: C.stats.hidden, ms: +C.stats.ms.toFixed(3), rigs, nearTris: Math.round(tris), types: [...new Set(C.peds.map(p => p.type))],
        ...crowdDraw() };
}
/** What the crowd itself puts on the GPU this frame: { calls, tris } (every drawn instanced rig part / the LOD figures /
 *  blobs / leashes / porch lights — independent of the town's own cars driving in and out of view). */
function crowdDraw() {
    let calls = 0, tris = 0;
    if (C.group) C.group.traverse(o => {
        if (!o.visible) return;
        if (o.isInstancedMesh) { if (o.count > 0) { calls++; const g = o.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * o.count; } }
        else if (o.isMesh || o.isPoints || o.isLineSegments) calls++;
    });
    return { calls, tris: Math.round(tris) };
}
