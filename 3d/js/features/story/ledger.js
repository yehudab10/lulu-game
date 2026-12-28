// features/story/ledger.js — 🧾 WHAT A MAP PUT ON THE GRAPHICS CARD, AND THAT ALL OF IT IS GONE AFTER. three.js listens for "dispose" on every shape, texture, material and
// target it uploads: that list IS what the card holds. At the end of a map everything on it is freed, wherever somebody kept it; what the map forgot to
// free by itself is counted as `swept` (a test shouts), and what is still there after that is a real leak (`left`), and the page starts over by itself.
import * as THREE from "three";
const MB = 1048576, UP = new Map();       // thing → { map, kb }
let who = "page";
const kind = x => x.isBufferGeometry ? "geo" : x.isTexture ? "tex" : x.isMaterial ? "mat" : x.isRenderTarget ? "target" : x.isInstancedMesh ? "inst" : null;
function bytes(x) {
    if (x.isBufferGeometry) { let n = x.index ? x.index.array.byteLength : 0; for (const k in x.attributes) { const a = x.attributes[k]; n += (a.data ? a.data.array : a.array).byteLength; } return n; }
    if (x.isInstancedMesh) return x.instanceMatrix.array.byteLength + (x.instanceColor ? x.instanceColor.array.byteLength : 0);
    if (x.isRenderTarget) return x.width * x.height * (x.texture && x.texture.format === THREE.RedFormat ? 1 : 4) * Math.max(1, x.samples) + (x.depthBuffer && !x.depthTexture ? x.width * x.height * 4 : 0);          /* (a depth picture of its own is counted as one) */
    if (!x.isTexture) return 0; if (x.isCompressedTexture) return x.mipmaps.reduce((a, m) => a + m.data.byteLength, 0);
    const im = [].concat(x.image || [])[0] || {}, f = x.format === THREE.RedFormat ? 1 : x.isDepthTexture && x.type === THREE.UnsignedShortType ? 2 : x.type === THREE.HalfFloatType ? 8 : x.type === THREE.FloatType ? 16 : 4; return (im.width || 0) * (im.height || 0) * f * (x.generateMipmaps ? 1.333 : 1) * (x.isCubeTexture ? 6 : 1);
}
// (three.js keeps two materials of its own for shadows, one set for the page)
const own = x => (x.isMeshDepthMaterial || x.isMeshDistanceMaterial) && !x.name;
const E = THREE.EventDispatcher.prototype, add = E.addEventListener, fire = E.dispatchEvent;
E.addEventListener = function (type) { if (type === "dispose" && kind(this) && !UP.has(this)) UP.set(this, { map: own(this) ? "page" : who, b: bytes(this) }); return add.apply(this, arguments); };
E.dispatchEvent = function (e) { if (e && e.type === "dispose") UP.delete(this); return fire.apply(this, arguments); };

export const ledger = {
    /** Whose it is from now on. */
    open(map) { who = map; },
    /** MB on the card now: { tex, geo, n } (of one map, or of all). */
    sum(map) { const o = { tex: 0, geo: 0, n: 0 }; for (const [x, r] of UP) { if (map && r.map !== map) continue; o.n++; o[x.isTexture || x.isRenderTarget ? "tex" : "geo"] += r.b / MB; } o.tex = +o.tex.toFixed(2); o.geo = +o.geo.toFixed(2); return o; },
    /** Free one thing and the picture behind it (a decoded picture is memory of its own, and nobody else lets go of it). */
    free(x) { if (!x || !kind(x)) return; const im = x.isTexture && [].concat(x.image || []); x.dispose(); UP.delete(x); if (im) for (const i of im) { if (i && i.close) i.close(); else if (i && i.getContext) i.width = i.height = 0; } },
    /** The end of a map: free everything of it → { swept: ["tex …"], left: n }. */
    close(map) {
        const swept = []; for (const [x, r] of [...UP]) if (r.map === map) { const k = kind(x); if (k !== "target" || !x.texture || UP.has(x)) swept.push(`${k} ${x.name || x.type || ""}`.trim()); ledger.free(x); }
        let left = 0; for (const r of UP.values()) if (r.map === map) left++; who = "page"; return { swept, left };
    },
};
/** Everything drawn under `root` that nothing in `others` draws too. */
export function freeUnder(root, others = []) {
    const see = (r, S) => r.traverse(o => { if (o.geometry) S.add(o.geometry); if (o.isInstancedMesh) S.add(o); if (o.skeleton) S.add(o.skeleton); if (o.isLight && o.shadow && o.shadow.map) S.add(o.shadow.map);
        for (const m of [].concat(o.material || [], o.customDepthMaterial || [])) { S.add(m); for (const k in m) if (m[k] && m[k].isTexture) S.add(m[k]); for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture) S.add(v); } } });
    const mine = new Set(), theirs = new Set(); see(root, mine); for (const o of others) if (o && o !== root) see(o, theirs); root.removeFromParent();
    for (const x of mine) if (!theirs.has(x)) { if (kind(x)) ledger.free(x); else if (x.dispose) x.dispose(); }
}
