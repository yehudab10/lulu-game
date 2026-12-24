// features/law/window.js — 🪟 THE MOMENT AT HER WINDOW (ci/seenplay): she picked how to play it (bust.js › BUST_TACTICS); now she DOES it. The thing is
// in her hand out of the window — the rugelach, the folded bill, Bubbe's picture, a tissue — and he is writing. Now and then he stops
// and looks at her: ✋ / a tap then = the right moment; while he writes = "In a minute." Doing nothing till the ticket's full = she keeps it to herself
// (and comes clean: a $20 he never saw is no bribe). WINDOW's two factors average to the tactic's own odds; no roll is made here.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { glyph, rumble } from "../../input.js";
import * as X from "./sfx.js";
import * as UI from "./ui.js";
import { WINDOW } from "./data.js";

export const PLAY = { on: null, force: null, last: null };        // (tests: force = "good" | "bad" | "kept" → decided at once)
const any = a => a[Math.floor(Math.random() * a.length)], _v = new THREE.Vector3(), _w = new THREE.Vector3(), ease = u => u * u * (3 - 2 * u);

function thing(id) {
    const g = new THREE.Group(), own = [], M = (geo, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8 }, o)); own.push(geo, m); const q = new THREE.Mesh(geo, m); g.add(q); return q; };
    const card = (w, h, draw) => { const c = document.createElement("canvas"); c.width = 128; c.height = Math.round(128 * h / w); const k = c.getContext("2d"); draw(k, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; own.push(t); return M(new THREE.BoxGeometry(w, h, 0.012), { map: t }); };
    const txt = (k, s, x, y, px, col) => { k.fillStyle = col; k.font = `bold ${px}px Fredoka, Arial, sans-serif`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(s, x, y); };
    if (id === "snack") {       // a paper bag with two rugelach looking out of it
        M(new THREE.BoxGeometry(0.2, 0.2, 0.12), { color: "#C79A64" });
        for (const s of [-1, 1]) { const r = M(new THREE.CapsuleGeometry(0.035, 0.07, 4, 8), { color: "#A9682F" }); r.position.set(s * 0.045, 0.12, 0); r.rotation.z = Math.PI / 2 + s * 0.4; }
    } else if (id === "bribe") card(0.2, 0.1, (k, w, h) => { k.fillStyle = "#8FC79A"; k.fillRect(0, 0, w, h); k.strokeStyle = "#2E7D32"; k.lineWidth = 5; k.strokeRect(6, 6, w - 12, h - 12); txt(k, "20", w / 2, h / 2, 34, "#1B5E20"); });
    else if (id === "family") card(0.17, 0.2, (k, w, h) => {      // Bubbe, framed
        k.fillStyle = "#8D6E63"; k.fillRect(0, 0, w, h); k.fillStyle = "#FFF3E0"; k.fillRect(10, 10, w - 20, h - 20); k.fillStyle = "#7E57C2"; k.beginPath(); k.ellipse(w / 2, h, 44, 46, 0, 0, 7); k.fill();
        k.fillStyle = "#F5C9A8"; k.beginPath(); k.arc(w / 2, h * 0.45, 25, 0, 7); k.fill(); k.fillStyle = "#B39DDB"; k.beginPath(); k.arc(w / 2, h * 0.36, 28, Math.PI, 0); k.fill(); k.fillStyle = "#333"; k.beginPath(); k.arc(w / 2 - 9, h * 0.45, 3, 0, 7); k.arc(w / 2 + 9, h * 0.45, 3, 0, 7); k.fill();
    }); else if (id === "tears") { const t = M(new THREE.IcosahedronGeometry(0.08, 0), { color: "#FFFFFF" }); t.scale.set(1, 0.7, 0.8); }
    else if (id === "weaveCard") card(0.2, 0.13, (k, w, h) => { k.fillStyle = "#E3F2FD"; k.fillRect(0, 0, w, h); k.fillStyle = "#1565C0"; k.fillRect(0, 0, w, 16); k.fillStyle = "#F5C9A8"; k.fillRect(10, 26, 34, 42); k.fillStyle = "#6D3B1F"; k.fillRect(10, 22, 34, 12); txt(k, "NOT HER", 86, 36, 19, "#263238"); k.fillStyle = "#90A4AE"; k.fillRect(56, 52, 58, 5); k.fillRect(56, 62, 40, 5); });
    else if (id === "honest") card(0.2, 0.13, (k, w, h) => { k.fillStyle = "#90CAF9"; k.fillRect(0, 0, w, h); k.fillStyle = "#F5C9A8"; k.fillRect(10, 22, 36, 44); k.fillStyle = "#5D4037"; k.fillRect(10, 18, 36, 14); txt(k, "LULU", 86, 34, 22, "#0D47A1"); k.fillStyle = "#1565C0"; k.fillRect(56, 52, 58, 5); k.fillRect(56, 64, 42, 5); });
    else if (id.startsWith("ins") && ctx.insure) card(0.2, 0.13, (k, w, h) => ctx.insure.drawCard(k, w, h, id));          // ☂️ (features/insure: the insurance card, or something like one)
    g.scale.setScalar(1.45);          // (read on a phone, from the other side of the car)
    return g.children.length ? { g, own } : null;
}
/** His ticket book and pen, in his hands. */
function pad() {
    const g = new THREE.Group(), own = [], M = (geo, c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }); own.push(geo, m); const q = new THREE.Mesh(geo, m); g.add(q); return q; };
    M(new THREE.BoxGeometry(0.16, 0.012, 0.22), "#263238"); const p = M(new THREE.BoxGeometry(0.145, 0.012, 0.2), "#FFF59D"); p.position.y = 0.01;
    return { g, own };
}
const drop = o => { if (!o) return; o.g.removeFromParent(); for (const x of o.own) x.dispose(); };

