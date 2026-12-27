// features/cinema/seat.js — 🍿 IN HER SEAT: the picture (she sees it over people's heads), the words under it, and what an audience does: laugh, eat, throw one,
// shush him, clap, ask for the hat. The film never answers. Everybody else does.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { ICON, svg } from "../broadway/watch.js";
import { SFX, applause, babble } from "../broadway/sound.js";
import { H, floorAt } from "./data.js";
import { ASPECT } from "./screen.js";
const IC = Object.assign({}, ICON, {
    eat: svg(`<path d="M9 17h22l-3 19H12Z" fill="#fff"/><path d="M14 17l1.500 19M20 17v19M26 17l-1.500 19" stroke="#E53935"/><circle cx="12" cy="13" r="5" fill="#FFF3CC"/><circle cx="20" cy="9" r="6" fill="#FFE9A8"/><circle cx="28" cy="13" r="5" fill="#FFF3CC"/>`),
    throw: svg(`<circle cx="28" cy="11" r="6" fill="#FFF3CC"/><circle cx="32" cy="15" r="4" fill="#FFE9A8"/><path d="M5 34c3-9 9-14 17-17" stroke-dasharray="3 5"/><path d="M4 27l1 8 8-1"/>`),
    shush: svg(`<circle cx="20" cy="20" r="15" fill="#FFCC9E"/><circle cx="14" cy="16" r="1.800" fill="#2B1B2E"/><circle cx="26" cy="16" r="1.800" fill="#2B1B2E"/><path d="M18 34V22c0-3 4-3 4 0v12" fill="#FFE0BD"/><path d="M15 27h3M22 27h3"/>`),
    hat: svg(`<path d="M12 26V8h16v18" fill="#3A2E48"/><path d="M12 21h16" stroke="#E53935" stroke-width="4"/><path d="M4 27c8 4 24 4 32 0" fill="#3A2E48"/><path d="M33 5l3-3M35 10h4" stroke="#FF7043"/>`),
    help: svg(`<circle cx="14" cy="13" r="9" fill="#CFD8DC"/><circle cx="14" cy="13" r="2.500" fill="#fff"/><path d="M14 22c2 8 10 12 21 12" /><path d="M23 12h13M23 19h13" /><circle cx="29" cy="28" r="5" fill="#FFD54F"/>`),
    share: svg(`<path d="M8 15h17l-2 18H10Z" fill="#fff"/><path d="M13 15l1 18M20 15l-1 18" stroke="#E53935"/><circle cx="12" cy="12" r="4" fill="#FFF3CC"/><circle cx="20" cy="11" r="4.500" fill="#FFE9A8"/><path d="M27 25h9M32 20l5 5-5 5"/>`),
    take: svg(`<path d="M12 18h20l-3 18H15Z" fill="#fff"/><path d="M18 18l1 18M26 18l-1 18" stroke="#E53935"/><circle cx="16" cy="15" r="4" fill="#FFF3CC"/><circle cx="28" cy="15" r="4" fill="#FFE9A8"/><path d="M22 3v10M17 9l5 5 5-5"/>`),
    duck: svg(`<path d="M4 30c4-10 28-10 32 0Z" fill="#7E57C2"/><circle cx="20" cy="22" r="7" fill="#FFCC9E"/><path d="M20 3v9M15 8l5 5 5-5"/>`),
});
const bar = document.createElement("div"); bar.className = "bw-acts"; bar.id = "dentActs"; document.body.appendChild(bar);
const ACTS = ["laugh", "eat", "throw", "shush", "clap", "share", "take", "hat", "help", "duck"], NAMES = { laugh: "Laugh", eat: "Eat popcorn", throw: "Throw one", shush: "Shush them", clap: "Clap", hat: "Ask about the hat", help: "Help with the projector", duck: "Duck", share: "Pass the popcorn", take: "Take some" }, BTN = {}; let queue = [];
for (const id of ACTS) { const b = BTN[id] = document.createElement("button"); b.innerHTML = IC[id]; b.setAttribute("aria-label", NAMES[id]); b.dataset.act = id; b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); queue.push(id); }); bar.appendChild(b); }
const _t = new THREE.Vector3(), _e = new THREE.Vector3(), _p = new THREE.Vector3();
export const eyeOf = (s, out) => (s.balcony ? out.set(s.x * 0.5, 7.15, s.z + 0.5) : out.set(s.x * 0.96, floorAt(0, s.z) + 1.3, s.z + 0.34));
/** o: { seat, cap, film() → the Film showing or null, has(id) → is that button there, hot() → a button to press now, act(id, S), tick(dt, S) → true = over, leave() } */
export function seatMode(rt, o) {
    const S = { sel: 0, lx: 0, ly: 0, pan: 0, pose: null, poseT: 0, duck: false, first: true, fov: 45, look: new THREE.Vector3(), eye: new THREE.Vector3(), laughT: 9, clapT: 9 }; queue = []; bar.classList.add("on"); document.body.classList.add("bw-seat"); rt.data.seatS = S;
    const press = id => { const b = BTN[id]; b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120); S.pose = id; S.poseT = { clap: 0.8, laugh: 1.4, eat: 1.3, throw: 0.9, shush: 1.1, hat: 1.2, share: 0.9, take: 0.9 }[id] || 0; if (id === "clap") { S.clapT = 0; applause(0.8, 0.2); } if (id === "laugh") { S.laughT = 0; for (let i = 0; i < 4; i++) setTimeout(() => babble("ha", { f: 330 - i * 14, size: 1.2, d: 0.13 }, 0.2), i * 150); } if (id === "duck") S.duck = !S.duck; o.act(id, S); };
    rt.camFn = (r, dt, snap) => camera(r, dt, snap, S, o);
    return {
        up: true,
        update(r, dt, P) {
            S.laughT += dt; S.clapT += dt; if (P.back) return o.leave(S) !== false; for (const id of ACTS) BTN[id].classList.toggle("no", !o.has(id)); const vis = ACTS.filter(o.has); bar.style.zoom = vis.length > 6 ? 6 / vis.length : ""; bar.style.opacity = o.busy && o.busy() ? 0 : ""; const hot = o.hot(); if (hot && hot !== S.wasHot) S.sel = Math.max(0, vis.indexOf(hot)); S.wasHot = hot;
            if (P.navRight || P.right) S.sel++; if (P.navLeft || P.left) S.sel += vis.length - 1; S.sel %= Math.max(1, vis.length); if (P.interact || P.confirm) press(vis[S.sel]); while (queue.length) { const q = queue.shift(); if (o.has(q)) press(q); } for (const id of ACTS) { BTN[id].classList.toggle("sel", input.device !== "touch" && vis[S.sel] === id); BTN[id].classList.toggle("call", hot === id); }
            if (S.poseT > 0 && (S.poseT -= dt) <= 0) S.pose = null; r.luluPose = S.pose === "clap" ? { sit: true, clap: true } : { sit: true }; const L = r.lulu, g = { laugh: "laugh", eat: "eat", throw: "toss", shush: "whisper", hat: "point", share: "give", take: "reachOut" }[S.pose]; if (g && S.did !== S.pose) L.act(g, S.poseT); S.did = S.pose;
            return o.tick(dt, S) === true;
        },
        stop(r) { bar.classList.remove("on"); document.body.classList.remove("bw-seat", "bw-dark", "bw-hint"); r.camFn = null; r.luluPose = null; r.data.seatS = null; o.cap.clear(); },
    };
}
function camera(rt, dt, snap, S, o) {
    const cam = rt.set.camera, asp = window.innerWidth / Math.max(1, window.innerHeight), f = o.film(), hS = H.screenW / ASPECT; eyeOf(o.seat, _e); if (S.duck) _e.y -= 0.85;
    if (o.two && o.two(cam)) { S.first = true; return true; }
    // (upright the whole width doesn't fit: the view leans to whoever is talking)
    const up = asp < 1.2, V = up ? H.screenW * 0.74 / asp : Math.max(hS * 1.2, H.screenW * 1.05 / asp); let pan = 0; if (up && f && f.line && (f.A[f.line.who] || f.P[f.line.who])) { f.head(f.line.who, _p).project(f.cam); if (_p.z < 1) pan = Math.max(-1, Math.min(1, _p.x)); }
    S.pan += (pan - S.pan) * (snap ? 1 : 1 - Math.exp(-dt * 3)); const k = snap ? 1 : 1 - Math.exp(-dt * 6); S.lx += ((input.lookX || 0) + (input.moveX || 0) * 0.8 - S.lx) * k; S.ly += ((input.lookY || 0) * 0.5 - (input.moveY || 0) * 0.3 - S.ly) * k;
    _t.set(up ? -S.pan * H.screenW * 0.13 : 0, H.screenY - (up ? V * 0.07 : hS * 0.05), H.screenZ); const kk = S.first || snap ? 1 : 1 - Math.exp(-dt * 5); S.look.lerp(_t, kk); S.eye.lerp(_e, kk); const d = S.look.distanceTo(S.eye), fv = Math.min(80, 2 * Math.atan(V / 2 / d) * 180 / Math.PI); S.fov += (fv - S.fov) * kk; S.first = false; if (Math.abs(cam.fov - S.fov) > 0.01) { cam.fov = S.fov; cam.updateProjectionMatrix(); }
    cam.position.copy(S.eye); _t.copy(S.look); _t.x -= S.lx * 6; _t.y -= S.ly * 4; cam.lookAt(_t); return true;
}
export const hintText = () => (input.device === "touch" ? "" : `${glyph("interact")} laugh · ◄ ► something else · ${glyph("back")} get up`);
export { BTN, SFX }; void ctx;
