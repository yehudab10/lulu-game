// 🌳 SEE-THROUGH LEAVES (ci/sweep-camera): a tree's leaves between the camera and Lulu (or her car) are cut away in a
// soft, dithered tube along the line of sight — the way third-person games keep foliage from filling the screen.
//
// Why a cut and not the camera's clip: the camera keeps OUT of the walls (core/camera.js orbit / the chase cam's carClip,
// foot/jump.js camClip), but pulling it in for every street tree that passes behind her popped it in and out along a
// row of trees — and NOT pulling it in left a screen full of olive green on a phone (the leaves 1–3 m from the lens,
// her behind them: qaweekend's "Lakewood on foot" shot at the Feldmans' door). Leaves are soft: they just thin out.
//
// Only LEAVES (and bushes / hedges' brush), tree trunks and lamp / sign poles are cut, never a wall: the town's merged scenery is one material, so its leaf
// vertices carry a flag in their colour (red + LEAF_FLAG — features/town/kit.js bakes it, the patched shader takes it back
// off); the highway's merged leaves have a material of their own (merge.js), cut whole, and its trunks are flagged.
//
//   seeThrough(material, { all })  patch a material (all: every fragment counts as a leaf)
//   SEE.set(a, b) / SEE.off()       the line of sight this frame: a = the camera, b = what it looks at (core/camera.js)
import * as THREE from "three";

/** Added to a vertex's red channel by the scenery bakers (real colours are 0–1): a tree's leaves or its trunk (a street
 *  tree's trunk between the lens and her hid her completely on Ocean Parkway; the camera pulled in to a kerb's tree line
 *  sat in one — the bottom of a phone one brown wall). */
export const LEAF_FLAG = 4;
/** Does a scenery material's parts get the flag (by its name)? → the flag or 0. */
export const SIGN_FLAG = 8;      // (ci/worldlook2: a sign's face — only thinned right at the lens, never along the tube)
/** ci/worldlook3: a Midwood house's porch frame — its columns + rail are the model's `Trim` (a dark trim tint makes them a
 *  black post-and-beam right beside the sidewalk, filling a corner of the screen at 3–5 m). Near the lens only (no tube —
 *  never holed between her and the camera's line), in a wider ring than a sign's (SEE_NEAR.frame). Only the house models
 *  whose porch it is (`key`: the placed model) — every other model's Trim is a window frame on a wall. */
export const FRAME_FLAG = 16;
const FRAME_KEYS = /^town_mw_(house|rowhouse)$/;
/** A shop's awning is cloth (`Awning`, its white stripes the models' only `Trim`): looking along a row of shops the lens stands right over
 *  them, and one between it and her hid her completely. */
const AWNING_KEYS = /^town_(shop|pizza|mw_store|mw_bakery)$/;
export const seeFlag = (name, key) => /Leaves|^Brush$|^Bush|^(Bark|PalmBark|Pole|LampIron|LampPole|LampPost|Awning)$/i.test(name || "") ? LEAF_FLAG : /^(Sign|StopSign|StreetSign)/.test(name || "") ? SIGN_FLAG
    : name === "Trim" && AWNING_KEYS.test(key || "") ? LEAF_FLAG : name === "Trim" && FRAME_KEYS.test(key || "") ? FRAME_FLAG : 0;
export const SEE_TUBE = { r0: 1.15, r1: 0.6, short: 0.35, minY: 0.3 };
/** ci/worldlook2: anything patched that stands RIGHT AT THE LENS thins out too, on or off the line — a street sign, a
 *  pole, a tree's crown, a kerb car within `full` m of the camera is gone, from `start` m it starts to thin (walking the
 *  sidewalks, these filled a corner of a phone screen). */
export const SEE_NEAR = { full: 1.3, start: 2.6, leaf: 1.6, frame: [3.54, 1.885] };
// (frame: × full, × start → a porch frame is GONE inside 4.6 m and whole past 4.9 m — a blink, never a big half-stippled
//  post: the dither across a dark column against the sky read as static — the coordinator, ci/worldlook3)
if (typeof location !== "undefined" && new URLSearchParams(location.search).get("seenear") === "0") { SEE_NEAR.full = 0; SEE_NEAR.start = 0.001; }     // (off: before / after pictures)

