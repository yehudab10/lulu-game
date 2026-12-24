// features/bigjobs/piano.js — 🎹 THE PIANO, from Lakewood to a fifth floor in Midwood. Steps (S.job.step):
//   go    to Lakewood (or Fishel, who has the same piano without a grandmother in it) · load  a strap at each corner, as many as she likes ·
//   tow   down the highway: tow.js · up  four flights, a neighbor on each landing: stairs.js · then Mrs. Perlstein listens, and pays.
import { ctx } from "../../core/ctx.js";
import { choose } from "../../core/dialog.js";
import { PIANO as D, JOBS, STAIRS } from "./data.js";
import { S, wallet, saveSoon, at, inTown, me, dist, onFoot, text, heSays, herSay, tell, ask, line, pin, pick, askOf, roll, note as log } from "./state.js";
import { Actor, spot, actors } from "./street.js";
import * as Tow from "./tow.js";
import { note, crash } from "./music.js";
import { enterRoom } from "./room.js";
import { CROOKED } from "./rules.js";

const P = { yossel: null, fishel: null, kerb: null, boss: null };
export const piano_ = P;
const job = Tow.job;

export function start(j) { Object.assign(j, { step: "go", tied: [false, false, false, false], tune: 1, floor: 0, off: 0, total: 0, bonks: 0, peace: 0, swap: 0, fishel: 0 }); saveSoon(); }

/** The kerb in Lakewood where the trailer stands: a free stretch by the garage, the same one while she's in town. */
function kerb() {
    if (!inTown("lakewood")) { P.kerb = null; return null; } if (P.kerb) return P.kerb; const n = at("lakewood", D.from.near); if (!n) return null;
    const k = ctx.town.curbSpot({ len: 9, near: n, minD: 0, maxD: 90, still: true, closest: true }) || ctx.town.curbSpot({ len: 7, near: n, minD: 0, maxD: 160, closest: true, edge: true }); if (!k) return null;
    // (which side is the sidewalk: the one nearer the houses — away from the middle of the street)
    const m = ctx.world.road.point(k.s, 0, {}), l = Math.hypot(k.x - m.x, k.z - m.z) || 1; P.kerb = { x: k.x, z: k.z, h: k.h, ox: (k.x - m.x) / l, oz: (k.z - m.z) / l, s: k.s, d: k.d }; return P.kerb;
}
const nephew = { name: D.yossel.name, emoji: "🧢", color: "#F9A825", key: "npcMan", colors: D.yossel.colors, wear: D.yossel.wear };
/** The street in front of her stairs. */
export const door = () => at(D.door.town, D.door.local);

function people(j) {
    const load = /^(go|load|hitch)$/.test(j.step);
    if (load && !P.yossel) P.yossel = new Actor(Object.assign({}, nephew, { far: 110, place: () => { const k = kerb(); if (!k) return null; const f = { x: Math.sin(k.h), z: Math.cos(k.h) }; return { x: k.x + k.ox * 2.7 + f.x * 1.4, z: k.z + k.oz * 2.7 + f.z * 1.4, h: Math.atan2(-k.ox, -k.oz) }; } }));
    if (!load && P.yossel) { P.yossel.remove(); P.yossel = null; }
    // Fishel comes by while she's still in Midwood and hasn't left for Lakewood
    const want = j.step === "go" && !j.fishel && inTown("midwood"); if (want && !P.fishel) { const f = D.fishel, J = JOBS.piano.at; P.fishel = new Actor({ name: f.name, emoji: f.emoji, color: f.color, key: "npcMan", colors: f.colors, wear: f.wear, town: "midwood", local: [J.local[0] - 9, J.local[1] - 0.4], face: J.face }); }
    if (!want && P.fishel) { P.fishel.remove(); P.fishel = null; }
    // the one whose piano it is waits at the door from the day it's on its way
    const boss = /^(tow|up)$/.test(j.step); if (boss && !P.boss) { const w = askOf("piano", j.ed); P.boss = new Actor(Object.assign({}, w, { town: D.door.town, local: [D.door.local[0] + 2.4, D.door.local[1] - 1.2], face: D.door.face })); }
    if (!boss && P.boss) { P.boss.remove(); P.boss = null; }
}
export function clear() { for (const k of ["yossel", "fishel", "boss"]) if (P[k]) { P[k].remove(); P[k] = null; } Tow.drop(); P.kerb = null; }

/** Is she (or the trailer) by the stairs? */
const atDoor = r => { const d = door(); if (!d) return false; const p = ctx.foot && ctx.foot.active ? me() : ctx.car && ctx.car.pos; return !!p && dist(p, d.x, d.z) < r; };
/** How far it was really TOWED. A fresh start puts her at her own door with the car, a coach or a helicopter brings her there too: the trailer stood in her
 *  driveway in perfect tune, five miles for nothing. Less than FAR and suddenly in Midwood → it's still with Yossel, straps and all. */
