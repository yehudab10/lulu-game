// core/rehearse.js — ON THE CARD BEFORE IT'S SEEN, A LITTLE A FRAME. Where a picture turns into another one while she looks at it, everything new had its shaders built, its pictures and shapes sent
// inside that one frame, and the game stood still for it: 2–3 s on an iPad (Story Mode's street that turns over: 29 shaders in one frame). Here it's a queue, long before:
//   a shader can't be cut in pieces (50 ms and more on an old tablet), so: one at a time, never two frames in a row, built by the browser beside the game, and asked about only once the browser says it's there
//   a shader is made for what it's drawn INTO (the screen: finished colors; a picture of one's own: plain ones), for a number of lamps, for fog and shadows: ask for it under exactly the conditions it will be used in (V)
//   a phone's driver finishes a shader only at its first real draw into that kind of target: so each is drawn once, three corners of it, into 4 × 4 pixels of the same kind, or one pixel of the screen the frame paints over
// const q = new Rehearsal(function* (q) { yield* q.shaders(list, V); yield* q.textures(list); yield* q.draws(list, V, all); });
//   list: meshes, in the scene or not yet (V.loose: true) · V = SCREEN(scene, cam), or { scene, cam: () => …, target: () => null (the screen) | { type, samples }, under: fn => fn() with the world as it will be then }
//   q.tick() once a frame, before the draw (hook "prerender" / "prerenderView") · q.ready · q.unseen(roots, V): what's visible there and has no shader yet (it came later: leave it out of the picture, and give it to shaders() and draws()) · q.hurry = true: somebody waits for it · q.blind = true: …in the dark: all of them asked for at once, the browser builds them side by side · q.end(): enough. It keeps nothing: what it made belongs to the things themselves
//   a job may also yield by itself: "frame" (enough for this one), "hard" (that was a heavy one: a rest), a number (so many frames), nothing (go on if there's time)
// First used by features/fivemin/otherside.js. Test: fiveflip1–3.
import * as THREE from "three";
import { ctx } from "./ctx.js";
/** ms: of a frame, at most · rest: frames after a heavy one · mb: sent in one frame */
export const PACE = { ms: 2.5, rest: 2, mb: 0.5 };
const NONE = [], nothing = () => { }, drawable = o => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && !!o.material, now = () => performance.now();
/** (shadowOnly: drawn with the shadows' own material, never with this one) */
const mats = (o, V) => (Array.isArray(o.material) ? o.material : [o.material]).filter(m => m && m.visible !== false && !(m.userData.shadowOnly && !(V && V.loose)));
const kind = o => (o.isInstancedMesh ? "i" + (o.instanceColor ? "c" : "") : "") + (o.isSkinnedMesh ? "s" : "") + (o.isBatchedMesh ? "b" : "") + (o.isPoints ? "p" : o.isLine ? "l" : o.isSprite ? "r" : "") + (o.geometry ? Object.keys(o.geometry.attributes).join() + (o.geometry.morphAttributes.position ? "m" : "") : "");
const size = a => (a ? ((a.data ? a.data.array : a.array) || NONE).byteLength || 0 : 0);
/** (the graphics were taken away and came back: everything anew) */
let lost = 0; if (typeof document !== "undefined") document.addEventListener("webglcontextrestored", () => { lost++; }, true);
/** Still part of it? (what has gone meanwhile isn't sent to the card again) · V.loose: it isn't in there yet */
const there = (o, V) => { if (V.loose) return true; for (; o; o = o.parent) if (o === V.scene) return true; return false; };
/** (the same thing drawn into another kind of target is another shader) */
const into = V => { const t = V.target(); return (t ? t.type + "/" + t.samples : "") + (V.lamps ? "+" + V.lamps.length : "") + "|"; };
/** Does the browser build shaders beside the game? (If not, each holds up the frame that asks for it: then rather in the dark, before a scene comes up.) */
export const beside = () => !!ctx.renderer && ctx.renderer.extensions.has("KHR_parallel_shader_compile");
/** Everything under these that can be drawn, what's visible now first. */
export function things(roots) { const a = [], b = [], walk = (o, on) => { on = on && o.visible; if (drawable(o) && o.layers.test(ctx.camera.layers)) (on ? a : b).push(o); for (const c of o.children) walk(c, on); }; for (const r of roots) walk(r, true); return a.concat(b); }

export const SCREEN = (scene, cam = () => ctx.camera, loose = false) => ({ scene, cam, loose, target: () => null, under: fn => fn() });

