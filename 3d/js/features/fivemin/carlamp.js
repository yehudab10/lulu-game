// features/fivemin/carlamp.js — THE LAMP FOR THE CAR (chapter 6, 6.6). Two of them, whichever Mirel comes with:
//   carLamp()                  the little one from the window: brass, a glass chimney, a bow to carry it by. 0.25 high, with the bow up 0.33
//   carLamp({ signal: true })  the old signal lamp from the tower: gray tin, a roof, one thick round glass to the front (+z). 0.27, with the bow 0.35
//   Both hang: 0 is the top of the bow, everything else is below it. .lit(0 … 1) the flame · .at the middle of the flame (an Object3D: the builder's light goes there) · .flicker(dt)
//   MIREL carries it: m.lamp(l): in her right hand, it hangs straight and swings a little as she goes; m.lamp(null): gone from there, and it's yours
//     poses "lamplow" (on dry ground, also walking) · "wade", "hold" (the rope in her left hand: ROPES.mirel, WALKS.mirel)
//     m.hangs(l, point)        a promise: she brings it up to a point of the world (its hook on the front of the car, 0.70 to 0.95 high, 0.42 before her, and 0.08 out from the paint: that's how thick the lamp is), lets go, and stands there. Afterwards the lamp stays at the point, in the parent of m.obj
//     pose "leanin"            a look through a windshield: her left hand on the car (0.86 high, 0.38 before her), bent forward
import * as THREE from "three";
const V = THREE.Vector3, sin = Math.sin, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), _v = new V(), _w = new V(), _q = new THREE.Quaternion();
let KIT = null;
const lathe = (p, n = 20) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), keep = g => (g.userData.kept = true, g);
function kit() {
    if (KIT) return KIT; const M = (color, roughness, metalness, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more });
    const bow = (r, h) => keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-r, -h, 0], [-r * 1.04, -h * 0.62, 0], [-r * 0.66, -h * 0.14, 0], [0, 0, 0], [r * 0.66, -h * 0.14, 0], [r * 1.04, -h * 0.62, 0], [r, -h, 0]].map(p => new V(...p))), 24, 0.0032, 6));
    const flame = keep(lathe([[0, -0.012], [0.0065, -0.006], [0.0085, 0.003], [0.0060, 0.015], [0.0022, 0.027], [0, 0.034]], 10));
    return KIT = {
        brass: M("#c79a3f", 0.38, 0.55, { emissive: "#3a2408", emissiveIntensity: 0.5 }), dark: M("#6a4a22", 0.6, 0.4), tin: M("#6d7680", 0.55, 0.35), roof: M("#4d555e", 0.6, 0.35), // (glass gives its own light: with a lamp's light inside it, it would be a white bottle)
        glass: new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false }), lens: new THREE.MeshBasicMaterial({ color: "#ffc873", transparent: true, opacity: 0.62 }), fire: new THREE.MeshBasicMaterial({ color: "#fffbe6", toneMapped: false }), flame,
        // the one from the window: foot, tank, burner; the chimney
        tank: keep(lathe([[0, 0], [0.046, 0], [0.048, 0.006], [0.036, 0.012], [0.030, 0.020], [0.052, 0.034], [0.058, 0.052], [0.050, 0.070], [0.026, 0.080], [0.024, 0.090], [0.033, 0.094], [0.033, 0.103], [0.016, 0.106], [0, 0.106]], 24)), chimney: keep(lathe([[0.027, 0.100], [0.037, 0.122], [0.039, 0.142], [0.032, 0.172], [0.022, 0.200], [0.021, 0.246]], 20)), rim: keep(new THREE.TorusGeometry(0.0215, 0.0016, 5, 20)), knob: keep(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10)), bow1: bow(0.050, 0.215),
        // the signal lamp
        body: keep(lathe([[0, 0], [0.056, 0], [0.060, 0.006], [0.060, 0.016], [0.052, 0.020], [0.052, 0.166], [0.058, 0.170], [0.058, 0.176], [0, 0.176]], 24)), hood: keep(lathe([[0.066, 0.172], [0.064, 0.180], [0.034, 0.212], [0.026, 0.216], [0.026, 0.236], [0.036, 0.240], [0.034, 0.252], [0, 0.262]], 24)), eye: keep(lathe([[0, 0.022], [0.016, 0.020], [0.030, 0.012], [0.037, 0]], 22)), collar: keep(new THREE.CylinderGeometry(0.043, 0.043, 0.026, 22, 1, true)), ring: keep(new THREE.TorusGeometry(0.041, 0.0045, 7, 24)), bow2: bow(0.066, 0.175),
    };
}
export function carLamp({ signal = false } = {}) {
    const K = kit(), g = new THREE.Group(), in_ = new THREE.Group(), add = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; in_.add(m); return m; }; g.name = signal ? "SignalLamp" : "WindowLamp"; g.add(in_);
    const glow = (signal ? K.lens : K.glass).clone(), fire = K.fire.clone(); let k = 1, t = Math.random() * 9; in_.position.y = signal ? -0.350 : -0.330; let f;
    if (signal) { add(K.body, K.tin); add(K.hood, K.roof); add(K.collar, K.roof, 0, 0.096, 0.058).rotation.x = Math.PI / 2; add(K.ring, K.brass, 0, 0.096, 0.071); add(K.eye, glow, 0, 0.096, 0.064, false).rotation.x = Math.PI / 2; add(K.bow2, K.dark, 0, 0.350, 0); f = add(K.flame, fire, 0, 0.090, 0.060, false); }
    else { add(K.tank, K.brass); add(K.chimney, glow, 0, 0, 0, false).renderOrder = 2; add(K.rim, K.brass, 0, 0.246, 0, false).rotation.x = Math.PI / 2; add(K.knob, K.dark, 0.038, 0.098, 0).rotation.z = Math.PI / 2; add(K.bow1, K.dark, 0, 0.330, 0); f = add(K.flame, fire, 0, 0.120, 0, false); }
    const c0 = glow.color.clone(), shine = a => { glow.color.copy(c0).multiplyScalar(0.22 + 0.78 * k * a); };
    g.at = new THREE.Object3D(); g.at.position.copy(f.position); if (signal) g.at.position.z = 0.10; in_.add(g.at);
    g.lit = v => { k = clamp(v); f.visible = k > 0.02; f.scale.setScalar(0.5 + 0.5 * k); shine(1); return g; };
    g.flicker = dt => { t += dt; const a = 1 + 0.06 * sin(t * 9.1) + 0.04 * sin(t * 23.7 + 1); f.scale.set(0.5 + 0.5 * k, (0.5 + 0.5 * k) * a, 0.5 + 0.5 * k); shine(0.90 + 0.10 * a); return a; };
    g.free = () => { g.removeFromParent(); glow.dispose(); fire.dispose(); }; return g.lit(1);
}
/** Where it hangs on her car, in the car's own metres (+z: ahead): before the grille, over the bumper. */
export const HOOK = [0.0, 0.80, 2.20];
/** From 6.6 on it hangs there, and it burns: on whatever scene has her car in it. car: the object, +z ahead · went: "lulu" the one from the tower, else the one from the window · → { obj, tick(dt), free() } */
export function hung(car, went, k = 3.2) { const l = carLamp({ signal: went === "lulu" }), p = new THREE.PointLight("#ffba66", k, 7, 1.5); l.at.add(p); l.position.set(...HOOK); l.traverse(o => { if (o.isMesh) o.castShadow = false; }); car.add(l); let t = 0; return { obj: l, light: p, tick(dt) { t += dt; l.rotation.x = Math.sin(t * 3.1) * 0.03; p.intensity = k * l.flicker(dt); }, free() { l.free(); p.removeFromParent(); } }; }
const LOW = { h: [-0.232, 0.690, 0.110], e: [-0.7, 0.1, -1], f: [-0.10, -0.96, 0.25], p: [0.96, -0.08, 0.10], g: 0.88, ix: 0.86, th: 0.72 };
export function lamps({ BACK, FEET, ON_ARM, inWater }) {
    const B = { ...BACK, spine: [0.06, 0, 0], chest: [0.10, 0, 0], head: [-0.16, 0, 0] }, W = inWater("mirel", { ...B, fL: [0.050, 0, 0.040, 0.14, 0], fR: [-0.050, 0, -0.020, -0.14, 0] }, { hs: 0.86, e: [0.8, 0, -1], f: [0.80, -0.60, 0.08], p: [-0.60, -0.80, 0] }, LOW);
    return {
        lamplow: { ...B, ...FEET, L: ON_ARM, R: LOW }, ...W,
        lamphang: { ...B, ...FEET, stiff: true, L: { h: [0.205, 0.700, 0.080], e: [0.7, 0, -1], g: 0.35 }, R: LOW, live(S, t, p) {
            const D = p.hang_; if (!D) return; p.obj.updateWorldMatrix(true, false); const to = p.obj.worldToLocal(_v.copy(D.point)), k = ease(D.t / 0.9), u = ease((D.t - 1.35) / 0.6), R = S.R, H = [to.x, to.y + 0.052, to.z - 0.045], up = 0.060 * sin(Math.PI * clamp((D.t - 0.35) / 1.0)); R.h = R.h.map((x, i) => x + (H[i] - x) * k); R.h[1] += up; R.f = [0.05, -0.45 * k - 0.96 * (1 - k), 0.25 + 0.62 * k]; R.p = [0.96 * (1 - k) + 0.30 * k, -0.08 - 0.72 * k, 0.10 - 0.30 * k];
            R.g = 0.88 - 0.60 * u; R.ix = 0.86 - 0.62 * u; R.th = 0.72 - 0.45 * u; const back = ease((D.t - 1.9) / 0.8), rest = [-0.215, 0.730, 0.120]; R.h = R.h.map((x, i) => x + (rest[i] - x) * back); S.spine[0] += 0.09 * k * (1 - back); S.chest[0] += 0.10 * k * (1 - back); S.head[0] += 0.05 * k; } },
        leanin: { ...B, ...FEET, stiff: true, hips: [0, -0.012, -0.050], spine: [0.24, 0, -0.03], chest: [0.24, 0.06, -0.03], neck: [0.02, 0, 0], head: [-0.34, 0, 0.05], L: { h: [0.165, 0.905, 0.330], e: [1, 0.1, -0.7], f: [-0.12, -0.25, 0.94], p: [0, -0.97, -0.22], g: 0.10, th: 0.15 }, R: { h: [-0.190, 0.735, 0.170], e: [-0.8, 0, -1], f: [0.20, -0.80, 0.50], p: [0.85, 0, 0.30], g: 0.35 } },
    };
}
/** m: mirel(). Gives her .lamp() and .hangs(); swingLamp() goes after every update */
export function lampBearer(m) {
    const at = new V(), was = new V(), vel = new V(), a = [0, 0], w = [0, 0]; let l = null, first = true;
    m.swingLamp = dt => {
        const D = m.hang_; if (D) { D.t += dt; if (l && D.t > 1.35) { const p = m.obj.parent, o = l; l = null; if (p) { p.updateWorldMatrix(true, false); p.attach(o); o.position.copy(p.worldToLocal(_v.copy(D.point))); } } if (D.t > 2.8) { m.hang_ = null; m.pose("stand", 0.4); D.done(m); } }
        if (!l) return; const W = m.world().handR, hs = m.info.hs; m.obj.updateWorldMatrix(true, false);
        // (the bow lies in the bend of the fingers; from there it hangs)
        at.set(-0.643, -0.766, 0).multiplyScalar(0.070 * hs).add(_w.set(0.766, -0.643, 0).multiplyScalar(0.022)).applyQuaternion(W.q).add(W.p); l.position.copy(at); m.obj.localToWorld(at); if (first || !dt) { was.copy(at); vel.set(0, 0, 0); first = false; }
        if (dt) { _v.copy(at).sub(was).divideScalar(dt); if (_v.length() > 6) _v.set(0, 0, 0); _w.copy(_v).sub(vel).divideScalar(dt).clampLength(0, 14); vel.copy(_v); was.copy(at); m.obj.getWorldQuaternion(_q).invert(); _w.applyQuaternion(_q); const n = Math.max(1, Math.round(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { w[0] += (-34 * a[0] - 2.6 * w[0] + 3.4 * _w.z) * h; w[1] += (-34 * a[1] - 2.6 * w[1] - 3.4 * _w.x) * h; for (const j of [0, 1]) a[j] = clamp(a[j] + w[j] * h, -0.5, 0.5); } }
        l.rotation.set(a[0], 0, a[1]);
    };
    m.lamp = o => { if (l && l.parent === m.obj) l.removeFromParent(); l = o || null; first = true; if (l) { m.obj.add(l); m.swingLamp(0); } return m; };
    m.hangs = (o, point) => { if (o && o !== l) m.lamp(o); m.pose("lamphang", 0.4); return new Promise(done => { m.hang_ = { t: 0, point: point.clone(), done }; }); };
}
