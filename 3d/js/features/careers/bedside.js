// features/careers/bedside.js — 🛏️ THE ER BEDSIDE (stage 1b, ci/careers-world; the plan §6.4 + §13: "the ER bedside, the
// bandage timing"). The nurse's shift can have a call INSIDE the hospital (the `bedside` call, `at: "home"`: the beacon is
// the front door, engine.js lets the room run it) and her licence test is the same bed (the row's `examPlay: "bedside"`):
//   • BED FOUR in the triage bay: a patient lying on the gurney (seeded per call from the role's `bedside.patients`), his
//     CHART hung at the foot (drawn: the bed, his name, why he's here, the ONE line that matters in red);
//   • ✋ at the bed: she steps up, he says hello, she READS THE CHART (the drawn sheet comes up beside the dialogue) and he
//     asks his question — the right answer is on the chart (picked lines; the chart is the clue);
//   • THE BANDAGE: three wraps on a drawn ring — a needle sweeps, ✋ (or a tap on the ring) on the green arc = a snug wrap;
//     each good wrap puts a white band on his ankle / hand, a bad one flaps;
//   • the result: the chart pick + the wraps → well / okay / bad (the engine pays from it); he thanks her or doesn't.
// Cartoon, mild, nothing graphic (a bulb, a latke, a cat). Her own business: friends in the room see her at the bed (her
// pose + position, as every room) — nothing new is sent.
import * as THREE from "three";
import { ctx, on, css } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { canvasPlane } from "../interiors/fx.js";
import { ui } from "../../core/uisfx.js";
import * as H from "../../hud.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, K, EXAMS, live, now, pushResult } from "./engine.js";
import { deskDebug } from "./desks.js";

export const BS = { rec: null, chart: null, pat: null, done: false, ring: null, force: {}, stats: { staged: 0, played: 0, wraps: 0, good: 0, exams: 0 } };
// (the triage bay: the model's gurney along the right wall, its pillow toward the back; she stands on the open side)
const BED = { x: 7.3, z: -0.2, y: 0.93, feet: 0.72, stand: { x: 6.5, z: 0.95 }, chart: { x: 7.3, y: 0.78, z: 0.9 } };
const nurse = () => ROLES.nurse;
const curCall = () => { const sh = live() ? S().shift : null, c = sh && sh.calls[sh.i]; return sh && sh.role === "nurse" && c && c.id === "bedside" && !sh.back ? { sh, c } : null; };
const patientFor = id => nurse().bedside.patients.find(p => p.id === id) || nurse().bedside.patients[0];
const patientOf = c => { const L = nurse().bedside.patients; return L[Math.floor(R.rng((c.pick ^ 0x3c6ef372) >>> 0)() * L.length)]; };

