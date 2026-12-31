// Loads the Blender-made .glb models (3d/assets, built by 3d/blender/make_assets.py)
// and turns them into ready-to-use templates: shadows on, glass made see-through,
// per-car recolouring, wheel lookup, and cheap instancing for scenery.
//
// Features register their own models:
//     registerModels({ heshyPool: "heshy_pool", heshy: "heshy" });             // lazy
//     registerModels({ palm: "palm_tree" }, { preload: true });                // loaded at boot
//     await ensureModels(["heshyPool", "heshy"]);  models.heshyPool …
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ctx, on } from "./core/ctx.js";
import { LOD_BASE } from "./lod.js";
import { keep } from "./core/kept.js";
import { far } from "./core/far.js";
import { onePaint } from "./core/onedraw.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const FILES = {};
const PRELOAD = new Set();
const LATER = new Map();         // (a preloaded model the title's picture doesn't show: key → () => is that so on this device?)

// The core set — always loaded at boot.
registerModels({
    lulu: "lulu_car", sedan: "sedan", cop: "cop_car", van: "van", truck: "truck",
    treeRound: "tree_round", treePine: "tree_pine", bush: "bush", house: "house",
    dinaPerson: "dina_person",
}, { preload: true });
registerModels({ luluPerson: "lulu_person" }, { preload: true, later: () => PRELOAD.has("luluRig") });      // (the title's Lulu is the animated one, features/lulu)
// The recurring cast + townsfolk (lazy: await ensureModels([...]) before spawning).
registerModels({
    npcWoman: "npc_woman", npcMan: "npc_man", npcKid: "npc_kid",
    avigailPerson: "avigail_person", heshyPerson: "heshy_person", imaPerson: "ima_person",
    copPerson: "cop_person", hillelPerson: "hillel_person",
});
// Used by the journey's first stop.
registerModels({ bubbeHouse: "bubbe_house", bubbe: "bubbe" }, { preload: true, later: true });

// 🚗 ci/carlook — the fleet in the look test's improved car style, by GRAPHICS LEVEL (phones first: the owner, 2026-11-29).
// ONE rule with her own car (ci/animate's `ctx.carBuild.pick(driven)` → "full" | "lite" | "base"; the same fallback here
// until it lands): the vehicle SHE drives — MEDIUM / HIGH its full build, LOW its lite one; every other copy — MEDIUM /
// HIGH the lite ("traffic") build, LOW today's model. (Traffic is many cars at once: its copies stay lite even on HIGH —
// pick(false)'s "full" there is for her own car's few copies.) `?carlook=0` / `?look=0` = today's fleet everywhere.
// The copies' choice is made when a key first loads (the tier is set before boot loads anything).
const LOOK = {};
const QS = new URLSearchParams(location.search);
const LOOK_OFF = QS.get("carlook") === "0" || QS.get("look") === "0";
/** key → { look: the lite / traffic file, full: the full file } (see above). */
export function registerLook(map) {
    for (const [k, v] of Object.entries(map)) {
        LOOK[k] = v;
        if (v.full) FILES[k + "__full"] = v.full;
        FILES[k + "__lite"] = v.look;
    }
}
function pick(driven) {
    if (LOOK_OFF) return "base";
    const P = ctx.carBuild && ctx.carBuild.pick;
    if (P) { try { const r = P(driven); if (r === "full" || r === "lite" || r === "base") return r; } catch (e) { /* fallback */ } }
    const tier = ctx.gfx ? ctx.gfx.tier : "high";
    return driven ? (tier === "low" ? "lite" : "full") : (tier === "low" ? "base" : "lite");
}
// (`lite: false`: the improved build only for the one she drives — the airport's instanced kerb taxis + shuttles keep
//  today's models, its triangle budget holds)
const lookOn = key => !!LOOK[key] && LOOK[key].lite !== false && pick(false) !== "base";
/** The model key for the vehicle SHE drives (her borrowed / carjacked / hailed ride): its full build, its lite one on LOW
 *  (loaded lazily), or null = the same model the road uses. */
export function fullOf(key) {
    if (!LOOK[key]) return null;
    const b = pick(true);
    if (b === "full" && LOOK[key].full) return key + "__full";
    if (b === "lite" && !lookOn(key)) return key + "__lite";
    return null;
}
/** The model to merge into STATIC scenery (a town's parked buses at the depot…): today's model when key loaded its
 *  improved build — parked scenery stays light, only vehicles that move get the improved look (ci/carlook). */
