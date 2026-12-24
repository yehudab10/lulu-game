// features/law — 🔴🔵 the cop behind her. The camera looks ahead and the cruisers are behind it: a whole chase could go by with an
// empty road in the picture. The light of the nearest lit cruiser she can't see falls on the edge of the picture, on the side it's
// really on, stronger as it closes in. No words. Two soft shapes moved and faded by the compositor (no lights, no draws in the scene);
// (a low, solid band with a bright core: a wide half-clear red went brown over grass by day. Plain opacity, no blend mode: that would
// make a phone read the whole picture back every frame.)
// red and blue change over slowly (≈ 1 a second, never a strobe), and hold still for anybody who asked for less motion.
import { ctx } from "../../core/ctx.js";

export const GLOW = { far: 120, max: 1, ease: 6 };
let el = null, red = null, blue = null, lit = 0, at = 0.5, shown = false;
const still = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
function build() {
    el = document.createElement("div");
    el.id = "lawGlow"; el.setAttribute("aria-hidden", "true");
    el.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:46vh;pointer-events:none;overflow:hidden;z-index:4;display:none";
    const one = color => {
        const d = document.createElement("div");
        d.style.cssText = `position:absolute;left:-30vw;bottom:-21vh;width:60vw;height:42vh;opacity:0;will-change:transform,opacity;background:radial-gradient(closest-side, ${color})`;
        el.appendChild(d);
        return d;
    };
    red = one("#ff5c74 0%, #ff1f45 38%, rgba(255,20,60,.72) 58%, rgba(255,20,70,.28) 78%, rgba(255,30,80,0) 100%"); blue = one("#6ea2ff 0%, #2a66ff 38%, rgba(30,90,255,.72) 58%, rgba(40,100,255,.28) 78%, rgba(60,120,255,0) 100%");
    document.body.appendChild(el);
}
/** What it shows now (tests): { on, k: 0–1, x: 0 left – 1 right }. */
export const state = () => ({ on: shown, k: lit, x: at });
/** Every frame. `units` = law's cruisers. */
export function update(dt, units) {
    let best = 1e9, k = 0, x = 0.5;
    const car = ctx.car, cam = ctx.camera;
    if (ctx.state === "playing" && car && cam) {
        const e = cam.matrixWorld.elements;                // (its right = column 0, its back = column 2)
        const half = Math.tan((cam.fov || 60) * Math.PI / 360) * (cam.aspect || 1.7);
        for (const u of units) {
            const c = u.car;
            if (!c || c.hit || !u.siren || u.mode !== "chase") continue;
            const d = Math.hypot(c.x - car.pos.x, c.z - car.pos.z);
            if (d > GLOW.far || d > best) continue;
            const dx = c.x - e[12], dz = c.z - e[14], right = dx * e[0] + dz * e[2], ahead = -(dx * e[8] + dz * e[10]);
            if (ahead > 2 && Math.abs(right) < ahead * half) continue;                       // (in the picture: she sees the car itself)
            best = d;
            k = Math.pow(1 - d / GLOW.far, 1.25);
            x = 0.5 + 0.5 * Math.max(-1, Math.min(1, right / (ahead > 0 ? 6 : 4 + Math.abs(ahead) * 0.45)));
        }
    }
    const s = Math.min(1, dt * GLOW.ease);
    lit += (k - lit) * s;
    if (k > 0) at += (x - at) * s;
    if (lit < 0.015) { if (shown) { shown = false; el.style.display = "none"; } lit = k > 0 ? lit : 0; return; }
    if (!el) build();
    if (!shown) { shown = true; at = x; el.style.display = ""; }
    const w = still.matches ? 0.5 : 0.5 + 0.5 * Math.sin(ctx.time * 6.2), o = lit * GLOW.max, tf = `translate3d(${(at * 100).toFixed(1)}vw,0,0)`;
    red.style.transform = blue.style.transform = tf;
    red.style.opacity = (o * w).toFixed(3); blue.style.opacity = (o * (1 - w)).toFixed(3);
}
