// features/pets/store/room.js — INSIDE KVETCH & FETCH (ci/petstore): one room on the interiors engine, built from boxes baked
// per group (like storefronts/room.js + the phone store), SHARED with whoever is in it (together/rooms.js › SHARED.petstore:
// one store per town). Seen from the door (the camera looks in from the street side):
//   front, either side of the door ....... the PUPPY pen (her left) and the KITTEN pen (her right), low fences, gates
//   the left wall ........................ six lit FISH TANKS, the fish swimming
//   the right wall ....................... a long bench: the HAMSTER's cage (the wheel spins), the RABBIT hutch, the
//                                          TURTLE under a heat lamp
//   the back wall, left → right .......... SHAINDY's grooming tub · the counter (TZIPPY, the parrot on its perch) · the
//                                          shelf wall of supplies + the fitting podium · DR. KATZ's check-up table
// Every animal is where the room's clock says (animals.js › wander / swim — the world clock online): two players in the
// room see the same puppy in the same corner. ✋ a pen → adopt.js (the card: each look IS one of the animals — it trots to
// the front); ✋ the shelves / the tub / the table → shop.js; ✋ Tzippy → she ASKS what she came for (golden rule 13).
import * as THREE from "three";
import { models } from "../../../models.js";
import { ctx } from "../../../core/ctx.js";
import { defineInterior } from "../../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../../interiors/fx.js";
import { bakeBoxes, bakeGroup } from "../../interiors/dress.js";
import * as kit from "../../shops/kit.js";
import { PENS, L, SIGN, LOOK } from "./data.js";
import { make, speciesById, looksOf, clockNow, wander, swim, h01, sizeOf } from "./animals.js";
import { makeHerd } from "../rig.js";
import { drawMark } from "./art.js";
import { meet } from "./adopt.js";
import { supplies, groom, checkup, ask, follower, tickFollower, shareBits, mate, onLeave } from "./shop.js";

import { ROOM_ID, W, D, WALL, DOOR, LAY, TANKS } from "./layout.js";
export { ROOM_ID };
function roomKit() {
    const g = new THREE.Group(); g.name = "PetstoreRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z + 1.1); g.add(l);
    return g;
}
models.petstore_roomkit = models.petstore_roomkit || roomKit();
const pick = a => a[Math.floor(Math.random() * a.length)];