const BASE_T = {};
export const staticOf = key => BASE_T[key] || models[key];
/** Is key's improved build what loaded? (tests / the perf probe) */
export const lookLoaded = key => !!(models[key] && models[key].userData.look);
registerLook({
    sedan: { look: "carlook_sedan", full: "carlook_sedan_full" },
    cop: { look: "carlook_cop", full: "carlook_cop_full" },
    van: { look: "carlook_van", full: "carlook_van_full" },
    truck: { look: "carlook_truck", full: "carlook_truck_full" },
    town_minivan: { look: "carlook_minivan", full: "carlook_minivan_full" },
    // batch (b): the taxis, buses, the ambulance, the sweeper, the sports car, the airport's taxis + shuttles
    rides_taxi: { look: "carlook_taxi", full: "carlook_taxi_full" },
    foot_bus: { look: "carlook_bus", full: "carlook_bus_full" },
    foot_ambulance: { look: "carlook_ambulance", full: "carlook_ambulance_full" },
    roadevents_school_bus: { look: "carlook_schoolbus", full: "carlook_schoolbus_full" },
    town_mw_sweeper: { look: "carlook_sweeper", full: "carlook_sweeper_full" },
    streets_sports: { look: "carlook_sports", full: "carlook_sports_full" },
    airport_taxi: { look: "carlook_airtaxi", full: "carlook_airtaxi_full", lite: false },
    airport_shuttle: { look: "carlook_shuttle", full: "carlook_shuttle_full", lite: false },
    // batch (c): the underworld's road-rager + gang car, the community's Shomrim / Chaverim / Hatzalah, the ice-cream
    // truck (rides), Avigail's car (cameos)
    uw_rager: { look: "carlook_rager", full: "carlook_rager_full" },
    uw_gangcar: { look: "carlook_gangcar", full: "carlook_gangcar_full" },
    community_shomrim: { look: "carlook_shomrim", full: "carlook_shomrim_full" },
    community_chaverim: { look: "carlook_chaverim", full: "carlook_chaverim_full" },
    community_hatzalah: { look: "carlook_hatzalah", full: "carlook_hatzalah_full" },
    journey_icecream: { look: "carlook_icecream", full: "carlook_icecream_full" },
    cameos_avigailCar: { look: "carlook_avigail", full: "carlook_avigail_full" },
});

export const models = {};
const CLIPS = {};
/** A model's animation clips (by model key; [] for the many without). */
export function modelClips(key) { return CLIPS[key] || []; }
const pending = new Map(), ASKED = new Map();      // (key → the download in the air · when it was asked for)
const loader = new GLTFLoader();

/** Map model keys → asset file names (without .glb). */
/** dress(root): the last word on a model before its shaders are compiled · cold: don't compile them ahead (it's here, but probably never drawn) */
const DRESS = new Map(), COLD = new Set();
export function registerModels(map, { preload = false, later = false, dress = null, cold = false } = {}) {
    for (const [k, f] of Object.entries(map)) {
        FILES[k] = f; if (dress) DRESS.set(k, dress); if (cold) COLD.add(k);
        if (preload) PRELOAD.add(k);
        if (preload && later) LATER.set(k, typeof later === "function" ? later : () => true);
    }
}

// 🚪 THE FIRST START ON A SLOW LINE (ci/polish-engine): one thing at a time, in the order she needs it.
//   1. what the title's picture shows → the title comes up
//   2. her street, whole (the town's houses + needAtHome: the people on it, her parked car) → ▶ PLAY waits for this
//      (features/onegame/playgate.js), so she never sees a street with something missing
//   3. the rest of the preloaded ones and everything the features asked for meanwhile: asked for only now, it used to share the line with 1 and 2
// Held back only while she looks at the title: off it, or once she opens anything there but ▶ PLAY, everything goes at once.
// (?test: all at once, as ever, unless it says &firststart=1. A party / friend link: 1 is everything: it doesn't stay on the title.)
const START = { on: false, hold: false, held: new Map(), later: [], home: [], extra: [], settled: true, lost: 0, p: null };
/** More models her street needs before ▶ PLAY starts her there: a feature's own people, props… (keys, or a function that gives them once the graphics level is known) */
export function needAtHome(keys) { START.extra.push(keys); }
/** { on, keys, got, settled, lost } — what ▶ PLAY waits for besides the town itself. */
export function homeModels() { return { on: START.on, keys: START.home, got: START.home.filter(k => models[k]).length, settled: START.settled, lost: START.lost, held: START.held.size, later: START.later }; }
/** Her street's models now, nothing else until they're in (keys: the town's; null = no home start: everything at once). Again after a lost connection. */
export function loadHomeModels(keys) {
    if (!START.on) return null;
    const extra = START.extra.flatMap(k => (typeof k === "function" ? k() : k));
    START.home = keys ? [...new Set([...extra, ...keys])].filter(k => FILES[k]) : [];
    if (START.p && !START.settled) return START.p;
    START.settled = false; START.lost = 0;
    if (!keys) letGo();
    const all = START.home.map(k => ask(k).catch(() => { START.lost++; }));
    return (START.p = Promise.all(all).then(() => { START.settled = true; letGo(); ensureModels(START.later).catch(() => { /* asked for again when they're needed: startModels */ }); }));
}
/** Everything held back may go. */
function letGo() { START.hold = false; for (const go of [...START.held.values()]) go(); }
/** A model wanted NOW: loadOne, and if it was held back it goes at once. */
function ask(key) { const p = loadOne(key), go = START.held.get(key); if (go) go(); return p; }
on("state", e => { if (e.from === "title") letGo(); });

