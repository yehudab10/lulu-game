// features/fivemin/otherside.js — THE OTHER SIDE (chapter 2.3): the car tips over the edge of the reflection and drives on in 1962, above ground, in full colour; today hangs upside down in the wet road.
// Tipping: the old street hangs under today's road, feet to feet with it (turned round the middle line, so it's no mirror picture), and the car and the camera turn round that line, half a circle, while she drives on.
// Then the old street stands where today's stood, today is only drawn in the puddles, and nobody sees that she has been set somewhere else along the way. Back is the other half of the circle.
import * as THREE from "three";
import { ctx, hook, on } from "../../core/ctx.js";
import * as old from "./oldstreet.js";
import * as PP from "./people.js";
import { WET } from "./puddle.js";
import * as P from "./props.js";
import { hear } from "./ears.js";
import * as talk from "./talk.js";
import { overhead } from "./overhead.js";
import * as dry from "./drying.js";
import { street, streetPoint, toWorld } from "../town/plan.js";
import { skyWait } from "../atmos/life.js";
import { beside, Rehearsal, things } from "../../core/rehearse.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), PI = Math.PI;
/** secs: half a circle; wide: how far the houses stand back when one drives between them (kerb 5.6, fronts 9.0, as in today's street); in / meet / out: where she comes up, meets the two girls, goes back (metres along the old street); top: how fast. */
export const SIDE = { secs: 2.9, wide: 1.6, in: -222, meet: -23, out: 14, top: 8, y: 0.05 };
let O = null;

