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
import { ctx } from "./core/ctx.js";
import { LOD_BASE } from "./lod.js";

const FILES = {};
const PRELOAD = new Set();

// The core set — always loaded at boot.
registerModels({
    lulu: "lulu_car", sedan: "sedan", cop: "cop_car", van: "van", truck: "truck",
    treeRound: "tree_round", treePine: "tree_pine", bush: "bush", house: "house",
    luluPerson: "lulu_person", dinaPerson: "dina_person",
}, { preload: true });
// The recurring cast + townsfolk (lazy: await ensureModels([...]) before spawning).
registerModels({
    npcWoman: "npc_woman", npcMan: "npc_man", npcKid: "npc_kid",
    avigailPerson: "avigail_person", heshyPerson: "heshy_person", imaPerson: "ima_person",
    copPerson: "cop_person", hillelPerson: "hillel_person",
});
// Used by the journey's first stop.
registerModels({ bubbeHouse: "bubbe_house", bubbe: "bubbe" }, { preload: true });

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
const pending = new Map();
const loader = new GLTFLoader();

/** Map model keys → asset file names (without .glb). */
export function registerModels(map, { preload = false } = {}) {
    for (const [k, f] of Object.entries(map)) {
        FILES[k] = f;
        if (preload) PRELOAD.add(k);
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
    if (pending.has(key)) return pending.get(key);
    const look = lookOn(key) ? LOOK[key].look : null;
    const file = look || FILES[key];
    if (!file) return Promise.reject(new Error(`unknown model "${key}" (registerModels first)`));
    // (an improved build also loads TODAY's model: its stand-in far away + in the shadow pass — lod.js › LOD_BASE)
    const base = look && FILES[key] ? loader.loadAsync(`assets/${FILES[key]}.glb`).then(g => prepare(g.scene), () => null) : Promise.resolve(null);
    const p = Promise.all([loader.loadAsync(`assets/${file}.glb`), base]).then(([gltf, baseT]) => {
        models[key] = prepare(gltf.scene);
        if (baseT) { models[key].traverse(o => { if (o.isMesh && o.geometry) LOD_BASE.set(o.geometry, baseT); }); BASE_T[key] = baseT; }
        if (look || /__(full|lite)$/.test(key)) models[key].userData.look = true;
        if (gltf.animations && gltf.animations.length) CLIPS[key] = gltf.animations;   // (only the look test's skinned Lulu has any)
        pending.delete(key);
        warmShaders(models[key]);
        return models[key];
    }, e => {
        // (a failed download — offline, a dropped connection — is forgotten, so the next ensureModels tries again
        //  instead of handing back the same failure forever)
        pending.delete(key);
        throw e;
    });
    pending.set(key, p);
    return p;
}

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
    if (!r || !r.compileAsync || !ctx.scene || !ctx.camera) return;
    safeCompileAsync(r);
    try { r.compileAsync(root, ctx.camera, ctx.scene).catch(() => { /* best effort */ }); } catch (e) { /* best effort */ }
}

/** Load models by key (cached). */
export function ensureModels(keys) { return Promise.all(keys.map(loadOne)); }

/** Boot: load everything registered with preload: true. */
export async function loadModels(onProgress) {
    const keys = [...PRELOAD];
    let done = 0;
    await Promise.all(keys.map(k => loadOne(k).then(() => { done++; if (onProgress) onProgress(done / keys.length); })));
    return models;
}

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
    return root;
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
export function instanced(template, count, tint = [], filter = null) {
    const parts = filter ? partsOf(template).filter(filter) : partsOf(template);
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
        dispose() { for (const im of meshes) im.dispose(); },
    };
}