export const FAR = 3000;
export function rolled(j, x, z, d = door()) {
    if (!(Math.abs(x) < 1e8)) return true;          // (the trailer isn't put behind the car yet)
    if (!j.p) { j.p = [x, z]; j.far = j.far || FAR; return true; }      // (a job from before this was counted)
    const m = Math.hypot(x - j.p[0], z - j.p[1]);
    if (m > 250 && !d) return true;                // (Midwood isn't there yet: ask again)
    if (m > 250 && Math.hypot(x - d.x, z - d.z) < 900 && (j.far || 0) < FAR) { j.step = "load"; j.p = null; j.far = 0; saveSoon(); return false; }
    if (m <= 250) j.far = (j.far || 0) + m; j.p = [Math.round(x), Math.round(z)]; if ((j.pt = ((j.pt | 0) + 1) % 20) === 0) saveSoon(); return true;
}
export function tick(dt) {
    const j = job(); if (!j) return clear(); people(j);
    if (j.step === "tow" && Tow.T.g && !rolled(j, Tow.T.x, Tow.T.z)) { log("back", {}); text(D.yossel.name, "🧢", D.yossel.back, "#F9A825"); return; }
    if (/^(go|load|hitch)$/.test(j.step)) { const k = kerb(); if (k) { if (!Tow.T.g || Math.hypot(Tow.T.x - k.x, Tow.T.z - k.z) > 0.1) Tow.put(k.x, k.z, k.h); Tow.look(); if (j.step === "go" && me() && dist(me(), k.x, k.z) < 16) { j.step = "load"; saveSoon(); if (P.yossel) P.yossel.say(D.yossel.hi, 5); } } else if (Tow.T.g) Tow.drop(); }
    if (j.step === "go" || j.step === "load") { pin({ name: D.from.name, town: "lakewood", local: D.from.near }); line(j.step === "go" ? D.line.go : j.tied.every(Boolean) ? D.line.hitch : D.line.load(Tow.straps()), "🎹"); }
    else if (j.step === "tow" || j.step === "up") { pin({ name: "The stairs, Avenue M", town: D.door.town, local: D.door.local }); line(j.step === "tow" ? D.line.tow : D.line.up, "🎹"); }
    if (P.fishel && P.fishel.p && !P.hey && me() && dist(me(), P.fishel.at.x, P.fishel.at.z) < 12) { P.hey = true; P.fishel.say(D.fishel.call, 4); }
}

/** A strap over it at corner i. */
export function tie(i) { const j = job(); if (!j || j.tied[i]) return; j.tied[i] = true; saveSoon(); Tow.look(); const n = Tow.straps(); note(n * 3 - 3, 1, 0.09); herSay(D.ring[n - 1], 2.6); if (ctx.foot.person && ctx.foot.person.act) ctx.foot.person.act("reach"); log("strap", { n }); }
async function yossel() {
    const j = job(); if (!j || !P.yossel) return; const w = Object.assign({}, nephew, { p: P.yossel.p }), n = Tow.straps(), left = 4 - n;
    const i = await ask(w, D.yossel.hitch(n), left ? D.yossel.hitchOpts : D.yossel.hitchOpts.slice(0, 1).concat(["Not yet"])); if (i !== 0) return;
    const c = ctx.foot.parkedCar; if (!c || dist(c, Tow.T.x, Tow.T.z) > 70) return tell(w, D.yossel.noCar);
    j.step = "tow"; j.p = [Tow.T.x, Tow.T.z]; j.far = 0; saveSoon(); log("hitch", { n }); note(0, 1, 0.1); setTimeout(() => note(1, 1, 0.1), 350); await tell(w, D.yossel.go);
}
async function fishel() {
    const j = job(), f = D.fishel, a = P.fishel; if (!j || !a) return; const w = { name: f.name, emoji: f.emoji, color: f.color, p: a.p }, n = CROOKED.piano.cost, i = await ask(w, f.ask, f.opts(n));
    if (i === 0) { if (!wallet.spend(n)) return tell(w, f.broke); j.swap = 1; j.fishel = 1; j.tune = 0.9; j.step = "up"; j.u = roll(); saveSoon(); log("swap", {}); return tell(w, f.yes); }
    j.fishel = 1; saveSoon(); a.say(f.no, 4);
}
/** The trailer's at the kerb (or Fishel's boys were): in they go. */
async function up() {
    const j = job(); if (!j) return; if (j.step === "tow") { j.step = "up"; saveSoon(); crash(j.tune, 0.03); }
    enterRoom("bjStairs", door());
}
/** Her piano at the door: how it sounds before anybody touches it. */
async function boss() { const j = job(); if (!j || !P.boss) return; const w = Object.assign(askOf("piano", j.ed), { p: P.boss.p }); await tell(w, j.step === "up" ? "It's at the bottom. I'm at the top. In my heart." : "Is it in one piece? Bring it to the door. I'll go up and be nervous from there."); }

export function wire() {
    Tow.wire();
    Tow.RINGS.forEach((_, i) => spot({ id: "ring" + i, r: 1.25, short: "TIE", pos: () => { const j = job(); if (!j || j.step !== "load" || j.tied[i] || !Tow.T.g) return null; const [x, z] = Tow.RINGS[i]; return Tow.world(x * 1.65, z * 1.25); }, label: () => D.ringBtn, act: () => tie(i) }));
    spot({ id: "yossel", r: 1.9, pos: () => (P.yossel && P.yossel.p && job() && job().step === "load" ? P.yossel.p.obj.position : null), label: () => (Tow.straps() ? "Yossel · hitch it" : "Talk to Yossel"), act: yossel });
    spot({ id: "fishel", r: 2.2, person: true, pos: () => (P.fishel && P.fishel.p ? P.fishel.p.obj.position : null), label: () => "Talk to Fishel", act: fishel });
    spot({ id: "stairs", r: 2.4, short: "GO IN", pos: () => { const j = job(); if (!j || !/^(tow|up)$/.test(j.step)) return null; const d = door(); return d && (j.step === "up" || dist(Tow.T, d.x, d.z) < 60) ? d : null; }, label: () => (job().floor ? `Back to the stairs (floor ${job().floor + 1})` : "Take it upstairs"), act: up });
    spot({ id: "pianoBoss", r: 2.0, pos: () => (P.boss && P.boss.p ? P.boss.p.obj.position : null), label: () => "Talk to " + askOf("piano", job() ? job().ed : 0).name, act: boss });
}