// ── the chart (one canvas: the texture at the bed's foot AND the sheet that comes up beside the dialogue) ──
function drawChart(g, W, Hh, pat) {
    g.fillStyle = "#6D4C41"; g.fillRect(0, 0, W, Hh);                                 // (the clipboard)
    g.fillStyle = "#FFFDF5"; g.fillRect(W * 0.07, Hh * 0.09, W * 0.86, Hh * 0.87);
    g.fillStyle = "#B0BEC5"; g.fillRect(W * 0.36, Hh * 0.02, W * 0.28, Hh * 0.07);     // (the clip)
    g.fillStyle = "#00897B"; g.fillRect(W * 0.07, Hh * 0.09, W * 0.86, Hh * 0.1);
    g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `bold ${Math.round(Hh * 0.06)}px system-ui, sans-serif`; g.fillText("BED 4", W / 2, Hh * 0.14);
    g.textAlign = "left"; g.fillStyle = "#263238";
    g.font = `bold ${Math.round(Hh * 0.058)}px system-ui, sans-serif`; g.fillText(pat.name, W * 0.12, Hh * 0.27);
    g.font = `${Math.round(Hh * 0.042)}px system-ui, sans-serif`;
    wrap(g, pat.why, W * 0.12, Hh * 0.36, W * 0.76, Hh * 0.05);
    for (let k = 0; k < 3; k++) { g.strokeStyle = "#CFD8DC"; g.beginPath(); g.moveTo(W * 0.12, Hh * (0.5 + k * 0.06)); g.lineTo(W * 0.88, Hh * (0.5 + k * 0.06)); g.stroke(); }
    // the line that matters: red, boxed
    g.strokeStyle = "#D32F2F"; g.lineWidth = Math.max(2, W * 0.01); g.strokeRect(W * 0.1, Hh * 0.7, W * 0.8, Hh * 0.13);
    g.fillStyle = "#D32F2F"; g.font = `bold ${Math.round(Hh * 0.05)}px system-ui, sans-serif`; g.textAlign = "center";
    fit(g, pat.key, W / 2, Hh * 0.765, W * 0.74);
    g.fillStyle = "#90A4AE"; g.font = `italic ${Math.round(Hh * 0.036)}px system-ui, sans-serif`; g.fillText("— Nurse Pessie", W * 0.68, Hh * 0.91);
}
function wrap(g, text, x, y, w, lh) { let line = "", yy = y; for (const word of String(text).split(" ")) { const t = line ? line + " " + word : word; if (g.measureText(t).width > w && line) { g.fillText(line, x, yy); line = word; yy += lh; } else line = t; } if (line) g.fillText(line, x, yy); }
function fit(g, text, x, y, w) { const m = g.measureText(text).width; if (m > w) { g.save(); g.translate(x, y); g.scale(w / m, 1); g.fillText(text, 0, 0); g.restore(); } else g.fillText(text, x, y); }

// ── staging: the patient on the gurney + the chart, when she walks in for a bed-four call (or her test) ──
function stage(rt, pat) {
    unstage(rt);
    const rec = rt.person("bed4", pat.cast, { x: BED.x, z: BED.feet, ry: 0 }, { name: pat.name, colors: pat.colors, pose: { lie: true }, faceLulu: false, collide: false, y: BED.y });
    const o = rec.p.obj;
    o.rotation.order = "YXZ"; o.rotation.x = -Math.PI / 2;           // (on his back, head on the pillow toward the back wall)
    rec.post = (p, dt) => { p.obj.rotation.x = -Math.PI / 2; if (p.limbs.Arm_L) p.limbs.Arm_L.rotation.z = 0.15; };
    const ch = canvasPlane(rt.set, 0.34, 0.46, (g, W, Hh) => drawChart(g, W, Hh, pat), { px: 256 });
    ch.mesh.position.set(BED.chart.x - 0.05, BED.chart.y, BED.chart.z);
    ch.mesh.rotation.set(-0.25, -Math.PI * 0.32, 0);                 // (hung on the foot rail, turned to the room)
    rt.add(ch.mesh);
    BS.rec = rec; BS.chart = ch; BS.pat = pat; BS.done = false; BS.bands = [];
    BS.stats.staged++;
    return rec;
}
function unstage(rt) {
    if (BS.chart && BS.chart.mesh) BS.chart.mesh.removeFromParent();
    if (BS.rec && rt && rt.people) { const i = rt.people.indexOf(BS.rec); if (i >= 0) rt.people.splice(i, 1); delete rt.byId.bed4; BS.rec.p.obj.removeFromParent(); }
    BS.rec = null; BS.chart = null; BS.pat = null;
}
on("interior:enter", e => { if (e && e.id === "hospital") callIn(); });
// (she clocks in at the desk and bed four is her first call: he is brought in now, not after she has gone out and come back)
on("careers:shift", e => { if (e && e.on && e.role === "nurse") callIn(); });
function callIn() {
    const rt = current(), cc = curCall();
    if (!rt || (rt.id || (rt.def && rt.def.id)) !== "hospital" || !rt.person || !cc || BS.rec) return;
    const pat = patientOf(cc.c);
    try { stage(rt, pat); } catch (er) { console.error("[careers] bedside", er); return; }
    BS.hot = rt.hot({ id: "bed4", x: BED.stand.x, z: BED.stand.z, r: 1.6, who: "bed4", label: () => `🛏️ Bed four · ${pat.name}`,
        enabled: () => !BS.done && !!curCall(),
        action: async rt2 => {
            const cc2 = curCall();
            if (!cc2 || BS.done) return;
            const q = await play(rt2, pat);
            if (q == null) return;
            BS.done = true;
            pushResult(q);
            K.tgt = null;
            const sh = S().shift;
            if (sh && sh.back) H.toast(`🩺 That's all the calls. Clock out at the reception.`, "", { key: "careers:radio" });
            else if (sh) H.toast(nurse().radio[sh.i % nurse().radio.length], "", { key: "careers:radio" });
        } });
}
on("interior:leave", () => { BS.rec = null; BS.chart = null; BS.pat = null; hideSheet(); hideRing(); });