// a hiccup on the line: two more tries before anybody hears of it (a file that isn't there: none)
const RETRY = [700, 2500];
const wait = ms => new Promise(r => { const t = setTimeout(done, ms); function done() { clearTimeout(t); removeEventListener("online", done); r(); } addEventListener("online", done); });
async function fetchModel(file) {
    const url = `assets/${file}.glb`, early = window.__lulu3dFirst && window.__lulu3dFirst[url];      // (index.html asked for the title's while the scripts were unpacked)
    if (early) { delete window.__lulu3dFirst[url]; const b = await early; if (b) { try { return await loader.parseAsync(b, "assets/"); } catch (e) { /* half a file: the usual way */ } } }
    for (let n = 0; ; n++) {
        try { return await loader.loadAsync(far(url)); }
        catch (e) { if (n >= RETRY.length || (e && e.response && e.response.status >= 400 && e.response.status < 500)) throw e; await wait(RETRY[n]); }
    }
}

/** Every registered model key → its asset path (tests: the iOS bundle must hold them all). */
export function modelFiles() {
    const out = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, `assets/${f}.glb`]));
    for (const [k, v] of Object.entries(LOOK)) out[k + "__look"] = `assets/${v.look}.glb`;      // (the improved builds ship too)
    return out;
}

function loadOne(key) {
    if (models[key]) return Promise.resolve(models[key]);
    if (pending.has(key)) { if (!START.hold && START.held.has(key)) START.held.get(key)(); return pending.get(key); }
    const look = lookOn(key) ? LOOK[key].look : null;
    const file = look || FILES[key];
    if (!file) return Promise.reject(new Error(`unknown model "${key}" (registerModels first)`));
    // (an improved build also loads TODAY's model: its stand-in far away + in the shadow pass — lod.js › LOD_BASE)
    const go = () => Promise.all([fetchModel(file), look && FILES[key] ? fetchModel(FILES[key]).then(g => prepare(g.scene), () => null) : null]);
    const held = START.hold && new Promise(r => START.held.set(key, () => { START.held.delete(key); r(); }));
    const p = (held ? held.then(go) : go()).then(([gltf, baseT]) => {
        models[key] = prepare(gltf.scene);
        if (baseT) { models[key].traverse(o => { if (o.isMesh && o.geometry) LOD_BASE.set(o.geometry, baseT); }); BASE_T[key] = baseT; }
        if (look || /__(full|lite)$/.test(key)) models[key].userData.look = true;
        if (gltf.animations && gltf.animations.length) CLIPS[key] = gltf.animations;   // (only the look test's skinned Lulu has any)
        pending.delete(key);
        if (DRESS.has(key)) DRESS.get(key)(models[key]); if (!COLD.has(key)) warmShaders(models[key]);
        return models[key];
    }, e => {
        // (a failed download — offline, a dropped connection — is forgotten, so the next ensureModels tries again
        //  instead of handing back the same failure forever)
        pending.delete(key);
        throw e;
    });
    pending.set(key, p); ASKED.set(key, performance.now());
    return p;
}
/** Of these, when was the oldest one still in the air asked for? (performance.now(); Infinity: none is) — whoever asks for them now gets THAT download, and its end. */
export function oldestAsk(keys) { let t = Infinity; for (const k of keys) if (pending.has(k)) t = Math.min(t, ASKED.get(k)); return t; }

