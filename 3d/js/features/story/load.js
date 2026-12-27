// features/story/load.js — A MAP IN PIECES. A piece = a street, a room: its files, what is built from them, its walls and its named spots. The next one comes while she's busy with this one:
// fetched, opened and built a few ms a frame, its pictures sent one a frame, its shaders built beside the game and each thing drawn once in one hidden pixel (a driver finishes a shader
// only at its first draw: the freeze at the first drive), so the door opens on something that is ready. Never two maps: features/story/stage.js frees the old one first.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { freeUnder } from "./ledger.js";
const SLICE = 5, nap = () => new Promise(r => (nap.q.push(r)));      // (ms a frame · until the next frame)
nap.q = [];
export const frameNaps = () => { const q = nap.q; nap.q = []; for (const r of q) r(); };
const BASE = new URL("../../../assets/story/", import.meta.url).href;
async function get(url, alive) { for (let n = 0; ; n++) { try { const r = await fetch(url); if (!r.ok) throw Object.assign(new Error(`${r.status} ${url}`), { gone: r.status === 404 }); return await r.arrayBuffer(); } catch (e) { if (n >= 3 || e.gone || !alive()) throw e; await new Promise(r => setTimeout(r, 700 * 2 ** n)); } } }

/** The sounds of a scene: `sounds: ["straw-1", …]` → assets/story/<folder>/sound/<name>.mp3. A missing one is the built-in one, or silence. */
export const fetchSound = (folder, name) => fetch(`${BASE}${folder}/sound/${name}.mp3`).then(r => r.ok ? r.arrayBuffer() : null, () => null);
/** The voices of a scene: `voice: true` → assets/story/<folder>/voice/<scene>.mp3 and .json. Never waited for longer than a moment, never missed. */
export async function fetchVoice(folder, name, alive) { try { const at = `${BASE}${folder}/voice/${name}`, [ab, map] = await Promise.all([fetch(at + ".mp3").then(r => r.ok ? r.arrayBuffer() : null), fetch(at + ".json").then(r => r.ok ? r.json() : null)]); return alive() && ab && map ? [ab, map] : null; } catch (e) { return null; } }

