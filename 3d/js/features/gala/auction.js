// features/gala/auction.js — 🔨 THREE THINGS NOBODY WANTS. She stands at the lectern with the hammer and looks at the room: a hand goes up,
// a number, another one. Bang while there's still a hand; wait too long and he was only scratching. She can stare somebody into bidding,
// or bid herself (then it's hers, and she pays). What it makes goes to the cause. rules.js holds the odds; this is the picture + the keys.
import * as THREE from "three";
import { css } from "../../core/ctx.js";
import { input } from "../../input.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { canvasPlane, tone } from "../interiors/fx.js";
import { applause, crowdLaugh } from "../broadway/sound.js";
import { snd } from "../ruckus/sound.js";
import { BID } from "./data.js";
import * as R from "./rules.js";
import { MIC, STAGE, text } from "./hall.js";

css("galabid", `
#gaBid { position: fixed; z-index: 8; left: 0; right: 0; bottom: max(14px, env(safe-area-inset-bottom)); display: none; justify-content: center; align-items: flex-end; gap: 14px; pointer-events: none; font-family: var(--font, Fredoka, Arial, sans-serif); color: #2B1B2E; }
#gaBid.on { display: flex; animation: gaIn .3s ease-out; } #gaBid button { pointer-events: auto; font: inherit; color: inherit; border: 3px solid #2B1B2E; border-radius: 20px; background: #FFF3DC; box-shadow: 0 4px 0 #2B1B2E; padding: 6px 4px 7px; width: 78px; font-weight: 800; font-size: 14px; cursor: pointer; transition: transform .1s, background .15s, opacity .2s; touch-action: none; }
#gaBid button svg { width: 38px; height: 38px; display: block; margin: 0 auto 1px; } #gaBid button.main { width: 104px; font-size: 18px; background: #FFC107; } #gaBid button.main svg { width: 54px; height: 54px; } #gaBid button:active, #gaBid button.down { transform: translateY(4px) scale(.96); box-shadow: 0 0 0 #2B1B2E; } #gaBid button.sel { outline: 4px solid #fff; } #gaBid button.off { opacity: .4; }
#gaLot { position: fixed; z-index: 7; top: max(12px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); display: none; text-align: center; background: #FFF8EA; border: 3px solid #2B1B2E; border-radius: 18px; box-shadow: 0 4px 0 #2B1B2E; padding: 5px 20px 7px; font-family: var(--font, Fredoka, Arial, sans-serif); color: #2B1B2E; font-weight: 700; font-size: 15px; white-space: nowrap; pointer-events: none; }
#gaLot.on { display: block; animation: gaIn .3s ease-out; } #gaLot b { display: block; font-size: 32px; line-height: 1; font-weight: 800; font-variant-numeric: tabular-nums; } #gaLot b.pop { animation: gaPop .28s; } #gaLot.shaky b { color: #C62828; animation: gaShake .4s linear infinite; } @keyframes gaPop { 40% { transform: scale(1.35); color: #2E9E57; } }
@media (min-aspect-ratio: 1/1) { #gaLot { left: auto; right: calc(max(14px, env(safe-area-inset-right)) + 72px); transform: none; } }
@media (orientation: portrait) { #gaLot { top: calc(max(12px, env(safe-area-inset-top)) + 62px); } #gaBid { bottom: calc(max(20px, env(safe-area-inset-bottom)) + 14px); } }
body.tv #gaBid button { width: 120px; font-size: 20px; } body.tv #gaLot { font-size: 24px; } body.tv #gaLot b { font-size: 50px; }
`);
const ic = s => `<svg viewBox="0 0 40 40" fill="none" stroke="#2B1B2E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const ICONS = { stare: ic(`<path d="M3 20s6-10 17-10 17 10 17 10-6 10-17 10S3 20 3 20z" fill="#fff"/><circle cx="20" cy="20" r="6" fill="#26A69A"/><circle cx="20" cy="20" r="2" fill="#2B1B2E"/><path d="M6 8l12 3M34 8l-12 3"/>`), sold: ic(`<path d="m9 17 10-10 9 9-10 10z" fill="#A1662F"/><path d="m6 14 3 3M25 4l6 6M18 26l-3 3" stroke-width="4"/><path d="m22 20 12 13" stroke-width="5"/><path d="M4 36h18" stroke-width="4"/>`), me: ic(`<path d="M20 36V12" stroke-width="6" stroke="#2B1B2E"/><path d="M20 36V12" stroke="#FFD0AE" stroke-width="3"/><rect x="9" y="3" width="22" height="16" rx="4" fill="#E91E63"/><path d="M15 11h10M20 6v10" stroke="#fff"/>`) };
const bar = document.createElement("div"); bar.id = "gaBid"; const lot = document.createElement("div"); lot.id = "gaLot"; let queue = []; const BTN = {};
for (const k of ["stare", "sold", "me"]) { const b = BTN[k] = document.createElement("button"); b.innerHTML = ICONS[k] + BID.buttons[k]; if (k === "sold") b.className = "main"; b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); queue.push(k); }); bar.appendChild(b); }
document.body.append(bar, lot); export const debugPress = k => queue.push(k);
export const hideBid = () => { bar.classList.remove("on"); lot.classList.remove("on", "shaky"); };

/** The thing itself, on a little gold stand beside her. */
function thing(rt, id) {
    const g = new THREE.Group(), own = [], M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o)); own.push(m); return m; }, add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { own.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; }, C = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), B = (w, h, d) => new THREE.BoxGeometry(w, h, d), gold = M("#C9A227", { metalness: 0.5, roughness: 0.35 });
    add(C(0.3, 0.36, 0.72, 18), M("#7A1D3B"), 0, 0.36, 0); add(C(0.34, 0.34, 0.04, 18), gold, 0, 0.74, 0);
    if (id === "lamp") { add(C(0.05, 0.14, 0.42), M("#26A69A"), 0, 0.98, 0); add(C(0.13, 0.27, 0.28, 18), M("#FFE082", { emissive: "#FFB300", emissiveIntensity: 0.6 }), 0, 1.32, 0); }
    else if (id === "air") { add(C(0.17, 0.17, 0.4, 18), M("#CDEFFA", { transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 0.98, 0); add(C(0.18, 0.18, 0.07, 18), gold, 0, 1.21, 0); }
    else if (id === "club") { add(C(0.018, 0.018, 1.05, 8), M("#B0BEC5", { metalness: 0.7 }), 0.03, 1.28, 0, 0, 0, 0.16); add(B(0.2, 0.08, 0.1), M("#37474F"), 0.18, 0.81, 0); add(C(0.026, 0.026, 0.26, 8), M("#C62828"), -0.06, 1.72, 0, 0, 0, 0.16); }
    else if (id === "chair") { const r = M("#C2203A"); add(B(0.46, 0.06, 0.46), r, 0, 1.22, 0); add(B(0.46, 0.56, 0.05), gold, 0, 1.52, -0.21); for (const a of [-1, 1]) for (const b of [-1, 1]) add(B(0.04, 0.46, 0.04), gold, a * 0.19, 0.98, b * 0.19); }
    const pic = (d, w, h) => { const p = canvasPlane({ own: x => (own.push(x), x) }, w, h, d, { px: 256, double: true }); p.mesh.position.set(0, 0.78 + h / 2, 0.03); g.add(p.mesh); add(B(w + 0.1, h + 0.1, 0.03), gold, 0, 0.78 + h / 2, 0.0); const q = p.mesh.clone(); q.rotation.y = Math.PI; q.position.z = -0.03; g.add(q); };
    if (id === "lunch") pic((c, w, h) => { c.fillStyle = "#FFF8EA"; c.fillRect(0, 0, w, h); text(c, "LUNCH", w / 2, h * 0.27, h * 0.24, "#E91E63", w - 20); text(c, "with Lulu", w / 2, h * 0.52, h * 0.15, "#2B1B2E", w - 20); text(c, "she picks · you pay", w / 2, h * 0.78, h * 0.09, "#7E57C2", w - 20, undefined, 600); }, 0.78, 0.58);
    if (id === "portrait") pic((c, w, h) => {          // (he had it over the phone: "a girl, hair, a sort of a face")
        c.fillStyle = "#4E6E58"; c.fillRect(0, 0, w, h); const e = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x * w, y * h, a * w, b * h, 0, 0, 7); c.fill(); }; e(0.5, 1.02, 0.42, 0.3, "#FF7043"); e(0.5, 0.42, 0.3, 0.33, "#7CB342"); e(0.52, 0.47, 0.2, 0.27, "#F3C6A2"); e(0.42, 0.42, 0.045, 0.045, "#fff"); e(0.63, 0.38, 0.06, 0.06, "#fff"); e(0.43, 0.42, 0.02, 0.022, "#111"); e(0.61, 0.39, 0.02, 0.022, "#111"); e(0.55, 0.53, 0.035, 0.09, "#E09B78"); c.strokeStyle = "#5D2E1A"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(w * 0.4, h * 0.64); c.quadraticCurveTo(w * 0.55, h * 0.58, w * 0.7, h * 0.66); c.stroke(); c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w * (0.24 + i * 0.065), h * 0.2); c.lineTo(w * (0.2 + i * 0.075), h * 0.06); c.strokeStyle = i % 2 ? "#558B2F" : "#AED581"; c.stroke(); }
    }, 0.62, 0.78);
    g.position.set(MIC.x + 1.25, STAGE.y, MIC.z - 0.25); g.rotation.y = Math.PI; rt.add(g); return { g, off() { g.removeFromParent(); for (const o of own) o.dispose(); } };
}
/** N: { seed, bidders: () → [guest recs in the picture], hammer(), fast, waiter } → { sum, hers: coins she paid, sold: [{ id, n, mine }] } */
export async function auction(rt, N) {
    const r = R.dice(N.seed ^ 0x9e1), out = { sum: 0, hers: 0, sold: [] }, pick = a => a[Math.floor(Math.random() * a.length)], fill = (t, n) => t.replace("{n}", n); let sel = 1; const KEYS = ["stare", "sold", "me"];
    for (const L of R.lots(N.seed)) {
        if (rt.disposed) return out; const st = R.newLot(), T = thing(rt, L.id); lot.innerHTML = `<span></span><b>0</b>`; lot.firstChild.textContent = L.name; const num = lot.querySelector("b"); lot.classList.remove("shaky"); lot.classList.add("on"); bar.classList.add("on"); for (const k in BTN) BTN[k].classList.remove("off"); BTN.sold.classList.add("off"); queue = []; let last = null, t = N.fast ? 0.1 : 1.6, sold = false, spin = 0;
        rt.bubble(L.say, rt.lulu.obj, 2.4); const show = () => { num.textContent = st.bid; num.classList.remove("pop"); void num.offsetWidth; num.classList.add("pop"); BTN.sold.classList.toggle("off", !st.bid); }, who = () => { const Q = N.bidders().filter(q => q !== last); return pick(Q.length ? Q : N.bidders()); };
        const hand = (q, line) => { if (!q) return; last = q; q.p.act("show", 1.5); rt.bubble(line, q.p.obj, 1.7, { hold: true }); };
        await rt.runMode({ up: false, update(_, dt, P) {
            spin += dt; T.g.rotation.y = Math.PI + Math.sin(spin * 0.8) * 0.5; if (P.navRight || P.right) sel = Math.min(2, sel + 1); if (P.navLeft || P.left) sel = Math.max(0, sel - 1); if (P.confirm || P.interact) queue.push(KEYS[sel]); KEYS.forEach((k, i) => BTN[k].classList.toggle("sel", input.device !== "touch" && i === sel));
            for (const k of queue.splice(0)) {
                const b = BTN[k]; b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 130);
                if (k === "sold") { if (!st.bid) { snd("squeak"); continue; } sold = true; } else if (k === "stare") { const q = who(), ok = R.stare(st, r); rt.lulu.act("look"); if (ok) { hand(q, fill(pick(BID.stare), st.bid)); if (q) q.p.act("panic"); show(); t = 1.7; } else { if (q) rt.bubble(pick(BID.stared), q.p.obj, 1.6, { hold: true }); BTN.stare.classList.add("off"); } } else if (wallet.coins >= st.bid + 5 + out.hers) { R.herBid(st); rt.lulu.act("show"); rt.bubble(fill(pick(BID.hers), st.bid), rt.byId.planner.p.obj, 1.7, { hold: true }); show(); t = 1.9; tone(660, 0.08, "triangle", 0.1, 880); }
            }
            lot.classList.toggle("shaky", st.quiet >= 1 && st.bid > 0 && !st.mine); if (sold) return true; if ((t -= dt * (N.fast ? 5 : 1)) > 0) return false; t = 1.05 + r() * 0.5;
            const e = R.beat(st, r); if (e === "up") { hand(who(), fill(pick(BID.up), st.bid)); show(); tone(520 + st.n * 40, 0.07, "triangle", 0.1, 700 + st.n * 40); } else if (e === "off") { if (last) { rt.bubble(pick(BID.off), last.p.obj, 2, { hold: true }); last.p.act("no"); } show(); snd("fizzle"); } else if (st.quiet === 1 && last) rt.bubble(pick(BID.quiet), last.p.obj, 1.2);
            return st.n > 11 || (st.beats = (st.beats | 0) + 1) > 18;
        } });
        if (rt.disposed) { T.off(); hideBid(); return out; } bar.classList.remove("on"); N.hammer(); snd("knock", 1); const mine = st.mine && st.bid > 0; if (mine) { const n = Math.min(st.bid, wallet.coins); wallet.spend(n); out.hers += n; H.toast(`−${n} 💰`, "red"); } out.sum += st.bid; out.sold.push({ id: L.id, n: st.bid, mine }); lot.classList.remove("shaky"); num.textContent = st.bid ? "SOLD! " + st.bid : "…";
        if (mine) { crowdLaugh(1.4, 0.4); rt.bubble(BID.mine, rt.byId.planner.p.obj, 2.6, { hold: true }); } else if (st.bid) { applause(1.4, 0.3); if (last) rt.bubble(L.got, last.p.obj, 2.5, { hold: true }); } else rt.bubble(BID.none, rt.byId.planner.p.obj, 2.2, { hold: true }); await N.waiter(2.5); T.off(); lot.classList.remove("on");
    }
    hideBid(); return out;
}