/** three's renderer.compileAsync compiles, then polls every material's program from a setTimeout until it's ready —
 *  and a material DISPOSED meanwhile (a set torn down, a stranger's car leaving) has no program any more: the poll threw
 *  "reading 'isReady'" as an uncaught page error (no .catch can reach a timer). Same work, same promise; a material
 *  whose program is gone simply counts as done. Installed once on the renderer, so every caller gets it (this file's
 *  warmShaders, party's warm-up). */
export function safeCompileAsync(r) {
    if (!r || r.__safeCompileAsync || typeof r.compile !== "function" || !r.properties) return;
    r.__safeCompileAsync = true;
    r.compileAsync = function (scene, camera, targetScene = null) {
        const mats = this.compile(scene, camera, targetScene);
        return new Promise(resolve => {
            const poll = () => {
                for (const m of mats) {
                    let p = null;
                    try { p = this.properties.get(m).currentProgram; } catch (e) { p = null; }
                    if (!p || typeof p.isReady !== "function" || p.isReady()) mats.delete(m);
                }
                if (mats.size) setTimeout(poll, 10); else resolve(scene);
            };
            setTimeout(poll, 10);
        });
    };
}

/** A model that just loaded: get its shaders compiled BEFORE it is first drawn (the first sight of a new car, person
 *  or building used to be a hitch while the GPU built its program mid-frame). A program depends on the scene's lights
 *  and fog, so it is compiled as if the model stood in the driving scene; the browser does it off the main thread
 *  where it can (three's compileAsync). Best effort: a set with its own lights still compiles on first show. */
function warmShaders(root) {
    const r = ctx.renderer;
    if (!r || !r.compile || !ctx.scene || !ctx.camera) return;
    try { r.compile(root, ctx.camera, ctx.scene); } catch (e) { /* best effort */ }          // (the browser builds in the background; core/warm.js finishes them)
}

/** Load models by key (cached). */
export function ensureModels(keys) { return Promise.all(keys.map(loadOne)); }

/** Something else the first picture of HER can't do without (the new Lulu's picture + shapes): a run waits for it, never longer than 12 s, and goes on without it if it fails.
 *  grace: how long (ms) once everything else is here and only this is missing (default: the whole 12 s). */
const WAITS = [];
export const bootWait = (p, grace = 12000) => { let give; const w = Promise.race([p.catch(e => console.error("[models] boot", e)), new Promise(r => { give = r; setTimeout(r, 12000); })]).then(() => { WAITS.splice(WAITS.indexOf(w), 1); }); w.last = () => { if (!w.told) { w.told = true; setTimeout(give, grace); } }; WAITS.push(w); return w; };
const waits = () => { for (const w of WAITS) w.last(); return WAITS; };

/** Boot: load everything registered with preload: true — of it, first what the title's picture shows (THE FIRST START, above). */
export async function loadModels(onProgress) {
    let onward = false; try { onward = /[?&](party|friend)=/.test(location.search) || !!sessionStorage.getItem("luluParty"); } catch (e) { /* no storage */ }
    START.on = !onward && (!ctx.TEST || /[?&]firststart=1\b/.test(location.search));
    START.later = START.on ? [...PRELOAD].filter(k => LATER.has(k) && LATER.get(k)()) : [];
    const keys = [...PRELOAD].filter(k => !START.later.includes(k));
    let done = 0;
    await Promise.all(keys.map(k => loadOne(k).then(() => { done++; if (onProgress) onProgress(done / keys.length); })));
    if (WAITS.length && !START.on) await Promise.all(waits());          // (the title first: then startModels() waits)
    START.hold = START.on;          // (from here until her street is in, what the features ask for waits its turn)
    return models;
}
/** The title is up. It goes on like this until her street is in — or she opens anything but ▶ PLAY: whatever that needs, it needs now. */
export function titleUp() {
    if (START.settled || !START.hold) return letGo();
    const other = e => { if (START.hold && e.target && e.target.closest && e.target.closest("#play")) return; removeEventListener("click", other, true); if (START.hold) letGo(); };
    addEventListener("click", other, true);          // (a controller's ✕ and Enter click the button too: hud.js)
}
/** May a run start? (the few models the title came up without: in) — else the promise to wait for. */
export function startModels() { return START.on && (WAITS.length || START.later.some(k => !models[k])) ? Promise.all([...START.later.map(k => ask(k).catch(() => null)), ...waits()]) : null; }

