// core/coin.js — THE PICKUP COIN (ci/worldlook3, 2026-12-05): the road's + the towns' coins drawn like a game coin, not a
// flat gold puck. Still ONE instanced draw per coin mesh and a cheap shape (a 24-sided disc, 96 triangles); everything
// else is the SHADER, from the disc's own uv:
//   • both faces: a raised rim with a lit / shaded bevel, a slightly sunk field, an embossed star in the middle (its
//     own bevel from the star's distance field), so it reads as struck metal at any distance;
//   • the edge: milled ridges;
//   • a glint: a bright band sweeps across each coin now and then (its phase from where it stands — no two in step).
// Motion (spin, bob, the pop when taken) stays with whoever animates the instances (world.js, features/town).
import * as THREE from "three";
import { ctx, hook } from "./ctx.js";

let GEO = null;
/** The coin's disc, its face along z (spinning about y shows the face), radius 0.5, 0.1 thick (as before). */
export function coinGeometry() {
    if (GEO) return GEO;
    const g = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 24, 1);
    // which corners are a FACE (the caps) vs the milled edge: the cylinder's own normal before it's turned
    const n = g.attributes.normal, face = new Float32Array(n.count);
    for (let i = 0; i < n.count; i++) face[i] = Math.abs(n.getY(i)) > 0.5 ? 1 : 0;
    g.setAttribute("cface", new THREE.BufferAttribute(face, 1));
    g.rotateX(Math.PI / 2);
    return (GEO = g);
}

// ── the pose (both coin meshes): a slow spin, a gentle bob, a little smaller on foot (at her chest a 1 m coin was a
//    manhole cover); when taken: a quick POP — it swells, jumps and whirls, then is gone (0.3 s). No gameplay change.
const POP = 0.3;
let footK = 1;
/** Once a frame: ease the coins' size toward foot / car. */
export function coinFrame(dt, onFoot) {
    const want = onFoot ? 0.7 : 1;
    footK += (want - footK) * Math.min(1, (dt || 0.016) * 6);
}
/** A coin's pose at `time`: { y, yaw, k } (k = 0: not drawn). `c.taken` → the pop, from the moment it was first seen taken. */
export function coinPose(c, time, base, phase, out) {
    let k = base * footK, y = 1.05 + Math.sin(time * 2.6 + phase) * 0.1, yaw = time * 1.9 + phase * 0.37;
    if (c.taken) {
        if (c._tk == null) c._tk = time;
        const a = (time - c._tk) / POP;
        if (a >= 1 || a < 0) k = 0;
        else { k *= (1 + 0.55 * a) * (1 - a * a * a); y += a * 0.9; yaw += a * 9; }
    } else { if (c._tk != null) c._tk = null; if (c.under > time) k = 0; }      // (under: something big stands on it just now — features/coach: they spun through the floor of the aisle)
    out.y = y; out.yaw = yaw; out.k = k;
    return out;
}

