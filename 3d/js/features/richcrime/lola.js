// features/richcrime/lola.js — 👯 LOLA, who looks almost like her (roadmap 94 c). She hangs about a lamppost up the street from the table, in
// sunglasses. She'll do the hours for coins, and she asks who to be. While she works she really is there, picking up litter; if Lulu turns up
// beside her, people count to two. Then it's over, and what comes of it depends on who she was told to be (rules.js › lolaFate): nothing ·
// Volunteer of the Month · forty-one autographs and the pizza line · the front page · she went and told the judge the truth.
// After a few jobs SHE has hours to do, and asks for a Lulu.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { choose, say } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { shared } from "../../core/save.js";
import { WITNESSES } from "../law/court.js";
import { tone } from "../interiors/fx.js";
import { S, emit, saveSoon, wallet, here, holy, fill, pick, roll, note, letter, warrant, story, did, owe, herName, onDay, onSecond } from "./state.js";
import { LOLA, LOLA_L as T, VEST_L } from "./data.js";
import { lolaPrice, lolaFate, bluffP, tabOf } from "./rules.js";
import { W, PLUG, at, give, end, hers, chip } from "./site.js";
import { VEST_ID } from "./vest.js";

export const B = { p: null, x: 0, z: 0, home: null, to: null, bend: 0, sus: 0, hissT: 0, saidT: 5, busy: false, bit: null, mode: "" };
if (!S.lola || typeof S.lola !== "object") S.lola = { n: 0, turns: 0, free: 0, around: -1, met: 0, job: null };
const L = S.lola, O = () => ({ emoji: T.emoji, color: T.color, person: B.p });
export const working = () => !!L.job;
const HAIR = ["#D9772B", "#A9531F", "#6E3F22"];      // (the first time she got the hair wrong; by the third she's nearly there)

/** Her figure: the same Lulu, in almost the same clothes, in the wrong hair and a size up. */
export function figure({ vest = false } = {}) {
    const mine = shared.get().luluHair, near = HAIR[Math.min(HAIR.length - 1, L.n | 0)], C = ctx.clothes, o = C && C.current ? Object.assign({}, C.current()) : {};
    delete o.outer; if (vest) o.acc = VEST_ID; else o.acc = "mw_shades"; if (!o.top) o.top = "";
    const p = spawnPerson("luluPerson", { colors: { Hair: (L.n | 0) >= 3 && mine ? mine : near }, outfit: C ? o : false, scale: 1.045 }); p.idleOn = true; p.obj.name = "Lola"; return p;
}
WITNESSES.rc_lola = () => figure();
function put(mode) { if (B.p) { B.p.obj.removeFromParent(); B.p = null; } B.mode = mode; if (!mode) return; const p = B.p = figure({ vest: mode === "work" }); p.obj.position.set(B.x, 0.05, B.z); ctx.scene.add(p.obj); }
/** Her lamppost: up the street, on the other side of the door from the table. */
function lamppost() { const s = -Math.sign(W.place.a) || 1; for (const a of [14, 16, 12, 18, 20, 10]) { const p = at(s * a, 2.5); if (p) return p; } return at(-W.place.a, 2) || W.place; }