function prepare(root) {
    root.traverse(o => {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.receiveShadow = true;
        const m = o.material;
        if (m.name === "Glass") {
            m.transparent = true; m.opacity = 0.32; m.depthWrite = false;
            o.castShadow = false;
        } else if (m.name === "GlassTint") {
            m.metalness = 0.3; m.roughness = 0.12;
        } else if (/^Water/.test(m.name)) {
            m.transparent = true; m.opacity = 0.82; o.castShadow = false;
        }
        if (/Headlight|Taillight|LightRed|LightBlue|Window|Neon/.test(m.name)) o.castShadow = false;
        // (a face's eyes / cheeks / mouth are 1–7 cm patches ON the head: their shadow is always inside the head's, and
        //  smaller than a shadow-map texel — 7.4 cm on MEDIUM, 4.5 on HIGH — but each was a draw in the shadow pass:
        //  ~4 per person on screen)
        if (/^(Eye|EyeShine|Cheek|Mouth)$/.test(m.name)) o.castShadow = false;
    });
    aLineSkirts(root);
    openRailings(root);
    // (the library: one template per file, its geometry shared by every copy — kept on purpose, core/kept.js)
    root.traverse(o => { if (o.geometry) keep(o.geometry, "models"); for (const m of [].concat(o.material || [])) { keep(m, "models"); for (const k in m) if (m[k] && m[k].isTexture) keep(m[k], "models"); } });
    return root;
}

