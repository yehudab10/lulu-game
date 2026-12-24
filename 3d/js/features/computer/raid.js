// features/computer/raid.js — 📦 THE RAID, the world's side (roadmap 93 d). The numbers and the story's steps are evidence.js (pure), the words raidwords.js, the scene raidscene.js.
//
//   what her computer remembers comes from events that exist (a story in the paper, a box that went beep, a federal charge…) and from ctx.computer.evidence.add
//   a day of play apart: a neighbor says it → the Bureau's flower van stands down her block → a letter with a morning in it → they knock, at home, in the morning
//   afterwards her computers and her phone are in a box: she makes apps at any other computer, her phone is an old Mini from the drawer (Map, Messages, Contacts, help: all there)
// Nothing here ever reads, writes, shows or names a draft, an app or what an app keeps. Off: Dina's mode, a party, abroad, Shabbos / Yom Tov (the case stands still), the tutorial.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { current, force } from "../interiors/engine.js";
import { SHARE, WORLD, BU } from "../phonestore/bureau.js";
import { HELD as PHONE_HELD } from "../phonestore/state.js";
import { HELD as APPS_HELD } from "../phone/ui.js";
import { LAWYER_TIERS } from "../law/data.js";
import { lawyerFee } from "../law/rules.js";
import { RAID } from "./data.js";
import { RW } from "./raidwords.js";
import * as E from "./evidence.js";
import { GONE, SV, R } from "./state.js";
import { scene } from "./raidscene.js";

if (ctx.TEST && RAID.asked == null) RAID.on = false;          // (the other features' tests: nobody knocks unless a test asks, ?raid=1)
export const P = store("computerRaid", E.blank(1 + Math.floor(Math.random() * 2e9))); Object.assign(P, E.sane(P, P.seed || 1));
/** Runtime: busy (the scene is on), the tests' levers, the log. */
export const RT = { busy: false, t: 0, hour: null, wordT: 0, force: {}, log: [], place: () => {} };
const log = (ev, d = {}) => { RT.log.push(Object.assign({ ev }, d)); if (RT.log.length > 60) RT.log.shift(); };
const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
export const live = () => RAID.on && !!(ctx.computer && ctx.computer.on);
/** Nothing may move now. */
export const quiet = () => !live() || !(ctx.phonestore && ctx.phonestore.live) || WORLD.holy() || WORLD.abroad() || !WORLD.solo() || WORLD.hunted() || !!(ctx.G && ctx.G.tutorial);
const say = row => safe(() => ctx.phone.inbox.post(Object.assign({ need: true }, row)));
export const tell = (stage, d = {}) => { log(stage, d); emit("computer:raid", Object.assign({ stage }, d)); };

// ── what is away, for everybody who asks ──
GONE.is = id => live() && (!!(P.box && P.box.ids.includes(id)) || (!!P.held && P.held !== "" && R.where(SV, id) === "home" && P.stage > 0));
GONE.floor = () => live() && P.floor;
PHONE_HELD.fn = () => live() && !!(P.box && P.box.phone);
const OFF = new Set(["apps", "camera", "radio"]); APPS_HELD.is = id => OFF.has(id) && live() && !!(P.box && P.box.phone);
SHARE.van = () => live() && P.stage >= 2 && !RT.busy; SHARE.busy = () => live() && (P.stage > 0 || !!P.box || RT.busy || P.t - P.last < E.ET.gap * E.DAY); SHARE.lines = () => (live() && P.stage === 3 ? RW.vanWindow : null);

