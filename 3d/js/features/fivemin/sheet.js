// features/fivemin/sheet.js — THE SHEET OF PAPER: the empty highway from straight above, wet and black with stars in it, the sea along one side; and the gold that lies on it.
// Coordinates as in wrote.js: u along the road, v across. In this scene x = u, z = -v; another one says with place(u, v, out) where a point of the sheet lies in it.
//   coins(text, place) → an Object3D with everything that was written, .ring(i): that one rings, .tick(dt), .beam(...), .day(0…1), .dispose()
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { NOISE, END } from "./storm.js";
import { read, SHEET } from "./wrote.js";
/** The coin: how big (m, half), how thick · the lamp: where the tower stands on the sheet, seconds for once round, how wide the beam is (rad) · how much of the sheet one sees across (m) · how far the lens is tipped (rad), its angle. */
export const GOLD = { r: 0.45, h: 0.09 }, LAMP = { u: -14, v: 0, every: 10, wide: 0.075 }, VIEW = { across: 17.6, tip: 0.12, fov: 30 };
export const at = (u, v, y = 0, o = new THREE.Vector3()) => o.set(u, y, -v);
const lay = (u, v, o) => at(u, v, 0, o);
const num = v => ({ value: v }), GLSL_BEAM = `uniform float uA,uOn;uniform vec2 uLamp;float beam(vec2 p){vec2 d=p-uLamp;float a=atan(d.y,d.x)-uA;a=atan(sin(a),cos(a));return uOn*exp(-a*a/${(LAMP.wide ** 2).toFixed(5)});}
`;

