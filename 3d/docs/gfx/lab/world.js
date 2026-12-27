// THE OPEN WORLD's proofs: pieces of light swapped into three's own shader text while the game runs, and back. Nothing of the game is changed on disk.
//   const LAB = await import("/3d/docs/gfx/lab/world.js"); LAB.set(["air", "tone", "shade", "crown"]); LAB.set([]) = as it is.
// `air`   the haze knows where the sun is and lies near the ground. No new number is sent and nothing new is passed from the corners: the sun's direction and the way to the lens are in every lit shader already.
// `tone`  a milder curve than ACES, warm in the light and cool in the shade.
// `shade` LOW: a real shadow picture of what stands still, drawn again only when she has gone 14 m or the sun has moved; read with four taps (the chip's own soft read takes one, in a newer three).
// `crown` how much sky a corner of a tree or a wall sees, put into the color it has already. Nothing per frame.
import * as THREE from "three";
const C = THREE.ShaderChunk, WAS = { fog: C.fog_fragment, tone: C.tonemapping_pars_fragment, shadow: C.shadowmap_pars_fragment };
export const AIR = { sun: .55, tight: 6, low: .55, fall: .12, cool: .08 };
const lit = "defined( USE_FOG ) && defined( STANDARD ) && NUM_DIR_LIGHTS > 0", FOG = () => `
#if ${lit}
{   vec3 toLens = vViewPosition, ray = - normalize( toLens ); float up = cameraPosition.y - dot( toLens, viewMatrix[ 1 ].xyz );      // (the height of this spot over the ground)
    float s = max( dot( ray, directionalLights[ 0 ].direction ), 0. ), g = pow( s, ${AIR.tight.toFixed(1)} );
    float f = smoothstep( fogNear, fogFar, vFogDepth ); f = max( f, ${AIR.low.toFixed(2)} * ( 1. - exp( - max( vFogDepth - 14., 0. ) * .0038 ) ) * exp( - max( up, 0. ) * ${AIR.fall.toFixed(3)} ) * ( .45 + .55 * g ) );
    vec3 sunny = clamp( directionalLights[ 0 ].color * .42, 0., 1. ); vec3 c = mix( fogColor * vec3( 1. - ${AIR.cool.toFixed(2)}, 1., 1. + ${(AIR.cool * .3).toFixed(2)} ), max( fogColor, sqrt( sunny ) ), g * ${AIR.sun.toFixed(2)} );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, c, f ); }
#else
${WAS.fog}
#endif`;
const TONE = `vec3 CustomToneMapping( vec3 c ) { c *= toneMappingExposure * 1.75; float l = dot( c, vec3( .25, .65, .10 ) );
    vec3 a = c * ( 1. + c * .10 ) / ( 1. + c ), b = c * ( ( 1. + l * .10 ) / ( 1. + l ) ); c = mix( a, b, .30 ); l = dot( c, vec3( .25, .65, .10 ) );
    c *= mix( vec3( .90, .98, 1.13 ), vec3( 1.035, 1.005, .95 ), smoothstep( .015, .42, l ) ); c = mix( vec3( l ), c, 1.16 ); c = clamp( c, 0., 1. ); return mix( c, c * c * ( 3. - 2. * c ), .55 ); }`;
const TAPS = `float getShadow( sampler2D shadowMap, vec2 size, float shadowIntensity, float shadowBias, float shadowRadius, vec4 q ) { q.xyz /= q.w; q.z += shadowBias; if ( any( lessThan( q.xy, vec2( .002 ) ) ) || any( greaterThan( q.xy, vec2( .998 ) ) ) || q.z > 1. ) return 1.;
    vec2 p = q.xy * size - .5, f = fract( p ), a = ( floor( p ) + .5 ) / size, e = 1. / size; f = smoothstep( 0., 1., f ); float s = mix( mix( texture2DCompare( shadowMap, a, q.z ), texture2DCompare( shadowMap, a + vec2( e.x, 0. ), q.z ), f.x ), mix( texture2DCompare( shadowMap, a + vec2( 0., e.y ), q.z ), texture2DCompare( shadowMap, a + e, q.z ), f.x ), f.y );
    vec2 r = min( q.xy, 1. - q.xy ); return mix( 1., s, shadowIntensity * smoothstep( .0, .06, min( r.x, r.y ) ) ); }
	float notUsed( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {`;
