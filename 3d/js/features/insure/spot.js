// features/insure/spot.js — 💧 THE SPOT ON HER CEILING gets an answer in its two days: she goes home and looks (a bucket and a wrench, by hand, free, and it can go funny), she sends the super for a small
// price (in the room, or 📱 › Nebech Mutual), or she leaves it and it's a pipe two days later (index.js › pipe). Fixing it by hand pays nothing: it only saves her the bill.
//   the bucket: it slides under the drip (finger, ◀ ▶, stick) · the nut: ◀ or ▶ a quarter turn; one way the drip slows, the other it hurries (on a ceiling everything is backwards), and too far it comes off
import * as THREE from "three";
import { css, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { film } from "../interiors/film.js";
import { SPOT as T } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, homes, letter, pick, note } from "./index.js";

export const SP = { force: {}, mode: null };          // (tests: force.auto = "good" | "burst")
const fmt = n => `${Math.round(n).toLocaleString("en-US")} 💰`, NEED = 4, OFF = 3;
const here = id => (live() && S.spot && S.spot.id === id && !holy() ? S.spot : null);
/** What the super asks if he comes before it's a pipe. */
export const superPrice = () => { const q = S.spot, h = q && homes().find(x => x.id === q.id); return h ? R.superCost(R.leakCost(h.price, q.u)) : 0; };
const over = how => { const q = S.spot; if (!q) return; S.spot = null; S.leakAt = S.days; saveSoon(); note("spot", { how }); emit("insure:spot", { id: q.id, how }); };
/** The super comes, and it never becomes a pipe. → false: she hasn't got it */
export function sendSuper() { const n = superPrice(); if (!S.spot || !wallet.spend(n)) return false; over("super"); H.setCoins(wallet.coins); letter(T.superDone, "The super", "🔧", "#5D4037"); return true; }

css("ins-spot", `.ins-drip { position: fixed; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 40; width: min(440px, 93vw); font-family: var(--font); } .ins-drip p { margin: 0 0 8px; padding: 9px 14px; border-radius: 14px; background: rgba(28, 34, 36, .9); color: #fff; font-size: 16px; line-height: 1.28; text-align: center; }
.ins-drip div { display: flex; gap: 10px; } .ins-drip button { flex: 1; min-height: 60px; border: 0; border-radius: 18px; background: #00897b; color: #fff; font: 800 22px var(--font); cursor: pointer; touch-action: none; } .ins-drip button.q { flex: 0 0 84px; background: #eceff1; color: #263238; font-size: 15px; } @media (max-height: 480px) { .ins-drip { left: auto; right: max(14px, env(safe-area-inset-right)); transform: none; width: 280px; } } body:has(> .ins-drip) #stickZone { visibility: hidden; } body.tv .ins-drip { width: 760px; } body.tv .ins-drip p { font-size: 27px; }`);