// ── the gold ──
export const STAR = `float star(vec2 p){float a=atan(p.x,p.y),k=6.28318/5.;a=mod(a+k*.5,k)-k*.5;vec2 q=length(p)*vec2(cos(a),abs(sin(a)));vec2 A=vec2(1.,0.),B=.45*vec2(cos(k*.5),sin(k*.5)),e=B-A,w=q-A;return (e.x*w.y-e.y*w.x)/length(e);}
`;
/** Up to `cap` coins that lie flat, all in one draw, with a little light under each. place(u, v, out): where in the world. */
export class Gold {
    constructor(cap = SHEET.cart + 8, place = lay) {
        this.place = place; this.cap = cap; this.n = 0; this.L = []; this.U = { uT: num(0), uA: num(0), uOn: num(0), uLamp: { value: new THREE.Vector2(LAMP.u, 0) }, uDay: num(0), uSize: num(1) }; const born = this.born = new Float32Array(cap).fill(-99), rung = this.rung = new Float32Array(cap).fill(-99); this.obj = new THREE.Group(); this.obj.name = "smWritten";
        const mk = (geo, mat) => { geo.setAttribute("aBorn", new THREE.InstancedBufferAttribute(born, 1)); geo.setAttribute("aRung", new THREE.InstancedBufferAttribute(rung, 1)); const m = new THREE.InstancedMesh(geo, mat, cap); m.count = 0; m.frustumCulled = false; this.obj.add(m); return m; };
        const V = `attribute float aBorn,aRung;uniform float uT,uSize;varying vec2 vP;varying vec3 vN;varying float vFl,vB;varying vec3 vE;${GLSL_BEAM}`;
        this.coin = mk(new THREE.CylinderGeometry(GOLD.r, GOLD.r, GOLD.h, 18), new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: `${V}
void main(){float a=uT-aBorn,r=uT-aRung;float k=a<0.?0.:min(1.,a/.13);k*=1.+.35*exp(-a*9.)*sin(min(a,1.)*22.);float hop=(r>0.&&r<.42)?sin(r/.42*3.1416):0.;vec3 p=position*vec3(k,1.,k)*(1.+.22*hop)*uSize;p.y+=${(GOLD.h / 2).toFixed(3)}+max(0.,.55*exp(-a*8.)*(1.-a*4.))+hop*.35;
vP=position.xz/${GOLD.r};vN=normal;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vec4 c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vB=beam(c.xz);vFl=exp(-max(0.,a)*5.)*step(0.,a)+exp(-max(0.,r)*3.4)*step(0.,r)*1.2;vE=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `uniform float uDay,uT;varying vec2 vP;varying vec3 vN;varying float vFl,vB;varying vec3 vE;
${STAR}
void main(){float r=length(vP),top=step(.5,vN.y),rim=smoothstep(.76,.83,r),s=star(vP/.58);float st=1.-smoothstep(-.03,.03,s);float edge=smoothstep(.10,.0,abs(r-.80))+smoothstep(.09,.0,abs(s))*step(r,.7);
float lit=.62+.30*dot(normalize(vec2(-.5,-.8)),vP)*(rim>.5?-1.:1.);vec3 dk=vec3(.36,.13,.006),md=vec3(.86,.37,.018),hi=vec3(1.,.70,.17);vec3 c=mix(dk,md,clamp(lit+.15*st+.22*rim,0.,1.));c=mix(c,hi,clamp(st*.42+rim*.34,0.,1.)*.8);c*=1.-.28*edge;
float sh=pow(max(0.,1.-abs(dot(vP,vec2(.6,.8))-.9*sin(vE.x*9.+vE.z*7.))),6.);c+=hi*sh*.18;if(top<.5)c=dk*(.7+.3*vN.z);
c*=mix(.86,1.05,uDay);c+=vec3(1.,.82,.42)*vFl*.75+vec3(1.,.74,.30)*vB*(.55+.55*st+.45*rim);gl_FragColor=vec4(c,1.);${END}}` }));
        const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI / 2); this.glow = mk(q, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `${V}
void main(){float a=uT-aBorn,r=uT-aRung;vP=position.xz*2.;vB=beam((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz);vFl=a;vN=vec3(r,step(0.,a),0.);vE=vec3(0.);vec4 w=modelMatrix*instanceMatrix*vec4(position*3.6*uSize,1.);w.y+=.012;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `uniform float uDay;varying vec2 vP;varying vec3 vN;varying float vFl,vB;varying vec3 vE;
float ring(float r,float t){return t<0.||t>.6?0.:smoothstep(.16,0.,abs(r-(.25+t*1.25)))*(1.-t/.6);}
void main(){float r=length(vP);if(r>1.||vN.y<.5)discard;float soft=exp(-r*r*5.)*(1.-r),f=exp(-vFl*4.)+(vN.x>0.?exp(-vN.x*3.):0.);vec3 c=vec3(1.,.58,.14)*soft*(.24+1.1*f+.6*vB)+vec3(1.,.8,.45)*(ring(r,vFl)*.34+ring(r,vN.x)*.4);gl_FragColor=vec4(c*(1.-uDay*.85),1.);${END}}` })); this.glow.renderOrder = 1; this.coin.renderOrder = 2;
        this.m = new THREE.Matrix4(); this.p = new THREE.Vector3();
    }
    /** One more. quiet: it was there before. */
    add(u, v, quiet = false, late = 0) { if (this.n >= this.cap) return -1; const i = this.n++; this.L.push({ u, v }); this.place(u, v, this.p); this.m.makeRotationY(i * 2.4).setPosition(this.p.x, this.p.y + (i % 9) * 0.004, this.p.z); this.coin.setMatrixAt(i, this.m); this.m.makeTranslation(this.p.x, this.p.y + (i % 9) * 0.0005, this.p.z); this.glow.setMatrixAt(i, this.m); this.born[i] = quiet ? -99 : this.U.uT.value + late; this.fresh(i); return i; }
    ring(i, late = 0) { if (i < 0 || i >= this.n) return; this.rung[i] = this.U.uT.value + late; this.fresh(); }
    fresh(i) { for (const m of [this.coin, this.glow]) { m.count = this.n; if (i != null) m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aBorn.needsUpdate = m.geometry.attributes.aRung.needsUpdate = true; } }
    tick(dt) { this.U.uT.value += dt; }
    /** The lamp's beam in this scene: which way it points (atan2(z, x)), how strong, from where [x, z]. */
    beam(a, on = 1, from = null) { this.U.uA.value = a; this.U.uOn.value = on; if (from) this.U.uLamp.value.set(from[0], from[1]); }
    day(k) { this.U.uDay.value = k; }
    /** 1: as big as one needs them from up there; smaller, when one stands beside them */
    size(k) { this.U.uSize.value = k; }
    dispose() { this.obj.removeFromParent(); for (const m of [this.coin, this.glow]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } }
}
/** Everything that was written, for any scene: coins(facts().wrote, place) → { obj, ring, tick, beam, day, dispose, L: [{ u, v }] } */
export function coins(text, place = lay) { const L = read(text), g = new Gold(Math.max(1, L.length), place); for (const c of L) g.add(c.u, c.v, true); return g; }

