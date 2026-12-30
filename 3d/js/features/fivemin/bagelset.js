// features/fivemin/bagelset.js — THE WORLD'S LARGEST BAGEL, AT SEA (chapter 6; bagel.js plays with it): the one from the side of the highway (landmarks/build.js), as big, only one gets closer to it here. It stands upright, its lower edge under water; in the hole there's a seat.
//   const B = bagel(low); B.obj (its middle on the road, looking +z) · B.seat: whoever sits there goes in here · B.lit = 0…1 · B.chain(k): it's round the dough · B.water(U): the same once more, in the water
//   crumbs(low): as big as pillows. .burst(from, to) they come off it · .tick(dt, me): they swim, and a car pushes them aside · rings(): what a foot leaves on the water
import * as THREE from "three";
import { END, NOISE } from "./storm.js";
import * as P from "./props.js";
const V3 = THREE.Vector3, PI = Math.PI, sin = Math.sin, cos = Math.cos, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, h2 = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
/** R: from its middle to the middle of the dough, r: how thick that is (half), flat: a little flatter than round · y: how high its middle is · seat: how far in front of the middle of the dough he sits */
export const BAGEL = { R: 4.6, r: 1.9, flat: 0.92, y: 6.2, seat: 0.98 };
/** The top of the lower edge of the hole, z in front of the middle. */
const dough = z => BAGEL.y - BAGEL.R + BAGEL.r * Math.sqrt(Math.max(0, 1 - (z / BAGEL.r / BAGEL.flat) ** 2));

/** Everything that's round and shines on in the water: upside down, broken by the waves, where the water is (a hair nearer, and not in front of a car that's in between). */
export const WATER = `vec3 _w=(modelMatrix*vec4(position,1.)).xyz;_w.y=min(-_w.y,-.02);vW=_w;gl_Position=projectionMatrix*viewMatrix*vec4(_w,1.);{float t=uCam.y/(uCam.y-_w.y);vec4 q=projectionMatrix*viewMatrix*vec4(uCam+(_w-uCam)*t*.97,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`;
/** Where on the water one looks at that. */
export const HIT = "vec3 hit(){return uCam+(vW-uCam)*uCam.y/(uCam.y-vW.y);}";

