// features/evil/photo.js — 📷 THE PICTURE (Shoes for Geese's work): Gertrude, who is fine, has to look like she isn't. She walks about; now and then she stops, looks into the
// lens and hangs her head. ✋ then. Three pictures. The best one is the poster. She has never been asked, and she has opinions.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { tone } from "../interiors/fx.js";
import { GOOSE } from "./geese.js";
import { pick } from "./state.js";

export const SHOTS = 3, HINT = "Wait for the sad face, then press";
export const honk = (v = 0.12) => { tone(310, 0.16, "sawtooth", v, 240); tone(236, 0.12, "square", v * 0.4, 190, 0.1); };
/** The poster: a goose, her feet, and what it says. q 0…3 = how many good pictures there were. */
export function drawPoster(g, w, h, q = 1) {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#4F6D7A"); sky.addColorStop(1, "#B8C9CF"); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = "#EEF3F5"; g.fillRect(0, h * 0.72, w, h * 0.28);
    const x = w * 0.42, y = h * 0.52, s = h * 0.17; g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(x, y, s * 1.35, s * 0.85, -0.12, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - s * 1.1, y - s * 0.3); g.lineTo(x - s * 1.8, y - s * 0.75); g.lineTo(x - s * 1.0, y + s * 0.3); g.fill();
    g.strokeStyle = "#FFFFFF"; g.lineWidth = s * 0.42; g.lineCap = "round"; g.beginPath(); g.moveTo(x + s * 1.0, y - s * 0.2); q > 1 ? g.quadraticCurveTo(x + s * 1.5, y - s * 1.7, x + s * 1.95, y - s * 0.95) : g.quadraticCurveTo(x + s * 1.2, y - s * 1.2, x + s * 1.35, y - s * 1.75); g.stroke();
    const hx = x + s * (q > 1 ? 2.0 : 1.38), hy = y - s * (q > 1 ? 0.85 : 1.85); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(hx, hy, s * 0.34, 0, 7); g.fill(); g.fillStyle = "#F57C00"; g.beginPath(); g.moveTo(hx + s * 0.25, hy - s * 0.1); g.lineTo(hx + s * 0.75, hy + s * 0.16); g.lineTo(hx + s * 0.22, hy + s * 0.18); g.fill(); g.fillStyle = "#212121"; g.beginPath(); g.arc(hx + s * 0.08, hy - s * 0.06, s * 0.06, 0, 7); g.fill();
    if (q > 0) { g.fillStyle = "#4FC3F7"; g.beginPath(); g.arc(hx + s * 0.02, hy + s * 0.2, s * 0.07, 0, 7); g.fill(); }
    g.strokeStyle = "#F57C00"; g.lineWidth = s * 0.12; for (const d of [-0.3, 0.35]) { const fx = x + s * d; g.beginPath(); g.moveTo(fx, y + s * 0.8); g.lineTo(fx, h * 0.8); g.moveTo(fx - s * 0.22, h * 0.815); g.lineTo(fx, h * 0.8); g.lineTo(fx + s * 0.28, h * 0.815); g.stroke(); }
    g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * 0.1}px Fredoka, Arial, sans-serif`; g.fillText(["SHE HAD LUNCH", "SHE HAS NO SHOES", "HER FEET. YOUR FAULT", "BAREFOOT. SINCE BIRTH"][q], w / 2, h * 0.12, w * 0.92); g.fillStyle = "#004D5A"; g.font = `600 ${h * 0.06}px Fredoka, Arial, sans-serif`; g.fillText("give until it honks", w / 2, h * 0.92, w * 0.9);
}
/** Gertrude, in the room for good: she walks between a few places, and does what she likes. → { G (her group), a, x, z, tick(dt), mood } */
export function gertrude(rt) {
    const G = new THREE.Group(), S = { G, a: null, x: 2.3, z: -0.4, h: -1.2, mood: "idle", t: 2, to: null, face: null }, P = [[2.4, -0.9], [1.4, -0.6], [2.8, 0.3], [0.9, -1.4], [2.2, -1.9]]; G.name = "Gertrude"; rt.add(G);
    Promise.all([import("../farm/animals.js"), import("../pets/rig.js"), import("../farm/species.js")]).then(([m, rig, sp]) => { if (!m.hasKit()) m.useKit(rig, sp.defineFarmSpecies); if (rt.disposed) return; S.a = m.make("goose", { scale: 1.15 }); G.add(S.a.group); }).catch(e => console.warn("[evil] goose", e));
    S.go = (x, z) => { S.to = { x, z }; S.mood = "walk"; };
    S.tick = dt => {
        let v = 0; if (S.to) { const dx = S.to.x - S.x, dz = S.to.z - S.z, l = Math.hypot(dx, dz); if (l < 0.08) { S.to = null; S.mood = "idle"; S.t = 1 + Math.random() * 3; } else { v = 0.75; S.x += dx / l * v * dt; S.z += dz / l * v * dt; S.want = Math.atan2(dx, dz); } }
        else if (!S.held && (S.t -= dt) <= 0) { if (Math.random() < 0.5) S.go(...pick(P)); else { S.mood = pick(["peck", "happy", "idle", "look"]); S.t = 1.6 + Math.random() * 2; if (S.mood === "happy") { honk(0.05); rt.bubble(pick(GOOSE.honk), G, 1.4); } } }
        if (S.want != null) { let d = S.want - S.h; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; S.h += d * Math.min(1, dt * 7); }
        G.position.set(S.x, 0, S.z); G.rotation.set(S.mood === "sad" ? 0.16 : 0, S.h, 0, "YXZ"); if (S.a) { S.a.pose(v ? "walk" : S.mood === "sad" ? "sleep" : S.mood); if (S.face) S.a.lookAt(S.face.x, S.face.y, S.face.z); else S.a.lookAt(null); S.a.update(dt, v); }
    };
    return S;
}
/** → { good, n } | null */
export async function photo(rt) {
    const S = rt.data.goose; if (!S) return null;
    const L = rt.lulu.obj, hidden = [L, rt.byId.cust && rt.byId.cust.p.obj].filter(Boolean), cam = rt.set.camera, fov0 = cam.fov, from = new THREE.Vector3(-1.55, 0.62, -1.15), look = new THREE.Vector3(), tear = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.03, 8, 6)), rt.own(new THREE.MeshBasicMaterial({ color: "#4FC3F7", toneMapped: false })));
    for (const o of hidden) o.visible = false; tear.visible = false; rt.add(tear);
    const F = document.createElement("div"); F.className = "ev-finder"; F.innerHTML = "<i></i><i></i><i></i><i></i><b></b>"; document.body.appendChild(F); if (!document.getElementById("ev-finder-css")) { const c = document.createElement("style"); c.id = "ev-finder-css"; c.textContent = ".ev-finder{position:fixed;inset:12% 14% 22%;pointer-events:none;z-index:4}.ev-finder i{position:absolute;width:34px;height:34px;border:4px solid #fff;opacity:.9}.ev-finder i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}.ev-finder i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}.ev-finder i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}.ev-finder i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}.ev-finder b{position:fixed;inset:0;background:#fff;opacity:0;transition:opacity .35s}.ev-finder.flash b{opacity:.95;transition:none}"
        + ".ev-finder::before{content:'';position:fixed;inset:0;background:radial-gradient(ellipse at center,rgba(20,40,80,0) 35%,rgba(14,28,64,.62));opacity:0;transition:opacity .3s}.ev-finder.sad::before{opacity:1}.ev-finder.sad i{border-color:#FFD54F}@media (max-aspect-ratio:1/1){.ev-finder{inset:26% 7% 34%}}"; document.head.appendChild(c); }
    if (ctx.G) ctx.G.hint = HINT;
    const st = { t: 0, ph: "walk", left: 1.6, n: 0, good: 0, pan: 0, cool: 0, over: 0, quit: false }; S.held = true; S.to = null; S.x = 1.4; S.z = -1.2;
    rt.camFn = (r, dt) => { const tall = innerWidth < innerHeight, k = 1 - Math.exp(-dt * 4), fov = tall ? 58 : 36; from.set(-1.6, 0.7, -1.1); look.set(S.x, 0.5, S.z + st.pan); cam.position.lerp(from, 1 - Math.exp(-dt * 6)); r.camLook.lerp(look, k); cam.lookAt(r.camLook); cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix(); return true; };
    await rt.runMode({
        up: "LEAVE HER", tap: true, prompt: () => (st.over ? "" : `Take the picture (${SHOTS - st.n})`),
        update(r, dt, P) {
            st.t += dt; st.cool -= dt; st.pan += ((input.moveX || 0) * 0.5 - st.pan) * Math.min(1, dt * 4);
            if (st.over) return (st.over += dt) > 1.5;
            if (P.back) { st.quit = true; return true; }
            // walk → stop → sad (now!) → walk
            if (st.ph === "walk") { if (!S.to) { if (st.gone) { st.gone = 0; st.ph = "stop"; st.left = 0.5 + Math.random() * 0.8; S.mood = pick(["happy", "peck", "look"]); if (S.mood === "happy") { honk(); r.bubble(pick(GOOSE.honk), S.G, 1.1); } } else { st.gone = 1; S.go(1.2 + Math.random() * 1.3, -2.0 + Math.random() * 1.7); } } }
            else if ((st.left -= dt) <= 0) { if (st.ph === "stop") { st.ph = "sad"; st.left = 1.35; S.mood = "sad"; S.want = Math.atan2(cam.position.x - S.x, cam.position.z - S.z); [330, 311, 294, 262].forEach((f, i) => tone(f, 0.26, "triangle", 0.07, f * 0.97, i * 0.17)); } else { st.ph = "walk"; S.mood = "idle"; S.face = null; } }
            F.classList.toggle("sad", st.ph === "sad"); tear.visible = st.ph === "sad"; if (tear.visible) { const k = 1 - (st.left % 0.7) / 0.7; tear.position.set(S.x + Math.sin(S.h) * 0.34, 0.62 - k * 0.4, S.z + Math.cos(S.h) * 0.34); }
            if ((P.interact || P.confirm) && st.t > 0.8 && st.cool <= 0) { st.cool = 0.9; st.n++; const ok = st.ph === "sad"; if (ok) st.good++; tone(1900, 0.03, "square", 0.08); tone(900, 0.05, "square", 0.07, 0, 0.06); F.classList.add("flash"); setTimeout(() => F.classList.remove("flash"), 60); r.bubble(pick(ok ? GOOSE.good : GOOSE.bad).replace("*click* ", ""), S.G, 2, { hold: true }); if (!ok) honk(0.08); if (st.n >= SHOTS) st.over = 0.001; }
            return false;
        },
        stop() { F.remove(); },
    });
    F.remove(); if (ctx.G && ctx.G.hint === HINT) ctx.G.hint = ""; S.held = false; S.face = null; S.mood = "idle"; S.t = 1.5;
    if (rt.disposed) return null; tear.removeFromParent(); rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); for (const o of hidden) o.visible = true;
    return st.n ? { good: st.good, n: st.n } : null;
}
