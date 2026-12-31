// features/keepsakes/props.js — the things themselves: cart(), lamp(how), coat(), and the one sound (squeak). Two models are fetched, the lamp is made here.
// (Their big sisters live on Story Mode's page, which this game never loads: a few lines are said twice, on purpose.)
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { sharedAudio, sharedOut } from "../../audio.js";
import { save3d } from "../../core/save.js";
import { ctx } from "../../core/ctx.js";
const V = THREE.Vector3, sin = Math.sin;
registerModels({ keepCart: "fivemin/cart", keepCoat: "fivemin/coatseat" });
export const ready = () => ensureModels(["keepCart", "keepCoat"]);

let paint = null; const cloth = () => paint || (paint = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }), { name: "Keepsake" }));
const meshOf = (key, name) => { let m = null; models[key].traverse(o => { if (o.isMesh && (!m || o.name === name)) m = o; }); return m; };

/** An empty cart on y = 0, looking along +z, its handle behind. One draw: every point of it belongs to one bone. roll(m): the wheels turn · crook(k): the red one stands crooked · lean(a): over onto its left wheels · rattle() */
export function cart() {
    const src = meshOf("keepCart", "Cart"), shape = src.geometry, bones = src.userData.bones, g = new THREE.Group(), tip = new THREE.Group(); g.name = "KeepCart"; g.add(tip);
    if (!shape.attributes.skinIndex) { const n = shape.attributes.position.count, ix = new Uint8Array(n * 4), w = new Uint8Array(n * 4); let i = 0; bones.forEach(([, , c], k) => { for (const e = i + c; i < e; i++) { ix[i * 4] = k; w[i * 4] = 255; } }); shape.setAttribute("skinIndex", new THREE.BufferAttribute(ix, 4)); shape.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4, true)); }
    // (forks steer, tires roll in them, the flap and the cog sit on the body)
    const B = bones.map(([n, p]) => { const b = new THREE.Bone(); b.name = "kp_" + n; b.position.set(...p); return b; }), of = n => B[bones.findIndex(b => b[0] === n)], body = of("body");
    for (const [i, [n, p]] of bones.entries()) { const up = n.startsWith("tire") ? "fork" + n.slice(4) : n === "flap" || n === "cog" ? "body" : null; if (up) { const q = bones.find(b => b[0] === up)[1]; B[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); of(up).add(B[i]); } else tip.add(B[i]); }
    const m = new THREE.SkinnedMesh(shape, cloth()); m.name = "KeepCartBody"; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bind(new THREE.Skeleton(B, bones.map(([, p]) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]))), new THREE.Matrix4()); tip.add(m);
    const tires = B.filter(b => /tire/.test(b.name)), red = of("forkFL"), R = 0.09, EDGE = 0.215; let shake = 0;
    return { obj: g, roll(d) { for (const t of tires) t.rotation.x += d / R; of("cog").rotation.x += d / R / 2; }, crook(k) { red.rotation.y = k * 0.8; },
        // (it turns about the outer edge of its left wheels: +x is where it leans)
        lean(a) { tip.rotation.z = -a; tip.position.set(EDGE * (1 - Math.cos(a)), EDGE * Math.sin(a), 0); }, rattle() { shake = 1; },
        tick(dt) { if (shake <= 0 && body.rotation.z === 0) return; shake = Math.max(0, shake - dt * 2.2); body.rotation.z = shake ? sin(ctx.time * 52) * 0.012 * shake : 0; body.position.y = shake * 0.006 * Math.abs(sin(ctx.time * 47)); },
        solid: () => m.geometry, free() { g.removeFromParent(); m.skeleton.dispose(); } };
}

/** The coat as it lies on a seat, buckled in; its origin where somebody's feet would be */
export function coat() { const m = new THREE.Mesh(meshOf("keepCoat", "").geometry, cloth()); m.name = "KeepCoat"; m.castShadow = m.receiveShadow = true; return m; }