// 👗 THE A-LINE (ci/polish1): lib_people's skirt is a two-ring cone made with its radii swapped — 0.30 at the waist,
// 0.18 at the hem — so every townswoman stood in an upside-down bucket. Once per loaded model (before anything is
// cloned, baked for the skinned crowd / the townspeople or drawn rigid on LOW), each such skirt is re-shaped in place
// to a plain A-line: fitted at the waist, a little wider at the hem, the same length, the same vertices and triangles
// (no .glb regenerated). An apron that hung behind the old skirt is brought out to lie over the new one.
const _ALINED = new WeakSet();
/** ✂️ the ring at the knee: in the cloth `o` of a Body and in both its legs. */
function kneeOf(o) {
    const person = o.parent.parent, legs = person ? person.children.filter(c => /^Leg_[LR]/.test(c.name)) : [];
    if (legs.length !== 2) return;
    let low = 1e9; const piv = legs[0].position.y;
    for (const L of legs) L.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); low = Math.min(low, m.geometry.boundingBox.min.y); } });
    const knee = piv + low / 2;                                  // (in the person's frame; low is in the leg's)
    addRing(o.geometry, knee - o.parent.position.y);
    for (const L of legs) L.traverse(m => { if (m.isMesh && !_ALINED.has(m.geometry) && addRing(m.geometry, low / 2)) _ALINED.add(m.geometry); });
}
function aLineSkirts(root) {
    root.traverse(o => {
        if (!o.isMesh || !o.material || !o.parent || !/^Body/.test(o.parent.name || o.name)) return;
        // (a dress: one piece with the top, the generator's A-line — its cloth has its knee already, lib_people.py; her legs get theirs here: ci/glowup6)
        if (o.material.name === "Top") { if (!_ALINED.has(o.geometry)) { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.min.y + o.parent.position.y < 0.6) { _ALINED.add(o.geometry); kneeOf(o); } } return; }
        if (o.material.name !== "Bottom") return;
        const g = o.geometry, P = g.attributes.position, N = g.attributes.normal;
        if (_ALINED.has(g) || !P || P.count > 200) return;
        let lo = 1e9, hi = -1e9, cx = 0, cz = 0;
        for (let i = 0; i < P.count; i++) { const y = P.getY(i); lo = Math.min(lo, y); hi = Math.max(hi, y); cx += P.getX(i); cz += P.getZ(i); }
        cx /= P.count; cz /= P.count;
        let rl = 0, rh = 0;
        for (let i = 0; i < P.count; i++) {
            const y = P.getY(i), d = Math.hypot(P.getX(i) - cx, P.getZ(i) - cz);
            if (y < lo + 1e-3) rl = Math.max(rl, d); else if (y > hi - 1e-3) rh = Math.max(rh, d); else return;   // (two rings only)
        }
        // (ci/polish3: a skirt the generator already makes an A-line — lib_people.py fixed — keeps its shape and still gets
        //  the knee + the apron fit below; only the old swapped cone is re-shaped)
        const aline = hi - lo >= 0.2 && rl >= rh * 1.15;
        if (!aline && (hi - lo < 0.2 || rh < rl * 1.25)) return;      // (neither: leave it be)
        _ALINED.add(g);
        const H = hi - lo;
        let top, hem;
        if (aline) {
            let tz = 0, hz = 0; for (let i = 0; i < P.count; i++) { const z = Math.abs(P.getZ(i) - cz); if (P.getY(i) < lo + 1e-3) hz = Math.max(hz, z); else tz = Math.max(tz, z); }
            top = { x: rh, z: tz }; hem = { x: rl, z: hz };
        } else { top = { x: rl * 1.06, z: rl * 0.88 }; hem = { x: rh * 0.87, z: rh * 0.8 }; }
        const rx = t => hem.x + (top.x - hem.x) * t, rz = t => hem.z + (top.z - hem.z) * t;
        const dx = (top.x - hem.x) / H, dz = (top.z - hem.z) / H;
        if (!aline) for (let i = 0; i < P.count; i++) {
            const x = P.getX(i) - cx, z = P.getZ(i) - cz, d = Math.hypot(x, z), t = (P.getY(i) - lo) / H;
            if (d < 1e-5) continue;
            const ux = x / d, uz = z / d, X = rx(t), Z = rz(t);
            P.setX(i, cx + ux * X); P.setZ(i, cz + uz * Z);
            if (N && Math.abs(N.getY(i)) < 0.9) {      // (the side: the ellipse's normal, now leaning out a little — the caps keep theirs)
                const nx = ux / X, nz = uz / Z, ny = -(ux * ux * dx / X + uz * uz * dz / Z), l = Math.hypot(nx, ny, nz);
                N.setXYZ(i, nx / l, ny / l, nz / l);
            }
        }
        P.needsUpdate = true; if (N) N.needsUpdate = true;
        g.boundingBox = g.boundingSphere = null;
        // ✂️ a KNEE: her legs were two-ring sticks (hip + ankle) and the skirt two rings (waist + hem), so seated the legs
        // could only be one straight line hip → foot and the skirt one slide down it. One more ring in each, at the
        // knee (where skinrig.js › bakeSkin bends them: halfway down the leg, shoe included) — seated the shins hang
        // from it and the skirt lies flat on the lap to it, then falls (+16 + 10 + 10 triangles a woman).
        kneeOf(o);
        // an apron over it (the homes' mother): each height of it at least just in front of the new skirt
        for (const a of o.parent.children) {
            if (!a.isMesh || !a.material || a.material.name !== "Apron" || _ALINED.has(a.geometry)) continue;
            const A = a.geometry.attributes.position, need = new Map();
            for (let i = 0; i < A.count; i++) {
                const y = A.getY(i), t = (y - lo) / H; if (t < 0 || t > 1 || A.getZ(i) < cz) continue;
                const k = Math.round(y * 50), w = cz + rz(t) + 0.008 - A.getZ(i);
                need.set(k, Math.max(need.get(k) ?? 0, w));
            }
            if (!need.size) continue;
            _ALINED.add(a.geometry);
            for (let i = 0; i < A.count; i++) { const w = need.get(Math.round(A.getY(i) * 50)); if (w > 0) A.setZ(i, A.getZ(i) + w); }
            A.needsUpdate = true; a.geometry.boundingBox = a.geometry.boundingSphere = null;
        }
    });
}

/** Find a node by (sanitized) name prefix: "Wheel_FL" matches "Wheel_FL001". */
export function findNodes(root, prefix) {
    const out = [];
    root.traverse(o => { if (o.name && o.name.startsWith(prefix)) out.push(o); });
    // keep only the top-most match of each branch (a Group and its child Meshes share names)
    return out.filter(o => !out.includes(o.parent));
}

const matCache = new Map();
/** Clone a template, recolouring materials by name: {Paint: "#ff0000"}. */
export function cloneWithColors(template, colors) {
    const c = template.clone(true);
    if (!colors) return c;
    c.traverse(o => {
        if (!o.isMesh) return;
        const name = o.material.name;
        const hex = colors[name];
        if (!hex) return;
        const key = o.material.uuid + hex;
        let m = matCache.get(key);
        if (!m) {
            m = o.material.clone();
            m.color.set(hex);
            matCache.set(key, m);
        }
        o.material = m;
    });
    return c;
}