function build(rt) {
    if (ctx.G) ctx.G.hint = null;
    const low = ctx.gfx && ctx.gfx.tier === "low";
    const mats = new Map();
    const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {})))); return mats.get(k); };
    const groups = new Map();
    let grp = "shell";
    const box = (c, x0, x1, y0, y1, z0, z1, keep = false) => {
        const g = rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0));
        const m = new THREE.Mesh(g, typeof c === "string" ? M(c) : c);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; rt.add(m);
        if (!keep && typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); }
        return m;
    };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const D0 = rt.data;
    D0.pens = {}; D0.anim = []; D0.spin = []; D0.did = false;

    // ── the shell: a warm plank floor, cream walls over a teal wainscot, the street side a low sill (the camera's side) ──
    const plank = canvasPlane(rt.set, 2, 2, (g, w) => {
        g.fillStyle = "#D9B27C"; g.fillRect(0, 0, w, w);
        for (let i = 0; i < 4; i++) { g.fillStyle = ["#D2A970", "#DDB886", "#CFA468", "#E0BD8C"][i]; g.fillRect(0, i * w / 4, w, w / 4 - 2); g.fillStyle = "rgba(120,80,40,.35)"; g.fillRect(((i * 37) % 5) * w / 5, i * w / 4, 2, w / 4); }
    }, { px: 128 });
    const ft = plank.mesh.material.map; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 2, D / 2);
    box(rt.own(new THREE.MeshStandardMaterial({ color: "#D8CDBE", map: ft, roughness: 0.75 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2, true);
    const wall = "#FFF1D6", wain = LOOK.teal;
    box(wall, -W / 2, W / 2, 1.0, WALL, D / 2, D / 2 + 0.14); box(wain, -W / 2, W / 2, 0, 1.0, D / 2 - 0.02, D / 2 + 0.14);
    for (const s of [-1, 1]) { const x = s * W / 2; box(wall, Math.min(x, x + s * 0.14), Math.max(x, x + s * 0.14), 1.0, WALL, -D / 2, D / 2); box(wain, Math.min(x - s * 0.02, x + s * 0.14), Math.max(x - s * 0.02, x + s * 0.14), 0, 1.0, -D / 2, D / 2); }
    box(LOOK.teal2, -W / 2, DOOR.x - 0.85, 0, 0.42, -D / 2 - 0.06, -D / 2 + 0.06); box(LOOK.teal2, DOOR.x + 0.85, W / 2, 0, 0.42, -D / 2 - 0.06, -D / 2 + 0.06);
    col("back", -W, W, D / 2 - 0.1, D / 2 + 0.5); col("f1", -W, DOOR.x - 0.85, -D / 2 - 1, -D / 2 + 0.12); col("f2", DOOR.x + 0.85, W, -D / 2 - 1, -D / 2 + 0.12);
    // a round rug in the middle, a doormat with the mark
    const rug = canvasPlane(rt.set, 3.4, 3.4, (g, w) => {
        g.clearRect(0, 0, w, w);
        for (const [r, c] of [[0.5, LOOK.coral], [0.44, LOOK.cream], [0.38, LOOK.teal], [0.2, LOOK.cream]]) { g.fillStyle = c; g.beginPath(); g.arc(w / 2, w / 2, w * r, 0, 7); g.fill(); }
        drawMark(g, w / 2, w / 2, w * 0.3);
    }, { px: 256, lit: true });
    rug.mesh.material.transparent = true; rug.mesh.rotation.x = -Math.PI / 2; rug.mesh.position.set(0, 0.012, 0.2); rt.add(rug.mesh);
    // hanging lamps (warm, they glow) — three shades down the middle
    const shade = M(LOOK.coral, { emissive: "#FF9E6E", emissiveIntensity: 0.55 }), bulb = M("#FFF3D6", { emissive: "#FFE2A8", emissiveIntensity: 1.1, roughness: 1 });
    for (const [x, z] of [[-3.4, 0.4], [0, 0.4], [3.4, 0.4]]) {
        box(M("#5D4A3A"), x - 0.012, x + 0.012, 3.3, WALL, z - 0.012, z + 0.012, true);
        const c = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.34, 0.3, 14, 1, true)), shade); c.material.side = THREE.DoubleSide; c.position.set(x, 3.2, z); rt.add(c);
        const b = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.09, 10, 8)), bulb); b.position.set(x, 3.1, z); rt.add(b);
    }

    // ── the two pens by the door: a low picket fence, a gate that swings, a mat of shavings, things to play with ──
    const fence = (x0, x1, z0, z1, gateX) => {
        const post = "#FFF4DF", rail = LOOK.teal;
        for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 8) for (const z of [z0, z1]) box(post, x - 0.035, x + 0.035, 0, 0.62, z - 0.035, z + 0.035);
        for (const x of [x0, x1]) for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / 3) box(post, x - 0.035, x + 0.035, 0, 0.62, z - 0.035, z + 0.035);
        for (const y of [0.2, 0.5]) {
            box(rail, x0, x1, y - 0.03, y + 0.03, z0 - 0.02, z0 + 0.02);
            box(rail, x0, gateX - 0.45, y - 0.03, y + 0.03, z1 - 0.02, z1 + 0.02); box(rail, gateX + 0.45, x1, y - 0.03, y + 0.03, z1 - 0.02, z1 + 0.02);
            for (const x of [x0, x1]) box(rail, x - 0.02, x + 0.02, y - 0.03, y + 0.03, z0, z1);
        }
        box("#CDB98A", x0 + 0.05, x1 - 0.05, 0, 0.022, z0 + 0.05, z1 - 0.05);
        col("pen" + x0, x0 - 0.08, x1 + 0.08, z0 - 0.08, z1 + 0.08);
        // the gate (kept apart: it swings open when one walks out)
        const g = new THREE.Group(); g.position.set(gateX - 0.45, 0, z1);
        const gm = M(LOOK.coral);
        for (const y of [0.2, 0.5]) { const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.9, 0.06, 0.04)), gm); b.position.set(0.45, y, 0); g.add(b); }
        for (const x of [0.06, 0.45, 0.84]) { const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.06, 0.58, 0.04)), gm); b.position.set(x, 0.3, 0); g.add(b); }
        rt.add(g);
        return g;
    };
    grp = "pens";
    const gP = fence(1.75, 6.25, -4.85, -3.1, LAY.puppies.gate.x), gK = fence(-6.25, -1.75, -4.85, -3.1, LAY.kittens.gate.x);
    // puppies' things: a bed, a ball, a rope · kittens': a cat tree, a scratching post, a cushion
    box("#7E57C2", 5.1, 6.0, 0.022, 0.12, -4.7, -4.0); box("#B39DDB", 5.2, 5.9, 0.12, 0.16, -4.6, -4.1);
    box("#8D6E63", -5.95, -5.45, 0.022, 0.5, -4.7, -4.2); box(LOOK.coral, -6.05, -5.35, 0.5, 0.56, -4.8, -4.1); box("#8D6E63", -5.78, -5.62, 0.56, 1.0, -4.53, -4.37); box(LOOK.coral, -5.95, -5.45, 1.0, 1.06, -4.7, -4.2);
    box("#C9A27A", -2.5, -2.36, 0.022, 0.55, -4.5, -4.36); box(LOOK.teal, -3.3, -2.7, 0.022, 0.09, -4.6, -4.1);
    { const b = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.09, 12, 10)), M("#E53935")); b.position.set(2.6, 0.11, -3.7); rt.add(b); D0.ball = b; }

    // ── the tank wall (the camera's left): a cabinet, two rows of three lit tanks ──
    grp = "tanks";
    box(LOOK.wood2, 6.3, 6.93, 0, 0.78, -2.3, 2.5); box(LOOK.wood, 6.26, 6.93, 0.78, 0.82, -2.34, 2.54);
    box(LOOK.wood2, 6.3, 6.93, 1.54, 1.74, -2.3, 2.5); box(LOOK.wood2, 6.3, 6.93, 2.46, 2.62, -2.3, 2.5);
    for (const z of [-2.3, 2.5]) box(LOOK.wood2, 6.3, 6.93, 0.82, 2.46, z - 0.04, z + 0.04);
    col("tanks", 6.2, 7.2, -2.4, 2.6);
    const waterGeos = [], backGeos = [];
    for (const t of TANKS) {
        box("#D7C9A8", t.x0, t.x1, t.y0, t.y0 + 0.05, t.z0, t.z1);                                   // gravel
        box("#33312E", t.x0 - 0.02, t.x1, t.y1, t.y1 + 0.035, t.z0 - 0.02, t.z1 + 0.02);              // the lid
        for (const [pz, h] of [[0.22, 0.3], [0.7, 0.2], [1.12, 0.36]]) { const c = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.05, h, 5)), M("#2E9E5B")); c.position.set(t.x1 - 0.1, t.y0 + 0.05 + h / 2, t.z0 + pz); rt.add(c); groups.get(grp).push(c); }
        const wg = new THREE.BoxGeometry(t.x1 - t.x0, t.y1 - t.y0 - 0.06, t.z1 - t.z0); wg.translate((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2 + 0.02, (t.z0 + t.z1) / 2); waterGeos.push(wg);
        const bg = new THREE.PlaneGeometry(t.z1 - t.z0, t.y1 - t.y0); bg.rotateY(-Math.PI / 2); bg.translate(t.x1 + 0.005, (t.y0 + t.y1) / 2, (t.z0 + t.z1) / 2); backGeos.push(bg);
    }
    const mergeGeos = list => {
        const pos = [], nor = [], uv = [];
        for (const g0 of list) { const g = g0.toNonIndexed(); const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array; for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); } for (let i = 0; i < U.length; i++) uv.push(U[i]); g.dispose(); g0.dispose(); }
        const out = rt.own(new THREE.BufferGeometry());
        out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        return out;
    };
    const backTex = canvasPlane(rt.set, 1, 0.5, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9AF0FF"); gr.addColorStop(1, "#1C8FB8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const ray = g.createLinearGradient(0, 0, w, h); ray.addColorStop(0, "rgba(255,255,255,.28)"); ray.addColorStop(0.5, "rgba(255,255,255,0)"); g.fillStyle = ray; g.fillRect(0, 0, w, h); }, { px: 128 });
    { const m = new THREE.Mesh(mergeGeos(backGeos), backTex.mesh.material); rt.add(m); }
    { const wm = rt.own(new THREE.MeshBasicMaterial({ color: "#7FE3F5", transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false })); const m = new THREE.Mesh(mergeGeos(waterGeos), wm); m.renderOrder = 3; rt.add(m); D0.water = m; }

    // bubbles: a few strings rising in every tank (ONE instanced draw)
    { const n = low ? 18 : 36, im = new THREE.InstancedMesh(rt.own(new THREE.SphereGeometry(0.013, 6, 5)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.75, toneMapped: false })), n);
      im.frustumCulled = false; im.renderOrder = 2; rt.add(im); D0.bub = { im, n }; }

    // ── the bench (the camera's right): the hamster's cage + wheel, the rabbit hutch, the turtle's tank under a lamp ──
    grp = "bench";
    box(LOOK.wood2, -6.93, -6.05, 0, 0.86, -2.3, 2.6); box(LOOK.wood, -6.93, -6.0, 0.86, 0.92, -2.35, 2.65);
    col("bench", -7.2, -5.95, -2.4, 2.7);
    const bars = M("#C9D2D6", { metalness: 0.5, roughness: 0.35 });
    const cage = (z0, z1, y1, c = bars) => {
        for (const [x, z] of [[-6.9, z0], [-6.9, z1], [-6.1, z0], [-6.1, z1]]) box(c, x - 0.015, x + 0.015, 0.92, y1, z - 0.015, z + 0.015, true);
        box(c, -6.9, -6.1, y1 - 0.02, y1, z0, z1, true);
        box("#EAD9B0", -6.88, -6.12, 0.92, 0.94, z0 + 0.02, z1 - 0.02);
    };
    cage(-1.95, -0.85, 1.55); cage(-0.6, 1.1, 1.6, M(LOOK.wood, { roughness: 0.8 }));
    box(LOOK.wood, -6.92, -6.88, 0.92, 1.6, -0.6, 1.1);                    // the hutch's back
    box(LOOK.coral, -6.95, -6.05, 1.6, 1.68, -0.68, 1.18);                 // …and its roof
    // the wheel (it spins while the hamster is in it)
    { const w = new THREE.Group(); w.position.set(LAY.hamsters.wheel.x, LAY.hamsters.wheel.y, LAY.hamsters.wheel.z);
      const ring = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.17, 0.014, 6, 20)), M("#4FC3F7")); w.add(ring);
      const ring2 = ring.clone(); ring2.position.z = 0.09; w.add(ring2);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.012, 0.012, 0.09)), M("#4FC3F7")); s.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.045); w.add(s); }
      bakeGroup(rt, w);
      rt.add(w); D0.wheel = w;
      box(M("#4FC3F7"), LAY.hamsters.wheel.x - 0.01, LAY.hamsters.wheel.x + 0.01, 0.94, LAY.hamsters.wheel.y, LAY.hamsters.wheel.z - 0.03, LAY.hamsters.wheel.z - 0.01, true); }
    // the turtle's tank: glass edges, sand, a rock, the heat lamp (it glows)
    box("#E8D8B0", -6.85, -6.2, 0.92, 0.96, 1.45, 2.4); box("#8D8A82", -6.72, -6.42, 0.96, 1.02, 1.62, 1.92);
    for (const [x, z] of [[-6.85, 1.45], [-6.85, 2.4], [-6.2, 1.45], [-6.2, 2.4]]) box("#33312E", x - 0.012, x + 0.012, 0.92, 1.3, z - 0.012, z + 0.012);
    box("#33312E", -6.6, -6.56, 1.3, 1.85, 2.36, 2.4); box("#33312E", -6.6, -6.56, 1.81, 1.85, 1.78, 2.4);
    { const c = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.13, 0.16, 12, 1, true)), M("#B0BEC5", { emissive: "#FF8A3D", emissiveIntensity: 0.9 })); c.material.side = THREE.DoubleSide; c.position.set(-6.58, 1.74, 1.78); rt.add(c); }

    // ── the back wall, the camera's right → left: Dr. Katz · the shelves + the podium · the counter · Shaindy's tub ──
    grp = "back";
    // the check-up table: steel on a cabinet, a height chart on the wall, a lamp
    box("#ECEFF1", -6.3, -4.9, 0, 0.84, 3.95, 4.75); box("#CFD8DC", -6.35, -4.85, 0.84, 0.9, 3.9, 4.8);
    col("vet", -6.4, -4.8, 3.85, 4.85);
    const chart = canvasPlane(rt.set, 1.0, 1.5, (g, w, h) => {
        g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.strokeStyle = LOOK.teal; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
        drawLines(g, "HOW BIG\nIS YOUR PET?", w / 2, h * 0.11, h * 0.055, LOOK.teal2);
        const rows = [["hamster", 0.9], ["turtle", 0.8], ["cat", 0.62], ["dog", 0.45], ["a horse (no)", 0.28]];
        for (const [n, y] of rows) { g.fillStyle = LOOK.coral; g.fillRect(w * 0.12, h * y, w * 0.18, 3); drawLines(g, n, w * 0.62, h * y, h * 0.045, LOOK.ink, { weight: 600 }); }
    }, { px: 256, lit: true });
    chart.mesh.position.set(-5.6, 2.15, D / 2 - 0.03); chart.mesh.rotation.y = Math.PI; rt.add(chart.mesh);
    // the shelf wall: four shelves of bags, tins, toys and collars (painted — ONE canvas), a real bottom row of sacks
    const shelf = canvasPlane(rt.set, 3.5, 2.5, (g, w, h) => {
        g.fillStyle = "#F7E3BE"; g.fillRect(0, 0, w, h);
        const cols = ["#C0703A", "#E0558B", "#D9A441", "#5DAA4B", "#3FA7D6", "#7E57C2", "#FF7A59", "#1E8A8A"];
        for (let r = 0; r < 4; r++) {
            const y = h * (0.24 + r * 0.24);
            g.fillStyle = LOOK.wood2; g.fillRect(0, y, w, h * 0.022);
            for (let i = 0; i < 11; i++) {
                const bw = w / 11 - 10, bx = 6 + i * (w / 11), bh = h * (0.12 + ((i * 7 + r * 5) % 5) * 0.014), c = cols[(i * 3 + r * 2) % cols.length];
                if (r === 2 && i > 5) { g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.ellipse(bx + bw / 2, y - bh * 0.5, bw * 0.4, bh * 0.36, 0, 0, 7); g.stroke(); g.fillStyle = "#F2C230"; g.beginPath(); g.arc(bx + bw / 2, y - bh * 0.1, 4, 0, 7); g.fill(); continue; }
                if (r === 3 && i < 4) { g.fillStyle = c; g.beginPath(); g.arc(bx + bw / 2, y - bw * 0.42, bw * 0.4, 0, 7); g.fill(); continue; }
                g.fillStyle = c; g.beginPath(); g.roundRect(bx, y - bh, bw, bh, 6); g.fill();
                g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.roundRect(bx + bw * 0.18, y - bh * 0.72, bw * 0.64, bh * 0.4, 4); g.fill();
            }
        }
    }, { px: 512, lit: true });
    shelf.mesh.position.set((LAY.shelves.x0 + LAY.shelves.x1) / 2 + 0.05, 1.75, D / 2 - 0.04); shelf.mesh.rotation.y = Math.PI; rt.add(shelf.mesh);
    box(LOOK.wood2, LAY.shelves.x0, LAY.shelves.x1 + 0.1, 0, 0.5, 5.0, D / 2 - 0.02);
    for (let i = 0; i < 6; i++) { const x = LAY.shelves.x0 + 0.3 + i * 0.58; box(["#C0703A", "#5DAA4B", "#E0558B", "#3FA7D6", "#D9A441", "#7E57C2"][i], x - 0.22, x + 0.22, 0.5, 0.95, 5.02, 5.36); }
    col("shelves", LAY.shelves.x0 - 0.05, LAY.shelves.x1 + 0.15, 4.95, 5.6);
    // the fitting podium (the thing she looks at on the card is worn here)
    { const p = LAY.shelves.podium; const c = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.42, 0.48, p.y, 20)), M(LOOK.cream)); c.position.set(p.x, p.y / 2, p.z); rt.add(c);
      const top = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 20)), M(LOOK.coral)); top.position.set(p.x, p.y + 0.005, p.z); rt.add(top);
      col("podium", p.x - 0.45, p.x + 0.45, p.z - 0.45, p.z + 0.45); }
    // the counter: teal front, a wood top, the till, a jar of treats, the parrot's perch on its end
    const C = LAY.counter;
    box(LOOK.teal, C.x0, C.x1, 0, 1.0, C.z0 + 0.05, C.z1 - 0.05); box(LOOK.wood, C.x0 - 0.06, C.x1 + 0.06, 1.0, 1.06, C.z0, C.z1);
    col("counter", C.x0 - 0.08, C.x1 + 0.08, C.z0 - 0.05, C.z1 + 0.05);
    box("#37474F", 2.9, 3.4, 1.06, 1.3, 3.9, 4.25); box("#B0BEC5", 2.95, 3.35, 1.3, 1.34, 3.92, 4.1);
    { const j = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 12)), M("#FFF8E7", { transparent: true, opacity: 0.55 })); j.position.set(1.5, 1.18, 4.05); rt.add(j);
      const t2 = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.095, 0.095, 0.13, 12)), M("#C0703A")); t2.position.set(1.5, 1.13, 4.05); rt.add(t2); }
    const cs = canvasPlane(rt.set, 2.2, 0.5, (g, w, h) => { g.fillStyle = LOOK.teal; g.fillRect(0, 0, w, h); drawMark(g, h * 0.62, h / 2, h * 0.78); drawLines(g, SIGN[0], w * 0.58, h * 0.5, h * 0.36, LOOK.cream); }, { px: 512, lit: true });
    cs.mesh.position.set((C.x0 + C.x1) / 2, 0.56, C.z0 + 0.045); cs.mesh.rotation.y = Math.PI; rt.add(cs.mesh);
    { const p = LAY.birds.perch; box("#5D4A3A", p.x - 0.02, p.x + 0.02, 1.06, p.y, p.z - 0.02, p.z + 0.02); box(LOOK.wood, p.x - 0.32, p.x + 0.32, p.y - 0.025, p.y + 0.015, p.z - 0.022, p.z + 0.022);
      box("#C9D2D6", p.x - 0.14, p.x + 0.14, 1.06, 1.09, p.z - 0.14, p.z + 0.14); }
    // the grooming corner: a raised tub with a tap, a shelf of bottles, towels
    const T = LAY.groom.tub;
    box(LOOK.cream, T.x - 0.75, T.x + 0.75, 0, 0.72, T.z - 0.5, T.z + 0.5); box(LOOK.teal, T.x - 0.8, T.x + 0.8, 0.72, 0.98, T.z - 0.55, T.z + 0.55);
    box("#C9D2D6", T.x + 0.55, T.x + 0.6, 0.98, 1.5, T.z + 0.4, T.z + 0.45); box("#C9D2D6", T.x + 0.25, T.x + 0.6, 1.46, 1.5, T.z + 0.4, T.z + 0.45);
    col("tub", T.x - 0.85, T.x + 0.85, T.z - 0.6, T.z + 0.6);
    { const w = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.36, 0.02, 0.86)), rt.own(new THREE.MeshBasicMaterial({ color: "#9BE7F5", transparent: true, opacity: 0.75, toneMapped: false }))); w.position.set(T.x, 0.93, T.z); rt.add(w); }
    for (let i = 0; i < 4; i++) box(["#F48FB1", "#81D4FA", "#FFE082", "#A5D6A7"][i], 6.5 + (i % 2) * 0.2, 6.62 + (i % 2) * 0.2, 1.7, 1.98, 3.4 + i * 0.16, 3.5 + i * 0.16);
    box(LOOK.wood, 6.4, 6.93, 1.64, 1.7, 3.3, 4.1);
    const gs = canvasPlane(rt.set, 1.5, 0.4, (g, w, h) => { g.fillStyle = LOOK.coral; g.fillRect(0, 0, w, h); drawLines(g, "FLUFF 'N' BUFF", w / 2, h / 2, h * 0.46, "#ffffff"); }, { px: 256, lit: true });
    gs.mesh.position.set(T.x, 2.5, D / 2 - 0.03); gs.mesh.rotation.y = Math.PI; rt.add(gs.mesh);
    const vs = canvasPlane(rt.set, 1.5, 0.4, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = LOOK.teal; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8); drawLines(g, "DR. KATZ · CHECK-UPS", w / 2, h / 2, h * 0.34, LOOK.teal2); }, { px: 256, lit: true });
    vs.mesh.position.set(-5.6, 3.25, D / 2 - 0.03); vs.mesh.rotation.y = Math.PI; rt.add(vs.mesh);
    // the logo wall over the counter
    const logo = canvasPlane(rt.set, 3.4, 1.0, (g, w, h) => { g.fillStyle = LOOK.teal; g.beginPath(); g.roundRect(0, 0, w, h, 26); g.fill(); g.strokeStyle = LOOK.cream; g.lineWidth = 6; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 18); g.stroke(); drawMark(g, h * 0.62, h / 2, h * 0.7); drawLines(g, SIGN[0], w * 0.59, h * 0.42, h * 0.3, LOOK.cream); drawLines(g, SIGN[1], w * 0.59, h * 0.74, h * 0.13, "#BFEDE6", { weight: 600 }); }, { px: 512, lit: true });
    logo.mesh.material.transparent = true; logo.mesh.position.set((C.x0 + C.x1) / 2, 3.35, D / 2 - 0.035); logo.mesh.rotation.y = Math.PI; rt.add(logo.mesh);

    // two posters on the bench wall
    const poster = (z, draw) => { const p = canvasPlane(rt.set, 1.3, 1.0, draw, { px: 256, lit: true }); p.mesh.position.set(-W / 2 + 0.03, 2.3, z); p.mesh.rotation.y = Math.PI / 2; rt.add(p.mesh); };
    poster(-1.2, (g, w, h) => { g.fillStyle = LOOK.coral; g.fillRect(0, 0, w, h); g.fillStyle = LOOK.cream; g.fillRect(8, 8, w - 16, h - 16); drawMark(g, w / 2, h * 0.38, h * 0.5, { bubble: LOOK.teal }); drawLines(g, "ADOPT.\nDON'T KVETCH.", w / 2, h * 0.79, h * 0.11, LOOK.teal2); });
    poster(1.4, (g, w, h) => { g.fillStyle = LOOK.teal; g.fillRect(0, 0, w, h); g.fillStyle = LOOK.cream; g.fillRect(8, 8, w - 16, h - 16); drawLines(g, "PLEASE DON'T\nTAP THE GLASS", w / 2, h * 0.36, h * 0.12, LOOK.ink); drawLines(g, "the fish write reviews", w / 2, h * 0.72, h * 0.085, LOOK.coral, { weight: 600 }); });

    // ── the walls, high up (an upright phone sees a lot of wall): bunting along the back, a painted frieze down both
    //    sides, a clock, leads + toys hanging over the shelves — the shop's colours, ONE canvas each ──
    const paw = (g, x, y, r, c, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.beginPath(); g.ellipse(0, r * 0.35, r * 0.62, r * 0.5, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-0.62, -0.25], [-0.22, -0.62], [0.22, -0.62], [0.62, -0.25]]) { g.beginPath(); g.ellipse(dx * r, dy * r, r * 0.2, r * 0.26, 0, 0, 7); g.fill(); } g.restore(); };
    const bunting = canvasPlane(rt.set, W - 0.4, 0.8, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.strokeStyle = "#5D4A3A"; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = 8 + Math.pow(Math.sin(x / w * Math.PI * 6), 2) * h * 0.2; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
        const cols = [LOOK.coral, LOOK.teal, "#F4C542", LOOK.cream, "#7E57C2"], n = 36;
        for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n, y = 8 + Math.pow(Math.sin(x / w * Math.PI * 6), 2) * h * 0.2, fw = w / n * 0.42; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(x - fw, y); g.lineTo(x + fw, y); g.lineTo(x, y + h * 0.55); g.fill(); if (i % 5 === 3) paw(g, x, y + h * 0.2, fw * 0.5, "rgba(43,58,58,.55)"); }
    }, { px: 1024 });
    bunting.mesh.material.transparent = true; bunting.mesh.material.alphaTest = 0.4; bunting.mesh.position.set(0, WALL - 0.42, D / 2 - 0.05); bunting.mesh.rotation.y = Math.PI; rt.add(bunting.mesh);
    for (const s of [-1, 1]) {
        const fr = canvasPlane(rt.set, D - 0.6, 1.25, (g, w, h) => {
            g.fillStyle = s > 0 ? "#DDF2EE" : "#FFE3D6"; g.fillRect(0, 0, w, h);
            g.fillStyle = s > 0 ? LOOK.teal : LOOK.coral; g.fillRect(0, 0, w, h * 0.07); g.fillRect(0, h * 0.93, w, h * 0.07);
            // a trail of paw prints walking along the wall, the mark between them
            for (let i = 0; i < 16; i++) { const x = (i + 0.5) * w / 16, up = i % 2; paw(g, x, h * (up ? 0.36 : 0.64), h * 0.13, s > 0 ? "rgba(30,138,138,.5)" : "rgba(255,122,89,.55)", 1.57 + (up ? -0.25 : 0.25)); }
            for (const x of [0.2, 0.5, 0.8]) drawMark(g, w * x, h * 0.5, h * 0.62, { bubble: "#FFFFFF" });
        }, { px: 1024, lit: true });
        fr.mesh.position.set(s * (W / 2 - 0.03), 3.55, 0.1); fr.mesh.rotation.y = -s * Math.PI / 2; rt.add(fr.mesh);
    }
    // the clock over Dr. Katz (its hands at ten past ten, like every clock in every shop)
    const clock = canvasPlane(rt.set, 0.8, 0.8, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = LOOK.teal2; g.beginPath(); g.arc(w / 2, w / 2, w * 0.49, 0, 7); g.fill(); g.fillStyle = "#FFFDF6"; g.beginPath(); g.arc(w / 2, w / 2, w * 0.42, 0, 7); g.fill();
        g.fillStyle = LOOK.ink; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(w / 2 + Math.sin(a) * w * 0.35, w / 2 - Math.cos(a) * w * 0.35, i % 3 ? w * 0.012 : w * 0.024, 0, 7); g.fill(); }
        g.strokeStyle = LOOK.ink; g.lineCap = "round"; g.lineWidth = w * 0.035; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 - w * 0.17, w / 2 - w * 0.1); g.stroke(); g.lineWidth = w * 0.022; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + w * 0.12, w / 2 - w * 0.27); g.stroke();
        paw(g, w / 2, w * 0.7, w * 0.07, LOOK.coral); }, { px: 256, lit: true });
    clock.mesh.name = "petstoreClock";      // (features/alive hangs no second one)
    clock.mesh.material.transparent = true; clock.mesh.material.alphaTest = 0.5; clock.mesh.position.set(-3.9, 3.45, D / 2 - 0.035); clock.mesh.rotation.y = Math.PI; rt.add(clock.mesh);
    // a rail of leads and collars hanging over the shelves, a net of balls
    const rail = canvasPlane(rt.set, 3.2, 0.7, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = LOOK.wood2; g.fillRect(0, 4, w, 10);
        const cols = ["#D7263D", "#2E6FD9", "#F2B01E", "#43A047", "#7E57C2", "#FF7A59", "#1E8A8A"];
        for (let i = 0; i < 13; i++) { const x = (i + 0.5) * w / 13, c = cols[i % cols.length], len = h * (0.55 + ((i * 7) % 4) * 0.09);
            g.strokeStyle = c; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(x, 12); g.lineTo(x, len); g.stroke();
            g.lineWidth = 5; g.beginPath(); g.ellipse(x, len + 9, 9, 11, 0, 0, 7); g.stroke(); g.fillStyle = "#C9D2D6"; g.fillRect(x - 5, 9, 10, 8); } }, { px: 512 });
    rail.mesh.material.transparent = true; rail.mesh.material.alphaTest = 0.4; rail.mesh.position.set((LAY.shelves.x0 + LAY.shelves.x1) / 2 + 0.05, 3.42, D / 2 - 0.045); rail.mesh.rotation.y = Math.PI; rt.add(rail.mesh);

    // ── light: warm in the middle, cool off the tanks, orange under the turtle's lamp ──
    rt.pointLight("store", "#FFE2B8", 5.5, 16).position.set(0, 3.0, 0.2);
    rt.pointLight("tanks", "#7FE0FF", 5, 6.5, 1.6, true).position.set(5.6, 1.7, 0.1);
    rt.pointLight("back", "#FFE9CC", 3.2, 9).position.set(0.5, 2.9, 3.6);
    rt.pointLight("heat", "#FF8A3D", 3, 2.2, 1.6, true).position.set(-6.5, 1.6, 1.8);
    for (const [name, list] of groups) bakeBoxes(rt, list, name === "shell");

    // ── the animals: one per look in its pen (+ company), each where the clock says ──
    for (const pen of PENS) {
        const sp = speciesById(pen.sp);
        if (!sp) continue;
        const looks = looksOf(sp), n = looks.length + (low ? Math.min(pen.more, 2) : pen.more), list = [];
        for (let i = 0; i < n; i++) {
            // (the fish come in a few sizes: big enough to see from the middle of the room)
            const lk = looks[i % looks.length], a = make(sp.id, lk.id, pen.id === "fish" && i >= looks.length ? { scale: 1.5 + h01(pen.id + i, 3) * 1.5 } : {});      // (the tanks' company fish come in sizes; the one she can take home is its true size)
            rt.add(a.obj);
            list.push({ a, pen: pen.id, sp: sp.id, look: lk.id, key: `${pen.id}:${i}`, i, first: i < looks.length, k: 0, x: 0, y: 0, z: 0, h: 0 });
        }
        D0.pens[pen.id] = { def: pen, sp, list, want: null, mates: new Map(), gate: pen.id === "puppies" ? gP : pen.id === "kittens" ? gK : null, open: 0 };
    }

    // …and the ones asleep in a pile (the kit's herd: ONE draw a pose — they only breathe): puppies on their bed, kittens on
    // the cat tree and the cushion — a pen is never an empty floor
    D0.herds = [];
    const pile = (spId, list) => { try { const sp = speciesById(spId); if (!sp) return; const lk = looksOf(sp); const h = makeHerd(spId, list.map((q, i) => { const look = lk[(i + 1) % lk.length].id; return Object.assign({ look }, q, { scale: (q.scale || 1) * sizeOf(spId, look) }); }), { tier: low ? "low" : "medium" }); rt.add(h.group); D0.herds.push(h); } catch (e) { console.warn("[petstore] pile", e); } };
    pile("dog", [{ x: 5.35, y: 0.16, z: -4.42, h: 0.5, pose: "sleep" }, { x: 5.72, y: 0.16, z: -4.3, h: -2.2, pose: "sleep", scale: 0.9 }, { x: 5.5, y: 0.16, z: -4.12, h: 2.6, pose: "lie", scale: 0.85 }]);
    pile("cat", [{ x: -5.7, y: 1.06, z: -4.45, h: 0.8, pose: "sleep" }, { x: -5.7, y: 0.56, z: -4.3, h: -0.9, pose: "lie", scale: 0.9 }, { x: -3.0, y: 0.09, z: -4.35, h: 2.2, pose: "sleep" }]);

    // ── the people ──
    const apron = { Top: LOOK.teal, Bottom: "#3A3A4A" };
    rt.person("clerk", "npcWoman", { x: C.clerk.x, z: C.clerk.z, ry: Math.PI }, { name: L.clerk, colors: apron, role: "clerk" });
    rt.person("groomer", "npcWoman", { x: LAY.groom.who.x, z: LAY.groom.who.z, ry: Math.PI * 0.85 }, { name: L.groomer, colors: { Top: LOOK.coral, Bottom: "#37474F" } });
    rt.person("vet", "npcMan", { x: LAY.vet.who.x, z: LAY.vet.who.z, ry: Math.PI * 1.1 }, { name: L.vetName, colors: { Top: "#FFFFFF", Bottom: "#455A64" } });
    rt.person("kid", "npcWoman", { x: 3.0, z: -2.45, ry: Math.PI }, { name: "a girl who has asked for a puppy every day since Sukkos", colors: { Top: "#F48FB1", Bottom: "#5C6BC0" }, scale: 0.72 });
    kit.bell();
    rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { const o = rt.byId.clerk; if (o && !rt.disposed) kit.react(o.p, "petstore", "enter", t => rt.bubble(t, o.p.obj, 3.0), { enter: L.hi }); } });
    // the room's small talk (on the shared clock: the same line on every screen)
    rt.every(11, 17, rt2 => { const P = rt2.data.pens.birds, a = P && P.list[0]; if (a && !rt2.busy) { rt2.bubble(pick(L.parrotSays), a.a.obj, 2.4); a.squawk = (a.squawk | 0) + 1; tone(1400, 0.07, "square", 0.04, 900); } });
    rt.every(14, 22, rt2 => { const k = rt2.byId.kid; if (k && !rt2.busy) rt2.bubble(pick(["That one. No — THAT one.", "He looked at me! Did you see?", "I'd walk him every day. Twice. I PROMISE."]), k.p.obj, 2.4); });

    // ── what she can do ──
    for (const pen of PENS) {
        const P = D0.pens[pen.id], lay = LAY[pen.id];
        if (!P || !lay) continue;
        rt.hot({ id: pen.id, x: lay.hot.x, z: lay.hot.z, r: pen.id === "puppies" || pen.id === "kittens" ? 1.5 : 1.0, label: pen.label, action: rt2 => meet(rt2, pen.id) });
    }
    rt.hot({ id: "clerk", x: C.hot.x, z: C.hot.z, r: 1.3, who: "clerk", label: `Talk to ${L.clerk}`, action: rt2 => ask(rt2) });
    rt.hot({ id: "supplies", x: LAY.shelves.hot.x, z: LAY.shelves.hot.z, r: 1.4, label: "Look at the supplies", action: rt2 => supplies(rt2) });
    rt.hot({ id: "groom", x: LAY.groom.hot.x, z: LAY.groom.hot.z, r: 1.2, who: "groomer", label: "Ask about a wash", action: rt2 => groom(rt2) });
    rt.hot({ id: "vet", x: LAY.vet.hot.x, z: LAY.vet.hot.z, r: 1.2, who: "vet", label: "Ask about a check-up", action: rt2 => checkup(rt2) });
    // the pet she came in with (hers, at her heel)
    follower(rt);
}