// ── the ground of 1962 ── (its puddles have today in them; the houses on the right throw their shade across, and at every corner the sun comes through)
function ground(T) {
    const u = { pic: { value: null }, mask: { value: T.M.t }, t: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, box: { value: new THREE.Vector4(WET.from, -WET.wide, WET.to - WET.from, 2 * WET.wide) }, eye: { value: new THREE.Vector3() }, turn: { value: 0 }, lin: { value: 1 }, car: { value: new THREE.Vector4(0, 0, 1, 0) }, stir: { value: 0 }, dry: { value: 0 }, rows: { value: T.rows.map(r => new THREE.Vector2(r[0], r[1])) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform sampler2D pic,mask;uniform float t,turn,lin,stir,dry;uniform vec2 res,rows[${T.rows.length}];uniform vec4 box,car;uniform vec3 eye;varying vec3 p;\n` + old.SKY + old.NOISE + old.CLOUDS + `
void main(){
  vec2 q=p.xz;float az=abs(q.y),m=texture2D(mask,(q-box.xy)/box.zw).r-.115-dry;m*=step(az,${WET.wide.toFixed(2)});vec3 v=p-eye;float d=length(v);v/=d;float g1=n2(q*7.)*.5+n2(q*23.)*.5,g2=n2(q*.7+3.);
  // dry: warm asphalt, worn where the wheels go, two pairs of rails; the kerb; the sidewalk in slabs
  float far=exp(-d*.03);vec3 k=vec3(.215,.180,.150)*(.80+.34*g1*far+.22*g2);for(int s=0;s<2;s++){float c=s==0?-2.:2.;float r=min(abs(q.y-c-.72),abs(q.y-c+.72));k=mix(k,vec3(.46,.40,.33),(1.-smoothstep(.035,.075+d*.0012,r))*.9);}
  if(az>5.6){vec2 e=abs(fract(vec2(q.x/1.5,(az-5.6)/1.7))-.5);k=vec3(.50,.43,.345)*(.88+.16*n2(floor(vec2(q.x/1.5,az/1.7))*3.1)+.08*g1*far);k*=1.-.35*smoothstep(.485,.497,max(e.x,e.y))*far;}k=mix(k,vec3(.60,.53,.43),smoothstep(5.52,5.56,az)*(1.-smoothstep(5.74,5.78,az)));
  // where a street crosses: its asphalt, up to the houses down there
  for(int i=0;i<3;i++){float c=abs(q.x-(i==0?-160.:i==1?-80.:6.)),in2=(1.-smoothstep(6.4,6.5,c))*step(5.5,az);k=mix(k,vec3(.215,.180,.150)*(.80+.34*g1*far+.22*g2),in2);k=mix(k,vec3(.60,.53,.43),(1.-smoothstep(.10,.14,abs(c-6.6)))*step(5.6,az));}
  // the sun, low from the front left… the shade of the houses on the right
  float in_=0.;for(int i=0;i<${T.rows.length};i++)in_=max(in_,smoothstep(rows[i].x-.3,rows[i].x+.3,q.x+(9.-q.y)*-.81)*(1.-smoothstep(rows[i].y-.3,rows[i].y+.3,q.x+(9.-q.y)*-.81)));
  float roof=2.6+1.5*h2(vec2(floor((q.x+(9.-q.y)*-.81)/10.),2.)),sh=in_*smoothstep(roof-.18,roof+.18,q.y);k*=mix(vec3(1.30,1.10,.80),vec3(.50,.54,.70),sh);
  // her own car's shadow
  vec2 e=q-car.xy;e=vec2(e.x*car.w-e.y*car.z,e.x*car.z+e.y*car.w);float under=1.-smoothstep(.6,1.2,length(e/vec2(1.15,2.35)));
  // wet: today, the right way round for nobody
  vec2 g=vec2(n2(q*1.7+vec2(t*.5,t*.2))-n2(q*1.7+vec2(.35-t*.3,t*.4)),n2(q*1.5+vec2(9.,t*.45))-n2(q*1.5+vec2(9.3,.3-t*.35)))*(.10+stir);
  vec2 s=gl_FragCoord.xy/res;s.x=mix(s.x,1.-s.x,turn);s+=g*vec2(.011,.026)*min(1.,9./d+.12);vec4 c=texture2D(pic,s);vec3 b=c.rgb/max(c.a,.01);b=mix(b*b,b,lin);
  float w=smoothstep(.487,.513,m),wet=smoothstep(.34,.5,m+.03*(g1-.5));float graze=pow(1.-abs(v.y),3.);k*=1.-.45*wet*(1.-w);k=mix(k,mix(vec3(.05,.055,.065)+b*.72,b*1.06,graze),w);k=mix(k,vec3(1.,.93,.80),smoothstep(.487,.512,m)*(1.-smoothstep(.515,.545,m))*.22);
  k*=1.-.72*under;k=mix(k,vec3(1.,.72,.39),1.-exp(-max(0.,d-14.)*.0042));gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 90, 1, 1).rotateX(-PI / 2).translate(-60, 0, 0), m); mesh.name = "smOldGround"; mesh.frustumCulled = false; return { mesh, u };
}
/** Its sky: only the half on that side of the road is painted. */
function sky() {
    const u = { t: { value: 0 }, low: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthTest: false, depthWrite: false, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float t,low;varying vec3 p;\n" + old.SKY + old.NOISE + old.CLOUDS + "void main(){vec3 v=normalize(p);if(v.y<-.004&&low<.5)discard;gl_FragColor=vec4(v.y<0.?vec3(1.,.72,.39):clouds(v,oldSky(v.y),t),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" });
    const s = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 16), m); s.name = "smOldSky"; s.frustumCulled = false; s.renderOrder = -1; return { mesh: s, u };
}

export const need = () => PP.ready("girls", "skater", "hurry", "hatter", "passer");
export function make(T) {
    const g = ground(T), k = sky(), half = !!(ctx.renderer && ctx.renderer.extensions.has("EXT_color_buffer_float")), root = new THREE.Group(); root.name = "smOtherSide"; root.visible = false; root.add(g.mesh); T.here.add(root); k.mesh.visible = false; ctx.scene.add(k.mesh);
    O = { T, g, sky: k, root, two: null, side: "today", go: null, th: 0, off: 0, stir: 0, close: 0, t: 0, rt: null, half, cam: new THREE.PerspectiveCamera(), folk: null, met: 0, back: null, hid: [], say: 0, q: null, wait: null, tier: ctx.gfx && ctx.gfx.tier }; O.q = new Rehearsal(getReady); O.cam.matrixAutoUpdate = O.cam.matrixWorldAutoUpdate = false; return O;
}
export const now = () => O;
// ── what the other side needs is there before she is ── (core/rehearse.js: a little a frame, from the first water on)
/** Nobody waits longer than so for it (s). */
const WAIT = 8, kindOf = () => ({ type: O.half ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: ctx.gfx && ctx.gfx.tier === "low" ? 0 : 4 });
/** Today's street as the puddles show it: a picture of its own, and for that three.js makes every shader of the town a second time. As it will be then: without her car, without the water. */
const without = fn => { const h = [O.T.here, ctx.car.obj, O.sky.mesh].map(o => [o, o.visible]); for (const [o] of h) o.visible = false; try { return fn(); } finally { for (const [o, v] of h) o.visible = v; } };
const PIC = { get scene() { return ctx.scene; }, cam: () => ctx.camera, target: () => kindOf(), under: without }, SCR = { get scene() { return ctx.scene; }, cam: () => ctx.camera, target: () => null, under: fn => fn(), loose: true }, PIC2 = { get scene() { return ctx.scene; }, cam: () => ctx.camera, target: () => kindOf(), under: without, loose: true };
const target = () => O.rt || (O.rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...kindOf() })), above = () => { const g = overhead(SIDE.in - 8, SIDE.out + 40); g.g.traverse(o => { if (o.material) o.material.userData.shadowOnly = true; }); /* (never on the screen itself: core/warm.js needn't make it for that) */ return g; };
const town = () => things(ctx.scene.children.filter(o => !keep(o))), _s = new THREE.Sphere(), _at = new THREE.Vector3();
/** What of the town stands round where she comes up (over there; or `at`: back in today). */
const round = (r, at) => { if (at) _at.copy(at); else _at.set(SIDE.in, 0, 0).applyMatrix4(O.T.here.matrixWorld); return town().filter(o => { const g = o.geometry; if (!g || !g.attributes.position) return false; if (!g.boundingSphere) g.computeBoundingSphere(); _s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); return _s.center.distanceTo(_at) < _s.radius + r; }); };
function* getReady(q) {
    if (!q.hurry) yield 45; let l = town(); yield "frame"; yield* q.shaders(l, PIC); yield* q.draws(l, PIC);
    if (!O.two) { const t = O.T.o.twin(); yield* q.shaders(t.g.children, SCR); O.two = t; O.root.add(t.g); yield "frame"; } yield* q.draws([O.g.mesh, O.sky.mesh], SCR); yield* q.draws(O.two.g.children, SCR, true);
    if (!O.over_) { const a = above(); yield "frame"; yield* q.shaders(a.g.children, PIC2); O.over_ = a; ctx.scene.add(a.g); } yield* q.draws(O.over_.g.children, PIC2, true);
    if (!O.folk) { const g = folk(); for (const p of g.next) { p(); yield; } O.folk = g; } l = things([O.folk.g]); yield* q.shaders(l, SCR); if (!O.folk.g.parent) O.root.add(O.folk.g); yield "frame"; yield* q.draws(l, SCR, true);
    l = round(70); yield "frame"; yield* q.draws(l, PIC, true);
    // (and whatever else comes into the street until she's at the edge; the room for the picture only shortly before)
    while (O && O.side === "today" && !O.go) { if (O.px && (O.wait || O.T.tram || O.T.tramGone)) { const t = target(); if (t.width !== O.px[0] || t.height !== O.px[1]) { t.setSize(...O.px); ctx.renderer.initRenderTarget(t); yield "frame"; } } q.ready = true; yield O.wait ? 0 : 30; l = town(); yield "frame"; yield* q.shaders(l, PIC); yield* q.draws(l, PIC); }
    // over there: the way back
    q.ready = true; while (O && (O.side !== "old" || O.go)) yield 5; if (!O || O.over) return; yield 60; q.ready = false;
    { const s = street(dry.WAY.street), p = streetPoint(s, dry.WAY.at, 0, {}), w = toWorld(p.x, p.z, {}), at = new THREE.Vector3(w.x, 0, w.z); l = round(130, at); yield "frame"; yield* q.shaders(l, PIC); yield* q.draws(l, PIC, true); l = town(); yield "frame"; yield* q.shaders(l, SCR); yield* q.draws(l, SCR); if (O.T.lot) { l = things([O.T.lot.g]); yield* q.shaders(l, PIC); yield* q.shaders(l, SCR); yield* q.draws(l, PIC, true); yield* q.draws(l, SCR); } yield* dry.ahead(q, PIC, SCR); }
    while (O && !O.over) { q.ready = true; yield O.wait ? 0 : 30; if (O.go) continue; l = town(); yield "frame"; yield* q.shaders(l, PIC); yield* q.draws(l, PIC); }
}
/** (all of it at once: whatever isn't there yet) */
export function warm() { if (!O || O.over) return; if (!O.two) { O.two = O.T.o.twin(); O.root.add(O.two.g); } target(); if (!O.folk) { O.folk = folk(); for (const p of O.folk.next) p(); } if (!O.folk.g.parent) O.root.add(O.folk.g); if (!O.over_) { O.over_ = above(); ctx.scene.add(O.over_.g); } }
/** Resolves once everything is there. A scene that begins over here is still dark then; so it is where the browser can't build a shader beside the game. (null: nobody has to wait) */
export const ready = () => (O && !O.q.ready && (O.side === "old" || !beside()) ? new Promise(res => { O.q.hurry = O.q.blind = true; O.wait = { t: 0, go: () => { if (O) O.q.blind = false; res(); }, dark: true }; }) : null);
hook("prerender", () => { if (!O || !O.q || ctx.state !== "playing") return; O.q.tick(); }, 9000.5);
/** Another graphics level: other shaders. */
on("gfx", () => { if (!O || O.over || O.tier === (ctx.gfx && ctx.gfx.tier)) return; O.tier = ctx.gfx && ctx.gfx.tier; if (O.rt) { O.rt.dispose(); O.rt = null; target(); } O.q.end(); if (!O.go) { O.q = new Rehearsal(getReady); O.q.hurry = !!O.wait; } });
/** Whoever begins in the sun afterwards needs none of it. */
export function none() { O.q.end(); }
/** She's back in today for good: nothing of it is needed any more. */
function letGo() { if (O.q) O.q.end(); if (O.folk) { O.folk.dispose(); O.folk = null; } if (O.over_) { O.over_.dispose(); O.over_ = null; } if (O.two) { O.two.g.removeFromParent(); } if (O.rt) { O.rt.dispose(); O.rt = null; O.g.u.pic.value = null; } }

