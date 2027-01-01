// features/fivemin/townlights.js — 6.10, THE TOWN PUTS ITS LIGHTS ON: from over Bubbe's street straight up, and the light goes out from her kitchen in a ring, house by house, window by window, down to the water.
// A set of its own, not the town one drives in: houses, trees, ground, water and sky are one draw each, their windows are painted by the shader. Nothing is loaded, everything is made while the door is still open (comein.js), and it's the same for every tablet.
//   const T = makeTown({ went }) · T.go(up, top, down) → the seconds it takes · once a frame T.tick(dt) · T.lit(d): since when it's light d metres from the kitchen (s) · T.free()
// Metres. The street runs along +z, down to the water, as in comein.js; the kitchen window is at 0,0.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import * as P from "./props.js";
import { NOISE, END } from "./storm.js";

/** street: from one to the next · house: along the street · front: from the middle of the street to a house · deep: a house · shore: where the sand begins · tower: the lighthouse */
export const TOWN = { street: 64, house: 12.8, front: 11.5, deep: 11, block: 16, shore: 640, sea: 700, tower: [-92, 735], wheel: [118, 668] };
/** The ring: d metres away it's light after ln(1 + d / near) / fast seconds. */
export const RING = { near: 13, fast: 0.52, first: 1.0 };
const V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k, rnd = i => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };
const WHEN = `float when(float d){return ${RING.first.toFixed(2)}+log(1.+max(d-9.,0.)/${RING.near.toFixed(1)})/${RING.fast.toFixed(2)};}\n`;
/** Where it's looked at from, upright and sideways: [from, to, how wide]. low: over the roofs of the street · high: all of it · back: down again */
const VIEW = {
    low: [[[0.6, 9.5, 2], [3.4, 2.6, 34], 58], [[0.6, 8.2, 0], [2.6, 3.2, 34], 42]],
    high: [[[4, 118, -96], [4, 0, 172], 60], [[4, 104, -92], [6, 0, 190], 44]],
    back: [[[0.4, 7.5, 8], [-0.4, 1.6, 40], 58], [[0.4, 6.4, 8], [-0.4, 1.8, 40], 42]],
};

