// features/hungry/dessert.js — 🦆 THE TRUTH, behind the glass: they are at dinner. Course four hundred and twelve, and Mr. Overby's slides. Nobody is
// kept: it's only rude to go before dessert, and dessert has never been served. It stands there, under a dome. She lifts it, or she doesn't.
import * as THREE from "three";
import { emit } from "../../core/ctx.js";
import { ctx } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { snd } from "../ruckus/sound.js";
import { Bag } from "../broadway/kit.js";
import { sign, redraw } from "../wallst/kit.js";
import { L2 as L, byId } from "./data.js";
import * as R from "./rules.js";
import { RM } from "./room.js";
import { holder } from "./evening2.js";
import { S } from "./state.js";

const Y = 2.45, G = RM.glass, HEADS = 1.62, fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
/** One of Mr. Overby's slides (n: which). It's mostly a duck. */
export function slide(n) { return (g, w, h) => {
    g.fillStyle = "#F4EFE2"; g.fillRect(0, 0, w, h); g.fillStyle = ["#9CD3EE", "#A8DDF2", "#8CC8E8", "#B5E0C8", "#9CD3EE", "#9CD3EE"][n % 6]; g.fillRect(w * 0.05, h * 0.06, w * 0.9, h * 0.72); g.fillStyle = "#4E93B8"; g.fillRect(w * 0.05, h * 0.52, w * 0.9, h * 0.26); g.save(); g.translate(w * (n === 2 ? 0.55 : 0.46), h * 0.47); if (n % 6 === 2) g.scale(-1, 1);
    if (n % 6 !== 5) { const c = n % 6 === 3 ? "#8D6E63" : "#FFD54F", d = h * 0.13; g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, d * 1.7, d, 0, 0, 7); g.fill(); g.beginPath(); g.arc(d * 1.35, -d * 1.1, d * 0.72, 0, 7); g.fill(); if (n % 6 !== 2) { g.fillStyle = "#FB8C00"; g.beginPath(); g.moveTo(d * 1.95, -d * 1.25); g.lineTo(d * 2.75, -d * 0.95); g.lineTo(d * 1.95, -d * 0.75); g.fill(); g.fillStyle = "#17131B"; g.beginPath(); g.arc(d * 1.55, -d * 1.3, d * 0.12, 0, 7); g.fill(); } }
    g.restore(); if (n % 6 === 4) { g.fillStyle = "#AD1457"; g.fillRect(w * 0.72, h * 0.3, w * 0.13, h * 0.38); g.fillStyle = "#F0C8A0"; g.beginPath(); g.arc(w * 0.785, h * 0.24, h * 0.085, 0, 7); g.fill(); } g.fillStyle = "#2B1B2E"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * 0.09}px Georgia, serif`; g.fillText(`${1974 + n} · ${L.slides[n % 6]}`, w / 2, h * 0.88, w * 0.9);
}; }

export async function truth(X, K) {
    const { rt, B, film } = X, T = B.T, o = rt.lulu.obj; film.pad = 6; B.phase = "truth"; let n = 0; const lady = [];
    const scr = sign(rt, 1.9, 1.35, -6.28, Y + 1.75, G + 1.35, Math.PI / 2, slide(0), false, 384), dome = new THREE.Group(), m = T.own(new THREE.MeshStandardMaterial({ color: "#E3E8EC", metalness: 0.75, roughness: 0.22, side: THREE.DoubleSide })), shell = new THREE.Mesh(T.own(new THREE.SphereGeometry(0.42, 26, 12, 0, 6.2832, 0, 1.5708)), m), knob = new THREE.Mesh(T.own(new THREE.SphereGeometry(0.05, 12, 8)), T.own(new THREE.MeshStandardMaterial({ color: "#C9A24A", metalness: 0.7, roughness: 0.3 }))); knob.position.y = 0.45; dome.add(shell, knob);
    const cake = new Bag(); cake.cyl("#FFFFFF", 0, 0.012, 0, 0.46, 0.022, { seg: 26 }).cyl("#F6D98A", 0, 0.12, 0, 0.3, 0.2, { seg: 24 }).cyl("#FFF8F0", 0, 0.235, 0, 0.31, 0.03, { seg: 24 }); for (let i = 0; i < 9; i++) cake.ball("#D81B60", Math.cos(i * 0.698) * 0.24, 0.27, Math.sin(i * 0.698) * 0.24, 0.032, { seg: 8 }); const ck = cake.mesh(T.own), at = [3.0, Y + 0.765, G + 0.78]; ck.position.set(...at); dome.position.set(at[0], at[1] + 0.02, at[2]); rt.add(ck); rt.add(dome); B.trash.push(ck, dome, scr.mesh);
    const her = { x: 3.95, z: G + 0.72 }; rt.def.luluPost = r => { if (B.phase === "truth" || B.phase === "dessert") { r.lulu.obj.position.set(her.x, Y, her.z); } }; const hi = e => new THREE.Vector3(e.x, e.y + HEADS, e.z), ids = X.S.gone.map(g => g.id).filter(id => L.truth.people[id]), late = T.eaters.filter(e => e.late), of = id => late[X.S.gone.findIndex(g => g.id === id)] || late[0];
    await X.cut(() => { rt.luluPose = null; rt.lock = true; o.visible = true; B.noLulu = false; o.position.set(her.x, Y, her.z); o.rotation.y = -Math.PI / 2 - 0.25; T.nap.visible = false; T.near = 1; T.trolley.visible = false; T.mood(0.8); T.gala.intensity = 34; T.top && (T.top.visible = true); B.solidGlass = true; film.shot(row, { inS: 0.01, hard: true, rate: 1.4 }); for (const q of B.Q.values()) q.p.obj.visible = false; void lady; });
    const click = () => { n++; redraw(scr, slide(n)); tone(1200, 0.04, "square", 0.07); tone(500, 0.05, "square", 0.05, 0, 0.09); };
    await X.wait(1.0); X.lulu(L.truth.lulu, 3.4); await X.wait(2.4); await X.house(L.truth.in[0]); film.shot((r, tall) => ({ eye: [-1.2, Y + 1.7, G + 0.45], look: [-6.3, Y + 1.7, G + 1.35], fov: tall ? 66 : 44 }), { hard: true }); await X.wait(0.8); click(); await X.say("Mr. Overby", L.truth.in[1], { emoji: "🦆", color: "#6D4C41", noPerson: true }); click(); await X.wait(0.6);
    film.shot(row, { hard: true, rate: 1.4 }); for (const id of ids.slice(-6)) { const e = of(id); if (!e) continue; film.shot((r, tall) => ({ eye: [e.x + 0.35, Y + 2.35, G + 0.55], look: [e.x, Y + 1.3, e.z], fov: tall ? 54 : 44 }), { rate: 5 }); rt.bubble(L.truth.people[id], hi(e), 3.2, { hold: true }); tone(byId(id).f * 1.5, 0.08, "triangle", 0.04); await X.wait(2.9); }
    film.shot(cakeShot, { rate: 3 }); X.lulu(L.truth.ask, 2.6); await X.wait(2.2); for (const l of L.truth.never) await X.say("Mr. Overby", l, { emoji: "🦆", color: "#6D4C41", noPerson: true }); await X.house(L.truth.rule); return lift(X, K, { dome, ck, scr, click, hi, late, her });
}
const row = (r, tall) => (tall ? { eye: [5.9, Y + 2.05, G + 0.4], look: [-1.6, Y + 0.85, G + 1.5], fov: 62 } : { eye: [5.9, Y + 1.85, G + 0.42], look: [-0.8, Y + 0.95, G + 1.45], fov: 52 }), cakeShot = (r, tall) => ({ eye: [1.35, Y + 1.75, G + 0.42], look: [3.5, Y + 0.95, G + 0.85], fov: tall ? 70 : 54 });

// ── 🍰 her two hands on the dome ──
async function lift(X, K, D) {
    const { rt, B, film } = X, T = B.T, o = rt.lulu.obj, HD = holder(); B.phase = "dessert"; let k = 0, said = 0; const y0 = D.dome.position.y; o.rotation.y = -Math.PI / 2;
    await X.mode({ up: "LEAVE", finger: true, id: "hgDome", prompt: () => L.truth.hold, update(r, dt, In) {
        if (ctx.dialogOpen) return false; if (In.back) { rt.askLeave(); return false; } const on = !!HD.finger || input.interactHeld || (B.test && B.test.lift); k = Math.max(0, Math.min(1, k + (on ? dt / (B.fast ? 0.3 : 3.4) : -dt * 0.5))); D.dome.position.y = y0 + k * 0.62 + (on ? Math.sin(rt.t * 40) * 0.004 : 0); D.dome.rotation.z = k * 0.12; rt.lulu.hand = { x: D.dome.position.x + 0.3, y: D.dome.position.y + 0.34, z: D.dome.position.z, w: 1, lean: 0.1 }; T.look = Math.min(1, k * 2.2); if (on && Math.random() < dt * 5) tone(160 + k * 240, 0.16, "sine", 0.05, 170 + k * 260);
        if (said < 3 && k > 0.2 + said * 0.28) { const l = L.truth.held[said++]; rt.bubble(l, said === 2 ? new THREE.Vector3(-5.4, RM.glass > 0 ? Y + 1.6 : 2, G + 1.3) : D.hi(D.late[0] || T.eaters[0]), 2, { hold: true }); } return k >= 1;
    }, stop() { HD.off(); rt.lulu.hand = null; } }); X.ok();
    X.film.shot(row, { hard: true }); T.look = 0; T.party = 1; rt.lulu.act("show"); X.lulu(L.truth.up, 2.6); snd("bell"); [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.7 : 0.16, "square", 0.07, 0, i * 0.13)); for (let i = 0; i < 6; i++) X.later(i * 0.35, () => { rt.burst(new THREE.Vector3(-4 + i * 1.7, Y + 2.1, G + 1.0), undefined, 16, 2.4, 0.06); noise(0.2, 0.06, 1800); }); await X.wait(2.6);
    // they go: chair by chair, the ones at the back first
    X.S.freed = 1; saveSoon(); emit("hungry:dessert", { n: X.S.gone.length }); const all = T.eaters.slice(); film.shot(row, { rate: 2 }); for (let i = 0; i < all.length; i++) { X.later(0.5 + i * 0.16, () => { all[i].up = 1; tone(300 + (i % 4) * 60, 0.05, "triangle", 0.03, 220); }); X.later(1.6 + i * 0.2, () => { const j = T.eaters.indexOf(all[i]); if (j >= 0) T.eaters.splice(j, 1); }); } await X.say("Mr. Overby", L.truth.cry, { emoji: "🦆", color: "#6D4C41", noPerson: true }); await X.wait(2.4);
    const i = B.test ? 0 : await X.choose("Lulu", "One old man, one projector.", [`"${L.truth.stay}"`, "Take your coat"], { emoji: "🦆", color: "#E91E63" }); if (i === 0) { D.click(); await X.say("Mr. Overby", L.truth.host, { emoji: "🦆", color: "#6D4C41", noPerson: true }); X.S.stayed = 1; await X.wait(0.8); }
    // the sign, from the parlor: what's left of it
    T.party = 0; await X.cut(() => { redraw(T.signOf[0], T.neon("EVERYBODY LEAVES")); T.signK = 1; T.signGone = 1; T.near = 0; o.position.set(0, 0, -10.6); rt.def.luluPost = null; B.phase = "end"; o.rotation.y = Math.PI; film.shot((r, tall) => (tall ? { eye: [0.3, 2.0, -4.0], look: [0, 2.9, -13.9], fov: 68 } : { eye: [0.9, 1.8, -7.4], look: [0, 2.6, -13.9], fov: 54 }), { inS: 0.01, hard: true }); }); snd("fizzle"); const k2 = { v: 0 }; X.tw(k2, { v: 1 }, 1.4, "inOut", () => T.doors(k2.v)); const c = R.purse("dessert", S.won); if (c) { S.won = 1; wallet.add(c); X.lulu(fill(L.truth.bib, { n: c }), 4); H.toast(`+${c} 💰`, "gold"); saveSoon(); } await X.wait(3.6); K.finish("dessert"); try { await Promise.race([rt.walkTo(0, -13.6, 2.6), rt.wait(2.7)]); } catch (e) { /* out */ } if (!rt.disposed) rt.leave(); return null;
}