/** Held upright there's only a strip of the street to see: no wider sidewalks then, so that both sides of it are in the picture. */
const tall = () => ctx.camera.aspect < 1, wide = () => (tall() ? 0 : SIDE.wide);
export const turned = () => { if (O && (O.side === "old" || O.side === "between" && O.go && O.go.way === "in")) O.T.wide(wide()); };
/** Over there from the first picture on. */
export function enter() { warm(); O.side = "old"; O.off = 0; O.root.visible = O.sky.mesh.visible = true; place(); O.T.wide(wide()); O.T.along(SIDE.in); }

// ── half a circle ──
/** in: down, into 1962. back: up again; `set()` puts her on whatever street she comes up on, in the first moment, while only the puddles show it. → done */
export function tip(way, set) {
    return new Promise(res => { const go = () => { if (!O) return; warm(); O.go = { way, t: 0, set, swapped: false, res }; hear(way === "in" ? "puddle.tip" : "puddle.back"); }; if (!O.q.ready) { O.q.hurry = true; O.wait = { t: 0, go }; } else go(); });      // (she was faster than it: the car rolls on through the water until it's there)
}
const place = () => { const T = O.T; O.root.rotation.x = O.side === "old" ? 0 : PI; O.root.position.set(O.off, 0, 0); };
function rolling(dt) {
    const G = O.go, T = O.T; if (!G) return; G.t += dt; const k = cl(G.t / SIDE.secs), stirIn = 0.32;
    O.stir = G.t < stirIn ? G.t / stirIn : Math.max(0, 1 - (G.t - stirIn) / 0.5);
    if (!G.swapped && G.t >= stirIn) {        // (the water is all rings now: this is when it becomes another water)
        G.swapped = true; if (G.way === "in") { O.off = T.w_.x - SIDE.in; T.wide(wide()); } else { const x = T.w_.x; G.set(); T.at(); O.off = T.w_.x - x; } O.side = "between"; O.root.visible = O.sky.mesh.visible = true; place();
    }
    const a = ease(ease(cl((G.t - stirIn) / (SIDE.secs - stirIn)))); O.th = !G.swapped ? 0 : G.way === "in" ? a * PI : PI + a * PI; if (!G.swapped && G.way === "back") O.th = 0;
    if (k >= 1) {
        O.th = 0; O.go = null; O.stir = 0.6;
        if (G.way === "in") { T.along(T.w_.x - O.off); O.off = 0; O.side = "old"; O.t = 0; } else { O.side = "today"; O.root.visible = O.sky.mesh.visible = false; T.wide(T.narrow()); O.over = true; letGo(); }
        place(); G.res();
    }
}