// ── the play ──
/** Bed four, played: → "well" | "okay" | "bad" (null if the room closed under it). */
export async function play(rt, pat, o = {}) {
    if (!BS.rec) stage(rt, pat);
    const who = BS.rec, L = nurse().bedside.lines;
    BS.stats.played++;
    try { await rt.walkTo(BED.stand.x, BED.stand.z, 4); } catch (e) { /* */ }
    // (at the foot end, turned to his head on the pillow: the camera behind her sees his face, not her back over him)
    try { if (rt.lulu) rt.lulu.obj.rotation.y = Math.atan2(BED.x - BED.stand.x, (BED.feet - 1.6) - BED.stand.z); } catch (e) { /* */ }
    const opt = { person: who, emoji: "🛏️", color: nurse().color };
    if (!K.quiet) await rt.say(pat.name, pat.hello, opt);
    // the chart comes up beside the dialogue while he asks
    showSheet(pat);
    let pick = BS.force.pick != null ? pat.opts.findIndex(x => x.q === BS.force.pick) : -1;
    const order = pat.opts.map((_, k) => k);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    if (pick < 0) { const i = await rt.choose(pat.name, pat.ask, order.map(k => pat.opts[k].t), opt); if (i == null || i < 0) { hideSheet(); return null; } pick = order[i]; }
    hideSheet();
    const a = pat.opts[pick];
    try { if (rt.lulu && rt.lulu.act) rt.lulu.act(a.q === "well" ? "nod" : a.q === "bad" ? "shrug" : "write"); } catch (e) { /* */ }
    try { ui(a.q === "well" ? "reward" : a.q === "bad" ? "nope" : "pick"); } catch (e) { /* */ }
    if (!K.quiet) await rt.say(pat.name, a.say, opt);
    // the bandage: three wraps on the ring
    const good = await wraps(rt, pat);
    const q = a.q === "bad" || good === 0 ? "bad" : a.q === "well" && good >= 2 ? "well" : "okay";
    try { who.p.act && who.p.act(q === "well" ? "thanks" : q === "bad" ? "facepalm" : "nod"); } catch (e) { /* */ }
    if (!K.quiet) await rt.say(pat.name, L[q], opt);
    K.log.push({ ev: "bedside", pat: pat.id, chart: a.q, good, q, at: now() });
    return q;
}