// ── what it remembers ──
export const evidence = {
    add: o => { if (!live() || (ctx.G && ctx.G.mode === "dina")) return false; const ok = E.add(P, o); if (ok) { log("note", { what: o.what, w: o.weight }); saveSoon(); } return ok; },
    answered: by => { if (live()) { E.answered(P, by); saveSoon(); } }, size: () => (live() ? E.size(P) : 0),
};
const note = (ev, fn) => on(ev, e => { try { const o = fn(e || {}); if (o) evidence.add(o); } catch (x) { console.error("[raid] " + ev, x); } });
note("scandal:open", e => (e.who === "lulu" ? { what: "A story in the paper with your name in it", weight: 2, by: "scandal" } : null));
note("power:deal", e => (e.phase === "exposed" ? { what: "A favor that had a price", weight: 2.5, by: "power", fed: true } : null));
note("corp:caught", () => ({ what: "A company's money in a girl's purse", weight: 2.5, by: "corporate", fed: true }));
note("finance:crook", e => (e.wound ? null : e.caught ? { what: "Shares you knew too much about", weight: 3, by: "finance", fed: true } : { what: "A trade that was a little too lucky", weight: 1.5, by: "finance", fed: true }));
note("trade:caught", e => (e.federal ? { what: "Suitcases heavier than the form", weight: 3, by: "trade", fed: true } : null));
note("phonestore:traced", () => ({ what: "A city box that went beep", weight: 2, by: "remote" }));
note("phonestore:remote", () => ({ what: "A city box that went quiet", weight: 1, by: "remote" }));
note("law:booked", e => (safe(() => ctx.fedprison.federal(e.charges).length, 0) ? { what: "Something with the word federal on it", weight: 3, by: "law", fed: true } : null));
on("law:release", e => { if (e && (e.how === "served" || e.how === "fed")) evidence.answered("law"); });
// (the Bureau's own knock: one van, so the raid waits its days too)
on("phonestore:bureau", e => { if (e && e.knock) { P.last = P.t; saveSoon(); } });

// (a new phone from Kumquat is a phone: the old Mini goes back in the drawer)
on("phonestore:buy", () => { if (P.box && P.box.phone) { P.box.phone = false; saveSoon(); } });

// ── her clock: seconds of play; a night she sleeps is a night ──
function clock(dt) {
    P.t += dt; const h = WORLD.hour(); if (h != null && RT.hour != null) { const d = ((h - RT.hour) % 24 + 24) % 24; if (d > 0.6 && d < 14) P.t += d / 24 * E.DAY; } RT.hour = h;
}
/** The neighbor's word: a passer-by near home, Ima in the kitchen, and if she meets nobody, a message. */
function word(dt) {
    RT.wordT += dt; const F = ctx.foot, done = (how, by) => { P.word = "said"; RT.wordT = 0; log("word", { how }); saveSoon(); if (by) setTimeout(() => safe(() => { if (F.active && ctx.state === "footRun") F.say(F.obj, RW.lulu[P.n % 2], 3); }), 2600); };
    if (ctx.state === "footRun" && F && F.active && F.pos && !ctx.dialogOpen && ctx.homes && ctx.homes.pedNear) { const m = safe(() => ctx.homes.pedNear(F.pos.x, F.pos.z, 7, p => p.look !== "kid" && !p.lemonade && p.kind !== "kid"), null); if (m) { m.stop(4); m.face(F.pos.x, F.pos.z, 4); m.say(RW.word[(P.raids + P.items.length) % RW.word.length], 5); return done("street", true); } }
    const rt = ctx.state === "interior" ? current() : null; if (rt && rt.def.id === "luluHome" && rt.ready && !rt.busy && rt.t > 6 && rt.byId.ima && !ctx.dialogOpen) { rt.bubble(RW.wordIma, rt.byId.ima.p.obj, 5, { hold: true }); return done("ima"); }
    if (RT.wordT > 150) { say(RW.wordGlick); done("message"); }
}
/** Her own desk, in the room she is in: { rt, place } (Ima's house, or a home of her own). */
export function atDesk() { const rt = ctx.state === "interior" ? current() : null, D = rt && !rt.disposed && rt.ready && !rt.leaving ? rt.data.desk : null; return D && (D.P.id === "home" || D.P.id === "mine") ? { rt, D } : null; }