/** Her own house is built (realestate/house.js asks): the spot, the drop, the ✋ under it. at = { id, x, z } */
export function spotIn(rt, at) {
    if (!here(at.id)) return;
    const g = new THREE.Group(), M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o))), add = (geo, m, x, y, z) => { const e = new THREE.Mesh(rt.own(geo), m); e.position.set(x, y, z); g.add(e); return e; };
    g.position.set(at.x, 0, at.z); rt.add(g);
    const puddle = add(new THREE.CircleGeometry(0.34, 24), M("#90CAF9", { transparent: true, opacity: 0.55, roughness: 0.1 }), 0, 0.03, 0); puddle.rotation.x = -Math.PI / 2;
    const steel = M("#B0BEC5", { metalness: 0.6, roughness: 0.35 }), bucket = new THREE.Group(); g.add(bucket);
    const tub = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 18, 1, true)), M("#E53935", { side: THREE.DoubleSide })), water = new THREE.Mesh(rt.own(new THREE.CircleGeometry(0.17, 18)), M("#64B5F6", { roughness: 0.1 })); tub.position.y = 0.16; water.rotation.x = -Math.PI / 2; water.position.y = 0.07; bucket.add(tub, water); bucket.position.set(-0.75, 0, 0.1);
    // the ceiling she opened: a piece of plaster, the hole, the pipe, the nut and the wrench on it
    const up = new THREE.Group(); up.visible = false; g.add(up); const part = (geo, m, x, y, z) => { const e = new THREE.Mesh(rt.own(geo), m); e.position.set(x, y, z); up.add(e); return e; };
    const pl = M("#F2EEE4"); for (const [w, d, x, z] of [[1.0, 1.7, -0.95, 0], [1.0, 1.7, 0.95, 0], [0.9, 0.55, 0, -0.575]]) part(new THREE.BoxGeometry(w, 0.05, d), pl, x, 2.66, z); part(new THREE.BoxGeometry(2.9, 0.02, 1.7), M("#4E3B2C"), 0, 2.95, 0);
    const stain = part(new THREE.CircleGeometry(0.42, 26), M("#C9A66B", { transparent: true, opacity: 0.5 }), -0.78, 2.63, 0.25); stain.rotation.x = Math.PI / 2;
    const pipe = part(new THREE.CylinderGeometry(0.055, 0.055, 2.7, 14), M("#C77B3B", { metalness: 0.25, roughness: 0.45 }), 0, 2.5, 0); pipe.rotation.z = Math.PI / 2;
    const nut = new THREE.Group(); nut.position.set(0, 2.5, 0); up.add(nut); const hex = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.1, 0.1, 0.13, 6)), steel); hex.rotation.z = Math.PI / 2; const arm = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.05, 0.42, 0.045)), M("#D84315", { metalness: 0.2 })); arm.position.set(0.02, -0.28, 0.02); nut.add(hex, arm);
    const crate = part(new THREE.BoxGeometry(0.55, 0.42, 0.5), M("#B98A55"), -0.62, 0.21, -0.12);
    const drops = Array.from({ length: 14 }, () => { const d = add(new THREE.SphereGeometry(0.024, 8, 6), M("#4FC3F7", { roughness: 0.05 }), 0, -1, 0); return { d, y: -1, v: 0, x: 0, vx: 0 }; });
    let t = 0, every = 1.5; const drip = (spread = 0) => { const q = drops.find(o => o.y < 0); if (q) { q.y = 2.4; q.v = 0; q.x = 0; q.vx = (Math.random() - 0.5) * spread; } };
    const st = { under: false, spray: 0 }; const step = dt => { if ((t += dt) > every) { t = 0; if (every < 9) drip(); } if (st.spray > 0) { st.spray -= dt; drip(2.6); }
        for (const q of drops) { if (q.y < 0) continue; q.v += 9.8 * dt; q.y -= q.v * dt; q.x += q.vx * dt; const inB = st.under && Math.abs(q.x) < 0.2; if (q.y < (inB ? 0.1 : 0.02)) { q.y = -1; if (inB) { water.position.y = Math.min(0.25, water.position.y + 0.004); tone(1250 + Math.random() * 300, 0.05, "sine", 0.05); } else tone(420 + Math.random() * 120, 0.05, "sine", 0.035); } q.d.position.set(q.x, q.y, 0); } };
    rt.data.spotTick = dt => { if (!SP.mode && !g.userData.dry) step(dt); };          // (house.js › tick)
    rt.hot({ id: "insSpot", x: at.x, z: at.z + 0.25, r: 1.15, first: true, label: () => (g.userData.dry ? null : T.hot), action: r => ask(r, at, { g, up, bucket, nut, crate, puddle, step, st, drops, water, speed: v => { every = v; } }) });
}
async function ask(rt, at, K) {
    if (!here(at.id)) return; const n = superPrice(), o = { emoji: "💧", color: "#00897B" };
    const i = await rt.choose("The spot", pick(T.ask), [T.rowDo, T.rowSuper(n), T.rowNo], o); if (rt.disposed) return;
    if (i === 1) { if (!sendSuper()) { sfx.deny(); return rt.say("Lulu", T.poor, o); } dry(K); return rt.say("Lulu", T.sent, o); }
    if (i === 0) await fix(rt, at, K);
}
const dry = K => { K.g.userData.dry = true; K.up.visible = false; K.puddle.visible = false; for (const q of K.drops) { q.y = -1; q.d.position.y = -1; } };
/** By hand. The nut wants NEED quarter turns one way (nobody says which); OFF the other way, or two too many, and it comes off in her hand. */
export async function fix(rt, at, K) {
    const F = film(rt), me = rt.lulu.obj, shot = { pos: [at.x - 0.1, 1.05, at.z + 2.75], look: [at.x - 0.1, 1.4, at.z], fov: 58, up: { pos: [at.x - 0.15, 1.05, at.z + 2.85], look: [at.x - 0.15, 1.22, at.z], fov: 72 } }; F.to(shot, { k: 4 });
    K.up.visible = true; K.bucket.position.set(innerWidth > innerHeight || Math.random() < 0.5 ? -0.8 : 0.85, 0, 0.3); K.speed(0.9); me.position.set(at.x - 0.62, 0.42, at.z - 0.12); me.rotation.y = 0.5; rt.luluPose = { point: true };
    const e = document.createElement("div"); e.className = "ins-drip"; e.innerHTML = `<p></p><div><button data-t="-1" aria-label="Left">◀</button><button data-t="1" aria-label="Right">▶</button><button class="q" data-q="1">${T.stop}</button></div>`; document.body.append(e);
    const P = e.querySelector("p"), tell = s => { if (P.textContent !== s) P.textContent = s; }, dir = Math.random() < 0.5 ? 1 : -1, st = SP.mode = { step: "bucket", x: K.bucket.position.x, k: 0, pops: 0, t: 0, quit: false, done: "", hold: 0, ang: 0, dir };
    const turn = d => { if (st.step !== "nut" || st.wait > 0) return; st.k += d * dir; st.ang += d * 0.8; noise(0.09, 900, 0.07); tone(170 + st.k * 22, 0.07, "square", 0.03);
        if (st.k >= NEED) { st.tight = 0.9; K.speed(99); tell(pick(T.dry)); } else if (st.k <= -OFF) burst(); else { st.tight = 0; K.speed(st.k > 0 ? 0.9 + st.k * 0.8 : Math.max(0.12, 0.9 + st.k * 0.32)); tell(st.k > 0 ? T.slower[Math.min(st.k, T.slower.length) - 1] : st.k < 0 ? T.faster[Math.min(-st.k, T.faster.length) - 1] : T.nut); } };
    const burst = () => { st.pops++; st.k = 0; st.wait = 1.9; K.st.spray = 1.6; K.speed(0.9); sfx.deny(); noise(1.2, 2200, 0.12); tell(pick(T.burst)); rt.bubble(pick(T.wet), me, 2.4, { hold: true }); };
    const down = q => { const b = q.target && q.target.closest && q.target.closest(".ins-drip button"); if (b) { q.preventDefault(); if (b.dataset.q) st.quit = true; else { st.hold = +b.dataset.t; turn(+b.dataset.t); } return; } st.drag = q.clientX; }, move = q => { if (st.drag != null && st.step === "bucket") { st.x += (q.clientX - st.drag) / Math.min(innerWidth, innerHeight) * 2.6; st.drag = q.clientX; } }, lift = () => { st.drag = null; st.hold = 0; };
    document.addEventListener("pointerdown", down); document.addEventListener("pointermove", move); document.addEventListener("pointerup", lift); document.addEventListener("pointercancel", lift); tell(T.bucket);
    const close = () => { e.remove(); document.removeEventListener("pointerdown", down); document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", lift); document.removeEventListener("pointercancel", lift); SP.mode = null; }; SP.close = close;
    try {
        await rt.runMode({ up: false, prompt: "", update(r, dt, q) {
            st.t += dt; K.step(dt); if (st.quit || q.back) return true; if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0 && st.pops >= 3) { st.done = "super"; return true; } }
            const mx = input.moveX || 0, axis = Math.abs(mx) > 0.35 ? Math.sign(mx) : 0;
            if (st.step === "bucket") { st.x = Math.max(-0.95, Math.min(0.95, st.x + (axis || st.hold) * dt * 0.9 + (SP.force.auto ? -Math.sign(st.x) * Math.min(Math.abs(st.x), dt * 2) : 0))); K.bucket.position.x = st.x; K.st.under = Math.abs(st.x) < 0.14; if (K.st.under && (st.in = (st.in || 0) + dt) > 0.7) { st.step = "nut"; st.x = K.bucket.position.x = 0; sfx.coin(); tell(T.nut); } else if (!K.st.under) st.in = 0; }
            else { if (axis && axis !== st.was) turn(axis); if (SP.force.auto && !(st.wait > 0) && !(st.tight > 0) && (st.au = (st.au || 0) + dt) > 0.12) { st.au = 0; turn(SP.force.auto === "good" ? dir : -dir); } if (st.tight > 0 && (st.tight -= dt) <= 0) { st.done = "fixed"; return true; } }
            st.was = axis; K.nut.rotation.x += (st.ang - K.nut.rotation.x) * Math.min(1, dt * 12); return false;
        } });
    } finally { close(); }
    if (rt.disposed) return; F.off(); rt.luluPose = {}; me.position.set(at.x, 0, at.z + 0.75); K.st.under = false;
    if (st.done === "fixed") { over("fixed"); dry(K); sfx.coin(); await rt.say("Lulu", pick(st.pops ? T.fixedWet : T.fixed), { emoji: "🔧" }); }
    else if (st.done === "super") { const n = superPrice(), paid = sendSuper(); if (paid) { dry(K); await rt.say("The super", T.superCame(fmt(n)), { emoji: "🔧", color: "#5D4037" }); } else { over("fixed"); dry(K); await rt.say("The super", T.superFree, { emoji: "🔧", color: "#5D4037" }); } }
    else { K.up.visible = false; K.speed(1.5); await rt.say("Lulu", T.left, { emoji: "💧" }); }
}
on("interior:leave", () => { if (SP.mode && SP.close) SP.close(); });
