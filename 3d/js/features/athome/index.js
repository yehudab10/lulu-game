// features/athome/index.js — ROOMS SEEN FROM ONE PLACE, four trials in gray (`3d/storymode.html?storymode=1&athome=1`, `=2`, `=3`, `=4`). storymode.html loads this file only when its address says athome=, and then
// the page plays from the source; the game, Story Mode, the packs and the iPhone app never load it. 1: one.js (&push=swap | slide). 2: two.js (&floor=2 … 16). 3: three.js (&half=0.5). 4: four.js (&boxes=8 | 12 | 20, &over=cars, &calm=1). lobby: lobby.js, empty: bare.js (1.3 and 1.4, scenes one walks about in: walkin.js). home: settle.js, no trial any more: her own apartment (&all=1, &day=30). lamp: lamp.js, 1.1, the bedroom at her mother's (&lamp=mirel | street: whose lamp), and 1.2 after it. paper: paper.js, 1.2 by itself. hook: hook.js, her wall comes off and she fishes herself a home (&from=fish, &steer=point | stick, &truck=15).
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import * as F from "../fivemin/neighbors.js";
import { STILL, FEEL, shot } from "./still.js";
import { NEED } from "./place.js";
import { One } from "./one.js";
const Q = new URLSearchParams(location.search), which = ["home", "hook", "lamp", "paper", "lobby", "empty"].includes(Q.get("athome")) ? Q.get("athome") : +Q.get("athome") || 1;
let N = null;
registerState("athome", {
    hud: true, touch: false, pausable: true, world: false, driving: false,
    enter() { if (!N) return; document.body.classList.add("lulu-interior"); fingerPlay(true); A.updateEngine(0, 0, 0, 0, false, false); A.setMusic(null); N.set.show(); },
    exit() { document.body.classList.remove("lulu-interior"); fingerPlay(false); HUD.prompt(""); const n = N; N = null; if (n) n.free(); ctx.view = null; },
    update(dt, P) { if (N) N.update(dt, P); },
});
export async function open(n = which, o = {}) {
    if (N || ctx.state === "smHere") setState("title"); while (ctx.state !== "title") await new Promise(r => setTimeout(r, 60));      // (the page is still on its way)
    if (n === "lobby" || n === "empty") { const [W, M] = await Promise.all([import("./walkin.js"), n === "lobby" ? import("./lobby.js") : import("./bare.js")]); const s = await M.open({ then: n === "lobby" ? () => open("empty") : null, ...o }); if (ctx.state !== "title") return s.free_(); HUD.hideScreen(); return W.show(s); }
    await Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]); const push = o.push || Q.get("push") || "swap"; N = n === "home" ? await hers(o) : n === "hook" ? await (await import("./hook.js")).open({ steer: Q.get("steer") === "stick" ? "stick" : "point", truck: Q.has("truck") ? +Q.get("truck") || 0 : 15, from: Q.get("from") || "", ...o }) : n === 2 ? new (await import("./two.js")).Two(o) : n === 3 ? new (await import("./three.js")).Three({ half: +Q.get("half") || 0, ...o }) : n === 4 ? new (await import("./four.js")).Four({ boxes: +Q.get("boxes") || 0, over: Q.get("over") || "", ...o }) : n === "lamp" ? await (await import("./lamp.js")).open({ mirel: Q.get("lamp") ? Q.get("lamp") === "mirel" : undefined, end: () => open("paper"), ...o }) : n === "paper" ? await (await import("./paper.js")).open({ end: () => again(), ...o }) : new One({ push: ["swap", "slide"].includes(push) ? push : "swap" }); HUD.hideScreen(); setState("athome");
}
/** After 1.2: nothing more yet. */
function again() { if (!N) return; setState("title"); HUD.showScreen("", [{ label: "Play it again", action: () => { HUD.hideScreen(); open("lamp"); } }], { cls: "sm-title" }); }
/** Her own apartment, with everything in it that can be pushed about (settle.js): what's in the ledger and in her regular save. &all=1: she has brought home all eleven pieces · &day=30: how long until dark */
async function hers(o) {
    const [S, T, K, D] = await Promise.all([import("./settle.js"), import("../fivemin/things.js"), import("../fivemin/know.js"), import("../fivemin/flat.js")]); if (!D.hers()) await D.ask(); T.brought(Q.get("all") ? S.ALL : ["myroom"]); const t = o.things || T.things();
    return S.open({ ...t, moved: t.moved || !Object.keys(t.decor).length, day: +Q.get("day") || 0, save: c => { T.put(c); if (c.rejected) K.know("rejects", [...new Set([...K.knows("rejects"), c.rejected])].slice(-24)); if (c.at) { K.know("tilt", c.tilt || 0); K.know("goodlamp", t.got.includes("goodlamp")); } }, ...o });
}
ctx.athome = { open, STILL, FEEL, shot, input, get now() { return N || here(); } };
let here = () => null; import("./walkin.js").then(W => { here = W.now; });
open().catch(e => console.error("[athome]", e));