export function makeLoader({ renderer, scene, camera, chapter, sound }) {
    const pieces = new Map(), making = new Set(), gl = new GLTFLoader(), stats = { worst: 0, bytes: 0, log: [] }; let dead = false; const alive = () => !dead;
    /** (she left while it was coming, or a file is gone: what was up already goes again) */
    async function build(id) { const P = { id, root: new THREE.Group(), solids: [], spots: {}, things: {}, ready: false }; making.add(P); try { return await make(id, P); } catch (e) { freeUnder(P.root); throw e; } finally { making.delete(P); } }
    async function make(id, P) {
        const def = chapter.pieces[id]; if (!def) throw new Error(`no piece "${id}" in ${chapter.id}`); P.root.name = id; P.root.visible = false; let t0 = performance.now(); const tick = async () => { const ms = performance.now() - t0; if (ms > stats.worst) stats.worst = ms; await nap(); if (dead) throw new Error("gone"); t0 = performance.now(); };
        const models = P.models = {}; for (const f of def.files || []) { const ab = await get(BASE + chapter.folder + "/" + f, alive); if (dead) throw new Error("gone"); stats.bytes += ab.byteLength; await tick(); if (/\.(mp3|ogg|wav|m4a)$/.test(f)) await sound.decode(f, ab); else if (/\.json$/.test(f)) models[f.split("/").pop().replace(/\.\w+$/, "")] = { json: JSON.parse(new TextDecoder().decode(ab)) }; else { const g = await gl.parseAsync(ab, new URL("./", BASE + chapter.folder + "/" + f).href); models[f.split("/").pop().replace(/\.\w+$/, "")] = Object.assign(g.scene, { animations: g.animations }); } await tick(); }
        const it = def.build({ THREE, piece: P, models, low: !renderer.shadowMap.enabled }); if (it && it.next) for (;;) { const r = it.next(); if (r.done) { Object.assign(P, r.value || {}); break; } if (performance.now() - t0 > SLICE) await tick(); } else Object.assign(P, it || {});
        if (def.spots) Object.assign(P.spots, def.spots); if (def.solids) P.solids.push(...def.solids); scene.add(P.root); await tick();
        // what it is painted with: asked for now, drawn later
        P.root.visible = true; P.root.updateMatrixWorld(true); let mats; try { mats = renderer.compile(P.root, camera, scene); } finally { P.root.visible = false; }
        for (const until = performance.now() + 6000; performance.now() < until && [...mats].some(m => { const p = renderer.properties.get(m).currentProgram; return p && !p.isReady(); });) await tick(); await tick();
        const tex = new Set(), draws = []; P.root.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) draws.push(o); for (const m of [].concat(o.material || [])) for (const k in m) if (m[k] && m[k].isTexture) tex.add(m[k]); });
        for (const x of tex) { renderer.initTexture(x); await tick(); } while (draws.length) { one(P.root, draws.splice(0, 6)); await tick(); }
        P.ready = true; return P;
    }
    /** These few things, once, in a corner of one pixel the real picture paints over in the same frame. */
    function one(root, some) {
        const keep = [], S = renderer.shadowMap, was = S.autoUpdate, sz = renderer.getSize(new THREE.Vector2()), hid = scene.children.filter(c => c !== root && !c.isLight && c.visible); for (const c of hid) c.visible = false; root.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) { keep.push([o, o.layers.mask, o.frustumCulled]); if (some.includes(o)) o.frustumCulled = false; else o.layers.mask = 0; } });
        root.visible = true; S.autoUpdate = false; renderer.setViewport(0, 0, 1, 1); renderer.setScissor(0, 0, 1, 1); renderer.setScissorTest(true);
        try { renderer.render(scene, camera); } finally { renderer.setScissorTest(false); renderer.setViewport(0, 0, sz.x, sz.y); renderer.setScissor(0, 0, sz.x, sz.y); S.autoUpdate = was; root.visible = false; for (const [o, m, f] of keep) { o.layers.mask = m; o.frustumCulled = f; } for (const c of hid) c.visible = true; }
    }
    /** A piece goes: what stands of it, and the models it was made from (people are copies of theirs). */
    const drop = (P, others = []) => { if (P.dispose) P.dispose(); freeUnder(P.root, others); for (const k in P.models || {}) if (P.models[k].isObject3D) freeUnder(P.models[k], others); };
    return {
        stats, pieces,
        /** Everybody and everything is in its place, still in the dark: what is new gets its shaders and is drawn once before she sees it. */
        async settle() { const mats = renderer.compile(scene, camera); for (const until = performance.now() + 4000; performance.now() < until && [...mats].some(m => { const p = renderer.properties.get(m).currentProgram; return p && !p.isReady(); });) await nap(); if (!dead) renderer.render(scene, camera); await nap(); },
        /** Start on it (or go on): resolves when it's ready to be seen. Asked for in turn, so what she needs first comes first. */
        want(id) { let e = pieces.get(id); if (!e) { const before = [...pieces.values()].map(x => x.p.catch(() => { })); e = { at: performance.now(), piece: null }; e.p = Promise.all(before).then(() => build(id)).then(P => { e.piece = P; stats.log.push([id, Math.round(performance.now() - e.at)]); return P; }); e.p.catch(() => { if (pieces.get(id) === e) pieces.delete(id); }); pieces.set(id, e); } return e.p; },
        has: id => !!(pieces.get(id) && pieces.get(id).piece),
        /** Show these, let go of everything that is neither shown nor on its way. */
        show(ids, keep = []) { for (const [id, e] of [...pieces]) { if (e.piece) e.piece.root.visible = ids.includes(id); if (!ids.includes(id) && !keep.includes(id) && e.piece) { pieces.delete(id); drop(e.piece, [...pieces.values()].map(x => x.piece && x.piece.root)); } } },
        end() { dead = true; for (const e of pieces.values()) if (e.piece) drop(e.piece); for (const P of making) freeUnder(P.root); pieces.clear(); frameNaps(); },
    };
}
