// core/shadowread.js — 🌘 THE SUN'S SHADOW IS READ BY THE CHIP (ci/gfx-shadow). three r170 keeps a shadow picture as packed colors and softens it by hand: 16 reads and as many
// comparisons for every pixel in the sun, by far the dearest thing in a MEDIUM or HIGH frame. A phone's chip reads a DEPTH picture softly by itself, four spots in one read.
// Here the same shadow pass, drawn by the same casters, lands in a depth picture and is read four times: the same shadows in the same places, about a fifth less work a frame
// (three does it this way too since r182). Nothing else knows: `light.shadow.map` still has a `.texture`, a size and a dispose().
//   readShadows(renderer)      app.js, once, before anything is drawn · SHADOWREAD.on = what is in use · ?shadow=old = three's own way
// Directional lights only (the sun, a room's key light). Spot and point lights keep their own pictures. Test: shadowread.
import * as THREE from "three";
import { roundShadows } from "./shadowpass.js";

const OLD = typeof location !== "undefined" && new URLSearchParams(location.search).get("shadow") === "old";
export const SHADOWREAD = { on: false, made: 0 };

const DECL = "uniform sampler2D directionalShadowMap[", FN = "float getShadow( sampler2D shadowMap";
// The old filter (PCFSoft) weighs 4 × 4 texels: (1 − f), 1, 1, f each way, over 3 (f = how far we are between two of them). A soft read between two neighbours gives any two weights at
// once, so four reads, each at the right spot between its four texels, give the very same sum. (`k` = shadow.intensity)
const READ = `float getShadow( highp sampler2DShadow m, vec2 size, float k, float bias, float radius, vec4 q ) {
		q.xyz /= q.w; q.z += bias;
		if ( q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || q.z > 1.0 ) return 1.0;
		vec2 p = q.xy * size - 0.5, f = fract( p ), b = floor( p ) + 0.5, wa = 2.0 - f, wb = 1.0 + f, a = ( b - 1.0 + 1.0 / wa ) / size, c = ( b + 1.0 + f / wb ) / size;
		float s = wa.x * wa.y * texture( m, vec3( a, q.z ) ) + wb.x * wa.y * texture( m, vec3( c.x, a.y, q.z ) ) + wa.x * wb.y * texture( m, vec3( a.x, c.y, q.z ) ) + wb.x * wb.y * texture( m, vec3( c, q.z ) );
		return mix( 1.0, s / 9.0, k );
	}
	`;
/** three's text with the directional lights' part changed, or null when it isn't the text we know (another version of three: then nothing is changed). */
export function patched(text) {
    return text.split(DECL).length === 2 && text.split(FN).length === 2 ? text.replace(DECL, "uniform highp sampler2DShadow directionalShadowMap[").replace(FN, READ + FN) : null;
}
// (before any shader is built: this file is imported by app.js)
const text = OLD ? null : patched(THREE.ShaderChunk.shadowmap_pars_fragment);
if (text) { THREE.ShaderChunk.shadowmap_pars_fragment = text; SHADOWREAD.on = true; }

/** What `light.shadow.map` is between two shadow passes: the depth picture where everybody looks for the color one. `rt` is what three draws into. */
class DepthView {
    constructor(w, h) {
        const d = depth(w, h); d.minFilter = d.magFilter = THREE.LinearFilter; d.name = "sunShadow";
        this.rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
        this.rt.depthTexture = d; this.texture = d; this.width = w; this.height = h; SHADOWREAD.made++;
    }
    dispose() { if (!this.rt) return; this.rt.dispose(); this.texture.dispose(); this.rt = null; SHADOWREAD.made--; }
}

const depth = (w, h) => Object.assign(new THREE.DepthTexture(w, h, THREE.UnsignedIntType), { compareFunction: THREE.LessEqualCompare });
/** For a light whose shadow was never drawn: three would hand the chip an ordinary empty picture there, and the chip then draws nothing at all. One dot, shared, never given back. */
const NONE = { texture: depth(1, 1), width: 0, height: 0, dispose() {} }; NONE.texture.needsUpdate = true;

export function readShadows(renderer) {
    if (!SHADOWREAD.on) return;
    const mine = [];
    roundShadows(renderer, orig => function (lights) {
        const sm = renderer.shadowMap;
        if (!sm.enabled || !lights || !lights.length) return orig.apply(this, arguments);
        const go = sm.autoUpdate || sm.needsUpdate;
        for (const l of lights) {
            if (!l.isDirectionalLight) continue;
            const s = l.shadow, w = s.mapSize.x, h = s.mapSize.y; let v = s.map;
            // (nothing is drawn now — somebody holds the shadows still: what is there stays, and where nothing was ever drawn there is none, as three does it)
            if (!go || !(s.autoUpdate || s.needsUpdate)) { if (!(v instanceof DepthView) || !v.rt) { if (v) v.dispose(); s.map = NONE; } continue; }
            if (!(v instanceof DepthView) || !v.rt || v.width !== w || v.height !== h) { if (v) v.dispose(); v = new DepthView(w, h); s.map = v; s.camera.updateProjectionMatrix(); }
            mine.push(s, v); s.map = v.rt;
        }
        try { return orig.apply(this, arguments); }
        finally { for (let i = 0; i < mine.length; i += 2) mine[i].map = mine[i + 1]; mine.length = 0; }
    });
}
