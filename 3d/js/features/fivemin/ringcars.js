// features/fivemin/ringcars.js — WHO SITS IN THE RING (chapter 6.3; bigwater.js plays with them, waterset.js draws the cars): a tired face behind the glass of every car that is a car, the bride in her open roof, Getz and his truck, a tow truck with four on the hook, the cart behind Lulu's.
// Each kind is one draw. A face is only there where the lens looks at it through a window: the cars themselves have dark glass and nothing behind it.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as P from "./props.js";
import * as KIT from "./drkit.js";
import * as FOLK from "./people.js";
import { makeCart } from "./cart.js";
import { cartModel } from "./cartmodel.js";
import { SHAPES } from "../town/carshape.js";
import { END } from "./storm.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), num = v => ({ value: v });
/** Which car is whose (the i-th behind hers): Getz, so that his back door is just ahead of her window · Tuvia, and how many he has on the hook. */
export const WHOSE = { getz: 55, tow: 44, hook: 4 };
/** Everything under g that doesn't move: one mesh, and one more for what has writing on it. */
function bake(g, keep = () => false) {
    g.updateMatrixWorld(true); const plain = [], signs = [], out = new THREE.Group(); let map = null; g.traverse(o => { if (!o.isMesh || !o.visible) return; const m = o.material; let q = o.geometry.clone().applyMatrix4(o.matrixWorld); if (m.map) { map = m; signs.push(q); return; } if (keep(o)) return void q.dispose(); const c = q.attributes.color; if (q.index) q = q.toNonIndexed(); const w = m.color, n = q.attributes.position.count, a = new Float32Array(n * 3), v = q.attributes.color; for (let i = 0; i < n; i++) a.set([w.r * (c ? v.getX(i) : 1), w.g * (c ? v.getY(i) : 1), w.b * (c ? v.getZ(i) : 1)], i * 3); plain.push([q, a]); });
    const N = plain.reduce((s, [q]) => s + q.attributes.position.count, 0), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3); let at = 0; for (const [q, a] of plain) { pos.set(q.attributes.position.array, at); nor.set(q.attributes.normal.array, at); col.set(a, at); at += a.length; q.dispose(); }
    const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); G.setAttribute("color", new THREE.BufferAttribute(col, 3)); out.add(new THREE.Mesh(G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }))); out.body = out.children[0];
    if (map) { out.add(new THREE.Mesh(mergeGeometries(signs), map)); for (const q of signs) q.dispose(); } return out;
}