export function bagel(low) {
    const { R, r, flat, y } = BAGEL, n = low ? 40 : 64, m = low ? 16 : 26, g = new THREE.TorusGeometry(R, r, m, n), p = g.attributes.position, C = new Float32Array(p.count * 3), a = new THREE.Color(), b = new THREE.Color(), v = new V3();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i); const q = Math.atan2(v.y, v.x), d = Math.hypot(v.x, v.y) - R, w = Math.atan2(v.z, d), lump = 0.055 * sin(q * 5 + 1) + 0.045 * sin(q * 9 + w * 2) + 0.03 * sin(w * 5 + q * 3), k = 1 + lump * (0.5 + 0.5 * cos(w)); const D = R + d * k, z = v.z * flat * k; p.setXYZ(i, cos(q) * D, sin(q) * D, z);
        // (brown where the oven was near; lighter toward the hole, and in a seam round the outside)
        const brown = sm(-0.4, 1.0, Math.abs(sin(w)) + 0.35 * sin(q * 3 + w) * sin(q * 7 + 2) + 0.12), pale = Math.exp(-(((Math.abs(w) - 0.05) * 3.2) ** 2)) * 0.7 + 0.45 * sm(2.1, 3.0, Math.abs(w)); a.set("#e09a45").lerp(b.set("#a8581c"), brown * 0.62).lerp(b.set("#f6cd86"), cl(pale)); const f = 0.94 + 0.12 * h2(i, 3); C.set([a.r * f, a.g * f, a.b * f], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.computeVertexNormals();
    // (the ring's own seam: the same normal on both sides of it)
    { const N = g.attributes.normal, one = (i, j) => { const x = N.getX(i) + N.getX(j), yy = N.getY(i) + N.getY(j), z = N.getZ(i) + N.getZ(j), l = Math.hypot(x, yy, z); N.setXYZ(i, x / l, yy / l, z / l); N.setXYZ(j, x / l, yy / l, z / l); }; for (let j = 0; j <= m; j++) one(j * (n + 1), j * (n + 1) + n); for (let i = 0; i <= n; i++) one(i, m * (n + 1) + i); }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52 }), obj = new THREE.Group(), body = new THREE.Mesh(g, mat), up = new THREE.Group(); up.position.y = y; up.add(body); obj.add(up); body.frustumCulled = false;
    // sesame and poppy, on both sides of it
    const NS = low ? 110 : 260, sg = new THREE.OctahedronGeometry(1, low ? 0 : 1), sm_ = new THREE.MeshStandardMaterial({ roughness: 0.6 }), seeds = new THREE.InstancedMesh(sg, sm_, NS), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new V3(0, 0, 1), nn = new V3(), sc = new V3(), qq = new THREE.Quaternion(); seeds.frustumCulled = false;
    for (let i = 0; i < NS; i++) { const q = h2(i, 1) * 2 * PI, side = i % 3 ? 1 : -1, w = side * (0.5 + h2(i, 2) * 1.9), D = R + cos(w) * r * 1.0; v.set(cos(q) * D, sin(q) * D, sin(w) * r * flat); nn.set(cos(q) * cos(w), sin(q) * cos(w), sin(w) / flat).normalize(); Q.setFromUnitVectors(Z, nn).multiply(qq.setFromAxisAngle(Z, h2(i, 5) * 6)); const dark = i % 4 === 0; seeds.setMatrixAt(i, M.compose(v, Q, dark ? sc.set(0.075, 0.075, 0.06) : sc.set(0.085, 0.165, 0.06))); seeds.setColorAt(i, a.set(dark ? "#1b1a20" : "#f3dfae")); }
    up.add(seeds);
    // where he sits: at the front of the lower edge, so that his legs hang down over it
    const seat = new THREE.Group(); seat.position.set(0, dough(BAGEL.seat) - y - 0.02, BAGEL.seat); up.add(seat);
    // the chain: once through the hole, at his left hand's side
    const loopN = low ? 30 : 60, lg = []; for (let i = 0; i < loopN; i++) { const w = i / loopN * 2 * PI, rr = r * 1.035, t = new THREE.TorusGeometry(0.10, 0.028, 4, low ? 5 : 7).scale(1, low ? 2.6 : 1.5, 1); t.rotateY(i % 2 ? PI / 2 : 0); t.rotateX(-w).translate(0, 0, 0); t.translate(0, cos(w) * rr, sin(w) * rr * flat); lg.push([t, i % 2 ? "#aeb6bf" : "#7d8790"]); }
    // (its plane goes through the ring's axis: at `at`, seen from in front, 0 is up)
    const loop = P.fuse(lg, { metalness: 0.3, roughness: 0.45 }), at = -2.6, hold = new THREE.Group(); loop.position.set(0, R, 0); hold.rotation.z = -at; hold.add(loop); up.add(hold); hold.visible = false; loop.castShadow = false;
    const straight = new THREE.InstancedMesh(new THREE.TorusGeometry(0.10, 0.028, 4, low ? 5 : 7).scale(1, 1.5, 1).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: "#949da6", metalness: 0.3, roughness: 0.45 }), 60); straight.frustumCulled = false; straight.count = 0;
    const _a = new V3(), _b = new V3(), _c = new V3(), eye = new V3(cos(PI / 2 - at) * (R + r * 0.75), sin(PI / 2 - at) * (R + r * 0.75), -r * flat * 0.66);      // (at the back of it: that's where he pulls)
    const B = {
        obj, up, body, seeds, seat, straight, hold, lit: 1, top: y + R + r,
        /** Where the chain leaves the dough. */ eye: o => up.localToWorld(o.copy(eye)),
        /** From there to a point: tight (0) or hanging (as far down as that). */
        tie(to, slack = 0) { if (!to) { straight.count = 0; return; } B.eye(_a); const len = _a.distanceTo(to) + slack * 0.4, n = Math.min(60, Math.round(len / 0.22)); straight.count = n; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, h = 1e-2, at = (u, o) => { o.lerpVectors(_a, to, u); o.y = Math.max(0.03, o.y - slack * 4 * u * (1 - u)); return o; }; at(k, _b); at(k + h, _c).sub(at(k - h, v)); Q.setFromUnitVectors(Z, _c.normalize()).multiply(qq.setFromAxisAngle(Z, i % 2 ? PI / 2 : 0)); straight.setMatrixAt(i, M.compose(_b, Q, sc.setScalar(1))); } straight.instanceMatrix.needsUpdate = true; },
        tick() { const k = B.lit; mat.color.setScalar(k); sm_.color.setScalar(k); if (B.wet) B.wet.material.uniforms.uK.value = k; },
        water(U) { const w = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: { OCT: 2 }, uniforms: Object.assign({}, U, { uK: { value: 1 } }), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.BackSide, vertexShader: `uniform vec3 uCam;varying vec3 vW,vC,vN;void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);${WATER}}`, fragmentShader: `uniform vec3 uCam;uniform float uT,uK;varying vec3 vW,vC,vN;
${NOISE}${HIT}
void main(){vec3 p=hit();float D=length(p-uCam),n=vn(p.xz*vec2(1.1,3.2)+vec2(uT*.5,-uT*.8)),m=vn(p.xz*vec2(.5,1.1)-uT*.3);float f=pow(1.-clamp((uCam.y)/max(D,.1),0.,1.),2.);float deep=smoothstep(-13.,-.3,vW.y);
float cut=smoothstep(.30,.72,n*.65+m*.35+deep*.30);vec3 v=normalize(vW-uCam);float l=.35+.65*max(0.,vN.z*.8+.3);gl_FragColor=vec4(vC*l*uK*cut*(.10+.34*f)*(.35+.65*deep),1.);${END}}` })); w.frustumCulled = false; w.renderOrder = 1; up.add(w); B.wet = w; return w; },
    }; return B;
}

