// features/athome/index.js — ROOMS SEEN FROM ONE PLACE, four trials in gray (`3d/storymode.html?storymode=1&athome=1`, `=2`, `=3`, `=4`). storymode.html loads this file only when its address says athome=, and then
// the page plays from the source; the game, Story Mode, the packs and the iPhone app never load it. 1: one.js (&push=swap | slide). 2: two.js (&floor=2 … 16). 3: three.js (&half=0.5). 4: four.js (&boxes=8 | 12 | 20, &over=cars, &calm=1).
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import * as F from "../fivemin/neighbors.js";
import { STILL, FEEL, shot } from "./still.js";
import { NEED } from "./place.js";
import { One } from "./one.js";
const Q = new URLSearchParams(location.search), which = +Q.get("athome") || 1;
let N = null;
registerState("athome", {
    hud: true, touch: false, pausable: true, world: false, driving: false,
    enter() { if (!N) return; document.body.classList.add("lulu-interior"); fingerPlay(true); A.updateEngine(0, 0, 0, 0, false, false); A.setMusic(null); N.set.show(); },
    exit() { document.body.classList.remove("lulu-interior"); fingerPlay(false); HUD.prompt(""); const n = N; N = null; if (n) n.free(); ctx.view = null; },
    update(dt, P) { if (N) N.update(dt, P); },
});
export async function open(n = which, o = {}) {
    if (N) setState("title"); while (ctx.state !== "title") await new Promise(r => setTimeout(r, 60));      // (the page is still on its way)
    await Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]); const push = o.push || Q.get("push") || "swap"; N = n === 2 ? new (await import("./two.js")).Two(o) : n === 3 ? new (await import("./three.js")).Three({ half: +Q.get("half") || 0, ...o }) : n === 4 ? new (await import("./four.js")).Four({ boxes: +Q.get("boxes") || 0, over: Q.get("over") || "", ...o }) : new One({ push: ["swap", "slide"].includes(push) ? push : "swap" }); HUD.hideScreen(); setState("athome");
}
ctx.athome = { open, STILL, FEEL, shot, input, get now() { return N; } };
open().catch(e => console.error("[athome]", e));