/** The lamp on her car. "lulu": the gray signal lamp, one thick round glass ahead · "them": the little brass one from a window. 0 is the top of its bow, the rest hangs below it. .at the flame · flicker(dt) → how bright */
export function lamp(how) {
    const M = (color, roughness, metalness, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more }), lathe = (p, n = 20) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);
    const g = new THREE.Group(), box = new THREE.Group(), add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); box.add(m); return m; }, signal = how === "lulu"; g.name = "KeepLamp"; g.add(box);
    const bow = (r, h) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-r, -h, 0], [-r * 1.04, -h * 0.62, 0], [-r * 0.66, -h * 0.14, 0], [0, 0, 0], [r * 0.66, -h * 0.14, 0], [r * 1.04, -h * 0.62, 0], [r, -h, 0]].map(p => new V(...p))), 24, 0.0032, 6);
    const brass = M("#c79a3f", 0.38, 0.55, { emissive: "#3a2408", emissiveIntensity: 0.5 }), dark = M("#6a4a22", 0.6, 0.4), fire = new THREE.MeshBasicMaterial({ color: "#fffbe6", toneMapped: false }), flame = lathe([[0, -0.012], [0.0065, -0.006], [0.0085, 0.003], [0.0060, 0.015], [0.0022, 0.027], [0, 0.034]], 10); let glow, f;
    if (signal) {
        const tin = M("#6d7680", 0.55, 0.35), roof = M("#4d555e", 0.6, 0.35); glow = new THREE.MeshBasicMaterial({ color: "#ffc873", transparent: true, opacity: 0.62 }); box.position.y = -0.350;
        add(lathe([[0, 0], [0.056, 0], [0.060, 0.006], [0.060, 0.016], [0.052, 0.020], [0.052, 0.166], [0.058, 0.170], [0.058, 0.176], [0, 0.176]], 24), tin); add(lathe([[0.066, 0.172], [0.064, 0.180], [0.034, 0.212], [0.026, 0.216], [0.026, 0.236], [0.036, 0.240], [0.034, 0.252], [0, 0.262]], 24), roof);
        add(new THREE.CylinderGeometry(0.043, 0.043, 0.026, 22, 1, true), roof, 0, 0.096, 0.058).rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(0.041, 0.0045, 7, 24), brass, 0, 0.096, 0.071); f = add(flame, fire, 0, 0.090, 0.060); add(lathe([[0, 0.022], [0.016, 0.020], [0.030, 0.012], [0.037, 0]], 22), glow, 0, 0.096, 0.064).rotation.x = Math.PI / 2; add(bow(0.066, 0.175), dark, 0, 0.350, 0);
    } else {
        glow = new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false }); box.position.y = -0.330;
        add(lathe([[0, 0], [0.046, 0], [0.048, 0.006], [0.036, 0.012], [0.030, 0.020], [0.052, 0.034], [0.058, 0.052], [0.050, 0.070], [0.026, 0.080], [0.024, 0.090], [0.033, 0.094], [0.033, 0.103], [0.016, 0.106], [0, 0.106]], 24), brass); f = add(flame, fire, 0, 0.120, 0);
        add(lathe([[0.027, 0.100], [0.037, 0.122], [0.039, 0.142], [0.032, 0.172], [0.022, 0.200], [0.021, 0.246]], 20), glow).renderOrder = 2; add(new THREE.TorusGeometry(0.0215, 0.0016, 5, 20), brass, 0, 0.246, 0).rotation.x = Math.PI / 2; add(bow(0.050, 0.215), dark, 0, 0.330, 0);
    }
    g.at = new THREE.Object3D(); g.at.position.copy(f.position); if (signal) g.at.position.z = 0.10; box.add(g.at); g.how = how; const c0 = glow.color.clone(); let t = Math.random() * 9;
    g.flicker = dt => { t += dt; const a = 1 + 0.06 * sin(t * 9.1) + 0.04 * sin(t * 23.7 + 1); f.scale.set(1, a, 1); glow.color.copy(c0).multiplyScalar(0.90 + 0.10 * a); return a; };
    g.free = () => { g.removeFromParent(); box.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); };
    return g;
}

// ── squeak ── (the three takes of the wheel, fetched the first time she's near it)
const DIR = "assets/fivemin/sound/cart-squeak-", TAKES = []; let asked = false;
export function hear() { const a = sharedAudio(); if (asked || !a || save3d.sound === false) return; asked = true; for (const n of [1, 2, 3]) fetch(`${DIR}${n}${".mp"}3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("squeak " + r.status)))).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no))).then(b => TAKES.push(b)).catch(() => 0); }
export const SQ = { n: 0 };
export function squeak(k = 1, rate = 1) {
    SQ.n++; const a = sharedAudio(); if (!a || a.state !== "running" || !TAKES.length || save3d.sound === false || ctx.skipping) return;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = TAKES[SQ.n % TAKES.length]; s.playbackRate.value = rate; g.gain.value = 0.5 * k; s.connect(g); g.connect(sharedOut()); s.start();
}