/** What comes off it. */
export function crumbs(low) {
    const N = low ? 14 : 22, g0 = new THREE.SphereGeometry(1, low ? 7 : 10, low ? 5 : 7), p = g0.attributes.position, C = new Float32Array(p.count * 3), a = new THREE.Color(), b = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.88 + 0.13 * sin(x * 3 + z * 2) + 0.08 * sin(y * 4 + x * 3); p.setXYZ(i, x * k, y * k, z * k); a.set("#fbe9c6").lerp(b.set("#c47c34"), sm(0.25, 0.6, y + 0.3 * sin(x * 3))); C.set([a.r, a.g, a.b], i * 3); }
    g0.setAttribute("color", new THREE.BufferAttribute(C, 3)); g0.computeVertexNormals(); const m = new THREE.InstancedMesh(g0, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), N); m.count = 0; m.frustumCulled = false; const L = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new V3(), P = new V3(); let t = 0;
    return { mesh: m, L,
        /** From: a point of the dough; they fall, and lie down round to(i): [x, z]. */
        burst(from, to) { for (let i = 0; i < N; i++) { const [x, z] = to(i), f = new V3(from.x + (h2(i, 1) - 0.5) * 3.4, from.y * (0.3 + 0.7 * h2(i, 2)), from.z + (h2(i, 3) - 0.5) * 1.6), T = 0.55 + 0.5 * h2(i, 4); L.push({ p: f, v: new V3((x - f.x) / T, 2.4 + 2 * h2(i, 5), (z - f.z) / T), s: 0.20 + 0.20 * h2(i, 6), r: h2(i, 7) * 6, w: 3 * (h2(i, 8) - 0.5), wet: false, tilt: 0 }); } m.count = L.length; },
        /** me: the car that drives through them. land(q): one falls into the water */
        tick(dt, me, land) {
            t += dt; for (let i = 0; i < L.length; i++) { const q = L[i], { p, v } = q; if (!q.wet) { v.y -= 9.8 * dt; p.addScaledVector(v, dt); if (p.y < q.s * 0.35 && v.y < 0) { p.y = q.s * 0.35; q.wet = true; v.multiplyScalar(0.22); v.y = 0; if (land) land(q); } } else { p.x += v.x * dt; p.z += v.z * dt; v.multiplyScalar(Math.exp(-dt * 1.1)); p.y = q.s * 0.35 + 0.02 * sin(t * 1.7 + i);
                // (the car's nose is a wedge: they go to whichever side they're nearer to)
                if (me) { const s = sin(me.h), c = cos(me.h), dx = p.x - me.x, dz = p.z - me.z, al = dx * s + dz * c, ac = dx * c - dz * s, w = 1.02 + q.s; if (al > -2.4 && al < 2.5 + q.s && Math.abs(ac) < w) { const g = ac < 0 ? -1 : 1, d = w - Math.abs(ac); p.x += c * g * d * Math.min(1, dt * 14); p.z -= s * g * d * Math.min(1, dt * 14); v.x = c * g * (1.1 + me.v * 0.22) + s * me.v * 0.35; v.z = -s * g * (1.1 + me.v * 0.22) + c * me.v * 0.35; if (!q.hit) { q.hit = true; if (land) land(q, true); } q.w = g * 3; } } }
                q.r += q.w * dt; q.w *= Math.exp(-dt * 1.2); m.setMatrixAt(i, M.compose(P.copy(p), Q.setFromEuler(E.set(q.wet ? 0.12 * sin(t * 1.3 + i * 2) : q.r, q.r, 0)), S.set(q.s, q.s * 0.72, q.s))); }
            if (L.length) m.instanceMatrix.needsUpdate = true;
        } };
}

/** Rings on the water, thirty at a time (ropeset.js has the same). */
export function rings() {
    const N = 30, g = new THREE.PlaneGeometry(1, 1); g.rotateX(-PI / 2); const age = new THREE.InstancedBufferAttribute(new Float32Array(N).fill(9), 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute("age", age); let n = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new V3(), S = new V3();
    const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute float age;varying vec2 v;varying float a;void main(){v=position.xz*2.;a=age;vec3 p=position*(.25+age*.95);gl_Position=age>1.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}", fragmentShader: `varying vec2 v;varying float a;void main(){float r=length(v),k=exp(-pow((r-.80)*11.,2.))+.5*exp(-pow((r-.55)*13.,2.));gl_FragColor=vec4(vec3(.46,.50,.52)*k*(1.-a)*(1.-a)*.55,1.);${END}}` }), N); m.frustumCulled = false; m.renderOrder = 1;
    return { mesh: m, add(x, z, size = 1) { const i = n++ % N; m.setMatrixAt(i, M.compose(P.set(x, 0.014, z), Q.identity(), S.setScalar(size))); m.instanceMatrix.needsUpdate = true; age.array[i] = 0; }, tick(dt) { for (let i = 0; i < N; i++) if (age.array[i] < 2) age.array[i] += dt / 1.5; age.needsUpdate = true; } };
}