// ── hiring her ──
async function talk() {
    const s = S.svc; if (!B.p || B.busy) return; if (!s) return B.busy = false; B.busy = true;
    try {
        if (!s.forLola && (L.n | 0) >= LOLA.turn * ((L.turns | 0) + 1)) { if (await turn()) return; }
        B.p.act(L.met ? "wave" : "whisper"); await say(T.name, L.met ? T.again[(L.n | 0) % T.again.length] : T.first, O()); L.met = 1; saveSoon();
        const left = Math.max(1, s.hours - s.done), price = L.free > 0 ? 0 : lolaPrice(left, L.n | 0); let asked = false;
        for (let g = 0; g < 4; g++) {
            const rows = [[price ? T.rows.hire(price) : "Send Lola instead · on the house", "hire"], [T.rows.face, "face"], [T.rows.who, "who"], [T.rows.no, "no"]];
            const i = await choose(T.name, asked ? "So? Which one of us is bending?" : price ? T.offer(price, left) : T.free, rows.map(r => r[0]), O()), w = i >= 0 ? rows[i][1] : "no"; asked = true;
            if (w === "face") { B.p.act("no"); await say(T.name, pick(T.face), O()); continue; }
            if (w === "who") { B.p.act("whisper"); await say(T.name, T.who, O()); continue; }
            if (w !== "hire") { await say(T.name, T.no, O()); return; }
            if (price && !wallet.spend(price)) { B.p.act("shrug"); await say(T.name, T.broke(price), O()); return; }
            if (!price) L.free--;
            const j = await choose(T.name, T.how, T.howOpts, O()), how = ["nice", "quiet", "me"][Math.max(0, j)]; B.p.act(how === "quiet" ? "nod" : how === "me" ? "dance" : "hug");
            await say(T.name, T.howYes[how], O()); await say(T.name, T.rule, O()); hire(how, price); return;
        }
    } finally { B.busy = false; }
}
export function hire(how, price = 0) {
    const s = S.svc; if (!s) return false; const left = Math.max(1, s.hours - s.done);
    L.job = { how, hours: left, done: 0, t: 0, price, blown: 0 }; s.on = false; saveSoon(); note("hired", { how, price }); emit("richcrime:lola", { phase: "hired", how, price }); did("lola", { crooked: 1 }, [], "trade");
    if (B.p) put("work"); chip(); return true;
}
/** The hours go by while Lulu is anywhere else (a second of play at a time). */
onSecond(dt => {
    const j = L.job; if (!j || !S.svc || holy()) return; j.t += dt;
    if (j.t >= LOLA.perPiece) { j.t = 0; j.done++; S.svc.done = Math.min(S.svc.hours, S.svc.done + 1); S.svc.since = S.played; saveSoon(); }
    if (j.done >= j.hours) finish();
});
export function finish(force = null) {
    const j = L.job, s = S.svc; if (!j) return ""; const f = force || lolaFate(j.how, roll(), L.n | 0); L.job = null; L.n = (L.n | 0) + 1; L.last = f;
    if (s) { s.byLola = 1; end("done"); } S.sheet.byLola = (S.sheet.byLola | 0) + 1; note("lola", { how: j.how, fate: f });
    if (f === "star") { letter(T.name, T.star, T.emoji, T.color); L.crown = 1; did("lolaStar", { kind: 2, trusted: 1 }, ["gold"]); }
    else if (f === "signs") { const n = tabOf(roll()); owe(n, "the pizza line"); letter(T.name, T.signs(n), T.emoji, T.color); L.around = S.played + LOLA.around; did("lolaSigns", { wild: 1 }, ["gold"]); }
    else if (f === "photo") { letter(T.name, T.photo, T.emoji, T.color); story(T.photoHead(herName().toUpperCase())); L.around = S.played + LOLA.around; }
    else if (f === "truth") { letter(T.name, T.truth, T.emoji, T.color); warrant(LOLA.charge); }
    else letter(T.name, T.ok, T.emoji, T.color);
    emit("richcrime:lola", { phase: "done", how: f }); saveSoon(); if (B.p) put(""); return f;
}

