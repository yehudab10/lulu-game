// features/fivemin/saltpane.js — A PANE FULL OF SALT, AND A RAG (chapter 5, 5.8): what the storm left on the glass of the lamp room, and what comes to light where somebody wipes.
//   const G = saltpane(S)   G.at: the middle of the pane, metres over the lamp room's floor · G.rest() → { hh, hw } half of what one sees of it from inside
//   G.see(from, to, fov)   what lies behind it (a lens of its own: things far off come nearer) · G.wipe(a, b, r)   a rag goes from a to b ([x, y] from its middle, metres) · G.clean() 0 … 1 of what one sees · G.fill(k)   the rest goes, too
//   G.next(i)   a new pane stands beside it, all salt · G.turn(k)   0 … 1: the lens goes over to it; at 1 it's the one before her · G.outside(on)   seen from out there: only salt, and through the clean places the room · G.tick(dt) · G.dispose()
// The room has eight panes, all alike: this is always the one in front, and the one beside it.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { END, NOISE } from "./storm.js";
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), R = 2.36, EDGE = PI / 8;
/** yc: the middle · eye: how far from the lamp's middle the lens stands · fov: upright, sideways · size: the part of the pane that remembers (m) · n: in so many little squares */
export const SALT = { yc: 2.12, eye: 1.0, fov: [48, 41], size: [2.0, 1.7], n: 128 };
export function saltpane(S) {
    const n = SALT.n, [W, H] = SALT.size, low = gfx.tier === "low", seed = [0, 1].map(i => ({ value: i * 7.3 + 1 })), view = { value: null }, half = { value: new THREE.Vector2(0.3, 0.6) }, group = new THREE.Group(); S.room.add(group);
    const maps = [0, 1].map(() => { const d = new Uint8Array(n * n * 4), t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return { d, t }; });
    const HEAD = `varying vec2 vP;uniform sampler2D uMask;uniform float uSeed,uT,uDay,uDawn;uniform vec2 uHalf;
${NOISE}
// how clean it is here: the edge of what's wiped is ragged, with streaks the rag has left
vec4 salt(){vec2 m=texture2D(uMask,vP/vec2(${W.toFixed(2)},${H.toFixed(2)})+.5).rg;vec2 q=vP+uSeed*3.1;float big=fbm(q*vec2(5.,3.6)),run=vn(vec2(q.x*26.+big*2.,q.y*1.5)),grit=vn(q*70.)*.55+vn(q*150.)*.45,st=vn(vec2(q.x*5.+q.y*34.,q.y*5.));
float c=smoothstep(.34,.66,m.r+(big-.5)*.30*(1.-m.r)+(st-.5)*.55*(1.-abs(m.r*2.-1.)));float th=.42+.55*big+.22*run+.22*(grit-.5);float rim=c*(1.-c)*4.;return vec4(c,th+rim*.35,grit,m.g);}
vec3 white(vec4 s){vec3 a=mix(vec3(.30,.34,.40),vec3(.60,.63,.68),s.y),b=mix(vec3(.66,.50,.47),vec3(1.02,.90,.86),s.y);float up=clamp(vP.y*.32+.5,0.,1.);b=mix(b,mix(vec3(.44,.150,.115),vec3(1.05,.50,.27),s.y),uDawn);vec3 c=mix(a,b,smoothstep(.35,1.,uDay)*(.55+.45*up))*(.80+.28*up);return c+mix(vec3(.55,.5,.46),vec3(1.3,.72,.34),uDawn)*pow(s.z,9.)*uDay;}
`, V = "varying vec2 vP;void main(){vP=vec2(atan(position.x,-position.z)*" + R.toFixed(2) + ",position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
    const mk = i => {
        const u = { ...S.U, uMask: { value: maps[i].t }, uSeed: seed[i], uHalf: half, uView: view, uHas: { value: i ? 0 : 1 } }, geo = new THREE.CylinderGeometry(R, R, 3.55, 24, 1, true, PI - EDGE, EDGE * 2);
        const inn = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, defines: { OCT: low ? 2 : 4 }, vertexShader: V, fragmentShader: `${HEAD}uniform sampler2D uView;uniform float uHas;
void main(){vec4 s=salt();
// (what lies behind it is only as wide as what one sees when the lens stands still: past that, while the panes change, nobody has wiped)
vec2 uv=vP/uHalf*.5+.5,past=abs(vP)/uHalf;s.x*=1.-smoothstep(1.02,1.16,max(past.x,past.y)+(s.y-.6)*.12);uv=1.-abs(1.-abs(uv));vec3 w=white(s);vec3 veil=textureLod(uView,uv,${low ? "4." : "5."}).rgb;w=mix(w,w*.62+veil*.42,uHas*.7);
// (wet for a moment after the rag: it swims, then it dries clear)
vec2 sw=(vec2(vn(vP*38.),vn(vP*31.+9.))-.5)*0.010*s.w;vec3 v=textureLod(uView,uv+sw,s.w*1.6).rgb;v=v*(1.-.05*s.w)+vec3(.020,.022,.024)+vec3(.05,.046,.042)*smoothstep(.18,.0,abs(vP.x*.8+vP.y-.35))*uDay;gl_FragColor=vec4(mix(w,v,s.x*uHas),1.);${END}}` }));
        const out = i ? null : new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, defines: { OCT: low ? 2 : 4 }, vertexShader: V, fragmentShader: `${HEAD}void main(){vec4 s=salt();gl_FragColor=vec4(white(s),(1.-s.x)*clamp(.66+s.y*.4,0.,.98)+.035);${END}}` }));
        const g = new THREE.Group(); g.position.y = SALT.yc; for (const m of [inn, out]) if (m) { m.frustumCulled = false; S.set.own(m.geometry, m.material); g.add(m); } if (out) { out.visible = false; out.renderOrder = 8; } group.add(g); return { g, inn, out };
    };
    const A = mk(0), B = mk(1); B.g.rotation.y = -EDGE * 2; B.g.visible = false;
    const cam = new THREE.PerspectiveCamera(20, 0.5, 0.5, 2600); let rt = null, dirty = 0, last = 0, out = false, shot = null; const old = S.set.view.frame, tall = () => S.set.camera.aspect < 1, hide = [];
    const rest = () => { const a = S.set.camera.aspect, hh = Math.tan(SALT.fov[tall() ? 0 : 1] * PI / 360) * (R - SALT.eye); half.value.set(hh * a, hh); return { hh, hw: hh * a, x: Math.min(hh * a, R * EDGE - 0.05) }; };
    const big = () => { const k = Math.min(ctx.renderer.getPixelRatio(), low ? 1 : 1.5); return [Math.round(cl(innerWidth * k, 64, 1100)), Math.round(cl(innerHeight * k, 64, 1100))]; };
    const shoot = () => {
        const r = ctx.renderer, [w, h] = big(); if (!rt) { rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: low ? 0 : 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); view.value = rt.texture; } else if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
        const U = S.U, c0 = U.uCam.value.clone(), px = U.uPx.value, mn = U.uMin.value, was = r.getRenderTarget(), on = [S.room, ...hide].map(o => o.visible); cam.aspect = innerWidth / innerHeight; const f = shot.fov[cam.aspect < 1 ? 0 : 1]; cam.fov = f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uPx.value = h / (2 * Math.tan(f * PI / 360)); U.uMin.value = Math.max(1.3, h / 520);
        S.room.visible = false; for (const o of hide) o.visible = false; try { r.setRenderTarget(rt); r.clear(); r.render(S.set.scene, cam); } finally { r.setRenderTarget(was); [S.room, ...hide].forEach((o, i) => { o.visible = on[i]; }); U.uCam.value.copy(c0); U.uPx.value = px; U.uMin.value = mn; }
    };
    S.set.view.frame = dt => { old(dt); const t = performance.now(); if (out || !shot || !ctx.renderer || (t - last < 14 && rt && rt.width === big()[0])) return; last = t; shoot(); };
    const cell = (x, y) => [Math.floor((x / W + 0.5) * n), Math.floor((y / H + 0.5) * n)];
    const G = {
        at: SALT.yc, hide, rest, get out() { return out; },
        see(from, to, fov) { shot = { fov: Array.isArray(fov) ? fov : [fov, fov] }; cam.position.set(...from); cam.lookAt(...to); A.inn.material.uniforms.uHas.value = 1; },
        wipe(a, b, r) { const d = maps[0].d, len = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.ceil(len / 0.02)), cr = Math.ceil(r / W * n), cry = Math.ceil(r / H * n); for (let i = 0; i <= N; i++) { const x = a[0] + (b[0] - a[0]) * i / N, y = a[1] + (b[1] - a[1]) * i / N, [cx, cy] = cell(x, y); for (let j = -cry; j <= cry; j++) for (let k = -cr; k <= cr; k++) { const X = cx + k, Y = cy + j; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const q = Math.hypot(k / cr, j / cry); if (q > 1) continue; const o = (Y * n + X) * 4, v = 255 * Math.min(1, (1 - q) * 2.6); if (v > d[o]) d[o] = v; if (v > d[o + 1]) d[o + 1] = v; } } maps[0].t.needsUpdate = true; },
        /** of what one sees · of a part of it (from left to right, from below to above) */
        clean() { const { hh, x } = rest(); return G.part(-x * 0.84, x * 0.84, -hh * 0.80, hh * 0.80); },
        part(a, b, c, e) { const d = maps[0].d, [x0, y0] = cell(a, c), [x1, y1] = cell(b, e); let on = 0, all = 0; for (let y = y0; y <= y1; y += 2) for (let q = x0; q <= x1; q += 2) { all++; if (d[(y * n + q) * 4] > 128) on++; } return on / all; },
        fill(k) { const d = maps[0].d; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4, h = Math.sin(x * 0.11) * Math.sin(y * 0.09 + x * 0.05) * 0.25 + 0.5, v = 255 * cl((k * 1.7 - h) * 3); if (v > d[o]) { d[o] = v; d[o + 1] = Math.max(d[o + 1], v * 0.6); } } maps[0].t.needsUpdate = true; },
        next(i) { B.g.visible = true; seed[1].value = i * 7.3 + 1; maps[1].d.fill(0); maps[1].t.needsUpdate = true; },
        turn(k) { if (k >= 1) { seed[0].value = seed[1].value; maps[0].d.fill(0); maps[0].t.needsUpdate = true; A.inn.material.uniforms.uHas.value = 0; B.g.visible = false; k = 0; } G.yaw = k * EDGE * 2; }, yaw: 0,
        outside(on) { out = on; A.inn.visible = !on; A.out.visible = on; if (on) B.g.visible = false; },
        /** where the lens is, inside, and what it looks at */
        lens(c, t) { const a = G.yaw, y = S.room.position.y + SALT.yc, e = SALT.eye; rest(); c.position.set(Math.sin(a) * e + Math.sin(t * 0.5) * 0.004, y + Math.sin(t * 0.83) * 0.003, -Math.cos(a) * e); c.up.set(0, 1, 0); c.lookAt(Math.sin(a) * R, y, -Math.cos(a) * R); c.fov = SALT.fov[tall() ? 0 : 1]; c.near = 0.08; c.updateProjectionMatrix(); c.updateMatrixWorld(); },
        tick(dt) { dirty += dt; if (dirty > 0.1) { const d = maps[0].d, q = Math.ceil(255 * dirty / 2.6); dirty = 0; let any = false; for (let i = 1; i < d.length; i += 4) if (d[i]) { d[i] = Math.max(0, d[i] - q); any = true; } if (any) maps[0].t.needsUpdate = true; } },
        dispose() { S.set.view.frame = old; if (rt) rt.dispose(); for (const m of maps) m.t.dispose(); },
    };
    return G;
}