const G = () => window.__lulu3d, state = { on: [], keep: null, moved: [], last: null, crown: [] };
const each = f => G().ctx.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) f(m, o); });
// ── crowns, walls ──
export function crowns(on) {
    if (!on) { for (const [a, old] of state.crown) { a.array.set(old); a.needsUpdate = true; } state.crown = []; return 0; }
    const seen = new Set(); let n = 0; const c = new THREE.Color();
    G().ctx.scene.traverse(o => { const g = o.isMesh && o.geometry, A = g && g.attributes; if (!A || !A.color || !A.normal || seen.has(A.color) || o.isSkinnedMesh || !o.material || Array.isArray(o.material) || !o.material.vertexColors) return; seen.add(A.color); if (A.position.count < 300) return; const leaf = !!A.sway, K = A.color, N = A.normal, P = A.position, arr = K.array, int = !(arr instanceof Float32Array); state.crown.push([K, arr.slice()]);
        for (let i = 0; i < K.count; i++) { let ny = N.getY(i), y = P.getY(i), k = 1, warm = 0; const flag = Math.floor(K.getX(i) / 4) * 4, r = K.getX(i) - flag, gr = K.getY(i), b = K.getZ(i);
            /* (a red over 4 = the game's own mark on the corner, core/seethrough.js: kept) */ if (leaf || flag) { const crown = b < Math.max(r, gr) * .6 && Math.max(r, gr) > .10 && !(r > gr && r < .35); if (crown) { k = .50 + .72 * THREE.MathUtils.smoothstep(ny, -.75, .95); warm = (k - .85) * .30; } else k = .62 + .38 * THREE.MathUtils.smoothstep(y, .0, 1.4) * .8; }
            else if (ny < .5) { k = (.70 + .36 * THREE.MathUtils.smoothstep(y, -.1, 5.)) * (ny < -.5 ? .72 : 1); }
            K.setXYZ(i, flag + Math.min(r * k * (1 + warm), 1), Math.min(gr * k * (1 + warm * .35), 1), Math.min(b * k * (1 - warm * .6), 1)); n++; }
        K.needsUpdate = true; }); return n;
}
// ── the shadow that is drawn once ──
const MOVES = /car|lulu|npc|person|traffic|crowd|bike|coin/i;
export function stamp(force) {
    const { ctx, renderer: R } = G(), S = ctx.lights.sun, k = state.last, at = ctx.camera.position, d = ctx.lights.sunOffset; if (!force && k && Math.hypot(at.x - k.x, at.z - k.z) < 14 && Math.abs(d.x - k.dx) + Math.abs(d.y - k.dy) + Math.abs(d.z - k.dz) < 2.5) return false;
    const f = ctx.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), c = at.clone().addScaledVector(f, 34).setY(0), p = S.position.clone(), t = S.target.position.clone(); S.target.position.copy(c); S.position.copy(c).add(d.clone().setLength(90)); S.shadow.autoUpdate = true; S.updateMatrixWorld(); S.target.updateMatrixWorld(); state.last = { x: at.x, z: at.z, dx: d.x, dy: d.y, dz: d.z };
    const hid = [], put = []; ctx.scene.traverse(o => { if (o.castShadow && o.isMesh) { let m = o.isSkinnedMesh; for (let a = o; a && !m; a = a.parent) if (MOVES.test(a.name) || a === ctx.car.obj) m = true; if (m) { o.castShadow = false; hid.push(o); } } else if (o.isMesh && o.visible && !o.isSkinnedMesh && o.geometry.attributes.color && o.receiveShadow !== undefined && !(o.material.transparent) && !/ground|road|street|walk|mark|sky|cloud/i.test(o.name + (o.material.name || ""))) { let m = false; for (let a = o; a && !m; a = a.parent) if (MOVES.test(a.name)) m = true; if (!m) { o.castShadow = true; put.push(o); } } });          // (LOW builds its towns without shadows: here they're asked to throw one for this one picture)
    const gl = R.getContext(), px = new Uint8Array(4), go = () => { const t = performance.now(); ctx.rawRender(ctx.scene, ctx.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }; state.stamping = true; R.shadowMap.needsUpdate = true; go(); R.shadowMap.needsUpdate = true; const a1 = go(); state.stamping = false; const b = [go(), go(), go()].sort((x, y) => x - y); state.stampMs = a1 - b[1];      // (the price of drawing it once, here)
    for (const o of hid) o.castShadow = true; for (const o of put) o.castShadow = false; state.casters = put.length; S.position.copy(p); S.target.position.copy(t); S.updateMatrixWorld(); S.target.updateMatrixWorld(); return true;
}
export function set(parts) {
    const { ctx, renderer: R } = G(), S = ctx.lights.sun, on = new Set(parts), had = new Set(state.on); state.on = [...parts];
    if (on.has("air") || on.has("tone")) { C.fog_fragment = on.has("air") ? FOG() : WAS.fog; C.tonemapping_pars_fragment = on.has("tone") ? WAS.tone.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", TONE) : WAS.tone.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", "vec3 CustomToneMapping( vec3 color ) { return ACESFilmicToneMapping( color ); }"); R.toneMapping = THREE.CustomToneMapping; }
    else { C.fog_fragment = WAS.fog; C.tonemapping_pars_fragment = WAS.tone; R.toneMapping = THREE.ACESFilmicToneMapping; }
    if (on.has("shade") !== had.has("shade")) { if (on.has("shade")) { state.keep = { e: R.shadowMap.enabled, a: R.shadowMap.autoUpdate, cast: S.castShadow, size: S.shadow.mapSize.x, box: S.shadow.camera.right }; C.shadowmap_pars_fragment = WAS.shadow.replace(/float getShadow\( sampler2D shadowMap[^{]*\{/, TAPS); R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; S.castShadow = true; S.shadow.mapSize.set(1024, 1024); if (S.shadow.map) { S.shadow.map.dispose(); S.shadow.map = null; } Object.assign(S.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48 }); S.shadow.camera.updateProjectionMatrix(); state.last = null; state.due = true; const up = S.shadow.updateMatrices; S.shadow.updateMatrices = function (l) { if (state.stamping) up.call(this, l); };      // (TRAP: core/instcull.js works the sun's matrices out again EVERY frame; a picture drawn once must keep the ones it was drawn with)
            state.recv = []; G().ctx.scene.traverse(o => { if (o.isMesh && !o.receiveShadow && !o.isSkinnedMesh && [].concat(o.material).every(m => m.isMeshStandardMaterial)) { o.receiveShadow = true; state.recv.push(o); } }); }
        else { const k = state.keep; C.shadowmap_pars_fragment = WAS.shadow; R.shadowMap.enabled = k.e; R.shadowMap.autoUpdate = k.a; S.castShadow = k.cast; delete S.shadow.updateMatrices; for (const o of state.recv) o.receiveShadow = false; } }
    if (on.has("crown") !== had.has("crown")) state.n = crowns(on.has("crown")); each(m => { m.needsUpdate = true; }); if (state.due) { state.due = false; stamp(true); } return { ...info(), touched: state.n };
}
export const info = () => ({ on: state.on, casters: state.casters, stampMs: +(state.stampMs || 0).toFixed(1), programs: G().renderer.info.programs.length });