// ── two of them ──
/** The two of them side by side in front of the table, faces to it: the picture is what Mrs. Wasserman sees. */
function lineUp() {
    const F = ctx.foot.debug.F, a = W.dir(-0.4, 1.75), b = W.dir(0.4, 1.75), h = W.place.h + Math.PI; if (!F) return;
    dissolve(() => { F.pos.x = a.x; F.pos.z = a.z; F.h = h; if (F.lulu) { F.lulu.obj.position.set(a.x, F.lulu.obj.position.y, a.z); F.lulu.obj.rotation.y = h; } B.x = b.x; B.z = b.z; B.to = null; if (B.p) { B.p.obj.position.set(b.x, 0.05, b.z); B.p.obj.rotation.y = h; } B.shot = true; });
}
const _f = new THREE.Vector3(), _l = new THREE.Vector3();
function shot() {
    if (!B.shot || !W.g) return null; const up = innerHeight > innerWidth, a = W.dir(up ? -1.3 : -1.05, up ? -1.15 : -0.45), l = W.dir(0.02, 1.75); _f.set(a.x, up ? 1.75 : 1.7, a.z); _l.set(l.x, up ? 0.85 : 0.98, l.z); return { from: _f, look: _l, fov: up ? 60 : 50, rate: 60 };
}
async function caught() {
    if (B.busy || W.busy || !L.job) return; B.busy = W.busy = true; W.up = true; const n = L.n | 0, boss = { emoji: VEST_L.emoji, color: VEST_L.color, person: W.boss, framed: true };
    try {
        tone(220, 0.4, "sawtooth", 0.05, 160); lineUp(); W.boss.act("look"); const i = await choose(VEST_L.boss, T.two, T.twoOpts, boss), what = ["sisters", "fake", "back"][Math.max(0, i)], ok = roll() < bluffP(what, L.blown | 0), me = ctx.foot.debug.F && ctx.foot.debug.F.lulu;
        if (me) me.act(what === "back" ? "tiptoe" : what === "fake" ? "panic" : "hug"); if (B.p) B.p.act(what === "sisters" ? "hug" : "panic");
        W.boss.act(ok ? "nod" : "point"); await say(VEST_L.boss, T[what][ok ? "yes" : "no"], boss); L.blown = (L.blown | 0) + 1; note("two", { what, ok }); emit("richcrime:lola", { phase: "seen", how: ok ? what : "caught" });
        if (!ok) {
            const s = S.svc, left = Math.min(28, Math.max(1, s.hours - s.done) + LOLA.extra); L.job = null; L.n = n + 1; Object.assign(s, { hours: left, done: 0, breaks: 0, since: S.played, told: "", met: 1 }); saveSoon();
            warrant(LOLA.charge); story(T.caughtHead(herName().toUpperCase())); L.around = S.played + LOLA.around; put(""); B.gone = 1; return;
        }
        if (what === "fake") { const s = S.svc, half = Math.ceil((s.hours - s.done) / 2); L.job = null; L.n = n + 1; s.hours = s.done + half; saveSoon(); put(""); B.gone = 1; hers("Half. I got caught and I got a DISCOUNT.", 3); return; }
        B.sus = -6;
    } finally { B.busy = W.busy = false; W.up = false; B.shot = false; }
}
/** She needs a Lulu. → true when that was the whole conversation */
async function turn() {
    const h = LOLA.turnHours; B.p.act("whisper"); const i = await choose(T.name, T.turnAsk(h), T.turnOpts, O()); L.turns = (L.turns | 0) + 1; saveSoon();
    if (i !== 0) { B.p.act("nod"); await say(T.name, T.turnNo, O()); return false; }
    B.p.act("hug"); await say(T.name, T.turnYes, O()); L.owed = { hours: h }; note("turn", {}); emit("richcrime:lola", { phase: "turn" }); return true;
}
PLUG.done = async () => { L.free = (L.free | 0) + 1; L.owed = null; saveSoon(); did("lolaTurn", { kind: 1, wild: 1 }, []); emit("richcrime:lola", { phase: "swapped" }); letter(T.name, T.turnDone, T.emoji, T.color); };
/** (her own service is over → Lola's hours, if she promised) */
on("richcrime:service", e => { if (e && e.phase === "done" && L.owed && !S.svc) { const h = L.owed.hours; setTimeout(() => { if (!S.svc && L.owed) { give(0, [], { hours: h, forLola: true }); letter(T.name, `My ${h} hours start now. Same table. Tell her you're me. Tell her with your HIPS.`, T.emoji, T.color); } }, 1500); } });

