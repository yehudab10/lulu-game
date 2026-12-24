// features/iltrouble/front.js — 🔵 the station's face on Yaffo, set against the stone house that already stands between City Hall and the King Dovid: a blue door under a
// lamp, the plate, a bench where people wait to be let in, Shoshi's plants, a notice board. Three draws, merged (jerusalem/geo.js); only while it's on.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { Parts, mats, drop } from "../jerusalem/geo.js";
import { signTex } from "../ilhotel/outside.js";
import { addPiece } from "../jerusalem/index.js";
import { LOT } from "./data.js";
import { S, live } from "./state.js";

export const FR = { group: null, lamp: null };
addPiece("station", root => {
    if (!live()) return {};
    const g = FR.group = new THREE.Group(), d = LOT.door, P = new Parts(), owned = [], own = o => { owned.push(o); return o; }; g.name = "IlStation"; g.position.set(d.x, 0, d.z); g.rotation.y = d.ry;
    // (door frame: x along the front, +z out to the street)
    P.box(3.1, 3.3, 0.3, 0, 1.65, 0.1, "#D9C49C"); P.box(3.5, 0.28, 0.6, 0, 3.4, 0.25, "#BFA986"); P.box(1.7, 2.5, 0.12, 0, 1.25, 0.28, "#1E5AA8"); P.box(0.05, 2.4, 0.03, 0, 1.25, 0.35, "#12407E"); for (const s of [-1, 1]) { P.box(0.6, 0.8, 0.03, s * 0.42, 1.75, 0.35, "#9CC4E4"); P.box(0.06, 0.3, 0.08, s * 0.12, 1.1, 0.38, "#D4AF37"); P.box(0.34, 3.2, 0.42, s * 1.45, 1.6, 0.22, "#E6D6B8"); }
    P.box(2.2, 0.12, 0.9, 0, 0.06, 0.7, "#CDBB97");
    // the bench, the plants, a bicycle nobody claimed
    P.box(2.0, 0.08, 0.42, -3.3, 0.46, 0.55, "#5B8C7B"); P.box(2.0, 0.42, 0.06, -3.3, 0.78, 0.33, "#5B8C7B"); for (const s of [-0.85, 0.85]) P.box(0.08, 0.46, 0.4, -3.3 + s, 0.23, 0.55, "#37474F");
    for (const [x, h] of [[2.25, 0.5], [2.95, 0.36]]) { P.box(0.5, h, 0.5, x, h / 2, 0.55, "#B5653A"); for (let i = 0; i < 5; i++) P.box(0.12, 0.5, 0.12, x + Math.cos(i * 1.26) * 0.14, h + 0.22, 0.55 + Math.sin(i * 1.26) * 0.14, i % 2 ? "#5C8F3A" : "#7CB342"); }
    P.build(g, mats());
    const sg = (lines, w, h, x, y, z, o) => { const t = own(signTex(lines, w, h, o)), q = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.25 }))); q.position.set(x, y, z); g.add(q); return q; };
    sg(["משטרה", "POLICE"], 2.6, 0.72, 0, 2.95, 0.42, { bg: "#1565C0", fg: ["#FFFFFF", "#FFFFFF"], font: 150, sizes: [1, 0.72], border: "#FFFFFF" });
    sg(S.slips > 0 ? ["CAKE GIRL", "please come back", "we are not angry"] : ["RING THE BELL", "the bell is broken", "just come in"], 0.95, 0.7, 2.6, 1.75, 0.3, { bg: "#FFFDF0", fg: ["#B71C1C", "#3E2723"], font: 170, sizes: [1, 0.6, 0.6], border: "#8D6E63" });
    const lampM = FR.lamp = own(new THREE.MeshStandardMaterial({ color: "#64B5F6", emissive: "#2196F3", emissiveIntensity: 0.4, roughness: 0.3 })), l = new THREE.Mesh(own(new THREE.SphereGeometry(0.2, 12, 9)), lampM); l.position.set(0, 3.86, 0.5); g.add(l);
    root.add(g);
    return { dispose() { for (const o of owned) o.dispose(); drop(g); FR.group = null; FR.lamp = null; } };
});
let t = 0; hook("hud", dt => { if (!FR.lamp || (t -= dt) > 0) return; t = 1; let h = 12; try { h = ctx.il.ilHour(); } catch (e) { /* noon */ } if (FR.lamp) FR.lamp.emissiveIntensity = h >= 17.5 || h < 6.5 ? 1.7 : 0.4; });
on("title", () => { FR.lamp = null; });
