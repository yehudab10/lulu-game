// features/fivemin/holdset.js — WHAT ONE SEES FROM THE LAMP ROOM (chapter 5: 5.6, 5.7, 5.8). Metres; the tower's foot is 0,0,0, the road runs straight away from it toward −z, the sea is on the left.
// Two nights lie on the same place: the one now (stars, a dry road, gold on it), and the one in 1962 (`wet`: water everywhere, and a road only where the light lies). hold.js plays on it.
//   place(u, v)   a point of the written road (write.js: u metres along it from the lighthouse, v across, plus = the sea's side)
//   road(s)       the middle of the road s metres from the tower: straight as far as the bend, then away to the right, behind the hill
// Nobody is ever down there: only lights, roofs and what's tied on them.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { END, NOISE, rainOf } from "./storm.js";
import * as P from "./props.js";
import { Gold } from "./sheet.js";
import { read } from "./wrote.js";
import { FIRST, own, ROWS } from "./line.js";
import { makeCars } from "./holdcars.js";
const V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k));
/** eye: how high the lens of the lamp is · from: where u = 0 lies · bend: where the road leaves the light · half: half the road's width · two: where the two lights are, and how far apart
 *  NOW: sixty years on it has four lanes (as on the sheet she wrote on, sheet.js): half its width, the lines, and where the beach begins */
export const ROAD = { eye: 27.4, from: 14, bend: 236, half: 5.2, turn: 78, two: [229, 1.75] }, NOW = { half: 8.15, line: 6.72, dash: 3.5, shore: 9.6 };
export const place = (u, v, out = new V3()) => out.set(-v, 0, -(ROAD.from + u));
const over = s => Math.max(0, s - ROAD.bend);
/** x of the middle of the road where it's s metres from the tower (measured along −z), and how it slants there */
export const mid = s => over(s) ** 2 / ROAD.turn, slant = s => 2 * over(s) / ROAD.turn;
/** ROUND THE TOWER: seen from the lamp the road runs straight away from it; from above (uRound 1) it bends round the tower's foot and goes on to Midwood. How far over it lies there, and how it slants */
export const RND = { from: 34, k: 62 };
export const round = s => { const o = Math.max(0, RND.from - s), l = Math.min(o, RND.from); return l * l / RND.k + (o - l) * 2 * RND.from / RND.k; }, roundSlant = s => -2 * Math.min(Math.max(0, RND.from - s), RND.from) / RND.k;
/** place(), on the road that goes round */
export const placeRound = (u, v, out = new V3()) => out.set(round(ROAD.from + u) - v, 0, -(ROAD.from + u));
/** What lies on the road: the first eight, what she wrote there (5.5; wrote.js) or, if she wrote nothing, rows: Mirel's three beside the cart and, farther out, as she has always laid them; and Lulu's own n at the end. */
const FAR = Array.from({ length: 24 }, (_, i) => ({ u: 38 + (i >> 3) * 74 + (i % 8) * 4.6, v: [1.75, -1.75, 1.75][i >> 3], stroke: i >> 3 }));
export const lines = (text, n = 0) => { const extra = (L, stroke) => L.map(([u, v]) => ({ u, v, stroke })), L = read(text); return [...extra(FIRST, -1), ...(L.length ? L : [...read(ROWS), ...FAR]), ...extra(own(text, n), -2)]; };
/** Half as wide as the light lies on the ground, r metres off */
export const wide = r => 4.7 + r * 0.021;
export const LIGHT = `uniform float uTh,uBeam,uEnd,uWider;float lying(vec2 q){float r=length(q),a=atan(q.x,-q.y)-uTh;a=mod(a+3.14159,6.28318)-3.14159;float l=a*r/((4.7+r*.021)*uWider);return uBeam*exp(-l*l*l*l*.9)*smoothstep(10.,30.,r)*(1.-smoothstep(246.,300.,r))*(.72+uEnd*smoothstep(90.,240.,r));}
`;

