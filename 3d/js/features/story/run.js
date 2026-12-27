// features/story/run.js — plays a chapter's script (plain data; the words are listed in check.js › VERBS) on the stage. Every wait is on the stage's own clock and dies with the map.
import { lineId } from "./check.js";
import { makeLevel, makeRock } from "./level.js";
import { makeStraw } from "./straw.js";
import { makeTug } from "./pet.js";
import { makeDrill } from "./drill.js";
import { talk } from "./talk.js";
import { sound } from "./sound.js";
import { hold } from "./hold.js";
import { input } from "../../input.js";
import { makeMoves } from "./moves.js";
import { sees, RAD } from "./solids.js";
const NEAR = 1.1, HELP = 30;            // (m: "she's there" · s without getting anywhere: the hand offers to take her)

export function makeRun(G) {
    const script = G.chapter.script, facts = G.facts, name = id => (id === "her" && G.who && G.who !== "her" ? script.cast[G.who].name : id === "her" ? (script.her || {}).name || "" : (script.cast[id] || {}).name || ""), thingName = id => script.things[id].name, holds = c => Object.entries(c).every(([k, v]) => { const f = facts[k] ?? 0; return Array.isArray(v) ? f >= v[0] && f <= v[1] : f === (v === true ? 1 : v === false ? 0 : v); }), setAll = o => { for (const [k, v] of Object.entries(o || {})) facts[k] = v === true ? 1 : v === false ? 0 : v; };
    const TO = Symbol("to"), go = scene => ({ [TO]: scene });
    /** She walks somewhere herself: the goal is written, a small ring shows where. Going nowhere for a while = the hand offers to take her there (nobody is stuck because of a thumb). */
    async function reach(spot, say, near = NEAR, auto = 0) {
        const [x, z] = G.at(spot); G.walk(true); talk.goal(say); G.mark = [x, z]; let best = 1e9, t = 0, idle = 0;
        await G.until(dt => { idle = G.her.speed > 0.1 ? 0 : idle + dt; if (auto && idle > auto) { G.walk(false); G.stroll(G.her, spot, 0.9).catch(() => { }); auto = 0; } const q = Math.hypot(G.her.x - x, G.her.z - z); if (q < near) return true; if (q < best - 0.4) { best = q; t = 0; } else t += dt; if (t > HELP) G.offer("help", "Take me there", () => { G.fadeNow(1); G.her.put(x, z, G.her.face); G.camera.behind(G.her.face); G.fade(0, 0.8); }); return false; });
        G.unoffer("help"); G.mark = null; talk.goal(""); G.walk(false);
    }
    async function use(spot, label, near = 1.3) { const [x, z] = G.at(spot); G.walk(true); await G.until(() => { const q = Math.hypot(G.her.x - x, G.her.z - z); if (q < near) G.offer("use", label, () => { G.used = true; }); else G.unoffer("use"); if (G.used) { G.used = false; return true; } return false; }); G.unoffer("use"); G.walk(false); }
    /** What she takes along: each thing can be taken and put back, two at the most, until she walks to `until`. Nothing says what is right. */
    async function pack(b) {
        const [ux, uz] = G.at(b.until); G.walk(true); talk.goal(b.goal); G.mark = [ux, uz]; let left = false; const max = b.max || 2;
        await G.until(() => {
            const T = b.pack.map(id => { const c = G.carry.includes(id), p = c ? G.at(G.home[id]) : G.at(G.things.get(id).at); return { id, c, q: Math.hypot(G.her.x - p[0], G.her.z - p[1]) }; }).filter(t => t.q < 1.25).sort((a, c) => a.c - c.c || a.q - c.q), t = T[0], out = Math.hypot(G.her.x - ux, G.her.z - uz) < 1.2;
            if (out) { if (!left) G.offer("use", "Go", () => { left = true; }); } else if (t && t.c) G.offer("use", `Put back ${thingName(t.id)}`, () => { G.drop(t.id, G.home[t.id]); sound.one("cloth"); }); else if (t && G.carry.length < max) G.offer("use", `Take ${thingName(t.id)}`, () => { G.take(t.id); sound.one("cloth"); }); else if (t) G.offer("use", "Your hands are full", null); else G.unoffer("use");
            return left; });
        G.unoffer("use"); G.mark = null; talk.goal(""); G.walk(false); for (const id of b.pack) facts["has_" + id] = G.carry.includes(id) ? 1 : 0;
    }
    /** She hides, others look. They walk their way once; seen for long enough = found. Both go on with the story. `gentle` (❚❚ menu) = they notice half as fast. */
    async function hide(b) {
        const H = b.hide, spots = H.spots.map(s => G.at(s)), by = Object.entries(H.by || {}).map(([id, d]) => ({ f: G.folk.get(id), d: { see: 6, cone: 0.85, ...d } })); let inn = -1, sus = 0, t = 0, found = false; G.walk(true); talk.goal(b.goal || "Hide.");
        for (const w of by) (async () => { for (const s of w.d.path || []) { await G.stroll(w.f, s, w.d.speed || 1.1); await G.sleep(w.d.look ?? 1.2); } w.done = true; })().catch(() => { });
        await G.until(dt => {
            t += dt; const near = spots.findIndex(p => Math.hypot(p[0] - G.her.x, p[1] - G.her.z) < 1); if (inn < 0 && near >= 0) G.offer("use", "Hide", () => { inn = near; G.walk(false); G.her.put(spots[near][0], spots[near][1], G.her.face); G.her.pose("crouch"); talk.goal(""); }); else if (inn >= 0 && t > 1) G.offer("use", "Come out", () => { inn = -1; G.walk(true); G.her.pose(null); }); else G.unoffer("use");
            let s = 0; for (const w of by) { const q = Math.hypot(G.her.x - w.f.x, G.her.z - w.f.z); s = Math.max(s, inn >= 0 ? (q < 0.8 ? 0.5 : 0) : sees(G.solids, w.d, w.f.x, w.f.z, w.f.h, G.her.x, G.her.z, false, w.f.y, G.her.y)); if (s > 0.2 && q < w.d.see) w.f.p.look(G.her.x, G.her.y + 1.4, G.her.z); else w.f.p.look(null); }
            sus = Math.max(0, Math.min(1, sus + (s > 0 ? (0.35 + s) * (G.set.gentle ? 0.4 : 0.8) : -0.4) * dt)); G.seen = sus; found = sus >= 1; return found || (by.length && by.every(w => w.done)) || t > (H.secs || 60);
        });
        G.seen = 0; G.unoffer("use"); talk.goal(""); G.walk(false); for (const w of by) { w.f.p.look(null); G.halt(w.f); } G.her.pose(null); return found ? b.found : b.unseen;
    }
    /** A handful of things to do in any order: { tasks: [{ at, t, id, then }], goal, idle }. After `idle` seconds without one the next is done around her (nobody has to). */
    async function tasks(b, id) {
        const left = [...b.tasks]; let first = true, turn = -1; while (left.length) { let t = 0, pick = null, sent = null; talk.goal(first ? b.goal || "" : ""); G.walk(true);
            await G.until(dt => { t += dt; if (t > 5) { const n = Math.floor((t - 5) / 2.6), seen = left.filter(k => k.see && G.inView(k.see)), L = seen.length ? seen : left.filter(k => k.see); if (n !== turn && L.length) { turn = n; const k = L[n % L.length]; G.stir = k.id; G.glint = k.see; if (k.nudge) sound.one(k.nudge, 0.22); } } const near = left.map(k => { const p = G.at(k.at); return { k, q: Math.hypot(G.her.x - p[0], G.her.z - p[1]) }; }).filter(n => n.q < (n.k.near || 0.95)).sort((p, q) => p.q - q.q)[0]; if (near) G.offer("use", near.k.t, () => { pick = near.k; }); else G.unoffer("use"); if (t > (b.idle || 40) && !talk.open && !sent) { sent = left[0]; G.walk(false); G.stroll(G.her, sent.at, 1).then(() => { pick = pick || sent; }, () => { }); } return !!pick; });
            first = false; turn = -1; G.stir = G.glint = null; G.unoffer("use"); G.walk(false); talk.goal(""); left.splice(left.indexOf(pick), 1); facts["did_" + pick.id] = 1;
            // (a picture of its own: the thing, and the face that talks)
            if (pick.cam) G.shot(pick.cam, 0.9); const r = await beats(pick.then || [], id); if (r) return r; if (pick.cam) { G.shot(null, 1.1); G.camera.turn(G.her.face); } } return null;
    }
    /** A slow steady pull (hold); a jerk doesn't do it, letting go loses a little. */
    async function pull(b) { let k = 0; const near = b.at ? G.at(b.at) : null; if (near) await reach(b.at, b.goal, 1.1); const o = b.show && G.things.get(b.show) && G.things.get(b.show).obj, y = o ? o.position.y : 0; let off = 0, t = 0;
        // (let go: a second long nothing is lost, then slowly, and never what a third has won. The thing itself shows it: loosen(k), or it comes up in her hands)
        await G.until(dt => { t += dt; off = hold.down ? 0 : off + dt; const floor = Math.floor(k * 3 + 1e-6) / 3; k = hold.down || (b.idle && off > b.idle) ? k + dt / (b.secs || 1.8) : off > 1 ? Math.max(floor, k - dt * 0.12) : k; if (o) { if (o.userData.loosen) o.userData.loosen(Math.min(1, k), hold.down ? t : 0); else o.position.y = y + 0.28 * k + (hold.down ? Math.sin(t * 13) * 0.004 : 0); } G.pulled = Math.min(1, k); G.offer("use", b.pull, null); return k >= 1; }); G.unoffer("use"); G.pulled = 0; }
    /** Something small rolls: { roll: thing, by: [spots], secs }. */
    async function roll(b) { const T = G.things.get(b.roll), P = b.by.map(s => G.at(s)), o = T.obj, L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), all = L.reduce((x, y) => x + y, 0); let t = 0; await G.until(dt => { t = Math.min(1, t + dt / (b.secs || 4)); let s = all * (1 - (1 - t) ** 2), i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++]; const q = Math.min(1, s / L[i]); o.position.set(P[i][0] + (P[i + 1][0] - P[i][0]) * q, G.y(P[i][0], P[i][1]) + 0.03 + Math.abs(Math.sin(s * 14)) * 0.008, P[i][1] + (P[i + 1][1] - P[i][1]) * q); o.rotation.set(0, s * 3, s * 26); return t >= 1; }); T.at = b.by.at(-1); }
    /** The stone on the table: twist and let go, each time it runs longer, whatever she does. { turn: thing, each: [[beats] …] } */
    /** The same with the look's close-up in its place (close.js): the stone, her hand and what's under it are one picture. → null: it didn't come, the room does it */
    async function turnNear(b, id) {
        const N = G.closeUp(b.near); if (!N) return null; let t = 0; await G.until(dt => (t += dt) > 15 || N.ready || !!N.err); if (!N.ready) return null; await G.fade(1, 0.5); N.show(); const w = N.way; let there = false; w.on = (what, how) => { if (what === "tk") sound.one("tk", 0.25 + 0.6 * how); else if (what === "falls") sound.one("tk", 0.7); else if (what === "there") there = true; }; G.fade(0, 0.7).catch(() => { });
        for (let n = 0; n < b.each.length; n++) {
            let idle = 0, was = false; await G.until(dt => { idle += dt; if (idle > 6.5 && !n) G.offer("use", b.t || "Turn it", null); const go = was && !hold.down || idle > (n ? 14 : 28); was = hold.down; return go; }); G.unoffer("use"); w.nudge(); facts.turns = n + 1; const last = n === b.each.length - 1; if (last) hold.release(); let down = hold.down, long = 0;
            await G.until(dt => { long += dt; if (last && down && !hold.down) w.spin(); down = hold.down; return last ? there || long > 25 : w.state === "lies"; }); const r = await beats(b.each[n], id); if (r) return r;
        }
        w.down(); sound.one("cloth", 0.4); return DONE;
    }
    const DONE = {}; async function lift() { const N = G.closeNow(), w = N && N.on && N.way; if (!w) return; let t = 0, was = false; await G.until(dt => { t += dt; const go = was && !hold.down || t > 6; was = hold.down; return go; }); w.lift(); t = 0; await G.until(dt => (t += dt) > 0.9); }
    async function turn(b, id) { if (b.near) { const r = await turnNear(b, id); if (r === DONE) return null; if (r) return r; } const o = G.things.get(b.turn).obj, y = o.position.y; let w = 0, a = 0; for (let n = 0; n < b.each.length; n++) { let idle = 0, was = false; await G.until(dt => { idle += dt; if (idle > 6.5 && !n) G.offer("use", b.t || "Turn it", null); const go = was && !hold.down || idle > (n ? 14 : 28); was = hold.down; return go; }); G.unoffer("use"); w = 1; const run = 1.6 + n * 1.1; sound.one("step", 0.35); facts.turns = n + 1; await G.until(dt => { w -= dt / run; a += dt * (6 + 26 * Math.max(0, w)); o.rotation.set(0, a, (1 - Math.max(0, w)) ** 2 * 0.5 * Math.sin(a * 0.7)); o.position.y = y; return n === b.each.length - 1 ? w < 0.35 : w <= 0; }); if (n < b.each.length - 1) { o.rotation.z = 1.2; sound.one("step", 0.5); } const r = await beats(b.each[n], id); if (r) return r; } return null; }
    /** { tug: thing, from: who, idle, alone: [beats when he got bored] }: the thing is in his mouth, her hand is on it. */
    async function tug(b, id) {
        const f = G.folk.get(b.from), T = makeTug({ idle: b.idle || 10 }), x0 = f.x, z0 = f.z; f.p.bite(G.things.get(b.tug).obj); f.pose("pull"); let shown = 0, told = false, pulls = 0;
        await G.until(dt => { shown += dt; const was = T.held; if (shown > 3 && T.held === 0) G.offer("use", b.t || "Hold on", null); else G.unoffer("use"); const out = T.step(dt, hold.down); if (hold.edge) { pulls++; sound.one("tug", 0.6); } if (b.hint && !told && !out && (T.held > 3 || pulls > 1)) { told = true; talk.aside(name(b.hint[0]), b.hint[1], lineId(...b.hint)); } f.p.pull(T.k, T.slip); f.x = x0 - Math.sin(f.h) * 0.16 * T.k; f.z = z0 - Math.cos(f.h) * 0.16 * T.k; f.p.obj.position.set(f.x, G.y(f.x, f.z, f.y), f.z); return out; });
        G.unoffer("use"); f.p.bite(null); f.p.pull(0, 0); f.pose("stand"); G.drop(b.tug, [+(f.x + Math.sin(f.h) * 0.42).toFixed(2), +(f.z + Math.cos(f.h) * 0.42).toFixed(2), 0, 0.02]); sound.one("tk", 0.8); facts["alone_" + b.tug] = T.alone ? 1 : 0; facts.hinted = told ? 1 : 0; return T.alone && b.alone ? beats(b.alone, id) : null;
    }
    /** { spun: thing, secs }: somebody gives it a twist, on its edge; it turns quite straight and lies down. */
    async function spun(b) { const o = G.things.get(b.spun).obj, y = o.position.y, S = b.secs || 5, r = 0.036; let t = 0, a = 0; sound.one("tk", 0.4); await G.until(dt => { t += dt; const k = Math.min(1, t / S), up = Math.min(1, t / 0.2) * (1 - Math.max(0, (k - 0.93) / 0.07)); a += dt * 34 * (1 - k * 0.75); o.rotation.set(0, a, Math.PI / 2 * up, "YXZ"); o.position.y = y + r * up; return k >= 1; }); o.rotation.set(0, a, 0); o.position.y = y; sound.one("tk", 0.6); }
    /** { drill: thing, slip: [what is heard when the hand slips] } */
    async function drill(b, id) {
        const o = G.things.get(b.drill).obj, D = makeDrill({ slip: b.slip ? 0.62 : 0, gentle: () => G.set.gentle, own: () => G.set.spins, feel: (k, how) => { if (k === "stroke") sound.one(how === "squeak" ? "squeak" : D.strokes % 2 ? "rasp" : "raspback", how === "even" ? 0.55 : 0.4); else if (k === "through") sound.one("through", 0.7); else if (k === "slip") { sound.one("tk", 1); G.shake(0.5); } } }); const said = new Set(), cut = new Set(); let shown = 0, cry = false; G.drilling = D;
        const run = () => G.until(dt => { shown += dt; if (shown > 4 && D.strokes < 3) G.offer("use", b.t || "Hold, and let go", null); else G.unoffer("use"); const end = D.step(dt, hold.down); o.userData.show(D, dt); for (const [q, w, line] of b.words || []) if (D.deep >= q && !said.has(q) && !talk.asideText) { said.add(q); talk.aside(name(w), line, lineId(w, line)); break; } for (const [q, cam] of b.cams || []) if (D.deep >= q && !cut.has(q)) { cut.add(q); G.shot(cam, 0); } return end || (D.stop && !cry); });
        await run(); if (D.stop) { cry = true; G.unoffer("use"); if (b.slip) { const r = await beats(b.slip, id); if (r) return r; } D.go(); hold.release(); await run(); } G.unoffer("use"); G.drilling = null; facts.hole = 1; sound.one("tk", 0.6);
    }
    /** { laugh: who | [who, …], with: thing on him, secs }: without a sound, or not; shoulders. */
    async function laugh(b) { const L = [].concat(b.laugh).map(w => (w === "her" ? G.her : G.folk.get(w))), o = b.with && G.things.get(b.with), y = o ? o.obj.position.y : 0, S = b.secs || 2; let t = 0; await G.until(dt => { t += dt; const e = Math.sin(Math.min(1, t / S) * Math.PI), k = e * Math.abs(Math.sin(t * 11)); if (o) o.obj.position.y = y + k * 0.045; L.forEach((f, i) => { f.p.obj.rotation.z = e * Math.sin(t * 11 + i * 1.3) * 0.035; }); return t >= S; }); if (o) o.obj.position.y = y; for (const f of L) f.p.obj.rotation.z = 0; }
    /** { level: thing, along: [places] | secs, words: [[after s, who, line]], spill: [the first time], id }: she carries it full, or keeps it still between them. Fact `spilled_<id>`. */
    async function level(b, id) {
        const o = () => G.things.get(b.level), V = makeLevel({ easy: () => G.set.gentle }), said = new Set(); let t = 0, first = false, there = !b.along; G.leveling = V; const walk = async () => { for (const s of b.along) await G.stroll(G.her, s, b.speed || 0.75); there = true; }; if (b.along) walk().catch(() => { });
        for (;;) {
            await G.until(dt => { t += dt; if (t > 1.5 && !V.touched) G.offer("use", b.t || "Hold it still", null); else G.unoffer("use"); const r = V.step(dt, hold.down); if (o() && o().obj.userData.level) o().obj.userData.level(V.a, V.phase, V.spilled); for (const [q, w, line] of b.words || []) if (t >= q && !said.has(q) && !talk.asideText) { said.add(q); talk.aside(name(w), line, lineId(w, line)); break; } if (r) { sound.one("cloth", 0.25); if (V.spilled === 1 && b.spill) first = true; } return first || (b.along ? there : t >= b.secs); });
            if (!first) break; first = false; G.unoffer("use"); if (b.along) { for (const [w, line] of b.spill) talk.aside(name(w), line, lineId(w, line)); } else for (const [w, line] of b.spill) talk.aside(name(w), line, lineId(w, line));
        } G.unoffer("use"); G.leveling = null; facts["spilled_" + b.id] = V.spilled; if (o() && o().obj.userData.level) o().obj.userData.level(0, 0, V.spilled); await G.until(() => !talk.asideText); return null;
    }
    /** { keep: thing (two hands round a fist), t, idle }: her hand stays as long as the player likes, no clock; when he lets go, or never took it, the child lets go by herself. */
    async function keep(b) { const o = G.things.get(b.keep).obj; let held = 0, idle = 0, t = 0; await G.until(dt => { t += dt; if (hold.down) { held += dt; idle = 0; } else idle += dt; if (t > 1.5 && !held) G.offer("use", b.t || "Her hand", null); else G.unoffer("use"); if (o.userData.keep) o.userData.keep(Math.min(1, held * 2) * (hold.down ? 1 : 0.6), 0, t); return held > 1.2 ? idle > 1.6 : idle > (b.idle || 11); }); G.unoffer("use"); let k = 0; await G.until(dt => { k = Math.min(1, k + dt / 2.2); if (o.userData.keep) o.userData.keep(1 - k, k, t += dt); return k >= 1; }); facts["kept_" + b.keep] = Math.round(held); }
    /** { rock: thing, with: what lies in it, t }: until he sleeps. */
    async function rock(b) { const o = G.things.get(b.rock).obj, w = b.with && G.things.get(b.with).obj, R = makeRock({ swings: b.swings || 6 }); const said = new Set(); let t = 0, lay = false; await G.until(dt => { t += dt; if (t > 1.2 && R.n < 2) G.offer("use", b.t || "Hold, and let go", null); else G.unoffer("use"); const end = R.step(dt, hold.down); if (hold.down !== lay) { lay = hold.down; sound.one(lay ? b.on || "rockon" : b.off || "rockoff", 0.5); } if (o.userData.rock) o.userData.rock(R.x, R.n / (b.swings || 6)); else { o.rotation.z = R.x * 0.16; if (w) w.rotation.z = R.x * 0.2; } for (const [q, who, line] of b.words || []) if (R.n >= q && !said.has(q) && !talk.asideText) { said.add(q); talk.aside(name(who), line, lineId(who, line)); break; } return end && !talk.asideText; }); G.unoffer("use"); if (o.userData.rock) return; await G.until(dt => { o.rotation.z *= 1 - Math.min(1, dt * 4); if (w) w.rotation.z = o.rotation.z; return Math.abs(o.rotation.z) < 0.004; }); o.rotation.z = 0; if (w) w.rotation.z = 0; }
    const W = makeStraw(G, { beats: (B, id) => beats(B, id), facts, sound, hold, talk });
    const M = makeMoves(G, { script, facts, name, thingName, beats: (B, id) => beats(B, id) }); G.handBack = def => M.hand(def);
    async function beat(b, i, id) {
        hold.release();        // (a tap that stood for "held" ends with what it was meant for)
        if (b.set && !b.choose) setAll(b.set);
        if (b.say) { const [w, t] = b.say; G.speaks(w, true); G.turnTo(w); await talk.say(name(w), t, false, lineId(w, t)); await G.read(); G.speaks(w, false); }
        else if (b.think) { await talk.say("", b.think, true, lineId("her", b.think)); await G.read(); }
        else if (b.note) { talk.note(b.note, b.secs || Math.max(3, b.note.length * 0.08)); await G.until(() => !talk.noteUp()); await G.sleep(0.4); }
        else if (b.choose) { if (b.who) G.speaks(b.who, false); const n = await talk.ask(b.who ? name(b.who) : "", b.ask || "", b.choose.map(c => c.t), b.ask && lineId(b.who || "her", b.ask)); await G.read(); const c = b.choose[n]; facts["chose_" + b.id] = c.id || n; setAll(c.set); if (c.then) { const r = await beats(c.then, id); if (r) return r; } if (c.to) return go(c.to); }
        else if (b.tell) { if (b.to) G.turnTo(b.to); G.speaks("her", true); const said = talk.tell(b.who === false ? "" : name("her"), b.tell, { again: b.again ? (b.to ? name(b.to) + ": " : "") + b.again : "", stay: b.stay || !!b.or }); if (b.or) { let push = 0; G.stick(true); const take = () => { if (talk.telling) talk.telling.took = true; }; await G.until(dt => { if (!talk.telling) return true; G.offer("or", b.or, take, "←→"); push = Math.hypot(input.moveX, input.moveY) > 0.6 && !hold.down ? push + dt : 0; if (push > 0.7) take(); return false; }); G.unoffer("or"); G.stick(false); }
            const n = await said; facts["took_" + b.id] = n < 0 ? 1 : 0; facts["told_" + b.id] = Math.max(0, n); await G.read(); G.speaks("her", false); if (b.then) { const L = b.then[Math.min(facts["told_" + b.id], b.then.length - 1)]; if (L) return beats(L, id); } }
        else if ("spin" in b) { b.spin === "no" ? await G.refuse(b.secs || 0) : G.spinning(b.spin); } else if (b.tremble) G.spin.tremble(b.tremble, b.secs || 6); else if (b.knots) { G.spin.knot(b.knots); await G.until(() => G.spin.felt >= b.knots && G.spin.twist <= 0); G.spin.knot(0); }
        else if (b.lumps) { const L = G.spin.thread.slice(); if (!L.length && b.none) return beats(b.none, id); for (const x of L) if (b.lumps[x]) { const r = await beats(b.lumps[x], id); if (r) return r; } }
        else if (b.listen) await M.listen(b); else if (b.blend) return M.blend(b, id); else if (b.bundle) await M.bundle(b); else if ("hand" in b) M.hand(b);
        else if (b.tasks) return tasks(b, id); else if (b.pull) await pull(b); else if (b.roll) await roll(b); else if (b.turn) return turn(b, id); else if (b.lift) await lift(); else if ("pet" in b) G.petting(b.pet, b); else if (b.tug) return tug(b, id); else if (b.drill) await drill(b, id); else if (b.spun) await spun(b); else if (b.gather) await W.gather(b); else if (b.laugh) await laugh(b); else if (b.level) return level(b, id); else if (b.rock) await rock(b); else if (b.keep) await keep(b); else if (b.give) { const f = b.to === "her" ? G.her : G.folk.get(b.to); if (b.give === "nothing") f.p.hold(null); else { const t = G.thingOf(b.give); t.at = null; f.p.hold(t.obj); } } else if (b.carry) { G.take(b.carry); sound.one("cloth", 0.4); } else if (b.lose) return W.lose(b, id); else if (b.noise) for (const [k, v] of Object.entries(b.noise)) G.noise(k, v); else if (b.drop) G.drop(b.drop, b.at); else if (b.hidden) G.binThing(b.hidden); else if (b.become) G.become(b.become, b.was); else if (b.led) await M.led(b);
        else if (b.go) await reach(b.go, b.goal, b.near, b.auto); else if (b.take) { const t = G.things.get(b.take); await reach(t.at, b.goal, 1.2); await use(t.at, `Take ${thingName(b.take)}`); G.take(b.take); sound.one("cloth"); facts["has_" + b.take] = 1; }
        else if (b.put) { await reach(b.at, b.goal, 1.2); await use(b.at, `Put down ${thingName(b.put)}`); G.drop(b.put, b.at); sound.one("cloth"); facts["has_" + b.put] = 0; } else if (b.pack) await pack(b);
        else if (b.walk) { const p = G.stroll(G.folk.get(b.walk) || G.her, b.to, b.speed || 1.1); if (b.wait !== false) await p; else p.catch(() => { }); } else if (b.face) { if (b.face === "her") G.her.face = G.toward(G.her, b.to); else { const f = G.folk.get(b.face); f.h = G.toward(f, b.to); } }
        else if (b.pose) {
            (b.pose === "her" ? G.her : G.folk.get(b.pose)).pose(b.as || "stand");
            if (b.at && b.pose === "her") { const p = G.at(b.at), H = G.her, x = H.x, z = H.z, f = H.face, d = Math.atan2(Math.sin((p[2] || 0) * RAD - f), Math.cos((p[2] || 0) * RAD - f)); let t = 0; await G.until(dt => { t = Math.min(1, t + dt / 0.7); const k = t * t * (3 - 2 * t); H.put(x + (p[0] - x) * k, z + (p[1] - z) * k, f + d * k); return t >= 1; }); }       // (she sits down ON it: "near" isn't there yet)
        } else if (b.place) { const p = G.at(b.at); if (b.place === "her") { G.her.put(p[0], p[1], (p[2] || 0) * RAD); G.camera.behind(G.her.face); } else G.stand(b.place, b.at); } else if (b.gone) G.leave(b.gone);
        else if (b.hide) return beats(await hide(b), id); else if ("crowd" in b) G.crowd(b.crowd); else if (b.light) G.light(b.light, b.secs || 0); else if ("bed" in b) G.bed(b.bed, b.secs); else if (b.sound) sound.one(b.sound, b.vol);
        else if (b.cam) { if (b.look) { const p = G.at(b.look); G.her.face = Math.atan2(p[0] - G.her.x, p[1] - G.her.z); G.camera.behind(G.her.face); } G.shot(b.cam === "free" ? null : b.cam, b.secs || 0); } else if (b.fade) { await G.fade(b.fade === "out" ? 1 : 0, b.secs || 1); } else if (b.wait) await G.sleep(b.wait);
        else if (b.if) return beats((holds(b.if) ? b.then : b.else) || [], id); else if (b.to) return go(b.to); else if (b.next) G.ahead(b.next); else if (b.quiet) G.quiet(id, i + 1); else if (b.map) return go(["map", b.map]); else if (b.end) return go(["end"]);
        return null;
    }
    async function beats(B, id, from = 0) { for (let i = from; i < B.length; i++) { const r = await beat(B[i], i, id); if (r) return r; } return null; }
    return {
        /** The whole chapter from a scene (and a beat of it) on → ["map", id] | ["end"] */
        async play(id, i = 0, stood = null) {
            for (;;) { const s = script.scenes[id]; if (!s) throw new Error(`no scene "${id}"`); await G.setScene(id, s, stood); if (!stood || !i) { i = 0; G.quiet(id, 0); } const r = await beats(s.beats, id, i); stood = null; i = 0; if (!r) throw new Error(`scene "${id}" has no way on`); if (Array.isArray(r[TO])) return r[TO]; await G.fade(1, 0.8); id = r[TO]; }
        },
    };
}
