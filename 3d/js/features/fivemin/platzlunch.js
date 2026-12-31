// features/fivemin/platzlunch.js — PLATZ EATS (season 2): forty seconds in a parked car, no words. lunchtime(p, car) → L: L.update(dt) once a picture instead of p.update, L.t (secs so far), L.secs, L.done, L.stop(). Not used by the game yet.
//   what she does, in order (L.now is its name): cloth · corner · unwrap · ruler · measure · cut · compare · away · lift · bite · chew · again · crumb · notice · nobody · crust · nothing
//   L.pigeon: the one on the hood; it's a child of the car · L.to: where on the car the crust flies · L.over: seconds since then: she goes on sitting there and chewing, for as long as anybody likes
import * as THREE from "three";
import { spread, lunch, pigeon } from "./platz.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), sin = Math.sin, both = f => ({ L: f(1), R: f(-1) }), lerp = (a, b, k) => a + (b - a) * k;
/** the lap: how high things lie on her knees, how far out */
const TOP = 0.418, MID = 0.245, LOW = { sit: true, stiff: true, hips: [0, -0.485, 0], spine: [-0.03, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], fL: [0.075, -0.03, 0.50, 0.06, -0.25], fR: [-0.075, -0.03, 0.50, -0.06, -0.25] }, DOWN = { ...LOW, chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [0.11, 0, 0] };
/** a hand flat on the lap · two fingers that hold something there · a fist round the ruler */
export const flat = (g, x, z, y = 0.470) => ({ h: [g * x, y, z - 0.055], e: [g, -0.2, -0.6], f: [-0.28 * g, -0.10, 0.9], p: [0, -1, -0.1], g: 0.08 }), pinch = (g, x, y, z) => ({ h: [g * (x + 0.050), y + 0.055, z - 0.055], e: [g, -0.2, -0.5], f: [-0.60 * g, -0.45, 0.62], p: [-0.35 * g, -0.75, -0.45], g: 0.50, ix: 0.40, th: 0.70 });
const HOLD = g => ({ h: [g * 0.122, 0.566, 0.235], e: [g, -0.8, -0.2], f: [-0.62 * g, 0.50, 0.42], p: [-0.70 * g, -0.10, -0.35], g: 0.40, ix: 0.34, th: 0.50 });
export const POSES = {
    lunchCloth: { ...DOWN, ...both(g => pinch(g, 0.13, 0.430, 0.16)), live(S, t, p) { const k = p.lunch.cloth; for (const g of ["L", "R"]) { S[g].h[2] += 0.20 * k; S[g].h[1] += 0.050 * sin(k * Math.PI); } S.spine[0] += 0.05 * k; } },
    lunchCorner: { ...DOWN, L: flat(1, 0.10, 0.24), R: pinch(-1, 0.150, 0.420, 0.335), live(S, t) { const k = ease(t / 0.9); S.R.h[2] -= 0.014 * k; S.R.h[0] += 0.006 * k; } },
    lunchOpen: { ...DOWN, ...both(g => pinch(g, 0.02, 0.475, MID)), live(S, t, p) { for (const [s, g, k] of [["L", 1, p.lunch.flapL], ["R", -1, p.lunch.flapR]]) { S[s].h[0] += g * 0.105 * ease(k); S[s].h[1] += 0.045 * sin(ease(k) * Math.PI) - 0.022 * ease(k); } } },
    lunchPocket: { ...LOW, head: [0.10, 0.12, 0], L: flat(1, 0.12, 0.24), R: { h: [-0.105, 0.640, 0.235], e: [-1, -0.7, 0.1], f: [0.15, 0.85, -0.25], p: [0.55, -0.1, -0.85], g: 0.70, ix: 0.55, th: 0.80 } },
    // (the ruler comes out of her fist on the thumb's side: along her knees to measure, away from her to cut)
    lunchMeasure: { ...DOWN, head: [0.14, 0.04, 0.05], L: pinch(1, 0.085, 0.470, MID), R: { h: [-0.118, 0.560, 0.180], e: [-1, -0.2, -0.4], f: [0.05, -0.12, 1], p: [0, -1, -0.12], g: 0.86, ix: 0.80, th: 0.80 }, live(S, t, p) { S.R.h[0] += 0.075 * p.lunch.along; S.R.h[1] += p.lunch.high; } },
    lunchCut: { ...DOWN, L: pinch(1, 0.085, 0.470, MID), R: { h: [-0.022, 0.640, 0.165], e: [-1, -0.2, -0.4], f: [0, -0.8, 0.5], p: [1, 0, 0], g: 0.86, ix: 0.80, th: 0.80 }, live(S, t, p) { const k = p.lunch.cut, d = ease(k * 1.3); S.R.f = [0, -0.8 - 0.2 * d, 0.5 - 0.45 * d]; S.R.h[1] += p.lunch.high - 0.052 * d; S.R.h[2] += k > 0 && k < 1 ? 0.012 * sin(t * 13) : 0; } },
    lunchLift: { ...LOW, chest: [0.05, 0, 0], head: [0.10, 0, 0], ...both(HOLD) },
    lunchBite: { ...LOW, chest: [0.05, 0, 0], ...both(HOLD), live(S, t, p) { const k = p.lunch.up; for (const g of ["L", "R"]) { S[g].h[1] += 0.165 * k; S[g].h[2] -= 0.012 * k; } S.head[0] += 0.13 * k; } },
    lunchCrumb: { ...DOWN, L: { h: [0.090, 0.560, 0.225], e: [1, -0.8, -0.3], f: [-0.5, 0.35, 0.7], p: [-0.75, -0.2, -0.4], g: 0.42, ix: 0.36, th: 0.5 }, R: pinch(-1, 0.075, 0.440, 0.345) },
    // (one hand goes out of the window by itself; the rest of her has nothing to do with it)
    lunchCrust: { ...LOW, head: [-0.03, 0, 0], L: { h: [0.070, 0.560, 0.225], e: [1, -0.8, -0.3], f: [-0.5, 0.35, 0.7], p: [-0.75, -0.2, -0.4], g: 0.42, ix: 0.36, th: 0.5 }, R: { h: [-0.060, 0.600, 0.250], e: [-1, -0.6, -0.2], f: [0.55, 0.30, 0.70], p: [0.5, -0.6, -0.4], g: 0.55, ix: 0.45, th: 0.75 }, live(S, t, p) { const k = ease(p.lunch.out), f = p.lunch.flick; S.R = { h: [lerp(-0.060, -0.445, k), lerp(0.600, 0.735, k) + 0.02 * f, lerp(0.250, 0.300, k) + 0.030 * f], e: [-0.6, -0.9, -0.3], f: [lerp(0.55, -0.35, k), lerp(0.30, 0.10 + 0.5 * f, k), 0.75], p: [lerp(0.5, 0.2, k), -0.7, -0.3], g: lerp(0.55, 0.62 - 0.45 * f, k), ix: 0.45 * (1 - f), th: 0.75 * (1 - 0.6 * f) }; } },
};
/** half a sandwich with n bites out of the corner she eats from: its own points pushed to the edge of the bite */
export function bitten(m, n) {
    const was = m.userData.whole || (m.userData.whole = m.geometry), g = was.clone(), p = g.attributes.position, q = new V(); m.geometry = g; g.userData.kept = false;
    for (const [x, y, z, r] of [[0.004, 0, -0.012, 0.032], [0.002, 0, 0.026, 0.026], [-0.020, 0, 0.004, 0.026]].slice(0, n)) for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz) || 1e-5, R = r + 0.004 * sin(Math.atan2(dx, dz) * 5 + y * 40); if (d < R) p.setXYZ(i, Math.min(q.x, x - Math.sqrt(Math.max(0, R * R - dz * dz))), q.y, q.z); }
    g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (!(Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) > 0.5)) N.setXYZ(i, 0, 1, 0); return m;
}
/** the paper it was wrapped in: a square with two flaps. open(l, r): 0 … 1 */
export function paper() {
    const g = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: "#eef1ee", roughness: 0.55, side: THREE.DoubleSide }), H = 0.060, box = (w, d, x, y, z, to) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.0016, d), M); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; }; g.name = "Paper";
    box(0.150, 0.160, 0, 0.001, 0, g); const flap = s => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(s * 0.075, 0.001, 0); g.add(a); box(H, 0.160, s * H / 2, 0, 0, a); b.position.x = s * H; a.add(b); box(0.080, 0.160, s * 0.040, 0, 0, b); return k => { k = ease(k); a.rotation.z = s * Math.PI / 2 * (1 - k) - s * 0.10 * sin(k * Math.PI); b.rotation.z = s * (Math.PI / 2) * (1 - clamp(k * 1.5)) + s * 0.07 * k; }; }, l = flap(1), r = flap(-1);
    return { obj: g, left: g.children[1], open(a, b) { l(a); r(b); }, dispose() { M.dispose(); g.traverse(o => o.geometry && o.geometry.dispose()); } };
}
/** the cloth from spread(p), rolled out from her belly over her knees: rolls(cloth) → (0 … 1) => */
export function rolls(cloth) {
    const lie = cloth.userData.height, base = cloth.geometry.attributes.position.array.slice();
    return k => { const a = cloth.geometry.attributes.position, z0 = base[2]; let far = 0; for (let i = 0; i < a.count; i++) far = Math.max(far, base[i * 3 + 2]); const L = z0 + 0.03 + (far - z0 - 0.03) * k; for (let i = 0; i < a.count; i++) { const x = base[i * 3], z = base[i * 3 + 2], over = z - L; if (over > 0) { const u = Math.min(1, over / 0.10); a.setXYZ(i, x, lie(x, L) + 0.012 + 0.016 * sin(u * Math.PI) + 0.020 * u * (1 - k), L - 0.012 * u); } else a.setXYZ(i, x, base[i * 3 + 1] + 0.030 * sin(k * Math.PI) * Math.max(0, 1 - Math.abs(over) / 0.12), z); } a.needsUpdate = true; cloth.geometry.computeVertexNormals(); };
}
/** [from, name]: what she's doing */
const PLAN = [[0, "sits"], [1.2, "cloth"], [3.6, "corner"], [5.4, "unwrap"], [8.4, "ruler"], [9.8, "measure"], [13.0, "cut"], [15.0, "compare"], [17.2, "away"], [18.6, "lift"], [20.4, "bite"], [21.6, "chew"], [25.6, "again"], [28.4, "crumb"], [30.4, "notice"], [32.6, "nobody"], [34.2, "crust"], [37.4, "nothing"]], SECS = 40;
export function lunchtime(p, car, seat = "passenger") {
    Object.assign(p.def.poses, POSES); p.lunch = { cloth: 0, flapL: 0, flapR: 0, cut: 0, along: 0, high: 0, up: 0, out: 0, flick: 0 }; const S = p.lunch; p.lunch.top = 0.47; p.in(car, seat); p.holds({ pen: 0, book: 0, rule: false }).coat(0).pose("ride", 0); for (let i = 0; i < 4; i++) p.update(1 / 30, { sit: true });
    const side = car[seat], cloth = spread(p), lie = cloth.userData.height, wrap = paper(), l = lunch(0.0), bird = pigeon(), crumb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.0065, 0), new THREE.MeshStandardMaterial({ color: "#c98f4c", roughness: 1 })), ahead = new V(-0.33, 1.12, 9), at = new V(), q = new V(); crumb.castShadow = true; crumb.visible = false;
    let top = 0; for (let x = -0.15; x <= 0.151; x += 0.02) for (let z = MID - 0.08; z <= MID + 0.081; z += 0.02) top = Math.max(top, lie(x, z)); top += 0.012; S.top = top; const pack = new THREE.Group(); pack.add(wrap.obj, l.obj); l.obj.position.y = 0.003; pack.position.set(0, top, MID); side.add(pack); car.obj.add(bird.obj, crumb); bird.obj.position.set(-0.09, 0.974, 1.00); bird.obj.rotation.y = Math.PI + 0.45; p.obj.add(cloth);
    // (the cloth comes from a roll before her belly, forward over her knees; a corner is askew until she has seen it)
    const roll = rolls(cloth); roll(0);
    pack.visible = false; const L = { t: 0, over: 0, to: _to, secs: SECS, now: "sits", done: false, pigeon: bird, cloth, pack, lunch: l };
    const k = (a, b) => clamp((L.t - a) / (b - a)), pose = (n, s) => p.pose(n, s), eye = x => { p.only = x ? 0 : 0.9; p.look(x ? car.obj.localToWorld(x.clone()) : side.localToWorld(new V(0, 0.44, MID))); }, inHands = () => { p.obj.updateWorldMatrix(true, true); p.B.handL.getWorldPosition(at); p.B.handR.getWorldPosition(q); side.worldToLocal(at); side.worldToLocal(q); const w = L.one; at.lerp(q, 0.5 * (1 - w)); at.x -= 0.050 * w; return at; };
    // (her head stays where it was; only her eyes go to the hood)
    const aside = () => { p.only = 0.92; p.look(bird.obj.localToWorld(new V(0, 0.12, 0))); };
    const GO = {
        cloth() { pose("lunchCloth", 0.5); eye(null); p.feel("busy"); }, corner() { pose("lunchCorner", 0.45); }, unwrap() { pose("lunchOpen", 0.5); },
        ruler() { pose("lunchPocket", 0.5); }, measure() { pose("lunchMeasure", 0.5); p.feel("aim"); }, cut() { pose("lunchCut", 0.5); p.feel("busy"); }, compare() { pose("lunchMeasure", 0.4); p.feel("aim"); }, away() { pose("lunchPocket", 0.5); p.feel("content"); },
        lift() { pose("lunchLift", 0.7); p.feel("soft"); eye(null); }, bite() { pose("lunchBite", 0.4); p.feel({ sad: 0.95, wide: 0.55, browL: 0.55, browR: 0.65 }); p.look(side.localToWorld(new V(0, 0.70, 0.30))); }, chew() { p.feel("soft"); eye(ahead); }, again() { p.feel("soft"); }, crumb() { pose("lunchCrumb", 0.45); eye(null); p.feel({ heavy: 0.10, press: 0.50, sad: 0.30, browL: 0.40, head: [0, 0, -0.03] }); }, notice() { pose("lunchLift", 0.5); p.feel("oh"); },
        nobody() { eye(ahead); p.feel("level"); }, crust() { pose("lunchCrust", 0.4); aside(); p.feel("held"); }, nothing() { pose("lunchLift", 0.7); aside(); p.feel("held"); },
    };
    L.update = dt => {
        if (L.t >= SECS) L.over += dt; L.t = Math.min(SECS, L.t + dt); const t = L.t, more = MORE.map(a => L.over - a).filter(a => a > 0), last = more.length ? more[more.length - 1] : L.over + 1.4; let n = "sits"; for (const [a, b] of PLAN) if (t >= a) n = b; if (n !== L.now) { L.now = n; GO[n](); } L.done = t >= SECS;
        S.cloth = ease(k(1.8, 3.4)); roll(S.cloth); cloth.rotation.y = 0.055 * (1 - ease(k(4.2, 5.0))); pack.visible = t > 5.4; S.flapL = k(6.0, 6.9); S.flapR = k(7.1, 8.0); wrap.open(S.flapL, S.flapR);
        const has = t > 9.2 && t < 17.9; if (has !== !!p.has.rule) p.holds({ rule: has }); S.cut = k(13.6, 14.6); S.along = ease(k(16.0, 16.4)); S.high = p.lunch.top - 0.470; if (t < 18.4) l.cut(0.026 * ease(k(14.4, 15.0)));
        // the half she eats is where her hands are; the other one stays on the paper, edge along the edge
        L.one = ease(k(28.4, 28.8)) * (1 - ease(k(30.5, 30.9))) + ease(k(34.2, 34.5)) * (1 - ease(k(37.5, 38.0))); const up = ease(k(18.9, 19.5)); if (t >= 18.6) { const a = l.half[0]; if (a.parent !== side) { side.add(a); } const h = inHands(); q.set(-0.013 - 0.034, top + 0.003, MID); a.position.lerpVectors(q, h.add(_o), up); a.rotation.set(0.62 * up, Math.PI / 2 * up, 0, "XYZ"); }
        S.up = ease(k(20.5, 20.9)) * (1 - ease(k(21.3, 21.8))) + ease(k(25.7, 26.1)) * (1 - ease(k(26.5, 27.0))) + (more.length ? ease(last / 0.4) * (1 - ease((last - 0.8) / 0.5)) : 0); const b = more.length > 1 || last > 0.6 && more.length ? 3 : t > 26.3 ? 2 : t > 21.1 ? 1 : 0; if (b !== L.bites) { L.bites = b; if (b) bitten(l.half[0], b); }
        p.chew = t >= SECS ? (last > 1.3 && last < 6.5 ? 1 : 0) : (t > 21.6 && t < 25.4) || (t > 26.9 && t < 30.2) ? 1 : t > 37.8 ? 0.6 : 0; if (t > 23.4 && t < 24.8) { if (!p.face_.still_) p.feel({ blink: 1, smile: 0.62, sad: 0.62, browL: 0.30, browR: 0.52, head: [-0.03, 0, 0.04] }), p.face_.still_ = 1; } else if (n === "chew" && p.face_.name !== "soft" && t > 24.8) p.feel("soft"); if (n === "nothing" && t > 39.2 && !p.lunch.end) { p.lunch.end = 1; eye(ahead); }
        // the crumb; the crust
        if (n === "notice" || n === "nobody") { bird.obj.getWorldPosition(at); at.y += 0.13; if (n === "notice") { p.only = 0; p.look(at.clone()); } } if (n === "nobody") { const s = t < 33.4 ? 1 : -1; p.look(new V().copy(car.obj.localToWorld(new V(-0.33 + s * 2.4, 1.12, 2.2)))); }
        S.out = k(34.6, 35.3) * (1 - k(36.3, 37.0)); S.flick = ease(k(35.5, 35.65)) * (1 - ease(k(36.0, 36.4))); const c = k(35.55, 36.05);
        if (t > 28.2 && t < 29.9) { crumb.visible = true; crumb.scale.setScalar(1); const f = k(28.2, 28.45), h = ease(k(29.2, 29.8)); q.set(-0.075, lerp(0.62, lie(-0.075, 0.345) + 0.012, f * f), 0.345); q.y += 0.06 * h; car.obj.worldToLocal(side.localToWorld(q)); crumb.position.copy(q); }
        else if (t > 34.4 && t < 37.2) { crumb.visible = t < 36.9; crumb.scale.setScalar(2.2); if (c <= 0) { p.obj.updateWorldMatrix(true, true); p.B.handR.getWorldPosition(at); at.y += 0.03; car.obj.worldToLocal(at); at.z += 0.06; L.from = at.clone(); crumb.position.copy(at); } else { crumb.position.lerpVectors(L.from, L.to, c); crumb.position.y += 0.20 * sin(c * Math.PI); } } else crumb.visible = false;
        if (t > 36.1 && !L.pecked) { L.pecked = true; bird.peck(3); } bird.look(t < 35.4 ? p.obj.localToWorld(at.set(0, 1.05, 0.1)) : car.obj.localToWorld(at.copy(L.to))); bird.update(dt);
        p.update(dt, { sit: true }); if (p.chew) munch(p, t + L.over); return L;
    };
    L.stop = () => { for (const o of [cloth, pack, bird.obj, crumb, l.half[0]]) o.removeFromParent(); wrap.dispose(); cloth.geometry.dispose(); crumb.geometry.dispose(); crumb.material.dispose(); p.chew = 0; };
    L.update(0); return L;
}
/** and later on, once more, and once more */
const MORE = [6, 17, 29];
const _o = new V(0, 0.054, 0.050), _to = new V(-0.17, 0.985, 0.88);
/** a mouth that's shut, and works */
export function munch(p, t) { t += 0.12 * sin(t * 1.7); const D = p.face_.D, W = p.face_.W, a = 0.5 + 0.5 * sin(t * 9.5), b = sin(t * 4.75); W[D.press] = 0.25 + 0.35 * a; W[D.oo] = 0.16 * a; if ("half" in D) W[D.half] = 0; W[D.smirk] = Math.max(W[D.smirk] || 0, 0.18 * Math.max(0, b)) ; if ("chin" in D) W[D.chin] = 0.30 * (1 - a) ; }