export function tick(dt) {
    if (!live()) return; clock(dt); const q = quiet();
    const ev = RT.busy ? "" : E.roll(P, { quiet: q, theirs: safe(() => ctx.phonestore.bureau().step, 0) > 0 || BU.busy });
    if (ev) { saveSoon(); if (ev === "word") { P.word = "ask"; RT.wordT = 0; tell("word"); } else if (ev === "letter") { say(RW.letter); tell("letter"); } else if (ev === "cold") { say(RW.cold); tell("cold"); redesk(); } else if (ev === "old") { say(RW.old); tell("old"); redesk(); } else tell(ev); }
    if (P.stage === 1 && P.word === "ask" && !q) word(dt);
    const here = P.stage === 3 && !RT.busy && !ctx.dialogOpen && !ctx.paused ? atDesk() : null;
    if (here && here.rt.t > 2.5 && !here.rt.busy && !here.rt.mode && !here.rt.lock && !here.rt.auto && E.knock(P, { home: true, hour: WORLD.hour(), quiet: q })) { RT.busy = true; scene(here.rt, here.D).catch(e => console.error("[raid] scene", e)).finally(() => { RT.busy = false; saveSoon(); }); }
}
let keep = 0;
hook("hud", dt => { RT.t += dt || 0.033; if (RT.t < 1) return; const d = RT.t; RT.t = 0; try { tick(d); } catch (e) { console.error("[raid] tick", e); } if ((keep += d) > 20) { keep = 0; if (P.items.length || P.stage || P.box || P.gigs.plays) saveSoon(); } });
on("title", () => { RT.hour = null; });

/** The door in their faces: out the back she goes, and the nice policeman is on the sidewalk (foot's own chase, law's own arrest). */
let outside = 0, why0 = RW.shutCharge;
/** Out of a room with a policeman behind her (the door shut on the Bureau, cookies that were seen, a crate that was). */
export function runOut(rt, charge) { why0 = charge; outside = 12; const was = force.escape; force.escape = false; Promise.resolve(rt.leave()).finally(() => { force.escape = was; }); }
export function shutOut(rt) { E.shutDoor(P); saveSoon(); tell("door"); rt.bubble(RW.back, rt.lulu.obj, 2.4, { hold: true }); rt.wait(1.2).then(() => { if (!rt.disposed) runOut(rt, RW.shutCharge); }); }
hook("hud", dt => { if (!outside) return; outside = Math.max(0, outside - (dt || 0.033)); const F = ctx.foot; if (ctx.state === "footRun" && F && F.active && F.pos && F.phase === "walk" && F.startChase && safe(() => F.startChase({ x: F.pos.x + 8, z: F.pos.z + 5 }, { charges: [why0] }), false)) outside = 0; });

// ── it is taken, it comes back ──
/** They carry it out. f: evidence.js › find. */
export function carryOff(f, paid) { E.take(P, f, SV.own.filter(id => !R.gone(SV, id)));          // (what she forgot on a bench isn't in the house)
    P.floor = false; saveSoon(); emit("phonestore:model", { id: "mini" }); emit("stat", { id: "computerRaids", n: 1 }); tell("taken", { size: Math.round(f.size), took: f.took, phone: true, paid }); setTimeout(() => { if (P.box) say(RW.where); }, 9000); }
