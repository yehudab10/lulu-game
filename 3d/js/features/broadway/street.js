// features/broadway/street.js — 🪧 THE CORNER: the first two rungs are out on the square, by the theater's door. In the radiator (the theater's costume: anyone may), then
// with a hat: a tune, her steps on it (play.js), and New York, which stops for nobody, stopping. The better it goes the more of them stand round her.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { choose, say } from "../../core/dialog.js";
import { saveSoon } from "../../core/save.js";
import { payCareer } from "../careers/engine.js";
import { holyNow } from "../storefronts/hours.js";
import { synth, tone } from "../interiors/fx.js";
import { addTouchButton } from "../../input.js";
import { STYLES, SFX, applause } from "./sound.js";
import { pose, apply } from "./dance.js";
import { Bag } from "./kit.js";
import * as C from "./career.js";
import { car, wear } from "./onstage.js";
import { Play, auto } from "./play.js";
import { STYLE } from "./parts.js";
import { THEATER, on as onWall } from "../timessq/layout.js";

const BPM = 112, LEN = 46, N = 9;
/** Who's walking by today: what stops them. */
export const PASSING = [
    { id: "big", say: "Tourists. From somewhere with cows. They'll stop for anything BIG." },
    { id: "dry", say: "Office people, on their lunch. They've seen it all. Don't look impressed." },
    { id: "sweet", say: "Grandmothers off a bus. Be a sweetheart, they'll adopt you." },
];
export const WRONG = [
    ["A pigeon sat down on your head.", "Dance the PIGEON", "Ignore it. It ignores you.", "Introduce it to everybody"],
    ["A man asks you where the subway is. In the middle.", "Point with your whole leg", "\"You're standing on it.\"", "Dance him to the stairs"],
    ["Another radiator came out of a van.", "Challenge it. RIGHT NOW.", "\"I'm the older model.\"", "Hold its hand and go on"],
    ["The music stopped. The battery's dead.", "Be the music. Loudly.", "Go on. Exactly the same.", "Ask them to hum it"],
    ["A taxi honks at you. For a long time.", "Bow to the taxi", "Honk back. Politely.", "Blow him a kiss"],
];
const L = { radiator: "🪧 Put on the radiator", hat: "🎩 Dance for the hat", dark: "Not today. Even the pigeons are home.", who: "On the corner",
    end: { flop: "Even the pigeon left.", poor: "One man stopped. He was tying his shoe.", okay: "They slowed down. In New York that's applause.", good: "A CROWD! On a corner! Somebody asked if you were famous.", great: "They blocked the sidewalk. A cop came to move them, and he stayed." } };
const live = () => !!(ctx.broadway && ctx.broadway.on && ctx.manhattan && ctx.manhattan.in());
const place = () => { const p = onWall(THEATER.seg, THEATER.door - 4.9, 3.7), w = ctx.manhattan.toWorld(p.x, p.z), q = ctx.manhattan.toWorld(p.x + THEATER.nx, p.z + THEATER.nz); return { x: w.x, z: w.z, nx: q.x - w.x, nz: q.z - w.z }; };
/** Forty-six seconds of steps, phrases of eight beats (pure; r(k) 0 … 1). */
export function streetChart(r, every = 2) {
    const M = ["sway", "broadway", "jazz", "kick", "bounce", "tap", "fan", "step"], sp = 60 / BPM, dances = [], big = []; let k = 0;
    for (let b = 4; b * sp < LEN - 3; b += 8) dances.push({ t0: b * sp, t1: (b + 8) * sp, move: M[Math.floor(r(k++) * M.length)], i: 0, n: 1, rate: 1, off: 0 });
    const tw = 17 + r(50) * 8, w = WRONG[Math.floor(r(51) * WRONG.length)], o = [0, 1, 2].sort((a, b2) => r(60 + a) - r(60 + b2)); big.push({ k: "wrong", t0: tw, t: tw + 5, text: w[0], opts: o.map(j => w[1 + j]), style: o.map(j => STYLE[j]) });
    return { dances, moments: [...C.clear(C.notesOf(dances, t => t / sp, every, Math.floor(r(9) * 4)), big), ...big].sort((a, b) => (a.t0 || a.t) - (b.t0 || b.t)) };
}
export const D = { on: null, last: null, err: null, seed: null };

