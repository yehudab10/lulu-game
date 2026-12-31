// features/athome/glasses.js — THE GLASSES (season 2, 2.3; docs/next/home/housewarming.md): in the middle of the loudest laugh the glass at the empty chair begins to ring, then the one beside it. One after another they stop, Bubbe last. What's left is a hum,
// and it was there before: it has come up under the laughing. They all look at Mrs. Adler. "That's not me." Then orange light, high up on the wall first, and again, and then on their faces. Whatever one touches now: they all go to the window (Dina, if nobody touches anything).
//     const Z = glasses(N)      N: the evening (evening.js), in the middle of its laugh.   Z.update(dt, P) · Z.lens(): the camera, after the evening has set it · Z.has(name): who's on their feet · Z.free()      Z.step: "hush" → "still" → "said" → "light" → "go" → "out"
// How a body does it is guests.js (hushes, atWindow). The motors are the same recording as down in the street (towsound.js), heard through a pane. When the last of them stands at the glass, the hum stops: then it's the hooks' turn.
import * as THREE from "three";
import { rumble, input } from "../../input.js";
import * as talk from "../fivemin/talk.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { hushes, atWindow, LONG } from "../fivemin/guests.js";
import { D } from "../realestate/rooms.js";
import { tone } from "./sound.js";
NEEDS.homeglass = ["engine-idle", "laugh", "room-full"];
export const fetches = () => load("homeglass"), ORANGE = "#FF8A1E";
const V = THREE.Vector3, PI = Math.PI, sin = Math.sin, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), soft = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);
/** Seconds. gap: from one who stops laughing to the next · before: her hands are up, and nobody says anything yet · after: she has said it, and nobody says anything yet · turn: from one orange light to the next (the trucks' lamps turn once in 1.9 s) · wall: so many go by up there before one comes down onto the faces · waits: then it's the player's; and nobody does anything: Dina · first: how long she's alone on the way · most: they're at the window by then, whoever has got stuck · hums: how long the hum takes to come up */
/** Upright, at the window: so much higher than their eyes, a meter away, is what they look at */
const LOOKS = 0.60;
export const GLASS = { gap: 0.42, before: 0.95, after: 1.25, turn: 1.9, wall: 2, waits: 4.2, first: 0.9, most: 6.5, hums: 9 };
const GAIT = { bubbe: 2.2, zaidy: 1.9, adler: 2.6, six: 2.1, marisol: 2.3, robe: 2.1, kaminer: 2.0, ima: 2.4, lulu: 2.7, dina: 2.6 }, FINE = [2637, 2349, 2794, 2093, 2489, 3136, 2217, 2960, 1976];
/** A bar of light without edges, for the wall */
function bar(own) { const c = document.createElement("canvas"); c.width = 64; c.height = 32; const x = c.getContext("2d"), p = x.createImageData(64, 32); for (let v = 0; v < 32; v++) for (let u = 0; u < 64; u++) { const a = Math.max(0, 1 - Math.abs(u - 31.5) / 31.5), b = 1 - v / 31, k = a * a * (3 - 2 * a) * (0.25 + 0.75 * b) * Math.min(1, (31 - v) / 9), i = (v * 64 + u) * 4; p.data[i] = p.data[i + 1] = p.data[i + 2] = 255 * k; p.data[i + 3] = 255; } x.putImageData(p, 0, 0); return own(new THREE.CanvasTexture(c)); }

