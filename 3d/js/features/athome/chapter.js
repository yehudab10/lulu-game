// features/athome/chapter.js — SEASON 2, CHAPTER 1: ONE SCENE AFTER ANOTHER (docs/next/home/key.md). What fivemin/ch7.js plays, and what the trial page (index.js, &athome=…) opens one by one.
//     SCENES[id] = { need(), open(o) → a scene, walk, ears }      walk: one walks about in it (walkin.js, the state "smHere"); otherwise it's a picture that stands still (the state "athome") · ears: its sounds (sound.js › NEEDS)
//     await play(id, o)      the scene, until it's over. o: what it's opened with; o.at(name) is called when she has got somewhere inside it (ch7.js writes it down)
//     soon(id)               what that one needs is fetched, nobody waits for it            stop()      she has gone to the first page
// THE CUT from one into the next: the last picture stays on the screen (core/transition.js › freeze) · the old scene is thrown away, all of it · the new one is made · it's there. In this order: some scenes write on materials that
// are the whole game's and take it back when they go (lampset.js); a figure made before that would wear it for good. And a phone never has two of them in its memory. Except in chapter 7, where one runs on into the next (early, below), and her room: it's behind the wall while it closes (closes.js).
import { ctx, registerState, setState } from "../../core/ctx.js";
import { freeze, melt } from "../../core/transition.js";
import { fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import * as F from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import * as SOUND from "../fivemin/sound.js";
import { fade } from "../fivemin/stage.js";
import { NEED } from "./place.js";
import * as talk from "../fivemin/talk.js";
import * as W from "./walkin.js";
import { hear } from "./voices.js";
import * as thumbs from "../fivemin/thumbs.js";
import { again } from "../fivemin/loading.js";
import { lighten } from "../../core/kept.js";
import { hook } from "../../core/ctx.js";
import { Rehearsal, things } from "../../core/rehearse.js";
import { feetFrame } from "../../core/feet.js";

// ── a picture that stands still ──
let N = null, next = null;
registerState("athome", {
    hud: true, touch: false, pausable: true, world: false, driving: false,
    enter() { N = next; next = null; if (!N) return; document.body.classList.add("lulu-interior"); fingerPlay(true); A.updateEngine(0, 0, 0, 0, false, false); A.setMusic(null); N.set.show(); },
    exit() { document.body.classList.remove("lulu-interior"); fingerPlay(false); HUD.prompt(""); const n = N; N = null; if (n) n.free(); ctx.view = null; },
    // (from the hook into her room: it's there already, behind the wall that has just gone shut)
    update(dt, P) { if (!N) return; N.update(dt, P); if (N.over && N.room_) { const was = N; N = was.room_; N.set.show(); hear(NR.rooms); was.free(); if (N.keep) N.keep(); if (was.chHands) was.chHands(); } if (N.over && N.then_) { const go = N.then_; N.then_ = null; go(); } },
});
/** Nothing is drawn: what was there last stays there */
/* (a name of its own: fivemin/hold.js has an "smHold", and whichever of the two was loaded last took the other one's place: 5.7 after a look at season two stayed black for good) */ registerState("smBetween", { hud: true, touch: false, pausable: false, world: false, driving: false, enter() { ctx.view = { hold: true }; thumbs.stick("off"); thumbs.pedals(false); }, update() { thumbs.stick("off"); thumbs.pedals(false); }, exit() { ctx.view = null; } });          // (and nothing under the thumbs: there's nowhere to go in a picture that stands still)
export const now = () => N || W.now();
export function show(s, walk) { HUD.hideScreen(); if (walk) W.show(s); else { next = s; setState("athome"); } }

// ── one after the other ──
let turn = 0, on = null, ice = 0; export const seams = [];      // (seams: what each cut was like, in a row; the test reads it)
// ── THE NEXT ONE IS MADE WHILE THIS ONE'S STILL PLAYING, a little a frame ── (SCENES[id].make: a scene that can be made in pieces and waits: walkin.js › made, starts. after: {which one it comes after: so many seconds of that one}.) So there's no cut at which the picture stands still.
// (Only where neither of them writes on the whole game's materials, and both are small: then there are two of them in the memory for a few seconds.)
let next_ = null, wants = "";
function early() {
    const N = now(); if (next_) { if (!next_.q.done) next_.q.tick(); return; } const q = SCENES[wants]; if (!q || !on || !N || N.over || !((N.time ?? N.t ?? 0) > (q.after[on.id] ?? Infinity))) return;
    const s = q.make({ held: true }); next_ = { id: wants, s, q: new Rehearsal(function* (r) {
        if (s.making) yield* s.making; s.making = null; const S = s.set.scene, cam = s.set.camera, V = { scene: S, cam: () => cam, target: () => ctx.drawTarget(), under: f => f() }; S.updateMatrixWorld(true); { const v = ctx.view; ctx.view = { scene: S, camera: cam }; try { feetFrame([]); } finally { ctx.view = v; } } yield "frame";
        const l = things([S]); yield "frame"; yield* r.shaders(l, V); yield* r.draws(l, V, true); if (s.cab_) { const S2 = s.cab_.scene, V2 = { ...V, scene: S2, cam: () => s.cab_.camera }, l2 = things([S2]); S2.updateMatrixWorld(true); yield* r.shaders(l2, V2); yield* r.draws(l2, V2, true); } /* (7.3 has a second set, the elevator) */
    }) };
}
hook("prerenderView", early, 9000);
/** Whoever was being made and isn't wanted any more (she has gone to the first page) */
function drop() { const n = next_; next_ = null; wants = ""; if (!n) return; n.q.end(); try { if (n.s.making) while (!n.s.making.next().done); (n.s.free_ || n.s.free).call(n.s); } catch (e) { console.error("[story] next", e); } }
/** It's there, and if it isn't quite ready yet: the rest at once, while the last picture stands */
async function finished(n, mine) { n.q.hurry = n.q.blind = true; while (!n.q.done && mine === turn) { n.q.tick(); if (!n.q.done) await new Promise(r => requestAnimationFrame(r)); } }
const heard = new Set(), never = () => new Promise(() => { });
/** Which one it is, now */
export const which = () => (on && now() ? on.id : "");
/** Nothing yet, and in a moment something: it's dark until then */
export const wait = () => { fade(1, 0); setState("smBetween"); };
/** It opens. → { id, end: resolves when it's over } as soon as one sees it */
export async function begin(id, o = {}) {
    const mine = turn, q = SCENES[id]; await again(() => q.need()); if (mine !== turn) return never(); hear(NR[id] === "1.7" && o.from === "fish" ? "1.8" : NR[id]);
    if (next_ && next_.id === id && on) {
        const n = next_, cut = { from: on.id, to: id, saying: talk.speaking() || "", early: n.q.done, count: n.q.count }, t0 = performance.now(); next_ = null; wants = ""; seams.push(cut); if (!n.q.done) { ice = freeze(); on = null; setState("smBetween"); await finished(n, mine); if (mine !== turn) { (n.s.free_ || n.s.free).call(n.s); return never(); } } else setState("smBetween");
        let res; const end = new Promise(r => { res = r; }), me = { id, end }; n.s.o = { ...n.s.o, ...o, end: res, then: res }; on = me; n.s.starts(); show(n.s, q.walk); cut.ms = Math.round(performance.now() - t0); if (ice) melt(ice, { ms: 0 }); ice = 0; return me;
    }
    if (next_ || wants === id) drop(); const first = !now() || !!(on && SCENES[on.id] && SCENES[on.id].dark), t0 = performance.now(), cut = { from: on ? on.id : "", to: id, saying: talk.speaking() || "" }; seams.push(cut); if (first) fade(1, 0); else ice = freeze(); on = null; setState("smBetween"); if (first) cut.went = lighten(ctx.renderer);          /* (the shaders of scenes that are over: only in the dark) */
    let res, s; const end = new Promise(r => { res = r; }), me = { id, end }; try { s = await q.open({ ...o, end: res, then: res }); } catch (e) { if (mine === turn) { melt(ice, { ms: 0 }); ice = 0; } throw e; } if (mine !== turn) { (s.free_ || s.free).call(s); return never(); }
    if (s.chRoom) s.chHands = () => { on = { id: "rooms", end: s.chRoom }; res(); }; on = me; show(s, q.walk); cut.ms = Math.round(performance.now() - t0); if (ice) melt(ice, { ms: 0 }); ice = 0; if (first) fade(0, 0.9); return me;
}
/** It plays, until it's over. (Her room, when the hook has just closed the wall before it: it's there already) */
export async function play(id, o = {}) { const q = on && on.id === id ? on : await begin(id, o); return q.end; }
export function soon(id) { const q = SCENES[id]; if (!q) return; const mine = turn, ears = () => { if (!q.ears || !SOUND.NEEDS[q.ears] || heard.has(q.ears) || mine !== turn) return; heard.add(q.ears); SOUND.load(q.ears); }; setTimeout(() => { if (mine !== turn) return; q.need().then(() => { ears(); if (q.make && mine === turn) wants = id; }).catch(e => console.warn("[story] next", id, e)); ears(); }, 1500);          /* (a list of sounds that comes with the scene itself is only known once the scene is there) */ }
export function stop() { turn++; drop(); on = null; if (ice) melt(ice, { ms: 0 }); ice = 0; for (const k of heard) SOUND.free(k); heard.clear(); }

// ── her apartment ──
const FLAT = () => import("../fivemin/flat.js"), THINGS = () => import("../fivemin/things.js"), KNOW = () => import("../fivemin/know.js");
const still = () => Promise.all([ensureModels([...NEED, "fiveLulu"]), F.luluReady()]);
/** Which one it is, for the hook: the same rooms */
export async function flat() { const D = await FLAT(); if (!D.hers()) await D.ask(); const T = (await THINGS()).things(); return T ? { id: T.id, has: T.has } : {}; }
/** From the hook into the room (1.9 → 1.10): what she has fished is hers now, and lies there in the heap it landed in. What she ever bought is in the boxes. */
export async function settles(got, o = {}) { const H = await import("./hook.js"), T = (await THINGS()).things(); return hers({ looks: !!(T && T.moved), got: [...new Set([...got, "myroom"])], heap: H.heap, fished: got, wakes: true, decor: {}, moved: true, ...o }); }
/** Her own rooms, with everything in them that can be pushed about (settle.js): what's in the ledger and in her regular save. o.got: hers from now on · o.heap: it lies as the hook has let it go · o.looks: her apartment is furnished already (she plays it once more, or has lived there in the regular game for a while): what she does with it in this scene is only remembered by the story, every thing there stays where she has put it */
export async function hers(o = {}) {
    const [S, T, K, D] = await Promise.all([import("./settle.js"), THINGS(), KNOW(), FLAT(), still()]); if (!D.hers()) await D.ask(); T.brought(o.got || ["myroom"]); const t = o.things || T.things(); o = { ...o }; delete o.got; if (o.heap) o.at = o.heap(o.fished, (await import("../apartments/stuff.js")).planOf(t.id, t.has).lx);
    const make = o.make; delete o.make; const go = make ? async q => { const s = new make(q); await s.ready; return s; } : S.open; return go({ ...t, moved: t.moved || !Object.keys(t.decor).length, save: c => { if (!o.looks) T.put(c); if (c.rejected) K.know("rejects", [...new Set([...K.knows("rejects"), c.rejected])].slice(-24)); if (c.at) { K.know("tilt", c.tilt || 0); K.know("goodlamp", t.got.includes("goodlamp")); } }, couch: () => K.know("couch", K.knows("couch") + 1), ...o });
}

// ── the scenes ──
const walks = (file, need, ears = "") => ({ walk: true, ears, need: async () => { const M = await file(); await (need ? need(M) : M.need()); }, open: async o => (await file()).open(o) });
/** …one that can be made while another is still playing (early). after: { that one: after so many of its seconds } */
const ahead = (file, ears, after) => { let M = null; return { walk: true, ears, after, need: async () => { const m = await file(); await m.need(); M = m; }, open: async o => (await file()).open(o), make: o => M.make(o) }; };
/** (7.4: what makes them, once it's there) */
const MADE = {}, slideNeeds = async () => { const M = await import("./slide.js"); await M.needSlide(); MADE.Slide = M.Slide; };
const indoors = who => async () => { const I = await import("./indoors.js"); await I.need(...who); };
const room = file => ({ need: async () => Promise.all([(await file()).need(), still()]), open: async o => (await file()).open(o) });          // (her own room, in chapter 3: stays.js)
/** (its shaders, before it begins: slideshape.js) */
const HOT = async s => (await import("./slideshape.js")).warm(s);
export const SCENES = {
    lamp: { need: () => Promise.all([import("./lamp.js"), ensureModels(NEED), F.luluReady(), PP.ready("gent")]), open: async o => (await import("./lamp.js")).open(o) },
    paper: { ears: "homepaper", need: () => Promise.all([import("./paper.js"), import("./paperset.js").then(M => ensureModels(M.NEED)), F.luluReady()]), open: async o => (await import("./paper.js")).open(o) },
    lobby: walks(() => import("./lobby.js"), null, "homelobby"), empty: walks(() => import("./bare.js"), null, "homeempty"),
    couch: walks(() => import("./doesntfit.js"), () => Promise.all([indoors(["six"])(), import("../fivemin/velvet.js").then(M => M.readyCouch())])), cupboard: walks(() => import("./cupboard.js"), indoors([])),
    hook: { need: async () => { const [P, S, C, M, K] = await Promise.all([import("../apartments/pieces.js"), import("./hookrig.js"), import("../fivemin/couple.js"), import("../fivemin/marisol.js"), import("../fivemin/crowd.js"), import("./hook.js"), PP.ready("kaminer"), ensureModels(["lulu"]), still()]); await Promise.all([P.readyPieces(S.STREET.map(s => s[0])), K.readyCrowd(), C.readyCouple(), M.readyMarisol()]); }, 
        open: async o => { let done; const after = new Promise(r => { done = r; }), s = await (await import("./hook.js")).open({ ...await flat(), next: got => settles(got, { then: done, ...o.room }), ...o }); s.chRoom = after; return s; } },
    rooms: { need: () => Promise.all([import("./settle.js"), still()]), open: hers },
    /* chapter 2 (fivemin/ch8.js) */ evening: { ears: "homeglass", need: () => Promise.all([import("./evening.js"), import("../fivemin/guests.js").then(M => M.needGuests()), ensureModels(NEED), F.luluReady()]), open: async o => (await import("./evening.js")).open(o) },
    newbutton: walks(() => import("./newbutton.js"), null, "homebutton"),
    // (chapter 3, scene by scene: nothing leads to it yet)
    lunch: walks(() => import("./lunch.js")), board: walks(() => import("./switchboard.js")), cards: walks(() => import("./cards.js")), thursday: walks(() => import("./thursday.js")),
    eight: room(() => import("./eight.js")), lift: walks(() => import("./lift.js")), mail: room(() => import("./mail.js")), napkin: room(() => import("./napkin.js")),
    /* 3.6 */ dinnerway: walks(() => import("./dinnerway.js")), dinner: walks(() => import("./dinner.js")),
    // (chapter 4)
    screws: walks(() => import("./screws.js")), terrace: walks(() => import("./terrace.js")), nomops: walks(() => import("./nomops.js")), lastpicture: room(() => import("./lastpicture.js")),
    // (chapter 5)
    yoursfirst: room(() => import("./yoursfirst.js")),
    nine: { need: async () => (await import("./nine.js")).need(), open: async o => (await import("./nine.js")).open(o) }, below: { need: async () => (await import("./below.js")).need(), open: async o => (await import("./below.js")).open(o) }, lastbutton: walks(() => import("./lastbutton.js")), shoes: { need: async () => (await import("./shoes.js")).need(), open: async o => (await import("./shoes.js")).open(o) }, small: room(() => import("./smallstreet.js")),
    /* (5.8 to 5.11, the full room, in one piece and out into the dark. o.pic: "putback" | "past" | "every": from there on) */ full: { ...walks(() => import("./full.js"), null, "foundyours"), dark: true, open: async o => (await import("./full.js")).open({ pic: "all", on: "1", ...o }) },
    // (chapter 6, fivemin/ch12.js: whoever brings a scene writes its line here, under the name ch12.js has for it)
    onlylamp: walks(() => import("./onlylamp.js"), null, "homelast"), lamproom: walks(() => import("./lamproom.js"), null, "lamp61"),
    seven: walks(() => import("./seven.js"), null, "seven66"),
    forwhat: walks(() => import("./forwhat.js"), null, "forwhat67"),
    moreleaf: walks(() => import("./moreleaf.js"), null, "leaf68"),
    stuck: walks(() => import("./stuck.js"), null, "stuck69"),
    /* (6.10: it ends in the black) */ goodnight: { ...walks(() => import("./goodnight.js"), null, "night610"), dark: true },
    // (chapter 7. 7.1: whosthat.js, bigeye.js)
    eye: walks(() => import("./whosthat.js"), null, "who71"),
    sea: walks(() => import("./seascene.js"), null, "sea62"), bow: walks(() => import("./bow.js"), null, "bow63"), doagain: walks(() => import("./doagain.js")), rolls: walks(() => import("./forrolls.js")), line: walks(() => import("./line.js")),
    /* (dark: it ends in the dark; what comes next makes it light again) */ across: { dark: true, ears: "homepen", need: () => import("./pennight.js").then(M => M.need()), open: async o => (await import("./pennight.js")).open(o) },
    // (chapter 7. 7.2: rollroom.js, coldtable.js)
    cleartable: { walk: true, ears: "clearatable", need: async () => (await import("./clearatable.js")).need(), open: async o => HOT(await (await import("./clearatable.js")).open({ floor: +new URLSearchParams(location.search).get("at") || 0, used: new URLSearchParams(location.search).get("used") || "", ...o })) },
    helps: { walk: true, ears: "stophelping", need: async () => (await import("./stophelping.js")).need(), open: async o => HOT(await (await import("./stophelping.js")).open(o)) },
    // (7.3: the edge)
    edge: ahead(() => import("./edge.js"), "edge73", { helps: 24 }),
    // (7.5: the pen, and twelve rows)
    left: ahead(() => import("./left.js"), "left75", { avenue: 30 }),
    // (7.4: uphill, the three stretches; bath, somebody's bathroom, isn't in the row any more: it was the same once more. It still opens under its own address)
    roofs: { after: { edge: 36 }, make: o => new MADE.Slide({ ...o, part: "roofs" }), ears: "hillrun", need: slideNeeds, open: async o => HOT(new (await import("./slide.js")).Slide({ ...o, part: "roofs" })) }, supper: { after: { roofs: 5 }, make: o => new MADE.Supper(o), ears: "hillsupper", need: async () => { const M = await import("./supper.js"); await M.needSupper(); MADE.Supper = M.Supper; }, open: async o => HOT(new (await import("./supper.js")).Supper(o)) },
    bath: { ears: "hillbath", need: async () => { await import("./bath.js"); await (await import("./supper.js")).needSupper("hillbath"); }, open: async o => HOT(new (await import("./bath.js")).Bath(o)) }, avenue: { after: { supper: 2.5 }, make: o => new MADE.Slide({ ...o, part: "avenue" }), ears: "hillrun", need: slideNeeds, open: async o => HOT(new (await import("./slide.js")).Slide({ ...o, part: "avenue" })) },
    /* 7.8 A: whoever kept everybody's things apart (fivemin/ch13.js: "told") */ told: { walk: true, ears: "told", need: async () => (await import("./told.js")).need(), open: async o => (await import("./told.js")).open(o) },
    /* 7.8 B: whoever sat down upstairs (fivemin/ch13.js: "kept") */ kept: { walk: true, ears: "kept", need: async () => (await import("./kept.js")).need(), open: async o => (await import("./kept.js")).open(o) },
    /* 7.8 C: whoever went to the cold table with Ima's pot in their head (fivemin/ch13.js: "nothing") */ nothing: { walk: true, ears: "usingthis", need: async () => (await import("./usingthis.js")).need(), open: async o => (await import("./usingthis.js")).open(o) },
    sign: walks(() => import("./sign.js"), () => Promise.all([PP.ready("lulu", "signman"), ensureModels(["lulu"])])),
}; SCENES.clear = SCENES.cleartable; SCENES.whosthat = SCENES.eye;          // (its trial address)
/** The numbers key.md gives them: what's said in each (voices.js). The elevator is in 1.3, the hook's second half is 1.8, the wall and the evening have nobody's first line in them */
const NR = { lamproom: "6.1", whosthat: "7.1", clear: "7.7", yoursfirst: "5.2", lastbutton: "5.6", nine: "5.3", below: "5.4", shoes: "5.5", small: "5.7", full: "5.8", lamp: "1.1", paper: "1.2", lobby: "1.3", empty: "1.4", couch: "1.5", cupboard: "1.6", hook: "1.7", rooms: "1.10", sign: "1.12", lunch: "3.1", board: "3.2", eight: "3.3", lift: "3.3", cards: "3.3", mail: "3.5", dinnerway: "3.6", dinner: "3.6", napkin: "3.7", thursday: "3.8", evening: "2.1", newbutton: "2.6", across: "4.5", screws: "4.6", terrace: "4.7", nomops: "4.8", onlylamp: "6.1", sea: "6.2", bow: "6.3", doagain: "6.4", rolls: "6.5", line: "6.5", seven: "6.6", forwhat: "6.7", moreleaf: "6.8", stuck: "6.9", goodnight: "6.10", eye: "7.1", helps: "7.2", edge: "7.3", roofs: "7.4", supper: "7.4", bath: "7.4", avenue: "7.4", left: "7.5", cleartable: "7.7", told: "7.8", kept: "7.8", nothing: "7.8", lastpicture: "7.9" };
/** As they come */
export const ORDER = ["lamp", "paper", "lobby", "empty", "couch", "cupboard", "hook", "rooms", "sign"];
/** Chapter 2 */
export const ORDER2 = ["evening", "newbutton"];
/** Uphill (7.4) */
export const UPHILL = ["edge", "roofs", "supper", "avenue"];
/** Which row a scene stands in: chapter 1, the evening of 3.6 (the way in, and dinner), 6.5, or uphill */
export const rowOf = id => [ORDER, ["dinnerway", "dinner"], ["rolls", "line"], ["onlylamp", "lamproom"], UPHILL].find(r => r.includes(id)) || [id];
ctx.athome = { play, which, get now() { return now(); } };
