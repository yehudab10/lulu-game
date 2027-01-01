// features/athome/smalltable.js — 5.7 before the small front opens, and after the move back (season 2, chapter 5; docs/next/home/downthehall.md): both in smallstreet.js' own set, where the big room, the table, the house on it and she stand K times as large all the time.
//     before(N): the big room and nobody in it, plates half eaten, next door twenty people round one cake. She comes in with the kugel and walks to the light on the table; a bakery, a clock shop, a matchstick with a flag; she doesn't smile any more, the voices sink, the kitchen's door falls shut; the house; the hook. Then smallstreet.js goes on with her still picture
//     after(N): one looks about: the other rooms · the end of her own hall · the drawer · the notebook. A press goes on to the next one; whoever does nothing sees them all as well, and the notebook in any case
// Nobody says a word in it. No music.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as X from "../fivemin/sound.js";
import { kugel } from "../fivemin/upstairs.js";
import { towel } from "./dishtowel.js";
import { Bag, lathe } from "../fivemin/guests.js";
import { makePiece, readyPieces } from "../apartments/pieces.js";
import { isStuff, STUFF } from "../apartments/stuff.js";
import { pic } from "./front.js";
import { V3, PI, cl, lerp, soft } from "./stays.js";
import { tone, noise } from "./sound.js";
import { promptAt } from "../fivemin/night.js";
import { K } from "./smallhouse.js";
import { TOP, BACK as WALL } from "./fullroom.js";
import { page, cover } from "./notebook.js";
export { page } from "./notebook.js";
import { Y } from "./board.js";
X.LOOPS["kitchen-far"] = 12; X.NEEDS.smalltable = ["kitchen-far", "window-hum"];
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), T0 = TOP + Y;
/** The lens, in the big room's own meters (y from the floor; on the table: T0 + …): [upright, sideways], each from, to, fov */
const CAM = {
    room: [[[-0.95, 1.85, 3.35], [0.72, 1.02, -1.4], 58], [[-1.6, 1.85, 3.3], [0.9, 1.0, -1.2], 46]],
    near: [[[-0.75, 1.66, 2.25], [0.92, 1.02, 0.16], 58], [[-1.0, 1.55, 1.75], [0.9, 1.02, 0.22], 42]],
    bakery: [[[0.27, T0 + 0.14, 0.25], [0.40, T0 + 0.052, -0.10], 46], [[0.30, T0 + 0.13, 0.27], [0.44, T0 + 0.050, -0.10], 34]],
    shop: [[[0.20, T0 + 0.13, 0.27], [0.05, T0 + 0.050, -0.10], 46], [[0.26, T0 + 0.12, 0.27], [0.09, T0 + 0.050, -0.10], 32]],
    flag: [[[0.215, T0 + 0.150, 1.36], [-0.035, T0 + 0.085, 0.45], 40], [[-0.92, T0 + 0.150, 1.25], [-0.44, T0 + 0.085, 0.45], 30]],
    house: [[[0.17, T0 + 0.36, 0.68], [-0.125, T0 + 0.205, -0.06], 46], [[0.12, T0 + 0.33, 0.62], [-0.12, T0 + 0.20, -0.06], 36]],
    // (after: into the open house from the lobby up, and close to the last room in her own hall; the drawer; the notebook)
    lobby: [[[-0.16, T0 + 0.09, 0.40], [-0.185, T0 + 0.035, -0.10], 44], [[-0.02, T0 + 0.12, 0.42], [-0.12, T0 + 0.060, -0.10], 38]],
    roof: [[[-0.17, T0 + 0.37, 0.36], [-0.185, T0 + 0.335, -0.10], 44], [[-0.04, T0 + 0.37, 0.40], [-0.12, T0 + 0.325, -0.10], 38]],
    hall: [[[-0.045, T0 + 0.348, 0.155], [-0.058, T0 + 0.322, -0.09], 33], [[0.03, T0 + 0.345, 0.12], [-0.018, T0 + 0.322, -0.09], 34]],
    drawer: [[[0.42, 1.34, 1.93], [0.42, 0.665, 1.565], 46], [[0.42, 1.00, 1.86], [0.42, 0.665, 1.565], 40]],
    note: [[[0.70, 0.63, 2.17], [0.70, 0.585, 1.53], 42], [[0.70, 0.60, 2.03], [0.70, 0.558, 1.53], 28.5]],
};
/** Seconds. idle: she goes on by herself after so long */
const S = { looks: 1.3, idle: 5.5, near: 3.0, street: 6.4, flag: 2.0, face: 3.0, hook: 6.5, swing: 1.25 };
export function needTable() { return Promise.all([X.load("smalltable"), readyPieces(["velvet"])]); }
/** half eaten and still warm: on the table's edge, where nobody'd put a plate who hasn't run off to the kitchen that moment */
const PLATES = [[1.06, 0.82], [0.40, 1.29], [-1.28, -0.36]];
/** What stands about at the big table besides the board: the plates, the drawer (shut) and the notebook on its string. In the big room's own meters */
export function about(N) {
    const own = N.R.own, g = new THREE.Group(), b = new Bag(); g.name = "About"; for (const [x, z] of PLATES) { lathe(b, [[0.001, 0.004], [0.070, 0.004], [0.108, 0.016], [0.112, 0.021], [0.072, 0.011], [0.001, 0.010]], "#f0eadc", x, TOP, z, 24); b.ball(0.034, 0.018, 0.026, "#c9824a", x - 0.026, TOP + 0.026, z + 0.010, 9).ball(0.020, 0.014, 0.018, "#6fae4c", x + 0.030, TOP + 0.022, z - 0.02, 8).box(0.004, 0.004, 0.15, "#d5dade", x + 0.055, TOP + 0.024, z + 0.03, 0.12, 0.5, 0); } const m = b.done("PlatesLeft"); own(m.geometry); g.add(m);
    const T = own(pic(64, 64, (x, w, h) => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,250,240,.55)"); q.addColorStop(1, "rgba(255,250,240,0)"); x.fillStyle = q; x.fillRect(0, 0, w, h); })), fog = PLATES.slice(0, 2).flatMap(([x, z], i) => [0, 1].map(j => { const o = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: T, transparent: true, depthWrite: false, opacity: 0 }))); o.userData = { x, z, a: i * 0.37 + j * 0.5 }; g.add(o); return o; }));
    N.big.add(g); let t = 0; return { g, steam(dt, k = 1) { t += dt; for (const o of fog) { const q = o.userData, u = (t * 0.24 + q.a) % 1; o.visible = k > 0; o.material.opacity = 0.42 * k * Math.sin(u * PI); o.position.set(q.x + 0.02 * Math.sin(t * 1.3 + q.a * 9), TOP + 0.05 + 0.26 * u, q.z); o.scale.set(0.09 + 0.10 * u, 0.16 + 0.12 * u, 1); } } };
}
export function before(N) {
    const P = { over: false, ph: "" }, own = N.R.own, L = N.her, G = N.G, w = () => +(innerWidth >= innerHeight), v = (x, y, z) => new V3(N.big.position.x + x * K, N.big.position.y + y * K, N.big.position.z + z * K), M = X.mouth(); let cam = null, move = null, loud = 0, to = 0.85, hz = 2600, door = 0, shuts = 0, head = false, gone = false;
    const from = o => { const [p, q, f] = CAM[o][w()]; return { p: v(...p), q: v(...q), f }; }, cut = o => { move = null; cam = () => from(o); }, glide = (a, b, secs, mid = 0) => { let t = 0; const k = { over: false }; move = dt => { t += dt; k.over = t >= secs; }; cam = () => { const A = typeof a === "function" ? a() : from(a), B = from(b), e = soft(t / secs); A.p.lerp(B.p, e); A.p.y += mid * K * Math.sin(e * PI); A.q.lerp(B.q, e); A.f = lerp(A.f, B.f, e); return A; }; return () => k.over; };
    // she, in the room's own meters; the kugel in her arms
    const mine = [], C = kugel(mine), D = L.def.poses, arm = (s, o = {}) => ({ h: [s * 0.135, 0.80, 0.262], e: [s, -0.7, -0.35], f: [-s * 0.55, 0.0, 0.85], p: [-s * 0.35, 0.93, 0], g: 0.25, ...o }); mine.forEach(own); D.carry = { ...D.stand, chest: [-0.03, 0, 0], L: arm(1), R: arm(-1) }; D.carryWalk = { ...D.walk, L: arm(1), R: arm(-1) }; C.obj.position.set(0, 0.805, 0.285); G.add(C.obj); C.obj.add(towel(own).obj); /* (her dish towel over it, 5.6) */
    const her = { x: 0, z: 0, ry: 0, v: 0, way: [] }, puts = () => { G.position.copy(v(her.x, 0, her.z)); G.quaternion.setFromAxisAngle(new V3(0, 1, 0), her.ry); G.scale.setScalar(K); }, walks = dt => { const q = her.way[0]; if (!q) { if (her.v) { her.v = 0; L.pose("carry", 0.35); } if (her.to != null) her.ry += Math.atan2(Math.sin(her.to - her.ry), Math.cos(her.to - her.ry)) * (1 - Math.exp(-dt * 5)); return; } const dx = q[0] - her.x, dz = q[1] - her.z, d = Math.hypot(dx, dz), s = Math.min(d, her.v * dt); if (!her.v) L.pose("carryWalk", 0.3); her.v += (Math.min(1.15, 0.3 + d * 2 + (her.way.length > 1 ? 1 : 0)) - her.v) * (1 - Math.exp(-dt * 6)); if (d > 1e-3) { her.x += dx / d * s; her.z += dz / d * s; const a = Math.atan2(dx, dz) - her.ry; her.ry += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 7)); } if (d < 0.05) her.way.shift(); };
    const looks = q => L.look(q && G.worldToLocal(q.clone()));
    // the light: the table's own, as at the end of the move back
    const lit = () => { N.glow_.position.copy(N.shine); N.glow_.intensity = 320; N.glow_.distance = 2.8 * K; const h = L.B.head.getWorldPosition(new V3()), l = N.up_, near = 1 - soft((Math.hypot(her.x, her.z) - 1.75) / 0.9); l.intensity = 150 * near; l.position.copy(h).add(new V3(0.02, -0.34, 0.40).applyQuaternion(G.quaternion).multiplyScalar(K)); };
    const tap = e => { const on = e.target.closest && e.target.closest(".prompt"); if (N.asks && !ctx.paused && (on || e.target.id === "scene")) N.asks.hit = true; }; window.addEventListener("pointerdown", tap);
    const A = N.about_ || (N.about_ = about(N)), tip = () => N.U.L.window.lulu.tip[0];
    const script = async () => {
        const at = Q.get("at"); if (N.H.open) N.H.open(0); N.U.door(0); N.U.obj.getObjectByName("KitchenLight").visible = true; N.B.flag(tip(), true); L.pose("carry", 0); L.feel("calm"); G.visible = true; { const d = N.U.L.door; her.x = (d[0] + d[1]) / 2 - 0.05; her.z = WALL + 0.35; her.ry = 0; } her.way = [[her.x - 0.05, her.z + 0.55]]; P.ph = "room"; cut("room"); await N.wait(S.looks); looks(v(0, T0 + 0.1, 0));
        await N.hand(() => v(0, T0 + 0.34, 0), S.idle); { const x = N.wide_ ? 1.72 : 1.62; her.way = [[Math.max(her.x - 0.1, 1.85), -0.9], [x, 0.32]]; her.to = Math.atan2(-x, -0.45); } P.ph = "near"; await N.wait(0.5); let ok = glide("room", "near", S.near); await N.when(() => ok() && !her.way.length, 6); looks(v(0.3, T0 + 0.05, 0.1)); L.feel("warm"); await N.wait(1.5);
        P.ph = "street"; ok = glide("bakery", "shop", S.street * 0.44); await N.when(ok, 9); await N.wait(0.4); const a = cam(); ok = glide(() => ({ p: a.p.clone(), q: a.q.clone(), f: a.f }), "flag", S.street * 0.56, 0.10); await N.when(ok, 9); to = 0.34; hz = 1100; await N.wait(S.flag);
        // she doesn't smile any more
        P.ph = "face"; { const [x, z, r] = N.table.her[+N.wide_]; her.way = []; her.v = 0; her.x = x; her.z = z; her.ry = r; her.to = null; L.pose("carry", 0); } head = true; L.feel("smile"); puts(); L.update(0.4, {}); await N.wait(0.7); L.feel("calm"); to = 0.13; hz = 520; await N.wait(1.0); shuts = 1; await N.wait(S.face - 1.7); to = 0.04;
        P.ph = "house"; head = false; { const [x, z] = N.wide_ ? [-1.33, 0.28] : [-1.0, 0.92]; N.set.add(C.obj); C.obj.scale.setScalar(K); C.obj.position.copy(v(x, TOP, z)); tone(150, 0.07, "triangle", 0.10, 90); noise(0.05, 0.07, 800); } G.visible = false; cut("house"); await N.wait(0.9); const H = N.H; await N.hand(() => H.g.localToWorld(H.hook.clone()), S.hook);
        tone(1250, 0.03, "square", 0.05, 800); noise(0.02, 0.10, 2600); to = 0; await N.wait(0.25); for (let i = 0; i < 4; i++) noise(0.12, 0.05, 300 + i * 40, i * 0.22); tone(74, 0.9, "sine", 0.10, 58); P.ph = "opens"; await N.Z.over(S.swing, k => { H.open(1.0 * soft(k)); }); P.over = true;
    };
    P.update = dt => {
        A.steam(dt);        if (move) move(dt); walks(dt); puts(); L.update(dt, { walk: her.v }); C.foil.visible = false; lit(); door += (shuts - door) * (shuts ? Math.min(1, dt * 5) : 0); if (shuts && door > 0.97 && door < 1) { door = 1; tone(95, 0.10, "sine", 0.16, 60); noise(0.05, 0.08, 500); } if (shuts) N.U.door(door); N.B.update(dt);
        loud += (to - loud) * (1 - Math.exp(-dt * 0.9)); M.to("kitchen-far", loud, { tc: 0.25, pan: -0.5, hz }); M.to("window-hum", 0.10 + 0.25 * (1 - loud), { tc: 0.4 }); M.tick();
        const c = N.set.camera, q = head ? (() => { const h = L.B.head.getWorldPosition(new V3()), f = new V3(Math.sin(her.ry), 0, Math.cos(her.ry)), s = new V3(f.z, 0, -f.x); return { p: h.clone().addScaledVector(f, (N.wide_ ? 0.92 : 1.25) * K).addScaledVector(s, 0.30 * K).add(new V3(0, 0.02 * K, 0)), q: h.addScaledVector(f, 0.06 * K).addScaledVector(s, N.wide_ ? 0 : 0.09 * K).add(new V3(0, 0.02 * K, 0)), f: N.wide_ ? 38 : 44 }; })() : cam(); c.position.copy(q.p); c.near = 2; c.fov = q.f; c.updateProjectionMatrix(); c.lookAt(q.q); c.updateMatrixWorld(); if (N.lamp_ === undefined) N.set.hemi.intensity += 0;
    };
    P.dispose = () => { if (gone) return; gone = true; window.removeEventListener("pointerdown", tap); M.stop(0.5); X.free("smalltable"); if (N.U) N.U.door(1); N.asks = null; A.steam(0, 0); };
    script().catch(e => { if (!N.gone) { console.error("[story] smalltable", e); P.over = true; } }); return P;
}

