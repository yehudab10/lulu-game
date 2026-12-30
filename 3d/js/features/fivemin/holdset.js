// features/fivemin/holdset.js — WHAT ONE SEES FROM THE LAMP ROOM (chapter 5: 5.6, 5.7, 5.8). Metres; the tower's foot is 0,0,0, the road runs straight away from it toward −z, the sea is on the left.
// Two nights lie on the same place: the one now (stars, a dry road, gold on it), and the one in 1962 (`wet`: water everywhere, and a road only where the light lies). hold.js plays on it.
//   place(u, v)   a point of the written road (write.js: u metres along it from the lighthouse, v across, plus = the sea's side)
//   road(s)       the middle of the road s metres from the tower: straight as far as the bend, then away to the right, behind the hill
// Nobody is ever down there: only lights, roofs and what's tied on them.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { makeSet } from "../../core/sets.js";
import { END, NOISE, rainOf } from "./storm.js";
import * as P from "./props.js";
const V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k));
/** eye: how high the lens of the lamp is · from: where u = 0 lies · bend: where the road leaves the light · half: half the road's width · two: where the two lights are, and how far apart */
export const ROAD = { eye: 27.4, from: 14, bend: 236, half: 5.2, turn: 78, two: [243, 1.05] };
export const place = (u, v, out = new V3()) => out.set(-v, 0, -(ROAD.from + u));
const over = s => Math.max(0, s - ROAD.bend);
/** x of the middle of the road where it's s metres from the tower (measured along −z), and how it slants there */
export const mid = s => over(s) ** 2 / ROAD.turn, slant = s => 2 * over(s) / ROAD.turn;
/** Half as wide as the light lies on the ground, r metres off */
export const wide = r => 4.7 + r * 0.021;
const LIGHT = `uniform float uTh,uBeam,uEnd;float lying(vec2 q){float r=length(q),a=atan(q.x,-q.y)-uTh;float l=a*r/(4.7+r*.021);return uBeam*exp(-l*l*l*l*.9)*smoothstep(10.,30.,r)*(1.-smoothstep(246.,300.,r))*(.72+uEnd*smoothstep(90.,240.,r));}
`;

