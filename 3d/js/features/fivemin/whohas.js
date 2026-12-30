// features/fivemin/whohas.js — 6.7 WHO HAS BUNIM?, the first of its three pictures: the hump, a little dry again, puddles, and the bus (chapter 6; played by rope.js on ropeset.js; try=rope&from=who). whodrive.js is the way there, thirtynine.js the lobby.
// Mirel sits in the bus door and empties her shoe. It takes a while. Then somebody asks the question, and they run.
import * as THREE from "three";
import { fade } from "./stage.js";
import { facts } from "./state.js";
import * as A from "../../audio.js";
import * as B from "./props.js";
import * as FOLK from "./people.js";
import { kit as K } from "./rope.js";
import { ROPE } from "./ropeset.js";
import { rides } from "./over.js";
const V = THREE.Vector3, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), _a = new V();
/** dry: how high the hump is out of the water · car: where hers stands, its nose toward home · sit: how far in the bus door the two sit (the bus's own metres: x, z of Mirel, of the bubby) · run: how fast (m/s) · gap: one after the other through the door (s) · pour: how long a shoe takes */
export const WHO = { dry: 0.075, car: [0.35, -4.2], sit: [1.00, -2.13, -1.67], pad: 0.05, run: 2.5, gap: 0.62, pour: 7.5, goes: 3.6 };

export const SHOT = {
    hump7: { t: [[-0.3, 1.95, -9.5], [-3.85, 0.72, -5.35], 50], w: [[0.2, 1.85, -9.7], [-3.25, 0.85, -5.2], 38], drift: [-0.06, 0, 0.03] },
    shoe7: { t: [[-2.50, 1.05, -6.55], [-3.84, 0.66, -5.40], 46], w: [[-2.50, 1.05, -6.55], [-3.70, 0.76, -5.30], 34] },
    two7: { t: [[-1.75, 1.14, -5.40], [-4.05, 0.94, -5.52], 38], w: [[-1.75, 1.12, -5.42], [-4.00, 1.05, -5.53], 21] },
    finger7: { t: [[-3.02, 1.40, -4.90], [-2.36, 1.20, -3.55], 40], w: [[-3.02, 1.38, -4.90], [-2.20, 1.22, -3.50], 31] },
    all7: { t: [[-3.30, 1.26, -4.75], [-1.9, 1.24, -4.70], 58], w: [[-3.45, 1.35, -5.55], [-1.0, 1.10, -5.40], 58], up: [0, 0, -0.72] },
    me7: { t: [[-2.05, 1.10, -5.35], [-3.98, 1.04, -5.74], 25], w: [[-2.05, 1.08, -5.35], [-3.95, 1.06, -5.66], 19] },
    run7: { t: [[1.4, 2.5, -11.2], [-3.2, 0.75, -4.8], 50], w: [[1.6, 2.2, -11.4], [-2.6, 0.8, -4.4], 40] },
    goes7: { t: [[0.55, 2.25, -11.6], [-2.55, 1.0, 0.5], 56], w: [[1.6, 1.7, -10.2], [-1.9, 1.05, 2.0], 40] },
};

/** Where everybody stands when it begins: [x, z]. */
const STAND = { zaidy: [-3.45, -7.55], bubbe: [-3.10, -8.15], leibish: [-3.05, -2.75], bathrobe: [-0.95, -4.70], fraidy: [-2.30, -3.35], judge: [-1.55, -2.75], feldstein: [-0.95, -3.75] };
/** …and when it's quiet: they've all come closer. */
const ROUND = { fraidy: [-2.05, -4.55], bathrobe: [-1.85, -5.20], zaidy: [-1.90, -5.88], bubbe: [-2.05, -6.50], leibish: [-1.15, -4.85], judge: [-1.20, -5.55], feldstein: [-1.25, -6.22] };
/** In the bus: [x, z] in its own metres (y: how high they stand) */
const ABOARD = { fraidy: [-0.50, -0.45], bathrobe: [-0.50, 0.70], leibish: [0.60, 1.85], judge: [0.60, 0.70], bubbe: [0.60, -0.45], zaidy: [-0.50, 1.85], feldstein: [0.10, -1.35], bubby: [-0.45, -1.25] };

