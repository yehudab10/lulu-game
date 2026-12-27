// features/timessq/corner.js — 🥯 HER TURN IN THE BAGEL. Kalmen rents costumes from a rack behind the red steps. SECS s on the plaza in the bagel: tourists
// wave, she goes to one, they count three, two, one, and she strikes the pose on NU! (the nearer the flash, the better they tip). The real Giant Bagel
// thinks it's his corner and takes tourists too. The pay is one of earn's SHIFTS (the same ledger, the same slope, never more than a shift's best: golden
// rule 5); the rent is taken first. What she has on is seen by everybody (houseitems › lendWorn: the field a hat uses; 0 messages).
//   CORNER_ST = { on, t, n, score, targets, fee } · scoreOf(dt) → 0 … 1 · payOf(score, mult) · event timessq:corner { n, pay }
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { Geo } from "../farm/geo.js";
import { ctx, on, emit, css } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { choose, say as talk } from "../../core/dialog.js";
import { input } from "../../input.js";
import * as H from "../../hud.js";
import { sayAt } from "../world/places.js";
import { SHIFT } from "../earn/data.js";
import { dayLedger, payJob, thin, chip } from "../earn/common.js";
import { addPiece, secs, clearView, T } from "./state.js";
import { onPlaza } from "./layout.js";
import { bagelRing } from "./costumes.js";
import { CORNER as L } from "./lines.js";
import { CROWD } from "./crowd.js";
import { HUST } from "./hustlers.js";
import { sfx } from "./sfx.js";

export const JOB = { secs: 95, full: 6, fee: 12, call: 3, reach: 2.4, least: 0.12, rival: 15 };
export const RACK = { x: -97, z: 210.4, h: Math.PI };
const ST = { on: false, t: 0, n: 0, score: 0, targets: [], fee: JOB.fee };
/** How good the pose is, struck dt s from the flash. */
export const scoreOf = dt => { const d = Math.abs(dt); return d < 0.13 ? 1 : d < 0.3 ? 0.75 : d < 0.55 ? 0.5 : 0.25; };
/** A shift's own band, by how many good pictures: `full` perfect ones = its best. Nothing at all still pays the bus home. */
export const payOf = (score, m = 1) => Math.round((score <= 0 ? SHIFT.pay[1] * JOB.least : SHIFT.pay[1] * (JOB.least + (1 - JOB.least) * Math.min(1, score / JOB.full))) * m);
/** Today's shifts (earn/shifts.js keeps the same ledger, by place). */
const led = () => { const D = dayLedger("sh"); if (!D.by) D.by = {}; return D; };
export const multNow = () => thin(led().n | 0, SHIFT.perDay);
const line = a => a[Math.floor(Math.random() * a.length)];

css("tsqcorner", `
#tsqPose { position: fixed; left: 50%; top: 78%; width: 132px; height: 132px; margin: -66px 0 0 -66px; z-index: 41; pointer-events: none; opacity: 0; transition: opacity .15s; }
#tsqPose.on { opacity: 1; } #tsqPose i { position: absolute; inset: 0; border-radius: 50%; }
#tsqPose .aim { border: 7px solid #FFF8EE; box-shadow: 0 0 0 3px rgba(43,27,46,.55), inset 0 0 0 3px rgba(43,27,46,.35); }
#tsqPose .shut { border: 9px solid #FFC400; box-shadow: 0 0 0 2px rgba(43,27,46,.55); }
#tsqPose b { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center; font: 800 58px var(--font); color: #FFF8EE; text-shadow: 0 0 6px rgba(43,27,46,.9), 0 4px 0 rgba(43,27,46,.7); }
#tsqPose.hit .shut { border-color: #7CFC4F; } #tsqPose.hit b { color: #7CFC4F; font-size: 46px; }
#tsqFrame { position: fixed; inset: 9% 16%; z-index: 40; pointer-events: none; opacity: 0; transition: opacity .2s; }
#tsqFrame.on { opacity: .9; } #tsqFrame i { position: absolute; width: 46px; height: 46px; border: 0 solid #FFF8EE; filter: drop-shadow(0 1px 2px rgba(43,27,46,.7)); }
#tsqFrame i:nth-child(1) { left: 0; top: 0; border-width: 5px 0 0 5px; } #tsqFrame i:nth-child(2) { right: 0; top: 0; border-width: 5px 5px 0 0; } #tsqFrame i:nth-child(3) { left: 0; bottom: 0; border-width: 0 0 5px 5px; } #tsqFrame i:nth-child(4) { right: 0; bottom: 0; border-width: 0 5px 5px 0; }
@media (max-aspect-ratio: 1/1) { #tsqPose { top: 74%; } #tsqFrame { inset: 16% 7% 14%; } }
body.tv #tsqPose { transform: scale(1.6); }`);