// ── the bandage ring (a drawn SVG over the room: a track, the green arc, the needle; ✋ or a tap) ──
css("careersRing", `
#careersRing { position: fixed; left: 50%; bottom: calc(18% + env(safe-area-inset-bottom)); width: 132px; height: 132px; margin-left: -66px;
  z-index: 30; pointer-events: none; opacity: 0; transform: scale(.7); transition: opacity .22s ease, transform .22s ease; touch-action: none; }
#careersRing.on { opacity: 1; transform: scale(1); pointer-events: auto; }      /* (only while it's there: unseen, it went on eating taps in the middle of the screen after the shift) */
#careersRing.hit svg .trk { stroke: #66BB6A; } #careersRing.miss svg .trk { stroke: #EF5350; }
#careersRing .wr { position: absolute; left: 0; right: 0; bottom: -22px; text-align: center; font: 800 14px system-ui, sans-serif; color: #fff;
  text-shadow: 0 1px 3px rgba(0,0,0,.6); letter-spacing: .04em; }
@media (max-aspect-ratio: 1/1) { body.touch #careersRing { bottom: calc(25% + env(safe-area-inset-bottom)); } }      /* (over the walk stick: "WRAP 2 / 3" lay behind it) */
#careersSheet { position: fixed; right: max(14px, env(safe-area-inset-right)); top: 18%; width: 168px; z-index: 29; pointer-events: none;
  opacity: 0; transform: translateY(-12px) rotate(3deg); transition: opacity .25s ease, transform .25s ease; filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
#careersSheet.on { opacity: 1; transform: translateY(0) rotate(2deg); }
#careersSheet img { width: 100%; display: block; border-radius: 6px; }
@media (max-aspect-ratio: 1/1) { #careersSheet { width: 132px; top: 12%; } }
@media (max-height: 500px) and (min-aspect-ratio: 1/1) { #careersSheet { width: 124px; top: 70px; } }
`);
function showSheet(pat) {
    // (nothing tucked behind the sheet: a "first time here" toast or the pager's line waits it out)
    try { H.dropToast("earn:first"); H.dropToast("careers:radio"); } catch (e) { /* */ }
    let el = document.getElementById("careersSheet");
    if (!el) { el = document.createElement("div"); el.id = "careersSheet"; el.innerHTML = "<img alt=''>"; document.body.appendChild(el); }
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 346;
    drawChart(cv.getContext("2d"), 256, 346, pat);
    el.querySelector("img").src = cv.toDataURL();
    requestAnimationFrame(() => el.classList.add("on"));
}
function hideSheet() { const el = document.getElementById("careersSheet"); if (el) el.classList.remove("on"); }
function ringEl() {
    let el = document.getElementById("careersRing");
    if (!el) {
        el = document.createElement("div"); el.id = "careersRing";
        el.innerHTML = `<svg viewBox="-60 -60 120 120" width="132" height="132"><circle r="54" fill="rgba(20,30,40,.55)"/><circle class="trk" r="44" fill="none" stroke="#ECEFF1" stroke-width="12"/>
<path class="arc" fill="none" stroke="#43A047" stroke-width="12" stroke-linecap="round"/><g class="ndl"><line x1="0" y1="0" x2="0" y2="-50" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/><circle r="7" fill="#FFFFFF"/></g>
<path d="M-14 6 q14 -18 28 0 q-14 18 -28 0z" fill="#FFFFFF" opacity=".9"/></svg><div class="wr"></div>`;
        document.body.appendChild(el);
        el.addEventListener("pointerdown", e => { e.preventDefault(); if (BS.ring) BS.ring.tap = true; });
    }
    return el;
}
function hideRing() { const el = document.getElementById("careersRing"); if (el) el.classList.remove("on", "hit", "miss"); BS.ring = null; }
const arcPath = (a0, a1) => { const p = a => [Math.sin(a) * 44, -Math.cos(a) * 44]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A44 44 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
const WRAP = { n: 3, speed: 4.6, arc: 0.85, slack: 0.12, turns: 2.2 };
function wraps(rt, pat) {
    const el = ringEl(), L = nurse().bedside.lines;
    let good = 0, k = 0;
    const R0 = { a: 0, at: 0, t: 0, flash: 0, tap: false, wait: 0 };
    const next = () => { R0.at = 0.6 + Math.random() * (Math.PI * 2 - 1.8); R0.a = 0; R0.t = 0; el.querySelector(".arc").setAttribute("d", arcPath(R0.at, R0.at + WRAP.arc)); el.querySelector(".wr").textContent = `WRAP ${k + 1} / ${WRAP.n}`; };
    BS.ring = R0;
    next();
    requestAnimationFrame(() => el.classList.add("on"));
    return rt.runMode({
        update(rt2, dt, P) {
            if (R0.wait > 0) { if ((R0.wait -= dt) <= 0) { el.classList.remove("hit", "miss"); if (k >= WRAP.n) return true; next(); } return false; }
            R0.a = (R0.a + dt * WRAP.speed) % (Math.PI * 2); R0.t += dt * WRAP.speed;
            el.querySelector(".ndl").setAttribute("transform", `rotate(${(R0.a * 180 / Math.PI).toFixed(1)})`);
            // (tests: BS.force.wraps = n good of the three — pressed the moment the needle is in / out of the arc)
            const inArc = R0.a >= R0.at - WRAP.slack && R0.a <= R0.at + WRAP.arc + WRAP.slack;
            let press = (P && P.interact) || R0.tap;
            if (BS.force.wraps != null) press = k < BS.force.wraps ? inArc && R0.a > R0.at + 0.2 : R0.a > R0.at + WRAP.arc + 0.6 || R0.a < R0.at - 0.6;
            R0.tap = false;
            const timeout = R0.t > Math.PI * 2 * WRAP.turns;
            if (!press && !timeout) return false;
            const hit = press && inArc;
            k++; BS.stats.wraps++;
            if (hit) { good++; BS.stats.good++; band(k); }
            el.classList.add(hit ? "hit" : "miss");
            try { ui(hit ? "reward" : "nope"); } catch (e) { /* */ }
            try { if (BS.rec) rt2.bubble(hit ? L.wrapGood[(k - 1) % 3] : L.wrapBad[(k - 1) % 3], BS.rec.p.obj, 1.4, { yOff: 0.6, size: 0.5 }); } catch (e) { /* */ }
            try { if (rt2.lulu && rt2.lulu.act) rt2.lulu.act("reach", 0.4); } catch (e) { /* */ }
            R0.wait = 0.55;
            return false;
        },
        stop() { hideRing(); },
    }).then(() => good);
}
// a white band on his ankle / hand for each good wrap
const BAND = new THREE.CylinderGeometry(0.068, 0.068, 0.05, 14), BAND_M = new THREE.MeshStandardMaterial({ color: "#FAFAFA", roughness: 0.9 });
function band(k) {
    const rec = BS.rec, limb = rec && rec.p.limbs && rec.p.limbs[BS.pat.limb];
    if (!limb) return;
    const m = new THREE.Mesh(BAND, BAND_M);
    m.name = "CareerBandage";
    m.position.set(0, -0.36 - (k - 1) * 0.045, 0.01);
    limb.add(m);
    BS.bands.push(m);
}

// ── her licence test: the same bed, Nurse Pessie watching (desks.js asks EXAMS.bedside after the fee) ──
EXAMS.bedside = {
    async book(rt, r, o) {
        const s = S(), pat = patientFor(r.bedside.exam);
        BS.stats.exams++;
        if (!K.quiet) await rt.say(`📝 ${r.examName}`, r.examLines.bedside, o && o.person ? { person: o.person, emoji: r.icon, color: r.color } : { emoji: "📝", color: r.color });
        stage(rt, pat);
        const q = await play(rt, pat, { exam: true });
        const ok = q != null && q !== "bad";
        K.log.push({ ev: "exam", role: r.id, right: q === "well" ? 3 : q === "okay" ? 2 : 0, pass: ok, at: now(), bedside: true });
        if (!ok) { await rt.say(`📝 ${r.examName}`, r.examLines.fail, { emoji: "📝", color: r.color }); return false; }
        if (!K.quiet) await rt.say(`📝 ${r.examName}`, r.examLines.pass, { emoji: "🎓", color: r.color });
        s.exams[r.exam || r.id] = { at: now(), ready: now() + (r.licenceWait || 0) * 864e5 };
        return deskDebug.licence(rt, r, o, s.exams[r.exam || r.id]);
    },
};
export const bedsideDebug = { BS, BED, play, stage, unstage, patientOf, patientFor, curCall, WRAP };
