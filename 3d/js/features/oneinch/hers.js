// features/oneinch/hers.js — 🛏️ HE KNOWS. Now it's HER room: every time she comes home, one or two things stand an inch from where she left them, and she can feel it. Nothing of
// hers is taken, and nothing in her save changes: the room is only drawn an inch wrong, until there's a truce.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { HER, WISE } from "./data.js";
import { S, live, next, INCH, did } from "./state.js";

const BX = new THREE.Box3(), SZ = new THREE.Vector3();
export const Q = { moved: [] };
on("interior:enter", e => {
    if (!e || !live() || S.end !== "wise" || S.truce || (e.id !== "luluHome" && e.id !== "realestateHouse")) return; const rt = current(); if (!rt) return; Q.moved = [];
    // (furniture: a thing of the room's own, standing on the floor, no bigger than a bed, that nobody is sitting on)
    const L = (rt.built || []).filter(o => { if (!o.visible || !o.position || o.isLight || /wall|floor|door|window|shell|front/i.test(o.name || "")) return false; BX.setFromObject(o); if (BX.isEmpty()) return false; BX.getSize(SZ); return SZ.x > 0.3 && SZ.x < 2.4 && SZ.z > 0.25 && SZ.z < 2.4 && SZ.y > 0.35 && SZ.y < 2.2 && BX.min.y < 0.2; });
    const n = Math.min(L.length, 1 + (S.hers % 2)), at = (S.said.hers | 0) * 3; S.said.hers = (S.said.hers | 0) + 1; for (let i = 0; i < n; i++) { const o = L[(at + i * 5) % L.length]; if (Q.moved.includes(o)) continue; o.position.x += (i % 2 ? -1 : 1) * INCH; o.matrixAutoUpdate || o.updateMatrix(); Q.moved.push(o); }
    if (n) rt.timers.push({ once: true, t: 3.4, gate: false, fn: () => { if (!rt.disposed && !rt.busy) rt.bubble(next("mine", HER.mine), rt.lulu.obj, 3.2); } });
});
/** The first she hears of it: a text. */
on("oneinch:end", e => { if (!e || e.how !== "wise") return; const [from, emoji, msg] = WISE.text; setTimeout(() => { try { ctx.phone.text({ from: `${emoji} ${from}`, emoji, color: "#6D7F3A", msg, thread: "oneinch", title: from, need: true, dur: 4.8 }); } catch (x) { /* no phone */ } }, 9000); });
void did;