/** The desk in the room she is in is set up again (what stands on it has changed). */
export function redesk() { safe(() => RT.place()); }
/** how: "signed" | "lawyer" | "clerk" | "grab" */
export function giveBack(how) {
    if (!P.box) return false; E.home(P); saveSoon(); emit("phonestore:model", { id: safe(() => ctx.phonestore.model().id, "mini") }); redesk(); H.toast(RW.got, "gold", { key: "raidBack" }); tell("back", { how }); return true;
}
/** A lawyer has the box sent home. i: his tier → { ok, line } */
export function lawyerRow() { const n = 4 + (P.box ? P.box.size : 0) / 3; return LAWYER_TIERS.map((t, i) => ({ i, t, fee: Math.max(20, Math.round(lawyerFee(t, n) * E.WAYS.lawyer)) })); }
export function lawyer(i) {
    const x = lawyerRow()[i]; if (!P.box || !x) return { ok: false, line: "" }; if (!wallet.spend(x.fee)) return { ok: false, line: RW.law.poor }; const bad = E.dice(P) < x.t.blunder; saveSoon(); log("lawyer", { i, fee: x.fee, bad });
    if (bad) return { ok: false, line: RW.law.bad[P.n % 2] }; giveBack("lawyer"); return { ok: true, line: RW.law.ok(x.t.name) };
}
on("boot", () => { safe(() => ctx.phone.add({ kind: "person", id: "raidLawyer", order: 20, visible: () => live() && !!P.box, row: () => ({ icon: "🤵", color: "#455A64", title: RW.law.title, sub: RW.law.sub }), render: drawLawyer })); });
function drawLawyer(el, api) {
    if (!P.box) { el.innerHTML = `<p class="lp-note">${RW.got}</p>`; return; }
    el.innerHTML = `<p class="lp-note">${RW.law.ask}</p>` + lawyerRow().map(x => `<button class="btn lp-row" data-raidlaw="${x.i}"><span class="lp-tx"><b>${x.t.name}</b><small>${x.t.tag.replace(" — ", ", ")}</small></span><span class="lp-meta">${x.fee} 💰</span></button>`).join("");
    el.querySelectorAll("[data-raidlaw]").forEach(b => b.addEventListener("click", () => { const r = lawyer(+b.dataset.raidlaw), t = api && api.toast ? api.toast : x => H.toast(x); t(r.line); if (r.ok) drawLawyer(el, api); }));
}
/** 📍 The way to the evidence room: the precinct nearest to her on this side of the ocean. → its pin | "" */
export function precinct() { return safe(() => ctx.pins.list().filter(p => /:precinct$/.test(p.id)).map(p => ({ id: p.id, d: safe(() => ctx.pins.target(p.id).d, 1e9) })).sort((a, b) => a.d - b.d)[0].id, ""); }
/** Why she can't go this minute (nothing is locked for good: it says when). "" = she can. */
export const notNow = () => (WORLD.abroad() ? RW.way.abroad : WORLD.hunted() ? RW.way.hunted : "");
// (the Bureau's message has the way under it, as long as something of hers is there)
on("boot", () => { safe(() => ctx.phone.add({ kind: "notice", id: "raidWay", order: 33, visible: () => live() && !!P.box, thread: () => RW.where.thread, row: () => ({ icon: "📦", color: "#546E7A", title: RW.way.title, sub: notNow() || RW.way.sub }), render: (el, api) => {
    const w = notNow(); el.innerHTML = `<button class="btn lp-row" data-raidway="1"${w ? " disabled" : ""}><span class="lp-tx"><b>${RW.way.go}</b><small>${w || RW.way.steps[P.box ? P.box.step : 0]}</small></span></button>`;
    el.firstChild.addEventListener("click", () => { const id = precinct(); if (id && ctx.pins.ping(id, { from: "raid" })) { const t = api && api.toast ? api.toast : x => H.toast(x); t(RW.way.on); } }); } })); });

/** What the empty desk says when she asks it. */
export const why = () => (P.box && P.box.ids.length ? "box" : P.held ? "getzel" : "");
export const raidInfo = () => ({ on: live(), stage: live() ? P.stage : 0, away: live() && !!P.box });
export const raidDebug = { precinct, notNow, runOut, P, RT, E, tick, giveBack, lawyer, lawyerRow, quiet, atDesk, word, carryOff, redesk, why };
export { E, R };
