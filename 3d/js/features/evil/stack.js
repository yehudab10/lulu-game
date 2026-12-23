// features/evil/stack.js — 🥔 THE STOREROOM (All the Potatoes' work): a sack swings from the hook, ✋ lets it go, and it lands on the others or beside them. Ten sacks, one tower.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Kit } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { STACK } from "./potatoes.js";
import { pick } from "./state.js";

export const SACKS = 10, H = 0.235, HALF = 0.42, AT = { x: -2.35, z: 0.55 };
const sack = i => { const k = new Kit(), c = ["#C8A46A", "#BC9659", "#D3B27C"][i % 3]; k.ball(0.3, c, 0, 0, 0, { sx: 1.45, sy: 0.42, sz: 1.0 }, 12); k.box(0.4, 0.012, 0.2, "#8D6E4C", 0, 0.118, 0.04); k.cone(0.09, 0.14, c, 0.45, 0.02, 0, { rz: -1.2 }, 7); k.torus(0.05, 0.014, "#6D4C41", 0.39, 0.01, 0, { ry: Math.PI / 2 }, Math.PI * 2, 8); return k.build("Sack", { shadow: true }); };
/** Where a sack that lets go at x comes down on the one under it: → "neat" | "ok" | "off". */
export const lands = d => (Math.abs(d) < 0.1 ? "neat" : Math.abs(d) < HALF * 0.86 ? "ok" : "off");
/** → { up, neat, of } | null */
export async function stack(rt) {
    const L = rt.lulu.obj, was = { x: L.position.x, z: L.position.z, ry: L.rotation.y }, g = new THREE.Group(), cam = rt.set.camera, fov0 = cam.fov, hidden = [rt.byId.cust && rt.byId.cust.p.obj].filter(Boolean), geos = []; rt.add(g); for (const o of hidden) o.visible = false;
    const mk = i => { const o = sack(i); o.traverse(m => { if (m.isMesh) geos.push(m.geometry); }); g.add(o); return o; }, rope = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.014, 0.014, 1, 6)), rt.own(new THREE.MeshStandardMaterial({ color: "#5D4037" }))); g.add(rope);
    const P0 = new Kit(); P0.box(1.5, 0.1, 0.95, "#A1784F", AT.x, 0.05, AT.z); for (const s of [-1, 0, 1]) P0.box(1.5, 0.05, 0.14, "#8D6239", AT.x, 0.125, AT.z + s * 0.36); const pal = P0.build("Pallet"); pal.traverse(m => { if (m.isMesh) geos.push(m.geometry); }); g.add(pal);
    const st = { t: 0, n: 0, up: [], neat: 0, over: 0, quit: false, cur: null, fall: null, loose: [] }, from = new THREE.Vector3(), look = new THREE.Vector3();
    const top = () => 0.15 + st.up.length * H, next = () => { st.cur = { o: mk(st.n), ph: Math.random() * 6 }; st.n++; }; next(); rt.data.sacks = st;
    rt.camFn = (r, dt) => { const tall = innerWidth < innerHeight, k = 1 - Math.exp(-dt * 4), fov = tall ? 62 : 44, y = Math.min(1.5, 0.85 + st.up.length * 0.07); from.set(AT.x + 1.0, y + 0.55, AT.z - (tall ? 3.5 : 3.35)); look.set(AT.x + (tall ? 0.1 : 0.35), y, AT.z); cam.position.lerp(from, k); r.camLook.lerp(look, k); cam.lookAt(r.camLook); cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix(); return true; };
    if (ctx.G) ctx.G.hint = STACK.hint;
    await rt.runMode({
        up: "ENOUGH", tap: true, prompt: () => (st.over || st.fall ? "" : `Let it go (${SACKS - st.n + 1})`),
        update(r, dt, P) {
            st.t += dt; L.position.set(AT.x + 1.45, 0, AT.z - 0.1); L.rotation.y = -Math.PI / 2 - 0.35;
            const y = Math.min(2.62, top() + 0.95), w = 1.55 + st.n * 0.1;
            for (const q of st.loose) { q.v += 9 * dt; q.y = Math.max(0.12, q.y - q.v * dt); q.x += q.d * dt * (q.y > 0.13 ? 1.1 : 0.0); q.o.position.set(q.x, q.y, AT.z - 0.1); if (q.y > 0.13) q.o.rotation.z -= q.d * dt * 5; }
            if (st.cur) { const x = AT.x + Math.sin(st.t * w + st.cur.ph) * 0.95; st.cur.x = x; st.cur.o.position.set(x, y, AT.z); st.cur.o.rotation.z = Math.cos(st.t * w + st.cur.ph) * 0.14; rope.visible = true; const cx = AT.x, dx = x - cx, l = Math.hypot(dx, 3.05 - y); rope.scale.y = l; rope.position.set((x + cx) / 2, (y + 3.05) / 2, AT.z); rope.rotation.z = -Math.atan2(cx - x, 3.05 - y); } else rope.visible = false;
            if (st.fall) {
                const F = st.fall; F.v += 12 * dt; F.o.position.y -= F.v * dt; const land = top() + 0.1; if (F.o.position.y <= land) {
                    const under = st.up.length ? st.up[st.up.length - 1].x : AT.x, how = lands(F.x - under); st.fall = null; F.o.rotation.z = 0;
                    if (how === "off") { st.loose.push({ o: F.o, x: F.x, y: land, v: 0, d: Math.sign(F.x - under) || 1 }); tone(160, 0.25, "sawtooth", 0.07, 70); r.bubble(pick(STACK.fall), L, 2, { hold: true }); }
                    else { F.o.position.y = land; F.o.scale.set(1.08, 0.86, 1.05); st.up.push(F); if (how === "neat") { st.neat++; tone(620 + st.up.length * 40, 0.1, "triangle", 0.1); r.burst({ x: F.x, y: land + 0.1, z: AT.z }, ["#FFE0A3", "#C8A46A"], 10, 1.5, 0.05); } tone(95, 0.12, "sine", 0.2, 50); if (Math.random() < 0.55) r.bubble(pick(how === "neat" ? STACK.neat : STACK.off), rt.byId.boss.p.obj, 1.8); }
                    if (st.n >= SACKS || st.up.length >= 9) { st.over = 0.001; if (r.lulu.act) r.lulu.act("show"); } else next();
                }
            }
            // (a crooked tower breathes a little)
            const lean = st.up.length ? st.up[st.up.length - 1].x - AT.x : 0; st.up.forEach((q, i) => { q.o.position.x = q.x + Math.sin(st.t * 2.1) * 0.02 * i * Math.min(1, Math.abs(lean) * 2); });
            if (st.over) return (st.over += dt) > 1.6;
            if (P.back) { st.quit = true; return true; }
            if (st.cur && st.t > 0.6 && (P.interact || P.confirm)) { st.fall = { o: st.cur.o, x: st.cur.x, v: 0 }; st.cur = null; tone(700, 0.04, "square", 0.05); if (r.lulu.act) r.lulu.act("reach", 0.4); }
            return false;
        },
    });
    if (ctx.G && ctx.G.hint === STACK.hint) ctx.G.hint = ""; if (rt.disposed) return null;
    rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); g.removeFromParent(); for (const q of geos) q.dispose(); for (const o of hidden) o.visible = true; L.position.set(was.x, 0, was.z); L.rotation.y = was.ry;
    return st.quit && !st.up.length ? null : { up: st.up.length, neat: st.neat, of: SACKS };
}