// ── everybody's out ──
/** Along the kerbs, now on one side and now on the other, never more than about ten metres to the next: x, which side (1: on the right), how fast toward her. */
const PASS = [[-204, 1, 0], [-198, -1, 0], [-189, 1, 0.8], [-182, -1, 0], [-172, 1, 0], [-167, -1, 0.7], [-150, -1, 0], [-141, 1, 0], [-117, -1, 0], [-108, 1, 0.8], [-99, -1, 0], [-89, 1, 0], [-72, -1, 0.8], [-64, 1, 0], [-54, -1, 0], [-45, 1, 0]];
/** next: one of them each (called in turn, all before anybody is seen) */
function folk() {
    const g = new THREE.Group(); g.name = "smFolk62"; const all = [], next = [], add = (p, x, z, h, o = {}) => { p.obj.position.set(x, 0, z); p.obj.rotation.y = h; g.add(p.obj); P.foot(p.obj); const q = { p, x, z, h, x0: x, ...o }; all.push(q); return q; };
    const F = { g, all, next, show(on) { g.visible = on; }, dispose() { for (const q of all) if (q.p.dispose) q.p.dispose(); g.removeFromParent(); } };
    PASS.forEach(([x, s, v], i) => next.push(() => add(PP.passer(i < 8 ? i : (i * 3 + 1) % 8), x, s * (v ? 6.25 : 5.95), v ? -PI / 2 : s > 0 ? -2.6 : -0.54, { v: -v, near: 40 })));
    next.push(() => { F.sk = add(PP.skater(), -160, -5.0, -PI / 2, { skate: true, near: 34, v: -3, c: 0 }); }, () => { F.hu = add(PP.hurry(), -128, 5.95, -PI / 2, { v: -1.6, near: 30 }); }, () => { F.ha = add(PP.hatter(), -130.9, -6.1, -0.45, { v: 0, near: 34 }); }, () => { F.gi = add(PP.girls(), SIDE.meet + 16, 6.1, -PI / 2, { v: 0, near: 0 }); });
    return F;
}
const _h = new THREE.Vector3();
function people(dt) {
    const F = O.folk, T = O.T, on = O.side === "old" || O.side === "between"; if (!F || !on || O.over) return; F.show(true); const x = T.w_.x - O.off, z = T.w_.z, v = ctx.car.speed, see = ctx.gfx && ctx.gfx.tier === "low" ? 36 : 46;
    // the girl on skates and the young man in a hurry come toward her; the girl swings across the water in front of the car, so that everybody sees what she has on her feet
    { const k = F.sk, h = F.hu; if (!k.called && k.x - x < 24) { k.called = 1; k.p.act("call"); hear("puddle.skates", -0.6); } if (k.x - x < 9.4 && O.side === "old") { k.p.side = "R"; k.c = Math.min(1, k.c + dt / 2.7); } const on = Math.sin(k.c * PI), z = lerp(k.z, 4.5, ease(k.c)), vz = dt > 0 ? (z - k.p.obj.position.z) / dt : 0; k.v = lerp(-3, 0.5, cl(on * 2.4)); k.p.obj.position.z = z; k.p.obj.rotation.y = Math.atan2(Math.min(k.v, -1.6 * cl(on * 3)), vz); k.fast = Math.hypot(k.v, vz); O.cross = k.x - x < 14 && k.c < 1; O.up = lerp(O.up || 0, k.c > 0 && k.c < 0.8 ? 1 : 0, 1 - Math.exp(-dt * 2.6)); if (!h.hat && h.x - x < 17) { h.hat = 1; h.p.act("hat"); } }
    // the two of them start out when the car is near enough to meet them in the sun at the corner
    { const g = F.gi; if (!O.met && x > SIDE.meet - 45) { O.met = 1; } if (O.met) g.v = lerp(g.v, O.said && g.x - x < 3.2 ? -0.35 : -0.92, 1 - Math.exp(-dt * 2)); }
    for (const q of F.all) { q.x += (q.v || 0) * dt; const o = q.p.obj; o.position.x = q.x; const d = q.x - x; o.visible = d > -16 && d < see; if (!o.visible) continue; const hello = q === F.gi ? O.said : d < q.near && d > -9; q.p.update(dt, { walk: Math.abs(q.v || 0) / 1.12, skate: q.skate ? q.fast : 0, hello: hello ? _h.copy(ctx.car.pos).setY(1.1) : null }); }
}
/** How far away the two girls are, ahead of her (m). */
export const girls = () => (O && O.folk ? O.folk.gi.x - (O.T.w_.x - O.off) : 1e9);
export const past = () => !!O && O.side === "old" && girls() < -7;

