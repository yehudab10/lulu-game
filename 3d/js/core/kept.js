// core/kept.js — KEPT ON PURPOSE. A geometry / texture / material that stays on the graphics card after it left the
// scene is a leak, unless a cache keeps it for the next use. Such a cache says so here, by name, and has a ceiling:
//
//     keep(geo, "people")      // from now on it counts as that cache's, not as a leak
//     keep(geo, null)          // in use again / handed over: it no longer does
//
// Read by the leak tests (scripts/lib/leakprobe.js, where each name's ceiling is checked); it changes nothing in the
// game. A WeakMap rather than userData: BufferGeometry.clone() / copy() share userData, so every copy made from a kept
// model would have passed as kept too.
// …and freeTree(group): what a feature built for one visit (a town's boards, a stop, a lot's course) goes for good.
import { ctx } from "./ctx.js";

const KEPT = new WeakMap();
export function keep(x, name) { if (x) { if (name) KEPT.set(x, name); else KEPT.delete(x); } return x; }
export const keptAs = x => KEPT.get(x) || null;

// A material's program (its compiled shader) goes with the last material that uses it, and the next one like it would be
// compiled again: a hitch the next time she drives into town. So the last user of a program is set aside instead, empty
// (its textures are gone): at most one a program, ~150 in the whole game.
const LAST = new Set();
/** Dispose a material nobody will use again, without ever losing a compiled shader. Its textures are the caller's. */
export function freeMaterial(m) {
    if (!m || KEPT.has(m)) return;
    const P = ctx.renderer && ctx.renderer.properties && ctx.renderer.properties.get(m).programs;
    if (P) for (const p of P.values()) if (p.usedTimes <= 1) { for (const k in m) if (m[k] && m[k].isTexture) m[k] = null; LAST.add(keep(m, "programs")); return; }
    m.dispose();
}
// …and for everything else that disposes a material (a room's set when she walks out: 10–13 shaders gone, the same ones compiled again
// at every visit, 150–500 ms at the door each time): the game itself counts as one more user of every compiled shader, so it
// stays when its last material goes (ci/polish-engine). ≤ IDLE_MAX that nobody uses wait for the next time; the longest idle goes.
export const SHADERS = { on: !(typeof location !== "undefined" && /[?&]keepshaders=0\b/.test(location.search)), idleMax: 160, idle: 0, dropped: 0 };
/** Programs made since the last look (core/warm.js finishes them ahead of their first use). */
export const NEWP = [];
const HELD = new WeakMap();        // program → the frame it went idle (0 = in use)
let tick = 0;
/** Once a frame, after the draw: hold what's new, let the longest idle go over the ceiling. */
export function holdShaders(renderer) {
    const list = renderer.info.programs; if (!list) return;
    if (!SHADERS.on) { for (const p of list) if (!HELD.has(p)) { HELD.set(p, -1); NEWP.push(p); } return; }
    tick++; let idle = 0;
    for (const p of list) {
        const at = HELD.get(p);
        // (a ShaderMaterial's own program is filed under a number three.js gives out anew each time: it would never be found again)
        if (at === undefined) { NEWP.push(p); if (/^\d/.test(p.cacheKey)) HELD.set(p, -1); else { p.usedTimes++; HELD.set(p, 0); } }
        else if (at >= 0) { if (p.usedTimes > 1) { if (at) HELD.set(p, 0); } else { idle++; if (!at) HELD.set(p, tick); } }
    }
    SHADERS.idle = idle; upTo(list, SHADERS.idleMax);
}
/** Of those nobody uses, the longest idle go until only so many are left */
function upTo(list, most) {
    while (SHADERS.idle > most) {
        let old = null; for (const p of list) { const at = HELD.get(p); if (at > 0 && p.usedTimes === 1 && (!old || at < HELD.get(old))) old = p; }
        if (!old) break;
        HELD.delete(old); old.usedTimes = 0; list.splice(list.indexOf(old), 1); old.destroy(); SHADERS.dropped++; SHADERS.idle--;
    }
}
/** A STORY never goes back into a scene that's over (the open world goes back through the same door): what was compiled for those goes, except the `most` used last, which the next scene often has too.
 *  Only where nobody sees it: in the dark between two scenes (athome/chapter.js, fivemin/index.js). → how many went */
export function lighten(renderer, most = 40) { const list = renderer && renderer.info.programs; if (!list || !SHADERS.on) return 0; holdShaders(renderer); const was = SHADERS.dropped; upTo(list, most); return SHADERS.dropped - was; }
/** Take `root` out of the scene and free every geometry, instance buffer, material and texture under it — except what a
 *  cache keeps (keep() above: the model library, a feature's shared kit marked "shared", a mesh with userData.shared). */
export function freeTree(root) {
    if (!root) return;
    root.removeFromParent();
    const seen = new Set(), tex = new Set(), mats = new Set();
    root.traverse(o => {
        if (o.userData.shared) return;
        if (o.geometry && !KEPT.has(o.geometry) && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
        for (const m of [].concat(o.material || [])) if (!KEPT.has(m)) mats.add(m);
        if (o.isInstancedMesh) o.dispose();
    });
    for (const m of mats) for (const k in m) if (m[k] && m[k].isTexture && !KEPT.has(m[k])) tex.add(m[k]);
    for (const m of mats) freeMaterial(m);
    for (const x of tex) x.dispose();
}

/** Pictures painted by key (a billboard's message, a neon sign) and shared by whoever shows them: the ones in use stay, the
 *  last `idle` that nobody shows wait for the next time, older ones are freed and painted again if they come back.
 *      const bills = pictures("billboards", 3);
 *      const mat = bills.use(msg, () => new MeshStandardMaterial({ map: … }), chunk);     // released with the chunk (its own()) */
export function pictures(name, idle) {
    const map = new Map();          // key → { x, users } (insertion order = how lately it went idle)
    const mark = (x, n) => { keep(x, n); if (x.map) keep(x.map, n); };
    const free = x => { const t = x.isTexture ? x : x.map; if (x.isMaterial) freeMaterial(x); if (t) t.dispose(); };
    return {
        map,
        use(key, make, owner) {
            let e = map.get(key);
            if (!e) map.set(key, e = { x: make(), users: 0 });
            e.users++; mark(e.x, null);
            let done = false;
            owner.own({ dispose() {
                if (done) return;
                done = true;
                if (--e.users > 0) return;
                mark(e.x, name); map.delete(key); map.set(key, e);
                let n = 0; for (const v of map.values()) if (!v.users) n++;
                for (const [k, v] of map) { if (n <= idle) break; if (v.users) continue; map.delete(k); mark(v.x, null); free(v.x); n--; }
            } });
            return e.x;
        },
    };
}
