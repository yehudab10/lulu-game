// THE OPEN WORLD's proofs: pieces of light swapped into three's own shader text while the game runs, and back. Nothing of the game is changed on disk.
//   const LAB = await import("/3d/docs/gfx/lab/world.js"); LAB.set(["air", "tone", "shade", "crown"]); LAB.set([]) = as it is.
// `air`   the haze knows where the sun is and lies near the ground. No new number is sent and nothing new is passed from the corners: the sun's direction and the way to the lens are in every lit shader already.
// `tone`  a milder curve than ACES, warm in the light and cool in the shade.
// `shade` LOW: a real shadow picture of what stands still, drawn again only when she has gone 14 m or the sun has moved; flattened onto the ground, one read a pixel (three's own soft read takes ~16; four by hand were still 15 % of a LOW frame here).
// `crown` how much sky a corner of a tree or a wall sees, put into the color it has already. Nothing per frame.
import * as THREE from "three";
const C = THREE.ShaderChunk, WAS = { fog: C.fog_fragment, tone: C.tonemapping_pars_fragment, shadow: C.shadowmap_pars_fragment };
export const AIR = { sun: .75, tight: 5, low: .95, fall: .11, cool: .10 };
const lit = "defined( USE_FOG ) && defined( STANDARD ) && NUM_DIR_LIGHTS > 0", FOG = () => `
#if ${lit}
{   vec3 toLens = vViewPosition, ray = - normalize( toLens ); float up = cameraPosition.y - dot( toLens, viewMatrix[ 1 ].xyz );      // (the height of this spot over the ground)
    float s = max( dot( ray, directionalLights[ 0 ].direction ), 0. ), g = pow( s, ${AIR.tight.toFixed(1)} );
    float f = smoothstep( fogNear, fogFar, vFogDepth ); f = max( f, ${AIR.low.toFixed(2)} * ( 1. - exp( - max( vFogDepth - 18., 0. ) * .0130 ) ) * exp( - max( up, 0. ) * ${AIR.fall.toFixed(3)} ) * ( .45 + .55 * g ) );
    vec3 sunny = clamp( directionalLights[ 0 ].color * .42, 0., 1. ); vec3 c = mix( fogColor * vec3( 1. - ${AIR.cool.toFixed(2)}, 1., 1. + ${(AIR.cool * .3).toFixed(2)} ), max( fogColor, sqrt( sunny ) ), g * ${AIR.sun.toFixed(2)} );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, c, f ); }
#else
${WAS.fog}
#endif`;
const TONE = `vec3 CustomToneMapping( vec3 c ) { c *= toneMappingExposure * 1.75; c = mix( c, vec3( dot( c, vec3( .3, .6, .1 ) ) ), .07 ); float l = dot( c, vec3( .25, .65, .10 ) );
    vec3 a = c * ( 1. + c * .10 ) / ( 1. + c ), b = c * ( ( 1. + l * .10 ) / ( 1. + l ) ); c = mix( a, b, .30 ); l = dot( c, vec3( .25, .65, .10 ) );
    c *= mix( vec3( .91, .98, 1.12 ), vec3( 1.01, 1.0, .985 ), smoothstep( .015, .42, l ) ); c = mix( vec3( l ), c, 1.12 ); c = clamp( c, 0., 1. ); return mix( c, c * c * ( 3. - 2. * c ), .55 ); }`;
// one read of a picture that is soft already. q.z = how high this spot is over the ground: what's higher than a curb isn't asked (walls and crowns have their shade in their color)
const TAPS = `float getShadow( sampler2D shadowMap, vec2 size, float shadowIntensity, float shadowBias, float shadowRadius, vec4 q ) { if ( q.z > .9 ) return 1.; vec2 r = min( q.xy, 1. - q.xy ); float e = min( r.x, r.y ); if ( e < 0. ) return 1.;
    return 1. - texture2D( shadowMap, q.xy ).r * .92 * smoothstep( .0, .07, e ) * smoothstep( .9, .4, q.z ); }
	float notUsed( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {`;