export function tick(dt) {
    if (!O) return; O.t += dt; if (!O.over && (O.go || O.side === "old" || O.T.tram)) skyWait(20); if (O.wait && (O.q.ready || (O.wait.t += dt) > (O.side === "old" && !O.wait.dark ? 2.5 : WAIT))) { const w = O.wait; O.wait = null; w.go(); } rolling(dt); if (!O.go && O.stir > 0) O.stir = Math.max(0, O.stir - dt * 2.4); if (O.two && O.root.visible) { const x = O.T.w_.x - O.off, see = ctx.gfx && ctx.gfx.tier === "low" ? 90 : 135; for (const b of O.T.o.bits) b.visible = Math.abs(b.userData.mid - x) < see; O.two.sync(); } people(dt);
    O.lift = lerp(O.lift || 0, O.side === "old" && !O.go ? 1 : 0, 1 - Math.exp(-dt * 1.6));
    O.close = lerp(O.close, O.side === "old" && O.said && girls() > -0.6 ? 1 : 0, 1 - Math.exp(-dt * 1.2));
}
/** Down there the street is hers to drive, between the kerbs; with no hand on anything it goes on by itself, slowly. Tipping, nobody steers. */
export function controls(ctl, dt) {
    const T = O.T, c = ctx.car, tipping = !!O.go, hands = Math.abs(ctl.steer) > 0.1 || ctl.throttle > 0.05 || ctl.brake > 0.05; O.idle = hands ? 0 : (O.idle || 0) + dt; const z = T.w_.z, a = T.w_.a, near = O.said && !past(), top = tipping ? 7.5 : near ? (talk.log.includes("driveslower") ? 0.9 : 2.2) : O.cross ? 1.6 : O.met && girls() > 0 ? 5 : SIDE.top, self = tipping || O.idle > 2.5;
    const hold = () => cl(-(((tall() ? 0.7 : 1.75) - z) * 0.12 - a) * -2.2, -1, 1);
    if (self) { ctl.steer = hold(); ctl.throttle = c.speed < (tipping ? 7 : near || O.cross ? top - 0.1 : 5.6) ? 0.5 : 0; ctl.brake = 0; ctl.analog = true; ctl.hold = ctl.fine = false; }
    else { const out = Math.max(0, Math.abs(z) - 1.9); if (out > 0) ctl.steer = lerp(ctl.steer, cl(-((Math.sign(z) * 1.6 - z) * 0.16 - a) * -2.4, -1, 1), cl(out / 0.7)); if (Math.cos(a) < 0.35) ctl.steer = hold(); O.rest = Math.abs(ctl.steer) > 0.1 && !out ? 0 : (O.rest || 0) + dt; if (O.rest > 0.3 && !out) { ctl.steer = hold() * cl((O.rest - 0.3) / 0.7); ctl.fine = false; ctl.analog = true; } }
    if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + 0.5) ctl.brake = Math.max(ctl.brake, near ? 0.22 : 0.35); } ctl.boost = ctl.handbrake = false;
}

