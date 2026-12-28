// THE BENCH OF THE ROUND OF FUN: ?do=<move>&t=seconds (still) or live; tier=low|medium|high, m=je_day|je_cellar|… , place=1 (the real courtyard)
import * as THREE from "three";
import { makeLook, MOMENTS } from "look/index.js";
import { makePalm, POSES } from "look/palm.js";
import { makePebbles, groundShade } from "look/pebbles.js";
const q = new URLSearchParams(location.search), num = (k, d) => q.has(k) ? +q.get(k) : d, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(R.domElement);
MOMENTS.je_day = { up: ["#a9bfdf", 1.15], low: ["#d9ccb2", 0.95], ground: ["#b8a27e", 0.65], glow: ["#000000", 0], glowDir: [-.9, .22, .5], key: ["#ffe0b0", 3.1], keyDir: [0.72, 0.5, 0.48], fill: ["#d8c4a4", 0.16], fog: ["#cfc6b4", 0.5], fogD: 0.005, expo: 1.08, lift: [0.006, 0.006, 0.009], gain: [1.02, 1, 0.98], sat: 1, con: 1.05 };
MOMENTS.je_cellar = { up: ["#6c7690", .55], low: ["#5c647a", .40], ground: ["#4a4038", .4], glow: ["#000000", 0], glowDir: [0, 0, 1], key: ["#000000", 0], keyDir: [0, 1, 0], fill: ["#8088a0", .10], fog: ["#3a3e48", .15], fogD: .01, expo: 1.4, lift: [.008, .008, .011], gain: [1, 1, 1], sat: .9, con: 1.04 };
const L = window.LOOK = await makeLook(R, { tier: q.get("tier") || "low", base: q.get("base") || "../../../assets/story/", flat: true }), C = L.camera; L.moment(q.get("m") || "je_day"); L.scene.background = new THREE.Color("#6d6a66"); L.sky.visible = false; L.center = V(); if (q.get("m") === "je_cellar") { L.lamp([-.45, .42, -.40], { color: "#ffb25e", k: 1.5, reach: 3, flicker: .3 }); }
const ticks = [], before = [], cam = (from, at, fov) => { C.fov = fov; C.position.set(...from); C.lookAt(...at); C.updateProjectionMatrix(); }; let T = 0; const lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const ground = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#a08c6c"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? "60,45,30" : "230,210,180"},${Math.random() * .12})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, color: q.get("m") === "je_cellar" ? "#4a4038" : "#ffffff" })); m.userData.noShadow = true; L.scene.add(m); return m; };
const DO = {
    async hand() {
        const h = window.H = await makePalm(L, q.get("who") || "shappira", { side: q.get("side") || "R" }); L.scene.add(h.obj); const up = q.get("up") !== "0", poses = (q.get("pose") || "open").split(","); h.elbow.set(.13 * (h.side === "R" ? 1 : -1), .30, .42);
        cam(num("side_", 0) ? [.5, .3, .1] : [0, .55, .16], [0, .1, 0], num("fov", 20)); ticks.push(dt => { h.pose(poses[Math.min(poses.length - 1, Math.floor(T / .6))]); h.to(V(0, .1, 0), { fingers: [0, 0, -1], palm: [0, up ? 1 : -1, up ? .1 : 0] }); h.update(dt); });
    },
    /** n stones lie in the hand, over the ground, seen as she sees it */
    async hold() {
        ground(); const h = window.H = await makePalm(L, q.get("who") || "shappira", { side: q.get("side") || "R" }), P = window.P = makePebbles(), g = groundShade(R, () => [h.mesh, h.sleeve, ...P.all]), n = num("n", 4), sd = h.side === "R" ? 1 : -1; L.scene.add(h.obj, g.obj); g.obj.position.set(0, .004, 0); h.elbow.set(.16 * sd, .26, .30); const put = [...P.stones, P.ima]; put.forEach((o, i) => { L.scene.add(o); o.position.set(-.10 + i * .045, .011, -.12 - .02 * (i % 2)); });
        cam([0, .52, .20], [0, .03, -.03], num("fov", 34)); h.to(V(0, .09, 0), { fingers: [-.12 * sd, .05, -1], palm: [0, 1, .16] }); h.pose("open"); h.update(0); before.push(() => g.draw()); put.slice(0, n).forEach((o, i) => { o.position.set((i % 2 - .5) * .02, .115 + i * .012, (i > 1 ? 1 : -1) * .009); });
        let done = false; ticks.push(dt => { const p = (q.get("pose") || "open,shut").split(","); if (!done) { put.slice(0, n).forEach(o => h.take(o)); done = true; } h.pose(p[Math.min(p.length - 1, Math.floor(T / .7))]); h.update(dt); });
    },
    /** the whole game once: throw one, sweep three together, catch the first */
    async play() {
        ground(); const h = window.H = await makePalm(L, q.get("who") || "shappira", { side: q.get("side") || "R" }), P = window.P = makePebbles(), g = groundShade(R, () => [h.mesh, h.sleeve, ...P.all]), sd = h.side === "R" ? 1 : -1; L.scene.add(h.obj, g.obj); const G = P.stones.slice(0, 3), A = P.stones[4]; L.scene.add(...G, A); G.forEach((o, i) => o.position.set((-.055 + i * .05) * sd, .0095, -.075 - .025 * (i % 2))); cam([0, .52, .20], [0, .05, -.03], num("fov", 38)); before.push(() => g.draw());
        const at = V(0, .10, .02), f = V(0, .05, -1), p = V(0, 1, .16), v = V(); let st = 0; A.position.set(0, .12, .02); h.to(at, { fingers: f.toArray(), palm: p.toArray() }); h.pose("dish"); h.update(0); h.take(A);
        ticks.push(dt => { const t = T, k = (a, b) => ease((t - a) / (b - a)); h.elbow.set(.16 * sd, .26, .30);
            if (t < .5) { at.set(0, .10 - .02 * k(.2, .36) + .055 * k(.38, .5), .02); if (t > .4) h.pose("open", { speed: 1.4 }); } else if (st === 0) { st = 1; h.give(); v.set(-.01 * sd, 2.45, -.02); }
            if (st >= 1 && st < 3) { v.y -= 7.2 * dt; A.position.addScaledVector(v, dt); A.rotation.x += 6 * dt; const down = k(.52, .68), sw = k(.68, .88), up = k(.92, 1.08); at.set(lerp(lerp(lerp(0, .075, down), -.02, sw), 0, up) * sd, lerp(lerp(.155, .030, down), .10, up), lerp(lerp(.02, -.055, down), .02, up)); const r = down - up; p.set(-.95 * sd * r, 1 - .95 * r, .16); f.set(-.25 * sd * r, -.35 * r + .05, -1); h.pose(t < .86 ? "sweep" : t < 1.0 ? "shut" : "open", { speed: 1.3 }); if (t > .72) G.forEach(o => { if (!h.held.some(s => s.o === o)) { const d = V().copy(at).sub(o.position); if (Math.abs(d.x) < .045) o.position.x += (at.x - .022 * sd - o.position.x) * Math.min(1, dt * 14); o.position.z += (at.z - .012 - o.position.z) * Math.min(1, dt * 6); } }); if (t > .88 && st === 1) { st = 2; G.forEach(o => h.take(o)); } }
            if (st === 2 && t > 1 && A.position.y < at.y + .03) { st = 3; h.take(A); h.pose("shut", { speed: 1.5 }); } if (st === 3) { at.y += (.082 - at.y) * Math.min(1, dt * 12); if (t > 1.9) h.pose("open"); }
            h.to(at, { fingers: f.toArray(), palm: p.toArray() }); h.update(dt); });
    },
};
await DO[q.get("do") || "hand"]();
const step = dt => { T += dt; for (const f of ticks) f(dt); for (const a of L.people) a.update(dt); }, draw = dt => { for (const f of before) f(); L.draw(null, false, dt); };
window.seek = t => { while (T < t + 1e-6) step(1 / 30); draw(1 / 30); draw(1 / 30); }; window.INFO = () => { const i = L.info(); if (window.H) { const a = performance.now(); for (let k = 0; k < 40; k++) H.update(1 / 60); i.handMs = +((performance.now() - a) / 40).toFixed(2); } return i; }; await L.warm(); window.READY = true;
if (!q.has("hold")) { let t0 = performance.now(); (function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, now - t0) / 1000 || .016); t0 = now; step(dt); draw(dt); })(t0); }
