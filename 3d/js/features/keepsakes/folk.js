// features/keepsakes/folk.js — THREE PEOPLE ON A BENCH, and one of them on her feet and in a car. Three models, one skeleton, two draws a person (the face; everything else).
//   await ready(); const m = figure("mirel" | "bubby" | "bunim"); scene.add(m.obj)       she stands on y = 0 and looks along +z; sitting: the bench is where it belongs under her
//   m.pose("bench", secs) · m.walk = metres a second (then her feet go) · m.look(Vector3 | Object3D | null) · m.says = true · m.feel({ smile: 0.4 }) · m.tick(dt) · m.free()
// Their poses are poses.js. How they're painted is said here a second time, shorter: Story Mode's page has the whole of it (acting.js), and this game never loads a file of that.
import * as THREE from "three";
import * as SK from "three/addons/utils/SkeletonUtils.js";
import { registerModels, ensureModels, models } from "../../models.js";
import * as POSES from "./poses.js";

const KEY = { mirel: "keepMirel", bubby: "keepBubby", bunim: "keepBunim" };
registerModels({ keepMirel: "fivemin/mirel", keepBubby: "fivemin/benchbubby", keepBunim: "fivemin/bunim" });
export const ready = () => ensureModels(Object.values(KEY));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), N = POSES.BONES.length, ARM = POSES.BONES.map(n => /R\d?$/.test(n) && !/thigh|shin|foot|prop/.test(n));      // ("hail": she stands, and that arm is up)

// what a point is made of stands in its second pair of numbers (stuff.y): 1 hair · 2 wool · 5 leather · 6 metal · 7 white of an eye, 8 the light in it · 10 skin
let paint = null;
function material() {
    if (paint) return paint; paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); paint.name = "KeepFolk";
    paint.onBeforeCompile = s => {
        s.vertexShader = "attribute vec2 stuff;varying vec2 vStuff;varying vec3 vRest;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvStuff=stuff;vRest=position;");
        s.fragmentShader = `varying vec2 vStuff;varying vec3 vRest;
float fh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
` + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
int kd=int(vStuff.y+.5);bool own=vStuff.x>8.&&(kd==0||kd==10);
if(kd==1){float w=fwidth(vStuff.x)*260.;float a=fn(vec2(vStuff.x*150.,3.)),b=fn(vec2(vStuff.x*430.,9.));diffuseColor.rgb*=1.+((a-.5)*.75+(b-.5)*.40)*(1.-smoothstep(.6,2.6,w));}
else if(kd==2){vec2 cl=vStuff.x>.5?vec2(vRest.z,(vRest.y-abs(vRest.x))*.72):vec2(atan(vRest.x,vRest.z+.02)*.2,vRest.y);float w=fwidth(cl.y)*420.;float t=sin((cl.x+cl.y)*760.+sin(cl.x*190.)*3.);diffuseColor.rgb*=1.+(t*.055+(fn(cl*330.)-.5)*.16)*(1.-smoothstep(.5,2.2,w))+(fn(cl*26.)-.5)*.07;}`)
            .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replaceAll("&& receiveShadow", "&& receiveShadow && !own"))
            .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=kd==5?.26:kd==6?.34:kd==7?.95:kd==1?.62:kd==2?.96:kd==10?.66:roughnessFactor;")
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
if(kd==8)totalEmissiveRadiance+=vec3(.62);else if(kd==7)totalEmissiveRadiance+=diffuseColor.rgb*.13;else if(kd==5)totalEmissiveRadiance+=diffuseColor.rgb*.16;else if(kd==10)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.045,.035);`);
    };
    paint.customProgramCacheKey = () => "keepfolk"; return paint;
}
const SAYS = [{ open: 0.75 }, { ee: 0.75 }, { oo: 0.9 }, { open: 0.4, ee: 0.35 }, { press: 0.8 }, { open: 0.95 }, { oo: 0.45, open: 0.3 }, { ee: 0.45 }], MOUTH = ["open", "oo", "ee", "press"];
const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _p = new THREE.Vector3();