/** car-local → world */
const at = (l, y, f, out) => { const c = ctx.car, s = Math.sin(c.h), k = Math.cos(c.h); return out.set(c.pos.x + k * l + s * f, y, c.pos.z - s * l + k * f); };

/** Start it: id = the tactic's, cop = the officer (a Person), half = half the width of a closed car she's in (null = her own).
 *  flip: true = the right moment is while he's WRITING (a card he shouldn't look at: features/insure).
 *  show: true = just the hand-over (a deal that's already struck). → the play; `done` when it's over, `how` "good" | "bad" | "kept". */
export function start(id, cop, { half = null, show = false, flip = false } = {}) {
    stop();
    const T = thing(id), B = show ? null : pad(), P = PLAY.on = { id, cop, half, show, flip, t: 0, st: 0, step: 0, look: false, how: "", done: false, end: 0, T, B, from: new THREE.Vector3() };
    if (T) { T.g.visible = false; ctx.scene.add(T.g); }
    if (B && cop.limbs && cop.limbs.Arm_L) { B.g.position.set(0.02, -0.46, 0.08); B.g.rotation.x = 1.0; cop.limbs.Arm_L.add(B.g); }
    P.el = document.createElement("div"); P.el.className = "prompt law-moment in"; P.el.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:max(26px,env(safe-area-inset-bottom));z-index:30;pointer-events:none"; P.el.style.display = "none"; document.body.appendChild(P.el);
    P.tap = false; P.onTap = e => { if (P.t < 0.4 || (e.target && e.target.closest && e.target.closest("button, a, input"))) return; P.tap = true; };
    document.addEventListener("pointerdown", P.onTap, true);
    if (show) { P.how = "good"; P.end = 0.01; }
    else if (PLAY.force || ctx.skipping) { P.how = PLAY.force || "kept"; P.done = true; }
    return P;
}
/** Away with it (the scene is over, skipped, left). */
export function stop() {
    const P = PLAY.on; if (!P) return;
    PLAY.on = null; P.done = true; PLAY.last = { id: P.id, how: P.how, t: Math.round(P.t * 10) / 10 }; document.removeEventListener("pointerdown", P.onTap, true); P.el.remove(); drop(P.T); drop(P.B); UI.clearBubbles();
}
const words = (P, t) => { if (P.said === t) return; P.said = t; P.el.style.display = t ? "" : "none"; P.el.innerHTML = t ? `${glyph("interact")} ${t}` : ""; };