export function makeHold({ low = false } = {}) {
    const set = makeSet({ light: "night", sky: "#04070f", fov: 60, shadows: false }), scene = set.scene; scene.userData.vignette = false; set.keyLevel = 0; set.camera.near = 0.08; set.camera.far = 1400;
    const U = { uT: { value: 0 }, uTh: { value: 0 }, uBeam: { value: 1 }, uWet: { value: 0 }, uRoad: { value: ROAD.half }, uDay: { value: 0 }, uPale: { value: 0 }, uStars: { value: 1 }, uGust: { value: new THREE.Vector4(-900, 1, 0, 0) }, uTwo: { value: 0 }, uEnd: { value: 0.4 }, uFlash: { value: 0 }, uCam: { value: new V3() }, uWind: { value: new V3(-3, -26, 2) }, uFall: { value: new V3() }, uPx: { value: 1000 }, uMin: { value: 2 } };
    const shader = o => new THREE.ShaderMaterial(Object.assign({ uniforms: U, defines: { OCT: low ? 2 : 4 }, fog: false }, o));
    const add = (m, p = scene) => { m.traverse(o => { if (o.isMesh || o.isPoints || o.isLineSegments) { set.own(o.geometry, o.material); o.frustumCulled = false; } }); p.add(m); return m; };

    // ── the sky ── (stars go out one by one; much later it's a little less black, or one thinks so)
    const SKY = `vec3 heaven(vec3 d){float up=max(d.y,0.);vec3 n=mix(vec3(.010,.014,.026),vec3(.004,.006,.013),smoothstep(0.,.4,up));n=mix(n,vec3(.0060,.0078,.0125)+.0045*exp(-up*9.),uWet);n+=uPale*(vec3(.030,.038,.052)+vec3(.05,.052,.058)*exp(-up*7.));
vec3 m=mix(vec3(.60,.56,.56),vec3(.27,.34,.43),smoothstep(0.,.42,up))+vec3(.30,.14,.05)*exp(-up*11.)*smoothstep(-.9,.7,d.x);return mix(n,m,uDay);}
`;
    add(new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 20), shader({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 vP;uniform float uT,uWet,uDay,uPale,uStars;
${NOISE}${SKY}
void main(){vec3 d=normalize(vP);vec3 c=heaven(d);float cl=fbm(d.xz/(max(d.y,0.)+.2)*1.4+vec2(uT*.012,0.));c*=mix(1.,.55+.9*cl,max(uWet,uDay*.25));gl_FragColor=vec4(c,1.);${END}}` }))).renderOrder = -5;
    { const n = low ? 260 : 520, p = new Float32Array(n * 3), k = new Float32Array(n * 2); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = rnd() * TAU, y = 0.015 + rnd() ** 1.5 * 0.75, r = Math.sqrt(1 - y * y); p.set([Math.cos(a) * r * 900, y * 900, Math.sin(a) * r * 900], i * 3); k.set([0.14 + rnd() * 0.86, 0.35 + rnd() ** 4 * 1.6], i * 2); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("k", new THREE.BufferAttribute(k, 2)); add(new THREE.Points(g, shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute vec2 k;uniform float uT,uStars,uMin,uDay;varying float a;void main(){a=k.y*smoothstep(k.x-.12,k.x,uStars)*(1.-uDay)*(.8+.2*sin(uT*(1.+k.x*3.)+k.x*40.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uMin*(.7+k.y*.55);}", fragmentShader: `varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.9,1.)*a*smoothstep(.5,.15,r),1.);${END}}` }))).renderOrder = -4; }

    // ── the ground: water, and the road in it ──
    const gg = new THREE.PlaneGeometry(2400, 2400, 1, 1); gg.rotateX(-PI / 2);
    add(new THREE.Mesh(gg, shader({ vertexShader: "varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}", fragmentShader: `varying vec3 vW;uniform float uT,uWet,uRoad,uDay,uPale,uTwo;uniform vec3 uCam;uniform vec4 uGust;
