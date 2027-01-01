// features/fivemin/frontlamps.js — HER HEADLIGHTS FROM NEAR BY (chapter 6, the opening of the ring: opening.js stands the lens before her front wheel; and after it, sealine.js: the drive-in, the soup). On the road a headlight is two little eggs half sunk into the nose, white all over: behind her, or at ten metres, that's a light.
// At two metres it's a hole in the picture. So here they are lamps: a dark rim that comes out of the nose, glass with its ribs, bright in the middle and warm toward the edge, and a glow round it that fades out. Made from the eggs themselves (where they are, how large), so every car of hers has them in the right place. One draw.
import * as THREE from "three";
import { END } from "./storm.js";
const EGG = /^Headlight/, N = 28;
/** r of the glass · rim: how much wider the ring round it · deep: how far back into the nose it reaches · out: how far before the eggs · glow: how far that goes, times r · most: never further before the eggs than this */
const L = { rim: 1.20, deep: 0.17, out: 0.012, glow: 3.3, most: 0.3 };
/** body: her car (a clone, its materials may be shared: the eggs are only taken out of the picture here). Gives back the lamps, hung into it; null where the nose has something else (not two eggs). */
export function frontLamps(body) {
    body.updateMatrixWorld(true); const inv = body.matrixWorld.clone().invert(), eggs = [], box = [new THREE.Box3(), new THREE.Box3()], p = new THREE.Vector3(), M = new THREE.Matrix4();
    body.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !EGG.test(o.material.name || "")) return; eggs.push(o); M.multiplyMatrices(inv, o.matrixWorld); const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(M); box[p.x < 0 ? 0 : 1].expandByPoint(p); } });
    if (!eggs.length || box.some(b => b.isEmpty() || Math.abs((b.max.x - b.min.x) / (b.max.y - b.min.y) - 1) > 0.5 || b.max.x - b.min.x > 0.4)) return null;
    const P = [], U = [], K = [], I = [];
    // how far out the nose is, there where the rim will be: a lamp stands clear of it, all round (on a slanted nose that's a short tube, as on the old ones with their eyes on the fenders)
    const ray = new THREE.Raycaster(), hull = [], d = new THREE.Vector3(0, 0, -1).transformDirection(body.matrixWorld), h = new THREE.Vector3(); body.traverse(o => { if (o.isMesh && o.visible && !o.isSkinnedMesh && !eggs.includes(o) && /^(Body|Chrome|DarkTrim)/.test([].concat(o.material)[0].name || "")) hull.push(o); });
    const nose = (x, y, r, z) => { let far = z; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ray.set(h.set(x + Math.cos(a) * r, y + Math.sin(a) * r, z + 1).applyMatrix4(body.matrixWorld), d); const q = ray.intersectObjects(hull, false)[0]; if (q) far = Math.max(far, h.copy(q.point).applyMatrix4(inv).z); } return Math.min(far, z + L.most); };
    for (const b of box) {
        const x = (b.min.x + b.max.x) / 2, y = (b.min.y + b.max.y) / 2, r = Math.min(b.max.x - b.min.x, b.max.y - b.min.y) / 2, at = nose(x, y, r * L.rim, b.max.z), z = at + L.out, deep = L.deep + at - b.max.z;
        // kind: 0 the glow (flat, a hair behind the glass) · 1 the glass (a shallow dome) · 2 the rim, and the ring back into the nose
        const ring = (kind, r0, z0, r1, z1) => { const o = P.length / 3; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push(x + c * r0, y + s * r0, z + z0, x + c * r1, y + s * r1, z + z1); U.push(c * r0 / r, s * r0 / r, c * r1 / r, s * r1 / r); K.push(kind, kind); if (i < N) { const q = o + i * 2; I.push(q, q + 1, q + 3, q, q + 3, q + 2); } } };
        ring(0, r * L.rim, -0.004, r * L.glow, -0.004); ring(2, r * L.rim, -0.004, r * L.rim, -deep); ring(2, r, 0.006, r * L.rim, -0.004); ring(1, 0, 0.022, r * 0.6, 0.017); ring(1, r * 0.6, 0.017, r * 1.01, 0.007);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("kind", new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uOn: { value: 1 } }, fog: false, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: "attribute float kind;varying vec2 v;varying float k;varying vec3 e;void main(){v=uv;k=kind;vec4 q=modelViewMatrix*vec4(position,1.);e=normalize((vec4(q.xyz,0.)*modelViewMatrix).xyz);gl_Position=projectionMatrix*q;}",
        fragmentShader: `uniform float uOn;varying vec2 v;varying float k;varying vec3 e;void main(){float r=length(v);vec3 c;float a=1.;
if(k<.5){float q=clamp((r-${L.rim.toFixed(2)})/${(L.glow - L.rim).toFixed(2)},0.,1.);c=vec3(1.,.56,.24)*(.36*exp(-q*6.)+.07*exp(-q*2.))*(1.-smoothstep(.55,1.,q))*uOn;a=0.;}
else if(k<1.5){vec2 h=v+e.xy*.35;float d=dot(h,h),rib=.5+.5*cos(v.x*26.);c=mix(vec3(.50,.27,.10),vec3(1.,.74,.42),exp(-d*2.2));c+=vec3(1.,.93,.78)*exp(-d*9.)*.9;c*=(.86+.14*rib)*mix(.06,1.,uOn);c*=1.-.45*smoothstep(.80,1.,r);c+=vec3(.20,.24,.30)*smoothstep(.10,.0,abs(length(v-vec2(-.28,.34))-.20))*step(.2,v.y)*.5;}
else{float up=v.y/max(r,.001);c=mix(vec3(.030,.026,.030),vec3(.20,.17,.15),smoothstep(.1,1.,up));c+=vec3(.55,.34,.16)*smoothstep(1.10,1.0,r)*uOn;}
gl_FragColor=vec4(c,a);${END}}` }));
    m.name = "frontlamps"; m.renderOrder = 7; for (const o of eggs) o.visible = false; body.add(m); return m;
}
