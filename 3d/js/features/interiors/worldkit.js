// features/interiors/worldkit.js — 💡 THE WORLD'S SHADERS, ASKED FOR WHILE THE TITLE STANDS THERE (ci/ipad-smooth).
//
// ▶ PLAY puts her street, its shops and its crowd up at once, and their ~30 shaders were asked for in that very frame, which then stood and waited
// for them. The same at Coney Island when the train came in. core/warm.js can only ask for what is already there; this asks ahead, from a list
// (worldlist.js: found by scripts/worldkit.js) and from the features themselves (core/ahead.js › needs), one every other frame: `play` on the title,
// `coney` from the train on. The browser builds them beside the game; then each is drawn once where nobody sees it (core/rehearse.js: a phone's driver
// finishes a shader only at its first draw), core/kept.js keeps them. ▶ PLAY waits for nothing: what isn't there by then is made as before. ?worldkit=0 = off. Test: scripts/tests3d/worldkit.js.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { TC } from "../../core/testclock.js";
import { holdShaders, keep } from "../../core/kept.js";
import { NEEDS, rehearse, worldView, drawAll, shadowDraws, oneOfEach } from "../../core/ahead.js";
import { onePaint } from "../../core/onedraw.js";
import { twin } from "./roomkit.js";
import { WORLDLIST } from "./worldlist.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("worldkit");
export const WORLD = { on: Q !== "0" && (!TC.on || Q === "1"), made: 0, drawn: 0, of: 0, ms: 0, asked: [], over: [] };
// (a parked car's wheels, the works' things: many paints in one mesh, core/onedraw.js)
NEEDS.play.push(() => { const p = () => ({ geometry: new THREE.BoxGeometry(), material: new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), local: new THREE.Matrix4(), cast: false }), l = [p(), p()], q = onePaint(l).ones[0]; for (const x of l) { x.geometry.dispose(); x.material.dispose(); } return q && new THREE.Mesh(q.geometry, q.material); });
/** Ask for a place's shaders, from now on (once a session). */
export function worldAhead(name) {
    if (!WORLD.on || WORLD.asked.includes(name) || !(WORLDLIST[name] || NEEDS[name])) return; WORLD.asked.push(name);
    // (a function: a feature's own, its mesh and its material stay as they are · { t: … }: a twin, gone again)
    const L = [...NEEDS[name] || [], ...(WORLDLIST[name] || [])]; go(name, name, L);
}
function go(key, name, L) {
    WORLD.of += L.length;
    rehearse("shaders:" + key, function* (q) {
        const V = worldView(), all = [];
        for (const s of L) { const t = performance.now(), mine = typeof s === "function"; try { const o = mine ? s() : twin(s); if (o) { all.push([o, mine]); ask(o); } } catch (e) { console.warn("[worldkit]", e); } WORLD.made++; WORLD.ms = Math.max(WORLD.ms, performance.now() - t); yield 1; }
        for (const [o, mine] of all) {
            const P = ctx.renderer.properties.get(o.material).programs; if (P) for (const p of P.values()) while (p.program && !p.isReady()) yield "frame";
            yield* drawAll(q, [o], V); WORLD.drawn++;
            // (one that doesn't stand in the world was made for this: its shape goes; a shader of a feature's own stays only as long as somebody has a material with it)
            if (mine && !o.parent) { o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.userData.once) { o.material.dispose(); for (const t of o.userData.once) if (t) t.dispose(); } else if (o.material.isShaderMaterial) { STAY.add(keep(o.material, "ahead")); for (const u of Object.values(o.material.uniforms)) if (u.value && u.value.isTexture) keep(u.value, "ahead"); } }
            if (!mine) { o.geometry.dispose(); o.material.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.skeleton) o.skeleton.dispose(); }
        }
        if (key === "play") yield* shadowDraws(q);
        if (key === name) WORLD.over.push(name);
    }, true);
}
const STAY = new Set(); let late = 0; on("ahead:needs", e => { if (WORLD.asked.includes(e.moment)) go(e.moment + ++late, e.moment, [e.make]); });
// (…and when all that is over, and her street too: what stands in the world by then without having been in a picture — her garage, the meters, a crowd nobody is in yet)
const HAD = new Set(); on("ahead:idle", e => {
    if (!WORLD.on || ctx.state !== "title" || e.last === "standing") return;
    rehearse("standing", function* (q) { for (let i = 0; i < 20; i++) yield "frame"; yield* drawAll(q, oneOfEach(ctx.scene, HAD), worldView()); WORLD.scene = (WORLD.scene || 0) + 1; });
});
function ask(o) {
    const r = ctx.renderer, was = r.getRenderTarget(); r.setRenderTarget(ctx.drawTarget ? ctx.drawTarget() : null);
    try { r.compile({ traverse(cb) { cb(o); }, traverseVisible() { } }, ctx.camera, ctx.scene); holdShaders(r); }          // (held before its material goes)
    finally { r.setRenderTarget(was); }
}
on("state", () => { if (ctx.state === "title") worldAhead("play"); });
