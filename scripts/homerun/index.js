// scripts/homerun/index.js — the door: one state, one thumb, one of the gray trials (index.html says which: &gray=). &hand=drag | flick | stick | spring | now · &calm=1 · the rest is each trial's own.
import { ctx, registerState, setState } from "../../3d/js/core/ctx.js";
import { input, fingerPlay } from "../../3d/js/input.js";
import * as HUD from "../../3d/js/hud.js";
import * as A from "../../3d/js/audio.js";
import * as FOLK from "../../3d/js/features/fivemin/people.js";
import { gfx } from "../../3d/js/core/quality.js";
import { Hand } from "./hands.js";
const Q = new URLSearchParams(location.search), which = Q.get("gray") || "roofs"; let N = null, off = null, H = null, last = 0; const V = import.meta.url.split("?")[1];
const T = { roofs: () => import("./roofs.js"), curb: () => import("./curb.js"), pen: () => import("./pen.js"), street: () => import("./street.js") };
/** a finger on the picture, to the hand (what it means) and to the trial (where it is) */
function fingers() {
    const el = document.getElementById("scene"); let id = null; const go = k => e => { if (!N || ctx.paused || ctx.state !== "gray") return; if (k === "down") { if (id !== null || e.button > 0) return; id = e.pointerId; try { el.setPointerCapture(id); } catch (x) { /* fine */ } } else if (e.pointerId !== id) return; if (k === "up" || k === "lost") id = null; H.w = Math.min(innerWidth, innerHeight); if (k === "lost") H.lost(); else H[k](e.clientX, e.clientY, e.timeStamp / 1000); if (N.finger) N.finger(k, e.clientX, e.clientY); };
    const L = [["pointerdown", go("down")], ["pointermove", go("move")], ["pointerup", go("up")], ["pointercancel", go("lost")]]; for (const [n, f] of L) el.addEventListener(n, f); return () => { for (const [n, f] of L) el.removeEventListener(n, f); };
}
registerState("gray", {
    hud: true, touch: false, pausable: true, world: false, driving: false,
    enter() { if (!N) return; document.body.classList.add("lulu-interior"); fingerPlay(true); A.updateEngine(0, 0, 0, 0, false, false); A.setMusic(null); off = fingers(); N.set.show(); },
    exit() { document.body.classList.remove("lulu-interior"); fingerPlay(false); HUD.prompt(""); if (off) off(); off = null; const n = N; N = null; if (n) n.free(); ctx.view = null; },
    update(dt, P) { if (!N) return; dt = Math.min(dt, 0.05); const h = H.take(), x = input.moveX || 0; if (P && input.device !== "touch" && (P.confirm || P.interact || P.jump || P.up)) h.jump = true; if (Math.abs(x) > 0.5 && Math.abs(last) <= 0.5) h.lane = Math.sign(x); last = x; N.update(dt, h, P); },
});
export async function open(n = which, o = {}) {
    if (N) setState("title"); while (ctx.state !== "title") await new Promise(r => setTimeout(r, 60)); await FOLK.ready("lulu"); const M = await T[n](); H = new Hand(o.hand || Q.get("hand") || M.WAY || "now", 390); N = await M.open({ low: gfx.tier === "low", calm: Q.get("calm") === "1", q: Q, again: () => open(n, o), ...o }); HUD.hideScreen(); const v = document.getElementById("smVeil"); if (v) v.style.opacity = 0; setState("gray");
}
ctx.gray = { open, get now() { return N; }, get hand() { return H; } }; void V;
open().catch(e => console.error("[gray]", e));