/** kind: "corner" (the radiator) | "hat". */
export async function perform(kind, quiet = false) {
    const F = ctx.foot.debug && ctx.foot.debug.F; if (!F || D.on || !live()) return null; const c = car(), rung = kind === "hat" ? 1 : 0, seed = D.seed != null ? D.seed : Math.random() * 1e6, r = k => { const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, who = PASSING[Math.floor(r(1) * 3)], ch = streetChart(k => r(100 + k), rung ? 2 : 4), p = F.lulu, A = place(), yaw = Math.atan2(A.nx, A.nz), par = p.obj.parent, y0 = p.obj.position.y;
    if (!quiet) await say(kind === "hat" ? "Lulu" : "Zipper man", kind === "hat" ? `Hat's down. Who's walking by? ${who.say}` : `In you go. Arms here. You hand out the show with your FEET. ${who.say}`, { emoji: kind === "hat" ? "🎩" : "🪧" }); if (!live() || ctx.state !== "footRun") return null;
    const off = wear(p, kind === "hat" ? ["tophat", "cane"] : ["radiator"]), mine = [], own = o => (mine.push(o), o), hat = new THREE.Group(), B = new Bag(); if (kind === "hat") B.cyl("#17131B", 0, 0.02, 0, 0.24, 0.03, { seg: 18 }).cyl("#17131B", 0, 0.12, 0, 0.15, 0.2, { seg: 18 }).cyl("#FFD54F", 0, 0.215, 0, 0.12, 0.02, { seg: 14 }); else B.slab("#FFF3D6", 0, 0.45, 0, 0.6, 0.9, 0.05, -0.2).slab("#C2185B", 0, 0.5, 0.045, 0.5, 0.6, 0.02, -0.2); hat.add(B.mesh(own)); hat.position.set(A.x + A.nx * 1.3 + A.nz * 1.0, 0.16, A.z + A.nz * 1.3 - A.nx * 1.0); hat.rotation.y = yaw; par.add(hat);
    const crowd = []; for (let i = 0; i < N && models.npcMan && models.npcWoman; i++) { const m = r(200 + i) < 0.5, q = spawnPerson(m ? "npcMan" : "npcWoman", { colors: { Top: ["#C62828", "#1565C0", "#2E7D32", "#6A1B9A", "#EF6C00", "#00838F"][Math.floor(r(220 + i) * 6)] } }); const a = (i % 2 ? 1 : -1) * (0.5 + Math.floor(i / 2) * 0.24), d = 3.1 + (i % 3) * 0.55, ax = A.nx * Math.cos(a) + A.nz * Math.sin(a), az = A.nz * Math.cos(a) - A.nx * Math.sin(a), s = i % 2 ? 1 : -1; q.obj.visible = false; par.add(q.obj); crowd.push({ p: q, x: A.x + ax * d, z: A.z + az * d, fx: A.x + ax * d + A.nz * s * 9, fz: A.z + az * d - A.nx * s * 9, k: 0, at: 0.42 + i * 0.05 }); }
    let t = -0.6, stop = false, quit = 0, next = -1; const play = new Play({ moments: ch.moments, mood: 0.42, house: who.id, noHook: true, now: () => t, on: (k, m, ok) => { if (k === "wrong") { play.cheer(ok === true ? pickOf(["They stopped!", "They're FILMING it!"], r(77)) : ok ? "Hm." : "They walked on."); if (ok === true) SFX.rimshot(); } if (k === "note" && play.streak && play.streak % 6 === 0) applause(0.7, 0.3); } });
    return new Promise(res => {
        const done = async why => {
            if (!D.on) return; D.on = null; play.end(); off(); hat.removeFromParent(); for (const q of crowd) q.p.obj.removeFromParent(); for (const m of mine) m.dispose(); if (why) return res(null);
            const R_ = C.played(c, { rung, mood: play.mood, acc: play.acc }, Date.now()); saveSoon(); const pay = payCareer(R_.want, kind === "hat" ? "in the hat" : "for the radiator", R_.k > 0.3); R_.pay = pay.n; D.last = R_; emit("broadway:played", { show: "street", rung, q: R_.q, fame: R_.fame, real: true, pay: pay.n });
            if (!quiet) { await say(L.who, L.end[R_.q], { emoji: rung ? "🎩" : "🪧" }); if (R_.up) await say("A woman with a clipboard", rung ? "You. With the hat. I'm Bluma, I run the stage in there. Come see me. Wipe your feet." : "I'm Bluma, from inside. My radiator never sold a ticket before. Next time leave the radiator. Take a hat.", { emoji: "📋" }); } res(R_);
        };
        const ok = ctx.foot.script({
            update(dt, P) {
                if (stop) return false; dt *= auto.speed; t += dt; F.pos.set ? (F.pos.x = A.x, F.pos.z = A.z) : 0; F.vel.set(0, 0, 0); const o = p.obj; o.position.set(A.x, y0, A.z); o.rotation.y = yaw; try { p.update(dt, { walk: 0, idle: false }); } catch (e) { /* */ }
                play.update(dt, P); const beat = Math.max(0, t) * BPM / 60, d = ch.dances.find(q => t >= q.t0 && t < q.t1), wrong = play.oops > 0, G = pose(wrong ? "shiver" : d ? d.move : t < 1 ? "still" : "sway", d && !wrong ? beat - d.t0 * BPM / 60 : beat, 0, 1, false); apply(p, G, 1); o.position.x += -A.nz * G.dx; o.position.z += A.nx * G.dx; o.rotation.y = yaw + G.yaw; o.position.y = y0 + G.hop;
                band(t, next, n => { next = n; });
                for (const q of crowd) { const want = play.mood > q.at ? 1 : 0; q.k = Math.max(0, Math.min(1, q.k + (want ? dt : -dt) / 3.2)); const ob = q.p.obj, going = q.k > 0 && q.k < 1; ob.visible = q.k > 0.02; if (!ob.visible) continue; const u = q.k * q.k * (3 - 2 * q.k); ob.position.set(q.fx + (q.x - q.fx) * u, y0, q.fz + (q.z - q.fz) * u); ob.rotation.y = going ? Math.atan2(want ? q.x - q.fx : q.fx - q.x, want ? q.z - q.fz : q.fz - q.z) : Math.atan2(A.x - q.x, A.z - q.z); q.p.update(dt, { walk: going ? 2.6 : 0, clap: !going && play.streak > 3 }); }
                if (P.back) { if (quit > 0) { stop = true; done("quit"); return false; } quit = 3; play.cheer("Again = stop"); } if (quit > 0) quit -= dt;
                if (t > LEN) { stop = true; if (play.mood > 0.5) applause(2, 0.6); setTimeout(() => done(), 60); return false; } return true;
            },
            camera(dt) { const cam = ctx.camera, up = window.innerWidth < window.innerHeight, d = up ? 6.6 : 4.9, sx = Math.sin(t * 0.13) * 0.5; _c.set(A.x + A.nx * d + A.nz * sx * d * 0.4, 0, A.z + A.nz * d - A.nx * sx * d * 0.4); const y = y0; cam.position.lerp(_c.setY(y + 2.3), Math.min(1, dt * 3.4)); if (cam.position.distanceTo(_c) > 12) cam.position.copy(_c); cam.lookAt(A.x, y + (up ? 0.2 : 0.55), A.z); return true; },
            abort() { stop = true; done("abort"); },
        });
        if (!ok) { D.on = 1; done("no"); } else D.on = { play, chart: ch, get t() { return t; }, set t(v) { t = v; }, crowd, who };
    });
}
const _c = new THREE.Vector3(), pickOf = (a, k) => a[Math.floor(k * a.length)];
/** Two-bar organ: the overture, thin and brave. */
function band(t, next, set) { if (!synth()) return; const n = Math.floor((t + 0.12) * BPM / 60); if (n < 0) return; if (n - next > 3) next = n - 1; while (next < n) { next++; const sp = 60 / BPM, w0 = Math.max(0, next * sp - t); STYLES.overture(next, (f, w, l, type, v) => { if (f) tone(f, l * sp, type, v * 1.1, 0, w0 + w * sp); }); } set(next); }
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    addTouchButton({ id: "bwStop", emoji: "✕", label: "STOP", action: "back", visible: () => !!(D.on && D.on.play && ctx.state === "footRun" && !ctx.dialogOpen) });
    ctx.foot.addSpot({ r: 2.2, short: "DANCE", pos: () => (live() && !D.on ? place() : null), label: () => (car().r ? L.hat : L.radiator), act: async () => { if (holyNow()) return say(L.who, L.dark, { emoji: "🌙" }); if (!car().r) return perform("corner"); const i = await choose(L.who, "A corner, a tune, New York. What'll it be?", ["Dance for the hat", "The radiator again", "Not now"], { emoji: "🎩" }); if (i === 0) return perform("hat"); if (i === 1) return perform("corner"); } });
});
on("timessq:gone", () => { if (D.on && D.on.play) { D.on.play.end(); } });