/** Seconds one stays with each, if one doesn't go on by oneself; the notebook: at least · at most. (It hangs still at least so long that the last line can be read twice, slowly, even if somebody presses) */
const LOOK = { rooms: 7.5, hall: 5.0, drawer: 5.5, note: [5.4, 14] };
/** The notebook upright: the page as wide as the picture (half the picture's width, seen from there), whatever shape the phone is */
const PAGE = 0.146;
/** …and on the first picture after so many seconds of looking there's a ✋, once: it goes on when one wants it to */
const HAND = 15;
export function after(N) {
    const P = { over: false, ph: "" }, own = N.R.own, g = new THREE.Group(), w = () => +(innerWidth >= innerHeight), v = (x, y, z) => new V3(N.big.position.x + x * K, N.big.position.y + y * K, N.big.position.z + z * K), M = X.mouth(), free = []; void X.load("smalltable"); let cam = null, t = 0, next = false, gone = false, out = 0, open = 0, lamp = null; g.name = "Drawer"; N.big.add(g);
    // the drawer: a shallow one, in the table's edge. In it, on tissue paper, whatever she took off its place again (never empty)
    const dx = 0.42, z0 = 1.40, D = new THREE.Group(), b = new Bag(), wd = "#a9784a"; b.box(0.30, 0.008, 0.24, wd, 0, -0.030, 0).box(0.30, 0.060, 0.010, wd, 0, -0.004, -0.12).box(0.010, 0.060, 0.24, wd, -0.15, -0.004, 0).box(0.010, 0.060, 0.24, wd, 0.15, -0.004, 0).box(0.33, 0.085, 0.014, "#8f6740", 0, -0.002, 0.126).ball(0.013, 0.013, 0.013, "#d8a73a", 0, 0, 0.142, 10); const box = b.done("DrawerBox"); own(box.geometry); D.add(box); g.add(D);
    { const q = new THREE.PlaneGeometry(0.29, 0.23, 34, 26).rotateX(-PI / 2), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), e = Math.max(Math.abs(x) / 0.145, Math.abs(z) / 0.115); a.setY(i, -0.022 + 0.006 * Math.abs(Math.sin(x * 71 + z * 40) * Math.sin(z * 83 - x * 29)) + 0.030 * soft((e - 0.80) / 0.2)); } const n = q.toNonIndexed(); q.dispose(); n.computeVertexNormals(); const m = new THREE.Mesh(own(n), own(new THREE.MeshStandardMaterial({ color: "#f3e7ea", roughness: 0.95, side: THREE.DoubleSide }))); D.add(m); }
    { const R = N.o.knows && N.o.knows("rejects"), L = [...new Set([...(Array.isArray(R) ? R : []), "tub", "brass", "boat", "goodlamp", "spin", "velvet"])].filter(k => isStuff(k) && STUFF[k].how !== "wall").slice(0, 6); L.forEach((k, i) => { try { const q = makePiece(k), h = new THREE.Group(), B = new THREE.Box3().setFromObject(q.obj), S = B.getSize(new V3()), s = Math.min(2.1 / K, 0.072 / Math.max(S.x, S.z, S.y * 0.7)); const tall = S.y > 1.4 * Math.max(S.x, S.z); h.add(q.obj); h.scale.setScalar(s); if (tall) h.rotation.set(PI / 2 - 0.12, 0, 0.5); else h.rotation.set(-0.10, [0.4, -0.5, 0.2, -0.3, 0.6, -0.2][i], 0.06); h.position.set((i % 3 - 1) * 0.092, tall ? -0.006 : -0.016, (i < 3 ? -1 : 1) * 0.050 + (tall ? -0.03 : 0)); h.traverse(o => { o.castShadow = false; }); D.add(h); free.push(() => q.free()); } catch (e) { console.warn("[story] drawer", k, e); } }); }
    // the notebook on its string, shut: glue on the cover. It opens upward
    const NB = new THREE.Group(), W = 0.170, H = 0.235, mat = (d, W_, H_) => own(new THREE.MeshStandardMaterial({ map: own(pic(W_, H_, d)), roughness: 0.92 })), /* (drawn as large as it'll be seen, so that nothing makes it smaller and softer) */ sharp = cl((innerWidth < innerHeight ? innerWidth * 0.93 : innerHeight * 0.69) * Math.min(3, ctx.renderer ? ctx.renderer.getPixelRatio() : 1) * 1.3 / 860, 0.45, 1.6), pageM = mat((x, w_, h_) => { x.scale(w_ / 860, h_ / 1190); page(x, 860, 1190); }, Math.round(860 * sharp), Math.round(1190 * sharp)), coverM = mat(cover, 512, 700), plain = own(new THREE.MeshStandardMaterial({ color: "#3d6b5c", roughness: 0.9 })), plane = (m, z, back) => { const o = new THREE.Mesh(own(new THREE.PlaneGeometry(W, H).translate(0, -H / 2, 0)), m); o.position.z = z; if (back) o.rotation.y = PI; return o; }, lid = new THREE.Group(); { const k = new Bag(); k.box(W, H, 0.012, "#efe6cc", 0, -H / 2, 0).box(W + 0.006, H + 0.006, 0.004, "#3d6b5c", 0, -H / 2, -0.008); for (let i = 0; i < 9; i++) k.cyl(0.0045, 0.0045, 0.004, "#cfd4d8", (i - 4) * W / 9.5, 0.001, 0.004, 0, 0, PI / 2, 8); k.rod([0, 0, 0], [-0.010, 0.085, -0.02], 0.0016, "#d8c9a4", 5); const o = k.done("Notebook"); own(o.geometry); NB.add(o); } pageM.map.generateMipmaps = false; pageM.map.minFilter = THREE.LinearFilter; NB.add(plane(pageM, 0.0066)); lid.add(plane(coverM, 0.0014), plane(plain, 0.0008, true)); lid.position.z = 0.0082; NB.add(lid); NB.position.set(0.70, 0.672, 1.535); NB.rotation.set(-0.05, 0.03, -0.02); g.add(NB);
    const from = o => { const [p, q, f] = CAM[o][w()]; return { p: v(...p), q: v(...q), f: o === "note" && !w() ? 2 * Math.atan(PAGE * innerHeight / innerWidth) * 180 / PI : f }; }, glide = (a, b_, secs) => { const t0 = t; cam = () => { const A_ = a(), B = from(b_), e = soft((t - t0) / secs); A_.p.lerp(B.p, e); A_.q.lerp(B.q, e); A_.f = lerp(A_.f, B.f, e); return A_; }; }, now = () => { const c = N.set.camera, p = c.position.clone(), d = new V3(0, 0, -1).applyQuaternion(c.quaternion), f = c.fov; return () => ({ p: p.clone(), q: p.clone().addScaledVector(d, 0.6 * K), f }); }, on = async s => { /* (every picture for a moment, even if somebody hammers) */ await N.wait(1.1); next = false; let q = null; if (t > HAND && !told) { told = true; q = N.asks = promptAt.q = { where: low_, hit: false }; } const ok = await N.when(() => next || q && q.hit, s - 1.1); if (q && N.asks === q) N.asks = null; return ok; }; let told = false;
    /** a little above the lower edge, in the middle: nothing one looks at is under it */
    const low_ = () => { const c = N.set.camera; return new V3(0, -0.62 * Math.tan(c.fov * PI / 360), -1).multiplyScalar(0.6 * K).applyQuaternion(c.quaternion).add(c.position); };
    const tap = e => { if (!ctx.paused && (e.target.id === "scene" || e.target.closest && e.target.closest(".prompt"))) next = true; }; window.addEventListener("pointerdown", tap); P.press = () => { next = true; };
    const script = async () => {
        P.ph = "rooms"; glide(now(), "lobby", 2.4); await on(2.4); glide(now(), "roof", LOOK.rooms); let knocked = 0; const t0 = t; P.knocks = () => { const at = 2.2 + 0.34 * knocked; if (knocked < 3 && t - t0 > at) { knocked++; tone(210, 0.035, "triangle", 0.045, 150); noise(0.02, 0.03, 900); } }; await on(LOOK.rooms); P.knocks = null;
        P.ph = "hall"; glide(now(), "hall", 1.8); await on(LOOK.hall);
        P.ph = "drawer"; N.G.visible = N.T_.g.visible = false; { const A_ = from("drawer"); A_.p.y += 0.10 * K; glide(() => ({ p: A_.p.clone(), q: A_.q.clone(), f: A_.f }), "drawer", 1.6); } noise(0.35, 0.05, 420); void N.Z.over(0.9, k => { out = soft(k); }); await on(LOOK.drawer);
        P.ph = "note"; glide(now(), "note", 1.3); await N.wait(1.5); noise(0.10, 0.05, 1500); await N.Z.over(0.55, k => { open = soft(k); }); await N.wait(LOOK.note[0]); await on(LOOK.note[1] - LOOK.note[0]); P.over = true;
    };
    P.update = dt => { t += dt; D.position.set(dx, 0.665, z0 - 0.02 + 0.22 * out); lid.rotation.x = -PI * 0.93 * open; if (P.knocks) P.knocks(); N.B.update(dt); M.to("window-hum", 0.35, { tc: 0.4 }); M.tick(); const q = cam(), hers = P.ph === "rooms" || P.ph === "hall"; if (hers) N.back(1); /* (she still has it in her hand) */ const c = N.set.camera; c.position.copy(q.p); c.near = 2; c.fov = q.f; c.updateProjectionMatrix(); c.lookAt(q.q); c.updateMatrixWorld(); const l = N.up_, low = P.ph === "drawer" || P.ph === "note"; if (low) { l.position.copy(q.p).add(new V3(-0.16 * K, 0.10 * K, 0)); l.intensity = 210; l.distance = 1.6 * K; } else l.intensity *= Math.exp(-dt * 3); };
    P.dispose = () => { if (gone) return; gone = true; window.removeEventListener("pointerdown", tap); M.stop(0.4); X.free("smalltable"); for (const f of free) f(); g.removeFromParent(); }; void lamp;
    script().catch(e => { if (!N.gone) { console.error("[story] smalltable", e); P.over = true; } }); return P;
}