/** One shoe of the pair by itself: the half of it that lies on that side. */
function one(side) { const m = FOLK.mirelShoes(), g = m.geometry = m.geometry.clone(), P = g.attributes.position, ix = g.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (Math.sign((P.getX(ix[i]) + P.getX(ix[i + 1]) + P.getX(ix[i + 2])) / 3) === side) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); const c = new V(); let n = 0; for (const i of keep) { c.x += P.getX(i); c.z += P.getZ(i); n++; } g.translate(-c.x / n, 0, -c.z / n); m.soaked && m.soaked(); return m; }
/** What comes out of it: a thread of water, thick at first, then drops. */
function water(N) { const m = new THREE.MeshStandardMaterial({ color: "#b9cfe6", roughness: 0.08, transparent: true, opacity: 0.72, emissive: "#54708c", emissiveIntensity: 0.35 }), s = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.017, 1, 8).translate(0, -0.5, 0), m), d = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), m); d.scale.y = 1.5; N.P.scene.add(s, d); K.own(s); K.own(d); s.visible = d.visible = false; return { s, d, t: 0, off() { s.visible = d.visible = false; } }; }

export async function whohas(N) {
    const { P } = N, W = N.who, M = W.mirel, m = M.f, Y = W.bubby, bus = P.bus, lb = P.mb, D = N.drive = { v: 0 }; N.phase = "who"; N.key = true; N.lt = true; P.level(-WHO.dry); P.at(...WHO.car, PI); P.busLamp.userData.k = 6; P.busLamp.position.z = -0.9; lb.step.visible = false; N.road = 0.5; N.beamAt = [0, 17, -640, 13, 0]; N.lightAt = 7;
    N.lamp.free(); N.lamp = K.lamp(facts().went === "lulu"); K.hooked();      // (she hung it there; from now on it hangs there)
    const spot = (x, z, y = 0, o = new V()) => P.fromBus(x, y, z, o), face = () => K.headOf({ f: P.L }), aboard = new Map(); let shut = 0, shuts = 0, go = 0, pour = null, drops = null;
    // (a blanket out of the bus, folded: it's hard, and wet)
    { const q = B.box(0.40, 0.055, 0.86, "#5b6270", WHO.sit[0] - 0.12, P.mb.DOOR.floor + 0.027, (WHO.sit[1] + WHO.sit[2]) / 2); bus.add(q); K.own(q); }
    N.each = dt => {
        A.updateEngine(0, 0, 0, 0, false, true); shut = lerp(shut, shuts, tau(dt, 3.0)); lb.shut(shut); if (go) { D.b = lerp(D.b || 0, 5.2, tau(dt, 0.55)); bus.position.x += Math.sin(bus.rotation.y) * D.b * dt; bus.position.z += Math.cos(bus.rotation.y) * D.b * dt; bus.rotation.y = lerp(bus.rotation.y, 0.12, tau(dt, 0.6)); }
        for (const [p, [x, y, z]] of aboard) { bus.updateMatrixWorld(); spot(x, z, 0, _a); p.x = _a.x; p.z = _a.z; p.y = y; }
        K.hooked(); if (M.rides) rides(N); if (pour) pour(dt); if (drops) drops(dt);
    };
    // (her purse stands beside her: she needs both hands)
    let bag = null, hers = null; const purse = () => { bag = m.giveBag(); const g = new THREE.Box3().setFromObject(bag); bag.position.set(M.x + 0.16, -P.deep - g.min.y + 0.004, M.z - 0.23); bag.rotation.y = h + 0.25; P.scene.add(bag); bag.traverse(o => { if (o.isMesh) P.set.own(o.geometry); }); };
    // ── who is where ── the two in the door; everybody else round about, wet to the knees
    const h = PI / 2 + ROPE.bus[2]; for (const k in STAND) { const [x, z] = STAND[k], p = W[k]; K.put(p, x, z, Math.atan2(-3.9 - x, -5.5 - z)); p.look = m.B.head; p.f.pose("stand", 0); p.holds = p.march = false; p.rope = 0; }
    const Mk = W.malka; K.put(Mk, 0, 0, 0); aboard.set(Mk, [-0.62, 0.25, -2.72]); Mk.h = ROPE.bus[2] + 0.35; Mk.look = null; Mk.f.wear({ pad: false, pen: false });
    { const p = spot(WHO.sit[0] - 0.30, WHO.sit[1]); K.put(M, p.x, p.z, h - 0.10, WHO.pad); m.wear({ shoes: false }); m.soaked(0.35); purse(); m.pose("bench", 0); M.sits = true; } Y.f.wear({ umbrella: false }); K.put(Y, -2.05, -7.0, -2.0); Y.look = null;
    const shoe = one(1), pair = one(-1), run = water(N); P.scene.add(shoe, pair); K.own(shoe); K.own(pair); pair.position.set(M.x + 0.62, -P.deep, M.z + 0.24); pair.rotation.y = 1.1;
    // ── the shoe: both hands, and it turns over; and there's more in it than one would think ──
    let t = 0, sound = 0; pour = dt => {
        t += dt; const s = Math.sin(M.h), c = Math.cos(M.h), at = (x, y, z) => ({ x: M.x + c * x + s * z, y: y - P.deep + M.y, z: M.z - s * x + c * z }), over = ease((t - 0.6) / 1.0), shake = Math.max(0, Math.sin(t * 2.1)) ** 6 * Math.sin(t * 34) * 0.012 * (t > 3 ? 1 : 0), y = 0.72 + shake, g = at(0.02, y, 0.42); shoe.position.set(g.x, g.y, g.z); shoe.rotation.set(0, M.h + 0.5, 0); shoe.rotateX(lerp(0.1, 2.35, over));
        m.hand = { ...at(0.088, y + 0.02, 0.38), w: 1, left: true, g: 0.7 }; m.hand2 = { ...at(-0.045, y + 0.01, 0.38), w: 1, left: false, g: 0.7 }; const w = cl((t - 1.1) / 0.3) * (1 - 0.75 * ease((t - WHO.pour + 3) / 3)), top = g.y - 0.02, x = g.x + s * 0.07, z = g.z + c * 0.07, thin = t > WHO.pour;
        run.s.visible = over > 0.6 && !thin; run.s.position.set(x, top, z); run.s.scale.set(w * (1 + 0.2 * Math.sin(t * 23)), top + P.deep, w * (1 + 0.2 * Math.sin(t * 19 + 1))); const u = t % 0.9, q = top - u * u * 4.9; run.d.visible = thin && q > -P.deep; run.d.position.set(x, q, z);
        if (over > 0.6 && (sound -= dt) < 0) { sound = thin ? 0.9 : 0.42; N.M.play("wade-out", { vol: thin ? 0.12 : 0.28, rate: 1.35 + Math.random() * 0.2, take: 1 + Math.floor(Math.random() * 3) }); P.rings(x, z, 0.3); }
    };
    M.look = shoe.position; m.feel("calm"); K.cut("hump7"); N.log.push("shoe"); void K.walkTo(Y, [{ x: -3.0, y: 0, z: -6.7 }, { x: -3.35, y: 0, z: spot(1, WHO.sit[2]).z, h }], 0.95); await K.when(() => !Y.path.length && Y.turn === undefined, 7);
    { const p = spot(WHO.sit[0] - 0.30, WHO.sit[2]); void Y.f.pose("sit", 0.9); Y.sits = true; const x0 = Y.x, z0 = Y.z, h0 = Y.h, t0 = N.t; Y.carry = () => { const k = ease((N.t - t0) / 0.9); Y.x = lerp(x0, p.x, k); Y.z = lerp(z0, p.z, k); Y.y = WHO.pad * k; Y.h = lerp(h0, h + 0.12, k); }; } await K.wait(1.1);
    K.cut("shoe7"); N.log.push("sat"); Y.f.wear({ bag: false }); hers = FOLK.handbag(); hers.position.set(Y.x + 0.18, -P.deep, Y.z - 0.30); hers.rotation.y = h - 0.3; P.scene.add(hers); hers.traverse(o => { if (o.isMesh) P.set.own(o.geometry); }); Y.look = shoe.position; await K.wait(3.4);
    // ── four sentences, and sixty years in them ──
    K.cut("two7"); await K.wait(1.0); Y.look = { x: -1.2, y: 0.5, z: -6.2 }; await K.wait(0.5); await K.says("whosaidit", Y); await K.wait(1.1); M.look = K.headOf(Y); await K.wait(0.4); await K.says("didiwanttea", Y); await K.wait(1.4); await K.says("didyougetit", M); await K.wait(0.6); Y.look = K.headOf(M); await K.wait(0.7); await K.says("nonever", Y); await K.wait(1.6);
    // ── a finger with nothing on it ──
    const F = W.fraidy; K.cut("finger7"); N.log.push("finger"); { const s = Math.sin(F.h), c = Math.cos(F.h), y = 0.98 - P.deep, h1 = { x: F.x - c * 0.12 + s * 0.34, y, z: F.z + s * 0.12 + c * 0.34 }, t0 = N.t; F.carry = () => { F.f.hand2 = { ...h1, w: ease((N.t - t0) / 0.7) * (F.down ? 1 - ease((N.t - F.down) / 0.4) : 1), left: false, g: 0.02 }; }; F.look = new V(h1.x, h1.y + 0.05, h1.z); } await K.wait(2.3);
    F.look = m.B.head; await K.wait(0.35); await K.says("whohasbunim", F); await K.wait(0.5);
    for (const k in ROUND) { const p = W[k], [x, z] = ROUND[k]; p.look = null; K.put(p, x, z, k === "fraidy" ? -2.6 : Math.atan2(-2.5 - x, -4.6 - z)); } K.cut("all7"); N.log.push("quiet"); await K.wait(0.7); let i = 0; for (const k of ["judge", "leibish", "bathrobe", "feldstein", "zaidy", "bubbe", "fraidy"]) { const p = W[k]; void K.when(() => false, 0.16 * i++).then(() => { p.look = Y.f.B.head; p.turn = Math.atan2(Y.x - p.x, Y.z - p.z); }); } M.look = Y.f.B.head; N.lookL = Y.f.B.head; await K.wait(2.1);
    for (const k in ROUND) W[k].x += 0.65; W.bathrobe.z += 0.7; K.cut("me7"); Y.look = null; await K.wait(1.0); Y.look = F.f.B.head; await K.says("dontlookatme", Y); await K.wait(0.55);
    // ── and then they run ── in what they have on their feet
    F.down = N.t; N.log.push("run"); N.M.play("bus-answers", { vol: 0.8 }); K.cut("run7"); run.off(); pour = null; m.hand2 = null; pair.visible = false; bag.visible = hers.visible = false; m.wear({ bag: true }); Y.f.wear({ bag: true }); for (const k in STAND) W[k].look = null; Y.look = M.look = N.lookL = null;
    Y.carry = null; Y.sits = false; void Y.f.pose("stand", 0.35); void m.pose("stand", 0.35); M.sits = false; M.y = Y.y = 0; { const p = spot(1.45, WHO.sit[1]), q = spot(1.40, WHO.sit[2]); M.x = p.x; M.z = p.z; Y.x = q.x; Y.z = q.z; }
    M.carry = () => { const s = Math.sin(M.h), c = Math.cos(M.h), g = { x: M.x + c * 0.20 + s * 0.24, y: 0.92 - P.deep, z: M.z - s * 0.20 + c * 0.24 }; m.hand = { ...g, w: 1, left: true, g: 0.8 }; shoe.position.set(g.x, g.y - 0.08, g.z); shoe.rotation.set(0.5, M.h, 0); }; const [cx, cz] = WHO.car;
    // (hers: to the seat beside Lulu)
    void K.walkTo(M, [{ x: cx - 1.35, y: 0, z: cz + 0.10, h: PI / 2 }], WHO.run * 0.92);
    const line = ["fraidy", "bubby", "judge", "bathrobe", "leibish", "zaidy", "bubbe", "feldstein"]; let inn = 0; line.forEach((k, n) => { const p = W[k]; void (async () => {
        const first = k === "fraidy" || k === "bubby"; await K.wait(first ? n * 0.25 : 0.15 + 0.1 * n); const a = spot(2.05 + 0.10 * (n % 3), -1.9 + (n % 2 ? 0.25 : -0.15)); await K.walkTo(p, [{ x: a.x, y: 0, z: a.z }], WHO.run); await K.when(() => inn >= n, 9); inn = Math.max(inn, n); const b = spot(1.05, -1.9), c = spot(0.35, -1.7), y = P.mb.DOOR.floor; void K.when(() => false, WHO.gap).then(() => { inn = n + 1; }); await K.walkTo(p, [{ x: b.x, y: y * 0.7, z: b.z }, { x: c.x, y, z: c.z }], 1.9); p.f.pose(k === "bubby" ? "stand" : "stand", 0.2); const [x, z] = ABOARD[k]; aboard.set(p, [x, y, z]); p.h = bus.rotation.y; p.in = true; N.log.push("in:" + k);
    })(); });
    await K.when(() => inn >= 7, 14); N.M.play("bus-goes", { vol: 0.9 }); go = 1; N.log.push("rolls"); await K.wait(0.7); M.path = []; M.turn = undefined; M.carry = null; m.hand = null; shoe.visible = false; m.pose("sit", 0); M.sits = M.rides = true; K.cut("goes7"); await K.wait(0.8); shuts = 1; N.M.play("door-shut", { vol: 0.5, late: 0.5 }); await K.wait(WHO.goes - 1.0); await fade(1, 0.5); N.log.push("over"); N.over = true; if (N.empty) N.empty();
}