/** Teach a coin material the struck face + the glint (patched once; the glint's clock is advanced by coinTick). */
// 🎥 (ci/lookpass2-coins: a coin trail running between the camera and her car drew a coin as big as the car right over
//  her.) A coin between the LENS and her dissolves (an ordered dither — no transparency, no sorting): whole from
//  uCoinNear.y on, gone nearer than uCoinNear.x. Set each frame from how far the lens is from her (the car, or her on
//  foot): whole from `keep` m in front of her toward the lens, faded over `over` m, never nearer than `min` — so a coin
//  beside her, one she's about to take, is always whole; only the ones passing the lens go.
export const COIN_NEAR = { keep: 2.0, over: 2.2, min: 3.2, max: 9 };
export const COIN_U = { uCoinT: { value: 0 }, uCoinNear: { value: new THREE.Vector2(2.6, 5.4) } };
function coinNear() {
    const cam = ctx.camera, car = ctx.car;
    if (!cam || !car || !car.pos) return;
    const d = Math.hypot(cam.position.x - car.pos.x, cam.position.y - 1, cam.position.z - car.pos.z);
    const to = Math.max(COIN_NEAR.min, Math.min(COIN_NEAR.max, d - COIN_NEAR.keep));
    COIN_U.uCoinNear.value.set(Math.max(0.5, to - COIN_NEAR.over), to);
}
export function coinTick(t) { COIN_U.uCoinT.value = t; }
export function patchCoinMaterial(m) {
    if (m.userData.coin) return m;
    m.userData.coin = true;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
        if (prev) prev.call(m, sh, r);
        Object.assign(sh.uniforms, COIN_U);
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nattribute float cface;\nvarying float vFace;\nvarying vec2 vCuv;\nvarying float vPh;")
            .replace("#include <begin_vertex>", `#include <begin_vertex>
vFace = cface; vCuv = uv;
#ifdef USE_INSTANCING
vPh = fract( sin( dot( instanceMatrix[3].xz, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
#else
vPh = 0.0;
#endif`);
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", `#include <common>
varying float vFace;
varying vec2 vCuv;
varying float vPh;
uniform float uCoinT;
uniform vec2 uCoinNear;
float coinStar( vec2 p, float r, float rf ) {
    // a five-pointed star's distance (after iq)
    const vec2 k1 = vec2( 0.809016994375, -0.587785252292 );
    const vec2 k2 = vec2( -k1.x, k1.y );
    p.x = abs( p.x );
    p -= 2.0 * max( dot( k1, p ), 0.0 ) * k1;
    p -= 2.0 * max( dot( k2, p ), 0.0 ) * k2;
    p.x = abs( p.x );
    p.y -= r;
    vec2 ba = rf * vec2( -k1.y, k1.x ) - vec2( 0, 1 );
    float h = clamp( dot( p, ba ) / dot( ba, ba ), 0.0, r );
    return length( p - ba * h ) * sign( p.y * ba.x - p.x * ba.y );
}`)
            .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
{   // (near the lens: dissolve — interleaved-gradient dither against how far in from uCoinNear.y it is)
    float coinD = length( vViewPosition );
    if ( coinD < uCoinNear.y ) {
        float coinA = smoothstep( uCoinNear.x, uCoinNear.y, coinD );
        if ( coinA < fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) ) discard;
    }
}`)
            .replace("#include <color_fragment>", `#include <color_fragment>
float coinLit = 0.0, coinGlint = 0.0;
if ( vFace > 0.5 ) {
    vec2 p = ( vCuv - 0.5 ) * 2.0;                 // -1..1 across the face
    float r = length( p );
    vec2 L = normalize( vec2( -0.6, 0.8 ) );        // where the bevels catch the light (up-left)
    // the rim: raised; its inner bevel lit on the side facing L, shaded opposite
    float rimIn = smoothstep( 0.76, 0.80, r );
    float bevel = smoothstep( 0.74, 0.80, r ) * ( 1.0 - smoothstep( 0.80, 0.86, r ) );
    float rimSlope = dot( -normalize( p + 1e-5 ), L );
    coinLit += rimIn * 0.12 + bevel * rimSlope * 0.55;
    // the outer edge of the rim rounds off
    coinLit -= smoothstep( 0.93, 1.0, r ) * 0.25;
    // the field: a little sunk + darker; the star struck in it, with its own bevel
    float sd = coinStar( p * vec2( 1.0, -1.0 ) + vec2( 0.0, 0.04 ), 0.48, 0.45 );
    float inStar = 1.0 - smoothstep( -0.005, 0.02, sd );
    float edge = smoothstep( -0.09, 0.0, sd ) * inStar;
    // (the star's bevel: the same up-left light, from the direction out of the centre)
    float starSlope = dot( normalize( p + 1e-5 ), L );
    coinLit += ( 1.0 - rimIn ) * ( -0.1 + inStar * 0.2 + edge * starSlope * 0.45 );
    // a fine ring just inside the rim (a struck border)
    coinLit -= ( 1.0 - smoothstep( 0.012, 0.03, abs( r - 0.68 ) ) ) * 0.18;
    // the glint: a bright band sweeping across now and then
    float cyc = fract( uCoinT * 0.32 + vPh );
    float pos = mix( -1.6, 1.6, smoothstep( 0.0, 0.18, cyc ) );
    coinGlint = exp( -pow( ( p.x * 0.7 + p.y * 0.7 - pos ) * 5.0, 2.0 ) ) * step( cyc, 0.2 ) * ( 1.0 - smoothstep( 0.97, 1.0, r ) );
} else {
    // the milled edge: fine ridges around it
    float a = vCuv.x * 6.2831853 * 34.0;
    coinLit += ( 0.5 + 0.5 * cos( a ) ) * 0.22 - 0.14;
}
diffuseColor.rgb *= 1.0 + coinLit;`)
            .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= clamp( 1.0 + coinLit * 1.6, 0.25, 2.2 );")
            .replace("#include <opaque_fragment>", `outgoingLight += vec3( 1.0, 0.93, 0.7 ) * coinGlint * 0.9 + diffuseColor.rgb * max( coinLit, 0.0 ) * 0.35;
#include <opaque_fragment>`);
    };
    const key = m.customProgramCacheKey;
    m.customProgramCacheKey = () => (key ? key.call(m) : "") + "|coin2";
    return m;
}

// (once a frame, before the draw: the glint's clock + the size on foot / in the car)
hook("prerender", dt => { coinTick(ctx.time || 0); coinFrame(dt, !!(ctx.foot && ctx.foot.active)); coinNear(); });
