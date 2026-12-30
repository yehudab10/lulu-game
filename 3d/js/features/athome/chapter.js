// features/athome/chapter.js — SEASON 2, CHAPTER 1: ONE SCENE AFTER ANOTHER (docs/next/home/key.md). What fivemin/ch7.js plays, and what the trial page (index.js, &athome=…) opens one by one: how each scene is opened, what it needs, and how one gets from one into the next.
//     SCENES[id] = { need(), open(o) → a scene, walk }      walk: one walks about in it (walkin.js, the state "smHere"); otherwise it's a picture that stands still (the state "athome")
//     A CUT       the last picture stays on the screen (core/transition.js › freeze) · the old scene is thrown away, all of it · the new one is made · it's there. In this order: some scenes write on materials that are the
//                 whole game's (lampset.js) and take it back when they go; whoever were made before that would wear it for good. So nobody is ever made while somebody else is still there. (Except her room: it closes on the hook's own picture, closes.js.)
//     play(id, o) → resolves when that scene is over · soon(id): fetch what it needs · stop(): she has gone to the first page
import { ctx, registerState, setState, hook } from "../../core/ctx.js";
import { freeze, melt } from "../../core/transition.js";
import { fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import * as F from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import { NEED } from "./place.js";
import * as W from "./walkin.js";

// ── a picture that stands still ──
let N = null, next = null;
registerState("athome", {
    hud: true, touch: false, pausable: true, world: false, driving: false,
    enter() { N = next; next = null; if (!N) return; document.body.classList.add("lulu-interior"); fingerPlay(true); A.updateEngine(0, 0, 0, 0, false, false); A.setMusic(null); N.set.show(); },
    exit() { document.body.classList.remove("lulu-interior"); fingerPlay(false); HUD.prompt(""); const n = N; N = null; if (n) n.free(); ctx.view = null; },
    // (from the hook into her room: it's there already, behind the wall that has just gone shut)
    update(dt, P) { if (!N) return; N.update(dt, P); if (N.over && N.room_) { const was = N; N = was.room_; N.set.show(); was.free(); } if (N.over && N.then_) { const go = N.then_; N.then_ = null; go(); } },
});
/** Nothing is drawn: what was there last stays there */
registerState("smHold", { hud: true, touch: false, pausable: false, world: false, driving: false, enter() { ctx.view = { hold: true }; }, exit() { ctx.view = null; } });
export const now = () => N || W.now();
export function show(s, walk) { HUD.hideScreen(); if (walk) W.show(s); else { next = s; setState("athome"); } }

// ── her apartment ──
const FLAT = () => import("../fivemin/flat.js"), THINGS = () => import("../fivemin/things.js"), KNOW = () => import("../fivemin/know.js");
const still = () => Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]);
/** Which one it is, for the hook: the same rooms */
export async function flat() { const D = await FLAT(); if (!D.hers()) await D.ask(); const T = (await THINGS()).things(); return T ? { id: T.id, has: T.has } : {}; }
/** From the hook into the room (1.9 → 1.10): what she has fished is hers now, and lies there in the heap it landed in. What she ever bought is in the boxes. */
export async function settles(got, o = {}) { const H = await import("./hook.js"); return hers({ got: [...new Set([...got, "myroom"])], heap: H.heap, fished: got, wakes: true, decor: {}, moved: true, ...o }); }
/** Her own rooms, with everything in them that can be pushed about (settle.js): what's in the ledger and in her regular save. o.got: hers from now on · o.heap: it lies as the hook has let it go */
export async function hers(o = {}) {
    const [S, T, K, D] = await Promise.all([import("./settle.js"), THINGS(), KNOW(), FLAT(), still()]); if (!D.hers()) await D.ask(); T.brought(o.got || ["myroom"]); const t = o.things || T.things(); o = { ...o }; delete o.got; if (o.heap) o.at = o.heap(o.fished, (await import("../apartments/stuff.js")).planOf(t.id, t.has).lx);
    return S.open({ ...t, moved: t.moved || !Object.keys(t.decor).length, save: c => { T.put(c); if (c.rejected) K.know("rejects", [...new Set([...K.knows("rejects"), c.rejected])].slice(-24)); if (c.at) { K.know("tilt", c.tilt || 0); K.know("goodlamp", t.got.includes("goodlamp")); } }, ...o });
}

// ── the scenes ──
const walks = (file, need) => ({ walk: true, need: async () => { const M = await file(); await (need ? need(M) : M.need()); }, open: async o => (await file()).open(o) });
const indoors = who => async () => { const I = await import("./indoors.js"); await I.need(...who); };
export const SCENES = {
    lamp: { need: () => Promise.all([import("./lamp.js"), import("./lampset.js").then(M => M.NEED && ensureModels(M.NEED)), F.luluReady(), PP.ready("gent")]), open: async o => (await import("./lamp.js")).open(o) },
    paper: { need: () => Promise.all([import("./paper.js"), import("./paperset.js").then(M => ensureModels(M.NEED)), F.luluReady()]), open: async o => (await import("./paper.js")).open(o) },
    lobby: walks(() => import("./lobby.js")), empty: walks(() => import("./bare.js")),
    couch: walks(() => import("./doesntfit.js"), () => Promise.all([indoors(["six"])(), import("../fivemin/velvet.js").then(M => M.readyCouch())])), cupboard: walks(() => import("./cupboard.js"), indoors([])),
    hook: { need: async () => { const [P, S, C, M] = await Promise.all([import("../apartments/pieces.js"), import("./sidewalk.js"), import("../fivemin/couple.js"), import("../fivemin/marisol.js"), import("./hook.js"), PP.ready("kaminer"), ensureModels(["lulu"]), still()]); await Promise.all([P.readyPieces(S.STREET.map(s => s[0])), S.readyCrowd(), C.readyCouple(), M.readyMarisol()]); }, open: async o => (await import("./hook.js")).open({ ...await flat(), ...o }) },
    rooms: { need: () => Promise.all([import("./settle.js"), still()]), open: hers },
    sign: walks(() => import("./sign.js"), () => Promise.all([PP.ready("lulu", "signman"), ensureModels(["lulu"])])),
};