// ── the road, the sea, the grass: one plane ──
export function makeSheet() {
    const low = gfx.tier === "low", set = makeSet({ light: "night", sky: "#04060c", fov: VIEW.fov, shadows: false }), cam = set.camera; cam.near = 4; cam.far = 700; set.scene.userData.vignette = false; set.keyLevel = 0; set.hemi.color.set("#9db4e8"); set.hemi.groundColor.set("#3a3a4c"); set.hemi.intensity = 1.5; set.sun.color.set("#cfdcff"); set.sun.intensity = 1.5; set.sun.position.set(-20, 60, -30);
    const U = { uT: num(0), uA: num(0), uOn: num(1), uLamp: { value: new THREE.Vector2(LAMP.u, -LAMP.v) }, uGray: num(0), uNear: num(0), uDawn: num(0), uSun: { value: new THREE.Vector3(0.60, 0.03, -0.80) } }, geo = new THREE.PlaneGeometry(1100, 900); geo.rotateX(-Math.PI / 2); geo.translate(120, 0, 0);
    const road = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, defines: { OCT: low ? 2 : 4 }, vertexShader: "varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `uniform float uT,uGray,uNear,uDawn;varying vec3 vW;
${NOISE}${GLSL_BEAM}
// the sky in it: a star is where one looks, not where one is, so the road runs away under them
float stars(vec2 q,float n){vec2 i=floor(q*n),f=fract(q*n)-.5;float h=h1(i+7.),b=step(.80,h);vec2 o=(vec2(h1(i+3.),h1(i+11.))-.5)*.6;float d=length(f-o);return b*smoothstep(.085,.0,d)*(.35+.65*h1(i+21.))*(.75+.25*sin(uT*(1.+2.*h)+h*40.));}
void main(){vec2 p=vW.xz;float v=-p.y,av=abs(v),n=fbm(p*.42),g=vn(p*9.),fine=vn(p*23.);vec3 E=normalize(vW-cameraPosition);vec2 r=E.xz/max(.2,-E.y);float b=beam(p);vec3 c;
float shore=9.5+.7*(n-.5)+.42*sin(p.x*.13)+.3*sin(p.x*.41+uT*.5)+.35*sin(uT*.62+p.x*.05);
if(v>shore){float d=v-shore,w=sin(d*1.5-uT*1.1+n*5.+sin(p.x*.11)*2.);float foam=smoothstep(.8,.0,d-.25*sin(uT*.9+p.x*.2))+smoothstep(.93,1.,w)*exp(-d*.16)*.6*step(.35,vn(p*vec2(.5,2.)+uT*.2));c=mix(vec3(.010,.032,.055),vec3(.004,.012,.026),smoothstep(0.,16.,d));c+=vec3(.05,.10,.15)*pow(max(0.,w*.5+.5),4.)*.35;c+=vec3(.40,.52,.62)*foam*(.45+.55*g);c+=vec3(.7,.8,.9)*stars(r*(1.+.03*w),17.)*.35;c+=b*(vec3(.10,.30,.32)+vec3(.6,.7,.7)*foam);}
else if(av>8.15+.18*(n-.5)){float s=v>0.?smoothstep(8.25,9.,v):0.;c=mix(mix(vec3(.010,.024,.016),vec3(.022,.046,.024),g*.6+n*.5),vec3(.085,.078,.068)*(.55+.5*fine),s);c*=.75+.6*n;c+=b*mix(vec3(.07,.11,.035),vec3(.26,.22,.14),s)*(.6+.6*g);}
else{float pud=smoothstep(.42,.72,n);c=mix(vec3(.011,.014,.023)*(.70+.6*fine),vec3(.008,.013,.030),pud);vec2 rr=r+(vec2(n,vn(p*.9+uT*.15))-.5)*.008;c+=vec3(.78,.86,1.)*stars(rr,15.)*mix(.10,.62,pud)+vec3(.8,.85,1.)*stars(rr+3.3,34.)*mix(.05,.30,pud);
float pn=.55+.45*vn(p*5.)*1.2,ln=0.,fw=fwidth(v)*.8*uNear;ln+=smoothstep(.10+fw,.06-fw*.5,abs(av-6.72));ln+=smoothstep(.09+fw,.055-fw*.5,abs(av-3.5))*step(fract(p.x/9.),.36);c=mix(c,vec3(.20,.215,.235)*pn,clamp(ln,0.,1.)*.62);float y=smoothstep(.075+fw,.045-fw*.5,abs(av-.16));c=mix(c,vec3(.26,.165,.03)*pn,y*.66);c*=1.-.35*smoothstep(7.6,8.15,av);
vec2 gc=floor(p*5.),gf=fract(p*5.)-.5;float gl=step(.95,h1(gc+3.))*smoothstep(.30,.05,length(gf))*(.5+.5*sin(uT*9.+h1(gc)*40.));c+=b*(vec3(.19,.135,.062)*(.82+.3*fine)+vec3(.05,.045,.03)*pud+vec3(1.,.85,.55)*gl*.55);}
{float q=length(p-uLamp);if(q<7.6+.5*n)c=mix(vec3(.055,.056,.064)*(.6+.8*fine),vec3(.02,.03,.018),smoothstep(6.6,7.2,q))*(.7+.5*n);}      // (what the tower stands on)
// (the sun coming up, 5.6: everything has its light, the road is pink)
if(uDawn>0.){vec3 w=v>shore?vec3(.30,.13,.10)*(.35+.9*n)+vec3(1.1,.45,.14)*smoothstep(.62,.9,g*.6+fine*.5)*.7:av>8.33?vec3(.17,.125,.055)*(.5+.6*g):vec3(.155,.095,.092)*(.8+.35*fine);c=mix(c,w+c*vec3(2.1,1.7,1.6),uDawn);}
// from close by one sees how far it goes: into the night
if(uNear>.001){float far=length(vW-cameraPosition);c=mix(c,mix(vec3(.0050,.0078,.0165),mix(vec3(.26,.19,.27),vec3(.80,.27,.07),clamp(.5-.55*E.z+.25*E.x,0.,1.)),uDawn),uNear*smoothstep(50.,420.,far)*.94);}
c=mix(c,c*1.2+vec3(.05,.06,.085),uGray);gl_FragColor=vec4(c,1.);${END}}` })); set.own(geo, road.material); set.scene.add(road);
    return { set, U, gold: null,
        /** once a frame; the lamp goes round by itself */
        tick(dt) { U.uT.value += dt; } };
}
/** Where the lens hangs for a stretch of the sheet: u0 = the middle of what one sees. k: 0 the phone sideways (the sea on top), 1 upright (the sea on the right, and one writes downward), or anything between while it turns. → fills cam, returns how much road one sees along and across (m) */
const _u = new THREE.Vector3(), _c = new THREE.Vector3(), _l = new THREE.Vector3();
export function hang(cam, u0, k, o = {}) {
    const asp = cam.aspect, W = VIEW.across * (o.zoom || 1), tall = asp >= 1 ? W : W / asp, D = tall / 2 / Math.tan(VIEW.fov * Math.PI / 360), tip = o.tip ?? VIEW.tip, a = k * Math.PI / 2; _u.set(-Math.sin(a), 0, -Math.cos(a)); _l.set(u0, 0, -(o.v || 0)); _c.copy(_l).addScaledVector(_u, -Math.sin(tip) * D).setY(Math.cos(tip) * D); cam.up.copy(_u); cam.position.copy(_c); cam.lookAt(_l); if (cam.fov !== VIEW.fov) cam.fov = VIEW.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return { along: k > 0.5 ? tall : tall * asp, D };
}
/** The point of the road under a point of the glass (0…1, from the left, from the top) → [u, v] */
const _r = new THREE.Vector3();
export function under(cam, x, y) { _r.set(x * 2 - 1, 1 - y * 2, 0.5).unproject(cam).sub(cam.position); const t = -cam.position.y / _r.y; return [cam.position.x + _r.x * t, -(cam.position.z + _r.z * t)]; }
