// features/athome/towlight.js — THE ORANGE LIGHT OF FORTY TRUCKS: on every one of them two beams go round, over the asphalt, the roofs and the fronts of the houses. It's what lights this evening.
// No lamp for it: every material of the town asks itself which of the trucks are next to it (they stand along a line, so many meters apart) and where their beams point just now. The same few steps for a stone at the curb and for a third floor, and as many trucks as there are.
//   const w = sweep(root, way): .line({ x, z, s, gap }) where the column stands · .at(angle, roll, k) once a frame · .free()          beams(own): what one sees of it in the air
import * as THREE from "three";
export const ORANGE = "#FF8A1E", TURN = 3.3, STEP = 0.9;          // (radians a second, two beams each: one goes by about once a second, never faster; STEP: from truck to truck)
const PARS = `
uniform mat4 uTwM;uniform vec4 uTwL,uTwB,uTwC,uTwR,uTwA;uniform vec3 uTwK;
vec3 twSweep(vec3 wp,vec3 wn){
 vec3 q=(uTwM*vec4(wp,1.)).xyz;vec3 n=normalize(mat3(uTwM)*wn);float s=uTwL.y-q.z,l=q.x-uTwL.x;
 if(s>uTwC.y){vec2 c=q.xz-uTwB.xy;float a=atan(-c.y,-c.x);if(a<uTwC.x){a=max(a,0.);s=uTwC.y+a*uTwL.w;l=uTwL.w-length(c);}
  else{vec2 r=q.xz-uTwC.zw;s=uTwC.y+uTwC.x*uTwL.w+dot(r,uTwB.zw);l=dot(r,vec2(-uTwB.w,uTwB.z));}}
 float g=(s-uTwR.x)/uTwR.y,b=floor(g+.5),o=0.;
 for(int k=-1;k<=1;k++){float i=b+float(k);if(i<-.5||i>uTwR.w)continue;vec2 v=vec2(s-uTwR.x-i*uTwR.y,l-(mod(i,2.)<.5?-uTwR.z:uTwR.z));float d=length(v)+.4,t=uTwA.x+i*${STEP.toFixed(2)};
  float c=abs(v.x*cos(t)+v.y*sin(t))/d,h=(q.y-uTwA.z)/(.36*d+.7);o+=smoothstep(.86,1.,c)*exp(-h*h)/(1.+d*d*.012)*(1.-smoothstep(uTwR.y*.9,uTwR.y*1.5,abs(v.x)))*smoothstep(.7,1.6,d);}
 return uTwK*o*uTwA.y*mix(1.,.62,clamp(n.y,0.,1.));}
`;
export function sweep(root, way) {
    const V4 = THREE.Vector4, U = { uTwM: { value: new THREE.Matrix4() }, uTwL: { value: new V4(0, 0, 0, 18) }, uTwB: { value: new V4() }, uTwC: { value: new V4() }, uTwR: { value: new V4(0, 6.4, 1.5, 40) }, uTwA: { value: new V4(0, 1, 2.5, 0) }, uTwK: { value: new THREE.Color(ORANGE) }, uTwT: { value: 1 } }, seen = new Map();
    root.updateMatrixWorld(true); U.uTwM.value.copy(root.matrixWorld).invert();
    const patch = m => {
        if (!m || seen.has(m) || !m.isMeshStandardMaterial) return; const own = Object.prototype.hasOwnProperty, prev = own.call(m, "onBeforeCompile") ? m.onBeforeCompile : null, key = own.call(m, "customProgramCacheKey") ? m.customProgramCacheKey : null; seen.set(m, { prev, key });
        m.onBeforeCompile = function (sh, r) {
            if (prev) prev.call(this, sh, r); Object.assign(sh.uniforms, U); sh.fragmentShader = PARS + sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance+=(diffuseColor.rgb*.94+.02)*twSweep((vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition,(vec4(normal,0.)*viewMatrix).xyz);");
            // (the trees on the mall beside her: lower, so that one sees the column and the street)
            sh.vertexShader = "uniform mat4 uTwM;uniform float uTwT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_COLOR\n if(color.r>3.&&color.r<7.5){vec4 tq=uTwM*modelMatrix*vec4(position,1.);if(tq.x>-245.6&&tq.x<-234.4&&tq.z>-195.)transformed.y*=uTwT;}\n#endif");
        };
        m.customProgramCacheKey = function () { return (key ? key.call(this) : prev ? prev.toString() : "") + "|tow1"; }; m.needsUpdate = true;
    };
    return {
        /** everything under it that isn't lit yet */
        light(o) { o.traverse(q => { if (q.isMesh) for (const m of [].concat(q.material)) patch(m); }); return this; }, get n() { return seen.size; },
        /** x: the line's middle · z: where it begins · s: how far it's straight (left out: for good) · gap: half the way between the two rows · from: the first truck's lamps, every: from one to the next */
        line({ x, z, bend = false, gap, from, every, n }) { this.from = from; U.uTwL.value.set(x, z, 0, way.arc / way.turn); U.uTwR.value.set(from, every, gap, n); if (bend) { U.uTwB.value.set(way.cx, way.cz, way.ux, way.uz); U.uTwC.value.set(way.turn, way.s, way.ex, way.ez); } else U.uTwC.value.set(0, 1e6, 0, 0); return this; },
        at(angle, roll, k) { U.uTwA.value.x = angle; U.uTwA.value.y = k; U.uTwR.value.x = this.from + roll; }, trees(k) { U.uTwT.value = k; },
        free() { for (const [m, { prev, key }] of seen) { if (prev) m.onBeforeCompile = prev; else delete m.onBeforeCompile; if (key) m.customProgramCacheKey = key; else delete m.customProgramCacheKey; m.needsUpdate = true; } seen.clear(); },
    };
}
/** Its way through the air: from each bar two thin wedges, brightest at the lamp; put(x, y, z, yaw) as often as there are trucks */
export function beams(n, own) {
    const c = document.createElement("canvas"); c.width = 32; c.height = 64; const x = c.getContext("2d"), px = x.createImageData(32, 64); for (let v = 0; v < 64; v++) for (let u = 0; u < 32; u++) { const a = 1 - v / 63, e = Math.max(0, 1 - Math.abs(u - 15.5) / 15.5), k = a * a * (0.35 * a + 0.65) * e * e * (3 - 2 * e), i = (v * 32 + u) * 4; px.data[i] = px.data[i + 1] = px.data[i + 2] = 255 * k; px.data[i + 3] = 255; } x.putImageData(px, 0, 0); const t = own(new THREE.CanvasTexture(c)); t.flipY = false;
    const P = [], T = [], L = 6.6, W = 1.15, w = 0.10; for (const s of [1, -1]) for (const [ax, ay] of [[1, 0], [0, 0.6]]) for (const [q, z, u, v] of [[-w, 0, 0, 0], [w, 0, 1, 0], [W, L, 1, 1], [-w, 0, 0, 0], [W, L, 1, 1], [-W, L, 0, 1]]) { P.push(ax * q, ay * q, s * z); T.push(u, v); }
    const g = own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); const m = own(new THREE.MeshBasicMaterial({ color: ORANGE, map: t, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })), i = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0); i.frustumCulled = false; i.renderOrder = 4; i.count = 0;
    return { mesh: i, clear() { i.count = 0; }, put(x, y, z, yaw) { if (i.count < n) i.setMatrixAt(i.count++, M.compose(p.set(x, y, z), q.setFromAxisAngle(Y, yaw), one)); }, done() { i.instanceMatrix.needsUpdate = true; } };
}
