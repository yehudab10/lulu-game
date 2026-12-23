// features/evil/tickets.js — 📋 WRITING TICKETS (the Cozy Cell Company's work): people walk past the window; the board says what is against the law right now; ✋ (or a tap) stamps whoever
// stands on the yellow line. The law changes twice. Whoever is stamped goes upstairs, complaining; whoever did nothing says so.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { Kit } from "../decor/props.js";
import { canvasPlane, tone } from "../interiors/fx.js";
import { LAWS, TICKET } from "./cells.js";
import { pick } from "./state.js";

export const N = 11, SPEED = 1.35, GAP = 1.75, ZONE = 0.75, Z = -2.05, HINT = "Read the board, then stamp whoever breaks it";
const COL = ["#1E88E5", "#8E24AA", "#43A047", "#F4511E", "#6D4C41", "#00897B", "#C2185B"];
const THING = {
    hat(k) { k.cyl(0.24, 0.24, 0.03, "#C62828", 0, 0, 0, {}, 18); k.cyl(0.15, 0.16, 0.26, "#C62828", 0, 0.13, 0, {}, 18); k.cyl(0.165, 0.165, 0.05, "#FFD54F", 0, 0.04, 0, {}, 18); return [0, 1.72, 0]; },
    umbrella(k) { k.cyl(0.016, 0.016, 1.1, "#5D4037", 0, 0.45, 0); k.cone(0.72, 0.34, "#3949AB", 0, 1.05, 0, {}, 10); k.ball(0.03, "#FFD54F", 0, 1.24, 0); return [0.3, 1.05, 0.12]; },
    balloon(k) { k.ball(0.24, "#EF5350", 0, 1.15, 0, { sy: 1.2 }, 14); k.cone(0.05, 0.07, "#EF5350", 0, 0.85, 0); k.cyl(0.006, 0.006, 0.85, "#FFFFFF", 0, 0.42, 0); return [0.32, 1.0, 0.1]; },
    fish(k) { k.ball(0.17, "#78909C", 0, 0, 0, { sx: 2.1, sy: 0.75, sz: 0.6 }, 12); k.cone(0.15, 0.22, "#546E7A", -0.42, 0, 0, { rz: -Math.PI / 2, sz: 0.4 }, 6); k.ball(0.035, "#FFFFFF", 0.24, 0.05, 0.08); k.ball(0.018, "#212121", 0.25, 0.05, 0.11); return [0.1, 1.12, 0.38]; },
};
/** → { good, bad, of } | null */
export async function tickets(rt) {
    const L = rt.lulu.obj, was = { x: L.position.x, z: L.position.z, ry: L.rotation.y }, hidden = [rt.byId.boss, rt.byId.cust].filter(Boolean).map(p => p.p.obj), g = new THREE.Group(), cam = rt.set.camera, fov0 = cam.fov, order = LAWS.slice().sort(() => Math.random() - 0.5);
    rt.add(g); for (const o of hidden) o.visible = false;
    const line = new THREE.Mesh(rt.own(new THREE.BoxGeometry(ZONE * 2, 0.012, 1.0)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFD54F", transparent: true, opacity: 0.7, toneMapped: false }))); line.position.set(0, 0.02, Z); g.add(line);
    const st = { t: 0, n: 0, next: 0.4, law: 0, good: 0, bad: 0, of: 0, over: 0, cool: 0, quit: false }, walkers = [], geos = [];
    const sign = canvasPlane(rt.set, 2.5, 0.72, (q, w, h) => { const l = order[st.law % 4]; q.fillStyle = "#263238"; q.fillRect(0, 0, w, h); q.strokeStyle = "#FFE082"; q.lineWidth = 8; q.strokeRect(8, 8, w - 16, h - 16); q.fillStyle = "#FFE082"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = `600 ${h * 0.17}px Fredoka, Arial`; q.fillText("THE LAW, AS OF NOW", w / 2, h * 0.23); q.fillStyle = "#FFFFFF"; q.font = `700 ${h * 0.42}px Fredoka, Arial`; q.fillText(l.law, w / 2, h * 0.63, w * 0.9); }, { px: 512 }); sign.mesh.position.set(0, 2.42, -2.75); g.add(sign.mesh);
    const from = new THREE.Vector3(), look = new THREE.Vector3();
    rt.camFn = (r, dt) => { const tall = innerWidth < innerHeight, k = 1 - Math.exp(-dt * 5), fov = tall ? 70 : 46; from.set(0, 1.75, tall ? 2.3 : 2.2); look.set(0, tall ? 1.35 : 1.42, -2.4); cam.position.lerp(from, k); r.camLook.lerp(look, k); cam.lookAt(r.camLook); cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix(); return true; };
    if (ctx.G) ctx.G.hint = HINT;
    const add = () => {
        const id = Math.random() < 0.52 ? order[st.law % 4].id : pick(LAWS.concat({ id: "" })).id, p = spawnPerson(st.n % 2 ? "npcWoman" : "npcMan", { colors: { Top: pick(COL), Bottom: "#37474F" } }), dir = st.n % 3 === 2 ? -1 : 1;
        if (id) { const k = new Kit(), [x, y, z] = THING[id](k), o = k.build("Thing"); o.position.set(x, y, z); p.obj.add(o); o.traverse(m => { if (m.isMesh) geos.push(m.geometry); }); }
        p.obj.position.set(-4.0 * dir, 0, Z); p.obj.rotation.y = dir * Math.PI / 2; g.add(p.obj); walkers.push({ p, id, dir, x: -4.0 * dir, z: Z, st: "walk", t: 0, seen: false }); st.n++; st.next = GAP * (1 - 0.02 * st.n);
    };
    const inZone = () => walkers.filter(w => w.st === "walk" && Math.abs(w.x) < ZONE + 0.15).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0];
    rt.data.jail = { walkers, st, zone: inZone, law: () => order[st.law % 4].id };
    await rt.runMode({
        up: "ENOUGH", tap: true, prompt: () => (st.over ? "" : "Stamp"),
        update(r, dt, P) {
            st.t += dt; st.cool -= dt; L.position.set(-0.95, 0, -0.55); L.rotation.y = Math.PI - 0.5;
            if (!st.over && st.n < N && (st.next -= dt) <= 0) { if (st.n === 4 || st.n === 8) { if (!st.sw || st.sw !== st.n) { st.sw = st.n; st.law++; sign.redraw(); st.next = 1.5; tone(523, 0.1, "square", 0.07); tone(392, 0.2, "square", 0.07, 0, 0.12); r.bubble(pick(TICKET.change), L, 2, { hold: true }); return false; } } add(); }
            for (const w of walkers) {
                w.t += dt; if (w.st === "walk") { w.x += w.dir * SPEED * dt; if (!w.seen && w.x * w.dir > ZONE + 0.2) { w.seen = true; if (w.id === order[st.law % 4].id) { st.of++; if (Math.random() < 0.5) r.bubble(pick(TICKET.missed), L, 1.6); } } if (w.x * w.dir > 4.1) { w.st = "gone"; w.p.obj.visible = false; } }
                else if (w.st === "taken" && w.t > 0.9) { w.x += (3.3 - w.x) * dt * 1.6; w.z += (1.2 - w.z) * dt * 1.6; w.p.obj.rotation.y = 0.8; if (w.t > 3) { w.st = "gone"; w.p.obj.visible = false; } }
                w.p.obj.position.set(w.x, 0, w.z); if (w.st !== "gone") w.p.update(dt, { walk: w.st === "walk" || w.t > 0.9 ? SPEED : 0 });
            }
            if (st.over) return (st.over += dt) > 1.2;
            if (P.back) { st.quit = true; return true; }
            if ((P.interact || P.confirm) && st.t > 0.6 && st.cool <= 0) {
                st.cool = 0.4; if (r.lulu.act) r.lulu.act("swing", 0.4); tone(120, 0.09, "square", 0.14, 70); const w = inZone();
                if (w && w.id === order[st.law % 4].id) { w.st = "taken"; w.t = 0; w.seen = true; st.good++; st.of++; if (w.p.act) w.p.act("hop"); r.burst({ x: w.x, y: 1.5, z: Z + 0.2 }, ["#FFE082", "#FFFFFF"], 12, 1.8, 0.05); r.bubble(pick(order[st.law % 4].fine), w.p.obj, 1.9, { hold: true }); tone(740, 0.1, "triangle", 0.1, 0, 0.05); }
                else if (w) { st.bad++; w.t = 0; if (w.p.act) w.p.act("no"); r.bubble(pick(TICKET.wrong), w.p.obj, 1.9, { hold: true }); tone(180, 0.2, "sawtooth", 0.05, 120, 0.05); }
            }
            if (st.n >= N && !walkers.some(w => w.st === "walk")) st.over = 0.001;
            return false;
        },
    });
    if (ctx.G && ctx.G.hint === HINT) ctx.G.hint = ""; if (rt.disposed) return null;
    rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); g.removeFromParent(); for (const q of geos) q.dispose(); for (const o of hidden) o.visible = true; L.position.set(was.x, 0, was.z); L.rotation.y = was.ry;
    return st.quit && !st.good ? null : { good: st.good, bad: st.bad, of: Math.max(1, st.of), laws: order.map(l => l.id) };
}