export class Rehearsal {
    constructor(job) { this.lost = lost; this.used = null; this.job = job(this); this.done = this.hurry = this.blind = this.ready = false; this.rest = this.made = 0; this.most = Infinity; /* (most: so many draws in one frame, if somebody sets it; else as many as there is time for) */ this.asked = new Set(); this.busy = new Set(); this.drawn = new Set(); this.fine = new Map(); this.stage = new THREE.Scene(); this.stage.matrixWorldAutoUpdate = false; this.small = new Map(); this.count = { shaders: 0, draws: 0, textures: 0, worst: 0, frames: 0 }; }
    /** Once a frame, before the picture. */
    tick() {
        if (this.done || !this.job) return; if (this.lost !== lost) { this.lost = lost; this.asked.clear(); this.drawn.clear(); } this.count.frames++; if (this.rest > 0) { this.rest--; return; } const t0 = now(); this.sent = this.made = 0;
        for (;;) {
            let r; try { r = this.job.next(); } catch (e) { console.error("[rehearse]", e); r = { done: true }; } if (r.done) { this.done = this.ready = true; this.job = null; this.free(); break; }
            if (typeof r.value === "number") { this.rest = r.value; break; } if (r.value === "frame") break; if (r.value === "hard" && !this.blind) { this.rest = this.hurry ? 0 : PACE.rest; break; } if (now() - t0 > PACE.ms * (this.blind ? 6 : this.hurry ? 3 : 1) || this.sent > PACE.mb * (this.blind ? 8 : 1) || this.made >= this.most) break;
        }
        this.count.worst = Math.max(this.count.worst, now() - t0);
    }
    /** (nothing of its own stays: what it has prepared belongs to the things themselves) */
    free() { if (this.used) this.one(null, this.used); /* (three.js keeps the list of what it drew last: a whole town, for good) */ this.used = null; for (const t of this.small.values()) t.dispose(); this.small.clear(); this.stage.children = []; this.asked.clear(); this.busy.clear(); this.drawn.clear(); this.fine.clear(); }
    end() { this.done = this.ready = true; const j = this.job; this.job = null; if (j) try { j.return(); } catch (e) { console.error("[rehearse]", e); } this.free(); }      // (a job that has something out clears it away in its own finally)
    /** What's visible under these and has no shader for V yet. Meant for every frame: what has one isn't asked about again. */
    unseen(roots, V) {
        const to = into(V), out = []; let F = this.fine.get(to); if (!F) this.fine.set(to, F = new WeakMap());
        const walk = o => { if (!o.visible) return; if (drawable(o) && F.get(o) !== o.material && o.layers.test(ctx.camera.layers) ) { if (mats(o, V).every(m => { const k = to + m.id + kind(o); return this.asked.has(k) && !this.busy.has(k); })) F.set(o, o.material); else out.push(o); } for (const c of o.children) walk(c); };
        for (const r of roots) walk(r); return out;
    }
    /** Their shaders for V, one after the other: asked for, built, looked at. */
    *shaders(list, V) {
        const r = ctx.renderer, L = r.info.programs, to = into(V), all = []; let i = 0;
        for (const o of list) for (const m of mats(o, V)) {
            const k = to + m.id + kind(o); if (this.asked.has(k)) { if (++i % 150 === 0) yield; continue; } if (!there(o, V)) continue; this.asked.add(k); const one = Array.isArray(o.material) ? Object.create(o, { material: { value: m } }) : o, n = L.length, was = r.getRenderTarget();
            V.under(() => { const t = this.target(V); try { if (t) r.setRenderTarget(t); r.compile({ traverse: f => f(one), traverseVisible(f) { if (V.lamps) V.lamps.forEach(f); } }, V.cam(), V.scene); } finally { r.setRenderTarget(was); } });
            if (L.length > n) { this.ready = false; if (this.blind) { all.push(...L.slice(n)); yield; } else { this.busy.add(k); yield* this.built(L.slice(n)); this.busy.delete(k); } } else yield;
        }
        if (all.length) yield* this.built(all);
    }
    /** (the browser says when: until then nobody asks what would make it wait) */
    *built(P) { for (const p of P) { this.count.shaders++; do yield "frame"; while (p.program && !p.isReady()); if (p.program) { p.getUniforms(); p.getAttributes(); } yield "hard"; } }
    /** Their pictures, one at a time. */
    *textures(list, V) {
        const r = ctx.renderer, send = function* (x) { if (!x || !x.isTexture || x.isRenderTargetTexture || !x.image || x.image.complete === false || r.properties.get(x).__version === x.version || !x.version) return; r.initTexture(x); this.count.textures++; this.sent += (x.image.width * x.image.height * 4 || 0) / 1048576; yield this.blind ? undefined : "frame"; /* (in the dark: as many as there is time for) */ }.bind(this), seen = new Set();
        for (const o of list) for (const m of mats(o, V)) { if (seen.has(m)) continue; seen.add(m); for (const k in m) yield* send(m[k]); if (m.uniforms) for (const k in m.uniforms) yield* send(m.uniforms[k].value); yield; }
    }
    /** Each kind of thing drawn once where nobody sees it. all: every single one, for its shape's sake. */
    *draws(list, V, all = false) {
        const r = ctx.renderer, to = into(V); let i = 0;
        for (const o of list) {
            if (++i % 150 === 0) yield; if (!o.geometry || !o.geometry.attributes.position || o.isInstancedMesh && !o.count) continue; const M = mats(o, V); if (!M.length) continue; let fresh = all, hard = false; for (const m of M) { const k = [to, m.id, m.type, m.side, m.blending, m.transparent, m.depthWrite, kind(o)].join("|"); if (!this.drawn.has(k)) { this.drawn.add(k); fresh = hard = true; } } if (!fresh || !there(o, V)) continue; yield* this.textures([o], V); if (!there(o, V)) continue;
            const n = r.info.memory.geometries; const c = r.info.render.calls; this.one(o, V); this.count.draws++; this.made += r.info.render.calls - c; if (r.info.memory.geometries > n) { const g = o.geometry; let b = size(g.index) + size(o.instanceMatrix) + size(o.instanceColor); for (const k in g.attributes) b += size(g.attributes[k]); this.sent += b / 1048576; } yield hard ? "hard" : undefined;          // (a kind for the first time: the driver may finish its shader now)
        }
    }
    /** What V draws into; for a picture of its own a small one of the same kind. */
    target(V) { const t = V.target(); if (!t) return null; const k = [t.type, t.samples].join(), q = this.small.get(k); if (q) return q; const s = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, type: t.type, samples: t.samples }); this.small.set(k, s); return s; }
    one(o, V) {
        if (!o) { const r = ctx.renderer, t = r.getRenderTarget(), au = r.info.autoReset, s = r.shadowMap.autoUpdate, e = new THREE.WebGLRenderTarget(4, 4); this.stage.children = []; r.info.autoReset = r.shadowMap.autoUpdate = false; try { r.setRenderTarget(e); ctx.rawRender(this.stage, V.cam()); } finally { r.setRenderTarget(t); r.info.autoReset = au; r.shadowMap.autoUpdate = s; e.dispose(); } return; }
        this.used = V; const hooks = o.userData.detail ? [o.onBeforeRender, o.onAfterRender] : null; if (hooks) o.onBeforeRender = o.onAfterRender = nothing;          // (town/detail.js draws only the pieces in view: here maybe none)
        const r = ctx.renderer, S = this.stage, sm = r.shadowMap, g = o.geometry, d = g.drawRange, was = { t: r.getRenderTarget(), au: sm.autoUpdate, nu: sm.needsUpdate, info: r.info.autoReset, clear: r.autoClear, kids: o.children, cull: o.frustumCulled, vis: o.visible, mask: o.layers.mask, n: d.count }, cam = V.cam();
        V.under(() => {
            const L = []; V.scene.traverseVisible(x => { if (x.isLight) L.push(x); }); if (V.lamps) L.push(...V.lamps); S.fog = V.scene.fog; S.environment = V.scene.environment; S.environmentIntensity = V.scene.environmentIntensity; S.environmentRotation = V.scene.environmentRotation; const T = this.target(V), pic = T || (ctx.drawTarget && ctx.drawTarget()) || null, own = T && T.width === 4;
            const lights = L.map(l => [l, l.children]); for (const [l] of lights) l.children = NONE; S.children = [o, ...L]; o.children = NONE; o.visible = true; o.frustumCulled = false; o.layers.mask = cam.layers.mask; if (!o.isBatchedMesh) d.count = Math.min(d.count, 3);
            let sc = null; r.info.autoReset = sm.autoUpdate = sm.needsUpdate = r.autoClear = false;
            try {
                r.setRenderTarget(pic); if (!own) { if (pic) { sc = [pic.scissorTest, pic.scissor.clone()]; pic.scissorTest = true; pic.scissor.set(0, 0, 1, 1); r.setRenderTarget(pic); } else { sc = [r.getScissorTest(), r.getScissor(new THREE.Vector4())]; r.setScissorTest(true); r.setScissor(0, 0, 1, 1); } }
                ctx.rawRender(S, cam);
            } finally {
                if (sc) { if (pic) { pic.scissorTest = sc[0]; pic.scissor.copy(sc[1]); } else { r.setScissorTest(sc[0]); r.setScissor(sc[1]); } } r.setRenderTarget(was.t); r.info.autoReset = was.info; sm.autoUpdate = was.au; sm.needsUpdate = was.nu; r.autoClear = was.clear;
                S.children = []; for (const [l, c] of lights) l.children = c; o.children = was.kids; o.visible = was.vis; o.frustumCulled = was.cull; o.layers.mask = was.mask; d.count = was.n; if (hooks) [o.onBeforeRender, o.onAfterRender] = hooks;
            }
        });
    }
}
