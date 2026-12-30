// features/fivemin/ropeset.js — 6.6, THE PLACE (chapter 6, docs/next/five/bigwater.md; rope.js plays on it): the sea of waterset.js with a straight road under it, Lulu's car at the turn-off, Malka's minibus across half of it, and at the other
// end the tower with its door and the one small window. Metres; her car stands at 0,0 and looks up −z, the door is at z = ROPE.door; the water's top is y = 0, the road lies `deep` under it.
//   const P = makePlace({ low, deep, cars })   P.level(deep): how high the water is (less than nothing: the road is dry, and one sees the hump) · P.at(x, z, turned): where her car is · P.others: the cars out there, if there are any
//   P.S: the sea · P.bus · P.door(k) open 0…1 · P.lights({ th, on, at }) · P.shade(list) · P.wave(k, side) · P.rings(x, z)
import * as THREE from "three";
import { models, cloneWithColors } from "../../models.js";
import { SKINS } from "../../car.js";
import { ctx } from "../../core/ctx.js";
import * as F from "./neighbors.js";
import * as B from "./props.js";
import { END, NOISE } from "./storm.js";
import { makeWater } from "./waterset.js";
import { hump } from "./humpset.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** How deep the water is over the road (m): the page says ankles; the other two are only there to be compared (try=rope&deep=shin) */
export const DEEP = { ankle: 0.09, shin: 0.20, knee: 0.36 };
/** door: where the door is · bus [x, z, turned]: where the minibus stands · lamps: where her two headlights are · room: the little house at the tower's foot, x from, to, how deep, how high; its door and its window, x from, to */
export const ROPE = { door: -201, bus: [-5.1, -7.5, -0.10], lamps: [0.62, 0.72, -2.36], room: [-2.1, 2.1, 3.4, 2.5], way: [-1.45, -0.50, 1.95], win: [0.25, 1.45, 1.02, 1.80] };