/** THE SUN COMING UP over the sea (chapter 5 only: `dawn`; everybody else's shaders stay what they were). uDawn: how much of the day's light is a sunrise's · uSun: where the sun is (x, z: over the sea, ahead on the left; y: how high, metres on 1) */
const SUNAT = [-0.80, -0.60];
const DAWN = `uniform float uDawn;uniform vec3 uSun;
vec3 dawning(vec3 d,float up){float k=.5+.5*dot(d.xz/(length(d.xz)+1e-4),vec2(${SUNAT[0].toFixed(2)},${SUNAT[1].toFixed(2)})),q=k*k*k;vec3 c=mix(mix(vec3(.26,.19,.27),vec3(.92,.29,.055),q),mix(vec3(.13,.14,.26),vec3(.52,.20,.18),q),smoothstep(0.,.17,up));c=mix(c,vec3(.050,.085,.19),smoothstep(.07,.60,up));float s=max(0.,dot(d,normalize(uSun)));float s2=s*s,s4=s2*s2,s16=s4*s4*s4*s4;return c+vec3(.75,.27,.05)*s16*s16*.55;}
`;
export function makeHold({ low = false, where = place, dawn = false } = {}) {
    const set = makeSet({ light: "night", sky: "#04070f", fov: 60, shadows: false }), scene = set.scene; scene.userData.vignette = false; set.keyLevel = 0; set.camera.near = 0.08; set.camera.far = 1400;
    const U = { uT: { value: 0 }, uTh: { value: 0 }, uBeam: { value: 1 }, uWet: { value: 0 }, uRoad: { value: ROAD.half }, uDay: { value: 0 }, uPale: { value: 0 }, uStars: { value: 1 }, uGust: { value: new THREE.Vector4(-900, 1, 0, 0) }, uTwo: { value: 0 }, uTwoAt: { value: new THREE.Vector2(0, ROAD.two[0]) }, uEnd: { value: 0.4 }, uWider: { value: 1 }, uRound: { value: 0 }, uHigh: { value: 0 }, uFlood: { value: 0 }, uFlash: { value: 0 }, uCam: { value: new V3() }, uWind: { value: new V3(-3, -26, 2) }, uFall: { value: new V3() }, uPx: { value: 1000 }, uMin: { value: 2 }, uDawn: { value: 0 }, uSun: { value: new V3(SUNAT[0], -0.05, SUNAT[1]) } };
    const S_ = {};
    const shader = o => new THREE.ShaderMaterial(Object.assign({ uniforms: U, defines: dawn ? { OCT: low ? 2 : 4, DAWN: 1 } : { OCT: low ? 2 : 4 }, fog: false }, o));
    const add = (m, p = scene) => { m.traverse(o => { if (o.isMesh || o.isPoints || o.isLineSegments) { set.own(o.geometry, o.material); o.frustumCulled = false; } }); p.add(m); return m; };

    // ── the sky ── (stars go out one by one; much later it's a little less black, or one thinks so)
    const SKY = `${dawn ? DAWN : ""}vec3 heaven(vec3 d){float up=max(d.y,0.);vec3 n=mix(vec3(.010,.014,.026),vec3(.004,.006,.013),smoothstep(0.,.4,up));n=mix(n,vec3(.0060,.0078,.0125)+.0045*exp(-up*9.),uWet);n+=uPale*(vec3(.030,.038,.052)+vec3(.05,.052,.058)*exp(-up*7.));
vec3 m=mix(vec3(.60,.56,.56),vec3(.27,.34,.43),smoothstep(0.,.42,up))+vec3(.30,.14,.05)*exp(-up*11.)*smoothstep(-.9,.7,d.x);
#ifdef DAWN
if(uDawn>0.){vec3 s=dawning(d,up);float k=.5+.5*dot(d.xz/(length(d.xz)+1e-4),vec2(${SUNAT[0].toFixed(2)},${SUNAT[1].toFixed(2)}));m=mix(m,s,uDawn);k*=k;n+=uDawn*(vec3(.52,.135,.018)*exp(-up*19.)*k*k+vec3(.030,.020,.045)*exp(-up*4.)*k);}
#endif
return mix(n,m,uDay);}
`;
    add(new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 20), shader({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 vP;uniform float uT,uWet,uDay,uPale,uStars;
${NOISE}${SKY}
void main(){vec3 d=normalize(vP);vec3 c=heaven(d);float cl=fbm(d.xz/(max(d.y,0.)+.2)*1.4+vec2(uT*.012,0.));c*=mix(1.,.55+.9*cl,max(uWet,uDay*.25));
#ifdef DAWN
if(uDawn>0.){float st=smoothstep(.42,.78,vn(d.xz/(max(d.y,0.)+.10)*vec2(.55,1.5)+vec2(uT*.01,4.))*.65+cl*.5);c+=uDawn*uDay*vec3(.42,.13,.085)*st*exp(-max(d.y,0.)*3.2)*smoothstep(.0,.05,d.y);c+=uDawn*min(1.,uDay*3.)*vec3(5.,2.9,1.1)*smoothstep(.99935,.99962,dot(d,normalize(uSun)));}
#endif
gl_FragColor=vec4(c,1.);${END}}` }))).renderOrder = -5;
    { const n = low ? 260 : 520, p = new Float32Array(n * 3), k = new Float32Array(n * 2); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = rnd() * TAU, y = 0.015 + rnd() ** 1.5 * 0.75, r = Math.sqrt(1 - y * y); p.set([Math.cos(a) * r * 900, y * 900, Math.sin(a) * r * 900], i * 3); k.set([0.14 + rnd() * 0.86, 0.35 + rnd() ** 4 * 1.6], i * 2); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("k", new THREE.BufferAttribute(k, 2)); add(new THREE.Points(g, shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute vec2 k;uniform float uT,uStars,uMin,uDay;varying float a;void main(){a=k.y*smoothstep(k.x-.12,k.x,uStars)*(1.-uDay)*(.8+.2*sin(uT*(1.+k.x*3.)+k.x*40.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uMin*(.7+k.y*.55);}", fragmentShader: `varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.9,1.)*a*smoothstep(.5,.15,r),1.);${END}}` }))).renderOrder = -4; }

    // ── the ground: water, and the road in it ──
    const gg = new THREE.PlaneGeometry(2400, 2400, 1, 1); gg.rotateX(-PI / 2);
    add(new THREE.Mesh(gg, shader({ vertexShader: "varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}", fragmentShader: `varying vec3 vW;uniform float uT,uWet,uRoad,uDay,uPale,uTwo,uRound,uHigh,uFlood;uniform vec2 uTwoAt;uniform vec3 uCam;uniform vec4 uGust;
