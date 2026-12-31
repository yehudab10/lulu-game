// features/keepsakes/hello.js — THE HORN SAYS HELLO: long, short, short. onHello(fn): fn() when she has just honked that, at the wheel, however roughly (the first one clearly the longest, the three of them inside three and a half seconds).
import { ctx, on, hook } from "../../core/ctx.js";
import { input } from "../../input.js";

const fns = [], H = { t: 0, at: 0, down: false, list: [] };
export const onHello = fn => { fns.push(fn); };
/** [[when it began, how long it went]…] → is it hello? */
export const isHello = l => { if (l.length < 3) return false; const [a, b, c] = l.slice(-3); return a[1] >= 0.28 && a[1] > 1.35 * Math.max(b[1], c[1]) && b[1] < 0.6 && c[1] < 0.6 && c[0] + c[1] - a[0] < 3.6; };
on("honk", e => { if (e && e.selfDrive || ctx.state !== "playing") return; H.down = true; H.at = H.t; });
hook("prerender", dt => {
    H.t += dt || 0.016; if (!H.down || input.honkHeld) return; H.down = false; H.list.push([H.at, Math.max(0.03, H.t - H.at)]); if (H.list.length > 3) H.list.shift();
    if (isHello(H.list)) { H.list.length = 0; for (const f of fns) try { f(); } catch (e) { console.error("[keepsakes] hello", e); } }
});
export const debug = { H, say() { for (const f of fns) f(); } };