export function glasses(N) {
    const R = N.R, set = N.set, T = R.table, L = N.L, own = q => { set.own(q); return q; }, names = Object.keys(N.G), M = mouth(), free_ = [...Array(9).keys()].find(i => !N.S.on(i)) ?? 0, all = names.map(n => N.G[n].g).concat(L), H = hushes(all, { tb: T, first: free_, gap: GLASS.gap });
    const m = new THREE.Mesh(own(new THREE.PlaneGeometry(1, 1)), own(new THREE.MeshBasicMaterial({ color: ORANGE, map: bar(own), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); m.name = "Orange"; m.renderOrder = 3; m.visible = false; set.add(m);
    const Z = { step: "hush", t: 0, u: 0, H, M, n: 0, near: 0, tilt: 0, by: "", log: [], who: new Map(), seen: null, orange: 0, first: free_ }, to = s => { Z.step = s; Z.u = 0; Z.log.push([s, Z.t]); }, warm0 = N.warm, eye = new V(), side0 = R.side.position.clone();
    if (!N.fell) { N.spoon.falls(); N.fell = true; } talk.hush(); for (const g of all) if (g.now !== "roar") g.does("roar", 0.25, 1);
    // ── the player's: anything at all ──
    const touch = () => { if (Z.open) go("hand"); }; N.still.el.addEventListener("pointerdown", touch);

    // ── what one hears ──
    const loud = () => all.reduce((s, g) => s + (g.now === "roar" ? 1 : 0), 0) / all.length;
    const sound = dt => {
        const l = loud(), k = ease(Z.t / GLASS.hums), end = Z.step === "go" ? clamp(1 - (Z.there - 0.55) * 1.6) : Z.step === "out" ? 0 : 1, quiet = H.eyes ? 1 : 0; Z.hum = (0.10 + 0.34 * k + (Z.step === "light" || Z.step === "go" ? 0.12 : 0)) * end; Z.laugh = l;
        M.to("engine-idle", Z.hum, { rate: 0.72, hz: 420, tc: end < 1 ? 0.12 : 0.5, wide: true }); M.to("room-full", 0.55 * l * l, { tc: 0.25, hz: 5000, wide: true }); if (l > 0.75 && (Z.lt = (Z.lt ?? 0) - dt) <= 0) { Z.lt = 1.3; M.play("laugh", { vol: 0.75, pan: rnd(-0.5, 0.5) }); }
        // the glasses: the first one alone, then more of them; when they all look at her, only a trembling is left, one doesn't hear it any more
        Z.ring = Z.step === "hush" ? 1 - quiet : Math.max(0, (Z.ring || 0) - dt * 1.5); if (Z.ring > 0 && (Z.gt = (Z.gt ?? 0.3) - dt) <= 0) { const on = T.at.map((p, i) => [i, (Z.t - 0.25 - Math.hypot(p[0] - T.at[free_][0], p[1] - T.at[free_][1]) * 0.85) / 0.7]).filter(q => q[1] > 0); Z.gt = on.length ? 0.115 / Math.sqrt(on.length) : 0.05; if (on.length) { const [i, a] = on[Math.floor(Math.random() * on.length)]; tone(FINE[i], 0.20, "sine", 0.026 * clamp(a) * Z.ring * (on.length < 3 ? 1.5 : 1)); } }
        if ((Z.rt = (Z.rt || 0) - dt) <= 0 && Z.hum > 0.2) { Z.rt = 0.24; rumble(0.10, 0.04, 220); } M.tick();
    };

    // ── the orange light: k of its way, from one side to the other. low: it comes down onto them ──
    const lamp = (k, low) => {
        const on = k > 0 && k < 1, e = on ? sin(PI * k) : 0, x = R.x + lerp(-3.3, 3.3, k); Z.orange = e * low; m.visible = on; if (on) { m.material.opacity = 0.62 * Math.pow(e, 0.5); m.position.set(x, 2.32 - 0.35 * low, -D / 2 + 0.10); m.scale.set(3.0, 1.15 + 0.9 * low, 1); m.rotation.z = 0.12; }
        Z.beam = [x, low, e];
    };
    const lights = dt => { Z.lt_ = (Z.lt_ ?? 0) + dt; const k = Z.lt_ / 1.25; if (Z.lt_ >= GLASS.turn) { Z.lt_ -= GLASS.turn; Z.n++; looks(); } lamp(k, Z.n >= GLASS.wall ? 1 : 0); };
    /** the first one: they look up, at where it was · then all of them round, to where it comes from */
    const looks = () => { const up = new V(R.x + 0.6, 2.5, -D / 2 + 0.2), out = new V(R.x, 1.5, D / 2 + 0.2); all.forEach((g, i) => { if (Z.has(g.name)) return; const q = Z.n >= GLASS.wall ? out : up; Z.eyes = Z.n >= GLASS.wall ? "out" : "up"; if (Z.n === 1 || Z.n === GLASS.wall) { g.p.only = 0.25; g.look(q); } }); };

    // ── to the window ──
    const spot = () => { const l = atWindow([...names, "lulu", "dina"], R.wide ? 5 : 3, R.wide ? 0.52 : 0.42), o = {}; for (const [n, [x, z, ry]] of Object.entries(l)) o[n] = [R.x + x, D / 2 + z, ry]; return o; };
    function go(by) {
        if (Z.step !== "light") return; to("go"); Z.by = by; const S = Z.spots = spot(), front = R.z + (R.wide ? 0.95 : LONG / 2 + 0.55), sideX = R.wide ? LONG / 2 + 0.62 : 0.98, set_ = (n, g, o, late) => { const [x, z, ry] = S[n], s = Math.sign(o.x - R.x) || (x < R.x ? -1 : 1), path = []; if (o.z < front - 0.15) { if (Math.abs(o.x - R.x) < sideX) path.push([R.x + s * sideX, Math.min(o.z, R.z)]); path.push([R.x + s * (sideX + 0.05), front]); } path.push([x, z]); Z.who.set(n, { n, g, x: o.x, z: o.z, h: o.h, ry, path, late, up: n === "lulu", v: 0, at: false }); };
        const order = [...names].sort((a, b) => N.G[b].z - N.G[a].z), lag = by === "hand" ? 0 : GLASS.first; order.forEach((n, i) => { const B = N.G[n]; set_(n, B.g, B, lag + i * 0.09); }); { const w = L.obj.getWorldPosition(new V()); set_("lulu", L, { x: w.x, z: w.z, h: L.obj.rotation.y + R.G.rotation.y }, lag + 0.1); }
        // Dina is under the table: out at its front end, and there she is
        const d = N.d, q = R.G.worldToLocal(new V(R.x + (R.wide ? 0.3 : 0), 0, front - 0.1)); if (!d.obj.visible) { d.obj.visible = true; d.obj.position.set(0, 0, 0); } d.pops(q.x, q.z, 0); Z.dina = { from: 0 }; for (const n of names) N.C[N.G[n].seat].left = true;
    }
    const walk = dt => {
        const d = N.d, S = Z.spots.dina; if (Z.dina) { Z.dina.from += dt; const w = d.obj.getWorldPosition(new V()), front = R.z + (R.wide ? 0.6 : LONG / 2 + 0.2); if (w.z > front || Z.dina.from > 1.6) { d.walks(0); Z.who.set("dina", { n: "dina", g: d, x: w.x, z: Math.max(w.z, front), h: 0, ry: S[2], path: [[S[0], S[1]]], late: 0, up: true, v: 0, at: false }); Z.dina = null; } }
        let n = 0; for (const W of Z.who.values()) {
            W.late -= dt; if (W.late > 0) continue; if (!W.up) { W.up = true; W.wait = 0.5; W.g.p.only = 0; W.g.look(null); W.g.lifted(0); W.g.rises(0.5); } if ((W.wait = (W.wait || 0) - dt) > 0) continue; W.g.look(null);
            let s = GAIT[W.n] * dt, dx = 0, dz = 0; const x0 = W.x, z0 = W.z; while (W.path.length && s > 0) { dx = W.path[0][0] - W.x; dz = W.path[0][1] - W.z; const l = Math.hypot(dx, dz), k = Math.min(1, s / Math.max(1e-6, l)); W.x += dx * k; W.z += dz * k; s -= l * k; if (k >= 1) W.path.shift(); }
            const v = Math.hypot(W.x - x0, W.z - z0) / Math.max(1e-6, dt); W.v = v; W.h += wrap((v > 0.2 ? Math.atan2(W.x - x0, W.z - z0) : W.ry) - W.h) * soft(dt, 9); W.g.walks(v > 0.1 ? v : 0); if (!W.path.length && !W.at) { W.at = true; W.g.does(W.n === "dina" ? "peek" : "window", 0.4); if (!R.wide) { const h = W.g.p.socket("head").getWorldPosition(new V()); W.see = new V(h.x + Math.sin(W.ry), h.y + LOOKS, h.z + Math.cos(W.ry)); } } if (W.at) { n++; if (W.see) { W.g.p.only = 0; W.g.look(W.see); } }          /* (upright one sees them from further up, over the long table: across the street instead of straight down, or there are only crowns of hair) */
        }
        for (const W of Z.who.values()) { if (!W.up || W.wait > 0) continue; const o = W.g.obj; if (W.n === "dina" || W.n === "lulu") { /* (they live in the table's own space) */ const q = R.G.worldToLocal(new V(W.x, 0, W.z)); o.position.set(q.x, 0, q.z); o.rotation.set(0, W.h - R.G.rotation.y, 0); } else { o.position.set(W.x, 0, W.z); o.rotation.set(0, W.h, 0); } } return n / (names.length + 2);
    };

    /** the lamp in the room is the trucks' now (after the room has set its own light): high up at the back first, then from outside, through the window, onto their faces */
    Z.shines = () => { const s = R.side, w = Z.dim || 0; if (!w || !Z.beam) return; const [x, low, e] = Z.beam; s.color.set("#FFD9A8").lerp(Z.c1 || (Z.c1 = new THREE.Color("#FF7410")), w); s.distance = 9; s.position.set(x, lerp(2.45, 1.9, low), lerp(-1.6, 3.5, low)); s.intensity = lerp(s.intensity, e * lerp(4.5, lerp(19, 4.5, ease(Z.tilt * 1.3)), low), w);          /* (at the window they're right in front of it) */ };
    Z.has = n => Z.who.has(n);
    /** how warm the room is: what they had together goes out of it as they stop, one after the other */
    Z.warm = () => { const k = Z.step === "hush" ? loud() : 0; return lerp(0.10, warm0, k); };
    /** and how dark it gets then: the lamp on the wall is only a lamp */
    Z.dusk = 0; Z.update = (dt, P) => {
        Z.dusk = lerp(Z.dusk, H.quiet ? 1 : 0, soft(dt, 0.9));
        Z.t += dt; Z.u += dt; if (Z.step === "hush" || Z.step === "still" || Z.step === "said") H.update(dt); else T.shake(0.45 * clamp(1 - (Z.there || 0) * 2), Z.t); lamp(0, 0);
        Z.dim = clamp((Z.dim ?? 0) + (H.quiet ? dt : 0) * 0.8);
        if (Z.step === "hush" && H.no === 2) to("still"); else if (Z.step === "still" && Z.u > GLASS.before) { to("said"); talk.say("notme", 0); } else if (Z.step === "said" && talk.idle() && (Z.gone = (Z.gone || 0) + dt) > GLASS.after) { to("light"); Z.n = 0; Z.lt_ = 0; }
        else if (Z.step === "light") { lights(dt); Z.open = Z.u > GLASS.turn * GLASS.wall + 0.5; if (Z.open) { if (P && (P.confirm || P.interact || P.jump || Math.abs(input.moveX) + Math.abs(input.moveY) > 0.5)) go("hand"); if (Z.u > GLASS.turn * GLASS.wall + 0.5 + GLASS.waits) go("dina"); } }
        else if (Z.step === "go") { lights(dt); Z.there = walk(dt); if (Z.there >= 0.999 && (Z.all = (Z.all || 0) + dt) > 0.7 || Z.u > GLASS.most) to("out"); } else if (Z.step === "out") { lights(dt); walk(dt); if (Z.u > 0.9) Z.over = true; }
        Z.near = clamp(Z.near + (H.eyes && (Z.step === "hush" || Z.step === "still" || Z.step === "said") ? dt / 2.4 : -dt / 1.9)); Z.tilt = clamp(Z.tilt + (Z.step === "go" || Z.step === "out" ? dt / 2.6 : 0)); sound(dt);
    };
    /** closer to her while they all look at her, and back; and down to the glass at the end. (The wall's upper edge stays out of the picture.) */
    Z.lens = () => {
        const c = set.camera, a = ease(Z.near), b = ease(Z.tilt); if (!a && !b) return; const A = N.G.adler, up = R.wide, p = c.position; let fov = c.fov; const r = new THREE.Euler().setFromQuaternion(c.quaternion, "YXZ"); let down = -r.x, yaw = r.y;
        if (a) { eye.set(A.x, 1.02, A.z); p.lerp(eye, a * (up ? 0.30 : 0.34)); fov = lerp(fov, up ? 32 : 46, a); const h = Math.hypot(eye.x - p.x, eye.z - p.z); down = lerp(down, Math.atan2(p.y - eye.y, h), a * 0.80); yaw = lerp(yaw, Math.atan2(p.x - eye.x, p.z - eye.z), a * 0.80); }
        if (b) { down += b * (up ? 0.13 : 0.04); if (!up) { p.y -= b * 0.65; p.z += b * 0.35; } } const least = fov * PI / 360 + Math.atan2(p.y - 2.64, p.z + D / 2); down = Math.max(down, least); c.rotation.set(-down, yaw, 0, "YXZ"); if (Math.abs(c.fov - fov) > 1e-3) { c.fov = fov; c.updateProjectionMatrix(); }
    };
    Z.free = () => { N.still.el.removeEventListener("pointerdown", touch); M.stop(0.15); R.side.position.copy(side0); free("homeglass"); };
    return Z;
}