/** Collect each mesh of a template with its transform relative to the template root. */
function partsOf(template) {
    if (template.userData.parts) return template.userData.parts;
    template.updateMatrixWorld(true);
    const inv = template.matrixWorld.clone().invert();
    const parts = [];
    template.traverse(o => {
        if (o.isMesh) parts.push({ geometry: o.geometry, material: o.material, local: inv.clone().multiply(o.matrixWorld), cast: o.castShadow });
    });
    template.userData.parts = parts;
    return parts;
}

const whiteMats = new Map();
/**
 * Instanced copies of a (multi-material) template: one InstancedMesh per part,
 * so a whole forest is a couple of draw calls. `tint` lists material names whose
 * colour varies per instance (set with .color()). `filter(part)` keeps only some parts
 * ({ geometry, material, local, cast }) — merge.js instances the parts it can't bake.
 */
export function instanced(template, count, tint = [], filter = null, { one = false } = {}) {          // (one: its plain-painted parts in one draw — nobody recolours or picks out a part later: core/onedraw.js)
    let parts = filter ? partsOf(template).filter(filter) : partsOf(template); const own = [];
    if (one) { const P = onePaint(parts); parts = P.ones.concat(P.rest); for (const o of P.ones) own.push(o.geometry, o.material); }
    const group = new THREE.Group();
    const meshes = parts.map(p => {
        let mat = p.material;
        const tinted = tint.includes(mat.name);
        if (tinted) {
            let w = whiteMats.get(mat.uuid);
            if (!w) { w = mat.clone(); w.color.set(0xffffff); whiteMats.set(mat.uuid, w); }
            mat = w;
        }
        const im = new THREE.InstancedMesh(p.geometry, mat, count);
        im.castShadow = p.cast;
        im.receiveShadow = true;
        im.userData.local = p.local;
        im.userData.tinted = tinted;
        im.userData.base = p.material.color.clone();
        im.userData.matName = p.material.name;
        group.add(im);
        return im;
    });
    const tmp = new THREE.Matrix4();
    return {
        group,
        set(i, matrix) {
            for (const im of meshes) im.setMatrixAt(i, tmp.multiplyMatrices(matrix, im.userData.local));
        },
        color(i, matName, color) {
            for (const im of meshes) if (im.userData.tinted && im.userData.matName === matName) im.setColorAt(i, color);
        },
        finish() {
            for (const im of meshes) {
                if (im.userData.tinted && !im.instanceColor) for (let i = 0; i < count; i++) im.setColorAt(i, im.userData.base);
                im.instanceMatrix.needsUpdate = true;
                if (im.instanceColor) im.instanceColor.needsUpdate = true;
                im.computeBoundingSphere();
            }
        },
        dispose() { for (const im of meshes) im.dispose(); for (const o of own) o.dispose(); },
    };
}

/** One more ring round a two-ring cylinder / cone (lib_people's legs + skirt), at height y: every side quad becomes two.
 *  The caps are kept. false (and nothing changed) if it isn't one. */
