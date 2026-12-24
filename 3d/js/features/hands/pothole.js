// features/hands/pothole.js — 🚐 the minivan in the pothole: one wheel in, up to the axle. It needs shoulders. It rocks on the beat, comes up a little every time, and rolls out.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { nearCarObject, dropCarObject } from "../town/carshape.js";
import { addMoment, talker } from "./moments.js";

const PAINT = ["#8E9BA8", "#7B8D6A", "#8C3B3B", "#3E5C76"], pick = (a, r) => a[Math.floor(r * a.length)];
addMoment({
    id: "pothole", w: 1.2,
    build(M) {
        const g = new THREE.Group(), van = nearCarObject("minivan", pick(PAINT, M.rnd(1)), true), P = new Parts(), car = new THREE.Group(); car.add(van); g.add(car); g.name = "Hands_pothole";
        // the hole, under the right front wheel (the kerb's side stays dry): dark, with a broken edge
        const hx = 0.82, hz = 1.45; P.cyl(0.66, 0.6, 0.03, hx, 0.03, hz, "#15161A", 11); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; P.box(0.26, 0.05, 0.17, hx + Math.sin(a) * 0.7, 0.045, hz + Math.cos(a) * 0.66, i % 2 ? "#5B5E64" : "#6B6E74", { ry: a + 0.3 }); } for (let i = 0; i < 5; i++) P.box(0.1, 0.08, 0.09, hx + 0.9 + (i % 3) * 0.16, 0.05, hz - 0.5 + i * 0.2, "#4A4C50", { ry: i });
        const hole = new THREE.Group(); P.build(hole, mats()); g.add(hole); const cols = [1.25, -1.25].map(z => M.solid(0, z, 1.0, "car"));
        const mrs = M.person("npcWoman", -2.7, 0.6, 1.3, { Top: "#6A1B9A", Skirt: "#37474F" }), who = talker(M, mrs, "pothole"); let rock = 0;
        const pose = (p, beat, tipIn) => { rock += (beat - rock) * 0.35; const out = p > 0.8 ? (p - 0.8) / 0.2 : 0, d = (1 - p * 0.55) * (1 - out); car.position.set(0, -0.13 * d + rock * 0.03, out * 2.1 + rock * 0.12); car.rotation.set(0.075 * d - rock * 0.03, 0, -0.085 * d + tipIn); };
        const out = () => { for (const c of cols) if (c) c.r = 0.001; for (const z of [1.25, -1.25]) M.solid(0, z + 2.1, 1.0, "car"); };          // (the van's solid body comes along)
        pose(0, 0, 0);
        return {
            group: g, rest: () => { pose(1, 0, 0); out(); }, drop: () => { dropCarObject(van); g.removeFromParent(); hole.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); },
            open: { kind: "push", need: 26, label: "🚐 HELP PUSH THE VAN", at: p => { const o = p > 0.8 ? (p - 0.8) / 0.2 * 2.1 : 0; return { x: M.x + Math.sin(M.h) * o, z: M.z + Math.cos(M.h) * o, h: M.h }; }, look: -1.1,
                grips: [{ x: 0, z: -2.78, h: 0, high: 1 }, { x: -0.66, z: -2.72, h: 0, high: 1 }, { x: 0.66, z: -2.72, h: 0, high: 1 }, { x: -1.3, z: -1.7, h: 0.5, high: 1.1 }, { x: 1.3, z: -1.7, h: -0.5, high: 1.1 }],
                draw: s => { pose(s.p, s.beat, 0); M.n = s.n; } },
            done(r) { out(); who.done(r); }, tick(dt) { who.tick(dt); },
        };
    },
});