// ───────────── a face behind the glass ─────────────
const GLASS = `uniform vec3 uCam;varying vec4 gA,gB;varying vec3 vO,vP;varying vec2 gP;
float into(vec3 o,vec3 d,vec3 n,float w){float b=dot(n,d);return b<-1e-4?(w-dot(n,o))/b:-1e3;}
// where the look at somebody comes into the car: how far along, and through what (0 a side, 1 front, 2 back, 3 no window)
float enter(vec3 o,vec3 d,out float by){float h=gB.y-gB.x,t=gB.w/h,e=max(into(o,d,vec3(1.,t,0.),gB.z+gB.x*t),into(o,d,vec3(-1.,t,0.),gB.z+gB.x*t));by=0.;
float f=gA.x-gA.y,r=gA.z-gA.w,x=into(o,d,vec3(0.,f,h),f*gB.x+h*gA.x);if(x>e){e=x;by=1.;}x=into(o,d,vec3(0.,r,-h),r*gB.x-h*gA.w);if(x>e){e=x;by=2.;}x=max(into(o,d,vec3(0.,1.,0.),gB.y),into(o,d,vec3(0.,-1.,0.),-gB.x));if(x>e){e=x;by=3.;}return e;}
`;
function headShape(low) {
    const L = [], add = (g, part) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute("uv"); const n = q.attributes.position.count; q.setAttribute("part", new THREE.BufferAttribute(new Float32Array(n).fill(part), 1)); L.push(q); };
    add(new THREE.SphereGeometry(1, low ? 9 : 14, low ? 7 : 10), 0); add(new THREE.SphereGeometry(1, low ? 7 : 12, low ? 2 : 4, 0, PI * 2, 0, PI / 2), 1); add(new THREE.CylinderGeometry(1, 1, 0.06, low ? 8 : 14, 1), 2); const N = L.reduce((s, q) => s + q.attributes.position.count, 0), G = new THREE.InstancedBufferGeometry(); for (const [k, n] of [["position", 3], ["normal", 3], ["part", 1]]) { const a = new Float32Array(N * n); let at = 0; for (const q of L) { a.set(q.attributes[k].array, at); at += q.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(a, n)); } for (const q of L) q.dispose(); return G;
}
const CAB = { zA: 2.3, zB: 1.85, zC: 1.24, zD: 1.18, belt: 1.6, roof: 2.45, W: 1.15, tumble: 0.02, zP1: 1.3, zP2: 1.18, L: 3.7 }, TOW = { zA: 1.62, zB: 1.12, zC: 0.36, zD: 0.30, belt: 1.32, roof: 2.02, W: 0.96, tumble: 0.08, zP1: 0.36, zP2: 0.3, L: 2.9 };
class Faces {
    constructor(U, cap, low) {
        this.cap = cap; const g = this.g = headShape(low), at = (n, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.A = { iM: at("iM", 4), iA: at("iA", 4), iB: at("iB", 4), iC: at("iC", 4), iD: at("iD", 4) }; this.U = Object.assign({}, U, { uLit: num(0) });
        this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, fog: false, vertexShader: `attribute float part;attribute vec4 iM,iA,iB,iC,iD;uniform float uT;varying vec3 vH,vN;varying float vPart;varying vec4 vD;varying float vS;
${GLASS}
void main(){gA=iA;gB=iB;gP=vec2(iC.w,iD.w);vPart=part;vD=iD;vS=iD.x;float s=iD.x,man=step(8.5,iD.y);
vec3 p=position,n=normal;vH=position;if(part<.5){p*=vec3(.108,.138,.122);}else if(part<1.5){p=p*vec3(.235,.24,.15)+vec3(0.,-.36,-.02);}else{float hat=step(.72,fract(s*7.31))*(1.-man);p=p*vec3(.19,.6,.21)*hat+vec3(0.,.075,0.);}
// (now and then somebody's head sinks, and comes up again)
float q=uT*(.33+.12*fract(s*3.7))+s*40.,nod=.10+.34*pow(max(0.,sin(q)),6.)*(1.-man)+man*(.20+.05*sin(uT*.9)),yaw=.30*sin(uT*.19+s*17.)*(1.-man);if(part>.5&&part<1.5){nod*=.25;yaw*=.2;}
float c=cos(nod),k=sin(nod);p.yz=mat2(c,k,-k,c)*p.yz;n.yz=mat2(c,k,-k,c)*n.yz;c=cos(yaw);k=sin(yaw);p.xz=mat2(c,-k,k,c)*p.xz;n.xz=mat2(c,-k,k,c)*n.xz;vN=n;
p+=iC.xyz;vP=p;c=cos(iM.w);k=sin(iM.w);vec3 w=vec3(c*p.x+k*p.z,p.y,-k*p.x+c*p.z)+iM.xyz,o=uCam-iM.xyz;o=vec3(c*o.x-k*o.z,o.y,k*o.x+c*o.z);vO=o;
vec3 d=vP-o;float by,t=enter(o,d,by);t=clamp(t-.05/length(d),.02,1.);gl_Position=projectionMatrix*viewMatrix*vec4(mix(uCam,w,t),1.);}`, fragmentShader: `varying vec3 vH,vN;varying float vPart;varying vec4 vD;varying float vS;uniform float uT,uLit;
${GLASS}
float h(float x){return fract(sin(vS*91.7+x*37.3)*4375.5);}
void main(){vec3 d=vP-vO;float by,t=enter(vO,d,by);if(by>2.5||t>1.)discard;vec3 p=vO+d*t;float u=(p.y-gB.x)/(gB.y-gB.x),w=gB.z-gB.w*u;if(u<.06||u>.84)discard;
if(by<.5){if(p.z>mix(gA.x,gA.y,u)-.12||p.z<mix(gA.w,gA.z,u)+.08||(p.z<gP.x+.03&&p.z>gP.y-.03))discard;}else if(abs(p.x)>w-.09)discard;
vec3 n=normalize(vN),skin=mix(vec3(.80,.55,.42),vec3(.93,.70,.56),h(1.)),hair=h(2.)<.3?vec3(.05,.045,.045):h(2.)<.6?vec3(.20,.11,.06):h(2.)<.8?vec3(.42,.40,.38):vec3(.30,.17,.07),coat=h(3.)<.4?vec3(.06,.07,.10):h(3.)<.7?vec3(.20,.24,.34):h(3.)<.85?vec3(.42,.20,.20):vec3(.45,.42,.36);bool man=vD.y>8.5;vec3 c=skin;
if(vPart>1.5)c=vec3(.035,.035,.04);else if(vPart>.5){c=man?vec3(.80,.82,.86):coat;if(vH.z>.2&&abs(vH.x)<.16&&!man)c=vec3(.75);if(man){float a=vH.x*.75+vH.z*.1-(vH.y-.62)*.95;if(abs(a-.12)<.13&&vH.z>-.15)c=vec3(.62,.05,.07);}}
else{bool kerchief=vS>.55&&h(4.)<.5&&!man;float line=.40-.5*smoothstep(.15,-.5,vH.z)*1.6;if(vH.y>line||kerchief&&(vH.z<.35&&vH.y>-.75))c=kerchief?mix(vec3(.62,.18,.26),vec3(.20,.38,.52),h(5.)):hair;
else if(vH.z>.1){vec2 e=vec2(abs(vH.x)-.36,vH.y-.02);float sh=.55+.25*sin(uT*.21+vS*30.);float bl=step(.985,sin(uT*1.1+vS*50.));sh=mix(sh,1.,bl);
float eye=length(e/vec2(.19,.16));if(eye<1.){c=e.y>.16-.32*sh?skin*.72:length((e+vec2(0.,.03))/vec2(.09,.11))<1.?vec3(.04):vec3(.86);}else if(eye<1.45&&e.y<0.)c*=.74;
float br=vH.y-.31+abs(vH.x)*.18;if(abs(br)<.04&&abs(vH.x)>.14&&abs(vH.x)<.58)c=hair*.8;if(abs(vH.x)<.09&&vH.y<.0&&vH.y>-.26)c*=1.12;float m=vH.y+.47+abs(vH.x)*.16;if(abs(m)<.035&&abs(vH.x)<.26)c=vec3(.36,.13,.11);}}
// the taillights in front, a little of the night, and what the dashboard gives
float red=max(0.,dot(n,normalize(vec3(0.,-.30,1.)))),up=.5+.5*n.y;float rim=pow(1.-abs(dot(n,normalize(d))),2.5);if(vPart>.5&&vPart<1.5)up*=.35;vec3 l=vec3(1.,.13,.08)*red*(.62+.16*sin(uT*.8+vS*9.))+vec3(.10,.13,.19)*(.5+up)+vec3(.30,.36,.30)*max(0.,dot(n,normalize(vec3(.2,-.8,.6))))*.5+vec3(1.,.93,.78)*uLit*max(0.,.25+dot(n,normalize(vec3(.4,.3,1.))))*step(8.5,vD.y);
gl_FragColor=vec4(c*l+vec3(.075,.095,.14)*rim*(vPart>.5?.45:1.)+(vPart<.5?vec3(.010,.012,.016):vec3(0.)),1.);${END}}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; g.instanceCount = 0; this.n = 0;
    }
    begin() { this.n = 0; }
    /** Somebody in the car q (shape s), on the left in front (side 1) or beside (−1). */
    put(q, s, side = 1, kind = 0) {
        const i = this.n; if (i >= this.cap) return; this.n++; const A = this.A, r = (q.i * 0.61803 + (side < 0 ? 0.37 : 0)) % 1; A.iM.setXYZW(i, q.x, -0.02, q.z, q.h); A.iA.setXYZW(i, s.zA, s.zB, s.zC, s.zD); A.iB.setXYZW(i, s.belt, s.roof, s.W, s.tumble); A.iC.setXYZW(i, side * 0.37, Math.min(s.roof - 0.21, s.belt + 0.30) - (kind > 8 ? 0.03 : 0), s.zP1 + 0.24 + (kind > 8 ? 0.42 : 0), s.zP1); A.iD.setXYZW(i, r, kind, 0, s.zP2);
    }
    end() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const k in this.A) this.A[k].needsUpdate = true; }
}

// ───────────── the bride ─────────────
/** Out of the open roof as far as the waist, both hands on the broomstick; and the cans on their strings. Lit by what she holds up. */
export function brideMesh(low) {
    const w = "#fff8ec", s = "#eec3a4", hair = "#3a2218", o = (g, x, y, z) => g.translate(x, y, z), arm = k => new THREE.CylinderGeometry(0.042, 0.05, 0.40, 7).rotateZ(k * 0.62).rotateX(0.30).translate(k * 0.13, 1.98, 0.06), L = [
        [o(new THREE.CylinderGeometry(0.13, 0.19, 0.46, 12), 0, 1.62, 0), w], [o(new THREE.SphereGeometry(0.155, low ? 8 : 12, low ? 5 : 7).scale(1.08, 0.6, 0.82), 0, 1.84, 0), w], [arm(1), w], [arm(-1), w], [o(new THREE.CylinderGeometry(0.045, 0.05, 0.10, 8), 0, 1.93, 0), s], [o(new THREE.SphereGeometry(0.125, low ? 8 : 14, low ? 6 : 10).scale(0.92, 1.1, 1), 0, 2.08, 0.01), s], [o(new THREE.SphereGeometry(0.142, low ? 8 : 14, low ? 6 : 10).scale(0.96, 1.05, 1), 0, 2.115, -0.035), hair], [o(new THREE.SphereGeometry(0.075, 6, 4), 0, 2.17, -0.16), hair],
        [o(new THREE.SphereGeometry(0.05, 6, 4), 0.02, 2.17, 0.12), s], [o(new THREE.SphereGeometry(0.05, 6, 4), -0.01, 2.26, 0.12), s], [new THREE.CylinderGeometry(0.018, 0.018, 2.2, 7).translate(0, 2.55, 0.13), "#a98452"], [o(new THREE.BoxGeometry(1.0, 0.03, 0.62), 0, 1.47, 0), "#0d0f13"]];
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.24, z = -2.72 - (i * 7 % 3) * 0.26; L.push([o(new THREE.CylinderGeometry(0.05, 0.05, 0.15, low ? 5 : 8).rotateX(1.3).rotateY(i), x, 0.09, z), "#c9ccd2"], [new THREE.CylinderGeometry(0.006, 0.006, Math.abs(z) - 2.3, 4).rotateX(PI / 2).translate(x * 0.9, 0.24, (z - 2.3) / 2), "#8b8f97"]); }
    const m = P.fuse(L), p = m.geometry.attributes.position, n = m.geometry.attributes.normal, c = m.geometry.attributes.color, at = new V3(0, 3.45, 0.1), a = new V3(); for (let i = 0; i < p.count; i++) { a.set(at.x - p.getX(i), at.y - p.getY(i), at.z - p.getZ(i)); const d = a.length(), k = 0.10 + (0.55 + 0.45 * Math.max(0, (a.x * n.getX(i) + a.y * n.getY(i) + a.z * n.getZ(i)) / d)) * Math.min(1.1, 2.6 / (d * d)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * 0.97, c.getZ(i) * k * 0.93); }
    m.material.dispose(); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); m.castShadow = false; return m;
}

// ───────────── the tow truck ─────────────
function towMesh() {
    const B = (w, h, l, x, y, z, rx = 0) => new THREE.BoxGeometry(w, h, l).rotateX(rx).translate(x, y, z), blue = "#2c5d8f", dark = "#17191d", steel = "#9aa0a8", L = [[B(1.0, 0.22, 5.6, 0, 0.62, -0.1), dark], [B(1.92, 0.62, 1.44, 0, 1.02, 0.96), blue], [B(1.78, 0.52, 1.1, 0, 0.98, 2.2), blue], [B(1.80, 0.70, 0.92, 0, 1.67, 0.74), "#0b0e13"], [B(1.84, 0.12, 1.0, 0, 2.05, 0.72), blue], [B(0.1, 0.7, 0.1, 0.86, 1.67, 0.32), blue], [B(0.1, 0.7, 0.1, -0.86, 1.67, 0.32), blue], [B(1.98, 0.18, 0.16, 0, 0.62, 2.86), steel], [B(1.2, 0.30, 0.05, 0, 1.0, 2.77), "#d9dce0"], [B(2.0, 0.26, 2.5, 0, 0.84, -1.35), "#e8e2d2"], [B(2.04, 0.08, 2.54, 0, 0.99, -1.35), blue], [B(0.9, 0.12, 0.22, 0, 2.17, 0.66), "#ff9a1f"]];
    for (const s of [-1, 1]) L.push([B(0.11, 0.13, 2.5, s * 0.28, 1.72, -1.75, 0.50), steel], [B(0.09, 1.0, 0.09, s * 0.28, 1.45, -1.35), steel], [B(0.13, 0.17, 0.05, s * 0.68, 0.98, 2.78), "#fff3cf"], [B(0.13, 0.17, 0.05, s * 0.88, 0.86, -2.62), "#d23b2e"]); L.push([B(0.03, 1.5, 0.03, 0, 1.55, -2.86), dark], [B(1.1, 0.1, 0.1, 0, 0.80, -2.86), steel]);
    for (const x of [-0.84, 0.84]) for (const z of [1.98, -1.7]) L.push([new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12).rotateZ(PI / 2).translate(x, 0.42, z), dark], [new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8).rotateZ(PI / 2).translate(x, 0.42, z), "#b9b4a8"]); const m = P.fuse(L, { roughness: 0.55 }); m.castShadow = false; return m;
}

// ───────────── Getz ─────────────
const BOARD = 1.75;
/** A baker's peel as long as he is, a tray of cake on the end of it, and one piece by itself. */
function cake() {
    const B = (w, h, l, x, y, z) => new THREE.BoxGeometry(w, h, l).translate(x, y, z), peel = P.fuse([[B(0.035, 0.028, 2.1, 0, 0, 0.75), "#c79a5e"], [B(0.42, 0.018, 0.40, 0, 0.002, BOARD + 0.02), "#d8ae72"]], { roughness: 0.8 }), L = [[B(0.46, 0.018, 0.34, 0, 0.012, 0), "#dfe3e8"], [B(0.48, 0.04, 0.015, 0, 0.026, 0.17), "#c4c9d0"], [B(0.48, 0.04, 0.015, 0, 0.026, -0.17), "#c4c9d0"]], bit = (x, z) => [[B(0.11, 0.05, 0.11, x, 0.05, z), "#d99a4e"], [B(0.112, 0.022, 0.112, x, 0.086, z), "#fff1dc"], [new THREE.SphereGeometry(0.02, 6, 4).translate(x, 0.105, z), "#d8283c"]];
    for (let i = 1; i < 6; i++) L.push(...bit(((i % 3) - 1) * 0.14, i < 3 ? 0.075 : -0.075)); const tray = P.fuse(L, { roughness: 0.7 }), piece = P.fuse(bit(0, 0), { roughness: 0.7 }); for (const m of [peel, tray, piece]) m.castShadow = false; return { peel, tray, piece };
}

/** Who pulls over, how far to her side and how far on (m): his open back comes to stand a little ahead of her window, so that the peel goes round the corner of the truck; and the two in front of him make room. */
const PULL = [[WHOSE.getz, 0.62, 2.0], [WHOSE.getz - 1, 0, 1.2], [WHOSE.getz - 2, 0, 0.6]];
/** The cart, tied on behind a car: { cart, C, go(me, dt, y), free() }: me { x, z, h, v }: the car · y: how high the road is · C.squeak: a wheel has just gone round once · free(): before you throw .cart away (the real one belongs to cartmodel.js). Put the car somewhere else, and the cart is there with it. */
export function towed(low) {
    let c0 = null, cm = null; if (low) { c0 = makeCart(); c0.level(0.4); c0.tick(0); } else { cm = cartModel(); cm.gold.position.y = 0.44; cm.gold.scale.set(0.232, 0.289, 0.363); } const cart = low ? bake(c0.obj) : new THREE.Group(); { const r = P.fuse([[new THREE.CylinderGeometry(0.012, 0.012, 0.72, 5).rotateX(PI / 2).translate(0, 0.60, 0.80), "#b99c63"], [new THREE.CylinderGeometry(0.012, 0.012, 0.74, 5).rotateX(PI / 2 - 0.16).translate(0.09, 0.62, 0.80), "#b99c63"]]); r.visible = true; r.castShadow = false; cart.add(r); if (low) { const q = bake(cart); cart.clear(); cart.add(q.body); c0.dispose(); } else cart.add(cm.g); }
    const C = { x: 0, z: 0, h: null, turn: 0, y: 0 };
    return { cart, C, free() { if (cm) cm.g.removeFromParent(); }, go(me, dt, y = 0) { if (Math.hypot(me.x - C.x, me.z - C.z) > 6) C.h = null; const hx = me.x - Math.sin(me.h) * 1.86, hz = me.z - Math.cos(me.h) * 1.86; if (C.h === null) { C.x = hx - Math.sin(me.h) * 1.1; C.z = hz - Math.cos(me.h) * 1.1; } let dx = hx - C.x, dz = hz - C.z; const l = Math.hypot(dx, dz) || 1; C.h = Math.atan2(dx, dz); const go = l - 1.1; C.x += dx / l * go; C.z += dz / l * go; const was = Math.floor(C.turn); C.turn += Math.max(0, me.v) * dt / 1.9; C.squeak = Math.floor(C.turn) !== was; if (cm) for (const w of cm.wheels) w.children[0].rotation.x = (C.turn * 1.9 / 0.09) % (2 * PI); const jog = cl(me.v / 8); cart.position.set(C.x, y - 0.01 + 0.012 * jog * Math.abs(Math.sin(C.turn * 23)), C.z); cart.rotation.set(0.02 * jog * Math.sin(C.turn * 17), C.h + 0.05 * jog * Math.sin(C.turn * 5.1), 0.03 * jog * Math.sin(C.turn * 11)); } };
}
/** Everybody. S: makeWater's · one frame: folk.update(dt, N) after S.put(). */
export function ringFolk(S, low) {
    const scene = S.scene, faces = new Faces(S.U, low ? 9 : 14, low), own = [faces.mesh]; scene.add(faces.mesh);
    // the cart, tied on behind (the real one; for weak phones the simple one of cart.js, in one piece)
    const tied = towed(low), { cart, C } = tied; scene.add(cart); own.push(cart);
    const tow = towMesh(), bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.10, 1), new THREE.MeshStandardMaterial({ color: "#8d949c", roughness: 0.5 }), WHOSE.hook); tow.visible = bars.visible = bars.frustumCulled = false; scene.add(tow, bars); own.push(tow, bars);
    // the truck: its back wide open, and lit inside
    const t0 = KIT.truck(); t0.door = 2.28; { const g = t0.body.children.filter(o => o.isGroup); if (g[1]) { KIT.drop(g[1]); } } const truck = bake(t0.g), inside = P.fuse([[new THREE.BoxGeometry(1.90, 1.86, 0.02).translate(0, 1.62, 0.46), "#6e5238"], [new THREE.BoxGeometry(0.02, 1.86, 3.3).translate(0.985, 1.62, -1.2), "#8a6a48"], [new THREE.BoxGeometry(0.02, 1.86, 3.3).translate(-0.985, 1.62, -1.2), "#8a6a48"], [new THREE.BoxGeometry(1.90, 0.02, 3.3).translate(0, 2.55, -1.2), "#b08a58"], [new THREE.BoxGeometry(1.90, 0.02, 3.3).translate(0, 0.872, -1.2), "#3c3027"], [new THREE.BoxGeometry(0.34, 0.05, 0.12).translate(0, 2.52, -1.3), "#ffffff"],
        ...[0, 1, 2, 3].flatMap(i => [[new THREE.BoxGeometry(0.56, 0.03, 0.5).translate(0.62, 1.0 + i * 0.36, 0.1), "#cfc6b2"], [new THREE.BoxGeometry(0.46, 0.09, 0.4).translate(0.62, 1.06 + i * 0.36, 0.1), i % 2 ? "#ffe9cf" : "#e0a45c"]])]); t0.dispose();
    { const c = inside.geometry.attributes.color, p = inside.geometry.attributes.position; for (let i = 0; i < c.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i) - 2.45, p.getZ(i) + 1.3), k = cl(1.25 - d * 0.36, 0.12, 1.1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * 0.9, c.getZ(i) * k * 0.72); } inside.material.dispose(); inside.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); inside.castShadow = false; }
    truck.add(inside); scene.add(truck); own.push(truck); const getz = FOLK.getz(), G = cake(), man = new THREE.Group(); man.position.set(-0.52, 0.875, -2.62); man.rotation.y = -2.25; man.add(getz.obj); truck.add(man); getz.pose("box", 0); scene.add(G.peel, G.tray, G.piece); own.push(G.peel, G.tray, G.piece); for (const k in G) G[k].visible = false;
    // (his lamp is on him, too: he stands with his back to it)
    const lamp = new THREE.PointLight("#ffc98a", 0, 4.6, 1.5); lamp.position.set(0.1, 2.5, -2.0); truck.add(lamp);
    const K = { phase: "", t: 0, shift: 0 }, _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _fw = new V3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new V3(0, 1, 0), one = new V3(1, 1, 1), at = (q, x, y, z, o) => { const s = Math.sin(q.h), c = Math.cos(q.h); return o.set(q.x + x * c + z * s, y, q.z - x * s + z * c); };
    const F = {
        faces, cart, truck, tow, getz, cake: G, K, C,
        /** Before the cars are put where they are: Getz pulls over to her, as long as he has something for her. */
        place(N, dt) { const near = /^(in|ring|stops)$/.test(N.phase) && K.phase !== "gone"; K.shift += ((near ? 1 : 0) - K.shift) * (1 - Math.exp(-dt * 0.9)); const k = ease(K.shift); for (const [i, side, on] of PULL) { const q = N.list[i], s = Math.sin(q.h), c = Math.cos(q.h); q.x += (s * on - c * side) * k; q.z += (s * side + c * on) * k; } },
        /** The tray comes to her window. */
        offer() { K.phase = "comes"; K.t = 0; }, take() { if (K.phase === "here") { K.phase = "takes"; K.t = 0; return true; } return false; },
        get here() { return K.phase === "here"; },
        update(dt, N) {
            const c = S.cam.position, me = N.me, L = N.list, high = c.y > 30, dir = S.cam.getWorldDirection(_fw), seen = (q, r = 5) => { const x = q.x - c.x, z = q.z - c.z, l = Math.hypot(dir.x, dir.z); if (l < 0.35 || Math.hypot(x, z) < r) return true; const f = (x * dir.x + z * dir.z) / l, s = Math.abs(x * dir.z - z * dir.x) / l, w = Math.tan(S.cam.fov * PI / 360) * S.cam.aspect * 1.05 / l; return s - r < Math.max(0, f + r) * w; }, d = q => Math.hypot(q.x - c.x, q.z - c.z);
            // who sits behind the glass
            faces.begin(); if (!high) for (const q of S.near) { const s = q.w.truck ? CAB : SHAPES[q.w.shape]; faces.put(q, s, 1, q.i === 1 ? 9 : 0); if (!low && q.i > 1 && !q.w.truck && q.i % 3) faces.put(q, s, -1); } const tq = L[WHOSE.tow]; tow.visible = !high && d(tq) < 66 && seen(tq); if (tow.visible) { tow.position.set(tq.x, -0.02, tq.z); tow.rotation.y = tq.h; faces.put(Object.assign(tq, { i: WHOSE.tow }), TOW); } faces.end(); faces.U.uLit.value = N.beam.ahead * N.beam.on;
            bars.visible = tow.visible; if (tow.visible) { for (let j = 0; j < WHOSE.hook; j++) { const a = L[WHOSE.tow + j], b = L[WHOSE.tow + j + 1]; at(a, 0, 0.62, j ? -2.3 : -2.8, _a); at(b, 0, 0.80, 2.1, _b); _c.copy(_b).sub(_a); const l = _c.length(); Q.setFromUnitVectors(_d.set(0, 0, 1), _c.divideScalar(l)); bars.setMatrixAt(j, M.compose(_a.lerp(_b, 0.5), Q, one.set(1, 1, l))); } bars.instanceMatrix.needsUpdate = true; }
            // the cart: it goes where the rope pulls it
            tied.go(me, dt); cart.visible = c.y < 26;
            // Getz
            const q = L[WHOSE.getz], on = truck.visible = c.y < 95 && d(q) < 90 && seen(q); if (on) { truck.position.set(q.x, -0.02, q.z); truck.rotation.y = q.h; } const see = on && c.y < 14 && d(q) < 22 && seen(at(q, -0.5, 0, -2.7, _a), 1.3); man.visible = see; lamp.intensity = see ? 7 : 0; S.less = low && see ? 1 : 0; if (!on || c.y >= 14) { for (const k in G) G[k].visible = false; return; }
            K.t += dt; if (N.phase === "out" && K.phase !== "waves") { K.phase = "waves"; getz.pose("waveon", 0.4); getz.feel("glad"); } getz.look(K.phase === "waves" || /come|here|take/.test(K.phase) ? N.L.obj : null); if (see || /comes|here|take|away/.test(K.phase)) getz.update(dt, {}); truck.updateMatrixWorld(true); const hand = _d.set(0, 0.99, 0.34).applyMatrix4(getz.obj.matrixWorld), h0 = { x: hand.x, y: hand.y, z: hand.z }, over = at(me, 0.98, 1.16, 0.16, _b), k = K.phase, reach = k === "comes" ? ease(K.t / 1.1) : /here|takes/.test(k) ? 1 : k === "away" ? 1 - ease((K.t - 0.25) / 0.7) : 0;
            const p = G.peel, has = !/waves|gone|away/.test(k) || k === "away" && K.t < 0.95; p.visible = has && (see || k !== ""); if (has) { _a.set(0, 0, 1).applyQuaternion(getz.obj.getWorldQuaternion(Q)); _a.y = 0.05; _c.copy(over).sub(hand); _c.y -= 0.02; _a.normalize().lerp(_c.normalize(), reach).normalize(); const far = Math.hypot(over.x - h0.x, over.y - h0.y, over.z - h0.z), out = lerp(-0.95, far - BOARD, reach); p.position.set(h0.x, h0.y, h0.z).addScaledVector(_a, out); p.quaternion.setFromUnitVectors(_c.set(0, 0, 1), _a); }
            const T = G.tray, I = G.piece; T.visible = p.visible || k === "away"; I.visible = T.visible && !(k === "away" && K.t > 0.35); if (T.visible && k !== "away") { T.position.set(0, 0.012, BOARD + 0.02).applyQuaternion(p.quaternion).add(p.position); T.quaternion.copy(p.quaternion); I.position.set(-0.14, 0, 0.075).applyQuaternion(T.quaternion).add(T.position); I.quaternion.copy(T.quaternion); K.from = T.position.clone(); }
            if (k === "comes" && K.t > 1.1) { K.phase = "here"; K.t = 0; } if (k === "here") { T.position.y += 0.012 * Math.sin(K.t * 5); I.position.y += 0.012 * Math.sin(K.t * 5); }
            if (k === "takes") { const u = ease(K.t / 0.5); at(me, 0.36, 1.30, 0.34, _a); I.position.lerp(_a, u); I.position.y += 0.22 * Math.sin(u * PI); K.at = I.position.clone(); if (K.t > 0.55) { K.phase = "away"; K.t = 0; K.ate = true; } }
            // (off it goes, with a flick, to the window behind)
            if (K.phase === "away") { const w = L[WHOSE.getz + 1], u = cl(K.t / 0.95); at(w, -1.0, 1.22, 0.35, _a); if (K.from) { T.position.lerpVectors(K.from, _a, u); T.position.y += 0.75 * Math.sin(u * PI); T.rotation.set(0, me.h + u * 1.3, 0); } if (K.ate) { at(me, 0.36, 1.30, 0.34, I.position); I.scale.setScalar(Math.max(0.01, 1 - K.t * 2.6)); } else { I.position.copy(T.position); I.visible = true; } if (u >= 1) { T.visible = I.visible = false; K.phase = "gone"; K.t = 0; F.lands = true; } }
            if (K.phase === "gone" && K.t > 0.5 && !K.again) { K.again = true; getz.pose("stand", 0.5); getz.feel("glad"); }
        },
        pass() { if (K.phase === "here") { K.phase = "away"; K.t = 0; K.ate = false; } },
        dispose() { tied.free(); for (const o of own) { o.removeFromParent(); o.traverse(m => { if (m.isMesh && !m.isSkinnedMesh) { if (m.geometry && !m.geometry.userData.kept) m.geometry.dispose(); for (const q of [].concat(m.material)) { if (q.map) q.map.dispose(); q.dispose(); } } }); if (o.isInstancedMesh) o.dispose(); } },
    }; return F;
}