export function makeTown({ went = "lulu" } = {}) {
    const set = makeSet({ light: "night", shadows: false }), sc = set.scene, U = { uT: { value: -9 }, uClock: { value: 0 }, uShore: { value: TOWN.shore } }, own = o => { o.traverse(m => { if (m.isMesh || m.isPoints) set.own(m.geometry, ...[].concat(m.material)); }); sc.add(o); return o; };
    sc.userData.vignette = false; set.camera.near = 0.5; set.camera.far = 5200; sc.background = new THREE.Color("#0b1533");
    const shader = (vert, frag, o = {}) => new THREE.ShaderMaterial({ uniforms: U, defines: { OCT: 3 }, fog: false, vertexShader: vert, fragmentShader: NOISE + WHEN + frag, ...o });

    // the sky: night still, and far out over the water a first pale line
    own(new THREE.Mesh(new THREE.SphereGeometry(4800, 24, 16), shader("varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        `varying vec3 vP;void main(){vec3 d=normalize(vP);float up=max(d.y,0.);vec3 c=mix(vec3(.060,.092,.205),vec3(.008,.018,.066),smoothstep(0.,.40,up));c+=vec3(.150,.082,.050)*exp(-up*24.)*smoothstep(.2,1.,d.z);vec2 q=vec2(atan(d.x,d.z)*90.,d.y*90.),i=floor(q);float s=step(.985,h1(i))*smoothstep(.32,.0,length(fract(q)-.5));c+=s*.45*smoothstep(.12,.4,up);gl_FragColor=vec4(c,1.);${END}}`, { side: THREE.BackSide, depthWrite: false })));

    // the ground: streets, avenues, yards; the lamps along the kerbs; where the light has been, the wet street is gold. Then sand
    const S = TOWN.street, AV = TOWN.block * TOWN.house + 18;
    own(new THREE.Mesh(new THREE.PlaneGeometry(2400, TOWN.shore + 400, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, (TOWN.shore - 400) / 2 + 30), shader("varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}",
        `varying vec3 vW;uniform float uT,uShore;void main(){vec2 p=vW.xz;float sx=mod(p.x+${(S / 2).toFixed(1)},${S.toFixed(1)})-${(S / 2).toFixed(1)},sz=mod(p.y+30.,${AV.toFixed(1)})-9.,ax=abs(sx),az=abs(sz);
float road=max(1.-smoothstep(4.0,4.4,ax),1.-smoothstep(5.8,6.2,az)),walk=max(1.-smoothstep(6.4,6.7,ax),1.-smoothstep(8.2,8.6,az))*(1.-road),n=fbm(p*.11),age=uT-when(length(p)),on=smoothstep(0.,.9,age),front=exp(-age*age*2.2)*smoothstep(-.15,.45,age);
vec3 yard=mix(vec3(.006,.015,.017),vec3(.013,.024,.021),n),c=mix(yard,vec3(.012,.019,.041)*(.7+.7*n),road);c=mix(c,vec3(.024,.031,.052),walk);
float lz=mod(p.y+13.,26.)-13.,side=ax-5.2,pool=exp(-(side*side*.050+lz*lz*.030)),far=smoothstep(60.,420.,length(p-cameraPosition.xz)+cameraPosition.y);pool=mix(pool,.34,far*.8);
vec3 gold=vec3(1.,.47,.125);float wet=.55+.9*smoothstep(.35,.75,fbm(p*vec2(.35,.09)+3.));c+=gold*on*(road*(.045+.62*pool*wet)+walk*(.05+.55*pool)+(1.-road-walk*.9)*(.020+.050*exp(-max(ax-6.,0.)*.12)));c+=gold*front*.14*(road+.4);
float sand=smoothstep(uShore-4.,uShore+4.,p.y);c=mix(c,vec3(.050,.052,.070)+gold*on*.16*exp(-(p.y-uShore)*.05),sand);gl_FragColor=vec4(c,1.);${END}}`)));

    // houses: a box with a roof on it, one after another; every window is somebody's
    const rows = [], put = (x, z, w, h, d, turned, tint, flat, id) => rows.push([x, z, w, h, d, turned, tint, flat, id]), TINT = ["#e9dcc4", "#c98a6c", "#cdd6d8", "#d9b48c", "#b87a62", "#d2c4ae"];
    let i = 0; for (let s = -9; s <= 9; s++) for (const side of [-1, 1]) for (let b = -1; b < 4; b++) for (let k = 0; k < TOWN.block; k++) {
        i++; const x = s * S + side * (TOWN.front + TOWN.deep / 2), z = b * AV + 0.5 + (k + 0.5) * TOWN.house, hers = s === 0 && side < 0 && b === 0 && k === 0; if (z > TOWN.shore - 14 || Math.abs(x) > 96 + (z + 90) * 0.95) continue;
        const end = k === 0 || k === TOWN.block - 1, r = rnd(i), tall = end && !hers && s !== 0 && rnd(i + 0.3) > 0.45; put(x + (tall || hers ? 0 : -side * rnd(i + 0.1) * 1.4), z, tall ? 12.6 : hers ? 10.4 : 8.2 + rnd(i + 0.5) * 2.4, hers ? 3.6 : tall ? 15 + Math.floor(r * 4) * 3 : 3.9 + Math.floor(r * 2.9) * 1.4, TOWN.deep + (tall ? 3 : rnd(i + 0.2) * 3 - 1.5), hers || rnd(i + 0.9) > 0.45 ? 1 : 0, hers ? "#e8cf7d" : TINT[Math.floor(rnd(i + 0.7) * 6)], !hers && (tall || r > 0.86), hers ? -1 : i);
    }
    const g = (() => { const b = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0).toNonIndexed(), A = [...b.attributes.position.array], M = [...b.attributes.normal.array], K = new Array(A.length / 3).fill(0), tri = (a, c, d, n, k) => { A.push(...a, ...c, ...d); M.push(...n, ...n, ...n); K.push(k, k, k); }, e = 0.54, y = 1, r = [[0, 2, -e], [0, 2, e]], n1 = [0.6, 0.8, 0], n2 = [-0.6, 0.8, 0];
        tri([e, y, -e], r[0], [e, y, e], n1, 1); tri([e, y, e], r[0], r[1], n1, 1); tri([-e, y, -e], [-e, y, e], r[0], n2, 1); tri([-e, y, e], r[1], r[0], n2, 1); tri([-e, y, e], [e, y, e], r[1], [0, 0, 1], 2); tri([e, y, -e], [-e, y, -e], r[0], [0, 0, -1], 2); b.dispose();
        const q = new THREE.InstancedBufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(A, 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute(M, 3)); q.setAttribute("aRoof", new THREE.Float32BufferAttribute(K, 1)); q.instanceCount = rows.length; return q; })(), at = new Float32Array(rows.length * 4), size = new Float32Array(rows.length * 4), tint = new Float32Array(rows.length * 3), _c = new THREE.Color();
    rows.forEach(([x, z, w, h, d, turned, t, flat, id], k) => { at.set([x, z, flat ? 0 : turned, id], k * 4); size.set([d, h, w, flat ? 0.04 : 2.4 + rnd(k) * 1.5], k * 4); _c.set(t).toArray(tint, k * 3); }); g.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute("aSize", new THREE.InstancedBufferAttribute(size, 4)); g.setAttribute("aTint", new THREE.InstancedBufferAttribute(tint, 3));
    const homes = own(new THREE.Mesh(g, shader(`attribute float aRoof;attribute vec4 aAt,aSize;attribute vec3 aTint;varying vec3 vL,vN,vW;flat varying vec3 vT;flat varying vec4 vI;varying float vR;void main(){vec3 p=position;float up=min(p.y,1.)*aSize.y+max(p.y-1.,0.)*aSize.w;vL=vec3(p.x*aSize.x,up,p.z*aSize.z);vN=normal;if(aAt.z>.5){vL=vec3(p.z*aSize.x,up,-p.x*aSize.z);vN=vec3(normal.z,normal.y,-normal.x);}vT=aTint;vR=aRoof;vI=vec4(aAt.w,aSize.xyz);vW=vec3(aAt.x+vL.x,up,aAt.y+vL.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
        `varying vec3 vL,vN,vW;flat varying vec3 vT;flat varying vec4 vI;varying float vR;uniform float uT;void main(){float age=vI.x<0.?9.:uT-when(length(vW.xz)),on=smoothstep(0.,1.1,age),wall=1.-step(.5,vR);vec3 L=normalize(vec3(-.4,.7,-.5));float lit=.55+.45*max(dot(vN,L),0.);
float k=h1(vec2(vI.x*.73,4.));vec3 tile=vI.x<0.?vec3(.008,.036,.020):k<.4?vec3(.017,.023,.046):k<.7?vec3(.036,.020,.024):vec3(.012,.031,.032);vec3 base=mix(vT*vec3(.030,.043,.088),tile,step(.5,vR)*(1.-step(1.5,vR)))*lit;vec3 gold=vec3(1.,.50,.15);base+=vT*gold*on*wall*.26*exp(-vL.y*.34)+gold*on*.010;
vec2 q=vec2(abs(vN.x)>.5?vL.z:vL.x,vL.y);float wide=abs(vN.x)>.5?vI.w:vI.y,nx=floor(wide/2.9),cw=wide/nx;vec2 cell=vec2(q.x/cw+nx*.5,(q.y-.5)/3.),id=floor(cell),f=fract(cell)-vec2(.5,.52);float up=step(0.,cell.y)*step(id.y*3.+3.0,vI.z+.6);
vec2 a=fwidth(q)*.75+.02,e=vec2(cw,3.)*abs(f);float pane=(1.-smoothstep(.62-a.x*.5,.62+a.x*.5,e.x))*(1.-smoothstep(.78-a.y*.5,.78+a.y*.5,e.y)),bar=1.-.55*smoothstep(.10,.05,min(e.x,abs(e.y-.1)))*(1.-smoothstep(.02,.10,a.x));
float r=h1(id+vI.x*.37+floor(vN.x*3.+vN.z*7.+.5)),mine=smoothstep(0.,.10,age-r*1.5)*step(r,.80),pop=exp(-pow(max(age-r*1.5,0.),2.)*9.)*step(r*1.5,age);
vec3 warm=mix(vec3(1.,.42,.095),vec3(1.,.66,.30),h1(id*1.7+vI.x)),glass=mix(vec3(.007,.013,.032),warm*(1.15+.7*pop+.35*smoothstep(80.,500.,length(vW-cameraPosition))),mine);vec3 c=mix(base,glass*bar,pane*up*wall);gl_FragColor=vec4(c,1.);${END}}`))); homes.frustumCulled = false; homes.name = "smTownHomes";

    // trees along the kerbs: dark, and gold from below where a lamp is on
    const T = [], tg = new THREE.IcosahedronGeometry(1, 1); { const p = tg.attributes.position, v = new V3(); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const q = 0.84 + 0.30 * rnd(Math.round(v.x * 9) + Math.round(v.y * 9) * 31 + Math.round(v.z * 9) * 97); p.setXYZ(k, v.x * q, v.y * q, v.z * q); } tg.computeVertexNormals(); } for (let s = -7; s <= 7; s++) for (const side of [-1, 1]) for (let k = 0; k < 26; k++) { const z = -40 + k * 25.6 + rnd(s * 40 + k + side) * 9, x = s * S + side * 7.6; if (z < TOWN.shore - 20 && Math.abs(x) < 70 + (z + 90) * 0.8 && !(s === 0 && z > -30 && z < 26)) T.push([x, z, 2.1 + rnd(k * 7 + s) * 1.3]); }
    const trees = own(new THREE.InstancedMesh(tg, shader("varying vec3 vW,vN;varying float vY;void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vY=position.y;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}", `varying vec3 vW,vN;varying float vY;uniform float uT;void main(){float on=smoothstep(0.,1.,uT-when(length(vW.xz)));vec3 c=vec3(.007,.017,.020)*(.6+.8*max(vN.y,0.))+vec3(.42,.25,.05)*on*(.05+.42*smoothstep(.4,-.9,vY)*(.6+.4*abs(vN.x)));gl_FragColor=vec4(c,1.);${END}}`), T.length)); { const m = new THREE.Matrix4(); T.forEach(([x, z, r], k) => trees.setMatrixAt(k, m.makeScale(r, r * 1.15, r).setPosition(x, 3.4 + r * 0.7, z))); trees.frustumCulled = false; }

    // the water, quite still: the town lies in it, long and thin
    own(new THREE.Mesh(new THREE.PlaneGeometry(9000, 4200, 1, 1).rotateX(-Math.PI / 2).translate(0, -0.3, TOWN.sea + 2100), shader("varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}",
        `varying vec3 vW;uniform float uT,uClock;void main(){vec2 p=vW.xz;float d=length(p-cameraPosition.xz),off=p.y-${TOWN.sea.toFixed(1)},ang=(p.x-cameraPosition.x)/max(p.y-cameraPosition.z,1.);vec3 c=mix(vec3(.009,.021,.056),vec3(.085,.105,.205),pow(smoothstep(300.,4200.,d),.9));
float on=smoothstep(0.,2.4,uT-when(length(vec2(p.x*.6,${TOWN.sea.toFixed(1)})))),s=vn(vec2(ang*46.,3.))*.62+vn(vec2(ang*120.,9.))*.42,rip=.72+.28*sin(off*.35+vn(vec2(p.x*.05,off*.1+uClock*.12))*6.);c+=vec3(1.,.47,.14)*on*pow(s,1.8)*rip*exp(-off*.0075)*.62;
float edge=exp(-abs(off-3.-1.5*sin(p.x*.02+uClock*.3))*.35);c+=vec3(.09,.11,.15)*edge*(.4+.6*on);gl_FragColor=vec4(c,1.);${END}}`)));

    // the lighthouse. She drove: its light comes round, once. She didn't: a small lamp hangs in it
    const tower = new THREE.Group(); { const L = []; for (let k = 0; k < 8; k++) { const r = y => 3.3 - y * 0.055; L.push([new THREE.CylinderGeometry(r((k + 1) * 3), r(k * 3), 3, 12).translate(0, k * 3 + 1.5, 0), k % 2 ? "#e9e5da" : "#a92f27"]); } L.push([new THREE.ConeGeometry(2.7, 2, 12).translate(0, 28.8, 0), "#6e211b"], [new THREE.CylinderGeometry(9, 14, 2.4, 12).translate(0, -0.4, 0), "#4a4a4c"]); tower.add(P.fuse(L, { roughness: 0.9 })); tower.position.set(TOWN.tower[0], 0, TOWN.tower[1]); tower.scale.setScalar(1.5); own(tower); }
    const soft = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.16, "rgba(255,255,255,.75)"); q.addColorStop(0.45, "rgba(255,255,255,.18)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return set.own(new THREE.CanvasTexture(c)); })();
    const star = new THREE.Sprite(set.own(new THREE.SpriteMaterial({ map: soft, color: went === "lulu" ? "#ffe9b8" : "#ffc46a", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }))); star.position.set(TOWN.tower[0], 39.5, TOWN.tower[1]); star.scale.setScalar(went === "lulu" ? 34 : 15); sc.add(star);
    const ray = own(new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;uniform float uK;void main(){float w=mix(.10,1.,v.y),x=abs(v.x-.5)*2./w;gl_FragColor=vec4(vec3(1.,.90,.66)*uK*max(0.,1.-x*x)*pow(1.-v.y,1.4),1.);}" }))); ray.position.copy(star.position); ray.scale.set(120, 1, 620); ray.visible = went === "lulu";

    // and at the very edge, last of all, a big wheel
    const wn = 40, wp = new Float32Array((wn + 24) * 3); for (let k = 0; k < wn; k++) { const a = k / wn * Math.PI * 2; wp.set([Math.cos(a) * 23, Math.sin(a) * 23, 0], k * 3); } for (let k = 0; k < 24; k++) { const a = (k % 8) / 8 * Math.PI * 2, r = 6 + Math.floor(k / 8) * 5.6; wp.set([Math.cos(a) * r, Math.sin(a) * r, 0], (wn + k) * 3); }
    const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.BufferAttribute(wp, 3)); const wheel = new THREE.Group(), pts = (size, color, k) => { const m = new THREE.Points(wg, new THREE.PointsMaterial({ map: soft, size, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.userData.k = k; wheel.add(m); }; pts(26, "#ff7a18", 0.75); pts(11, "#ffd08a", 1); wheel.position.set(TOWN.wheel[0], 27 * 1.5, TOWN.wheel[1]); wheel.scale.setScalar(1.5); own(wheel);

    // whoever sits at the kerb, very small: two people, and between them something that shines
    { const L = [], ball = (r, y, z, c, sy = 1) => L.push([new THREE.SphereGeometry(r, 10, 8).scale(1, sy, 1).translate(0, y, z), c]); ball(0.24, 0.42, -1.0, "#c98a2a", 1.5); ball(0.21, 0.92, -1.0, "#5a3218"); ball(0.23, 0.40, 0.95, "#1a1c25", 1.5); ball(0.18, 0.86, 0.95, "#c9c4bd"); L.push([new THREE.BoxGeometry(0.50, 0.42, 0.85).translate(0.6, 0.72, 0), "#ffb83a"], [new THREE.BoxGeometry(0.06, 0.5, 0.7).translate(0.6, 0.28, 0), "#6d7078"]); const m = P.fuse(L, { roughness: 0.8, emissive: "#ffb060", emissiveIntensity: 0.05 }); m.position.set(-3.0, 0, 6.4); own(m); }

    const v = { f: new V3(), l: new V3() }, M = {
        set, U, tower, ray, wheel, t: 0, on: false, k: 0, homes: rows.length, trees: T.length, lit: d => RING.first + Math.log(1 + Math.max(d - 9, 0) / RING.near) / RING.fast,
        /** up: so long till it's high · top: so long up there · down: so long to come back. Before that, `first` seconds low down. */
        go(up = 7.6, top = 2.2, down = 2.6, first = 2.2) { Object.assign(M, { on: true, t: 0, up, top, down, first }); M.tick(0); set.show(); return first + up + top + down; },
        tick(dt) {
            if (!M.on) return; M.t += dt; U.uT.value = M.t; U.uClock.value = M.t; const cam = set.camera, w = +!(cam.aspect < 1), t = M.t - M.first, a = ease(t / (M.up + M.top)), down = ease((t - M.up - M.top) / M.down); M.k = a * (1 - down);
            const [A, B, C] = [VIEW.low[w], VIEW.high[w], VIEW.back[w]], mix = (p, q, k, o, i) => o.set(...p[i].map((x, j) => i === 0 && j === 1 ? x * (q[i][1] / x) ** k : lerp(x, q[i][j], k)));      // (height by its own measure: slow over the roofs, then away)
            if (down > 0) { mix(B, C, down, v.f, 0); mix(B, C, down, v.l, 1); cam.fov = lerp(B[2], C[2], down); } else { mix(A, B, a, v.f, 0); mix(A, B, a, v.l, 1); cam.fov = lerp(A[2], B[2], a); }
            cam.position.copy(v.f); cam.position.x += Math.sin(M.t * 0.5) * 0.02 * v.f.y * 0.1; cam.lookAt(v.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
            const far = M.t - M.lit(690) - 0.7; for (const q of wheel.children) q.material.opacity = cl(far * 2.2) * q.userData.k; wheel.rotation.z = Math.max(0, far) * 0.16; if (went === "lulu") { const r = (M.t - M.first - M.up * 0.5) / 4.9; ray.material.uniforms.uK.value = 0.9 * cl(r * 6) * cl((1 - r) * 6); ray.rotation.y = -0.4 + cl(r) * Math.PI * 2; star.material.opacity = 0.75 + 0.25 * cl(r * 6); }
        },
        free() { M.on = false; set.dispose(); trees.dispose(); },
    }; M.tick(0); return M;
}
