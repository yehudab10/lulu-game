// features/evil/label.js — 🖌️ SHE PAINTS THE LABEL (the miracle cure's work): an easel, a claim of her own choosing, a brush that follows a finger, a stick or a mouse.
// What she painted is the label: on every bottle, on the big one in front of the shop. The marks are saved as a short string.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
const HINT = "Paint over the letters";
export const CLAIMS = [["CURES", "EVERYTHING"], ["CURES", "MONDAYS"], ["CURES YOUR", "BROTHER-IN-LAW"], ["NOW WITH", "30% MORE MAYBE"], ["AS SEEN", "ON A TABLE"], ["YOU'LL KNOW", "WHEN IT STOPS"]];
export const INKS = ["#1F4D26", "#B71C1C", "#6A1B9A", "#0D47A1"];
export const GW = 48, GH = 32;            // the grid neatness is judged on
export const MARKS = 420;                 // a label's marks at most (two letters each in the save)
const A = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const pack = L => L.slice(0, MARKS).map(([x, y]) => A[Math.round(x * 61)] + A[Math.round(y * 61)]).join("");
export const unpack = s => { const L = []; for (let i = 0; i + 1 < String(s || "").length; i += 2) L.push([A.indexOf(s[i]) / 61, A.indexOf(s[i + 1]) / 61]); return L; };
function words(g, w, h, claim) {
    g.textAlign = "center"; g.textBaseline = "middle";
    CLAIMS[claim].forEach((l, i) => { let s = h * 0.32; do g.font = `700 ${s}px Fredoka, Arial, sans-serif`; while (g.measureText(l).width > w * 0.84 && --s > 6); g.fillText(l, w / 2, h * (i ? 0.66 : 0.34)); });
}
/** The label, in any size: paper, the claim faint in pencil, and over it what she really painted. l: { claim, ink, m (packed marks) } | none = printed plainly. */
export function drawLabel(g, w, h, l, dots = null) {
    g.fillStyle = "#FFF6D8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#B8860B"; g.lineWidth = Math.max(2, w * 0.012); g.strokeRect(w * 0.025, h * 0.04, w * 0.95, h * 0.92);
    const claim = l ? l.claim : 0;
    g.fillStyle = l ? "rgba(90,70,40,.26)" : INKS[0]; words(g, w, h, claim);
    // (paint outside the lines is there, but thin: a label she really painted can still be read across the street)
    if (l) {
        const c = document.createElement("canvas"); c.width = w; c.height = h; const q = c.getContext("2d"), r = h * 0.05; q.fillStyle = INKS[l.ink % INKS.length]; for (const [x, y] of dots || unpack(l.m)) { q.beginPath(); q.arc(x * w, y * h, r, 0, 7); q.fill(); }
        const m = document.createElement("canvas"); m.width = w; m.height = h; words(m.getContext("2d"), w, h, claim);
        g.globalAlpha = 0.22; g.drawImage(c, 0, 0); g.globalAlpha = 1; q.globalCompositeOperation = "destination-in"; q.drawImage(m, 0, 0); g.drawImage(c, 0, 0);
    }
    g.fillStyle = "#6D4C41"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${h * 0.06}px Fredoka, Arial, sans-serif`; g.fillText("Dr. Brein's · results may leave", w / 2, h * 0.9);
}
/** Which cells of the grid are letters. */
export function mask(claim) {
    const c = document.createElement("canvas"); c.width = GW * 4; c.height = GH * 4; const g = c.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#000"; words(g, c.width, c.height, claim);
    const d = g.getImageData(0, 0, c.width, c.height).data, M = new Uint8Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let n = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (d[((y * 4 + j) * c.width + x * 4 + i) * 4 + 3] > 100) n++; M[y * GW + x] = n > 5 ? 1 : 0; }
    return M;
}
/** How much of the letters is painted, how much paint is on letters. dots in 0…1. */
export function judge(M, dots) {
    const P = new Uint8Array(GW * GH), rx = 0.05 * GH, need = M.reduce((a, b) => a + b, 0);
    for (const [x, y] of dots) { const cx = x * GW, cy = y * GH; for (let j = Math.floor(cy - rx); j <= cy + rx; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) if (i >= 0 && j >= 0 && i < GW && j < GH && Math.hypot(i + 0.5 - cx, j + 0.5 - cy) <= rx + 0.4) P[j * GW + i] = 1; }
    let on = 0, all = 0; for (let i = 0; i < P.length; i++) if (P[i]) { all++; if (M[i]) on++; }
    return { done: need ? on / need : 0, neat: all ? on / all : 0 };
}

/** The mode (rt.runMode): the lens goes to the easel; the brush paints wherever it goes. easel: { mesh (the paper), W, H, redraw(label, dots), brush } → { done, neat, dots } | null (walked away) */
export function paintMode(rt, easel, label, input) {
    const M = mask(label.claim), dots = [], cur = { x: 0.2, y: 0.34 }, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), from = new THREE.Vector3(), look = new THREE.Vector3(), V = new THREE.Vector3();
    let t = 0, down = false, got = { done: 0, neat: 0 }, judgeT = 0, hold = 0, res = null, clean = null, moved = 0;
    const put = (x, y) => { const l = dots[dots.length - 1]; if (dots.length >= MARKS || (l && Math.hypot((l[0] - x) * 1.5, l[1] - y) < 0.028)) return; if (l && moved && Math.hypot((l[0] - x) * 1.5, l[1] - y) < 0.16) { const n = Math.floor(Math.hypot((l[0] - x) * 1.5, l[1] - y) / 0.045); for (let i = 1; i <= n && dots.length < MARKS; i++) dots.push([l[0] + (x - l[0]) * i / (n + 1), l[1] + (y - l[1]) * i / (n + 1)]); } dots.push([x, y]); moved = 1; easel.redraw(label, dots); };
    const hit = e => { v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, rt.set.camera); const h = ray.intersectObject(easel.mesh, false)[0]; return h && h.uv ? { x: h.uv.x, y: 1 - h.uv.y } : null; };
    const pd = e => { if (e.target && e.target.closest && e.target.closest("button")) return; const h = res ? null : hit(e); if (!h) return; down = true; moved = 0; cur.x = h.x; cur.y = h.y; put(h.x, h.y); e.preventDefault(); e.stopPropagation(); };
    const pm = e => { if (!down || res) return; const h = hit(e); if (h) { cur.x = h.x; cur.y = h.y; put(h.x, h.y); } e.stopPropagation(); };
    const pu = () => { down = false; moved = 0; };
    addEventListener("pointerdown", pd, true); addEventListener("pointermove", pm, true); addEventListener("pointerup", pu, true); addEventListener("pointercancel", pu, true);
    clean = () => { removeEventListener("pointerdown", pd, true); removeEventListener("pointermove", pm, true); removeEventListener("pointerup", pu, true); removeEventListener("pointercancel", pu, true); rt.camFn = null; easel.brush.visible = false; if (ctx.G && ctx.G.hint === HINT) ctx.G.hint = ""; clean = null; };
    rt.onGone(() => { removeEventListener("pointerdown", pd, true); removeEventListener("pointermove", pm, true); removeEventListener("pointerup", pu, true); removeEventListener("pointercancel", pu, true); });
    easel.brush.visible = true; easel.redraw(label, dots); if (ctx.G) ctx.G.hint = HINT;
    // (straight at the paper, a hand's breadth to the side; further back where the picture is narrow)
    const lens = (r, dt, snap) => { const asp = innerWidth / Math.max(1, innerHeight), fov = asp < 1 ? 55 : 40, need = Math.max(easel.H * 1.5, easel.W * 1.22 / asp) / 2 / Math.tan(fov * Math.PI / 360); easel.mesh.getWorldPosition(look); V.set(0, 0, 1).applyQuaternion(easel.mesh.getWorldQuaternion(new THREE.Quaternion())); from.copy(look).addScaledVector(V, Math.min(3.7, need)); from.y += 0.06; const c = r.set.camera, k = snap ? 1 : 1 - Math.exp(-dt * 5); c.position.lerp(from, k); r.camLook.lerp(look, k); c.lookAt(r.camLook); c.fov += (fov - c.fov) * k; c.updateProjectionMatrix(); return true; };
    rt.camFn = lens; const fov0 = rt.set.camera.fov;
    const P2 = rt.runMode({
        up: "THAT'S ART", finger: true,
        prompt: () => (res ? "" : got.done > 0.12 ? "That's art" : ""),
        update(r, dt, P) {
            t += dt; if (ctx.G && ctx.G.hint === HINT && got.done > 0.12) ctx.G.hint = ""; if (res) return (hold += dt) > 1.1;
            const mx = input.moveX || 0, my = input.moveY || 0, mag = Math.hypot(mx, my);
            if (mag > 0.15 && !down) { cur.x = Math.max(0.03, Math.min(0.97, cur.x + mx * dt * 0.42)); cur.y = Math.max(0.05, Math.min(0.95, cur.y + my * dt * 0.62)); put(cur.x, cur.y); }
            easel.brushTo(cur.x, cur.y);
            if ((judgeT -= dt) <= 0) { judgeT = 0.25; got = judge(M, dots); }
            if (got.done > 0.86 || (t > 0.6 && (P.interact || P.confirm) && got.done > 0.12)) { res = Object.assign({ dots }, got); }
            if (t > 0.6 && P.back && !res) { if (got.done > 0.12) res = Object.assign({ dots }, got); else return true; }
            if (res) { easel.brush.visible = false; return (hold += dt) > 1.1; }      // (a moment to look at it)
            return false;
        },
    });
    return P2.then(() => { if (clean) clean(); rt.set.camera.fov = fov0; rt.set.camera.updateProjectionMatrix(); return res; });
}
