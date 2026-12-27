// features/railway/play.js — 🚂 AT THE LEVER. The table fills the picture. One thing to hold, two things to flip:
//   📱 hold GO, let go to stop · tap the left / right half of the table: its points      ⌨️ hold Space / ↑ · ← →      🎮 hold ✕ / R2 / stick up · ← →
// The light on the track is the way she'll go; the yellow mark runs ahead of the engine to where she'd stand if she let go now.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { input, glyph, rumble } from "../../input.js";
import { bindPointer, Nav } from "../arcade/controls.js";
import { tone } from "../interiors/fx.js";
import { friends } from "../together/where.js";
import { myRoom } from "../together/rooms.js";
import * as R from "./rules.js";
import { TOP, Heap, car } from "./index.js";
import { NAMES, RANK, SAY } from "./lines.js";

css("railway", `
#rwTop { position: fixed; left: 50%; top: calc(8px + env(safe-area-inset-top, 0px)); transform: translateX(-50%); z-index: 42; pointer-events: none; font-family: var(--font); background: #FFF8EE; color: #2B1B2E; border-radius: 14px; padding: 6px 16px 7px; text-align: center; box-shadow: 0 3px 0 rgba(43,27,46,.35); width: max-content; max-width: calc(100vw - 460px); }
#rwTop b { display: block; font-size: 16px; font-weight: 800; line-height: 1.2; white-space: nowrap; font-variant-numeric: tabular-nums; } #rwTop small { display: block; font-size: 14px; font-weight: 700; opacity: .82; line-height: 1.25; }
#rwGo { position: fixed; right: calc(22px + env(safe-area-inset-right, 0px)); bottom: calc(20px + env(safe-area-inset-bottom, 0px)); z-index: 42; width: 92px; height: 92px; border: 0; border-radius: 50%; background: #2EAF7D; color: #fff; font: 800 22px/1 var(--font); box-shadow: 0 5px 0 #1C7A56; touch-action: none; user-select: none; -webkit-user-select: none; } #rwGo small { display: block; font-size: 12px; font-weight: 700; margin-top: 4px; opacity: .95; }
#rwGo.on { transform: translateY(4px); box-shadow: 0 1px 0 #1C7A56; background: #38C98F; }
@media (max-aspect-ratio: 1/1) { #rwTop { top: calc(64px + env(safe-area-inset-top, 0px)); max-width: calc(100vw - 170px); } }
body.rw-play #tripLabel, body.rw-play #roomSign { visibility: hidden !important; } body.rw-play .int-meter { visibility: hidden; }
body.rw-play #stickZone, body.rw-play #footPad, body.rw-play #touch .pedals, body.rw-play .prompt, body.rw-play #prompt, body.rw-play #padHint, body.rw-play #touchExtra > button:not(#tx_intUp) { display: none !important; }
body.rw-play #touchExtra { bottom: auto !important; top: calc(64px + env(safe-area-inset-top, 0px)) !important; right: calc(10px + env(safe-area-inset-right, 0px)) !important; }
`);
export const PLAY = { now: null };
const pick = a => a[Math.floor(Math.random() * a.length)], Pty = () => (ctx.party && ctx.party.active ? ctx.party : null), clock = () => { try { return Pty() ? ctx.party.clock() : performance.now(); } catch (e) { return performance.now(); } };
const nameOf = u => { try { return ctx.party.displayName(u) || "a friend"; } catch (e) { return "a friend"; } };
const guest = P => !!P.house && P.house.V.mode === "guest", foe = P => { const V = P.house && P.house.V; if (!V || !guest(P)) return null; const i = k => (RANK.indexOf(k) + 9) % 9; return V.res.filter(r => !r.K.animal && r.kind !== "baby" && !r.sleep).sort((a, b) => i(a.kind) - i(b.kind))[0] || null; };
/** Friends at this table: [{ uid, seat, t0, w }] — d.x.rw = [table, seat 0 red / 1 blue, the day's start (party clock), …rules.wire] */
function others(id) {
    const Rm = myRoom(), Pt = Pty(), out = []; if (!Rm || !Pt || !Pt.peer) return out;
    for (const u of friends()) { const p = Pt.peer(u), x = p && p.x; if (!x || !Pt.fresh(p, 6000) || !Array.isArray(x.in) || x.in[0] !== Rm.id || String(x.in[1] || "") !== Rm.inst || !Array.isArray(x.rw) || x.rw[0] !== id || !Number.isFinite(x.rw[2])) continue; const w = x.rw.slice(3); if (R.wireOk(w)) out.push({ uid: u, seat: x.rw[1] ? 1 : 0, t0: x.rw[2], w }); }
    return out;
}
let sent = ""; const publish = w => { const Pt = Pty(); if (!Pt || !Pt.setX) { sent = ""; return; } const k = w ? JSON.stringify(w) : ""; if (k === sent) return; sent = k; try { Pt.setX("rw", w); } catch (e) { /* not connected */ } };
export function label(rt, P, S) { const O = others(P.id); return O.length > 1 ? "🚂 Watch the trains" : O.length ? `🚂 Drive the ${O[0].seat ? "red" : "blue"} train with ${nameOf(O[0].uid)}` : S.best ? `🚂 Drive the train (best day: ${S.best})` : "🚂 Drive the train"; }