// ── every frame she's near ──
PLUG.drop = () => { put(""); B.home = null; B.sus = 0; B.gone = 0; };
PLUG.tick = (dt, w, f) => {
    if (!W.place || !models.luluPerson) return; const s = S.svc, mode = !s || s.forLola || holy() || B.gone ? "" : L.job ? "work" : s.done >= s.hours ? "" : "idle";
    if (!B.home) { B.home = lamppost(); if (!B.home) return; B.x = B.home.x; B.z = B.home.z; } if (mode !== B.mode && !B.busy) { put(mode); B.to = null; }
    const p = B.p; if (!p) return; const d = f ? Math.hypot(f.x - B.x, f.z - B.z) : 99; let walk = 0;
    if (mode === "work" && !B.busy) {
        if (B.bend > 0) { B.bend -= dt; if (B.bend <= 0 && B.bit) { B.bit.removeFromParent(); B.bit = null; } }
        else if (!B.to) { for (let i = 0; i < 8 && !B.to; i++) { const q = at((Math.random() * 2 - 1) * 15 - W.place.a * 0.3, 1.9 + Math.random() * 1.2); if (q && Math.hypot(q.x - W.place.x, q.z - W.place.z) > 2.4) B.to = q; } }
        else { const dx = B.to.x - B.x, dz = B.to.z - B.z, m = Math.hypot(dx, dz); if (m < 0.25) { B.to = null; B.bend = 1.1; p.act("place", 0.9); } else { walk = 1.15; B.x += dx / m * Math.min(m, walk * dt); B.z += dz / m * Math.min(m, walk * dt); p.face(B.to.x, B.to.z, dt, 7); } }
    } else if (B.shot) p.obj.rotation.y = W.place.h + Math.PI; else if (d < 12 && f) p.face(f.x, f.z, dt, 5); else if (B.home) p.obj.rotation.y = B.home.h;
    p.obj.position.set(B.x, 0.05, B.z); if (d < 45) p.update(dt, { walk, talk: B.busy });
    if (!f || B.busy || ctx.dialogOpen) return;
    if (mode === "idle") { if ((B.saidT -= dt) <= 0 && d < 10 && d > 2 && !W.busy) { B.saidT = 26; p.act("wave"); ctx.foot.say(p.obj, pick(T.psst), 2.6, { y: 1.75 }); } return; }
    // two Lulus on one block: somebody is counting
    B.sus = Math.max(-6, d < LOLA.sees && W.boss ? B.sus + dt : B.sus - dt * 0.6); if (B.sus > 0.4 && (B.hissT -= dt) <= 0) { B.hissT = 2.6; if (B.sus < LOLA.secs * 0.55) ctx.foot.say(p.obj, pick(T.hiss), 2.3, { y: 1.75 }); else if (W.boss) { W.boss.act("look"); ctx.foot.say(W.boss.obj, pick(T.bossSees), 2.3, { y: 1.7 }); } try { ctx.homes.stare(12, 3, null); } catch (e) { /* nobody out */ } }
    if (B.sus > LOLA.secs) { B.sus = 0; caught(); }
};
on("boot", () => {
    if (ctx.foot && ctx.foot.addFrame) ctx.foot.addFrame(shot);
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.2, short: "TALK", pos: () => (B.p && B.mode === "idle" && !B.busy && !W.busy && ctx.foot.active ? { x: B.x, z: B.z } : null), label: () => `💬 ${T.name}`, act: () => { talk(); } });
    // (she is on friends' screens too, while she's out there being somebody: a field on Lulu's own update)
    try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("rc_lola", { model: "luluPerson", source: () => (B.p && B.p.obj.parent ? [{ x: B.x, z: B.z, h: B.p.obj.rotation.y }] : []) }); } catch (e) { /* alone */ }
});
// ── she's still about town for a few days: people mix them up ──
let mixT = 40;
onSecond(() => { if (S.played > (L.around | 0) || !here() || ctx.state !== "footRun" || holy()) return; if (--mixT > 0) return; mixT = 90; try { ctx.homes.stare(12, 1, T.street); } catch (e) { /* nobody out */ } });
export const lolaDebug = { B, talk, hire, finish, caught, turn, figure, put };