const _w = {}, _f = new THREE.Vector3();
/** Move every pen animal to where the clock says; the one that's wanted at the front goes there. */
function animals(rt, dt) {
    const T = clockNow(), D0 = rt.data;
    for (const h of D0.herds || []) h.update(T % 1000);
    bubbles(rt, T);
    for (const id of Object.keys(D0.pens)) {
        const P = D0.pens[id], lay = LAY[id];
        // (who is wanted at the front: the look on HER card, or on another player's)
        let want = P.want;
        if (!want) for (const v of P.mates.values()) { want = v; break; }
        // (she's standing at the rail: the two nearest come over and put their paws up)
        const Lp = rt.lulu && rt.lulu.obj.position, atRail = lay.rail != null && Lp && !rt.mode && Lp.z < lay.rail + 2.0 && Lp.x > lay.area.x0 - 0.8 && Lp.x < lay.area.x1 + 0.8;
        let greet = 0;
        if (P.gate && want) P.open = Math.max(P.open, 0.3);
        for (const m of P.list) {
            if (m.gone) continue;
            const o = m.a.obj, front = want === m.look && m.first;
            m.k += ((front ? 1 : 0) - m.k) * Math.min(1, dt * 3.2);
            let gait = "idle", mps = null, n = 0, x, y, z, h;
            if (id === "fish") {
                const t = TANKS[m.i % TANKS.length];
                swim(m.key, T, { x0: t.z0, x1: t.z1, y0: t.y0 + 0.06, y1: t.y1, z0: t.x0, z1: t.x1 }, _w);
                x = _w.z; y = _w.y; z = _w.x; h = (_w.h > 0 ? 0 : Math.PI) + (1 - _w.turn) * 0.9; gait = "swim";
            } else if (id === "birds") {
                const p = lay.perch;
                x = p.x + (m.i ? 0.2 : -0.12); y = p.y + 0.015; z = p.z; h = Math.PI + Math.sin(T * 0.5 + m.i) * 0.5; gait = "perch";
                if (m.squawk) { gait = "speak"; n = m.squawk; }
            } else if (id === "hamsters") {
                // half the time in the wheel (it spins), half pottering about the cage
                const inWheel = Math.floor((T + h01(m.key, 1) * 20) / 9) % 2 === 0 && m.k < 0.2;
                if (inWheel) { const wv = lay.wheel; x = wv.x; y = wv.y - 0.165; z = wv.z + 0.045; h = Math.PI / 2; mps = 0.5; if (D0.wheel) D0.wheel.rotation.z -= dt * 9; }
                else { wander(m.key, T, lay.area, { leg: 3.6, rest: 0.5 }, _w); x = _w.x; z = _w.z; y = lay.y; h = _w.h; n = _w.leg; gait = h01(m.key, _w.leg + 5) < 0.5 ? "sniff" : "idle"; }
            } else {
                const slow = id === "turtle";
                wander(m.key, T, lay.area, slow ? { leg: 16, rest: 0.6 } : id === "kittens" ? { leg: 4.4, rest: 0.5 } : { leg: 2.9, rest: 0.34 }, _w);
                x = _w.x; z = _w.z; y = lay.y; h = _w.h; n = _w.leg;
                const r = h01(m.key, _w.leg + 99);
                if (slow) { y = lay.y + (_w.rest >= 0 ? 0 : -0.02); }
                gait = id === "puppies" ? (r < 0.3 ? "roll" : r < 0.55 ? "play" : r < 0.75 ? "sniff" : "sit") : id === "kittens" ? (r < 0.35 ? "lie" : r < 0.7 ? "sit" : "sniff") : id === "rabbits" ? (r < 0.5 ? "sniff" : "sit") : "idle";
            }
            if (m.k > 0.01 && lay.front) {
                // to the front of its pen: it trots over, sits, looks up at her
                const f = lay.front, e = m.k * m.k * (3 - 2 * m.k);
                x += (f.x - x) * e; z += (f.z - z) * e; if (f.y != null) y += (f.y - y) * e;
                let dh = (f.h != null ? f.h : h) - h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); h += dh * e;
                if (m.k > 0.85 && id !== "fish" && id !== "birds") gait = "sit";
            }
            const hi = atRail && !front && greet < 2 && m.i < 3;
            if (hi) greet++;
            m.r = (m.r || 0) + ((hi ? 1 : 0) - (m.r || 0)) * Math.min(1, dt * 2.6);
            if (m.r > 0.01) {
                const e = m.r * m.r * (3 - 2 * m.r), rx = Math.max(lay.area.x0, Math.min(lay.area.x1, Lp.x + (greet === 1 ? -0.38 : 0.38)));
                x += (rx - x) * e; z += (lay.rail - 0.16 - z) * e;
                let dh = 0 - h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); h += dh * e;
                if (m.r > 0.85) { gait = "beg"; n = Math.floor(T / 3.2) + m.i; }
            }
            m.x = x; m.y = y; m.z = z; m.h = h;
            if (!m.held) { o.position.set(x, y, z); o.rotation.y = h; }
            // (the one at the front looks up at her and wags)
            const up = (m.k > 0.6 || m.r > 0.6) && rt.lulu;
            if (up) { _f.copy(rt.lulu.obj.position); _f.y += 1.35; }
            m.a.look(up ? _f : null);
            m.a.update(dt, { gait, n, mps, wag: up ? 1 : id === "puppies" ? 0.5 : 0 });
        }
        // the gate swings when one walks out
        if (P.gate) { const want2 = P.open > 0 ? 1 : 0; P.open = Math.max(0, P.open - dt); P.swing = (P.swing || 0) + (want2 - (P.swing || 0)) * Math.min(1, dt * 5); P.gate.rotation.y = -P.swing * 1.5; }
    }
}