function addRing(g, y) {
    const P = g.attributes.position, N = g.attributes.normal, I = g.index;
    if (!P || !N || !I || P.count > 200 || Object.keys(g.attributes).some(a => a !== "position" && a !== "normal")) return false;
    let lo = 1e9, hi = -1e9, cx = 0, cz = 0;
    for (let i = 0; i < P.count; i++) { lo = Math.min(lo, P.getY(i)); hi = Math.max(hi, P.getY(i)); cx += P.getX(i); cz += P.getZ(i); }
    cx /= P.count; cz /= P.count;
    if (y < lo + 0.01 || y > hi - 0.01) return false;
    const ang = i => Math.atan2(P.getZ(i) - cz, P.getX(i) - cx), side = i => Math.abs(N.getY(i)) < 0.9;
    const bot = [], top = [];
    for (let i = 0; i < P.count; i++) {
        const py = P.getY(i);
        if (py > lo + 1e-3 && py < hi - 1e-3) return false;           // (a third ring already: not a plain cylinder)
        if (side(i)) (py < lo + 1e-3 ? bot : top).push(i);
    }
    if (bot.length < 3 || bot.length !== top.length) return false;
    bot.sort((a, b) => ang(a) - ang(b));
    const near = (a, list) => { let best = list[0], d = 9; for (const b of list) { let e = Math.abs(ang(a) - ang(b)); e = Math.min(e, Math.PI * 2 - e); if (e < d) { d = e; best = b; } } return best; };
    const n = bot.length, k = (y - lo) / (hi - lo), base = P.count;
    const pos = new Float32Array((base + n) * 3), nor = new Float32Array((base + n) * 3);
    pos.set(P.array.subarray(0, base * 3)); nor.set(N.array.subarray(0, base * 3));
    const tp = bot.map(b => near(b, top)), v = new THREE.Vector3();
    bot.forEach((b, j) => {
        const t = tp[j], o = (base + j) * 3;
        for (let c = 0; c < 3; c++) pos[o + c] = P.array[b * 3 + c] + (P.array[t * 3 + c] - P.array[b * 3 + c]) * k;
        v.set(N.getX(b) + (N.getX(t) - N.getX(b)) * k, N.getY(b) + (N.getY(t) - N.getY(b)) * k, N.getZ(b) + (N.getZ(t) - N.getZ(b)) * k).normalize();
        nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z;
    });
    const idx = [];
    for (let f = 0; f < I.count; f += 3) { const a = I.getX(f), b = I.getX(f + 1), c = I.getX(f + 2); if (!(side(a) && side(b) && side(c))) idx.push(a, b, c); }
    const out = (a, b, c) => {     // (wound to face out)
        const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
        const ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az, wx = pos[c * 3] - ax, wy = pos[c * 3 + 1] - ay, wz = pos[c * 3 + 2] - az;
        const nx = uy * wz - uz * wy, nz = ux * wy - uy * wx;
        if (nx * (ax - cx) + nz * (az - cz) >= 0) idx.push(a, b, c); else idx.push(a, c, b);
    };
    for (let j = 0; j < n; j++) {
        const j2 = (j + 1) % n, b0 = bot[j], b1 = bot[j2], m0 = base + j, m1 = base + j2, t0 = tp[j], t1 = tp[j2];
        out(b0, b1, m1); out(b0, m1, m0); out(m0, m1, t1); out(m0, t1, t0);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    g.setIndex(idx);
    g.boundingBox = g.boundingSphere = null;
    return true;
}

// 🛤️ OPEN RAILINGS (ci/polish1): the Midwood rowhouse's stoop railing (assets_midwood.py › build_rowhouse: box "railing",
// material Iron) is a SOLID 0.05 × 1.8 × 0.9 m slab — a black sheet beside every stoop that hid whoever stood at the door.
// Once per loaded model, each such slab in an "Iron" mesh becomes an iron railing in the SAME mesh (no new draw call): a
// top rail, a low rail, two end posts and slim bars ~22 cm apart (+120 triangles a railing). Blender isn't needed.
const _RAILED = new WeakSet();
function openRailings(root) {
    root.traverse(o => {
        if (!o.isMesh || !o.material || Array.isArray(o.material) || o.material.name !== "Iron") return;
        const g = o.geometry, P = g.attributes.position;
        if (_RAILED.has(g) || !P || P.count % 24 || P.count > 24 * 12 || Object.keys(g.attributes).some(a => a !== "position" && a !== "normal")) return;
        const parts = [];
        for (let b = 0; b < P.count; b += 24) {
            let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
            for (let i = b; i < b + 24; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
            const dx = x1 - x0, dz = z1 - z0, H = y1 - y0, L = Math.max(dx, dz), T = Math.min(dx, dz);
            if (T > 0.09 || L < 0.8 || H < 0.5 || H > 1.4) return;              // (not a slab railing: leave the whole mesh be)
            const alongX = dx > dz, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
            const box = (len, h, w, along, y) => { const q = new THREE.BoxGeometry(alongX ? len : w, h, alongX ? w : len); q.deleteAttribute("uv"); q.translate(alongX ? cx + along : cx, y, alongX ? cz : cz + along); parts.push(q); };
            box(L, 0.055, 0.06, 0, y1 - 0.0275);                                  // the top rail
            box(L, 0.04, 0.035, 0, y0 + 0.12);                                    // the low rail
            for (const e of [-1, 1]) box(0.06, H, 0.06, e * (L / 2 - 0.03), y0 + H / 2);   // the end posts
            const n = Math.max(2, Math.round(L / 0.22) - 1);
            for (let k = 1; k <= n; k++) box(0.022, H - 0.06, 0.022, -L / 2 + (L * k) / (n + 1), y0 + (H - 0.06) / 2);   // the bars
        }
        if (!parts.length) return;
        const m = mergeGeometries(parts, false);
        for (const q of parts) q.dispose();
        if (!m) return;
        _RAILED.add(m);
        o.geometry = m;
    });
}