export function figure(kind) {
    const src = models[KEY[kind]], D = POSES[kind], root = SK.clone(src), obj = new THREE.Group(), at = {}, mine = []; let top = root, face = null, body = null; obj.name = "Keep_" + kind; obj.add(root); root.traverse(o => { if (o.userData && o.userData.parts) top = o; if (o.isBone) at[o.name] = o; });
    root.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.material = material(); const g = o.geometry; if (!g.attributes.stuff) { g.setAttribute("stuff", g.attributes.uv); g.deleteAttribute("uv"); } if (o.morphTargetInfluences) { if (!face) face = o; } else body = o; });
    const some = names => { const g = body.geometry, own = new THREE.BufferGeometry(), r = names.map(n => top.userData.parts[n]), ix = new Uint16Array(r.reduce((s, q) => s + q[1], 0)); let i = 0; for (const [s, c] of r) { ix.set(whole.subarray(s, s + c), i); i += c; } for (const k in g.attributes) own.setAttribute(k, g.attributes[k]); own.setIndex(new THREE.BufferAttribute(ix, 1)); own.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 1.6); mine.push(own); return own; }, whole = body.geometry.index.array;
    // (his hat lies on his knee: a part of the mesh by itself, and not on his head)
    if (kind === "bunim") { const c = top.userData.headc, m = new THREE.Mesh(some(["hat"]), material()), g = new THREE.Group(); m.position.set(0, -(c[1] + 0.056), -(c[2] - 0.004)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); g.position.set(0.060, 0.088, -0.020); g.rotation.set(-0.04, 0, 0.05); at.shinR.add(g); }
    body.geometry = some(D.parts);
    const bones = POSES.BONES.map(n => at[n]), rest = bones.map(b => b.position.clone()), from = bones.map(b => ({ q: b.quaternion.clone(), p: b.position.clone() })), I = Object.fromEntries(POSES.BONES.map((n, i) => [n, i])), dict = face.morphTargetDictionary, W = face.morphTargetInfluences, w = {};
    const f = { obj, B: at, walk: 0, says: false, head: at.head, u: 1, secs: 1, name: "", t: Math.random() * 20, ph: 0, y: 0, x: 0, mood: {} }; let target = null, blink = 0, next = 2, syl = 0, mouth = {}, stride = 0;
    f.pose = (name, secs = 0.4) => { if (f.name === name) return f; bones.forEach((b, i) => { from[i].q.copy(b.quaternion); from[i].p.copy(b.position); }); f.name = name; f.u = secs > 0 ? 0 : 1; f.secs = secs || 1; return f; };
    f.look = o => { target = o; return f; }; f.feel = m => { f.mood = m; return f; };
    const turn = (F, i, o) => o.set(F.q[i * 4] / 32767, F.q[i * 4 + 1] / 32767, F.q[i * 4 + 2] / 32767, F.q[i * 4 + 3] / 32767), place = (F, i, o) => { const p = F.p[POSES.BONES[i]]; return p ? o.fromArray(p) : o.copy(rest[i]); };
    f.tick = dt => {
        dt = Math.min(dt, 0.1); f.t += dt; const go = f.walk > 0.05; stride += ((go ? 1 : 0) - stride) * (1 - Math.exp(-dt * 9)); if (go) f.ph = (f.ph + dt * f.walk / D.stride) % 1;
        if (f.u < 1) f.u = Math.min(1, f.u + dt / f.secs); const k = sm(f.u); let A = D.F[f.name], B = null, m = 0; if (f.name === "wave") { A = D.F.waveA; B = D.F.waveB; m = 0.5 + 0.5 * Math.sin(f.t * 7.5); } const hail = f.name === "hail"; if (hail) { A = D.F.stand; m = 0.5 + 0.5 * Math.sin(f.t * 7.5); }
        const c = f.ph * 8, a0 = D.F["walk" + (Math.floor(c) % 8)], a1 = D.F["walk" + ((Math.floor(c) + 1) % 8)];
        for (let i = 0; i < N; i++) {
            const b = bones[i]; turn(A, i, _q); place(A, i, _p); if (B) _q.slerp(turn(B, i, _r), m); else if (hail && ARM[i]) turn(D.F.waveA, i, _q).slerp(turn(D.F.waveB, i, _r), m); if (stride > 0.01 && a0) { turn(a0, i, _r); const s = new THREE.Quaternion(); _r.slerp(turn(a1, i, s), c % 1); _q.slerp(_r, stride); _p.lerp(place(a0, i, _v).lerp(place(a1, i, new THREE.Vector3()), c % 1), stride); }
            if (k < 1) { b.quaternion.copy(from[i].q).slerp(_q, k); b.position.copy(from[i].p).lerp(_p, k); } else { b.quaternion.copy(_q); b.position.copy(_p); }
        }
        // she breathes; the head goes after what she looks at, and nods when she talks
        const br = Math.sin(f.t * 1.75), T = f.talk = (f.talk || 0) + ((f.says ? 1 : 0) - (f.talk || 0)) * (1 - Math.exp(-dt * 10)); let ty = 0, tx = 0; if (target) { if (target.isObject3D) target.getWorldPosition(_v); else _v.copy(target); obj.updateWorldMatrix(true, false); obj.worldToLocal(_v); _v.y -= 1.2; if (_v.z > -0.4) { ty = clamp(Math.atan2(_v.x, Math.max(0.05, _v.z)), -1.05, 1.05); tx = clamp(-Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -0.45, 0.45); } }
        const e = 1 - Math.exp(-dt * 5); f.y += (ty - f.y) * e; f.x += (tx - f.x) * e; at.chest.quaternion.multiply(_q.setFromEuler(_e.set(-br * 0.012, 0, 0))); at.neck.quaternion.premultiply(_q.setFromEuler(_e.set(0, f.y * 0.35, 0, "YXZ")));
        at.head.quaternion.premultiply(_q.setFromEuler(_e.set(f.x * 0.8 + Math.sin(f.t * 5.1) * 0.03 * T, f.y * 0.5 + Math.sin(f.t * 1.7) * 0.035 * T, Math.sin(f.t * 2.3) * 0.028 * T, "YXZ")));
        // the face
        if ((next -= dt) <= 0) { blink = 0.17; next = Math.random() < 0.16 ? 0.28 : 2 + Math.random() * 3.5; } blink = Math.max(0, blink - dt); if (f.says && (syl -= dt) <= 0) { mouth = SAYS[Math.floor(Math.random() * SAYS.length)]; syl = 0.085 + Math.random() * 0.08; }
        const q = 1 - Math.exp(-dt * 8), v = 1 - Math.exp(-dt * 24); for (const n in dict) { const mo = MOUTH.includes(n); w[n] = (w[n] || 0) + ((f.mood[n] || 0) + (mo && f.says ? mouth[n] || 0 : 0) - (w[n] || 0)) * (mo ? v : q); W[dict[n]] = w[n]; } if ("blink" in dict) W[dict.blink] = Math.max(w.blink, blink ? Math.sin((1 - blink / 0.17) * Math.PI) ** 0.7 : 0);
        if ("lookX" in dict) W[dict.lookX] = clamp((ty - f.y) + f.y * 0.2, -0.6, 0.6);
    };
    f.free = () => { obj.removeFromParent(); body.skeleton.dispose(); if (face.skeleton !== body.skeleton) face.skeleton.dispose(); for (const g of mine) g.dispose(); };
    f.pose(Object.keys(D.F)[0], 0); f.tick(0); return f;
}