${NOISE}${LIGHT}${SKY}
float mark(float d,float w){return 1.-smoothstep(w,w+max(.05,fwidth(d)*1.2),abs(d));}
void main(){vec2 q=vW.xz;float r=length(q),s=-q.y;vec3 V=normalize(uCam-vW);float D=length(uCam-vW),fine=exp(-D*.012),midd=exp(-D*.0045);
float o=max(0.,s-${ROAD.bend.toFixed(1)}),sl=2.*o/${ROAD.turn.toFixed(1)},x=(q.x-o*o/${ROAD.turn.toFixed(1)})/sqrt(1.+sl*sl);
// water: small steep waves, and the wind on it: a dark stripe that comes over, ruffled along its front
float g1=vn(q*vec2(.10,.17)+vec2(uT*.35,uT*.12)),g2=fbm(q*vec2(.42,.62)+vec2(uT*1.1,-uT*.35)),g3=vn(q*2.1+vec2(uT*2.3,uT*.9));
float gx=(q.x-uGust.x)*uGust.y+(g1-.5)*16.+s*.03,band=smoothstep(3.,-4.,gx)*smoothstep(-34.,-16.,gx)*uGust.z,lip=exp(-gx*gx*.05)*uGust.z;
vec3 n=normalize(vec3((g2-.5)*.55+(g3-.5)*.4*fine+(g1-.5)*.25,1.,(g3-.5)*.5*fine+(g2-.5)*.5));float F=.03+.97*pow(1.-max(0.,dot(n,V)),4.);vec3 sky=heaven(normalize(reflect(-V,n)*vec3(1.,1.,1.)+vec3(0.,.02,0.)));
vec3 deep=mix(vec3(.0016,.0030,.0046),vec3(.045,.075,.085),uDay);vec3 water=mix(deep,sky*1.05,F)+vec3(.0066,.0092,.0132)*smoothstep(.55,.9,g2+g3*.35)*midd*(1.-uDay);
water*=1.-.80*band;float fro=(vn(vec2(q.x*.8,s*.34)+uT*vec2(.9,.2))*.6+vn(vec2(q.x*2.1,s*.9)-uT*vec2(1.6,.3))*.4);water+=vec3(.052,.064,.080)*lip*(.25+.95*smoothstep(.30,.75,fro))*(.35+.65*midd);
float L=lying(q);vec3 warm=vec3(1.,.93,.78);float foam=smoothstep(.62,.86,g2*.75+g3*.38);
water+=L*(warm*(.055+.32*pow(g2,2.2)+.55*foam*foam)+vec3(.030,.066,.062)*(1.-foam))*(1.-.45*band);
// the road: wet, a yellow line down the middle, a white one along each side
float lap=(vn(vec2(s*.21,uT*.33))-.5)*1.7+(vn(vec2(s*.055+4.,uT*.16))-.5)*2.6;float half_=mix(${ROAD.half.toFixed(1)},uRoad+lap*step(-3.,uRoad),uWet),on=1.-smoothstep(half_-.5,half_+.25+fwidth(x),abs(x));
float tg=vn(q*9.)*.5+vn(q*23.)*.5,tf=exp(-D*.03);float tar=.62+.16*g1+.35*(vn(q*vec2(.5,.09))-.5)+.40*(tg-.5)*tf;vec3 A=vec3(.052,.054,.060)*tar;float dash=step(.42,fract(s/12.));vec3 lines=vec3(.62,.60,.56)*mark(abs(x)-4.25,.10)+vec3(.34,.22,.05)*mark(x,.07);A=mix(A,A+lines,min(1.,.5+.5*midd));
float film=smoothstep(.50,.78,vn(q*vec2(.5,.16)+3.))*uWet;vec3 road=A*(L*warm*2.6+heaven(vec3(0.,.6,-.8))*1.6+vec3(.0015))+L*warm*(.035+film*.11*(.4+g3))+heaven(normalize(reflect(-V,vec3(0.,1.,0.))))*(.05+.22*film)*pow(1.-max(0.,V.y),3.);
road=mix(road,vec3(.105,.108,.115)*tar*1.35+lines*.32,uDay);
// now: grass beside it, the sea a way off
float ny=vn(q*.06+7.),shoreL=-(17.+ny*9.),land=smoothstep(shoreL-1.5,shoreL+1.5,q.x);vec3 grass=mix(vec3(.0045,.0065,.0048),vec3(.135,.155,.085),uDay)*(.62+.42*vn(q*vec2(.09,.022)+2.)+.30*vn(q*vec2(.35,.10))+.35*(vn(q*4.)-.5)*tf)+L*vec3(.10,.115,.06)*(.6+.8*vn(q*1.4));float sand=exp(-pow((q.x-shoreL-2.5)/3.5,2.));grass=mix(grass,mix(vec3(.010,.0095,.008),vec3(.36,.32,.25),uDay),sand*.8);
vec3 side=mix(mix(water,grass,land),water,uWet);vec3 col=mix(side,road,on);col+=uWet*L*warm*.35*exp(-pow((abs(x)-half_)*1.6,2.))*step(.2,uRoad)*(.4+g3);
// two puddles at the bend, with the sky in them
{vec2 c=vec2(abs(x)-${(ROAD.two[1]).toFixed(2)},(s-${ROAD.two[0].toFixed(1)})*.42);float pd=1.-smoothstep(.62,.80,length(c)+(vn(q*1.7)-.5)*.22);col=mix(col,mix(col*.4,heaven(normalize(vec3(.25,.55,-.8)))*1.75+vec3(.05),uDay),pd*(1.-uWet)*.95);}
float far=smoothstep(260.,900.,D);col=mix(col,heaven(normalize(vec3(-V.x,.004,-V.z)))*mix(1.,.94,uDay),far*mix(.9,.8,uDay));gl_FragColor=vec4(col,1.);${END}}` })));

    // ── where the road goes: a hill at the bend, and it's behind it ──
    const hill = new THREE.IcosahedronGeometry(1, 3); { const p = hill.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + Math.sin(x * 5 + z * 3) * 0.07 + Math.sin(z * 11 - y * 6) * 0.04; p.setXYZ(i, x * n, Math.max(-0.1, y) * n, z * n); } hill.computeVertexNormals(); }
    const hills = [[74, 268, 46, 17, 30], [150, 330, 80, 24, 60], [250, 420, 130, 26, 90]].map(([x, s, a, h, b]) => { const m = add(new THREE.Mesh(hill, shader({ vertexShader: "varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*(normal/vec3(1.,1.,1.)));vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec3 vN,vW;uniform float uDay,uWet,uPale,uT;
${NOISE}${LIGHT}${SKY}
void main(){float n=vn(vW.xz*.5)*.6+vn(vW.xz*1.9)*.4;vec3 c=mix(vec3(.0030,.0042,.0044),vec3(.095,.115,.075),uDay)*(.55+.8*n)*(.7+.5*max(0.,normalize(vN).y))+lying(vW.xz)*vec3(.10,.115,.07)*n;float far=smoothstep(280.,800.,length(vW));gl_FragColor=vec4(mix(c,heaven(vec3(0.,.01,-1.)),far*.7),1.);${END}}` }))); m.position.set(x, -1, -s); m.scale.set(a, h, b); return m; });

    // ── the light in the air: a long blade from over one's head down to the bend ──
    const N = 40, bp = [], bk = [], bi = []; for (let i = 0; i <= N; i++) { const k = i / N, r = 0.4 + (k ** 1.7) * 262; for (const e of [-1, 0, 1]) { bp.push(e, k, r); bk.push(e); } } for (let i = 0; i < N; i++) for (const c of [0, 1]) { const a = i * 3 + c; bi.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi);
    const blade = add(new THREE.Mesh(bg, shader({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `uniform float uTh;varying float e,r;varying vec3 vW;void main(){e=position.x;r=position.z;float w=.34+(4.7+r*.021)*r/262.;vec3 p=vec3(position.x*w,mix(${(ROAD.eye + 1.1).toFixed(1)},.5,r/262.),-r);float c=cos(uTh),s=sin(uTh);vW=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `varying float e,r;varying vec3 vW;uniform float uBeam,uDay,uWet,uT;
${NOISE}
void main(){float m=vn(vec2(vW.x*.12+uT*1.6,r*.05-uT*.9))*.5+.6;float a=exp(-e*e*3.4)*(1.-smoothstep(.72,1.,abs(e)))*uBeam*(1.-uDay*.93)*(.030+.075*uWet)*m*(.25+.75*exp(-r*.012))*smoothstep(.6,5.,r);gl_FragColor=vec4(vec3(1.,.94,.8)*a,1.);${END}}` }))); blade.renderOrder = 6;

    // ── rain: it's there where the light is ──
    const rain = rainOf(add, shader, low, `${LIGHT}float lightAt(vec3 p){float r=length(p.xz);return lying(p.xz)*step(p.y,${(ROAD.eye + 1).toFixed(1)}*(1.-r/280.))*.8+(length(p-vec3(0.,${ROAD.eye.toFixed(1)},0.))<9.?.10:0.);}`); rain.visible = false;

    // ── the string: roofs with things on them, and their lights ──
    const MAX = 44, tint = (g, c, body = 0) => { const n = g.attributes.position.count, a = new Float32Array(n * 4), k = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b, body], i * 4); g = g.index ? g.toNonIndexed() : g; const m = g.attributes.position.count, b = new Float32Array(m * 4); for (let i = 0; i < m; i++) b.set([k.r, k.g, k.b, body], i * 4); g.setAttribute("c", new THREE.BufferAttribute(b, 4)); g.deleteAttribute("uv"); return g; };
    const box = (w, h, d, x, y, z, c, b) => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, b);
    // (as they drove then: round, long behind, chrome before and after. It looks toward −z)
    // (a round box: how they built them)
    const soft = (x, y, z, w, h, d, c, b, e = 0.42) => { const g = new THREE.SphereGeometry(1, 20, 12), p = g.attributes.position, f = v => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), q = Math.hypot(X, Z) || 1, R = Math.sqrt(1 - Y * Y) ** e; p.setXYZ(i, f(X / q) * R * w + x, f(Y) * h + y, f(Z / q) * R * d + z); } g.computeVertexNormals(); return tint(g, c, b); };
    const carG = mergeGeometries([soft(0, 0.68, 0, 0.92, 0.30, 2.42, "#fff", 1, 0.30), soft(0, 0.94, -1.45, 0.74, 0.12, 0.86, "#fff", 1.0, 0.5), soft(0, 0.93, 1.62, 0.72, 0.10, 0.66, "#fff", 1.0, 0.5), soft(0, 1.16, 0.18, 0.76, 0.27, 1.22, "#1c2830", 0, 0.45), soft(0, 1.40, 0.24, 0.68, 0.12, 0.94, "#f2ead6", 0.18, 0.40), box(1.90, 0.15, 0.18, 0, 0.44, 2.40, "#d4dadd", 0), box(1.90, 0.15, 0.18, 0, 0.44, -2.40, "#d4dadd", 0), box(0.09, 0.20, 1.5, -0.84, 1.02, 1.62, "#fff", 0.9), box(0.09, 0.20, 1.5, 0.84, 1.02, 1.62, "#fff", 0.9)]);
    // (what's on the roof: a mattress · suitcases · a table with its legs in the air)
    const LOADS = [mergeGeometries([soft(0, 1.66, 0.22, 0.72, 0.13, 1.06, "#d9d0bd", 0, 0.35), box(1.47, 0.03, 0.09, 0, 1.80, -0.25, "#6d4f34", 0), box(1.47, 0.03, 0.09, 0, 1.80, 0.72, "#6d4f34", 0)]), mergeGeometries([box(0.60, 0.26, 0.94, -0.33, 1.66, 0.05, "#8a4f2c", 0), box(0.50, 0.22, 0.74, 0.34, 1.64, 0.42, "#3d5f80", 0), box(0.42, 0.20, 0.5, -0.24, 1.88, 0.12, "#a59a55", 0), box(0.62, 0.02, 0.08, -0.33, 1.80, -0.22, "#d8c090", 0)]), mergeGeometries([box(1.10, 0.07, 1.50, 0, 1.58, 0.22, "#a8703a", 0), ...[-0.46, 0.46].flatMap(x => [-0.40, 0.84].map(z => box(0.08, 0.62, 0.08, x, 1.90, z, "#7c4d25", 0))), soft(0, 1.72, 0.22, 0.34, 0.14, 0.44, "#c9c3b4", 0, 0.7)])];
    const carM = shader({ vertexShader: "attribute vec4 c;varying vec3 vC,vN,vW;void main(){vec3 k=c.rgb;\n#ifdef USE_INSTANCING_COLOR\nk=mix(k,k*instanceColor,c.a);\n#endif\nvC=k;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec3 vC,vN,vW;uniform float uDay,uWet,uPale;uniform vec3 uCam;
${LIGHT}
void main(){vec3 n=normalize(vN),V=normalize(uCam-vW);float L=lying(vW.xz),t=max(0.,dot(n,V)),sp=pow(t,22.);vec3 c=vC*(vec3(.004,.005,.007)+L*vec3(1.,.93,.78)*(.10+.75*t))+L*sp*.55;gl_FragColor=vec4(c,1.);${END}}` });
    const inst = (g, n) => { const m = add(new THREE.InstancedMesh(g, carM, n)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; return m; }, bodies = inst(carG, MAX), loads = LOADS.map(g => inst(g, MAX)); bodies.setColorAt(0, new THREE.Color("#fff"));
    // (each car has four points: two yellow ones, what its lamps make on the wet road before it, and two red ones. The last two of all are the ones at the bend: exactly like everybody's)
    const LN = MAX * 4 + 2, lp = new Float32Array(LN * 3), lc = new Float32Array(LN * 4), lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage)); lg.setAttribute("c", new THREE.BufferAttribute(lc, 4).setUsage(THREE.DynamicDrawUsage));
    const beads = add(new THREE.Points(lg, shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute vec4 c;uniform float uPx,uMin;varying vec4 k;void main(){vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;vec4 h=projectionMatrix*vec4(m.xyz*(1.-min(.45,9./-m.z)),1.);gl_Position.z=h.z/h.w*gl_Position.w;gl_PointSize=c.a<.002?0.:max(uMin*3.3,uPx*1.8/-m.z);k=c;}", fragmentShader: `varying vec4 k;void main(){float r=length(gl_PointCoord-.5)*2.;float a=k.a*(exp(-r*r*16.)*1.5+exp(-r*r*3.6)*.34*(1.-smoothstep(.8,1.,r)));gl_FragColor=vec4(k.rgb*a,1.);${END}}` }))); beads.renderOrder = 5;
    // (and on the road before each one a warm patch)
    const pg = new THREE.PlaneGeometry(4.6, 11); pg.rotateX(-PI / 2); pg.translate(0, 0.06, -7.2); const patches = add(new THREE.InstancedMesh(pg, shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 v;varying float a;void main(){v=uv;a=length(instanceMatrix[1].xyz);mat4 M=instanceMatrix;M[1]=vec4(0.,1.,0.,0.);gl_Position=projectionMatrix*viewMatrix*M*vec4(position,1.);}", fragmentShader: `varying vec2 v;varying float a;void main(){float y=v.y,x=abs(v.x-.5)*2.;float w=.35+y*.6;float g=exp(-pow(max(0.,x-.12)/w,2.)*3.)*smoothstep(0.,.10,y)*pow(1.-y,1.5);gl_FragColor=vec4(vec3(1.,.70,.30)*g*.42*a,1.);${END}}` }), MAX)); patches.count = 0;
    const _day = new THREE.Color("#e6e4e0"), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new V3(0, 1, 0), at = new V3(), sc = new V3(), col = new THREE.Color(), one = new V3(1.12, 1.12, 1.12), dir = new V3(), side = new V3();
    const bead = (i, x, y, z, c, a) => { lp[i * 3] = x; lp[i * 3 + 1] = y; lp[i * 3 + 2] = z; lc.set([c[0], c[1], c[2], a], i * 4); }, YEL = [1, 0.54, 0.10], RED = [1, 0.07, 0.03], cnt = [0, 0, 0];
    /** list: { s, off, col, load, brake: 0…1, lamp: 0…1 (how well one sees its lights) } */
    function cars(list) {
        let n = 0; cnt.fill(0); lc.fill(0); for (const c of list) {
            if (n >= MAX) break; const h = slant(c.s), q = 1 / Math.hypot(1, h); dir.set(h * q, 0, -q); side.set(q, 0, h * q); at.set(mid(c.s) + (c.off || 0) * q, 0, -c.s); Q.setFromAxisAngle(UP, -Math.atan(h)); M.compose(at, Q, one);
            const gone = c.s > ROAD.bend + 58; if (!gone) { bodies.setMatrixAt(n, M); bodies.setColorAt(n, col.set(c.col)); if (c.load >= 0) { const m = loads[c.load]; m.setMatrixAt(cnt[c.load]++, M); } } else bodies.setMatrixAt(n, M.makeScale(0, 0, 0)); patches.setMatrixAt(n, M.compose(at, Q, sc.set(1, c.lamp, 1)));
            const lit = c.lamp, w = 0.98, f = 4.4; for (const [e, g] of [[-1, 0], [1, 1]]) { bead(n * 4 + g, at.x + dir.x * f + side.x * e * w, 0.1, at.z + dir.z * f + side.z * e * w, YEL, 0.85 * lit); bead(n * 4 + 2 + g, at.x - dir.x * 2.65 + side.x * e * 0.86, 0.85, at.z - dir.z * 2.65 + side.z * e * 0.86, RED, (0.10 + 1.15 * c.brake) * lit); } n++;
        }
        bodies.count = patches.count = n; bodies.instanceMatrix.needsUpdate = patches.instanceMatrix.needsUpdate = true; if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true; loads.forEach((m, i) => { m.count = cnt[i]; m.instanceMatrix.needsUpdate = true; });
        const [z, w] = ROAD.two, k = U.uTwo.value; for (const e of [0, 1]) bead(MAX * 4 + e, mid(z) + (e ? w : -w), 0.1, -z, YEL, 0.85 * k); lg.attributes.position.needsUpdate = lg.attributes.c.needsUpdate = true;
    }

    // ── the lamp room round the lens: a sill, iron between the panes, the carriage with the tiller ──
    const iron = set.own(new THREE.MeshStandardMaterial({ color: "#23272e", roughness: 0.45, metalness: 0.4 })), brass = set.own(new THREE.MeshStandardMaterial({ color: "#b8935a", roughness: 0.30, metalness: 0.30, emissive: "#1a1208", emissiveIntensity: 0.5 })), room = new THREE.Group(); room.position.y = ROAD.eye - 2.8; scene.add(room);
    const ring = (r, y, t, m = iron) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 56), m); q.rotation.x = PI / 2; q.position.y = y; add(q, room); }; ring(2.45, 0.60, 0.075); ring(2.45, 4.3, 0.06); for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU, p = P.box(0.075, 4.3, 0.10, iron, Math.sin(a) * 2.45, 2.15, Math.cos(a) * 2.45); p.rotation.y = a; add(p, room); }
    add(new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.42, 0.56, 44, 1, true), new THREE.MeshStandardMaterial({ color: "#4a2320", roughness: 0.6, side: THREE.DoubleSide })), room).position.y = 0.30; add(P.cyl(2.42, 2.42, 0.06, "#2b2f36", 0, 0.03, 0, 40), room);
    const rail = new THREE.Group(); room.add(rail); for (const y of [0.02]) { const q = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.028, 6, 60), iron); q.rotation.x = PI / 2; q.position.y = y; add(q, rail); }
    // the tiller: it points where the light goes
    const tiller = new THREE.Group(); tiller.position.y = 1.96; room.add(tiller); const bar = P.cyl(0.018, 0.027, 1.10, brass, 0, 0, -0.82, 14); bar.rotation.x = PI / 2; add(bar, tiller); const grip = P.cyl(0.029, 0.029, 0.25, brass, 0, 0, -1.50, 18); grip.rotation.x = PI / 2; add(grip, tiller); for (const z of [-1.375, -1.625]) { const c = P.cyl(0.036, 0.036, 0.014, brass, 0, 0, z, 18); c.rotation.x = PI / 2; add(c, tiller); } add(new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), brass), tiller).position.z = -1.65;
    // the lamp's own light, on brass, hands and iron
    const near = new THREE.PointLight("#ffdca8", 5, 9, 1.4); near.position.set(0.25, 3.1, -0.35); room.add(near); const fill = new THREE.PointLight("#8fa6d8", 0.6, 6, 1.4); fill.position.set(-0.8, 2.2, -0.2); room.add(fill); set.hemi.color.set("#6f86b8"); set.hemi.groundColor.set("#10131c"); set.sun.intensity = 0;
    // gold on the road: what somebody wrote there (write.js), or a line that stands in for it
    let gold = null; function lay(pts) { if (gold) { gold.removeFromParent(); gold.dispose(); gold = null; } if (!pts || !pts.length) return; const g = set.own(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 12)), m = set.own(new THREE.MeshStandardMaterial({ color: "#ffc93a", roughness: 0.32, metalness: 0.35, emissive: "#d08c10", emissiveIntensity: 0.9 })); gold = new THREE.InstancedMesh(g, m, pts.length); pts.forEach((p, i) => { place(p.u, p.v, at); M.makeTranslation(at.x, 0.09, at.z); gold.setMatrixAt(i, M); }); gold.frustumCulled = false; scene.add(gold); }
    // a stool, and tea on it (`tea`: it's there in the morning)
    const tea = new THREE.Group(); tea.position.set(-0.17, 1.52, -1.16); tea.visible = false; room.add(tea); add(P.cyl(0.17, 0.17, 0.028, "#7d5836", 0, -0.014, 0, 26), tea); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.4, l = P.cyl(0.014, 0.018, 0.9, "#5f4128", Math.cos(a) * 0.13, -0.46, Math.sin(a) * 0.13, 8); add(l, tea); }
    add(P.cyl(0.036, 0.031, 0.082, new THREE.MeshStandardMaterial({ color: "#a8501a", emissive: "#6b2b08", emissiveIntensity: 0.55, roughness: 0.15 }), 0.02, 0.046, 0, 20), tea); add(P.cyl(0.040, 0.035, 0.108, new THREE.MeshStandardMaterial({ color: "#eef4f6", roughness: 0.08, transparent: true, opacity: 0.22, depthWrite: false }), 0.02, 0.060, 0, 20), tea); add(P.cyl(0.062, 0.058, 0.007, "#e9e2d2", 0.02, 0.004, 0, 24), tea);
    const steam = add(new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.36), shader({ transparent: true, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv;vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.);m.x+=position.x;gl_Position=projectionMatrix*m;}", fragmentShader: `varying vec2 v;uniform float uT;
