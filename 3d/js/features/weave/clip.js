// features/weave/clip.js — 📎 THE ATTACHMENT, clipped on by hand: her files go by under a paperclip on a desktop that won't hold still, and she presses once. Whatever is under it goes out, and what
// goes out is gone. One button (a thumb on the picture, Space / Enter, ✕), one press that matters. It runs only while its canvas is on the page.
import { css } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { L } from "./data.js";

export const W = 640, H = 300, C = { gap: 208, speed: 150, up: 14, reach: 74, x: W / 2 };
css("weaveclip", `
.wc-cv { display: block; width: 100%; aspect-ratio: ${W} / ${H}; border-radius: 18px; box-shadow: inset 0 0 0 3px rgba(43, 27, 46, .16), 0 4px 0 rgba(43, 27, 46, .14); touch-action: manipulation; cursor: pointer; }
.wc { width: 100%; max-width: min(760px, 118vh); margin: 0 auto; display: grid; gap: 10px; } .lphone .btn.wc-act { min-height: 62px; font-size: 20px; justify-content: center; border-radius: 20px; } .wc p { margin: 0; text-align: center; font-weight: 600; font-size: 15.5px; }
@media (max-aspect-ratio: 1/1) { .lphone .btn.wc-act { min-height: 88px; font-size: 23px; } .wc { margin: auto; } }
@media (max-height: 520px) and (min-aspect-ratio: 1/1) { .wc { grid-template-columns: 1.6fr 1fr; max-width: none; align-items: center; } .wc .wc-cv { grid-row: 1 / span 3; } .lphone .btn.wc-act { min-height: 74px; } }
`);
const COL = { right: "#A5D6A7", ask: "#A5D6A7", kugel: "#F6CF7A", me: "#F8BBD0", book: "#B0A8B9" };
/** Where file i is (px): they come from the right, faster every time round. */
export const xOf = (st, i) => { const len = st.ids.length * C.gap; let x = (i * C.gap - st.d + W) % len; if (x < 0) x += len; return x - C.gap / 2; };
/** What is under the clip now: its id, or "". */
export const under = st => { let b = "", d = C.reach; st.ids.forEach((id, i) => { const q = Math.abs(xOf(st, i) - C.x); if (q < d) { d = q; b = id; } }); return b; };
export const fresh = ids => ({ ids, t: 0, d: 0, done: "", end: 0, air: 0 });
export function step(st, dt) { if (st.done) { st.end += dt; return; } st.t += dt; st.air = Math.max(0, st.air - dt); st.d += dt * (C.speed + C.up * Math.min(10, st.t)); }
/** → the id that is on the letter now, or "" (air) */
export function press(st) { if (st.done || st.t < 0.35) return ""; const id = under(st); if (id) st.done = id; else st.air = 0.7; return id; }

function draw(g, st) {
    g.fillStyle = "#4B4694"; g.fillRect(0, 0, W, H); g.fillStyle = "#5D58AC"; for (let i = 0; i < 6; i++) g.fillRect((i * 130 - st.d * 0.2) % 780 - 70, 0, 60, H);
    g.lineJoin = "round"; g.textAlign = "center"; st.ids.forEach((id, i) => {
        const on = st.done === id, x = on ? C.x : xOf(st, i), y = 172 + Math.sin(st.t * 2.4 + i * 1.7) * 7 - (on ? Math.min(1, st.end * 1.5) ** 2 * 330 : 0), w = 128, h = 150; if (x < -90 || x > W + 90) return;
        g.save(); g.translate(x, y); g.rotate(Math.sin(st.t * 1.9 + i) * 0.05); g.fillStyle = "rgba(20,8,26,.3)"; g.fillRect(-w / 2 + 5, -h / 2 + 7, w, h); g.fillStyle = "#FFFDF5"; g.strokeStyle = "#2b1b2e"; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2 - 26, -h / 2); g.lineTo(w / 2, -h / 2 + 26); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = COL[id] || "#CFD8DC"; g.fillRect(-w / 2 + 3, -4, w - 6, 60); g.fillStyle = "#2b1b2e"; const T = L.files[id] || ["?", ""]; g.font = "800 23px Fredoka, Arial"; g.fillText(T[0], 0, 20, w - 14); g.font = "700 19px Fredoka, Arial"; g.fillText(T[1], 0, 44, w - 14); g.fillStyle = "#B0BEC5"; for (let k = 0; k < 3; k++) g.fillRect(-w / 2 + 16, -h / 2 + 18 + k * 14, k === 2 ? 50 : 72, 6); g.restore();
    });
    // the clip, waiting; it comes down when she presses
    const dn = st.done ? Math.max(0, 1 - st.end * 2) : st.air > 0 ? Math.sin(st.air / 0.7 * Math.PI) : 0, y = 50 + dn * 42; g.save(); g.translate(C.x, y); g.strokeStyle = "#2b1b2e"; g.lineCap = "round"; for (const [c, lw] of [["#2b1b2e", 13], ["#FFC62B", 7]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(14, -26); g.lineTo(14, 18); g.arc(0, 18, 14, 0, Math.PI); g.lineTo(-14, -20); g.arc(-4, -20, 10, Math.PI, 0); g.lineTo(6, 14); g.stroke(); } g.restore();
    if (!st.done) { g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.moveTo(C.x - 12, H - 6); g.lineTo(C.x + 12, H - 6); g.lineTo(C.x, H - 24); g.fill(); }
}
/** Put it on a page. o: { ids (the right one among them), text, done(id) } → { st, press, stop } */
export function clip(el, o) {
    const st = fresh(o.ids), box = document.createElement("div"); let raf = 0, last = performance.now(), told = false; box.className = "wc"; box.innerHTML = `<canvas class="wc-cv" width="${W * 2}" height="${H * 2}"></canvas><p class="wc-say"></p><button class="btn pa-btn b-primary wc-act" id="wcAct">${L.shmooze.clipDo}</button>`; box.querySelector(".wc-say").textContent = o.text || L.shmooze.clipHow; el.appendChild(box);
    const cv = box.querySelector("canvas"), hit = () => { const was = st.done, id = press(st); if (was) return; if (id) { tone(880, 0.05, "square", 0.06); tone(220, 0.3, "sine", 0.08, 900, 0.08); } else if (st.air > 0) { tone(180, 0.12, "triangle", 0.06, 120); box.querySelector(".wc-say").textContent = L.shmooze.air; } };
    const finish = () => { if (told) return; told = true; cancelAnimationFrame(raf); o.done(st.done); };
    cv.addEventListener("pointerdown", e => { e.preventDefault(); hit(); }); let at = 0; const b = box.querySelector("#wcAct"); b.addEventListener("pointerdown", () => { at = performance.now(); hit(); }); b.addEventListener("click", () => { if (performance.now() - at > 600) hit(); at = 0; });
    const loop = now => { if (!cv.isConnected) return; const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; step(st, dt); const g = cv.getContext("2d"); g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); draw(g, st); if (st.done && st.end > 0.75) return finish(); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    return { st, press: hit, finish, stop() { cancelAnimationFrame(raf); } };
}