const U = {
    uSeeA: { value: new THREE.Vector3() }, uSeeB: { value: new THREE.Vector3() },
    uSeeOn: { value: 0 }, uSeeR: { value: new THREE.Vector2(SEE_TUBE.r0, SEE_TUBE.r1) }, uSeeMinY: { value: SEE_TUBE.minY },
    uSeeNear: { value: new THREE.Vector2(SEE_NEAR.full, SEE_NEAR.start) },
};
const _d = new THREE.Vector3();
export const SEE = {
    /** The line of sight this frame: from the camera `a` to the point `b` it frames (her chest / the car). */
    set(a, b, rFar = 0) {
        _d.subVectors(a, b);
        const L = _d.length();
        if (!(L > 0.8) || !Number.isFinite(L)) { U.uSeeOn.value = 0; return; }
        // (rFar: a wider far end — a talk shot's tube ends between TWO people and holds them both; ci/camfix)
        U.uSeeR.value.set(Math.max(SEE_TUBE.r0, rFar), Math.max(SEE_TUBE.r1, rFar));
        U.uSeeA.value.copy(a);
        U.uSeeB.value.copy(b).addScaledVector(_d, SEE_TUBE.short / L);
        U.uSeeOn.value = 1;
    },
    off() { U.uSeeOn.value = 0; },
    get on() { return U.uSeeOn.value > 0.5; },
    /** Tests: the tube right now. */
    get debug() { return { on: U.uSeeOn.value, a: U.uSeeA.value.toArray(), b: U.uSeeB.value.toArray(), r: U.uSeeR.value.toArray() }; },
};

const VERT_PARS = "varying vec3 vSeeW;\nvarying float vSee;\n";
const FRAG_PARS = "varying vec3 vSeeW;\nvarying float vSee;\nuniform vec3 uSeeA;\nuniform vec3 uSeeB;\nuniform float uSeeOn;\nuniform vec2 uSeeR;\nuniform float uSeeMinY;\nuniform vec2 uSeeNear;\n";
const FRAG_CUT = `
    if (uSeeOn > 0.5 && vSee > 0.5 && vSeeW.y > uSeeMinY) {
        vec3 ab = uSeeB - uSeeA;
        float h = dot(vSeeW - uSeeA, ab) / max(dot(ab, ab), 1e-4);
        // (right at the lens: on or off the line — vSee 2 = only this, no tube: a sign board on a wall isn't cut;
        //  vSee 3 = a town tree's leaves / trunk / a pole: the tube + a wider ring at the lens — a crown beside the camera)
        //  vSee 4 = a porch frame (FRAME_FLAG): only the ring at the lens, a wider one)
        vec2 nr = vSee > 3.5 ? uSeeNear * vec2(${SEE_NEAR.frame[0].toFixed(2)}, ${SEE_NEAR.frame[1].toFixed(2)}) : vSee > 2.5 ? uSeeNear * ${SEE_NEAR.leaf.toFixed(2)} : uSeeNear;
        float k = 1.0 - smoothstep(nr.x, nr.y, length(vSeeW - uSeeA));
        if ((vSee < 1.5 || (vSee > 2.5 && vSee < 3.5)) && h > 0.0 && h < 1.0) {
            float r = mix(uSeeR.x, uSeeR.y, h);
            float d = length(vSeeW - uSeeA - ab * h);
            k = max(k, 1.0 - smoothstep(r * 0.55, r, d));
        }
        // (ci/worldlook3: the fade is SHARPENED before the dither — a piece is nearly whole or nearly gone, the half-stippled
        //  band is a thin edge: a big pine / a porch post half-dithered across a third of a phone read as green static)
        k = smoothstep(0.3, 0.7, k);
        // (screen-space dither: a soft edge without transparency — no sorting, it stays one draw)
        float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (k > n) discard;
    }`;

/** Patch a merged-scenery material so its leaves are cut along the line of sight. Composes with an existing
 *  onBeforeCompile (the wind sway: core/gfx.js), whichever is added first. */
export function seeThrough(m, { all = false, near = false } = {}) {
    if (!m || m.userData.seeThrough) return m;
    m.userData.seeThrough = near ? "near" : all ? "all" : "flag";
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        Object.assign(sh.uniforms, U);
        sh.vertexShader = VERT_PARS + sh.vertexShader
            .replace("#include <color_vertex>", `#include <color_vertex>
    vSee = ${near ? "2.0" : all ? "1.0" : "0.0"};
    #ifdef USE_COLOR
        if (vColor.r > ${(FRAME_FLAG - 1).toFixed(1)}) { vColor.r -= ${FRAME_FLAG.toFixed(1)}; vSee = 4.0; }
        else if (vColor.r > ${(SIGN_FLAG - 1).toFixed(1)}) { vColor.r -= ${SIGN_FLAG.toFixed(1)}; vSee = 2.0; }
        else if (vColor.r > ${(LEAF_FLAG - 1).toFixed(1)}) { vColor.r -= ${LEAF_FLAG.toFixed(1)}; vSee = 3.0; }
    #endif`)
            .replace("#include <project_vertex>", `#include <project_vertex>
    {
        vec4 sw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
            sw = instanceMatrix * sw;
        #endif
        vSeeW = (modelMatrix * sw).xyz;
    }`);
        sh.fragmentShader = FRAG_PARS + sh.fragmentShader.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>" + FRAG_CUT);
    };
    m.customProgramCacheKey = function () { return (prevKey ? prevKey.call(this) : "") + "|see6" + (near ? "n" : all ? "a" : "f"); };
    m.needsUpdate = true;
    return m;
}
/** Tests / the probe: is this material patched? */
export const isSeeThrough = m => !!(m && m.userData && m.userData.seeThrough);