export function makePlace({ low = false, deep = DEEP.ankle, cars = 0 } = {}) {
    const S = makeWater({ low, line: { x: () => 0, end: -ROPE.door + 2, coins: [] }, tower: [0, ROPE.door - 7.4], isle: false, cars }), set = S.set, scene = S.scene, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o)), lit = (c, k) => std(c, { emissive: c, emissiveIntensity: k });
    const own = o => { o.traverse(q => { if (q.isMesh) set.own(q.geometry, q.material); }); return o; }, U = S.U, glow = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

    // ── her car ──
    const sk = SKINS[ctx.car.skinKey] || SKINS.pink, car = new THREE.Group(), body = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark }); body.traverse(o => { if (/^(Driver|Hair_)/.test(o.name || "")) o.visible = false; }); car.add(body); car.rotation.y = PI; car.position.y = -deep; scene.add(car); const L = F.lulu(); F.atWheel(L, body);

    // ── Malka's minibus ── only as much of it as one sees from outside: a floor, a roof, a side with windows, an open door in it, benches, and one lamp
    let sash = null; const bus = new THREE.Group(), DOOR = { z: [-2.35, -1.45], floor: 0.40, step: 0.19 }; bus.position.set(ROPE.bus[0], -deep, ROPE.bus[1]); bus.rotation.y = ROPE.bus[2]; bus.scale.z = -1; /* (it comes from the tower's side: its front looks at her) */ scene.add(bus); {
        const W = 1.05, H = 2.45, z0 = -3.1, z1 = 3.1, cream = std("#d9cda9", { roughness: 0.45 }), band = std("#7d2f38", { roughness: 0.45 }), dark = std("#15171c"), inside = std("#8d8468"), rub = std("#101114"), glass = std("#0d1420", { roughness: 0.42, transparent: true, opacity: 0.42 }), G = [], box = (w, h, d, m, x, y, z) => { const o = B.box(w, h, d, m, x, y, z); G.push(o); return o; };
        box(W * 2, 0.10, z1 - z0, dark, 0, DOOR.floor - 0.05, 0); box(W * 2, 0.08, z1 - z0, cream, 0, H, 0); box(W * 2 - 0.1, 0.02, z1 - z0 - 0.1, inside, 0, H - 0.05, 0);
        // far side, back, front
        box(0.06, 0.70, z1 - z0, cream, -W, 0.62, 0); box(0.05, 0.12, z1 - z0, band, -W - 0.01, 0.86, 0); box(W * 2, 0.95, 0.06, cream, 0, 0.75, z0); box(W * 2, 0.95, 0.06, cream, 0, 0.75, z1); for (const x of [-W, W]) for (const z of [z0, -1.40, 0.1, 1.6, z1]) box(0.07, H - 0.97, 0.09, cream, x, 0.97 + (H - 0.97) / 2, z);
        for (const [a, b] of [[z0, -1.40], [-1.40, 0.1], [0.1, 1.6], [1.6, z1]]) box(0.02, H - 1.09, b - a, glass, -W, 0.97 + (H - 0.97) / 2, (a + b) / 2);
        // the side one sees: from the door back, and the bit before it
        box(0.06, 0.70, z1 - DOOR.z[1], cream, W, 0.62, (z1 + DOOR.z[1]) / 2); box(0.05, 0.12, z1 - DOOR.z[1], band, W + 0.01, 0.86, (z1 + DOOR.z[1]) / 2); box(0.06, H - 0.3, DOOR.z[0] - z0, cream, W, 0.30 + (H - 0.3) / 2, (DOOR.z[0] + z0) / 2); box(0.08, 0.16, DOOR.z[1] - DOOR.z[0] + 0.1, cream, W, H - 0.12, (DOOR.z[0] + DOOR.z[1]) / 2);
        for (const [a, b] of [[-1.40, 0.1], [0.1, 1.6], [1.6, z1]]) { const o = box(0.02, H - 1.09, b - a, glass, W, 0.97 + (H - 0.97) / 2, (a + b) / 2); if (a < -1) sash = o; }
        box(0.42, 0.05, DOOR.z[1] - DOOR.z[0], std("#3a3d44"), W + 0.12, DOOR.step, (DOOR.z[0] + DOOR.z[1]) / 2); const rail = B.cyl(0.018, 0.018, 1.1, std("#c9cdd2", { metalness: 0.6, roughness: 0.3 }), W - 0.05, 1.1, DOOR.z[0] + 0.05, 10); G.push(rail);
        // the door, folded back along the side
        box(0.05, 1.85, 0.44, cream, W + 0.10, 1.32, DOOR.z[0] - 0.27);
        for (let i = 0; i < 3; i++) { const z = -0.55 + i * 1.15; for (const x of [-0.58, 0.58]) { box(0.80, 0.10, 0.44, std("#4a2f36"), x, 0.82, z); box(0.80, 0.40, 0.09, std("#4a2f36"), x, 1.02, z + 0.24); } }
        for (const x of [-1, 1]) for (const z of [-2.75 + 0.9, 2.0]) { const w = B.cyl(0.36, 0.36, 0.22, rub, x * (W - 0.1), 0.34, z + (x > 0 && z < 0 ? 1.15 : 0), 18); w.rotation.z = PI / 2; G.push(w); }
        for (const x of [-0.75, 0.75]) box(0.24, 0.16, 0.04, lit("#ff3b22", 0.6), x, 0.72, z1 + 0.03);
        for (const o of G) bus.add(o); own(bus);
    }
    const sash0 = sash.position.y, busLamp = new THREE.PointLight("#ffc983", 0, 7, 1.5); busLamp.position.set(0.1, 2.15, -1.6); bus.add(busLamp);

    // ── the tower's foot: a little house of whitewash, a door, a window ──
    let back = null; const foot = new THREE.Group(), [rx0, rx1, rd, rh] = ROPE.room, [dx0, dx1, dh] = ROPE.way, [wx0, wx1, wy0, wy1] = ROPE.win, hinge = new THREE.Group(), pane = new THREE.Group(); foot.position.set(0, -0.02, ROPE.door); scene.add(foot); {
        const lime = std("#85837b", { roughness: 0.95 }), T = 0.16, wall = (x0, x1, y0, y1) => foot.add(B.box(x1 - x0, y1 - y0, T, lime, (x0 + x1) / 2, (y0 + y1) / 2, 0)), trim = std("#e7e0cf"), teal = std("#3d6a72", { roughness: 0.55 });
        wall(rx0, dx0, 0, rh); wall(dx0, dx1, dh, rh); wall(dx1, wx0, 0, rh); wall(wx0, wx1, 0, wy0); wall(wx0, wx1, wy1, rh); wall(wx1, rx1, 0, rh); for (const x of [rx0, rx1]) foot.add(B.box(T, rh, rd, lime, x, rh / 2, -rd / 2)); const roof = B.box(rx1 - rx0 + 0.6, 0.12, rd + 0.6, std("#5b2a25"), 0, rh + 0.30, -rd / 2 + 0.1); roof.rotation.x = 0.13; foot.add(roof);
        // (inside it's warm: she never let the stove go out)
        foot.add(B.box(rx1 - rx0, rh, 0.05, (back = lit("#d8a860", 0.40)), 0, rh / 2, -rd + 0.1), B.box(rx1 - rx0, 0.04, rd, lit("#7a5636", 0.30), 0, 0.02, -rd / 2), B.box(rx1 - rx0, 0.04, rd, lit("#b08a56", 0.25), 0, rh - 0.02, -rd / 2)); for (const s of [-1, 1]) foot.add(B.box(0.03, rh, rd - 0.1, lit("#c79a58", 0.42), s * (rx1 - 0.10), rh / 2, -rd / 2));
        for (const x of [dx0 - 0.05, dx1 + 0.05]) foot.add(B.box(0.10, dh + 0.1, T + 0.06, trim, x, dh / 2 + 0.05, 0)); foot.add(B.box(dx1 - dx0 + 0.2, 0.10, T + 0.06, trim, (dx0 + dx1) / 2, dh + 0.05, 0), B.box(dx1 - dx0 + 0.3, 0.07, 0.42, std("#77736a"), (dx0 + dx1) / 2, 0.02, 0.16));
        hinge.position.set(dx1, 0.05, 0.02); foot.add(hinge); hinge.add(B.box(dx1 - dx0, dh - 0.06, 0.05, teal, -(dx1 - dx0) / 2, dh / 2, 0)); for (const y of [0.55, 1.35]) hinge.add(B.box(0.62, 0.56, 0.02, std("#4a7b84", { roughness: 0.5 }), -(dx1 - dx0) / 2, y, 0.03)); const k = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 9), std("#c9a24a", { metalness: 0.5, roughness: 0.35 })); k.position.set(-(dx1 - dx0) + 0.10, 0.95, 0.07); hinge.add(k); const kr = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 20), std("#30343b", { metalness: 0.5 })); kr.position.set(-(dx1 - dx0) / 2, 1.18, 0.05); hinge.add(kr);
        for (const [w, h, x, y] of [[wx1 - wx0 + 0.16, 0.08, (wx0 + wx1) / 2, wy0], [wx1 - wx0 + 0.16, 0.08, (wx0 + wx1) / 2, wy1], [0.08, wy1 - wy0, wx0, (wy0 + wy1) / 2], [0.08, wy1 - wy0, wx1, (wy0 + wy1) / 2], [0.035, wy1 - wy0, (wx0 + wx1) / 2, (wy0 + wy1) / 2]]) pane.add(B.box(w, h, T + 0.05, trim, x, y, 0)); foot.add(pane); own(foot);
    }
    const stove = new THREE.PointLight("#ffb765", 0, 9, 1.5); stove.position.set(-0.4, 1.85, ROPE.door - 1.5); scene.add(stove); const spill = new THREE.PointLight("#ffb765", 0, 8, 1.4); spill.position.set(-0.95, 1.35, ROPE.door + 0.15); scene.add(spill);

    // ── her headlights ── one light for the people in it (as strong as the picture needs, wherever they are), and the strip on the water
    const head = new THREE.SpotLight("#ffe7bd", 0, 0, 0.30, 0.55, 0), aim = new THREE.Object3D(); head.position.set(0, ROPE.lamps[1], ROPE.lamps[2]); head.target = aim; scene.add(head, aim);
    // what they throw behind them: long, soft, all the way toward the door
    const NS = 12, sg = new THREE.PlaneGeometry(1, 1, 1, 10); sg.rotateX(-PI / 2); sg.translate(0, 0, -0.5); const shades = new THREE.InstancedMesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: "varying vec2 v;void main(){v=vec2(position.x*2.,-position.z);vec3 p=position;p.x*=mix(.42,1.5,v.y);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}", fragmentShader: "varying vec2 v;uniform float k;void main(){float w=mix(.55,.95,v.y),a=(1.-smoothstep(.35*w,w,abs(v.x)))*pow(1.-v.y,1.35);gl_FragColor=vec4(.002,.004,.007,a*k*.86);}" }), NS); shades.frustumCulled = false; shades.renderOrder = 0; scene.add(shades); set.own(sg, shades.material);

    // ── a wave: a low white line that comes from the side, and rings round everybody's ankles ──
    const WU = { uT: U.uT, uK: { value: 0 } }, wg = new THREE.PlaneGeometry(3.4, 90, 1, 1); wg.rotateX(-PI / 2); const crest = new THREE.Mesh(wg, new THREE.ShaderMaterial({ ...glow, side: THREE.DoubleSide, defines: { OCT: 2 }, uniforms: WU, vertexShader: "varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec2 v;varying vec3 w;uniform float uT,uK;
${NOISE}
void main(){float n=vn(vec2(w.z*.55,uT*.7)),x=v.x+(n-.5)*.22,f=vn(vec2(w.x*3.+uT*1.5,w.z*3.4)),a=(exp(-pow((x-.62)*13.,2.))*.9+smoothstep(.05,.6,x)*(1.-smoothstep(.6,.72,x))*.34*f)*(.35+f)*(1.-smoothstep(.3,.5,abs(v.y-.5)));float l=.30+.9*exp(-w.x*w.x*.10);gl_FragColor=vec4(vec3(.42,.52,.62)*a*uK*l,1.);${END}}` })); crest.frustumCulled = false; crest.renderOrder = 1; crest.position.y = 0.015; scene.add(crest); set.own(wg, crest.material);
    const NR = 30, rg = new THREE.PlaneGeometry(1, 1); rg.rotateX(-PI / 2); const rk = new THREE.InstancedBufferAttribute(new Float32Array(NR).fill(9), 1).setUsage(THREE.DynamicDrawUsage); rg.setAttribute("age", rk); const ring = new THREE.InstancedMesh(rg, new THREE.ShaderMaterial({ ...glow, vertexShader: "attribute float age;varying vec2 v;varying float a;void main(){v=position.xz*2.;a=age;vec3 p=position*(.25+age*.95);gl_Position=age>1.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}", fragmentShader: `varying vec2 v;varying float a;void main(){float r=length(v),k=exp(-pow((r-.80)*11.,2.))+.5*exp(-pow((r-.55)*13.,2.));gl_FragColor=vec4(vec3(.46,.50,.52)*k*(1.-a)*(1.-a)*.55,1.);${END}}` }), NR); ring.frustumCulled = false; ring.renderOrder = 1; ring.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(ring); set.own(rg, ring.material); let nr = 0;

    // ── somebody upside down in the water: the same bones once more, drawn over the sea before anything else is (one draw for the body, one for the head)
    const mirror = set.own(new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uL: { value: 0 } }, vertexColors: true, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, /* (else the page behind the canvas shines through on low) */
        vertexShader: `varying vec3 w,c;uniform float uT;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <begin_vertex>
#include <skinbase_vertex>
#include <skinning_vertex>
vec4 p=modelMatrix*vec4(transformed,1.);w=p.xyz;c=color.rgb;float a=max(p.y,0.);p.x+=sin(p.y*21.+uT*4.+p.z)*.022*(.3+a)+sin(p.y*7.-uT*2.3)*.03*a;p.y=-p.y*.92;gl_Position=projectionMatrix*viewMatrix*p;}`,
        fragmentShader: `varying vec3 w,c;uniform float uT,uL;void main(){if(w.y<0.)discard;float g=.5+.5*sin(w.y*46.-uT*5.+sin(w.x*9.+uT)*1.5);gl_FragColor=vec4(c*mix(.05,.13,uL),(.80-.42*g)*exp(-w.y*1.25));${END}}` }));
    U.uWet.value = 1;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new V3(0, 1, 0), P = new V3(), sc = new V3(), me = Array.from({ length: cars + 1 }, () => ({ x: 0, z: 0, h: PI, lamp: 1.75, brake: 0 })), H = hump(set, { low }), at0 = { x: 0, z: 0, turn: 0 }; scene.add(H.obj); H.obj.visible = false;
    return {
        /** How deep the road lies under the water now. */
        level(d) { this.deep = d; car.position.y = bus.position.y = -d; H.obj.position.y = -d; H.obj.visible = d < 0.03; foot.position.y = Math.max(-0.02, -d - 0.02); }, hump: H, others: me,
        /** Her car: where it is, and how far it's turned (0: toward the tower). */
        at(x, z, turn = 0) { Object.assign(at0, { x, z, turn }); car.position.x = x; car.position.z = z; H.pool.visible = (H.pool.material.uniforms.uK.value = H.way.visible ? 1 : H.obj.visible ? cl((z + 8.5) / 5) : 0) > 0.01; H.pool.position.x = x - Math.sin(turn) * 2.1; H.pool.position.z = z - Math.cos(turn) * 2.1; H.pool.rotation.y = turn; Object.assign(me[0], { x, z, h: PI + turn }); }, me: at0,
        /** A point as seen from her car (x to its right as it looks at the tower, z behind it) → the world's */
        fromCar(x, y, z, out = new V3()) { const c = Math.cos(at0.turn), s = Math.sin(at0.turn); return out.set(at0.x + x * c + z * s, y, at0.z - x * s + z * c); },
        S, set, scene, cam: S.cam, car, body, L, bus, busLamp, DOOR, foot, hinge, stove, spill, head, deep, low,
        /** The minibus's own metres → the world's. */
        fromBus(x, y, z, out = new V3()) { return bus.localToWorld(out.set(x, y, z)); },
        door(k) { hinge.rotation.y = -1.45 * k; stove.intensity = 2.6 * k; spill.intensity = 1.5 * k; },
        /** The first window behind the door goes down, 0 … 1. */
        sill(k) { sash.position.y = sash0 - 1.30 * k; sash.visible = k < 0.97; },
        /** Seen from far away: the room is bright, and whoever is in it only a shape before it. */
        far(on) { back.emissiveIntensity = on ? 0.95 : 0.40; },
        /** th: how far beside the road they shine (rad) · on: 0…1 · at: how far off the people are, k: how bright they stand in it */
        lights(th, on, at, k = 1, far = 1e9) { const q = th - at0.turn, l = Math.min(far, Math.cos(at0.turn) < 0 ? 60 : at0.z - ROPE.door + 1), sx = Math.sin(q), cz = -Math.cos(q), lx = at0.x + ROPE.lamps[2] * Math.sin(at0.turn), lz = at0.z + ROPE.lamps[2] * Math.cos(at0.turn); head.position.set(lx, ROPE.lamps[1], lz); U.uA.value.set(at0.x + sx * 2, lz + cz * 1.2); U.uB.value.set(at0.x + sx * l, at0.z + cz * l); U.uW.value = 2.7; U.uOn.value = on * 0.46; U.uRoad.value = 0.5; const w = Math.atan(3.3 / Math.max(6, at)); head.angle = cl(w * 1.25, 0.035, 0.6); head.intensity = 3.4 * on * k; aim.position.set(lx + sx * at, 0.75, lz + cz * at); me[0].lamp = 0.25 + 1.5 * on; },
        /** list: { x, z }: everybody who stands in the light · k: how much of it there is */
        shade(list, k) { shades.material.uniforms.k.value = k; let n = 0; for (const p of list) { if (n >= NS) break; const dx = p.x, dz = p.z - ROPE.lamps[2], d = Math.hypot(dx, dz); if (dz > -0.6) continue; const len = cl(d * 1.35, 3, 26); shades.setMatrixAt(n++, M.compose(P.set(p.x, 0.008, p.z), Q.setFromAxisAngle(UP, Math.atan2(-dx, -dz)), sc.set(1, 1, len))); } shades.count = n; shades.visible = n > 0 && k > 0.02; shades.instanceMatrix.needsUpdate = true; },
        mirror,
        /** Whoever stands in the water is in it a second time. */
        reflect(f) { for (const o of [f.bodyMesh, f.faceMesh]) { const m = new THREE.SkinnedMesh(o.geometry, mirror); m.name = "smInWater"; m.bind(o.skeleton, o.bindMatrix); m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.frustumCulled = false; m.renderOrder = -2; o.parent.add(m); (f.inWater = f.inWater || []).push(m); } },
        /** seen: how much light there is on it · k: −1 it hasn't come yet … 0 it's under them … 1 it has gone by · side: where it comes from · z: where one looks */
        wave(k, side, z, seen = 1) { crest.visible = Math.abs(k) < 1; WU.uK.value = (1 - Math.abs(k) ** 3) * seen; crest.position.set(-side * k * 17, 0.015, z); crest.scale.x = side < 0 ? 1 : -1; },
        rings(x, z, size = 1) { const i = nr++ % NR; ring.setMatrixAt(i, M.compose(P.set(x, 0.012, z), Q.identity(), sc.setScalar(size))); ring.instanceMatrix.needsUpdate = true; rk.array[i] = 0; },
        beam(ax, ay, az, w, on) { const b = S.BU; b.uQ.value.set(ax, ay, az); b.uR.value.set(0.7, w); b.uK.value = on; b.uSoft.value = 2.6 * Math.min(1, w / 9); S.eye.material.uniforms.uK.value = 0.12 + 1.1 * on; },
        update(dt) { for (let i = 0; i < NR; i++) if (rk.array[i] < 2) rk.array[i] += dt / 1.5; rk.needsUpdate = true; S.put(me); S.update(dt); },
        dispose() { shades.dispose(); ring.dispose(); S.dispose(); },
    };
}
