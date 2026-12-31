// features/athome/corridor.js — CITY HALL, A CORRIDOR (chapter 3: 3.8 thursday.js): the lobby's marble and wood (hallset.js), fourteen doors that open, a hundred people along both walls, and at the far end, between two closets, one narrow door with a clock over it. Bodies and things only; what happens is thursday.js.
//     const C = new Corridor(own, { low })     C.g · C.doors[i]: { z, side, open(k) } from the first she comes to to the last · C.last: the narrow one: open(k) · C.clock(minutes after three), C.hand: the clock's middle · C.people (fivemin/crowd.js), C.row: who stands along the walls, each { p, x, z, side, x0 }
//     She walks from z = START to the narrow door at z = END; −z is ahead
import * as THREE from "three";
import { Bag } from "../fivemin/guests.js";
import { crowd } from "../fivemin/crowd.js";
import { marble, words } from "./hallset.js";
import { pic } from "./front.js";
const PI = Math.PI, { sin, cos } = Math;
export const W = 1.62, HIGH = 3.55, START = 1.2, END = -19.6, FIRST = -1.6, STEP = 2.5, NEXT = 7;
const SIGNS = [["PERMITS", "FORMS"], ["TAXES", "MORE FORMS"], ["WATER", "STAMPS"], ["TREES", "BRIDGES"], ["LICENSES", "FINES"], ["LOST", "FOUND"], ["RECORDS", "RECORDS"]];
export class Corridor {
    constructor(own, { low = false } = {}) {
        const g = this.g = new THREE.Group(), b = new Bag(), std = o => own(new THREE.MeshStandardMaterial({ roughness: 0.9, ...o })), plane = (w, h, m, x, y, z, ry = 0, rx = 0, to = g) => { const q = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, "YXZ"); q.receiveShadow = true; to.add(q); return q; }, L = 6 - END, mid = (6 + END) / 2, wood = "#6E4A32", dark = "#543525", brass = "#C39A45", wall = std({ color: "#E6D6B6" });
        { const t = own(marble()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W * 2 / 1.08, L / 1.08); plane(W * 2, L, std({ map: t, roughness: 0.42 }), 0, 0, mid, 0, -PI / 2); } plane(W * 2, L, std({ color: "#F0E4CC" }), 0, HIGH, mid, 0, PI / 2); plane(W * 2, HIGH, std({ color: "#E6D6B6" }), 0, HIGH / 2, 6, PI);
        // ── the walls, in pieces: between the doors, and over them ──
        const zs = Array.from({ length: NEXT }, (_, i) => FIRST - i * STEP), DW = 0.92, DH = 2.10;
        for (const s of [-1, 1]) {
            let a = 6;
            for (const z of [...zs, null]) { const e = z == null ? END : z + DW / 2, w = a - e; plane(w, HIGH, wall, s * W, HIGH / 2, (a + e) / 2, -s * PI / 2); b.box(0.04, 1.0, w, wood, s * (W - 0.015), 0.5, (a + e) / 2).box(0.07, 0.05, w, "#8A6042", s * (W - 0.03), 1.02, (a + e) / 2).box(0.05, 0.13, w, dark, s * (W - 0.022), 0.065, (a + e) / 2); if (z != null) { plane(DW, HIGH - DH, wall, s * W, (HIGH + DH) / 2, z, -s * PI / 2); a = z - DW / 2; } }
            for (const z of zs) { for (const u of [-1, 1]) b.box(0.09, DH + 0.06, 0.09, dark, s * (W - 0.02), DH / 2, z + u * (DW / 2 + 0.02)); b.box(0.09, 0.09, DW + 0.13, dark, s * (W - 0.02), DH + 0.05, z); }
        }
        for (let i = 0; i < 6; i++) { const z = 1.2 - i * 3.75; b.rod([0, HIGH, z], [0, HIGH - 0.42, z], 0.012, brass, 6).cyl(0.075, 0.03, 0.05, brass, 0, HIGH - 0.42, z, 0, 0, 0, 12); }
        { const B = new THREE.InstancedMesh(own(new THREE.SphereGeometry(0.15, 16, 12)), own(new THREE.MeshBasicMaterial({ color: "#FFF1CE" })), 6), M = new THREE.Matrix4(); for (let i = 0; i < 6; i++) B.setMatrixAt(i, M.makeTranslation(0, HIGH - 0.58, 1.2 - i * 3.75)); B.frustumCulled = false; g.add(B); }
        // ── the doors: a leaf with a pane and a word on it; behind it a bright little office ──
        const GH = DH - 0.92 - 0.16, leaf = (w, h) => { const q = new Bag(), c = "#7A4E32"; q.box(w, 0.92, 0.045, c, w / 2, 0.46, 0).box(w, 0.16, 0.045, c, w / 2, h - 0.08, 0).box(0.11, h, 0.045, c, 0.055, h / 2, 0).box(0.11, h, 0.045, c, w - 0.055, h / 2, 0); for (const s of [-1, 1]) q.box(w - 0.30, 0.62, 0.012, "#8A5C3C", w / 2, 0.47, s * 0.024).ball(0.030, 0.030, 0.030, brass, w - 0.075, 1.0, s * 0.055, 10); const m = q.done("Leaf"); own(m.geometry); return m; };
        const room = own(new THREE.MeshBasicMaterial({ map: own(pic(64, 128, (x, w, h) => { const G = x.createLinearGradient(0, 0, 0, h); G.addColorStop(0, "#FFF2CF"); G.addColorStop(0.72, "#F0D29A"); G.addColorStop(1, "#C99C62"); x.fillStyle = G; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(120,80,40,.35)"; for (let i = 0; i < 4; i++) x.fillRect(6, 14 + i * 22, w - 12, 12); })) })), back = own(new THREE.PlaneGeometry(1.9, HIGH)), ray = own(new THREE.PlaneGeometry(1.6, 1.25)), shine = own(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#FFCF86", map: own(pic(64, 64, (x, w) => { const G = x.createLinearGradient(w, 0, 0, 0); G.addColorStop(0, "rgba(255,255,255,.85)"); G.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = G; x.fillRect(0, 6, w, w - 12); })) })); let base = null; this.doors = [];
        zs.forEach((z, i) => { for (const s of [-1, 1]) {
            const D = new THREE.Group(), m = base ? new THREE.Mesh(base.geometry, base.material) : (base = leaf(DW - 0.02, DH - 0.02)), n = SIGNS[i][s < 0 ? 0 : 1]; m.castShadow = m.receiveShadow = true; D.add(m); const pane = own(new THREE.MeshBasicMaterial({ map: own(words(256, 330, "#EADCBE", [[n, 150, n.length > 8 ? 34 : 44, "#3A2418"]])), color: "#E8E0D0" })); for (const u of [1, -1]) plane(DW - 0.24, GH, pane, DW / 2 - 0.01, 0.92 + GH / 2, u * 0.008, u > 0 ? 0 : PI, 0, D);
            // (hinged on the far side, both of them, and they open into the corridor: whoever comes sees who's in them, and the leaves stand there left and right like a guard of honor)
            const a0 = -PI / 2; D.position.set(s * (W - 0.02), 0, z - DW / 2); D.rotation.y = a0; g.add(D); const beam = new THREE.Mesh(ray, own(shine.clone())); beam.rotation.set(-PI / 2, 0, 0); beam.position.set(s * (W - 0.80), 0.006, z); beam.scale.x = s; beam.visible = false; g.add(beam);
            const q = new THREE.Mesh(back, room); q.position.set(s * (W + 1.25), HIGH / 2 - 0.2, z); q.rotation.y = -s * PI / 2; g.add(q); b.box(1.3, 0.02, 1.5, "#D9BC88", s * (W + 0.70), -0.004, z).box(1.3, 0.04, 1.6, "#FFF2CF", s * (W + 0.70), DH + 0.35, z); for (const u of [-1, 1]) b.box(1.3, HIGH, 0.04, "#EBCF9A", s * (W + 0.70), HIGH / 2, z + u * 0.80);
            this.doors.push({ z, side: s, i, k: 0, open(k) { this.k = k; D.rotation.y = a0 - s * 1.44 * k; beam.visible = k > 0.01; beam.material.opacity = 0.75 * Math.min(1, k); } });
        } });
        // ── the end of it: two closets, and in between a narrow door ──
        const N = 0.74, NH = 2.02, z = END + 0.02; plane(W * 2, HIGH, wall, 0, HIGH / 2, END - 0.001);
        for (const s of [-1, 1]) { b.box(0.62, 2.0, 0.05, "#8A6A4E", s * 1.06, 1.0, z).box(0.70, 0.07, 0.08, dark, s * 1.06, 2.03, z).box(0.05, 2.04, 0.08, dark, s * 1.06 - 0.34, 1.02, z).box(0.05, 2.04, 0.08, dark, s * 1.06 + 0.34, 1.02, z).ball(0.026, 0.026, 0.026, brass, s * 0.82, 1.0, z + 0.05, 10).box(0.075, NH + 0.09, 0.11, dark, s * (N / 2 + 0.035), (NH + 0.09) / 2, z); plane(0.36, 0.10, std({ map: own(words(216, 60, "#EADCBE", [["CLOSET", 32, 40, "#3A2418"]])) }), s * 1.06, 1.62, z + 0.03); } b.box(N + 0.18, 0.09, 0.12, dark, 0, NH + 0.05, z);
        // (dark behind it: what's in there one doesn't see yet)
        plane(N, NH, own(new THREE.MeshBasicMaterial({ color: "#120C0A" })), 0, NH / 2, END + 0.006);
        { const D = new THREE.Group(), q = new Bag(); q.box(N, NH, 0.045, "#4F3122", N / 2, NH / 2, 0); for (const [y, hh] of [[0.50, 0.70], [1.38, 0.84]]) q.box(N - 0.22, hh, 0.012, "#5F3D2A", N / 2, y, 0.024); q.ball(0.030, 0.030, 0.030, brass, N - 0.085, 1.0, 0.055, 12).cyl(0.012, 0.012, 0.03, brass, N - 0.085, 1.0, 0.035, PI / 2, 0, 0, 8); const m = q.done("Last"); own(m.geometry); D.add(m); D.position.set(-N / 2, 0, END + 0.035); g.add(D); this.last = { D, open(k) { D.rotation.y = 1.25 * k; } }; }
        plane(1.02, 0.30, std({ map: own(words(680, 200, "#2A1B14", [["COMMISSIONER", 62, 78, "#F3D58A"], ["OF PARKING", 146, 62, "#F3D58A"]])), roughness: 0.6 }), 0, 2.30, END + 0.045); b.box(1.08, 0.36, 0.03, brass, 0, 2.30, END + 0.022);
        // ── the clock over it ──
        const c = this.hand = new THREE.Vector3(0, 2.86, END + 0.08), R = 0.245; b.cyl(R + 0.03, R + 0.03, 0.06, dark, c.x, c.y, END + 0.04, PI / 2, 0, 0, 30);
        const f = new THREE.Mesh(own(new THREE.CircleGeometry(R, 40)), own(new THREE.MeshBasicMaterial({ map: own(pic(256, 256, (x, w) => { const o = w / 2; x.fillStyle = "#FFF8E6"; x.fillRect(0, 0, w, w); x.strokeStyle = "#2A1B14"; for (let i = 0; i < 60; i++) { const a = i * PI / 30, l = i % 5 ? 7 : 20; x.lineWidth = i % 5 ? 2.5 : 8; x.beginPath(); x.moveTo(o + sin(a) * 120, o - cos(a) * 120); x.lineTo(o + sin(a) * (120 - l), o - cos(a) * (120 - l)); x.stroke(); } x.font = "700 34px Fredoka, Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#2A1B14"; for (const [n, i] of [["12", 0], ["3", 3], ["6", 6], ["9", 9]]) { const a = i * PI / 6; x.fillText(n, o + sin(a) * 80, o - cos(a) * 80); } })) }))); f.position.copy(c).setZ(END + 0.072); g.add(f);
        const bar = (l, w, u) => { const q = new THREE.Mesh(own(new THREE.BoxGeometry(w, l, 0.006).translate(0, l * 0.40, 0)), own(new THREE.MeshBasicMaterial({ color: "#1C1210" }))); q.position.copy(c).setZ(END + u); g.add(q); return q; }; this.h_ = bar(0.135, 0.022, 0.078); this.m_ = bar(0.215, 0.014, 0.084);
        { const m = b.done("Corridor"); own(m.geometry); g.add(m); }
        // ── a hundred people: along the walls between the doors, and one in every office ──
        const n = low ? 72 : 104, P = this.people = crowd({ n, area: [-W - 0.8, W + 0.8, END + 0.9, 5.5], seed: 23, shadow: !low }), spots = [], edge = [...zs, END - 0.2]; this.row = []; this.inside = [];
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) spots.push([s, 4.6 - i * 1.15 + (s > 0 ? 0.3 : 0)]); edge.forEach((e0, i) => { const a = i ? edge[i - 1] - 0.66 : -0.30, e = i === edge.length - 1 ? END + 1.75 : e0 + 0.66; for (const s of [-1, 1]) for (let q = a - 0.10; q > e; q -= low ? 0.52 : 0.36) spots.push([s, q]); });
        const rnd = i => { const v = sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); }, hats = new Set(P.groups.filter(m => /beard/.test(m.name)).flatMap(m => m.userData.L)), coats = P.people.filter(p => hats.has(p)), all = P.people.filter(p => !p.kid && !hats.has(p)), kids = P.people.filter(p => p.kid), take = (i, far) => (far && i % 7 === 3 && coats.length ? coats.pop() : i % 9 === 5 && kids.length ? kids.pop() : all.pop() || kids.pop() || coats.pop());
        this.doors.forEach((d, i) => { const p = take(i); if (!p) return; P.put(p, d.side * (W + 0.20), d.z + 0.04, -d.side * PI / 2); this.inside.push({ p, d }); });
        spots.forEach(([s, sz], i) => { const p = take(i, sz > END + 5); if (!p) return; const x = s * (W - 0.24 - 0.05 * rnd(i)), x0 = sz > 0 ? s * 1.25 : s * (0.62 + 0.62 * rnd(i + 50)); P.put(p, x0, sz, rnd(i + 9) * 6.28); this.row.push({ p, x, z: sz, side: s, x0, h0: p.yaw, k: 0, r: rnd(i + 77) }); });
        // (and where each of them stands once she has gone by: they come after her, four abreast, and keep their distance; the ones at the far end stay where they are)
        const near = END + 5.2, stuck = z => zs.some(d => Math.abs(z - d + DW / 2) < 0.30); this.row.filter(r => r.z > near).sort((a, b) => a.z - b.z).forEach((r, i) => { const c = i % 4; const x = (c - 1.5) * 0.62 + 0.10 * (r.r - 0.5); let z = near + Math.floor(i / 4) * 0.66 + 0.30 * rnd(i + 31) + (c % 2) * 0.22; if (Math.abs(x) > 0.55 && stuck(z)) z += 0.46; r.to = [x, Math.min(z, r.z + 0.2)]; });
        for (const p of [...all, ...kids, ...coats]) P.put(p, 0, 0, 0, -60); P.update(0.01); g.add(P.obj); this.clock(58);
    }
    /** so many minutes after three */
    clock(m) { this.m_.rotation.z = -m / 60 * 2 * PI; this.h_.rotation.z = -(3 + m / 60) / 12 * 2 * PI; }
    lights(set) { set.sun.intensity = 1.35; set.sun.color.set("#FFF0D2"); set.hemi.color.set("#FFF3DE"); set.hemi.groundColor.set("#D8C4A0"); set.hemi.intensity = 2.25; }
    free() { this.people.dispose(); }
}