// ── the picture ──
const _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _p = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector4(), _w = new THREE.Vector4(), UP = new THREE.Vector3(0, 1, 0), _e = new THREE.Vector3(), _col = new THREE.Color();
const SUN = new THREE.Color("#ffd49a"), SKYL = new THREE.Color("#a9bfe0"), EARTH = new THREE.Color("#8c6a4c");
/** Whatever was changed for one frame's picture is put back before anything else looks at it. */
function undo() { if (!O) return; if (O.back) { const [o, p, r, p1] = O.back; if (o.position.equals(p1)) o.position.copy(p); o.rotation.set(r.x, ctx.car.h, r.z); O.back = null; } for (const o of O.hid) o.visible = true; O.hid.length = 0; const L = ctx.lights; if (O.lit && L) { L.sun.position.copy(O.lit[0]); L.hemi.position.copy(O.lit[1]); L.hemi.groundColor.copy(O.lit[2]); L.sun.color.copy(O.lit[3]); O.lit = null; } }
hook("tick", undo, 1100); hook("prerender", undo, 10000);
const keep = o => o === O.T.here || o === O.sky.mesh || o.isLight || o.isCamera || o === ctx.lights.sun.target || o === ctx.car.obj || !!(ctx.lights.spot && o === ctx.lights.spot.target);
/** She turns, and the camera with her; the world stays where it is. */
hook("prerender", (dt, cam) => {
    if (!O || ctx.state !== "playing") return; cam = cam || ctx.camera; const T = O.T, c = ctx.car, L = ctx.lights;
    if (O.up > 0.004 && O.side === "old") { const k = O.up * (cam.aspect < 1 ? 1.5 : 1.3); cam.position.y += k; cam.quaternion.multiply(_q.setFromAxisAngle(_d.set(1, 0, 0), -0.12 * k)); cam.updateMatrixWorld(); }       // (over their heads, while the girl goes by in front)
    if (O.close > 0.002) {       // for the two of them: once, slowly, over Mirel's shoulder
        const k = ease(O.close), gi = O.folk.gi, tall = cam.aspect < 1, by = ease(cl((5 - girls()) / 4)); _e.set(T.w_.x - (tall ? 1.7 : 1.9), tall ? 1.85 : 1.72, T.w_.z + 1.3 + by * 0.9).applyMatrix4(T.here.matrixWorld); _a.set(Math.max(gi.x, T.w_.x - 0.4) - (tall ? 0 : 0.5), 1.42, lerp(gi.z, T.w_.z, tall ? 0.08 : 0.2)).applyMatrix4(T.here.matrixWorld); _m.lookAt(_e, _a, UP); cam.position.lerp(_e, k); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), k); cam.updateMatrixWorld();
    }
    if (O.th) {
        _p.set(0, SIDE.y, 0).applyMatrix4(T.here.matrixWorld); _d.set(1, 0, 0).transformDirection(T.here.matrixWorld); _q.setFromAxisAngle(_d, O.th); _r.makeTranslation(_p.x, _p.y, _p.z).multiply(_m.makeRotationFromQuaternion(_q)).multiply(_m.makeTranslation(-_p.x, -_p.y, -_p.z));
        O.back = [c.obj, c.obj.position.clone(), c.obj.rotation.clone()]; c.obj.position.applyMatrix4(_r); c.obj.quaternion.premultiply(_q); cam.position.applyMatrix4(_r); cam.quaternion.premultiply(_q); cam.updateMatrixWorld(); c.obj.updateMatrixWorld(true); O.back.push(c.obj.position.clone());       // (she has moved on by the time "tick" comes: only a car that still stands as it was drawn is put back)
    }
    O.sky.mesh.position.setFromMatrixPosition(cam.matrixWorld); O.sky.mesh.rotation.set(O.side === "between" ? PI : 0, 0, 0); O.sky.u.t.value = O.g.u.t.value = T.t; O.sky.u.low.value = O.side === "old" ? 1 : 0;
}, 40);
/** Which of the two she's on, right now, in the picture. (Tipping, it's the eye that counts: it goes through the road before the car is halfway round.) */
export const under = () => !!O && (O.side === "old" || O.side === "between" && !!O.below);
/** How the light is where she is: today cool (puddle.js does that), over there a low warm sun. */
function light() {
    const L = ctx.lights; if (!L || !under()) return; const s = O.side === "old" ? 1 : -1; O.lit = [L.sun.position.clone(), L.hemi.position.clone(), L.hemi.groundColor.clone(), L.sun.color.clone()];
    _d.set(-0.42, 0.62, 0.52).transformDirection(O.T.here.matrixWorld); if (s < 0) { _d.y *= -1; _d.sub(_c.set(0, 0, 1).transformDirection(O.T.here.matrixWorld).multiplyScalar(2 * _d.dot(_c))); } L.sun.position.copy(L.sun.target.position).addScaledVector(_d, 60); L.sun.color.copy(SUN); L.sun.intensity = PP.LIGHT62.sun.intensity; L.hemi.position.set(0, s, 0); L.hemi.color.copy(SKYL); L.hemi.groundColor.copy(EARTH); L.hemi.intensity = PP.LIGHT62.sky.intensity;
}
/** Today, for the puddles over there: straight through the road while the two are feet to feet; mirrored once the old street stands up. */
function today(cam, size, fine) {
    const r = ctx.renderer, v = O.cam, w = Math.max(4, Math.round(size.x * fine)), h = Math.max(4, Math.round(size.y * fine)), mir = O.side === "old"; const R = target(); if (R.width !== w || R.height !== h) R.setSize(w, h); cam.updateMatrixWorld(); const y = O.T.here.matrixWorld.elements[13] + 0.12;
    if (mir) { cam.matrixWorld.extractBasis(_a, _b, _c); _p.setFromMatrixPosition(cam.matrixWorld); _p.y = 2 * y - _p.y; _a.y *= -1; _a.negate(); _b.y *= -1; _c.y *= -1; v.matrixWorld.makeBasis(_a, _b, _c).setPosition(_p); } else v.matrixWorld.copy(cam.matrixWorld);
    // (upright one looks up the middle of the street, where today has only sky: the houses come nearer from both sides, and are a little taller)
    const up = mir && tall() ? O.lift || 0 : 0; if (up > 0.001) { _m.makeScale(1, 1 / lerp(1, 1.3, up), 1 / lerp(1, 0.6, up)); _r.copy(O.T.here.matrixWorld).multiply(_m).multiply(_m.copy(O.T.here.matrixWorld).invert()); v.matrixWorld.premultiply(_r); }
    v.matrixWorldInverse.copy(v.matrixWorld).invert(); v.near = cam.near; v.far = cam.far; v.layers.mask = cam.layers.mask; const M = v.projectionMatrix.copy(cam.projectionMatrix);
    // (cut off at the road: nothing that's under it gets into this picture)
    _w.set(0, 1, 0, -y).applyMatrix4(_m.copy(v.matrixWorld).transpose()); { const e = M.elements; _v.set((Math.sign(_w.x) + e[8]) / e[0], (Math.sign(_w.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); const f = 2 / _w.dot(_v); if (isFinite(f) && Math.abs(f) < 1e4) { e[2] = _w.x * f; e[6] = _w.y * f; e[10] = _w.z * f + 1; e[14] = _w.w * f; } } v.projectionMatrixInverse.copy(M).invert();
    const was = r.getRenderTarget(), sa = r.shadowMap.autoUpdate, a = r.getClearAlpha(), au = r.info.autoReset, hv = O.T.here.visible, cv = ctx.car.obj.visible, sv = O.sky.mesh.visible; r.getClearColor(_col); const c0 = r.info.render.calls, t0 = r.info.render.triangles;
    try { r.info.autoReset = false; r.shadowMap.autoUpdate = false; O.T.here.visible = ctx.car.obj.visible = O.sky.mesh.visible = false; if (mir) { const g = O.over_.g; g.matrix.copy(O.T.here.matrixWorld); g.matrixWorldNeedsUpdate = true; g.visible = true; } r.setClearColor(0, 0); r.setRenderTarget(O.rt); r.clear(); ctx.rawRender(ctx.scene, v); } finally { r.setRenderTarget(was); r.setClearColor(_col, a); r.shadowMap.autoUpdate = sa; r.info.autoReset = au; O.over_.g.visible = false; O.T.here.visible = hv; ctx.car.obj.visible = cv; O.sky.mesh.visible = sv; }
    O.T.cost.draws = r.info.render.calls - c0; O.T.cost.tris = r.info.render.triangles - t0; const u = O.g.u; u.pic.value = O.rt.texture; u.res.value.copy(size); u.turn.value = mir ? 1 : 0; u.lin.value = 1;
}
/** Called by puddle.js right before the draw. → true: it has made the picture for the water itself */
export function draw(cam, size, fine) {
    if (O) O.px = [Math.max(4, Math.round(size.x * fine)), Math.max(4, Math.round(size.y * fine))]; if (!O || !O.root.visible) return false; const u = O.g.u, T = O.T; u.stir.value = O.stir * 3; u.dry.value = tall() ? 0.05 : 0; O.root.updateWorldMatrix(true, true); u.eye.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(O.root.matrixWorld).invert()); u.car.value.set(T.w_.x - O.off, T.w_.z, T.w_.fx, T.w_.fz);
    O.below = cam.matrixWorld.elements[13] < T.here.matrixWorld.elements[13] + SIDE.y; const me = under(); if (me) T.sh.mesh.visible = T.wave.mesh.visible = false; if (me && !(O.wait && O.wait.dark)) today(cam, size, fine); light(); if (O.side === "old") for (const o of ctx.scene.children) if (o.visible && !keep(o)) { O.hid.push(o); o.visible = false; } return me;
}
export function dispose() { if (!O) return; undo(); const o = O; o.q.end(); O = null; if (o.folk) o.folk.dispose(); if (o.over_) o.over_.dispose(); o.g.mesh.geometry.dispose(); o.g.mesh.material.dispose(); o.sky.mesh.removeFromParent(); o.sky.mesh.geometry.dispose(); o.sky.mesh.material.dispose(); o.root.removeFromParent(); if (o.rt) o.rt.dispose(); }