${NOISE}
void main(){float x=(v.x-.5)*2.+(vn(vec2(v.y*3.-uT*.5,3.))-.5)*1.3*v.y;float a=exp(-x*x*(16.-9.*v.y))*smoothstep(0.,.12,v.y)*(1.-smoothstep(.35,1.,v.y))*(.45+.8*vn(vec2(v.x*3.,v.y*4.-uT*.9)));gl_FragColor=vec4(vec3(.95,.96,1.),a*.55);${END}}` })), tea); steam.position.set(0.02, 0.29, 0); steam.renderOrder = 7;
    const S = {
        tea, lay, get gold() { return gold; }, set, U, room, tiller, near, fill, cars, rain, hills, brass, iron, add,
        update(dt, t) {
            const c = set.camera, h = innerHeight * Math.min(2, devicePixelRatio || 1); U.uT.value = t; U.uCam.value.copy(c.position); U.uFall.value.addScaledVector(U.uWind.value, dt); U.uPx.value = h / (2 * Math.tan(c.fov * PI / 360)); U.uMin.value = Math.max(1.6, h / 420); tiller.rotation.y = -U.uTh.value;
            const d = U.uDay.value, b = U.uBeam.value; near.intensity = 5 * b * (1 - d * 0.75) + 0.25; fill.intensity = 0.35 + d * 2.2; fill.color.set("#8fa6d8").lerp(_day, d); set.hemi.color.set("#6f86b8").lerp(_day, d); set.hemi.intensity = 0.16 + d * 1.15;
        },
        dispose() { set.dispose(); },
    };
    return S;
}
export { ease, cl };
