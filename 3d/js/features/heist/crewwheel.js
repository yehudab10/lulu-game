// features/heist/crewwheel.js — 🏎️ THE WHEEL (the crew's bank job, slice b): the driver's own part while the others are inside. The kerb out front is a meter, and Malka the meter maid is on her rounds (when: playrules.js › maidAt, the same on
// every screen that asks). She gives `wait` seconds: round the block and back, or a small ticket and a sigh. With two friends the driver comes in to help instead; with three she's needed out here.
// On the driver's screen only (Malka is her business, like a passer-by); the others hear about it in the line of the job.
import { ctx, emit } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { wallet } from "../../core/save.js";
import * as R from "./playrules.js";
import { distTo, need, models, luluSays, pick, sfx } from "./common.js";
const M = R.DOORS.maid, W = { p: null, id: 0, n: 0, at: 0, ph: "", said: 0 };
export const L = { here: ["Is this YOUR car? With the engine on?", "Hello again. I'm writing. Slowly. As a courtesy."], go: ["Going! GOING! I was never here!", "I'm not parked! I'm RESTING!"], off: ["That's what I like to see. Movement.", "Smart girl."], ticket: ["Here. Frame it.", "Ten coins. It would've been free to MOVE."], back: ["And we're back. Engine warm. Nobody saw. Everybody saw."] };
const say = (t, s = 2.8) => { if (W.p && ctx.foot && ctx.foot.say) try { ctx.foot.say(W.p.obj, t, s); } catch (e) { /* no bubble */ } };
export function end() { if (W.p) W.p.obj.removeFromParent(); W.p = null; W.ph = ""; W.id = 0; }
/** Each frame on the driver's screen while the crew is inside. t: s on the crew's clock · at: the bank's door. → the line for her objective, or null */
export function tick(id, t, sp, dt) {
    if (W.id !== id) { end(); W.id = id; W.n = 0; while (R.maidAt(id, W.n) < t) W.n++; } if (ctx.state !== "playing" || !sp || !ctx.car) { if (W.p) end(); return null; }
    const c = ctx.car, d = distTo(sp.x, sp.z), home = d < 32 && c.speed < 3;
    if (!W.ph && t >= R.maidAt(id, W.n)) { W.n++; if (home) { W.ph = "writes"; W.at = t; if (models.npcWoman) { W.p = spawnPerson("npcWoman", { colors: { Top: "#455A64", Skirt: "#263238", Hair: "#5D4037" } }); W.p.obj.name = "Malka"; ctx.scene.add(W.p.obj); const s = -1.9; W.p.obj.position.set(c.pos.x + Math.cos(c.h) * s, 0.05, c.pos.z - Math.sin(c.h) * s); W.p.obj.rotation.y = c.h + Math.PI / 2; } else need(["npcWoman"]); say(pick(L.here), 3.2); emit("heist:wheel", { ev: "malka" }); } }
    if (W.p) { W.p.glance(c.pos.x, c.pos.z, 1); W.p.update(dt, {}); if (W.ph === "writes" && !W.p.acting) W.p.act("write"); }
    if (W.ph === "writes") { if (c.speed > 4) { W.ph = "round"; luluSays(pick(L.go), true); emit("heist:wheel", { ev: "off" }); } else if (t > W.at + M.wait) { W.ph = "ticket"; W.at = t; const n = Math.min(M.fine, wallet.coins | 0); if (n > 0) wallet.spend(n); say(pick(L.ticket), 3); sfx.rip(); emit("heist:wheel", { ev: "ticket", n }); } }
    else if (W.ph === "round" && d > M.away) { W.ph = "back"; say(pick(L.off), 2.4); if (W.p) { W.p.obj.removeFromParent(); W.p = null; } }
    else if (W.ph === "round" && home && t > W.at + 20) { W.ph = ""; if (W.p) { W.p.obj.removeFromParent(); W.p = null; } }
    else if (W.ph === "back" && home) { W.ph = ""; luluSays(L.back[0], true); emit("heist:wheel", { ev: "back" }); }
    else if (W.ph === "ticket" && t > W.at + 4) { W.ph = ""; if (W.p) { W.p.obj.removeFromParent(); W.p = null; } }
    return W.ph === "writes" ? ["🏎️ The meter maid! Once round the block!", `She's writing: ${Math.max(0, Math.ceil(W.at + M.wait - t))}`] : W.ph === "round" ? ["🏎️ Round the block…", "…till she's gone."] : W.ph === "back" ? ["🏎️ Back to the bank's curb", "They'll need you out front."] : null;
}
export const wheelDebug = { W, end };
