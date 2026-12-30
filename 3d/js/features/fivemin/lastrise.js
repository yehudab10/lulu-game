// features/fivemin/lastrise.js — 6.1, EVERYBODY OUT, the last of its four pictures (chapter 6; state "smRise"; opened by itself with try=rise): over the last hill. Below lies the wide flat place at the foot of the lighthouse, under water, and in it a ring of lights that turns, and the beam that goes over it, round and round.
// Played on the place of 6.2 (ropeset.js, promise.js: the same ring, the same tower, the same bank of stones), with a hill in front of it that only this picture has: metres as there. Nobody has anything to do. One looks.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import { gfx } from "../../core/quality.js";
import { fade } from "./stage.js";
import "./rope.js";      // (first: promise.js is a part of it, and each looks into the other)
import { makePlace } from "./ropeset.js";
import { RING, round } from "./waterpath.js";
import { WORD } from "./promise.js";
import { END, NOISE } from "./storm.js";
import { towed } from "./ringcars.js";
import { faces } from "./guard.js";
import * as thumbs from "./thumbs.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as EV from "./evening.js";
const V = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), smooth = (a, b, x) => ease((x - a) / (b - a)), UP = new V(0, 1, 0), _a = new V(), _b = new V(), _c = new V(), _m = new THREE.Matrix4();
/** top: how high the hill is (m) · v: how fast they roll (m/s) · from: where she is on the road when it begins (m from its beginning) · low: so long one is right behind her · up: so long the lens rises · long: all of it (s) · spin: where the beam begins, so that it goes over the ring when one sees it */
export const RISE = { top: 15.5, v: 8.5, from: 31, low: 1.7, up: 6.2, long: 13.0, spin: -0.86 };
let N = null; export const now = () => N;
export const need = () => { X.load("promise"); return Promise.all([F.luluReady(), ensureModels(["lulu"]), FOLK.ready("ima", "dina")]); };
// ── the road: over the hill, down in a long bend to the right, and onto the bank ──
const WAY = new THREE.CatmullRomCurve3([[-188, 0, 306], [-176, 0, 272], [-160, 0, 236], [-138, 0, 198], [-106, 0, 160], [-68, 0, 124], [-34, 0, 90], [-11, 0, 58], [-2.6, 0, 29], [-2.42, 0, 8], [-2.42, 0, -22]].map(p => new V(...p)), false, "centripetal"), LONG = WAY.getLength(), NP = 260;
const PTS = Array.from({ length: NP + 1 }, (_, i) => { const p = WAY.getPointAt(i / NP), t = WAY.getTangentAt(i / NP); return { x: p.x, z: p.z, tx: t.x, tz: t.z, s: i / NP * LONG }; });
/** How high the road is after s metres: up to the crest (at 46 m), then down */
const high = s => WORD.up - 0.012 + (RISE.top - WORD.up) * (s < 46 ? 1 - 0.0005 * (46 - s) ** 2 : 1 - ease((s - 46) / (LONG - 46 - 82))) - 1.2 * ease((s - LONG + 34) / 26);
/** A place on it: off metres to the right of its middle */
function on(s, off, o = {}) { const q = cl(s / LONG) * NP, i = Math.min(NP - 1, Math.floor(q)), k = q - i, a = PTS[i], b = PTS[i + 1], tx = lerp(a.tx, b.tx, k), tz = lerp(a.tz, b.tz, k), l = Math.hypot(tx, tz); o.x = lerp(a.x, b.x, k) - tz / l * off; o.z = lerp(a.z, b.z, k) + tx / l * off; o.y = high(s); o.h = Math.atan2(tx, tz); o.p = -Math.atan2(high(s + 1.6) - high(s - 1.6), 3.2); return o; }
const HALF = 4.85;
/** What lies left and right of it: dunes, that end in the water */
function hill(P, low) {
    const rnd = i => { const q = Math.sin(i * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => rnd(a * 7.13 + b * 157.31); return lerp(lerp(h(X, Y), h(X + 1, Y), u), lerp(h(X, Y + 1), h(X + 1, Y + 1), u), v); };
    const near = (x, z) => { let d = 1e9, j = 0; for (let i = 0; i <= NP; i += 2) { const q = (PTS[i].x - x) ** 2 + (PTS[i].z - z) ** 2; if (q < d) { d = q; j = i; } } const p = PTS[j], al = (x - p.x) * p.tx + (z - p.z) * p.tz; return [Math.sqrt(d), cl(p.s + (j > 0 && j < NP ? al : 0), 0, LONG)]; };
    const land = (x, z) => { const [d, s] = near(x, z), shore = 62 + 16 * vn(x * 0.013 + 3, 1) + 7 * vn(x * 0.05, 9) - 26 * smooth(-60, -230, x) - 20 * smooth(60, 230, x), k = (z - shore) / 170, raw = z < shore ? -1.6 * smooth(0, 16, shore - z) : (RISE.top + 3.5) * ease(k) * (0.72 + 0.5 * vn(x * 0.017, z * 0.017)) + 2.6 * vn(x * 0.06, z * 0.06) * cl(k * 6) - 0.4, r = high(s) - 0.45 + 0.27 * smooth(HALF - 2.4, HALF - 0.2, d) - 0.30 * smooth(HALF, HALF + 3, d); return lerp(r, raw, smooth(HALF + 1.5, HALF + 15, d)); };
    const nx = low ? 90 : 150, nz = low ? 70 : 120, z0 = 30, z1 = 390, pos = [], ix = [], wx = i => { const u = i / nx * 2 - 1; return -130 + (u < 0 ? 300 : 460) * Math.sign(u) * Math.pow(Math.abs(u), 1.7); }, wz = j => z0 + (z1 - z0) * Math.pow(j / nz, 1.15);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = wx(i), z = wz(j); pos.push(x, land(x, z), z); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const U = { uT: P.S.U.uT, uCam: P.S.U.uCam, uL: { value: new V(0, 27, -208) }, uD: { value: new THREE.Vector2(0, 1) }, uMe: { value: new THREE.Vector4() }, uMy: { value: 0 }, uCars: { value: Array.from({ length: 7 }, () => new THREE.Vector4(0, 0, 0, 0)) } };
    // (what light there is: a little from the sky, the beam when it comes by, her headlights, and everybody's red behind them)
    const LIT = `uniform float uT,uMy;uniform vec3 uCam,uL;uniform vec2 uD;uniform vec4 uMe,uCars[7];varying vec3 w,n;
${NOISE}
vec3 lit(vec3 N){vec2 q=w.xz-uL.xz;float r=length(q),al=dot(q/r,uD),be=exp(-pow(acos(clamp(al,-1.,1.))*14.,2.))*max(0.,dot(N,normalize(uL-w)))*2.6;vec3 c=vec3(.050,.066,.105)*(.45+.55*N.y)+vec3(1.,.93,.78)*(be*.30);
vec2 m=w.xz-uMe.xy;float f=dot(m,uMe.zw)-1.9,s=m.y*uMe.z-m.x*uMe.w;if(f>0.){float W=1.0+f*.17;c+=vec3(1.5,1.24,.82)*exp(-s*s/(W*W))*smoothstep(0.,2.5,f)*exp(-f*.045)*.55;}
for(int i=0;i<7;i++){vec2 e=w.xz-uCars[i].xy;float a=-dot(e,uCars[i].zw)-2.3;c+=vec3(.55,.045,.03)*exp(-dot(e,e)*.030)*smoothstep(-1.,2.,a)*.26;float g=dot(e,uCars[i].zw)-2.3,W=1.2+g*.17,o=e.y*uCars[i].z-e.x*uCars[i].w;if(g>0.)c+=vec3(1.4,1.1,.7)*exp(-o*o/(W*W))*smoothstep(0.,2.5,g)*exp(-g*.10)*.34;}return c;}
`, VS = "varying vec3 w,n;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}";
    const mat = (fs, o) => new THREE.ShaderMaterial({ uniforms: U, defines: { OCT: 3 }, side: THREE.DoubleSide, vertexShader: VS, fragmentShader: LIT + fs, ...o }), own = [], add = (ge, m) => { const o = new THREE.Mesh(ge, m); o.frustumCulled = false; P.scene.add(o); P.set.own(ge, m); own.push(o); return o; };
    add(g, mat(`void main(){vec3 N=normalize(n);float D=length(uCam-w),a=fbm(w.xz*.16),b=vn(w.xz*vec2(2.6,1.9)),c=vn(w.xz*.9+4.);N=normalize(N+vec3(b-.5,0.,c-.5)*.8*exp(-D*.012));float sand=smoothstep(1.6,.25,w.y+a*1.2-.4);vec3 g=mix(vec3(.20,.25,.13),vec3(.36,.36,.20),a)*(.45+.85*b*c+.25*a),k=mix(g,vec3(.34,.32,.29)*(.7+.4*b),sand);float foam=exp(-pow((w.y-.02-.10*sin(uT*.7+a*9.))*5.5,2.))*smoothstep(.30,.75,vn(w.xz*vec2(.8,1.1)+uT*.2));vec3 o=k*lit(N)*2.3+foam*(vec3(.075,.095,.125)+lit(vec3(0.,1.,0.))*.35);o*=mix(1.,.55,smoothstep(.25,-.05,w.y));o=mix(o,vec3(.026,.036,.058),1.-exp(-D*.0016));gl_FragColor=vec4(o,1.);${END}}`));
    // the road, wet; its two lines
    { const p = [], uv = [], t = [], n = 150; for (let i = 0; i <= n; i++) { const s = i / n * (LONG - 1); for (const o of [-HALF, 0, HALF]) { const q = on(s, o); p.push(q.x, q.y + (o ? 0 : 0.05), q.z); uv.push(o, s); } if (i) for (let k = 0; k < 2; k++) { const a = (i - 1) * 3 + k; t.push(a, a + 3, a + 1, a + 3, a + 4, a + 1); } } const r = new THREE.BufferGeometry(); r.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); r.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); r.setIndex(t); r.computeVertexNormals();
        add(r, mat(`varying vec2 vU;void main(){vec3 N=normalize(n);if(N.y<0.)N=-N;float D=length(uCam-w),b=vn(w.xz*3.1),c=vn(w.xz*.45),e=exp(-D*.02);float x=vU.x,s=vU.y,yl=(1.-smoothstep(.07,.12,abs(x)))*step(mod(s,9.),3.6),ed=(1.-smoothstep(.06,.11,abs(abs(x)-4.4)));vec3 k=vec3(.13,.135,.15)*(.75+.5*b);k=mix(k,vec3(.95,.66,.16),yl);k=mix(k,vec3(.8),ed*.8);vec3 L=lit(N);vec3 V=normalize(uCam-w);float F=.04+.9*pow(1.-max(0.,dot(N,V)),4.);vec3 o=k*L*2.6+F*(.35+.65*smoothstep(.35,.65,c))*(vec3(.040,.055,.088)+L*.10)*(.7+.6*b*e);o=mix(o,vec3(.026,.036,.058),1.-exp(-D*.0016));gl_FragColor=vec4(o,1.);${END}}`, { vertexShader: "varying vec2 vU;" + VS.replace("void main(){", "void main(){vU=uv;") })).renderOrder = 1; }
    // grass along it, black before the lights below
    { const n = low ? 700 : 1700, b = new THREE.BufferGeometry(), bp = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 0.10 + 0.08 * rnd(i), c = Math.cos(a), s = Math.sin(a), l = 0.42 + 0.4 * rnd(i + 5); bp.push(c * r - s * 0.03, 0, s * r + c * 0.03, c * r + s * 0.03, 0, s * r - c * 0.03, c * (r + 0.24) + 0.10, l, s * (r + 0.24)); } b.setAttribute("position", new THREE.Float32BufferAttribute(bp, 3)); b.computeVertexNormals(); const m = new THREE.InstancedMesh(b, mat(`void main(){vec3 N=normalize(n);float D=length(uCam-w);vec3 o=mix(vec3(.17,.21,.11),vec3(.36,.36,.19),vn(w.xz*2.))*lit(vec3(0.,1.,0.))*1.7;o=mix(o,vec3(.026,.036,.058),1.-exp(-D*.0016));gl_FragColor=vec4(o,1.);${END}}`, { vertexShader: "varying vec3 w,n;uniform float uT;void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);q.xz+=vec2(.10,.05)*position.y*sin(uT*2.1+q.x*.7+q.z*.4);w=q.xyz;n=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*q;}" }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), sc = new V(), at = new V(); for (let i = 0; i < n; i++) { const s = 8 + (rnd(i) ** 1.5) * 190, side = rnd(i + 0.5) < 0.5 ? -1 : 1, off = HALF + 0.7 + rnd(i + 0.25) ** 1.8 * 13, q = on(s, side * off), k = 0.7 + 1.1 * rnd(i + 0.75); m.setMatrixAt(i, M.compose(at.set(q.x, land(q.x, q.z) - 0.05, q.z), Q.setFromAxisAngle(UP, rnd(i + 0.1) * 6.28), sc.set(k, k, k))); } m.frustumCulled = false; P.scene.add(m); P.set.own(b, m.material, m); }
    // posts on both sides: the headlights find them one after the other
    { const n = 34, b = new THREE.BoxGeometry(0.13, 0.95, 0.09).translate(0, 0.42, 0), m = new THREE.InstancedMesh(b, mat(`void main(){vec3 o=vec3(.75,.73,.68)*lit(vec3(0.,1.,0.))*(w.y>0.?1.6:1.);gl_FragColor=vec4(o,1.);${END}}`, { vertexShader: "varying vec3 w,n;void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);w=q.xyz;n=vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*q;}" }), n); for (let i = 0; i < n; i++) { const q = on(10 + Math.floor(i / 2) * 18, (i % 2 ? 1 : -1) * (HALF + 0.35)); m.setMatrixAt(i, new THREE.Matrix4().makeRotationY(q.h).setPosition(q.x, q.y - 0.05, q.z)); } m.frustumCulled = false; P.scene.add(m); P.set.own(b, m.material, m); }
    return { U };
}
/** The last of the day: a strip of it along the edge of the sea, under the clouds. (In 6.2 it's gone.) */
function dusk(P) { const m = new THREE.Mesh(new THREE.SphereGeometry(3560, 128, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT: P.S.U.uT }, defines: { OCT: 4 }, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 p;uniform float uT;
${NOISE}
void main(){vec3 d=normalize(p);float u=max(d.y,0.),c=fbm(d.xz/(u+.14)*1.3+vec2(uT*.012,0.)),e=fbm(vec2(atan(d.x,d.z)*9.,u*46.)+uT*.01);vec3 k=mix(vec3(.050,.070,.112),vec3(.010,.015,.030),smoothstep(0.,.40,u));k*=.55+.9*c;float away=.45+.55*smoothstep(-.3,1.,dot(normalize(d.xz),normalize(vec2(-.55,-1.))));k+=vec3(.150,.135,.135)*exp(-pow((u-.012)*34.,2.))*away*(.35+.9*e);k+=vec3(.16,.075,.045)*exp(-pow((u-.004)*90.,2.))*away*e;gl_FragColor=vec4(k,1.);${END}}` })); m.renderOrder = -4; m.frustumCulled = false; P.scene.add(m); P.set.own(m.geometry, m.material); return m; }

/** What a hundred cars' lamps leave on the water: long, shaky, toward whoever looks; yellow where they come, red where they go */
function shimmer(P) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(190, 190).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, defines: { OCT: 2 }, uniforms: { uT: P.S.U.uT, k: { value: 0 }, uV: { value: new THREE.Vector2(0, 1) } }, vertexShader: "varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 q;uniform float uT,k;uniform vec2 uV;
${NOISE}
void main(){vec2 sd=vec2(-uV.y,uV.x);float al=dot(q,uV),ac=dot(q,sd),a=0.;float n=vn(vec2(al*1.5-uT*.9,ac*.33+uT*.2)),n2=vn(vec2(al*.55+uT*.5,ac*.16));vec3 c=vec3(0.);for(int i=0;i<6;i++){float t=float(i)*2.4;vec2 p=q-uV*t+sd*(n-.5)*3.;float r=length(p),e=exp(-pow((r-61.)*.55,2.))+.7*exp(-pow((r-57.2)*.55,2.));vec2 go=vec2(-p.y,p.x)/max(r,1.);float to=smoothstep(-.35,.45,-dot(go,uV));c+=mix(vec3(1.,.12,.06)*.75,vec3(1.,.72,.36),to)*e*exp(-t*.20);}c*=(.25+1.5*n*n)*(.5+n2);gl_FragColor=vec4(c*k*.17,1.);${END}}` })); m.position.set(WORD.ring[0], 0.03, WORD.ring[1]); m.frustumCulled = false; m.renderOrder = 1; P.scene.add(m); P.set.own(m.geometry, m.material); return m.material;
}
export function enter({ free = false, empty = null } = {}) {
    HUD.prompt(""); const low = gfx.tier === "low", P = makePlace({ low, cars: RING.cars }); P.level(-WORD.up); P.hump.way.visible = false; P.bus.visible = false; P.hump.pool.visible = false; const H = hill(P, low), sky = dusk(P), tied = towed(low), w = EV.wagon("#3f7f78"); P.scene.add(tied.cart, w.g); P.set.own(...w.own); w.lights(1); tied.cart.traverse(o => { if (o.isMesh) P.set.own(o.geometry, ...[].concat(o.material)); });
    const D = F.dina(), I = FOLK.ima(); D.pose("want", 0); I.pose("sit", 0); EV.seatIn(w.g, D, 0.40, 1.03, -1.58, PI); EV.seatIn(w.g, I, -0.12, 1.03, -1.10, 0); P.set.own(D.own, I.own); const shine = shimmer(P), beam = EV.farBeam(), cars = EV.convoy(P.scene, [["minivan", "#7a3b36"], ["sedan", "#8d949c"], ["suv", "#30343c"], ["sedan", "#c9ccc8"], ["wagon", "#3e5f86"]]), back = [-1, 1].map(s => { const h = EV.halo("#ff3a24", 0.6); P.scene.add(h); P.set.own(h.geometry, h.material); return { s, h }; });
    P.scene.add(beam.m); P.set.own(beam.m.geometry, beam.m.material); N = { P, H, folk: [D, I], sky, beam, shine, w, cars, tied, back, free, empty, low, t: 0, s: RISE.from, v: RISE.v, head: 1.72, spin: RISE.spin, k: 0, log: [], over: false, w8: [], M: X.mouth() }; if (P.L.glasses) P.L.glasses(false); A.setMusic(null); faces(P.cam); setState("smRise"); if (!free) void fade(0, 1.0);
}
registerState("smRise", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; document.body.classList.add("lulu-interior"); N.P.set.show(); },
    exit() { if (!N) return; document.body.classList.remove("lulu-interior"); HUD.prompt(""); const n = N; N = null; n.M.stop(1); n.tied.free(); n.cars.free(); n.P.dispose(); X.free("promise"); A.updateEngine(0, 0, 0, 0, false, false); ctx.view = null; },
    update(dt) { if (N) tick(dt); },
});
const _p = {}, _q = {};
function tick(dt) {
    const { P, H } = N, t = N.t += dt; thumbs.pedals(false); thumbs.stick("soft"); N.s += N.v * dt; const me = on(N.s, 2.4, _p); P.at(me.x, me.z, me.h - PI); const c = P.car; c.position.set(me.x, me.y, me.z); c.rotation.order = "YXZ"; c.rotation.set(me.p, me.h, 0); P.others[0].lamp = 0; H.U.uMe.value.set(me.x, me.z, Math.sin(me.h), Math.cos(me.h));
    for (const { s, h } of N.back) { h.position.set(s * 0.66, 0.72, -2.12).applyMatrix4(_m.compose(c.position, c.quaternion, _a.set(1, 1, 1))); h.k = 0.7 * (1 - N.k * 0.3); } N.tied.go({ x: me.x, z: me.z, h: me.h, v: N.v }, dt, on(N.s - 2.9, 2.4, _q).y); if (N.tied.C.squeak) N.M.play("cart-wet", { vol: 0.24 * (1 - 0.8 * N.k), rate: 1.0 });
    const g = N.w.g, q = on(N.s + 13.5, 2.4, _q); g.rotation.order = "YXZ"; g.position.set(q.x, q.y, q.z); g.rotation.set(q.p, q.h, 0); const cu = H.U.uCars.value; cu[0].set(q.x, q.z, Math.sin(q.h), Math.cos(q.h)); if (N.k < 1) { N.folk[0].look(c); for (const f of N.folk) f.update(dt, { sit: true }); } N.w.lights(1, 0.4 * Math.max(0, Math.sin(t * 0.9))); for (let i = 0; i < 5; i++) { const s = N.s + 36 + i * 25 + 4 * Math.sin(i * 2.2), r = on(s, 2.4, _q), there = s < LONG - 40; N.cars.put(i, r.x, there ? r.y : -40, r.z, r.h, { pitch: r.p, brake: Math.max(0, Math.sin(t * 0.8 - i)), k: there ? 1 : 0, wet: 0, t }); if (there) cu[i + 1].set(r.x, r.z, Math.sin(r.h), Math.cos(r.h)); else cu[i + 1].set(0, -9999, 0, 1); } N.cars.done();
    // the ring: where it is, as it goes on in 6.2
    N.head += WORD.v * dt; for (let i = 1; i < P.others.length; i++) { const o = round(N.head, i * RING.gap, P.others[i]); o.x += WORD.ring[0]; o.z += WORD.ring[1]; o.lamp = 1; o.brake = 0.35 + 0.35 * Math.max(0, Math.sin(t * 0.7 + i * 1.9)); }
    P.L.look(t > RISE.low * 0.6 ? _c.set(-95, 1, -34) : null); P.L.update(dt, { sit: true, idle: false });
    view(dt); P.door(0); P.busLamp.intensity = 0; P.head.intensity = 0; P.shade([], 0); P.wave(1, 1, 0);
    // the beam goes round; where it's over the water, the water shines
    const sp = N.spin += WORD.turn * dt, dx = Math.sin(sp), dz = -Math.cos(sp), U = P.S.U; P.beam(dx * 330, 15, -208.4 + dz * 330, 13, 0); { const c = P.cam.position, l = Math.hypot(c.x, c.z + 208.4), f = (dx * c.x + dz * (c.z + 208.4)) / l; N.beam.aim(_a.set(0, 27, -208.4), _b.set(dx * 340, 9, -208.4 + dz * 340), 15, 0.34 + 0.22 * Math.max(0, f), P.cam); } U.uA.value.set(dx * 26, -208.4 + dz * 26); U.uB.value.set(dx * 420, -208.4 + dz * 420); U.uW.value = 10; U.uOn.value = 0.5; U.uMin.value = lerp(2, 3.7, N.k); U.uUp.value = 0.22 * N.k; N.shine.uniforms.k.value = N.k; N.shine.uniforms.uV.value.set(P.cam.position.x - WORD.ring[0], P.cam.position.z - WORD.ring[1]).normalize(); U.uRoad.value = 0.5; H.U.uD.value.set(dx, dz); U.uMe.value.set(0, 900, 0, 0);
    P.set.hemi.intensity = 0.85; P.set.sun.intensity = 0.8 - 0.4 * N.k; P.set.sun.position.set(-3, 5, 4); P.update(dt); sounds();
    if (t > RISE.long && !N.ends) { N.ends = true; N.log.push("over"); const n = N; void fade(1, 1.1).then(() => { n.over = true; if (n.empty) n.empty(); }); }
}
/** First right behind her, up over the crest; then the lens rises and goes on ahead, till it all lies there. */
const FROM = { t: { back: 7.6, up: 2.35, side: 0.5, aim: [13, 1.5], fov: 54 }, w: { back: 6.6, up: 1.9, side: 1.0, aim: [13, 1.5], fov: 38 } }, TO = { t: { at: [-45, 100, 300], look: [-73, 44, 0], fov: 57 }, w: { at: [-36, 72, 222], look: [-66, 27, -20], fov: 33 } };
export const LENS = { FROM, TO };
function view(dt) {
    const cam = N.P.cam, up = cam.aspect < 1, a = FROM[up ? "t" : "w"], b = TO[up ? "t" : "w"], t = N.t, k = N.k = ease((t - RISE.low) / RISE.up), me = on(N.s, 2.4, _q), s = Math.sin(me.h), c = Math.cos(me.h);
    const bk = on(N.s - a.back, 2.4 + a.side, {}); _a.set(bk.x, Math.max(bk.y, me.y - 0.6) + a.up, bk.z); _b.set(me.x + s * a.aim[0], me.y + a.aim[1], me.z + c * a.aim[0]); const j = 0.25 * (t - RISE.low - RISE.up * 0.5) * k; _a.lerp(_c.set(b.at[0] + j, b.at[1] + j * 0.25, b.at[2] - j * 1.2), k); _b.lerp(_c.set(...b.look), ease((t - RISE.low * 0.7) / (RISE.up * 0.9)));
    _a.y += 0.02 * Math.sin(t * 0.9) * (1 - k); _m.lookAt(_a, _b, UP); cam.position.copy(_a); cam.quaternion.setFromRotationMatrix(_m); cam.fov = lerp(a.fov, b.fov, k); cam.near = 0.1 + 0.9 * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function sounds() { const { M } = N, k = N.k; M.tick(); M.to("rain-roof", 0.36 * (1 - k), { tc: 0.3 }); M.to("rain-ground", 0.10 + 0.10 * k, { tc: 0.3, wide: 1 }); M.to("sea-storm", 0.06 + 0.12 * k, { tc: 0.6, wide: 1, hz: 1400 }); M.to("wind-low", 0.10 + 0.14 * k, { tc: 0.6, wide: 1 }); A.updateEngine(N.v * (1 - 0.6 * k), 0, 0, 0, false, true); }
export const COND = {}, ACT = { /** The scene plays itself, to its end. */ riseover: () => new Promise(res => { const n = N; if (!n || n.over) res(); else n.empty = res; }) }, PLACES = {}, SETS = { lastrise: { need, enter: () => enter() } };
export const BEATS = [{ id: "lastrise", cut: true, from: { set: "lastrise", mirel: "none" }, steps: [["do", "riseover"]] }];