const RED = ["#D32F2F", "#1E66C9"], SHAPES = ["▲", "■", "●", "★"];
/** The moving things of one table, kept with it: two trains of up to three coaches, the wooden people, the signs. */
function kit(rt, P) {
    if (P.kit) return P.kit; const set = P.set, own = rt.own.bind(rt), mat = set.userData.mat, K = P.kit = { tr: [], hats: null, body: null, signs: [] };
    for (const c of [0, 1]) { const e = c ? new THREE.Mesh(own(car(true, RED[1])), mat) : set.userData.train[0], g0 = c ? own(car(false, RED[1])) : set.userData.train[1].geometry, L = [e]; for (let i = 0; i < 3; i++) { const m = !c && !i ? set.userData.train[1] : new THREE.Mesh(g0, mat); L.push(m); } L.forEach(m => { m.castShadow = true; if (!m.parent) set.add(m); }); if (c) L.forEach(m => (m.visible = false)); else L.slice(2).forEach(m => (m.visible = false)); K.tr.push(L); }
    const b = new Heap().cyl(0.009, 0.013, 0.034, "#FFFFFF", 0, 0.017, 0).add(new THREE.SphereGeometry(0.0105, 10, 8), "#FFE0C2", 0, 0.043, 0), ht = new THREE.CylinderGeometry(0.0085, 0.0135, 0.014, 10).translate(0, 0.055, 0);
    K.body = new THREE.InstancedMesh(own(b.geo()), mat, 12); K.hats = new THREE.InstancedMesh(own(ht), own(new THREE.MeshStandardMaterial({ roughness: 0.6 })), 12); for (const m of [K.body, K.hats]) { m.frustumCulled = false; m.count = 0; for (let i = 0; i < 12; i++) m.setColorAt(i, new THREE.Color("#fff")); set.add(m); }
    return K;
}
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), One = new THREE.Vector3(1, 1, 1), M4 = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), X1 = new THREE.Vector3(1, 0, 0), Q2 = new THREE.Quaternion(), COL = R.COLORS.map(c => new THREE.Color(c)), LOOK = ["#C9A27E", "#90A4AE", "#B39DDB", "#EFBF8E", "#A5C8A1"].map(c => new THREE.Color(c));
/** Put a train where it is. off: how far tipped over 0..1 */
function stand(L, T, tip = 0) { for (let k = 0; k < L.length; k++) { const m = L[k]; m.visible = k <= T.cars; if (!m.visible) continue; const [e, s] = T.spot(k), [x, z, dx, dz] = R.at(e, s), side = e < 2 ? -1 : 1, o = tip * (0.02 + 0.012 * k) * (R.WAYS[e].tight(s) ? 1 : 0.7); m.position.set(x - side * dz * -o, TOP + 0.002 + tip * 0.016, z + side * dx * -o); Q.setFromAxisAngle(Y, Math.atan2(-dz, dx) + tip * (k % 2 ? 0.35 : -0.25)); m.quaternion.copy(Q).multiply(Q2.setFromAxisAngle(X1, tip * 1.35 * (k % 2 ? 1 : -1) + (k ? 0 : 0))); } }
function people(K, D, trains, t) {
    let n = 0; const put = (x, y, z, to, look) => { if (n >= 12) return; M4.compose(V.set(x, y, z), Q.identity(), One); K.body.setMatrixAt(n, M4); K.hats.setMatrixAt(n, M4); K.body.setColorAt(n, LOOK[look % 5]); K.hats.setColorAt(n, COL[to]); n++; };
    if (D) for (let i = 0; i < 4; i++) { const w = D.wait[i]; if (w) { const a = w.t > 28 ? 0.012 : 0.004; put(0.03 + (w.id % 3) * 0.02, TOP + 0.009 + Math.abs(Math.sin(t * (w.t > 28 ? 9 : 3) + i)) * a, [-0.268, -0.045, 0.045, 0.268][i], w.to, w.look); } }
    for (const T of trains) T.on.forEach((w, i) => { if (T.off > 0) return; const [e, s] = T.spot(i + 1), [x, z] = R.at(e, s); put(x, TOP + 0.05, z, w.to, w.look | 0); });
    for (const m of [K.body, K.hats]) { m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
}
/** Not at the lever: a friend's train is seen going round. */
export function watch(rt, L) { if (PLAY.now) return; publish(null); const now = performance.now(); for (const P of L) { const O = others(P.id); if (!O.length && !P.gh) continue; const dt = Math.min(0.1, (now - (P.gt || now)) / 1000), K = kit(rt, P), G = P.gh || (P.gh = [null, null]); P.gt = now; for (const c of [0, 1]) { const o = O.find(o => o.seat === c); if (!o) { if (G[c]) { G[c] = null; if (c) K.tr[1].forEach(m => (m.visible = false)); } continue; } const g = G[c] || (G[c] = new R.Ghost()), k = JSON.stringify(o.w); if (k !== g.k) { g.k = k; g.hear(o.w); } g.step(dt); stand(K.tr[c], g.T, g.off ? 1 : 0); } people(K, null, G.filter(Boolean).map(g => g.T), 0); if (!O.length) P.gh = null; } }

export async function drive(rt, P, S) {
    if (PLAY.now || rt.mode || rt.disposed) return; const O0 = others(P.id); if (O0.length > 1) return rt.bubble("Both trains are taken.", rt.lulu.obj, 2.2);
    const K = kit(rt, P), set = P.set, him = foe(P), own = rt.own.bind(rt), seat = O0.length ? 1 - O0[0].seat : 0, el = document.createElement("div"), go = document.createElement("button"); el.id = "rwTop"; el.innerHTML = "<b></b><small></small>"; go.id = "rwGo"; go.type = "button";
    const X = PLAY.now = { rt, P, D: null, seat, vs: null, gh: null, hold: false, line: "", lineT: 0, t: 0, t0: 0, chug: 0, endT: 0, lost: 0, tip: 0, tip2: 0, first: false };
    // the light on the way ahead, the yellow mark, the line at the platform, the signs
    const grp = new THREE.Group(), glow = (h, c, o) => { const m = new THREE.Mesh(own(h.geo()), own(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false }))); m.renderOrder = 2; grp.add(m); return m; }, y = TOP + 0.0035;
    const ways = R.WAYS.map((W, e) => glow(new Heap().band(e, 0, 0.074, y, "#fff", 0, W.len / 2 - 0.17), "#FFF176", 0.62)), plate = (c, w, d) => { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2)), own(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false }))); m.renderOrder = 3; grp.add(m); return m; }, coast = plate("#FFC107", 0.016, 0.085), mark = plate("#FFFFFF", 0.01, 0.085);
    const sign = i => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d"); g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(48, 48, 38, 0, 7); g.fillStyle = R.COLORS[i]; g.fill(); g.fillStyle = "#fff"; g.font = "900 50px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(SHAPES[i], 48, i === 2 ? 50 : 52); const x = own(new THREE.CanvasTexture(c)); x.colorSpace = THREE.SRGBColorSpace; return own(new THREE.SpriteMaterial({ map: x, depthTest: false, toneMapped: false })); }, SM = [0, 1, 2, 3].map(sign), sprite = (i, s) => { const m = new THREE.Sprite(SM[i]); m.scale.setScalar(s); m.renderOrder = 5; grp.add(m); return m; };
    const home = [0, 1, 2, 3].map(i => { const m = sprite(i, 0.062); m.position.set(-0.13, TOP + 0.045, [-0.268, -0.045, 0.045, 0.268][i]); return m; }), want = [0, 1, 2, 3].map(() => sprite(0, 0.058)), aboard = [0, 1, 2].map(() => sprite(0, 0.05)); set.add(grp);
    const say = (t, sec = 3) => { if (!t) return; X.line = t; X.lineT = sec; }, quip = (k, sec) => { if (him) say(`“${pick(SAY[k])}”`, sec); }, loud = () => { if (P.house && !guest(P) && P.house.bang) P.house.bang(); };
    const day = t0 => { X.D = new R.Day(Math.random, !X.vs); X.t0 = t0; const m = X.D.me; if (seat) { m.e = 0; m.s = 0.35; m.back = [3]; } X.D.t = Math.max(0, (clock() - t0) / 1000); X.endT = 0; X.line = ""; };
    if (O0.length) { X.vs = O0[0].uid; X.gh = new R.Ghost(); } day(O0.length && clock() - O0[0].t0 < (R.DAY - 15) * 1000 && O0[0].t0 <= clock() + 2000 ? O0[0].t0 : clock());
    const flip = j => { const D = X.D; if (D.over) return again(); D.me.pts[j] ^= 1; tone(620, 0.04, "square", 0.05); tone(D.me.pts[j] ? 460 : 820, 0.05, "square", 0.05, 0, 0.05); }, again = () => { if (X.endT > 1.4) { const o = X.vs && others(P.id).find(o => o.uid === X.vs); day(o && o.t0 > X.t0 ? o.t0 : clock()); } }, toot = () => { if (X.t - (X.tooted || -9) < 1) return; X.tooted = X.t; for (const [f, w] of [[660, 0], [830, 0], [660, 0.28], [830, 0.28]]) tone(f, w ? 0.4 : 0.18, "triangle", 0.07, 0, w); };
    X.flip = flip; X.again = again; const nav = new Nav(), o = rt.lulu.obj, tall = () => innerHeight > innerWidth, set3 = new THREE.Vector3(); let off = null; const hold = v => e => { e.preventDefault(); if (v && X.D.over) again(); X.hold = v; go.classList.toggle("on", v); if (v && go.setPointerCapture) try { go.setPointerCapture(e.pointerId); } catch (q) { /* a mouse that left */ } };
    go.addEventListener("pointerdown", hold(true)); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) go.addEventListener(k, hold(false)); go.addEventListener("contextmenu", e => e.preventDefault());
    const ray = new THREE.Raycaster(), pl = new THREE.Plane(), nd = new THREE.Vector2(), where = (x, yy) => { const r = document.getElementById("scene").getBoundingClientRect(); nd.set((x - r.left) / r.width * 2 - 1, 1 - (yy - r.top) / r.height * 2); ray.setFromCamera(nd, rt.set.camera); pl.setFromNormalAndCoplanarPoint(Y, set.localToWorld(set3.set(0, TOP, 0))); return ray.ray.intersectPlane(pl, V) ? set.worldToLocal(V) : null; };
    const news = x => {
        const D = X.D, m = D.me; if (x.k === "stop") { if (!x.off.length && !x.on) { if (x.full) { say(him ? `“${SAY.full[0]}”` : "No seat left", 2); tone(240, 0.12, "sine", 0.05); } return; } x.off.forEach((_, i) => { tone(660, 0.09, "triangle", 0.08, 0, i * 0.12); tone(990, 0.12, "triangle", 0.07, 0, 0.09 + i * 0.12); }); if (x.on) tone(520, 0.06, "triangle", 0.06, 700, 0.05 + x.off.length * 0.12); if (x.sweet) { tone(1320, 0.16, "sine", 0.06, 0, 0.2); tone(1760, 0.2, "sine", 0.05, 0, 0.28); } if (x.off.length && !X.first) { X.first = true; quip("first"); } else if (x.sweet) { if (him && Math.random() < 0.35) quip("perfect", 2); else say("Right on the mark! 🎯", 1.6); } else if (x.on) say(`To ${R.NAMES[x.on.to]} ${SHAPES[x.on.to]}`, 2.4); return; }
        if (x.k === "off" || x.k === "bump") { tone(160, 0.25, "sawtooth", 0.07, 60); for (let i = 0; i < 4; i++) tone(1500 - i * 210, 0.04, "square", 0.04, 0, 0.05 + i * 0.07); if (him) quip(x.k, 3); else say(x.k === "off" ? "Too fast for the corner" : "Two trains, one track", 3); rumble(0.5, 0.4, 160); loud(); if (him) him.p.act("facepalm"); }
        else if (x.k === "up") { tone(420, 0.06, "triangle", 0.08, 620); } else if (x.k === "join") tone(300, 0.03, "square", 0.03); else if (x.k === "new") tone(1180, 0.05, "sine", 0.03); else if (x.k === "left") quip("left"); else if (x.k === "car") { say(him ? `“${pick(SAY.car)}”` : "One more coach!", 3); tone(700, 0.05, "square", 0.05); } else if (x.k === "noon") { say(him ? `“${pick(SAY.noon)}”` : "Noon: the blue train comes out", 3.4); tone(830, 0.3, "triangle", 0.05); }
        else if (x.k === "over") { const w = D.n > S.best; S.n += D.n; S.days++; S.perfect += D.perfect; if (w) S.best = D.n; saveSoon(); X.won = w; X.hold = false; const q = SAY.end.find(q => D.n >= q[0]); X.line = him ? `“${q[1]}”` : D.n ? `${D.perfect} stops right on the mark` : "Nobody got home today"; X.lineT = 99; [523, 659, 784, 1047].slice(0, D.n ? 4 : 2).forEach((f, i) => tone(f, 0.18, "triangle", 0.07, 0, i * 0.12)); if (him) him.p.act(D.n > 7 ? "clap" : "shrug"); emit("railway:over", { n: D.n, perfect: D.perfect, falls: D.falls, two: !!X.vs }); }
    };
    await rt.runMode({
        up: "LEAVE IT", finger: true,
        start() {
            document.body.append(el, go); document.body.classList.add("rw-play"); rt.vel.set(0, 0, 0); rt.luluPose = {}; rt.fadePeople(0, true); rt.clearFades(); P.gh = null; say(him && !O0.length ? `“${pick(SAY.hi)}”` : X.vs ? `You have the ${seat ? "blue" : "red"} one` : "Each one goes to their sign", 4); toot(); loud();
            off = bindPointer({ active: () => PLAY.now === X, down: e => { const p = where(e.clientX, e.clientY); if (p) flip(p.x < 0 ? 0 : 1); } });
            const c0 = new THREE.Vector3(), l0 = new THREE.Vector3(); rt.camFn = (r, dt, snap) => {
                const c = r.set.camera, t = tall(), a = snap ? 1 : 1 - Math.exp(-dt * 4), asp = innerWidth / innerHeight, fov = t ? 58 : 44, tn = Math.tan(fov * Math.PI / 360); if (Math.abs(c.fov - fov) > 0.05) { c.fov = fov; c.updateProjectionMatrix(); }
                // (upright she stands at the table's end: its long side goes up the glass)
                if (t) { const d = Math.max(0.94 / 2 / tn / asp, 1.72 / 2 / tn); set.localToWorld(c0.set(-0.36 * d, TOP + d * 0.93, 0)); set.localToWorld(l0.set(0.03, TOP, 0)); } else { const d = Math.max(1.0 / 2 / tn * 1.12, 1.62 / 2 / tn / asp); set.localToWorld(c0.set(0, TOP + d * 0.88, d * 0.48)); set.localToWorld(l0.set(0, TOP, -0.03)); }
                c.position.lerp(c0, a); r.camLook.lerp(l0, a); c.lookAt(r.camLook); return true; };
        },
        update(r, dt, Pr) {
            if (r.disposed || ctx.dialogOpen || Pr.back || (P.house && P.house.V.catching)) return true; const D = X.D, m = D.me; X.t += dt; o.visible = false; for (const b of rt.bubbles.list) b.t = Math.min(b.t, 0.1);
            const n = nav.step(dt, Pr); if (n.edge && n.dx) flip(n.dx < 0 ? 0 : 1); if (D.over && (Pr.interact || Pr.confirm || Pr.jump)) again(); if (n.edge && n.dy > 0 && !D.over) toot();
            X.go = !D.over && (X.hold || X.auto || input.interactHeld || input.jumpHeld || input.handbrake || input.throttle > 0.3 || input.moveY < -0.5);
            // a friend at the other lever
            if (Pty()) { const O = others(P.id), q = O.find(q => q.seat !== seat); if (q) { if (X.vs !== q.uid) { X.vs = q.uid; X.gh = new R.Ghost(); say(`${nameOf(q.uid)} has the ${seat ? "red" : "blue"} one`, 3); if (q.t0 < X.t0 && !D.over) { /* theirs began before mine: one day for both */ D.t += (X.t0 - q.t0) / 1000; X.t0 = q.t0; } } X.lost = 0; const k = JSON.stringify(q.w); if (k !== X.gh.k) { X.gh.k = k; X.gh.hear(q.w); } if (D.over && q.t0 > X.t0 + 1000 && X.endT > 0.6) day(q.t0); } else if (X.vs && (X.lost += dt) > 2.5) { X.vs = null; X.gh = null; X.D.other = null; X.D.solo = true; X.lost = 0; } }
            const D2 = X.D; if (X.gh) { D2.solo = false; D2.other = X.gh.T; D2.other.off = X.gh.off || !X.gh.seen ? 1 : 0; }
            for (let left = Math.min(0.1, dt); left > 1e-4; left -= 1 / 60) { const q = Math.min(1 / 60, left); if (X.gh) X.gh.step(q); for (const x of D2.step(q, X.go)) news(x); } if (D2.over) X.endT += dt;
            const T = D2.me; X.chug += T.v * dt; if (X.chug > 0.055) { X.chug = 0; X.beat = (X.beat | 0) + 1; tone(X.beat % 4 ? 105 : 140, 0.035, "square", 0.018 + 0.02 * T.v); if (X.beat % 2 && T.v > 0.15) steam(r, T); }
            X.tip = T.off > 0 ? Math.min(1, X.tip + dt * 7, T.off * 2.5) : 0; const A = X.gh ? X.gh.T : D2.other, ao = A && A.off > 0; X.tip2 = ao ? Math.min(1, X.tip2 + dt * 7) : 0; stand(K.tr[seat], T, X.tip || T.lean * 0.14); K.tr[seat].forEach(m => { if (T.lean > 0.3 && !T.off) m.position.y += Math.sin(X.t * 60) * 0.0015; }); if (A) stand(K.tr[1 - seat], A, X.tip2); else K.tr[1 - seat].forEach(q => (q.visible = false));
            people(K, D2, A ? [T, A] : [T], X.t); draw(D2, T); X.lineT -= dt; if (X.lineT <= 0) X.line = "";
            if (Pty() && (X.pubT = (X.pubT || 0) - dt) <= 0) { X.pubT = 0.14; publish([P.id, seat, Math.round(X.t0), ...R.wire(T, D2.n)]); }
            return false;
        },
        stop() { over(); },
    });
    function steam(r, T) { const [e, s] = T.spot(0), [x, z, dx, dz] = R.at(e, s); set.localToWorld(V.set(x + dx * 0.03, TOP + 0.1, z + dz * 0.03)); r.particles.emit(V.x, V.y, V.z, (Math.random() - 0.5) * 0.05, 0.12, (Math.random() - 0.5) * 0.05, 0.02, 0.7, [0.95, 0.95, 0.97]); }
    function draw(D, T) {
        const nx = R.nextWay(T.e, T.pts), nn = R.nextWay(nx, T.pts); ways.forEach((w, e) => { w.visible = !D.over && (e === nx || e === nn); w.material.opacity = e === nx ? 0.7 : 0.4; w.material.color.set(e === 1 || e === 2 ? "#FFB74D" : "#FFF176"); });
        // where she'd stand, and where to stand
        let e = T.e, s = T.s + T.coast(); if (s > R.WAYS[e].len) { s -= R.WAYS[e].len; e = nx; } const [cx, cz, cdx, cdz] = R.at(e, s); coast.visible = !D.over && !T.off && T.v > 0.03; coast.position.set(cx, TOP + 0.009, cz); coast.rotation.y = Math.atan2(-cdz, cdx); const g = T.served || T.s > T.mid + 0.14 ? nx : T.e, [mx, mz, mdx, mdz] = R.at(g, R.WAYS[g].len / 2 + 0.05 + T.cars * R.CAR / 2), near = e === g && Math.abs(s - T.mid) < 0.022; mark.visible = !D.over; mark.position.set(mx, TOP + 0.008, mz); mark.rotation.y = Math.atan2(-mdz, mdx); coast.material.color.set(near ? "#00E676" : "#FFC107");
        const up = tall(), lift = (sp, x, yy, z, k = 0) => sp.position.set(x + (up ? k : 0), yy, z - (up ? 0 : k)); D.wait.forEach((w, i) => { const q = want[i]; q.visible = !!w && !D.over; if (w) { q.material = SM[w.to]; const late = w.t > 28, k = late ? 1 + Math.sin(X.t * 10) * 0.12 : 1; q.scale.setScalar(0.058 * k); lift(q, 0.03 + (w.id % 3) * 0.02, TOP + 0.1, [-0.268, -0.045, 0.045, 0.268][i], 0.01); } });
        aboard.forEach((q, i) => { const w = T.on[i]; q.visible = !!w && !T.off; if (w) { q.material = SM[w.to]; const [f, t] = T.spot(i + 1), [x, z] = R.at(f, t); lift(q, x, TOP + 0.115, z, 0.01); } });
        const Aon = X.gh ? X.gh.n : 0, top = D.over ? `${D.n + Aon} home${X.vs ? ` · you ${D.n}` : X.won ? " · best day yet!" : ` · best ${S.best}`}` : `${D.clock()} · ${D.n} home${X.vs ? ` · ${nameOf(X.vs)} ${Aon}` : ""}`, pad = input.device === "gamepad", tch = input.device === "touch", go1 = pad ? glyph("interact") : tch ? "" : "Space";
        const hint = D.over ? (X.endT > 1.4 && Math.floor(X.endT / 3) % 2 ? (tch ? "GO: another day" : `${go1}: another day`) : X.line) : X.line || (X.t < 14 && !S.days ? (X.t < 9 ? (tch ? "Hold GO. Let go in time to stop" : `Hold ${go1}. Let go in time to stop`) : tch ? "Tap an end: the points turn" : "◀ ▶ turn the points") : "Each one goes to their sign"), k = top + "|" + hint; if (k !== X.key) { X.key = k; el.firstChild.textContent = top; el.lastChild.innerHTML = hint; } const gk = go1 + D.over; if (gk !== X.gk) { X.gk = gk; go.innerHTML = D.over ? "AGAIN" : `GO${go1 ? `<small>${go1}</small>` : ""}`; }
    }
    function over() {
        if (X.off) return; X.off = true; if (off) off(); PLAY.now = null; el.remove(); go.remove(); document.body.classList.remove("rw-play"); publish(null); if (rt.disposed) return; o.visible = true; grp.removeFromParent(); rt.camFn = null; rt.luluPose = {}; X.D.me.off = 0; stand(K.tr[seat], X.D.me); if (seat) K.tr[1].forEach(m => (m.visible = false)); else K.tr[1].forEach(m => (m.visible = false)); K.body.count = K.hats.count = 0;
        if (!K.tr[0][0].visible) K.tr[0].forEach((m, i) => (m.visible = i < 2)); if (X.D.n && him && guest(P)) rt.bubble(X.D.over ? pick(["Come back. There's always a train.", "Tomorrow, the night train."]) : "You're leaving? In the middle of a DAY?", him.p.obj, 3);
    }
    rt.onGone(over); over();
}
export { R as rules };