const G = () => window.__lulu3d, state = { on: [], keep: null, moved: [], last: null, crown: [] };
const world = () => { const c = G().ctx; return c.view && c.view.scene || c.scene; }, each = f => world().traverse(o => { if (o.material) for (const m of [].concat(o.material)) f(m, o); });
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
// Everything that stands still is pushed flat onto the ground along the light and drawn from above into one small picture: 1024 × 1024, one byte (1 MB), edges smooth
// (four samples a pixel, on this one picture only). It goes in at the place where three keeps the sun's shadow map, with a matrix of our own, so no material has to know.
const BOX = 48, LOW_SUN = .22, MOVES = /car|lulu|npc|person|traffic|crowd|bike|coin|skin|pigeon|horizon|cloud/i, FLAT = /ground|road|street|walk|mark|sky/i;
const sq = { rt: null, cam: null, mat: null };
function tools() {
    if (sq.rt) return sq; sq.rt = new THREE.WebGLRenderTarget(1024, 1024, { format: THREE.RedFormat, type: THREE.UnsignedByteType, samples: 4, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); sq.cam = new THREE.OrthographicCamera(-BOX - 40, BOX + 40, BOX + 40, -BOX - 40, 1, 400);      // (this camera only decides what is left out; where things land is the shader's)
    sq.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, uniforms: { c: { value: new THREE.Vector3() }, l: { value: new THREE.Vector3() } }, vertexShader: `uniform vec3 c, l; varying float h; void main() { vec4 p = vec4( position, 1. );
#ifdef USE_INSTANCING
p = instanceMatrix * p;
#endif
p = modelMatrix * p; h = p.y; vec2 g = p.xz - l.xz * max( p.y, 0. ) / l.y - c.xz; gl_Position = vec4( g / ${BOX.toFixed(1)}, 0., 1. ); }`, fragmentShader: `varying float h; void main() { if ( h < .22 ) discard; gl_FragColor = vec4( 1. ); }` }); return sq;
}
/** what stands still and may throw a shadow. Looking the world over is the dear part for the processor: a list, made again every few stamps */
let still = null, stillFor = 0;
function casters() {
    const { ctx } = G(); if (still && stillFor-- > 0) return still.filter(o => o.parent); still = []; stillFor = 6;
    ctx.scene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material) || o.material.transparent || !o.material.isMeshStandardMaterial || !o.geometry.attributes.color || FLAT.test(o.name + o.material.name)) return; for (let a = o; a; a = a.parent) if (MOVES.test(a.name) || a === ctx.car.obj) return; still.push(o); }); return still;
}
const seen = o => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; }, SC = new THREE.Scene(), near = new THREE.Sphere(); SC.matrixWorldAutoUpdate = false;
/** The picture for where she is now, in `slices` steps: a generator, one step a frame. It is drawn into a second target and only then changes places with the one in use, so half a picture is never seen */
export function* stamping(slices = 8) {
    const { ctx, renderer: R } = G(), S = ctx.lights.sun, at = ctx.camera.position, d = ctx.lights.sunOffset, T = tools(), t0 = performance.now(); state.last = { x: at.x, z: at.z, dx: d.x, dy: d.y, dz: d.z };
    const f = ctx.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), c = at.clone().addScaledVector(f, 34).setY(0), l = d.clone().normalize(); l.y = Math.max(l.y, LOW_SUN); const reach = BOX * 1.42, list = casters().filter(o => { if (!seen(o)) return false; if (o.isInstancedMesh) return true; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); near.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); return Math.hypot(near.center.x - c.x, near.center.z - c.z) < near.radius + reach + near.radius / l.y; }).sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
    const heap = Array.from({ length: slices }, () => ({ n: 0, o: [] })); for (const o of list) { const h = heap.reduce((a, b) => (b.n < a.n ? b : a)), g = o.geometry; h.o.push(o); h.n += Math.min(g.drawRange.count, g.index ? g.index.count : g.attributes.position.count) * (o.count || 1) + 500; }
    const to = T.rt === S.shadow.map ? T.back || (T.back = T.rt.clone()) : T.rt; state.casters = list.length; state.slices = [performance.now() - t0]; yield;
    for (const [i, h] of heap.entries()) {
        const t1 = performance.now(), was = R.getRenderTarget(), en = R.shadowMap.enabled, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), au = R.autoClear, info = { ...R.info.render }; T.mat.uniforms.c.value.copy(c); T.mat.uniforms.l.value.copy(l);
        SC.children = h.o.map(o => { const q = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, T.mat, 0) : new THREE.Mesh(o.geometry, T.mat); if (o.isInstancedMesh) { q.instanceMatrix = o.instanceMatrix; q.count = o.count; } q.matrixAutoUpdate = false; q.matrixWorldAutoUpdate = false; q.matrixWorld.copy(o.matrixWorld); q.frustumCulled = false; return q; });      // (stand-ins that share the shape: the world itself isn't touched)
        R.shadowMap.enabled = false; R.autoClear = false; R.setRenderTarget(to); R.setClearColor(0x000000, 1); if (!i) R.clear(); ctx.rawRender(SC, T.cam); R.setRenderTarget(was); R.setClearColor(cc, ca); R.autoClear = au; R.shadowMap.enabled = en; SC.children = []; Object.assign(R.info.render, info); state.slices.push(performance.now() - t1); if (i < slices - 1) yield;
    }
    const h = .5 / BOX; S.shadow.map = to; if (to !== T.rt) { T.back = T.rt; T.rt = to; } S.shadow.matrix.set(h, 0, 0, .5 - c.x * h, 0, 0, h, .5 - c.z * h, 0, 1, 0, 0, 0, 0, 0, 1); state.stampMs = performance.now() - t0; state.count = (state.count || 0) + 1;
}
/** once a frame while it's on; true = a step was made */
let job = null;
export function shadowFrame(slices = 8, ahead = 14) { if (!job) { const k = state.last, { ctx } = G(), at = ctx.camera.position, d = ctx.lights.sunOffset; if (k && Math.hypot(at.x - k.x, at.z - k.z) < ahead && Math.abs(d.x - k.dx) + Math.abs(d.y - k.dy) + Math.abs(d.z - k.dz) < 2.5) return false; job = stamping(slices); } if (job.next().done) job = null; return true; }
export function stamp() { for (const _ of stamping(1)); return true; }
export const S_ = state;
/** how much of the picture is covered: 0 = nothing was drawn (that happened, and every number looked splendid) */
export function covered() { const { ctx, renderer: R } = G(), t = ctx.lights.sun.shadow.map, w = t.width, b = new Uint8Array(w * w * 4); R.readRenderTargetPixels(t, 0, 0, w, w, b); let n = 0; for (let i = 0; i < w * w; i++) if (b[i * 4] > 99) n++; return n / w / w; }
export function set(parts) {
    const { ctx, renderer: R } = G(), S = ctx.lights.sun, on = new Set(parts), had = new Set(state.on); state.on = [...parts];
    if (on.has("air") || on.has("tone")) { C.fog_fragment = on.has("air") ? FOG() : WAS.fog; C.tonemapping_pars_fragment = on.has("tone") ? WAS.tone.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", TONE) : WAS.tone.replace("vec3 CustomToneMapping( vec3 color ) { return color; }", "vec3 CustomToneMapping( vec3 color ) { return ACESFilmicToneMapping( color ); }"); R.toneMapping = THREE.CustomToneMapping; }
    else { C.fog_fragment = WAS.fog; C.tonemapping_pars_fragment = WAS.tone; R.toneMapping = THREE.ACESFilmicToneMapping; }
    if (on.has("shade") !== had.has("shade")) { if (on.has("shade")) { state.keep = { e: R.shadowMap.enabled, a: R.shadowMap.autoUpdate, cast: S.castShadow, size: S.shadow.mapSize.x, box: S.shadow.camera.right }; C.shadowmap_pars_fragment = WAS.shadow.replace(/float getShadow\( sampler2D shadowMap[^{]*\{/, TAPS); R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; S.castShadow = true; state.keep.map = S.shadow.map; state.last = null; state.due = true; S.shadow.updateMatrices = () => {};      // (TRAP: core/instcull.js works the sun's matrices out again EVERY frame; a picture drawn once must keep its own)
            state.recv = []; const v = new THREE.Vector3(); ctx.scene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const flat = g.boundingBox && Math.abs(g.boundingBox.getSize(v).transformDirection(o.matrixWorld).y) * g.boundingBox.getSize(new THREE.Vector3()).length() < 1.2 && [].concat(o.material).every(m => m.isMeshStandardMaterial); if (o.receiveShadow !== !!flat) { state.recv.push([o, o.receiveShadow]); o.receiveShadow = !!flat; } });      // (only what lies on the ground asks: roads, grass, pavements)
        }
        else { const k = state.keep; C.shadowmap_pars_fragment = WAS.shadow; R.shadowMap.enabled = k.e; R.shadowMap.autoUpdate = k.a; S.castShadow = k.cast; delete S.shadow.updateMatrices; S.shadow.map = k.map; for (const [o, r] of state.recv) o.receiveShadow = r; } }
    if (on.has("crown") !== had.has("crown")) state.n = crowns(on.has("crown")); const mark = parts.filter(p => p !== "crown").join("_"); each(m => { if (!m.isShaderMaterial) { m.defines = { ...m.defines }; delete m.defines.LAB; if (mark) m.defines.LAB = mark; } m.needsUpdate = true; });      // (three tells built shaders apart by their numbers, not by their text: without a mark two ways would share one)
    if (state.due) { state.due = false; job = null; stamp(); } return { ...info(), touched: state.n };
}
export const info = () => ({ on: state.on, casters: state.casters, stampMs: +(state.stampMs || 0).toFixed(1), programs: G().renderer.info.programs.length });