addPiece("corner", root => {
    const O = ctx.manhattan.origin, own = [], G = new Geo(12), c = {};
    // ── the rack: a rail on wheels, what hangs on it, his folding sign ──
    { const { x, z } = RACK; for (const s of [-1, 1]) { G.stick(x + s * 1.25, 0.1, z, x + s * 1.25, 2.0, z, 0.055, "#90A4AE"); G.stick(x + s * 1.25, 0.12, z - 0.35, x + s * 1.25, 0.12, z + 0.35, 0.055, "#90A4AE"); for (const q of [-0.35, 0.35]) G.prim("ico0", x + s * 1.25, 0.06, z + q, 0, 0.06, 0.06, 0.06, "#263238"); } G.stick(x - 1.25, 2.0, z, x + 1.25, 2.0, z, 0.055, "#90A4AE");
      [["#7DB8A2", 1.15, 0.34], ["#C62828", 0.95, 0.4], ["#1565C0", 1.2, 0.3], ["#F48FB1", 0.85, 0.34], ["#6A1B9A", 1.1, 0.3]].forEach(([col, len, w], i) => { const q = x - 1.0 + i * 0.44; G.stick(q, 2.0, z, q, 1.86, z, 0.02, "#ECEFF1"); G.rbox(q, 1.86 - len, z, 0.12 * (i - 2), 0.16, len, w * 1.5, col, 0.1); G.prim("cone4", q, 1.84, z, 0.78, 0.13, 0.12, w * 0.95, col); }); }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), rack = new THREE.Mesh(G.geometry(), mat); rack.name = "TimesSqCorner_rack"; root.add(rack); own.push(rack);
    const cv = document.createElement("canvas"); cv.width = 384; cv.height = 320; { const g = cv.getContext("2d"); g.fillStyle = "#FFF3DC"; g.fillRect(0, 0, 384, 320); g.lineWidth = 14; g.strokeStyle = "#C62828"; g.strokeRect(9, 9, 366, 302); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#C62828"; g.font = `900 66px Fredoka, Arial, sans-serif`; g.fillText(L.sign[0], 192, 78, 340); g.fillStyle = "#1A237E"; g.font = `800 46px Fredoka, Arial, sans-serif`; g.fillText(L.sign[1], 192, 150, 330); g.fillStyle = "#4E342E"; g.font = `700 22px Fredoka, Arial, sans-serif`; g.fillText(L.sign[2], 192, 268, 330); g.fillStyle = "#C98A45"; g.beginPath(); g.arc(192, 215, 27, 0, 7); g.arc(192, 215, 10, 0, 7, true); g.fill("evenodd"); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const sm = readBoth(new THREE.MeshLambertMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.2, side: THREE.DoubleSide })), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.88), sm); sign.position.set(RACK.x + 2.2, 0.55, RACK.z - 0.35); sign.rotation.set(-0.16, Math.PI, 0, "YXZ"); sign.name = "TimesSqCorner_sign"; root.add(sign); own.push(sign);
    // a little drawn camera over whoever wants a picture
    const pin = new THREE.Group(), pc = document.createElement("canvas"); pc.width = pc.height = 128; { const g = pc.getContext("2d"); g.fillStyle = "#FFC400"; g.strokeStyle = "#2B1B2E"; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 122); g.lineTo(40, 92); g.lineTo(88, 92); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(12, 18, 104, 78, 18); g.fill(); g.stroke(); g.fillStyle = "#2B1B2E"; g.beginPath(); g.roundRect(26, 40, 76, 44, 8); g.roundRect(50, 30, 28, 14, 4); g.fill(); g.fillStyle = "#81D4FA"; g.beginPath(); g.arc(64, 62, 16, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(59, 57, 5, 0, 7); g.fill(); }
    const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.SpriteMaterial({ map: pt, depthWrite: false }), pins = [0, 1, 2].map(() => { const s = new THREE.Sprite(pm); s.scale.setScalar(0.62); s.visible = false; pin.add(s); return s; }); root.add(pin);
    const anchor = new THREE.Object3D(); root.add(anchor); let ring = null, busy = false, el = null, fr = null, voice = 0, rivalT = 0, muse = 0;
    const F = () => ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F, me = () => { const f = F(); return f && f.lulu ? f.lulu : null; }, mine = s => { const l = me(); if (l && ctx.foot.say) ctx.foot.say(l.obj, s, 2.4); }, at = (x, y, z, s, dur = 2.4, cls) => { anchor.position.set(x, 0, z); anchor.updateMatrixWorld(true); sayAt(s, anchor, { y, dur, cls }); };
    const fishel = (s, dur = 3) => at(RACK.x - 1.75, 2.1, RACK.z - 0.2, s, dur);
    const wear = v => { const HI = ctx.houseitems, l = me(), body = l && l.limbs && l.limbs.Body; if (ring) { ring.removeFromParent(); ring = null; } if (HI && HI.lendWorn) HI.lendWorn(v ? "tsq_bagel" : null); if (v && body) { ring = bagelRing(); body.add(ring); } };

    // ── who wants a picture: people who stand on the plaza (crowd.js › stand), not too near each other, not where she just was ──
    const free = p => p && !p.call && onPlaza(p.x, p.z, 1.6) && !ST.targets.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 9);
    function another(her) { const list = (CROWD.stand || []).slice(0, CROWD.standing || 60).filter(p => { const d = Math.hypot(p.x - her.x, p.z - her.z); return d > 7 && d < 42 && p.z > 222 && p.z < 290 && !p.done && free(p); }); const p = list[Math.floor(Math.random() * list.length)]; if (!p) return; p.call = true; ST.targets.push(p); if (voice <= 0) { voice = 6; at(p.x, 2.15, p.z, line(L.call), 2.2); } }
    const drop = p => { p.call = false; p.done = true; const i = ST.targets.indexOf(p); if (i >= 0) ST.targets.splice(i, 1); };

    const blocked = () => (ST.on ? L.busy.on : ctx.law && (ctx.law.chasing || ctx.law.fugitive) ? L.busy.chase : ctx.hustle && ctx.hustle.job ? L.busy.job : /look|count|cheer|party|wait/.test(CROWD.mood) ? L.busy.eve : null);
    async function offer() {
        const O2 = { emoji: L.emoji, color: "#6A1B9A" }, why = blocked(); if (why) return talk(L.who, why, O2);
        const m = multNow(), a = payOf(0, m), b = payOf(JOB.full, m), i = await choose(L.who, `${m < 1 ? L.slow : L.ask} (${a}–${b} 💰)`, [L.yes(JOB.fee), L.no], O2);
        if (i !== 0 || blocked() || !F()) return; if (!wallet.spend(JOB.fee)) return talk(L.who, L.broke(JOB.fee), O2); start(m);
    }
    function start(m = multNow()) { Object.assign(ST, { on: true, t: JOB.secs, n: 0, score: 0, targets: [], m }); for (const p of CROWD.stand || []) p.done = p.call = false; ctx.timessq.corner.on = true; wear(true); fishel(line(L.go), 3.4); rivalT = 9; muse = 16; voice = 2; emit("timessq:corner", { start: true }); return true; }
    function stop(why) {
        if (!ST.on) return; ST.on = false; ctx.timessq.corner.on = false; for (const p of ST.targets.splice(0)) p.call = false; wear(false); chip(c, "tsqcorner", "🥯", null); ui(false);
        if (why === "quit") { fishel(L.quit); emit("timessq:corner", { n: ST.n, pay: 0 }); return; }
        const pay = payOf(ST.score, ST.m), D = led(); D.n = (D.n | 0) + 1; D.coins = (D.coins | 0) + pay; const extra = payJob(pay, "timessq:corner"); saveSoon();
        H.toast(`🥯 ${L.done(ST.n, pay)}${extra}`, "gold", { key: "tsq:corner" }); sfx.coin(); emit("stat", { id: "timessqBagels", n: 1 }); emit("timessq:corner", { n: ST.n, pay });
    }
    ST.start = start; ST.stop = stop;

    // ── the picture: three, two, one, NU! ──
    function ui(on2, k = 0, txt = "", hit = false) { if (!el) { if (!on2) return; el = document.createElement("div"); el.id = "tsqPose"; el.innerHTML = `<i class="aim"></i><i class="shut"></i><b></b>`; document.body.appendChild(el); fr = document.createElement("div"); fr.id = "tsqFrame"; fr.innerHTML = "<i></i><i></i><i></i><i></i>"; document.body.appendChild(fr); } el.classList.toggle("on", !!on2); fr.classList.toggle("on", !!on2); el.classList.toggle("hit", !!hit); if (on2) { el.children[1].style.transform = `scale(${(1 + Math.max(-0.35, k) * 1.25).toFixed(3)})`; if (el.lastChild.textContent !== txt) el.lastChild.textContent = txt; } }
    const pressed = () => { const P = input.pressed || {}; return !!(P.interact || P.confirm || P.jump || tap); }; let tap = false;
    function shoot(p) {
        const f = F(), l = me(); if (busy || !f || !l) return; busy = true; drop(p); p.shoot = true; const N = 2.1; let t = 0, hit = null, last = "", q = 0;
        const a = clearView(f.pos.x - O.x, f.pos.z - O.z, Math.atan2(p.x + O.x - f.pos.x, p.z + O.z - f.pos.z), ctx.camera.aspect < 1 ? 5 : 3.8), from = new THREE.Vector3(), look = new THREE.Vector3(), down = e => { if (!ctx.paused && !(e.target && e.target.closest && e.target.closest("button"))) tap = true; }; window.addEventListener("pointerdown", down);
        const end = () => { window.removeEventListener("pointerdown", down); ui(false); p.shoot = false; busy = false; };
        const ok = ctx.foot.script({
            noPickups: true,
            update(dt) {
                t += dt; const left = N - t; l.obj.rotation.y += Math.atan2(Math.sin(a - l.obj.rotation.y), Math.cos(a - l.obj.rotation.y)) * Math.min(1, dt * 10); f.h = l.obj.rotation.y;
                if (hit == null && t > 0.35 && pressed()) { hit = left; q = scoreOf(left); sfx.tick(1); }
                if (hit == null && left < -0.6) { hit = left; q = scoreOf(left); }
                l.update(dt, hit != null ? { cheer: true } : { wave: t < 0.7 }); tap = false;
                const n = left > 1.4 ? "3" : left > 0.7 ? "2" : left > 0.05 ? "1" : L.shout; if (n !== last) { last = n; if (hit == null) sfx.tick(n === L.shout ? 0 : 1); }
                ui(t < N + 0.5, hit != null ? hit / N : left / N, hit != null ? (q > 0.9 ? "★★★" : q > 0.6 ? "★★" : "★") : n, hit != null);
                if (hit != null && t > N && !p.flash) { p.flash = true; H.flash(); sfx.shutter(); }
                if (hit != null && t > N + 0.75) { end(); p.flash = false; ST.n++; ST.score += q; at(p.x, 2.15, p.z, line(q > 0.9 ? L.great : q > 0.6 ? L.good : L.poor), 2.4); sfx.coin(); return false; } return true;
            },
            camera(dt) { const tall = ctx.camera.aspect < 1, d = tall ? 4.9 : 3.7, s = Math.sin(a), c2 = Math.cos(a); from.set(f.pos.x + s * d, 1.6, f.pos.z + c2 * d); look.set(f.pos.x, tall ? 1.6 : 1.45, f.pos.z); ctx.cam.cinematic(from, look, dt, 7, tall ? 56 : 46); return true; },
            abort: end,
        });
        if (!ok) end();
    }
    const nearT = () => { const f = F(); if (!ST.on || busy || !f || f.phase !== "walk") return null; let best = null, bd = JOB.reach; for (const p of ST.targets) { const d = Math.hypot(p.x + p.dx + O.x - f.pos.x, p.z + p.dz + O.z - f.pos.z); if (d < bd) { bd = d; best = p; } } return best; };
    const rms = ctx.foot && ctx.foot.addSpot ? [ctx.foot.addSpot({ r: 2.6, short: L.short, pos: () => (T.holy || ST.on || busy ? null : { x: RACK.x - 0.6 + O.x, z: RACK.z - 1.0 + O.z }), label: () => { const m = multNow(); return L.label(payOf(0, m), payOf(JOB.full, m)); }, act() { offer(); return true; } }),
        ctx.foot.addSpot({ r: JOB.reach, short: "POSE", first: true, pos() { const p = nearT(); return p ? { x: p.x + p.dx + O.x, z: p.z + p.dz + O.z } : null; }, label: "📸 STRIKE A POSE", act() { const p = nearT(); if (p) shoot(p); return true; } })] : [];
    const offs = [on("foot:end", () => { if (ST.on) stop("quit"); }), on("law:arrest", () => { if (ST.on) stop("quit"); })];

    return {
        tick(dt, _t, her) {
            const show = !!her && her.z > 150 && !T.holy; rack.visible = sign.visible = show; if (show) CROWD.extra.push({ id: 9400, x: RACK.x - 1.75, z: RACK.z - 0.2, y: 0.06, h: RACK.h + Math.sin(secs() * 0.4) * 0.5, a: { armR: -0.9 + Math.sin(secs() * 1.7) * 0.25, elbowR: 1.2, armL: -0.3, elbowL: 0.5, bodyX: 0.03 } });
            for (const s of pins) s.visible = false; if (!ST.on) return;
            const f = F(); if (!f || !her || her.z < 170 || T.holy) return stop("quit");
            if (!busy && !ctx.dialogOpen) ST.t -= dt; voice -= dt; muse -= dt; if (muse < 0) { muse = 30; mine(line(L.lulu)); }
            const l = me(), body = l && l.limbs && l.limbs.Body; if (ring && body && ring.parent !== body) body.add(ring);
            while (ST.targets.length < JOB.call) { const n = ST.targets.length; another(her); if (ST.targets.length === n) break; }
            const t = secs(); ST.targets.forEach((p, i) => { const s = pins[i]; if (!s) return; s.visible = true; s.position.set(p.x + p.dx, 2.6 + Math.sin(t * 3 + i) * 0.08, p.z + p.dz); });
            // the original: he goes for the one farthest from her
            const B = HUST.list.find(h => h.id === "bagel"); if (B && !busy) { if (B.mode === "rival") { const p = B.goal; if (!p || !p.call) B.mode = "home"; else if (Math.hypot(B.x - p.x, B.z - p.z) < 1.5) { B.t2 = (B.t2 || 0) + dt; B.hot = true; if (B.t2 > 2.4) { drop(p); B.hot = false; B.mode = "home"; B.t2 = 0; at(B.x, 2.35, B.z, L.stole, 2.4); rivalT = JOB.rival; } } } else if ((rivalT -= dt) < 0 && ST.targets.length && B.mode === "beat") { const p = ST.targets.slice().sort((a, b) => Math.hypot(b.x - her.x, b.z - her.z) - Math.hypot(a.x - her.x, a.z - her.z))[0]; B.goal = p; B.mode = "rival"; B.t2 = 0; at(B.x, 2.35, B.z, line(L.rival), 2.8, "angry"); } }
            chip(c, "tsqcorner", "🥯", `<b>${ST.n}</b> 📸 · ${Math.max(0, Math.ceil(ST.t))} s`);
            if (ST.t <= 0 && !busy) stop();
        },
        dispose() { if (ST.on) stop("quit"); for (const r of rms) r(); for (const o of offs) o(); wear(false); if (el) { el.remove(); fr.remove(); el = fr = null; } for (const m of own) { m.geometry.dispose(); m.removeFromParent(); } mat.dispose(); sm.dispose(); tex.dispose(); pm.dispose(); pt.dispose(); pin.removeFromParent(); anchor.removeFromParent(); chip(c, "tsqcorner", "🥯", null); },
    };
});
on("boot", () => { if (ctx.houseitems && ctx.houseitems.addWorn) ctx.houseitems.addWorn("tsq_bagel", bagelRing); });
export const CORNER_ST = ST;
