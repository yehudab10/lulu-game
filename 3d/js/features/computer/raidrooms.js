// features/computer/raidrooms.js — 📦 the raid in other rooms: the evidence room at both precincts (a wire cage with boxes and Clerk Zuckerbrot, there only while something of hers is
// in it), and the label that stays on a toaster in Ima's kitchen for a few days.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { ensureModels } from "../../models.js";
import { current, pick } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { textPlane } from "../../core/sets.js";
import { P, E, live, giveBack, RT } from "./raid.js";
import { GONE } from "./state.js";
import { RW } from "./raidwords.js";
import { label } from "./model.js";

export const CAGE = { x: 1.0, z: 3.95 }, TOASTER = [-7.75, 1.0, -2.575];
/** The form is down (half of the time is over): she signs, and nobody has to look away. */
export const formReady = () => !!P.box && (P.box.signed || E.left(P) <= P.box.long / 2);
function cage(rt) {
    const g = new THREE.Group(), K = new Kit(), x0 = CAGE.x, z0 = CAGE.z;
    K.box(1.7, 0.95, 0.42, "#546E7A", 0, 0.475, 0).box(1.8, 0.05, 0.5, "#37474F", 0, 0.975, 0); for (let i = 0; i < 9; i++) K.box(0.018, 1.15, 0.018, "#90A4AE", -0.84 + i * 0.21, 1.58, -0.18); K.box(1.72, 0.03, 0.03, "#78909C", 0, 2.14, -0.18);
    for (const [x, y, w, c] of [[-0.55, 1.13, 0.4, "#C79A6A"], [0.0, 1.1, 0.34, "#B58457"], [-0.5, 1.4, 0.3, "#D7AE7C"]]) K.box(w, 0.26, 0.26, c, x, y, -0.36).box(0.05, 0.262, 0.262, "#EAD7B5", x, y, -0.36);
    const s = textPlane(["EVIDENCE"], { w: 1.2, h: 0.24, bg: "#FFF59D", fg: "#B71C1C", font: 84 }); rt.own(s.material, s.material.map); s.position.set(0, 2.32, -0.15); g.add(K.build("EvidenceCage"), s); g.position.set(x0, 0, z0); g.rotation.y = Math.PI; rt.add(g); rt.cols.push({ id: "evidence", x0: x0 - 0.95, x1: x0 + 0.95, z0: z0 - 0.3, z1: z0 + 1.2, on: true });          // (against the front wall, across from the desk)
    ensureModels(["npcMan"]).then(() => { if (rt.disposed || !P.box) return; const p = rt.person("evclerk", "npcMan", { x: x0 - 0.45, z: z0 + 0.55, ry: Math.PI }, { name: RW.ev.who, colors: { Top: "#8D9DB6", Bottom: "#37474F" }, collide: false }); rt.data.evclerk = p; }).catch(() => {});
    rt.data.evidence = { g, hot: rt.hot({ id: "evidence", x: x0, z: z0 - 0.95, r: 1.25, who: "evclerk", label: RW.ev.hot, enabled: () => !!P.box, action: r => counter(r) }) };
}
export async function counter(rt) {
    const O = { emoji: "📦", color: "#546E7A", person: rt.byId.evclerk }, L = RW.ev; if (!P.box) return; const n = E.clerkPrice(P), i = await rt.choose(L.who, L.hi[P.raids % L.hi.length], [L.sign, L.look(n), L.no], O); if (rt.disposed || !P.box) return;
    if (i === 0) { if (!formReady()) return rt.say(L.who, L.up, O); await rt.say(L.who, L.yes, O); return got(rt, "signed"); }
    if (i !== 1) return; if (!wallet.spend(n)) return rt.say(L.who, L.poor, O); const r = E.clerk(P); saveSoon(); if (r.ok) { for (const t of L.looked) await rt.say(L.who, t, O); return got(rt, "clerk"); } tone(180, 0.2, "sawtooth", 0.05, 120); await rt.say(L.who, pick(L.caught), O);
}
function got(rt, how) { if (!giveBack(how) || rt.disposed) return; tone(523, 0.1, "triangle", 0.08, 784); rt.burst({ x: CAGE.x, y: 1.4, z: CAGE.z - 0.5 }, ["#FFD54F", "#FFFFFF", "#90CAF9"], 14, 1.8, 0.05); const E2 = rt.data.evidence; if (E2) E2.hot.enabled = () => false; }

on("interior:enter", () => { try {
    const rt = current(); if (!rt || !live()) return;
    if (rt.def.id === "police" && P.box) cage(rt);
    if (rt.def.id === "luluHome" && P.raids > 0 && P.t - P.last < 4 * E.DAY) { const l = label(rt, ["ELECTRONICS"], 0.2, 0.07); l.position.set(...TOASTER); rt.add(l); if (!P.told && rt.byId.ima) { P.told = 1; saveSoon(); rt.timers.push({ once: true, t: 5, gate: false, fn: () => { const m = rt.byId.ima; if (!rt.disposed && m && !RT.busy) rt.bubble(RW.after.ima[P.raids % RW.after.ima.length], m.p.obj, 5, { hold: true }); } }); } }
} catch (e) { console.error("[raid] room", e); } });
export const roomsDebug = { CAGE, counter, formReady, ctx, GONE };
