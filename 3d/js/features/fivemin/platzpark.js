// features/fivemin/platzpark.js — PLATZ PARKS, AND LOOKS UP (season 2, 2.7; the parking again in 4.3 and 4.7). evening(p, car, o) → E. No words, nobody else in it.
//   scene.add(E.obj): its 0 is the middle of the spot, +z is the way she drives (the curb at x < 0). E.update(dt) once a picture, instead of p.update and car.update. E.stop() takes it all away again, she stays at the wheel.
//   o.from (40)     how many metres before the spot she comes into it       o.speed (3.4) m/s       o.lane (2.3) how far out she drives       o.house: a world point she looks up at (E.house later, too)       o.light: true = a small lamp of its own over the seats, else put the scene's there: E.lampAt(v), a spot that looks down and back at the seats, or the hood shines like a bulb, and let it reach no farther than 1.45 m, or the hood shines like a bulb
//   what happens, in order (E.now is its name; E.on = name => … when it begins): comes · over (too far, by less than a metre) · back · inch (a hand's breadth) · stands · lamp · cloth · corner · takes · unwrap · cut · away (one half) · up · stays
//   o.two (4.7)     the other half doesn't go away: "second" (a second cloth, out of her pocket, onto the seat beside her) and "gives" (the half on it) take the place of "away"
//   E.at.stays = seconds till then; E.skip("lamp") = everything up to there has happened (behind a cut). Without a name: to the end
//   E.cams(wide) → { in, front }: { at, to, fov } in the car's own metres (car.obj.localToWorld): through the windshield on her and her lap, and from over the hood; seat: her and the seat beside her. car.glazed(false) for `in` and `seat`
import * as THREE from "three";
import { Bag } from "./guests.js";
import { spread, lunch } from "./platz.js";
import { paper, rolls, flat } from "./platzlunch.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), sin = Math.sin, PI = Math.PI, both = f => ({ L: f(1), R: f(-1) }), lerp = (a, b, k) => a + (b - a) * k;
const mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
/** past the middle of the spot, back behind it, and then there: metres */
const OVER = 0.75, BACK = -0.11, SLOW = 5.5;
/** her lap at the wheel: closer to her than on the other seat, the wheel hangs over her knees */
const MID = 0.195, LOW = { sit: true, stiff: true, hips: [0, -0.485, 0], spine: [-0.03, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], fL: [0.075, -0.03, 0.50, 0.06, -0.25], fR: [-0.075, -0.03, 0.50, -0.06, -0.25] }, DOWN = { ...LOW, chest: [0.05, 0, 0], neck: [0.03, 0, 0], head: [0.13, 0, 0] };
const pinch = (g, x, y, z) => ({ h: [g * (x + 0.050), y + 0.055, z - 0.050], e: [g, -0.2, -0.5], f: [-0.60 * g, -0.45, 0.62], p: [-0.35 * g, -0.75, -0.45], g: 0.50, ix: 0.40, th: 0.70 });
const SEAT = [-0.560, 0.250, 0.235], beside = (S, k, to) => { if (!to) return; const q = pinch(-1, -to[0], to[1], to[2]); for (const n of ["h", "f", "p"]) S.R[n] = S.R[n].map((x, i) => lerp(x, q[n][i], 1)); S.spine = [0.08 + 0.26 * k, 0, 0.32 * k]; S.chest = [0.05 + 0.10 * k, 0.12 * k, 0.16 * k]; S.head = [0.08, -0.30 * k, -0.22 * k]; };
/** the second cloth, folded once: mat() → { obj, open(0 … 1) } */
const mat = () => { const half = () => { const b = new Bag(); b.box(0.150, 0.0040, 0.095, "#fbf6ea", 0, 0, 0.0475); for (const x of [-0.055, -0.018, 0.018, 0.055]) b.box(0.012, 0.0046, 0.0952, "#c9483c", x, 0, 0.0475); for (const z of [0.020, 0.062]) b.box(0.1504, 0.0050, 0.012, "#d9786c", 0, 0, z); const m = b.done("Second"); m.receiveShadow = true; return m; }, obj = new THREE.Group(), a = half(), f = new THREE.Group(), b = half(); a.rotation.y = PI; f.add(b); obj.add(a, f); obj.name = "SecondCloth"; return { obj, open(k) { f.rotation.x = -(PI - 0.06) * (1 - ease(k)); f.position.y = 0.0044 * (1 - ease(k)); }, dispose() { for (const m of [a, b]) { m.geometry.dispose(); m.material.dispose && m.material.dispose(); } } }; };
const POSES = {
    // (the lamp between the seats: her left hand stays on the wheel)
    eveLamp: { ...LOW, head: [-0.10, -0.10, 0], L: { h: [0.150, 0.560, 0.290], e: [1, -0.75, -0.3], f: [-0.30, 0.62, 0.70], p: [-0.55, -0.45, 0.66], g: 0.80, th: 0.62 }, R: { h: [-0.260, 0.960, 0.150], e: [-1, -0.8, 0.1], f: [-0.10, 0.95, 0.30], p: [0.1, -0.3, 0.95], g: 0.70, ix: 0.02, th: 0.6 } },
    eveCloth: { ...DOWN, ...both(g => pinch(g, 0.13, 0.430, 0.12)), live(S, t, p) { const k = p.eve.cloth; for (const g of ["L", "R"]) { S[g].h[2] += 0.17 * k; S[g].h[1] += 0.030 * sin(k * PI); } S.spine[0] += 0.04 * k; } },
    eveCorner: { ...DOWN, L: flat(1, 0.10, 0.20), R: pinch(-1, 0.150, 0.420, 0.26), live(S, t) { const k = ease(t / 0.7); S.R.h[2] -= 0.014 * k; S.R.h[0] += 0.006 * k; } },
    // (it lay beside her)
    eveTakes: { ...DOWN, L: flat(1, 0.13, 0.19), R: pinch(-1, 0.07, 0.480, MID), live(S, t, p) { const k = p.eve.takes; S.R.h[0] -= 0.120 * (1 - k); S.R.h[1] -= 0.030 * (1 - k) - 0.060 * sin(k * PI); S.R.h[2] -= 0.06 * (1 - k); S.head[1] -= 0.22 * (1 - k); } },
    eveOpen: { ...DOWN, ...both(g => pinch(g, 0.02, 0.475, MID)), live(S, t, p) { for (const [s, g, k] of [["L", 1, p.eve.l], ["R", -1, p.eve.r]]) { S[s].h[0] += g * 0.095 * ease(k); S[s].h[1] += 0.045 * sin(ease(k) * PI) - 0.022 * ease(k); } } },
    evePocket: { ...LOW, head: [0.10, 0.12, 0], L: flat(1, 0.13, 0.19), R: { h: [-0.105, 0.640, 0.205], e: [-1, -0.7, 0.1], f: [0.15, 0.85, -0.25], p: [0.55, -0.1, -0.85], g: 0.70, ix: 0.55, th: 0.80 } },
    eveCut: { ...DOWN, L: pinch(1, 0.075, 0.470, MID), R: { h: [-0.022, 0.640, 0.115], e: [-1, -0.2, -0.4], f: [0, -0.8, 0.5], p: [1, 0, 0], g: 0.86, ix: 0.80, th: 0.80 }, live(S, t, p) { const k = p.eve.cut, d = ease(k * 1.3); S.R.f = [0, -0.8 - 0.2 * d, 0.5 - 0.45 * d]; S.R.h[1] += p.eve.high - 0.052 * d; S.R.h[2] += k > 0 && k < 1 ? 0.012 * sin(t * 13) : 0; } },
    // the other half: the paper folds over it, and down it goes, beside her at the door
    eveAway: { ...DOWN, R: flat(-1, 0.13, 0.19), L: pinch(1, 0.045, 0.500, MID), live(S, t, p) { const k = p.eve.away, u = p.eve.shut; S.L.h[0] += 0.045 * (1 - u) + 0.085 * k; S.L.h[1] += 0.050 * sin(u * PI) + 0.055 * sin(k * PI) - 0.085 * k; S.L.h[2] -= 0.055 * k; S.head[1] += 0.28 * sin(k * PI); } },
    // for whoever it may be: a second cloth on the seat beside her, and the half on it
    eveSecond: { ...DOWN, L: flat(1, 0.13, 0.19), R: { h: [-0.120, 0.520, 0.100], e: [-1, -0.2, -0.4], f: [0.10, -0.50, 0.80], p: [0.8, -0.5, -0.2], g: 0.50, ix: 0.40, th: 0.70 }, live(S, t, p) { beside(S, p.eve.go, p.eve.to); } },
    eveGives: { ...DOWN, L: flat(1, 0.13, 0.19), R: pinch(-1, 0.060, 0.500, MID), live(S, t, p) { beside(S, p.eve.go, p.eve.to); } },
    // her hands on the top of the wheel, she comes forward between them
    eveUp: { ...LOW, spine: [0.20, 0, 0], chest: [0.14, 0, 0], neck: [-0.10, 0, 0], head: [-0.30, 0, 0], live(S, t, p) { const r = p.rim; for (const [k, g] of [["L", 1], ["R", -1]]) { const q = g > 0 ? 0.95 : PI - 0.95, x = 0.158 * Math.cos(q), y = 0.158 * sin(q); S[k] = { h: [r.x + x + g * 0.020, r.y + y * 0.80 - 0.012, r.z + y * 0.60 - 0.062], e: [g, -0.9, -0.2], f: [-0.45 * g, 0.40, 0.80], p: [-0.35 * g, -0.72, 0.60], g: 0.70, th: 0.55 }; } S.spine[0] += 0.006 * sin(t * 1.3); } },
};
const PARKS = { lamp: 1.1, cloth: 2.2, corner: 3.9, takes: 4.9, unwrap: 5.8, cut: 7.9, away: 10.2, up: 12.6, stays: 13.9, end: 20 }, TWO = { ...PARKS, second: 10.2, gives: 12.3, up: 14.4, stays: 15.7, end: 21.8 }; delete TWO.away;
const CAMS = wide => wide ? { in: { at: [-0.10, 1.52, 1.10], to: [0.33, 0.86, 0.02], fov: 46 }, front: { at: [0.33, 1.45, 2.5], to: [0.33, 1.02, 0.1], fov: 30 }, seat: { at: [0.02, 1.46, 0.98], to: [0.06, 0.80, 0.06], fov: 56 } } : { in: { at: [0.20, 1.50, 1.22], to: [0.33, 0.84, 0.04], fov: 62 }, front: { at: [0.33, 1.45, 2.5], to: [0.33, 1.10, 0.1], fov: 44 }, seat: { at: [0.06, 1.66, 1.12], to: [0.10, 0.76, 0.10], fov: 74 } };
export { POSES as WHEEL };          // (what she does at the wheel, on her lap: they read p.eve)
export function evening(p, car, o = {}) {
    Object.assign(p.def.poses, POSES); const S = p.eve = { cloth: 0, takes: 0, l: 0, r: 0, cut: 0, away: 0, shut: 0, high: 0, go: 0, to: null }, two = !!o.two, plan = two ? TWO : PARKS, second = two ? mat() : null, from = o.from ?? 40, v = o.speed ?? 3.4, lane = o.lane ?? 2.3, side = car.driver, obj = new THREE.Group(); obj.name = "Evening"; obj.add(car.obj); car.obj.position.set(0, 0, 0); car.obj.rotation.set(0, 0, 0);
    p.in(car, "driver"); p.holds({ pen: 0, book: 0, rule: false }).coat(0).pose("eveCloth", 0); for (let i = 0; i < 4; i++) p.update(1 / 30, { sit: true });
    // the lap: what's on it lies on the cloth
    const cloth = spread(p), lie = cloth.userData.height, roll = rolls(cloth), wrap = paper(), l = lunch(0), pack = new THREE.Group(), packet = new THREE.Group(); let top = 0; for (let x = -0.13; x <= 0.131; x += 0.02) for (let z = MID - 0.07; z <= MID + 0.071; z += 0.02) top = Math.max(top, lie(x, z)); top += 0.012; S.high = top - 0.470;
    pack.add(wrap.obj, l.obj); l.obj.position.y = 0.003; pack.scale.setScalar(0.92); side.add(pack); p.obj.add(cloth); roll(0); wrap.open(0, 0); const flap = wrap.left; p.pose("wheel", 0);
    const lamp = o.light ? new THREE.SpotLight("#ffe0ae", 0, 2.4, 1.3, 0.6, 1.2) : null, LAMP = new V(0, 1.30, 0.48); if (lamp) { lamp.position.copy(LAMP); lamp.target.position.set(0.10, 0.60, -0.22); car.obj.add(lamp, lamp.target); }
    // when: how long each part of the driving takes
    const t0 = Math.max(0, from + OVER - SLOW) / v, tOver = t0 + 2 * SLOW / v, tBack = tOver + 0.75, tInch = tBack + 2.1 + 0.55, tStands = tInch + 0.95, AT = { comes: 0, over: tOver, back: tBack, inch: tInch, stands: tStands }; for (const k of Object.keys(plan).sort((a, b) => plan[a] - plan[b])) AT[k] = tStands + plan[k]; if (two) AT.away = 1e9;
    const NAMES = Object.keys(AT).filter(k => k !== "end" && AT[k] < 1e8), zAt = t => t < t0 ? -from + v * t : t < tOver ? OVER - SLOW * (1 - (t - t0) / (tOver - t0)) ** 2 : t < tBack ? OVER : t < tInch ? lerp(OVER, BACK, ease((t - tBack) / 2.1)) : lerp(BACK, 0, ease((t - tInch) / 0.75)), xAt = z => lane * (1 - ease((z + 12.5) / 11)), q = new V();
    const E = { obj, t: 0, now: "", at: AT, secs: AT.end, done: false, cloth, pack, lunch: l, lamp: 0, on: null, house: o.house || null, cams: CAMS, lampAt: u => car.obj.localToWorld(u.copy(LAMP)) };
    let z = zAt(0), nod = 0, nodV = 0, was = 0; const k = (n, a, b) => clamp((E.t - AT[n] - a) / (b - a)), look = (x, y, zz, only) => { p.only = only; p.look(car.obj.localToWorld(new V(x, y, zz))); }, lap = () => { p.only = 0.9; p.look(side.localToWorld(new V(0, 0.44, MID))); }, pose = (n, s) => p.pose(n, s);
    const HOUSE = () => E.house || car.obj.localToWorld(new V(7, 9, 14));
    const GO = {
        comes() { pose("wheel", 0.3); p.feel("level"); look(0.33, 1.05, 12, 0); }, over() { look(-1.4, 0.85, 2.0, 0); p.feel("think"); }, back() { look(-2.2, 1.15, -1.6, 0); p.feel("busy"); }, inch() { look(0.30, 0.55, 2.7, 0); p.feel("aim"); }, stands() { look(0.33, 1.05, 12, 0); p.feel("content"); },
        lamp() { pose("eveLamp", 0.45); p.feel("level"); }, cloth() { pose("eveCloth", 0.5); lap(); p.feel("busy"); }, corner() { pose("eveCorner", 0.4); }, takes() { pose("eveTakes", 0.35); }, unwrap() { pose("eveOpen", 0.35); }, cut() { pose("evePocket", 0.35); }, away() { pose("eveAway", 0.45); p.feel("busy"); },
        second() { pose("eveSecond", 0.40); side.add(second.obj); }, gives() { pose("eveGives", 0.35); },
        up() { pose("eveUp", 1.1); p.feel({ browL: 0.28, browR: 0.28, smile: 0.10, head: [0, 0, 0] }); p.only = 0; p.look(HOUSE()); }, stays() { p.only = 0; p.look(HOUSE()); },
    };
    let cutPose = 0; const world = new THREE.Vector3();
    E.update = dt => {
        E.t = Math.min(AT.end, E.t + dt); const t = E.t; for (let i = 0; i < NAMES.length; i++) if (t >= AT[NAMES[i]] && NAMES.indexOf(E.now) < i) { E.now = NAMES[i]; GO[E.now](); if (E.on) E.on(E.now); } E.done = t >= AT.end;
        // the car
        const z1 = zAt(t), dz = z1 - z, x = xAt(z1), sl = (xAt(z1 + 0.05) - xAt(z1 - 0.05)) / 0.1, sl2 = (xAt(z1 + 0.9) - xAt(z1 + 0.7)) / 0.2, sp = dt > 0 ? dz / dt : 0; z = z1; car.obj.position.set(x, 0, z1); car.obj.rotation.y = Math.atan(sl); car.steer = clamp((Math.atan(sl2) - Math.atan(sl)) * 6, -1, 1) + (t > AT.back && t < AT.inch ? 0.10 * sin((t - AT.back) * 3) : 0); p.steer = -car.steer; car.roll += dz; car.speed = Math.abs(sp) / 18;
        if (dt > 0) { const a = clamp((sp - was) / dt, -6, 6); was = sp; for (let i = 0; i < 4; i++) { const h = dt / 4; nodV += (-60 * nod - 9 * nodV - a * 0.35) * h; nod += nodV * h; } car.B.body.rotation.x = -clamp(nod, -0.03, 0.03); }
        const off = k("stands", 0.55, 0.85); car.blink = t > AT.over - 4.2 && t < AT.stands + 0.3 ? -1 : 0; car.brake = off ? 0 : t < t0 || (t > AT.back + 0.05 && t < AT.back + 1.6) || (t > AT.inch && t < AT.inch + 0.4) ? 0 : 1; E.lamp = k("lamp", 0.50, 0.62); car.lights(1 - off, Math.max(0.10 * (1 - off), E.lamp)); if (lamp) lamp.intensity = 1.0 * E.lamp;
        // the lap
        S.cloth = ease(k("cloth", 0.45, 1.6)); roll(S.cloth); cloth.visible = t > AT.cloth + 0.40; cloth.rotation.y = 0.055 * (1 - ease(k("corner", 0.35, 0.85))); S.takes = ease(k("takes", 0.35, 0.85)); pack.visible = t > AT.takes + 0.35; q.set(-0.190, 0.395, MID - 0.060); pack.position.lerpVectors(q, world.set(0, top, MID), S.takes); pack.position.y += 0.05 * sin(S.takes * PI);
        S.shut = ease(k("away", 0.35, 0.90)); S.away = ease(k("away", 1.0, 1.75)); S.l = k("unwrap", 0.35, 1.05) * (1 - S.shut); S.r = k("unwrap", 1.10, 1.80); wrap.open(S.l, S.r);
        const after = two ? AT.second : AT.away, has = t > AT.cut + 0.35 && t < after - 0.12; if (has !== !!p.has.rule) p.holds({ rule: has }); const c = t < AT.cut + 0.45 ? 0 : t < after - 0.45 ? 1 : 2; if (c !== cutPose) { cutPose = c; if (c === 1) pose("eveCut", 0.45); else if (c === 2 && t < after) pose("evePocket", 0.35); } S.cut = k("cut", 0.95, 1.75); l.cut(0.024 * ease(k("cut", 1.55, 1.85)));
        const b = l.half[1]; if (S.away > 0 && b.parent !== packet) { side.add(packet); packet.scale.copy(pack.scale); packet.add(flap, b); l.half[0].position.x = -0.012; b.position.set(0.012, 0.003, 0); } if (packet.parent) { packet.position.set(0.170 * S.away, top + 0.055 * sin(S.away * PI) - 0.20 * ease(k("away", 1.35, 1.9)), MID - 0.055 * S.away); packet.rotation.z = -0.5 * S.away; packet.visible = t < AT.away + 1.9; }
        if (two) {
            // (where the thing in her right hand is; go: how far she leans over)
            const B = second.obj, h = l.half[0], a = ease(k("second", 0.45, 1.10)), f = k("second", 1.25, 1.75), g = ease(k("gives", 0.45, 1.25)), away_ = ease(k("gives", 1.45, 2.05)); B.visible = t > AT.second + 0.30; B.position.set(lerp(-0.130, SEAT[0], a), lerp(0.470, SEAT[1], a) + 0.10 * sin(a * PI), lerp(0.110, SEAT[2], a)); second.open(f);
            if (t > AT.gives) { if (h.parent !== side) { side.updateWorldMatrix(true, true); side.attach(h); E.h0 = h.position.clone(); } h.rotation.y = -PI / 2 * g; h.position.set(lerp(E.h0.x, SEAT[0], g), lerp(E.h0.y, SEAT[1] + 0.004, g) + 0.11 * sin(g * PI), lerp(E.h0.z, SEAT[2] + 0.036, g)); l.half[1].position.x = -0.012 * g; }
            if (t < AT.gives) { S.go = a * (1 - ease(k("second", 1.75, 2.1))); S.to = [B.position.x, B.position.y + 0.012, B.position.z + 0.090 * (2 * ease(f) - 1) * (f > 0 ? 1 : 0) + (f > 0 ? 0 : -0.090) * a * ease(k("second", 1.0, 1.25)) ]; S.to[1] += 0.09 * sin(ease(f) * PI); if (t > AT.second + 1.75) { const q = ease(k("second", 1.75, 2.1)); S.to = mix3(S.to, [-0.085, 0.530, MID], q); } }
            else { const q = ease(k("gives", 0, 0.4)); S.go = g * (1 - away_); S.to = mix3(mix3([-0.085, 0.530, MID], [h.position.x - 0.030 * (1 - g), h.position.y + 0.045, h.position.z - 0.036 * g], q), [-0.110, 0.480, 0.190], away_); }
        }
        if (E.now === "stays" && E.house) p.look(E.house); car.update(dt); p.update(dt, { sit: true }); return E;
    };
    E.skip = n => { const to = n ? AT[n] + 0.01 : AT.end; E.t = Math.min(E.t, to); while (E.t < to - 1e-4) E.update(Math.min(1 / 20, to - E.t)); p.pose(p.cur.name, 0); return E; };
    E.stop = () => { for (const m of [cloth, pack, packet, l.half[0], l.half[1]]) m.removeFromParent(); if (second) { second.obj.removeFromParent(); second.dispose(); } if (lamp) lamp.removeFromParent(), lamp.target.removeFromParent(); wrap.dispose(); flap.traverse(m => m.geometry && m.geometry.dispose()); cloth.geometry.dispose(); p.holds({ rule: false }); car.B.body.rotation.x = 0; car.brake = 0; car.blink = 0; p.pose("wheel", 0.4); };
    E.update(0); return E;
}
