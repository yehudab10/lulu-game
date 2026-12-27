// features/latelulu/swan.js — 🦢 LOST AT SEA: a swan with pedals, off Coney Island's pier. She pedals out to where somebody is looking, waits until they look, and leans for her hat. Too far. (An accident. Everybody
// saw it. That's the whole point.) Then the swim: hold to stay under while they stare at the water, up for air when they don't, ashore behind the striped beach hut, where a hat, a coat and a mustache are waiting in a bag.
// A foot script like the yacht's trip: she is never anywhere else, so leaving, a reload or the switch puts her back on the pier with nothing lost (the policy waits for the next swan).
import * as THREE from "three";
import { ctx, on, emit, css } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { input, rumble, glyph } from "../../input.js";
import { say } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { Bag } from "../broadway/kit.js";
import { ORIGIN } from "../coney/layout.js";
import { BK } from "../yacht/broker.js";
import { WHO, BERTH } from "../yacht/data.js";
import * as SND from "../yacht/sound.js";
import { L } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, leave, noticed, pick, note, says, look, hush, FORCE } from "./index.js";

export const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); }, DECK = 0.1, HUT = { x: -84, z: 140.5 }, SHORE = { x: -84, z: 151 };          // (the striped hut on the sand west of the pier: the bag is behind its door)
/** Who's out there: where they are, how far they see, how long they look and look away. */
export const WHO3 = { raya: { x: -65.2, z: 176, y: DECK, key: "town_mom", colors: { Top: "#2E7D32" }, r: 21, on: 2.4, off: 2.0 }, murray: { x: -65.2, z: 206, y: DECK, key: "town_brooklyn", colors: { Top: "#1565C0" }, r: 23, on: 2.0, off: 2.4 }, calm: { x: -122, z: 214, y: 0.35, key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#5D4037", Hair: "#E0E0E0" }, r: 20, on: 3.4, off: 1.4 } };
export const SW = { on: false, ph: "", force: {}, last: null };          // (force: auto = it plays itself · speed)
ctx.addActivity && ctx.addActivity("swan", () => SW.on);
css("late-swan", `body.late-swan #footPad, body.late-swan #padHint, body.late-swan #touchExtra > button, body.late-swan .foot-chip, body.late-swan .late-chip { display: none !important; }
.late-act { position: fixed; left: 50%; bottom: max(20px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 34; display: flex; flex-direction: column; align-items: center; gap: 8px; font-family: var(--font); pointer-events: none; max-width: 94vw; }
.late-act b { display: block; text-wrap: balance; min-width: 210px; min-height: 54px; box-sizing: border-box; padding: 15px 22px; border-radius: 27px; background: rgba(28, 52, 66, .84); color: #fff; font-size: 18px; text-align: center; pointer-events: auto; touch-action: none; user-select: none; -webkit-user-select: none; } .late-act.go b { background: #e91e63; animation: lateGo .5s ease-in-out infinite alternate; } @keyframes lateGo { to { transform: scale(1.05); } }
.late-act i { width: 190px; height: 10px; border-radius: 5px; background: rgba(0,0,0,.35); overflow: hidden; } .late-act i u { display: block; height: 100%; background: #80deea; border-radius: 5px; } @media (max-height: 480px) { .late-act { left: auto; right: max(16px, env(safe-area-inset-right)); transform: none; } } @media (max-width: 560px) and (min-height: 481px) { body.touch .late-act { bottom: calc(max(24px, env(safe-area-inset-bottom)) + 154px); } }      /* (upright: over the stick she steers with, not on it: a thumb steering tipped the boat) */ body.tv .late-act b { font-size: 30px; }`);

/** Mr. Knotkin's row: only while there's a policy and no Lou yet. */
const row = () => (live() && S.step === "policy" && !holy() ? { label: L.swan(R.N.swan), act: async p => { const o = { emoji: WHO.knotkin.emoji, color: WHO.knotkin.color, person: p }; if (!wallet.spend(R.N.swan)) { await say(WHO.knotkin.name, L.swanPoor, o); return false; } H.setCoins(wallet.coins); if (ctx.pickup) ctx.pickup.paid("swan", R.N.swan, { what: "your swan", from: WHO.knotkin.name, secs: 240 }); await say(WHO.knotkin.name, L.swanSay[0], o); setTimeout(() => cast().catch(e => console.error("[late] swan", e)), 60); return true; } } : null);
(BK.trial || (BK.trial = [])).push(row); BK.longer.push(row);

function swan(own) {
    const B = new Bag(), W = "#FDFDFB", G = "#E3E6EA"; B.ball(W, 0, 0.42, 0, 0.95, { sx: 0.82, sy: 0.5, sz: 1.5, seg: 18 }).ball(G, 0, 0.62, -0.15, 0.62, { sx: 0.9, sy: 0.3, sz: 1.1, seg: 14 }); for (const s of [-1, 1]) B.ball(W, s * 0.66, 0.68, -0.25, 0.5, { sx: 0.3, sy: 0.62, sz: 1.35, seg: 12 }).ball(G, s * 0.74, 0.86, -0.55, 0.3, { sx: 0.25, sy: 0.6, sz: 1.3, seg: 10 });
    { const pts = [[0, 0.5, 0.95], [0, 0.95, 1.42], [0, 1.4, 1.3], [0, 1.78, 0.98], [0, 2.1, 0.86], [0, 2.24, 1.0]].map(p => new THREE.Vector3(...p)), c = new THREE.CatmullRomCurve3(pts); B.geo(new THREE.TubeGeometry(c, 26, 0.165, 12), W); } B.ball(W, 0, 2.18, 1.0, 0.22, { sz: 1.25, seg: 12 }).ball("#FB8C00", 0, 2.1, 1.28, 0.09, { sx: 0.8, sy: 0.55, sz: 2, seg: 9 }).ball("#212121", 0, 2.17, 1.17, 0.07, { sx: 1.1, sy: 0.7, seg: 8 }); for (const s of [-1, 1]) B.ball("#1A1A1A", s * 0.13, 2.22, 1.1, 0.032, { seg: 7 });
    B.slab("#C62828", 0, 0.74, -0.38, 0.6, 0.1, 0.5).slab("#C62828", 0, 1.02, -0.64, 0.6, 0.55, 0.09).cyl("#90A4AE", 0, 0.92, 0.32, 0.025, 0.5, { rx: 0.5 }).ring("#37474F", 0, 1.15, 0.2, 0.15, 0.022, { rx: 1.1 }); for (const s of [-1, 1]) B.slab("#37474F", s * 0.14, 0.66, 0.34, 0.12, 0.05, 0.2); return B.mesh(own);
}
function tub(own) { const B = new Bag(); B.ball("#C1713A", 0, 0.62, 0, 1, { sx: 0.85, sy: 0.72, sz: 1.9, half: -1, seg: 16 }).slab("#8D5A33", 0, 0.62, 0.1, 1.5, 0.07, 0.35).cyl("#6D4C41", 0, 2.4, 0.6, 0.05, 3.6).slab("#FFF8E8", 0.02, 2.9, 0.0, 0.04, 2.2, 1.1); return B.mesh(own); }
export function hut(own) { const B = new Bag(); for (let i = 0; i < 8; i++) B.slab(i % 2 ? "#E57373" : "#FFFDF5", -0.98 + i * 0.28, 1.05, 0, 0.28, 2.1, 1.7); for (const s of [-1, 1]) B.slab("#8D6E63", s * 0.62, 2.42, 0, 1.5, 0.09, 1.95, 0, 0, -s * 0.55); B.slab("#8D6E63", 0, 1.0, 0.86, 0.86, 1.9, 0.04).ball("#FFD54F", 0.32, 1.0, 0.9, 0.04, { seg: 7 }).slab("#A1887F", 0, 0.03, 0, 2.5, 0.06, 2.1).slab("#FFCC80", 0.95, 0.24, 1.35, 0.36, 0.4, 0.2).ring("#8D6E63", 0.95, 0.5, 1.35, 0.1, 0.014); return B.mesh(own); }
export const hatMesh = own => { const B = new Bag(); B.cyl("#E91E63", 0, 0.02, 0, 0.3, 0.03, { seg: 18 }).ball("#EC407A", 0, 0.03, 0, 0.17, { sy: 0.9, half: 1, seg: 14 }).cyl("#880E4F", 0, 0.06, 0, 0.176, 0.05, { seg: 16 }); return B.mesh(own); };

/** Out she goes. */
export async function cast() {
    const F = ctx.foot && ctx.foot.debug.F, me = F && F.lulu; if (!me || SW.on || S.step !== "policy" || !ctx.town || ctx.town.id !== "coney") return false; await ensureModels(["town_mom", "town_brooklyn", "npcMan"]); if (SW.on || ctx.state !== "footRun") return false;
    const mine = [], own = x => { mine.push(x); return x; }, g = new THREE.Group(); g.name = "Late_swan"; g.position.set(ORIGIN.x, 0, ORIGIN.z); ctx.scene.add(g); const boat = new THREE.Group(); boat.add(swan(own)); g.add(boat); const P = {}; for (const [k, w] of Object.entries(WHO3)) { const p = spawnPerson(w.key, { colors: w.colors }); p.obj.position.set(w.x, w.y, w.z); p.obj.rotation.y = -Math.PI / 2; g.add(p.obj); P[k] = { p, w, t: Math.random() * 2, looks: false }; } const t2 = tub(own); t2.position.set(WHO3.calm.x, 0, WHO3.calm.z); g.add(t2); const h2 = hut(own); h2.position.set(HUT.x, 0, HUT.z); g.add(h2); P.calm.p.obj.rotation.y = 1.2;
    const el = document.createElement("div"); el.className = "late-act"; el.innerHTML = "<b></b><i style=\"display:none\"><u></u></i>"; document.body.append(el); document.body.classList.add("late-swan"); const hold = { v: false }, press = { v: false }; const dn = e => { if (e.target.closest && e.target.closest(".late-act")) { hold.v = press.v = true; e.preventDefault(); } }, up = () => { hold.v = false; }; document.addEventListener("pointerdown", dn, { passive: false }); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    const home = { x: F.pos.x, z: F.pos.z, ry: me.obj.rotation.y }, st = Object.assign(SW, { on: true, ph: "out", t: 0, pt: 0, x: -76, z: 158, a: 0.25, v: 0, P, g, boat, el, hold, press, who: null, air: 1, seals: 0, wait: 0, c: null, l: null, hat: null, saidT: 0, drops: [], home, own, sit: 0 });
    st.free = () => { document.removeEventListener("pointerdown", dn); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); el.remove(); document.body.classList.remove("late-swan"); g.removeFromParent(); g.traverse(m => { if (m.isMesh && m.userData.drop) m.geometry.dispose(); }); for (const m of mine) m.dispose(); };
    const ok = ctx.foot.script({ noPickups: true, footY: 0, update: (dt, B) => tick(dt, B || {}, me, F), camera: dt => camera(dt), abort: () => over(me, F, "cut") }); if (!ok) { st.free(); SW.on = false; return false; } SND.splash(0.7); setTimeout(() => says(L.out[0], 3), 600); setTimeout(() => SW.on && SW.ph === "out" && says(L.out[1], 3.4), 5200); note("swan", {}); return true;
}
const btn = (t, go = false) => { const b = SW.el.firstChild; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = t; } SW.el.classList.toggle("go", go); b.style.display = t ? "" : "none"; }, key = t => (input.device === "touch" ? t : `${glyph("interact")} ${t}`), air = v => { const i = SW.el.lastChild; i.style.display = v == null ? "none" : ""; if (v != null) i.firstChild.style.width = `${Math.round(cl(v, 0, 1) * 100)}%`; };
const bubble = (p, t, s = 2.4) => { if (ctx.foot.say) ctx.foot.say(p.obj, t, s); };
function splash(x, z, n = 16, k = 1) { SND.splash(k); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + Math.random() * 0.09, 0), SW.wet || (SW.wet = SW.own(new THREE.MeshBasicMaterial({ color: "#E1F5FE", transparent: true, opacity: 0.9 })))); m.userData.drop = true; m.position.set(x, 0.2, z); SW.g.add(m); SW.drops.push({ m, vx: (Math.random() - 0.5) * 5 * k, vy: 2.5 + Math.random() * 4 * k, vz: (Math.random() - 0.5) * 5 * k }); } }
/** Everybody out there: they look, they look away. The one she's near decides. */
function people(dt) { for (const [k, q] of Object.entries(SW.P)) { q.t += dt; const u = q.t % (q.w.on + q.w.off), looks = u < q.w.on; if (looks !== q.looks) { q.looks = looks; if (SW.ph === "out" && SW.near === k && SW.saidT <= 0) { bubble(q.p, pick((looks ? L.looks : L.away)[k]), 1.7); SW.saidT = 1.2; } if (!looks) q.p.act(k === "calm" ? "sip" : k === "raya" ? "read" : "phone"); } const tx = SW.x + ORIGIN.x, tz = SW.z + ORIGIN.z; if (looks) q.p.face(SW.x, SW.z, dt, 5); void tx; void tz; q.p.update(dt, { sit: k === "calm", point: SW.ph === "seen" && SW.who === k }); } }
function tick(dt, P, me, F) {
    const s = SW; if (!s.on) return false; s.t += dt; s.pt += dt; s.saidT -= dt; const act = P.interact || P.confirm || s.press.v, held = input.interactHeld || s.hold.v; s.press.v = false; people(dt); F.pos.set(ORIGIN.x + (s.ph === "pier" ? HUT.x : s.x), 0, ORIGIN.z + (s.ph === "pier" ? HUT.z + 2.1 : s.z));
    for (let i = s.drops.length - 1; i >= 0; i--) { const d = s.drops[i]; d.vy -= 12 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt; if (d.m.position.y < 0) { d.m.removeFromParent(); d.m.geometry.dispose(); s.drops.splice(i, 1); } }
    const o = me.obj, bob = Math.sin(s.t * 1.5) * 0.05;
    if (s.hat) { s.hat.position.y = 0.12 + bob; s.hat.rotation.z = Math.sin(s.t * 1.7) * 0.14; }
    if (s.ph === "out") {
        let near = null, bd = 1e9; for (const [k, w] of Object.entries(WHO3)) { const d = Math.hypot(w.x - s.x, w.z - s.z); if (d < w.r && d < bd) { bd = d; near = k; } } s.near = near;
        let mx = input.moveX || 0, my = input.moveY || 0; if (s.force.auto) { const w = WHO3[s.force.auto === true ? "raya" : s.force.auto], a = Math.atan2(w.x - 12 * Math.sign(w.x + 90 || 1) * (w.x > -100 ? 1 : -1) - s.x, w.z - s.z); mx = near ? 0 : cl(-((a - s.a + 9.42) % 6.283 - 3.14) * 2, -1, 1); my = near ? 0 : -1; }
        s.a -= mx * dt * 1.25; const want = near && Math.abs(my) < 0.2 ? 0.35 : 1.7 + Math.max(0, -my) * 2.4 - Math.max(0, my) * 1.7; s.v += (want - s.v) * Math.min(1, dt * 1.6); s.x += Math.sin(s.a) * s.v * dt; s.z += Math.cos(s.a) * s.v * dt; s.x = cl(s.x, -168, -70.5); s.z = cl(s.z, 155, 246); if (s.v > 0.8 && Math.floor(s.t * 1.6) !== Math.floor((s.t - dt) * 1.6)) SND.tone(1250 + Math.random() * 200, 0.05, "sine", 0.015, 900);
        s.boat.position.set(s.x, bob, s.z); s.boat.rotation.set(Math.sin(s.t * 1.3) * 0.03, s.a, Math.sin(s.t * 1.9) * 0.05); seat(me, dt); const q = near && s.P[near];
        btn(!near ? L.how.near : q.looks ? key(L.how.now(L.who3[near])) : L.how.wait(L.who3[near]), !!(q && q.looks)); if (P.back && s.pt > 1.5) { over(me, F, "home"); return false; }
        if (q && (act || (s.force.auto && q.looks && s.pt > 2))) { s.who = near; s.good = q.looks; s.ph = "fall"; s.pt = 0; btn(""); says(pick(L.fall), 2); }
        return true;
    }
    if (s.ph === "fall") {
        const k = ease(s.pt / 1.1); s.boat.rotation.z = k * 0.62; seat(me, dt, k); if (s.pt > 1.1) { splash(s.x + Math.cos(s.a) * 1.1, s.z - Math.sin(s.a) * 1.1, 22, 1.2); rumble(0.7, 0.8, 300); hush(true); s.hat = hatMesh(s.own); s.hat.position.set(s.x + Math.cos(s.a) * 1.5, 0.12, s.z - Math.sin(s.a) * 1.5); s.g.add(s.hat); o.visible = false; s.ph = "seen"; s.pt = 0; if (s.good) { const q = s.P[s.who]; q.t = 0; setTimeout(() => SW.on && bubble(q.p, L.saw[s.who][0], 2.8), 500); setTimeout(() => SW.on && SW.ph === "seen" && bubble(q.p, L.saw[s.who][1], 2.8), 3500); } }
        return true;
    }
    if (s.ph === "seen") {
        s.boat.rotation.z = 0.62 * Math.exp(-s.pt * 2) * Math.cos(s.pt * 5); s.boat.position.y = bob; if (!s.good) { if (s.pt > 1.4) { o.visible = true; hush(false); s.hat.removeFromParent(); s.hat = null; s.ph = "out"; s.pt = 0; splash(s.x, s.z, 8, 0.5); says(pick(L.unseen), 3); note("unseen", {}); } return true; }
        if (s.pt > (s.force.auto ? 1.5 : 6.4) || (s.pt > 1.5 && act)) { s.ph = "swim"; s.pt = 0; s.air = 1; s.under = true; s.sx = s.x; s.sz = s.z; S.witness = s.who; noticed(R.N.witness[s.who], "witness"); s.dist = Math.hypot(s.x - SHORE.x, s.z - SHORE.z); if (s.dist > 42) { const k = 42 / s.dist; s.x = SHORE.x + (s.x - SHORE.x) * k; s.z = SHORE.z + (s.z - SHORE.z) * k; } o.visible = true; s.eye = 0; s.boat.position.set(s.x + 9, 0, s.z + 13); if (s.hat) s.hat.position.set(s.x + 4.5, 0.12, s.z + 9); }
        return true;
    }
    if (s.ph === "swim") {
        // the whole pier stares at the water, then at each other, then at the water again
        s.eye += dt; const looks = s.eye % 4.4 < 2.5, dx = SHORE.x - s.x, dz = SHORE.z - s.z, d = Math.hypot(dx, dz) || 1, down = s.force.auto ? looks || s.air > 0.9 : held; s.air = cl(s.air + (down && s.air > 0 ? -dt / 4.2 : dt / 1.3), 0, 1); if (s.air <= 0.001) s.gasp = 0.7; s.gasp = Math.max(0, (s.gasp || 0) - dt); const under = down && !s.gasp && s.air > 0; if (under !== s.under) { s.under = under; SND.splash(0.35); s.up = 0; } s.up += dt; const v = under ? 3.5 : 1.8; s.x += dx / d * v * dt; s.z += dz / d * v * dt; s.a = Math.atan2(dx, dz);
        o.position.set(ORIGIN.x + s.x, under ? -1.55 : -1.22 + bob, ORIGIN.z + s.z); o.rotation.set(0.2, s.a, 0); me.update(dt, { walk: 1.6 }); if (!s.straw) { const B = new Bag(); B.cyl("#FF4081", 0, 0.12, 0, 0.022, 0.5, { seg: 8 }).cyl("#FFFFFF", 0, 0.02, 0, 0.024, 0.08, { seg: 8 }).cyl("#FFFFFF", 0, 0.2, 0, 0.024, 0.08, { seg: 8 }).cyl("#FF4081", 0, 0.38, 0.09, 0.022, 0.2, { rx: 1.2, seg: 8 }).ball("#1F3A48", 0, -0.02, -0.35, 0.42, { sy: 0.08, sz: 1.9, seg: 14 }); s.straw = B.mesh(s.own); s.g.add(s.straw); } s.straw.visible = under; s.straw.position.set(s.x, 0.12 + bob, s.z); s.straw.rotation.y = s.a; if (under && Math.random() < dt * 7) splash(s.x, s.z, 1, 0.12);
        if (looks && !under && s.up > 0.55 && !s.caught && s.seals < R.N.seal) { s.caught = true; s.seals++; noticed(1, "seal"); const q = s.P[s.who]; bubble(q.p, pick(L.seal), 2.6); SND.tone(300, 0.15, "square", 0.05, 200); } if (!looks) s.caught = false; for (const q of Object.values(s.P)) q.p.obj.visible = true;
        btn(looks ? key(L.how.swim) : L.how.up, looks); air(s.air); if (d < 2.2) { s.ph = "pier"; s.pt = 0; btn(""); air(null); hush(false); o.visible = true; o.position.set(ORIGIN.x + HUT.x, 0.08, ORIGIN.z + HUT.z + 2.1); o.rotation.set(0, 0, 0); s.c = null; setTimeout(() => says(L.under[0], 2.8), 350); }
        return true;
    }
    if (s.ph === "pier") {
        o.position.set(ORIGIN.x + HUT.x, 0.08, ORIGIN.z + HUT.z + 2.1); o.rotation.set(0, 0.25 + Math.sin(s.pt) * 0.06, 0); if (s.pt > 3.1 && !s.b2) { s.b2 = true; says(L.under[1], 3.2); me.act("reach"); } if (s.pt > 4.9 && !s.b3) { s.b3 = true; leave("swan"); look(me); SND.tone(520, 0.12, "triangle", 0.08, 780); } if (s.pt > 6.6 && !s.b4) { s.b4 = true; says(L.lou[0], 3.4); }
        me.update(dt, {}); if (s.pt > (s.force.auto ? 5.4 : 10) || (s.b4 && s.pt > 7.4 && act)) { over(me, F, "gone"); return false; } return true;
    }
    return false;
}
function seat(me, dt, k = 0) { const s = SW, o = me.obj, v = new THREE.Vector3(0.0 + k * 0.75, 0.36 - k * 0.25, -0.36); s.boat.updateMatrixWorld(true); s.boat.localToWorld(v); o.position.copy(v); o.rotation.set(0, s.a, -k * 1.0); me.update(dt, { sit: true, wave: false }); }
function camera(dt) {
    const s = SW, cam = ctx.camera, tall = cam.aspect < 1, V = new THREE.Vector3(), Q = new THREE.Vector3(), W = (x, y, z, to) => to.set(ORIGIN.x + x, y, ORIGIN.z + z); let fov = tall ? 62 : 50; const sn = Math.sin(s.a), cs = Math.cos(s.a), q = s.who && WHO3[s.who];
    if (s.ph === "out") { const w = s.near && WHO3[s.near], d = tall ? 9.5 : 8.2; if (w) { const a = Math.atan2(w.x - s.x, w.z - s.z); W(s.x - Math.sin(a) * (d + 1.5) + Math.cos(a) * 1.4, tall ? 5.4 : 4.2, s.z - Math.cos(a) * (d + 1.5) - Math.sin(a) * 1.4, V); const h = Math.min(5, Math.hypot(w.x - s.x, w.z - s.z) * 0.35); W(s.x + Math.sin(a) * h, tall ? 0.5 : 1.0, s.z + Math.cos(a) * h, Q); } else { W(s.x - sn * d, tall ? 4.8 : 3.9, s.z - cs * d, V); W(s.x + sn * 6, 1.4, s.z + cs * 6, Q); } }
    else if (s.ph === "fall" || (s.ph === "seen" && !s.good) || (s.ph === "seen" && s.pt < 0.35)) { { const k = tall ? 1.55 : 1.15; W(s.x + sn * 4.4 * k + cs * 4.2 * k, 2.3, s.z + cs * 4.4 * k - sn * 4.2 * k, V); W(s.x + cs * 0.5, 0.85, s.z - sn * 0.5, Q); fov = tall ? 58 : 46; } }
    else if (s.ph === "seen") { const a = Math.atan2(s.x - q.x, s.z - q.z); W(q.x + Math.sin(a) * 3.6 + Math.cos(a) * 1.5, q.y + 1.75, q.z + Math.cos(a) * 3.6 - Math.sin(a) * 1.5, V); W(q.x, q.y + 1.25, q.z, Q); fov = tall ? 50 : 40; }
    else if (s.ph === "swim") { const d = tall ? 7.5 : 6.4; W(s.x - sn * d, tall ? 3.6 : 2.9, s.z - cs * d, V); W(s.x + sn * 5, 0.7, s.z + cs * 5, Q); }
    else { W(HUT.x + 0.9, 1.5, HUT.z + 2.1 + (tall ? 3.9 : 3.3), V); W(HUT.x, tall ? 1.05 : 1.2, HUT.z + 2.1, Q); fov = tall ? 48 : 40; }
    if (!s.c || s.c.distanceTo(V) > 26) { s.c = V.clone(); s.l = Q.clone(); } else { const cut = s.cutPh !== s.ph + (s.ph === "seen" && s.pt >= 0.35); const k = cut && (s.ph === "out" || s.ph === "seen" || s.ph === "pier" || s.ph === "swim") ? 1 : 1 - Math.exp(-dt * 3); s.c.lerp(V, k); s.l.lerp(Q, k); } s.cutPh = s.ph + (s.ph === "seen" && s.pt >= 0.35); cam.position.copy(s.c); cam.up.set(0, 1, 0); cam.lookAt(s.l); cam.fov += (fov - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); ctx.cam.snap(); return true;
}
function over(me, F, how) {
    const s = SW; if (!s.on) return; s.on = false; if (ctx.pickup) ctx.pickup.done("swan"); s.last = { how, who: s.who, seals: s.seals, ph: s.ph }; s.free(); hush(false); me.obj.visible = true; me.obj.rotation.set(0, Math.PI, 0); s.b2 = s.b3 = s.b4 = s.caught = false; s.hat = null; s.straw = null; s.wet = null; s.near = null; note("swanOver", s.last);
    // (under the pier with the bag, or back where she stood: cut off in the water = nobody's gone yet, the policy waits)
    const gone = S.step === "gone", x = gone ? ORIGIN.x + HUT.x : s.home.x, z = gone ? ORIGIN.z + HUT.z - 4.5 : s.home.z; F.pos.set(x, 0, z); me.obj.position.set(x, 0, z); if (!gone) { S.witness = ""; S.sus = 0; } saveSoon(); if (gone) { emit("late:gone", { witness: s.who, way: "swan", seals: s.seals }); setTimeout(() => says(L.lou[1], 3.2), 1500); }
}
on("title", () => { if (SW.on) { const F = ctx.foot && ctx.foot.debug.F; SW.on = false; SW.free(); hush(false); void F; } }); on("coney:gone", () => { if (SW.on) { SW.on = false; SW.free(); hush(false); } }); void BERTH; void FORCE;
