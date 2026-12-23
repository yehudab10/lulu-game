// features/evil/breathe.js — 🧘 THE BREATHING CLASS (the Quiet Driveway's work): four people on pillows with their eyes shut. HOLD ✋ (or a finger) and the paper slides to the next one; when
// somebody snorts, let go: an eye is about to open. Whoever signs drops the keys in the bowl.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { Kit } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { RETREAT, CLASS } from "./retreat.js";
import { pick } from "./state.js";
import { lap } from "./skirt.js";

export const NEED = 2.3, STRIKES = 3, SEATS = [[-0.7, -1.95], [0.15, -0.95], [1.05, -0.95], [1.5, -1.95]], HER = [-1.35, -0.2];
/** → { signed, caught } | null */
export async function breathe(rt) {
    const L = rt.lulu.obj, was = { x: L.position.x, z: L.position.z, ry: L.rotation.y }, hidden = [rt.byId.boss, rt.byId.cust].filter(Boolean).map(p => p.p.obj), g = new THREE.Group(), cam = rt.set.camera, fov0 = cam.fov, geos = [], put = (k, n) => { const o = k.build(n, { shadow: true }); o.traverse(m => { if (m.isMesh) geos.push(m.geometry); }); g.add(o); return o; }; rt.add(g); for (const o of hidden) o.visible = false;
    const K = new Kit(); SEATS.forEach(([x, z], i) => K.cyl(0.36, 0.4, 0.13, ["#AED581", "#FFCC80", "#90CAF9", "#CE93D8"][i], x, 0.065, z, {}, 18)); K.cyl(0.24, 0.14, 0.12, "#8D6E63", HER[0] + 0.55, 0.06, HER[1] + 0.1, {}, 16); put(K, "Pillows");
    const pk = new Kit(); pk.box(0.42, 0.012, 0.56, "#FFFDF5", 0, 0.03, 0); for (let i = 0; i < 5; i++) pk.box(0.3, 0.005, 0.022, "#90A4AE", 0, 0.04, -0.2 + i * 0.07); pk.box(0.24, 0.006, 0.014, "#C62828", 0, 0.04, 0.2); pk.cyl(0.013, 0.013, 0.26, "#1A237E", 0.16, 0.055, 0.1, { rx: Math.PI / 2, rz: 0.3 }); const paper = put(pk, "Paper");
    const who = [0, 1, 3, 4].map((n, i) => { const v = RETREAT.visitors[n]; return rt.person("breather" + i, v.key, { x: SEATS[i][0], z: SEATS[i][1], ry: 0 }, { name: v.name, colors: v.colors, pose: { sit: true }, faceLulu: false, collide: false, y: -0.12 }); });
    who.forEach((q, i) => { const o = lap(q.p, RETREAT.visitors[[0, 1, 3, 4][i]], true); if (o) o.traverse(m => { if (m.isMesh) geos.push(m.geometry); }); });
    const ring = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.47, 0.035, 6, 30)), rt.own(new THREE.MeshBasicMaterial({ color: "#9CCC65", toneMapped: false }))); ring.rotation.x = -Math.PI / 2; g.add(ring);
    const st = { t: 0, i: 0, p: 0, ph: "calm", left: 2.2, signed: 0, caught: 0, over: 0, held: false, quit: false, say: 0.4, back: 0 }, from = new THREE.Vector3(), look = new THREE.Vector3();
    rt.data.calm = st;
    rt.camFn = (r, dt) => { const tall = innerWidth < innerHeight, k = 1 - Math.exp(-dt * 5), fov = tall ? 66 : 44; from.set(tall ? 0.2 : 0.5, tall ? 2.75 : 2.4, tall ? 2.85 : 2.6); look.set(tall ? 0.15 : 0.25, 0.55, -1.05); cam.position.lerp(from, k); r.camLook.lerp(look, k); cam.lookAt(r.camLook); cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix(); return true; };
    const pd = e => { if (!(e.target && e.target.closest && e.target.closest("button"))) st.held = true; }, pu = () => { st.held = false; }; addEventListener("pointerdown", pd, true); addEventListener("pointerup", pu, true); addEventListener("pointercancel", pu, true);
    if (ctx.G) ctx.G.hint = CLASS.hint;
    const hum = f => { tone(f, 1.5, "sine", 0.05, f * 0.98); tone(f * 1.5, 1.5, "sine", 0.025, f * 1.47); };
    await rt.runMode({
        up: "ENOUGH", prompt: () => (st.over ? "" : st.ph === "calm" ? "Hold: slide the paper" : "Let go!"),
        update(r, dt, P) {
            st.t += dt; L.position.set(HER[0], 0, HER[1]); L.rotation.y = Math.atan2(0.2 - HER[0], -1.2 - HER[1]);
            const hold = !st.over && st.t > 0.8 && (st.held || !!input.interactHeld), W = who[st.i];
            if (st.over) { paper.visible = false; ring.visible = false; return (st.over += dt) > 1.6; }
            if (P.back) { st.quit = true; return true; }
            // calm → a snort → an eye → calm
            if ((st.left -= dt) <= 0) { if (st.ph === "calm") { st.ph = "tell"; st.left = 0.55; tone(230, 0.2, "sawtooth", 0.06, 150); if (W.p.act) W.p.act("sniff", 0.5); } else if (st.ph === "tell") { st.ph = "open"; st.left = 1.15; W.pose = { sit: true, point: true }; r.bubble(pick(CLASS.open), W.p.obj, 1.3, { hold: true }); } else { st.ph = "calm"; st.left = 1.3 + Math.random() * 1.7; W.pose = { sit: true }; } }
            if (st.ph === "calm" && (st.say -= dt) <= 0) { st.say = 3.4; r.bubble(CLASS.breathe[st.line = ((st.line == null ? -1 : st.line) + 1) % CLASS.breathe.length], L, 2.2); hum(st.line % 2 ? 196 : 220); }
            st.back = Math.max(0, st.back - dt);
            if (hold && !st.back) {
                if (st.ph === "open") { st.caught++; st.p = 0; st.back = 1.1; tone(170, 0.3, "sawtooth", 0.07, 90); r.bubble(pick(CLASS.caught), W.p.obj, 1.8, { hold: true }); if (r.lulu.act) r.lulu.act("flinch"); if (st.caught >= STRIKES) st.over = 0.001; }
                else { st.p = Math.min(1, st.p + dt / NEED); if (Math.floor(st.t * 8) !== st.tk) { st.tk = Math.floor(st.t * 8); tone(1400, 0.02, "sawtooth", 0.012); } }
            }
            const [tx, tz] = SEATS[st.i]; paper.position.set(HER[0] + 0.25 + (tx - HER[0] - 0.25) * st.p, 0, HER[1] - 0.15 + (tz + 0.62 - HER[1] + 0.15) * st.p); ring.position.set(tx, 0.03, tz); ring.material.color.set(st.ph === "calm" ? "#9CCC65" : st.ph === "tell" ? "#FFCA28" : "#E53935");
            if (st.p >= 1) { st.signed++; st.p = 0; st.back = 0.5; r.bubble(pick(CLASS.signed), W.p.obj, 1.9, { hold: true }); W.pose = { sit: true }; [1320, 1760, 1480].forEach((f, i) => tone(f, 0.08, "triangle", 0.08, 0, 0.1 + i * 0.07)); const k = new Kit(); k.torus(0.04, 0.012, "#FFD54F", 0, 0, 0, { rx: 1.4 }, Math.PI * 2, 10); k.box(0.03, 0.012, 0.11, "#CFD8DC", 0.02, 0, 0.09); const o = put(k, "Keys"); o.position.set(HER[0] + 0.5 + st.signed * 0.03, 0.12 + st.signed * 0.02, HER[1] + 0.08); o.rotation.y = st.signed * 1.4; r.burst({ x: HER[0] + 0.55, y: 0.3, z: HER[1] + 0.1 }, ["#FFD54F", "#FFF59D"], 10, 1.4, 0.04); if (++st.i >= 4) { st.i = 3; st.over = 0.001; } else { st.ph = "calm"; st.left = 1.5 + Math.random(); } }
            return false;
        },
    });
    removeEventListener("pointerdown", pd, true); removeEventListener("pointerup", pu, true); removeEventListener("pointercancel", pu, true); if (ctx.G && ctx.G.hint === CLASS.hint) ctx.G.hint = ""; if (rt.disposed) return null;
    rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); g.removeFromParent(); for (const q of geos) q.dispose(); for (const q of who) { q.p.obj.removeFromParent(); rt.people.splice(rt.people.indexOf(q), 1); delete rt.byId[q.id]; } for (const o of hidden) o.visible = true; L.position.set(was.x, 0, was.z); L.rotation.y = was.ry;
    return st.quit && !st.signed ? null : { signed: st.signed, caught: st.caught };
}