${NOISE}${LIGHT}${SKY}
float mark(float d,float w){return 1.-smoothstep(w,w+max(.05,fwidth(d)*1.2),abs(d));}
void main(){vec2 q=vW.xz;float r=length(q),s=-q.y;vec3 V=normalize(uCam-vW);float D=length(uCam-vW),fine=exp(-D*.012),midd=exp(-D*.0045);
float o=max(0.,s-${ROAD.bend.toFixed(1)}),o2=max(0.,${RND.from.toFixed(1)}-s)*uRound,ol=min(o2,${RND.from.toFixed(1)}),sl=2.*o/${ROAD.turn.toFixed(1)}-2.*ol/${RND.k.toFixed(1)},x=(q.x-o*o/${ROAD.turn.toFixed(1)}-ol*ol/${RND.k.toFixed(1)}-(o2-ol)*${(2 * RND.from / RND.k).toFixed(4)})/sqrt(1.+sl*sl);
// water: small steep waves, and the wind on it: a dark stripe that comes over, ruffled along its front
float g1=vn(q*vec2(.10,.17)+vec2(uT*.35,uT*.12)),g2=fbm(q*vec2(.42,.62)+vec2(uT*1.1,-uT*.35)),g3=vn(q*2.1+vec2(uT*2.3,uT*.9));
float gx=(q.x-uGust.x)*uGust.y+(g1-.5)*16.+s*.03,band=smoothstep(3.,-4.,gx)*smoothstep(-34.,-16.,gx)*uGust.z,lip=exp(-gx*gx*.05)*uGust.z;
vec3 n=normalize(vec3((g2-.5)*.55+(g3-.5)*.4*fine+(g1-.5)*.25,1.,(g3-.5)*.5*fine+(g2-.5)*.5));float F=.03+.97*pow(1.-max(0.,dot(n,V)),4.);vec3 sky=heaven(normalize(reflect(-V,n)*vec3(1.,1.,1.)+vec3(0.,.02,0.)));
vec3 deep=mix(vec3(.0016,.0030,.0046),vec3(.045,.075,.085),uDay);vec3 water=mix(deep,sky*1.05,F)+vec3(.0066,.0092,.0132)*smoothstep(.55,.9,g2+g3*.35)*midd*(1.-uDay);
water*=1.-.80*band;float fro=(vn(vec2(q.x*.8,s*.34)+uT*vec2(.9,.2))*.6+vn(vec2(q.x*2.1,s*.9)-uT*vec2(1.6,.3))*.4);water+=vec3(.052,.064,.080)*lip*(.25+.95*smoothstep(.30,.75,fro))*(.35+.65*midd);
float L=lying(q);vec3 warm=vec3(1.,.93,.78);float foam=smoothstep(.62,.86,g2*.75+g3*.38);
water+=L*(warm*(.055+.32*pow(g2,2.2)+.55*foam*foam)+vec3(.030,.066,.062)*(1.-foam))*(1.-.45*band);
// the road: wet, a yellow line down the middle, a white one along each side
float lap=(vn(vec2(s*.21,uT*.33))-.5)*1.7+(vn(vec2(s*.055+4.,uT*.16))-.5)*2.6;float half_=mix(${NOW.half.toFixed(2)},uRoad+lap*step(-3.,uRoad),uWet),on=1.-smoothstep(half_-.5,half_+.25+fwidth(x),abs(x));
float tg=vn(q*9.)*.5+vn(q*23.)*.5,tf=exp(-D*.03);float tar=.62+.16*g1+.35*(vn(q*vec2(.5,.09))-.5)+.40*(tg-.5)*tf;vec3 A=vec3(.052,.054,.060)*tar;float dash=step(.42,fract(s/12.));vec3 lines=vec3(.62,.60,.56)*(mark(abs(x)-mix(${NOW.line.toFixed(2)},4.25,uWet),.10)+(1.-uWet)*mark(abs(x)-${NOW.dash.toFixed(2)},.08)*step(fract(s/9.),.36))+vec3(.34,.22,.05)*mark(mix(abs(x)-.16,x,uWet),.07);A=mix(A,A+lines,min(1.,.5+.5*midd));
float film=smoothstep(.50,.78,vn(q*vec2(.5,.16)+3.))*uWet;vec3 road=A*(L*warm*2.6+heaven(vec3(0.,.6,-.8))*1.6+vec3(.0015))+L*warm*(.035+film*.11*(.4+g3))+heaven(normalize(reflect(-V,vec3(0.,1.,0.))))*(.05+.22*film)*pow(1.-max(0.,V.y),3.);
road=mix(road,vec3(.105,.108,.115)*tar*1.35+lines*.32,uDay);
float fw=max(length(dFdx(q)),length(dFdy(q))),px1=1.-smoothstep(.25,.8,fw),px2=1.-smoothstep(.08,.26,fw);
// now: grass beside it, the sea a way off
vec2 qa=mat2(.80,.60,-.60,.80)*q,qb=mat2(.34,.94,-.94,.34)*q;
float ny=vn(q*.06+7.),shoreL=-(${NOW.shore.toFixed(1)}+ny*3.6+min(o,30.)*.6),land=smoothstep(shoreL-1.5,shoreL+1.5,q.x);vec3 grass=mix(vec3(.0045,.0065,.0048),vec3(.135,.155,.085),uDay)*(.50+.42*vn(q*vec2(.09,.05)+2.)+.34*vn(q*.45)+.55*(vn(qa*1.7)*.6+vn(qb*2.6)*.4-.5)*px1+.7*(vn(qb*5.5)-.5)*px2*(1.-uHigh))*mix(vec3(1.),vec3(1.16,1.04,.78),smoothstep(.45,.75,vn(q*.21+9.))*uDay)+L*vec3(.10,.115,.06)*(.6+.45*vn(qa*1.3)+.35*vn(qb*.7));float surf=smoothstep(.45,.9,vn(vec2(q.x*.5+uT*.25,s*.16))*.6+vn(vec2(q.x*1.7-uT*.4,s*.5))*.5)*exp(-pow((q.x-shoreL+1.6+1.1*sin(uT*.5+s*.05))/1.7,2.));float sand=exp(-pow((q.x-shoreL-2.5)/3.5,2.));grass=mix(grass,mix(vec3(.010,.0095,.008),vec3(.36,.32,.25),uDay),sand*.8);
vec3 side=mix(mix(water,grass,land),water,uWet);vec3 col=mix(side,road,on);col+=uWet*L*warm*.35*exp(-pow((abs(x)-half_)*1.6,2.))*step(.2,uRoad)*(.4+g3);
// the water that comes over the road at last: flat as a hand, from the side, bright as the sky
if(uFlood>0.){float fr=mix(-15.,46.,uFlood)+(vn(vec2(s*.09,uT*.25))-.5)*7.+(vn(vec2(s*.4,uT*.6))-.5)*1.6,fd=fr-q.x,in_=smoothstep(0.,.5,fd);vec3 fn=normalize(vec3((g2-.5)*.10,1.,(g3-.5)*.08));vec3 fl=heaven(normalize(reflect(-V,fn)*vec3(1.,1.,1.)+vec3(0.,.05,0.)))*1.18;fl=mix(fl,col*.8,.34*on*max(0.,V.y))+vec3(.55,.5,.46)*exp(-fd*fd*3.)*in_+vec3(.10)*pow(g3,7.);col=mix(col,fl,in_*.94);}
// two puddles at the bend, with the sky in them
{vec2 c=vec2(abs(x)-${ROAD.two[1].toFixed(2)},(s-${ROAD.two[0].toFixed(1)})*.36);float e=length(c)+(vn(q*1.1+vec2(3.,8.))-.5)*.50+(vn(q*3.1)-.5)*.16,wetR=1.-smoothstep(.95,1.75,e),pd=1.-smoothstep(.93,1.0,e);
vec2 m=vec2(q.x,s*.22)*.55+vec2(uT*.02,0.);float cd=smoothstep(.40,.72,vn(m*1.5)*.6+vn(m*3.7)*.4);vec3 up=heaven(normalize(vec3(-V.x+(vn(q*2.+uT*.7)-.5)*.01,.34+.5*clamp(-c.y,-1.,1.)*.5,-V.z)));up=mix(up*vec3(.72,.90,1.22),vec3(.98,.84,.76),cd*.75)*(1.08);
up*=1.-.55*smoothstep(.80,.93,e);col=mix(col,col*.52,wetR*(1.-uWet)*uDay);col=mix(col,mix(col*.4,up,uDay),pd*(1.-uWet));}
// the two at the bend lie on the water, too: a faint streak toward her
{float k=0.;for(int i=0;i<2;i++){float dx=q.x-uTwoAt.x-(i==0?-1.:1.)*${ROAD.two[1].toFixed(2)},dd=uTwoAt.y-s,dy=max(0.,dd);k+=step(0.,dd)*exp(-abs(dx)/(.55+dy*.022))*exp(-dy*.045)*(.35+1.3*smoothstep(.45,.75,g2*.6+g3*.4));}col+=vec3(1.,.55,.14)*k*uTwo*.30*uWet;}
col+=uHigh*(1.-uDay)*(col*1.3+mix(mix(vec3(.004,.009,.014)*(.6+.9*g1),vec3(.012,.018,.012)*(.5+.9*vn(q*.06+7.)),land),vec3(.0125,.0135,.0165)*(.75+.5*tg)+lines*.055,on)+vec3(.10,.13,.16)*surf*(1.-on)*(1.-uWet));
#ifdef DAWN
if(uDawn>0.){float w=uDawn*uDay,k=(1.-on),sea=k*(1.-land);
// (everything lies in its light: the road pink, the grass warm, and over the sea a street of sparks to where it comes from)
col*=mix(vec3(1.),mix(vec3(1.32,1.02,.74),mix(vec3(1.02,.90,1.06),vec3(1.85,1.08,.98),on),max(on,sea)),w);col+=w*on*vec3(.075,.028,.030)*(.7+.5*tar);
float az=dot(normalize(q),vec2(${SUNAT[0].toFixed(2)},${SUNAT[1].toFixed(2)}));float sp=smoothstep(.60,.86,g2*.62+g3*.50),st=smoothstep(.35,1.,az);
col+=sea*w*(vec3(.16,.070,.055)*(.35+.9*g1)*(.35+.65*st)+vec3(1.15,.44,.13)*sp*(.05+.95*st*st*st)*mix(1.,.55,uHigh)+vec3(.12,.045,.03)*uHigh);
// the tower's long shadow
vec2 sh=vec2(dot(q,-vec2(${SUNAT[0].toFixed(2)},${SUNAT[1].toFixed(2)})),dot(q,vec2(${SUNAT[1].toFixed(2)},${(-SUNAT[0]).toFixed(2)})));col*=1.-.42*w*(1.-uWet)*step(0.,sh.x)*(1.-smoothstep(3.0,3.9+sh.x*.01,abs(sh.y)))*(1.-smoothstep(90.,170.,sh.x));}
#endif
float far=smoothstep(260.,900.,D)*(1.-uHigh);col=mix(col,heaven(normalize(vec3(-V.x,.004,-V.z)))*mix(1.,.94,uDay),far*mix(.9,.8,uDay));gl_FragColor=vec4(col,1.);${END}}` })));

    // ── grass that stands up, where the lens comes near it by day: along the road's edge, below the tower and at the bend ──
    { const n = low ? 2100 : 4200, p = [], h = []; for (let j = 0; j < 6; j++) { const a = j * 1.05 + 0.3, x = Math.cos(a) * 0.10, z = Math.sin(a) * 0.10, l = 0.55 + (j * 7 % 5) * 0.12, w = 0.035; p.push(x - w * Math.sin(a), 0, z + w * Math.cos(a), x + w * Math.sin(a), 0, z - w * Math.cos(a), x * 3.4, l, z * 3.4); h.push(0, 0, 1); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("h", new THREE.Float32BufferAttribute(h, 1)); const m = add(new THREE.InstancedMesh(g, shader({ side: THREE.DoubleSide, vertexShader: "attribute float h;uniform float uT,uFlood;varying float vH,vK;void main(){vH=h;vec4 w=instanceMatrix*vec4(position,1.);vK=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*43758.5);w.x+=h*h*.09*sin(uT*1.7+w.x*.4+w.z*.3);if(uFlood>0.)w.y-=smoothstep(-1.,5.,mix(-15.,46.,uFlood)-w.x)*(w.z<-60.?3.:.40);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying float vH,vK;uniform float uDay,uDawn;void main(){vec3 c=mix(vec3(.050,.066,.034),mix(vec3(.20,.235,.115),vec3(.30,.27,.15),step(.72,vK)),vH)*(.75+.5*vK);c*=mix(vec3(1.),vec3(1.45,.98,.66),uDawn*vH);gl_FragColor=vec4(c*uDay,1.);${END}}` }), n)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new V3(0, 1, 0); let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < n; i++) { if (i % 3 === 2) { const s = 238 + rnd() * 96, x = -14 + rnd() * 62, k = 0.8 + rnd() * 1.1; if (Math.abs(x - mid(s)) / Math.hypot(1, slant(s)) < NOW.half + 0.5) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); continue; } M.compose(new V3(x, 0, -s), Q.setFromAxisAngle(Y, rnd() * TAU), new V3(k, k, k)); m.setMatrixAt(i, M); continue; } const s = i % 3 ? 206 + rnd() * 74 : 13 + rnd() * 60, right = i % 3 === 0 ? rnd() < 0.7 : rnd() < 0.9, d = NOW.half + 0.25 + rnd() ** 2.2 * (right ? 17 : 0.9), k = 0.55 + rnd() * 0.75, sl = slant(s), l = 1 / Math.hypot(1, sl), e = right ? 1 : -1; M.compose(new V3(mid(s) + e * d * l, 0, -s + e * d * sl * l), Q.setFromAxisAngle(Y, rnd() * TAU), new V3(k, k, k)); m.setMatrixAt(i, M); } S_.grass = m; }

    // ── where the road goes: a hill at the bend, and it's behind it ──
    const hill = new THREE.IcosahedronGeometry(1, 3); { const p = hill.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + Math.sin(x * 5 + z * 3) * 0.07 + Math.sin(z * 11 - y * 6) * 0.04; p.setXYZ(i, x * n, Math.max(-0.1, y) * n, z * n); } hill.computeVertexNormals(); }
    const hills = [[74, 268, 46, 17, 30], [150, 330, 80, 24, 60], [250, 420, 130, 26, 90]].map(([x, s, a, h, b]) => { const m = add(new THREE.Mesh(hill, shader({ vertexShader: "varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*(normal/vec3(1.,1.,1.)));vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec3 vN,vW;uniform float uDay,uWet,uPale,uT;
${NOISE}${LIGHT}${SKY}
void main(){float n=vn(vW.xz*.5)*.6+vn(vW.xz*1.9)*.4;vec3 c=mix(vec3(.0030,.0042,.0044),vec3(.095,.115,.075),uDay)*(.55+.8*n)*(.7+.5*max(0.,normalize(vN).y))+lying(vW.xz)*vec3(.10,.115,.07)*n;
#ifdef DAWN
c*=mix(vec3(1.),vec3(1.5,.98,.82),uDawn*uDay);
#endif
float far=smoothstep(280.,800.,length(vW));gl_FragColor=vec4(mix(c,heaven(vec3(0.,.01,-1.)),far*.7),1.);${END}}` }))); m.position.set(x, -1, -s); m.scale.set(a, h, b); return m; });

    // ── the light in the air: a long blade from over one's head down to the bend ──
    const N = 40, bp = [], bk = [], bi = []; for (let i = 0; i <= N; i++) { const k = i / N, r = 0.4 + (k ** 1.7) * 262; for (const e of [-1, 0, 1]) { bp.push(e, k, r); bk.push(e); } } for (let i = 0; i < N; i++) for (const c of [0, 1]) { const a = i * 3 + c; bi.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi);
    const blade = add(new THREE.Mesh(bg, shader({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `uniform float uTh;varying float e,r;varying vec3 vW;void main(){e=position.x;r=position.z;float w=.34+(4.7+r*.021)*r/262.;vec3 p=vec3(position.x*w,mix(${(ROAD.eye + 1.1).toFixed(1)},.5,r/262.),-r);float c=cos(uTh),s=sin(uTh);vW=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `varying float e,r;varying vec3 vW;uniform float uBeam,uDay,uWet,uT;
${NOISE}
void main(){float m=vn(vec2(vW.x*.12+uT*1.6,r*.05-uT*.9))*.5+.6;float a=exp(-e*e*3.4)*(1.-smoothstep(.72,1.,abs(e)))*uBeam*(1.-uDay*.93)*(.030+.075*uWet)*m*(.25+.75*exp(-r*.012))*smoothstep(.6,5.,r);gl_FragColor=vec4(vec3(1.,.94,.8)*a,1.);${END}}` }))); blade.renderOrder = 6;

    // ── rain: it's there where the light is ──
    const rain = rainOf(add, shader, low, `${LIGHT}float lightAt(vec3 p){float r=length(p.xz);return lying(p.xz)*step(p.y,${(ROAD.eye + 1).toFixed(1)}*(1.-r/280.))*.8+(length(p-vec3(0.,${ROAD.eye.toFixed(1)},0.))<9.?.10:0.);}`); rain.visible = false;

    // ── the string (holdcars.js): along the road, round the bend and away ──
    const string = makeCars(add, shader, { max: 44, light: LIGHT, big: 1.75, where(c, at, dir) { const h = slant(c.s), q = 1 / Math.hypot(1, h); dir.set(h * q, 0, -q); at.set(mid(c.s) + (c.off || 0) * q, 0, -c.s); return c.s <= ROAD.bend + 58; } }), cars = list => { const w = ROAD.two[1], { x, y: z } = U.uTwoAt.value, k = U.uTwo.value; string(list, [[mid(z) + x - w, 0.1, -z, k], [mid(z) + x + w, 0.1, -z, k]]); };          /* (uTwoAt: where the two are; they stand at the bend. In chapter 6 they move: soup.js) */
    const _day = new THREE.Color("#e6e4e0"), _sun = new THREE.Color("#ff9a52"), _rose = new THREE.Color("#ffbfae"), _low = new THREE.Color("#5a3d4c"), M = new THREE.Matrix4(), at = new V3();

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
    // (none in the two puddles: they'd hide them)
    let gold = null; function lay(pts) { if (gold) { gold.dispose(); gold = null; } if (!pts || !pts.length) return; const [z, w] = ROAD.two; gold = new Gold(pts.length, where); for (const p of pts) if (Math.abs(p.u + ROAD.from - z) > 3.4 || Math.abs(Math.abs(p.v) - w) > 1.7) gold.add(p.u, p.v, true); scene.add(gold.obj); }
    // a stool, and tea on it (`tea`: it's there in the morning)
    const tea = new THREE.Group(); tea.position.set(-0.17, 1.52, -1.16); tea.visible = false; room.add(tea); add(P.cyl(0.17, 0.17, 0.028, "#7d5836", 0, -0.014, 0, 26), tea); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.4, l = P.cyl(0.014, 0.018, 0.9, "#5f4128", Math.cos(a) * 0.13, -0.46, Math.sin(a) * 0.13, 8); add(l, tea); }
    add(P.cyl(0.036, 0.031, 0.082, new THREE.MeshStandardMaterial({ color: "#a8501a", emissive: "#6b2b08", emissiveIntensity: 0.55, roughness: 0.15 }), 0.02, 0.046, 0, 20), tea); add(P.cyl(0.040, 0.035, 0.108, new THREE.MeshStandardMaterial({ color: "#eef4f6", roughness: 0.08, transparent: true, opacity: 0.22, depthWrite: false }), 0.02, 0.060, 0, 20), tea); add(P.cyl(0.062, 0.058, 0.007, "#e9e2d2", 0.02, 0.004, 0, 24), tea);
    const steam = add(new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.36), shader({ transparent: true, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv;vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.);m.x+=position.x;gl_Position=projectionMatrix*m;}", fragmentShader: `varying vec2 v;uniform float uT;
${NOISE}
void main(){float x=(v.x-.5)*2.+(vn(vec2(v.y*3.-uT*.5,3.))-.5)*1.3*v.y;float a=exp(-x*x*(16.-9.*v.y))*smoothstep(0.,.12,v.y)*(1.-smoothstep(.35,1.,v.y))*(.45+.8*vn(vec2(v.x*3.,v.y*4.-uT*.9)));gl_FragColor=vec4(vec3(.95,.96,1.),a*.55);${END}}` })), tea); steam.position.set(0.02, 0.29, 0); steam.renderOrder = 7;
    const S = {
        tea, lay, shader, get gold() { return gold; }, set, U, room, tiller, near, fill, cars, rain, hills, brass, iron, add,
        update(dt, t) {
            const c = set.camera, h = innerHeight * Math.min(2, devicePixelRatio || 1); if (gold) { gold.tick(dt); gold.day(U.uDay.value); gold.beam(U.uTh.value - PI / 2, U.uBeam.value * (1 - U.uDay.value) * 0.5, [0, 0]); } U.uT.value = t; S_.grass.visible = U.uDay.value > 0.05 && U.uWet.value < 0.5; U.uWider.value = 1 + 0.5 * (1 - U.uWet.value); U.uCam.value.copy(c.position); U.uFall.value.addScaledVector(U.uWind.value, dt); U.uPx.value = h / (2 * Math.tan(c.fov * PI / 360)); U.uMin.value = Math.max(1.6, h / 420); tiller.rotation.y = -U.uTh.value;
            const d = U.uDay.value, b = U.uBeam.value; near.intensity = 5 * b * (1 - d * 0.75) + 0.25; fill.intensity = 0.35 + d * 2.2; fill.color.set("#8fa6d8").lerp(_day, d); set.hemi.color.set("#6f86b8").lerp(_day, d); set.hemi.intensity = 0.16 + d * 1.15;
            if (U.uDawn.value > 0) { const w = U.uDawn.value * d; set.hemi.color.lerp(_rose, w * 0.75); set.hemi.groundColor.set("#10131c").lerp(_low, w * 0.6); fill.color.lerp(_sun, w * 0.7); set.sun.color.copy(_sun); set.sun.intensity = 2.6 * w; set.sun.position.copy(U.uSun.value).setY(Math.max(0.12, U.uSun.value.y)).multiplyScalar(80); }
        },
        dispose() { lay(null); set.dispose(); },
    };
    return S;
}
export { ease, cl };
