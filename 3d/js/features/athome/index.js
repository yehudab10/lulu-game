// features/athome/index.js — ROOMS SEEN FROM ONE PLACE, four trials in gray (`3d/storymode.html?storymode=1&athome=1`, `=2`, `=3`, `=4`). storymode.html loads this file only when its address says athome=, and then
// the page plays from the source; the game, Story Mode, the packs and the iPhone app never load it. 1: one.js (&push=swap | slide). 2: two.js (&floor=2 … 16). 3: three.js (&half=0.5). 4: four.js (&boxes=8 | 12 | 20, &over=cars, &calm=1). home: settle.js, no trial any more: her own apartment (&all=1, &day=30). couch, cupboard, sign: doesntfit.js, cupboard.js, sign.js (1.5, 1.6, 1.12). lamp, paper: lamp.js, paper.js, 1.1 and 1.2 (&lamp=mirel | street: whose lamp). bell, seats: evening.js, 2.1 and 2.2. hook: hook.js, her wall comes off and she fishes herself a home (&from=fish, &steer=point | stick, &truck=15).
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import * as F from "../fivemin/neighbors.js";
import { STILL, FEEL, shot } from "./still.js";
import { NEED } from "./place.js";
import { One } from "./one.js";
const Q = new URLSearchParams(location.search), which = ["home", "hook", "couch", "cupboard", "sign", "lamp", "paper", "bell", "seats"].includes(Q.get("athome")) ? Q.get("athome") : +Q.get("athome") || 1;
/** The scenes with people one goes about with (walkin.js), and what comes after each of them */
const WALK = { couch: [() => import("./doesntfit.js"), "cupboard"], cupboard: [() => import("./cupboard.js"), "hook"], sign: [() => import("./sign.js"), ""] };
/** The scenes that are one still picture each: 1.1 and 1.2 run into each other, 2.1 and 2.2 are one evening (seats: begins with everybody there, sitting wrong) */
const SOLO = { lamp: async o => (await import("./lamp.js")).open({ mirel: Q.get("lamp") ? Q.get("lamp") === "mirel" : undefined, end: () => open("paper"), ...o }), paper: async o => (await import("./paper.js")).open({ end: () => again("lamp"), ...o }), bell: async o => (await import("./evening.js")).open({ end: () => again("bell"), ...o }), seats: async o => (await import("./evening.js")).open({ from: "seats", end: () => again("seats"), ...o }) };
let N = null, here = () => null;
registerState("athome", {
    hud: true, touch: false, pausable: true, world: false, driving: false,
    enter() { if (!N) return; document.body.classList.add("lulu-interior"); fingerPlay(true); A.updateEngine(0, 0, 0, 0, false, false); A.setMusic(null); N.set.show(); },
    exit() { document.body.classList.remove("lulu-interior"); fingerPlay(false); HUD.prompt(""); const n = N; N = null; if (n) n.free(); ctx.view = null; },
    update(dt, P) { if (!N) return; N.update(dt, P); if (!N) return; /* (it came to its end just now, and that has put it away) */ if (N.over && N.room_) { const was = N; N = was.room_; N.set.show(); was.free(); } if (N.over && N.then_) { const go = N.then_; N.then_ = null; go(); } },
});
/** Dark from one scene to the next (here they're put together only for a look; in the chapter there's a cut) */
const veil = on => { let e = document.getElementById("ahVeil"); if (!e) { e = document.createElement("div"); e.id = "ahVeil"; e.style.cssText = "position:fixed;inset:0;background:#0d0a09;z-index:60;pointer-events:none;transition:opacity .4s"; document.body.appendChild(e); } e.style.opacity = on ? "1" : "0"; };
export async function open(n = which, o = {}) {
    if (N || ctx.state === "smHere") setState("title"); while (ctx.state !== "title") await new Promise(r => setTimeout(r, 60));      // (the page is still on its way)
    if (WALK[n]) { const [W, M] = await Promise.all([import("./walkin.js"), WALK[n][0]()]); here = W.now; const s = await M.open({ then: WALK[n][1] ? () => { veil(true); open(WALK[n][1]).finally(() => veil(false)); } : null, ...o }); if (ctx.state !== "title") return s.free_(); HUD.hideScreen(); return W.show(s); }
    await Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]); const push = o.push || Q.get("push") || "swap"; N = SOLO[n] ? await SOLO[n](o) : n === "home" ? await hers(o) : n === "hook" ? await (await import("./hook.js")).open({ next: Q.get("next") === "0" ? null : settles, ...await flat(), steer: Q.get("steer") === "stick" ? "stick" : "point", truck: Q.has("truck") ? +Q.get("truck") || 0 : 15, from: Q.get("from") || "", ...o }) : n === 2 ? new (await import("./two.js")).Two(o) : n === 3 ? new (await import("./three.js")).Three({ half: +Q.get("half") || 0, ...o }) : n === 4 ? new (await import("./four.js")).Four({ boxes: +Q.get("boxes") || 0, over: Q.get("over") || "", ...o }) : new One({ push: ["swap", "slide"].includes(push) ? push : "swap" }); HUD.hideScreen(); setState("athome");
}
/** The last scene there is so far: once more? */
function again(n) { if (!N) return; setState("title"); HUD.showScreen("", [{ label: "Play it again", action: () => { HUD.hideScreen(); open(n); } }], { cls: "sm-title" }); }
/** Which apartment it is, for the hook: the same rooms */
async function flat() { const D = await import("../fivemin/flat.js"); if (!D.hers()) await D.ask(); const T = (await import("../fivemin/things.js")).things(); return T ? { id: T.id, has: T.has } : {}; }
/** From the hook into the room (1.9 → 1.10): what she has fished is hers now, and lies there in the heap it landed in. What she ever bought is in the boxes. */
async function settles(got) { const H = await import("./hook.js"); return hers({ got: [...new Set([...got, "myroom"])], heap: H.heap, fished: got, wakes: true, decor: {}, moved: true, then: () => { veil(true); open("sign").finally(() => veil(false)); } }); }
/** Her own apartment, with everything in it that can be pushed about (settle.js): what's in the ledger and in her regular save. &all=1: she has brought home all eleven pieces · &day=30: how long until dark */
async function hers(o) {
    const [S, T, K, D] = await Promise.all([import("./settle.js"), import("../fivemin/things.js"), import("../fivemin/know.js"), import("../fivemin/flat.js")]); if (!D.hers()) await D.ask(); T.brought(o.got || (Q.get("all") ? S.ALL : ["myroom"])); const t = o.things || T.things(); o = { ...o }; delete o.got; if (o.heap) o.at = o.heap(o.fished, (await import("../apartments/stuff.js")).planOf(t.id, t.has).lx); if (Q.get("night") === "1" && !o.then) o.then = () => { veil(true); open("sign").finally(() => veil(false)); };
    return S.open({ ...t, moved: t.moved || !Object.keys(t.decor).length, day: +Q.get("day") || 0, save: c => { T.put(c); if (c.rejected) K.know("rejects", [...new Set([...K.knows("rejects"), c.rejected])].slice(-24)); if (c.at) { K.know("tilt", c.tilt || 0); K.know("goodlamp", t.got.includes("goodlamp")); } }, ...o });
}
ctx.athome = { open, STILL, FEEL, shot, input, get now() { return N || here(); } };
open().catch(e => console.error("[athome]", e));