/** Every frame of the stop (bust.js). `pr`: the pressed buttons. */
export function tick(dt, pr = {}) {
    const P = PLAY.on; if (!P) return;
    UI.updateBubbles(ctx.camera);
    if (P.done && !P.end) return;
    P.t += dt; P.st += dt;
    const cop = P.cop, co = cop.obj.position, x = (P.half == null ? 1.02 : P.half + 0.2), out = P.end ? 1 : ease(Math.min(1, P.t / 0.5));
    // her arm out of the window, the thing at the end of it
    if (ctx.banter && ctx.banter.gesture && !(P.end > 0.5)) ctx.banter.gesture("offer", 0.35);
    at(0.55 + (x - 0.55) * out, 1.22, -0.16, _v);
    if (P.T) {
        P.T.g.visible = P.t > 0.12 && !P.gone; P.T.g.rotation.set(-0.2, ctx.car.h + 0.95, 0);
        if (!P.end) P.T.g.position.copy(_v).y += Math.sin(P.t * 5) * 0.008;
    }
    if (P.end) {      // ── it's decided: into his hand, or back in
        P.end += dt; words(P, "");
        if ((P.how === "good" || P.flip && P.how === "bad") && P.T) {
            const u = ease(Math.min(1, P.end / 0.5)); if (P.end - dt <= 0.02) { cop.act("give"); P.from.copy(P.T.g.position); }
            _w.set(co.x - Math.sin(ctx.car.h + 1.2) * 0.25, 1.12, co.z - Math.cos(ctx.car.h + 1.2) * 0.25); P.T.g.position.lerpVectors(P.from, _w, u);
            if (P.end > 0.62 && !P.gone) { P.gone = true; cop.act(P.id === "snack" ? "eat" : P.id === "bribe" ? "pocket" : P.id === "honest" || P.id === "family" || P.id.startsWith("ins") ? "look" : "give"); }
        } else if (P.T) { at(1.02 - 0.6 * ease(Math.min(1, P.end / 0.4)), 1.18, -0.2, P.T.g.position); if (P.end > 0.4) P.gone = true; }
        if (P.end > 1.05) P.done = true;
        return;
    }
    if (P.t < 0.55) return;
    // ── him: he writes, he looks, he writes
    const S = WINDOW.beats; let k = P.t - 0.55, i = 0; while (i < S.length && k > S[i]) k -= S[i++];
    if (i >= S.length) { P.how = "kept"; P.end = 0.001; UI.bubble("her", ctx.car.obj, any(WINDOW.kept), { y: 1.9, sec: 1.2 }); return; }
    const look = i % 2 === 1;
    if (look !== P.look || !P.step) { P.step = i + 1; P.look = look; if (look) { cop.act("nod"); UI.bubble("cop", cop.obj, any(WINDOW.looks), { y: 1.95, sec: 0.9 }); X.blip("cop"); } else UI.bubble("cop", cop.obj, WINDOW.writes[Math.min(i >> 1, WINDOW.writes.length - 1)], { y: 1.95, sec: 1.1 }); }
    if (!look && cop.acting !== "write") cop.act("write");
    words(P, P.flip ? (look ? WINDOW.flipWait : WINDOW.flipNow) : look ? WINDOW.now[P.id] || WINDOW.now.any : WINDOW.wait);
    if (pr.interact || pr.confirm || P.tap) {
        const right = look !== P.flip; P.tap = false; P.how = right ? "good" : "bad"; P.end = 0.001; rumble(right ? 0.2 : 0.5, 0.3, 120, true);
        if (P.flip && !right) UI.bubble("cop", cop.obj, WINDOW.flipSees, { y: 1.95, sec: 1.2 });
        else if (!right) { cop.act("no"); UI.bubble("cop", cop.obj, any(WINDOW.busy), { y: 1.95, sec: 1.2 }); X.deny && X.deny(); }
    }
}