const _bm = new THREE.Matrix4();
/** The bubble strings: each rises in its tank on the clock (the same for everyone), a little wobble. */
function bubbles(rt, T) {
    const B = rt.data.bub;
    if (!B) return;
    for (let i = 0; i < B.n; i++) {
        const t = TANKS[i % TANKS.length], col = h01("bub", i), u = ((T * (0.22 + h01("bs", i) * 0.14) + h01("bp", i)) % 1 + 1) % 1, s = 0.6 + u * 0.9;
        _bm.makeScale(s, s, s);
        _bm.setPosition(t.x0 + 0.12 + h01("bx", i) * 0.2, t.y0 + 0.08 + u * (t.y1 - t.y0 - 0.14), t.z0 + 0.18 + col * (t.z1 - t.z0 - 0.36) + Math.sin(T * 3 + i) * 0.012);
        B.im.setMatrixAt(i, _bm);
    }
    B.im.instanceMatrix.needsUpdate = true;
}

function tick(rt, dt) {
    animals(rt, dt);
    tickFollower(rt, dt);
    const o = rt.byId.clerk, Lp = rt.lulu && rt.lulu.obj.position, d = rt.spots.door;
    if (!o || !Lp) return;
    if (!rt.busy && !rt.mode) {
        kit.watch(o.p, Lp.x, Lp.z, dt, 2.5);
        // (the girl watches whichever puppy is nearest the fence)
        const k = rt.byId.kid, P = rt.data.pens.puppies;
        if (k && P && P.list[0]) kit.watch(k.p, P.list[0].x, P.list[0].z, dt, 1.5);
    }
    if (d && !rt.data.byeSaid && rt.t > 3 && Math.hypot(Lp.x - d.x, Lp.z - d.z) < 1.4) {
        rt.data.byeSaid = true;
        rt.bubble(pick(rt.data.did ? L.bye : L.nothing), o.p.obj, 2.4);
    }
}

const DEF = defineInterior({
    id: ROOM_ID, name: "Kvetch & Fetch", short: "Kvetch & Fetch", emoji: "🐾", title: "🐾 KVETCH & FETCH", tagline: SIGN[1],
    model: "petstore_roomkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3",
    light: "indoor", sky: "#f6e7cc",
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 },
    // (yaw π: the camera looks in from the street side — the pens in front of it, the counter at the back; ceil: under the lamps)
    cam: { dist: 6.8, height: 3.9, yaw: Math.PI, lookY: 0.35 }, ceil: 3.0,
    build(rt) { build(rt); },
    tick, shareBits, mate,
    beforeLeave(rt) { onLeave(rt); return Promise.resolve(); },
});
export { DEF };
