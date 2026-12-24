// ─────────────────────────────────────────────────────────────────────────
//  features/drlulu — 🩺 DR. LULU, NO LICENSE (roadmap 115, ci/drlulu; the owner 2026-12-24, of the dark ideas: "8. I like this one").
//  A front, a white coat, a diploma from a cereal box. Faces are clay: she pulls a chin, an ear, an eyebrow with her own finger till it looks like the picture the customer
//  brought, and then that person walks round town with it for weeks. It is the tenth scheme on features/evil's front (Gesheft's key, the sign, the dial, the till, the Board,
//  five ends): here is only what is its own. THE LINE: chins, ears, eyebrows, foreheads, cheeks, hair, a smile, and never a word or a handle for anything else.
//
//    clay.js the twenty numbers, pure · face.js them on a real person · chair.js her hands · rules.js the money, pure · words.js every word · people.js who sits down + the three
//    stories, pure · look.js the clinic drawn · walkers.js everybody she made, out in the avenue
//
//  Her own story in a place that's everybody's: net.js (others see her faces) · pal.js (a friend in the chair). Nothing in Dina's mode; shut on Shabbos / Yom Tov (all evil's). `?drlulu=0` off (nobody sells it; an open one stays).
//  ctx.drlulu = { on, wear(person, face, o), make, pack, unpack, faces(), recognized(name) → 0…1, debug } · events drlulu:face { q, kind, name, v } · stats drFaces, drGood
// ─────────────────────────────────────────────────────────────────────────
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { canvasPlane, tone } from "../interiors/fx.js";
import "../evil/index.js";
import { SCHEMES, S as ES, live, log, pick, fmt } from "../evil/state.js";
import * as ER from "../evil/rules.js";
import { SWITCH } from "../evil/data.js";
import * as C from "./clay.js";
import * as SEEN from "./bench.js";
import * as R from "./rules.js";
import { wear } from "./face.js";
import { FACES, CHAIR, TEIG } from "./words.js";
import { customer, story, STORY } from "./people.js";
import * as LOOK from "./look.js";
import { CH, shape, photograph, headWorld } from "./chair.js";

if (/^(0|off)$/.test(new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("drlulu") || "")) SWITCH.faces = false;
/** faces: everybody she has made, newest last: [id, seed, kind, twenty letters, rows, dial, day (real), how close 0…100, met] · n made · good · st: which stories have been told and how. */
export const S = store("drlulu", { faces: [], n: 0, good: 0, best: 0, st: {}, coat: 0, mine: null });
if (!Array.isArray(S.faces)) S.faces = []; if (!S.st || typeof S.st !== "object") S.st = {};
export const today = () => { try { return ctx.realestate.today(); } catch (e) { return Math.floor(Date.now() / 864e5); } };
export const DBG = { force: {}, scene: null };
/** One of hers, whole: who, what they look like now, how they feel about it. */
export function person(row) {
    const [id, seed, kind, f, rows, dial, day, q] = row, c = kind && STORY[kind] ? story(kind, seed) : customer(seed), days = Math.max(0, today() - day), v = R.verdict(q / 100), droop = R.T.greed[dial] ? R.T.greed[dial].droop * days : 0;
    return Object.assign(c, { id, rows, dial, q: q / 100, v, days, f: R.worn(C.unpack(f), days, dial), mood: droop > 0.3 ? "drop" : v === "awful" ? "bad" : v, colors: kind === "famous" && q >= 80 ? Object.assign({}, c.colors, STORY.famous.wear) : c.colors });
}
export const byId = id => S.faces.find(r => r[0] === id) || null;
export const out = () => S.faces.filter(r => today() - r[6] < R.T.weeks);
function keep(c, f, rows, dial, q) {
    const old = c.fix ? byId(c.fix) : null, row = [old ? old[0] : ++S.n, c.seed, c.kind || "", C.pack(f), rows, dial, today(), Math.round(q * 100), 0];
    if (old) S.faces.splice(S.faces.indexOf(old), 1); S.faces.push(row); while (S.faces.length > R.T.keep) S.faces.shift(); if (q >= R.T.good && !old) S.good++; S.best = Math.max(S.best, Math.round(q * 100)); saveSoon(); return row;
}
/** Which story is due: one at a time, each once: somebody who owes money after a few good faces, Dr. Fine when people have started to talk, Goldie Glick when they can't stop. */
const due = r => (S.st.hide == null && S.good >= 4 ? "hide" : S.st.half == null && S.good >= 8 ? "half" : S.st.famous == null && S.good >= 13 ? "famous" : "");
/** Whoever sits on the bench: a number, a story's name, or "fix:<id>" (one of hers, back to have it put right). */
export const guest = w => { if (typeof w === "number") return customer(w); if (/^fix:/.test(w)) { const row = byId(+w.slice(4)); if (!row) return customer(1); const c = person(row), t = c.target; return Object.assign(c, { fix: row[0], start: c.f, target: t }); } return story(w, 4000 + S.n); };

Object.assign(FACES, {
    beat(r, name) {
        const n = (r.wait = r.wait || []).length, e = R.beat(r, name), k = due(r);
        if (r.wait.length > n && k && !r.wait.includes(k)) r.wait[r.wait.length - 1] = k;
        // (the two men with the photograph: they come while Mr. Fleck is still thinking about where to sit)
        if (S.st.hide && S.st.hide.ask === 1 && r.visit == null) { S.st.hide.ask = 2; e.visit = true; r.askHide = 1; }
        return e;
    },
    opened(r) { const u = k => Math.floor(ER.h01(r.seed + k) * 1e6); r.wait = [u("a"), u("b")]; r.stock = 2; r.back = []; if (!S.coat) { S.coat = 1; try { ctx.clothes.give("dr_coat"); } catch (e) { /* no closet */ } } saveSoon(); },
    comes(r) { if (r.askHide) { r.askHide = 0; return "hide"; } const id = (r.back || []).shift(); return id && byId(id) ? "f" + id : r.seenVisits % FACES.visitors.length; },
    /** Whoever came back has the face she gave them. */
    whoIs(v) {
        if (v === "hide") return { key: "npcMan", name: "Two men with a photograph", colors: { Top: "#424242", Bottom: "#212121", Hair: "#212121" }, emoji: "🖼️", open: "Afternoon. We're looking for this man. He owes us money, a ladder, and an apology.", talk: looking, dress: p => { const q = spawnPerson("npcMan", { colors: { Top: "#4E342E", Bottom: "#212121", Hair: "#5D4037" } }), u = p.update.bind(p); q.obj.position.set(0.72, 0, -0.18); q.obj.rotation.y = -0.25; p.obj.add(q.obj); p.update = (dt, o) => { q.update(dt, {}); return u(dt, o); }; } };
        if (typeof v !== "string" || v[0] !== "f") return null; const row = byId(+v.slice(1)); if (!row) return null; const c = person(row);
        return { key: c.key, name: c.name, colors: c.colors, emoji: "😤", open: ({ bad: "Look at me. No. LOOK at me. My own dog asked for identification.", drop: "It's coming DOWN, Doctor! I've got it in a scarf! What did you put in this, SOUP?" })[c.mood] || "It's not what I showed you. I showed you a picture. This is… a different picture.", dress: p => wear(p, c.f, { rows: c.rows, colors: c.colors, template: models[c.key] }) };
    },
    word: r => { const n = (r.wait || []).length; return n ? (n > 1 ? `${n} people are waiting for the doctor` : "Somebody's waiting for the doctor") : "Nobody in the waiting room"; },
    news(r) { const h = ER.stage(r.heat), n = (r.wait || []).length; return h < 2 && n ? `There's ${n > 1 ? n + " people" : "somebody"} on the bench. ${pick(["I gave them a magazine. It's upside down. They're too nervous to say.", "I told them you're in surgery. You were in the BATHROOM.", "One of them's practicing a new smile. It's not good. Hurry."])}` : ""; },
    dress: LOOK.dress, out: LOOK.out, carry: LOOK.CARRY, build,
});

// ── the room ──
function build(rt, r, { Dz, tell, restock }) {
    const d = rt.data; d.tell = tell; d.restock = restock; LOOK.furniture(Dz, rt, CH);
    const paint = Dz.paint("chart", 220, 300, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = "#00574B"; g.textAlign = "center"; g.textBaseline = "middle"; ["TOO", "MUCH", "FACE", "OR NOT", "ENOUGH FACE"].forEach((l, i) => { let s = [70, 50, 40, 28, 20][i]; g.font = `800 ${s}px Fredoka, Arial, sans-serif`; g.fillText(l, w / 2, [48, 112, 166, 212, 248][i], w * 0.9); }); });
    Dz.cluster("chartframe", { wall: true }); Dz.decal(paint, 0.6, 0.82, -4.2 + 0.075, 1.85, 1.75, { ry: Math.PI / 2 }); Dz.finish();
    const dip = d.dip = canvasPlane(rt.set, 0.86, 0.6, (g, w, h) => LOOK.diploma(g, w, h, !!r.turn), { px: 400, lit: true }); dip.mesh.position.set(-2.55, 2.62, 3.3 - 0.06); dip.mesh.rotation.y = Math.PI; rt.add(dip.mesh);
    if (!d.visit) try { ctx.clothes.dress(rt.lulu.obj, Object.assign({}, ctx.clothes.current(), { outer: "dr_coat" })); } catch (e) { /* as she is */ }
    d.bench = []; d.off = []; if (d.visit) { ctx.drlulu.debug.pal?.visitorRoom(rt); d.own = dt => { SEEN.watch(rt, d.visit.uid, { sitBench, put, take, goTo }); for (const w of d.off) stroll(rt, w, dt); d.off = d.off.filter(w => !w.gone); }; return; } sitBench(rt);
    d.own = dt => { const key = (d.r.wait || []).join(); if (key !== d.key && !d.busy && !rt.busy) sitBench(rt); for (const w of d.off) stroll(rt, w, dt); d.off = d.off.filter(w => !w.gone); if (d.r.turn && !d.framed) { d.framed = 1; dip.redraw(); } };
    rt.hot({ id: "evilWork", x: CH.x + 0.2, z: CH.z - 0.95, r: 1.05, label: () => (ctx.drlulu.debug.pal?.waiting() ? "Do your friend's face" : (d.r.wait || []).length ? FACES.work.label : "Look at the chair"), action: q => (ctx.drlulu.debug.pal?.waiting() ? ctx.drlulu.debug.pal.doctor(q) : next(q)) });
}
const SEAT = i => ({ x: 3.68, z: -1.45 - i * 0.7, ry: -Math.PI / 2 });
function put(rt, id, c, at, sit) { const q = rt.person(id, c.key, at, { name: c.name, colors: c.colors, pose: sit ? { sit: true } : {}, faceLulu: false, collide: false, y: at.y || 0 }); q.clay = wear(q.p, c.start || c.base, { rows: c.fix ? c.rows : 1, colors: c.colors, template: models[c.key] }); return q; }
export function take(rt, q) { if (!q) return; if (q.clay) q.clay.drop(); q.p.obj.removeFromParent(); const i = rt.people.indexOf(q); if (i >= 0) rt.people.splice(i, 1); if (rt.byId[q.id] === q) delete rt.byId[q.id]; }
function sitBench(rt) {
    const d = rt.data, W = d.r.wait || []; d.key = W.join(); const have = new Map(d.bench.map(b => [String(b.w), b])); d.bench = d.bench.filter(b => { if (W.some(w => String(w) === String(b.w))) return true; take(rt, b.q); return false; });
    W.forEach((w, i) => { if (have.has(String(w))) return; const taken = new Set(d.bench.map(b => b.i)), k = [0, 1, 2].find(j => !taken.has(j)); if (k == null) return; const c = guest(w); d.bench.push({ w, i: k, c, q: put(rt, "wait" + k + "_" + String(w), c, SEAT(k), true) }); });
}
/** Somebody walks from where they are through a few points, and is gone at the end of it. */
function walk(rt, q, pts, v, then) { q.pose = {}; q.stunt = true; rt.data.off.push({ q, pts, v, then, gone: false }); }
function stroll(rt, w, dt) {
    const o = w.q.p.obj, [x, z] = w.pts[0], dx = x - o.position.x, dz = z - o.position.z, l = Math.hypot(dx, dz), s = Math.min(l, w.v * dt); w.q.pose = { walk: w.v }; o.position.y = 0;
    if (l > 0.02) { o.position.x += dx / l * s; o.position.z += dz / l * s; let e = Math.atan2(dx, dz) - o.rotation.y; while (e > Math.PI) e -= 6.2832; while (e < -Math.PI) e += 6.2832; o.rotation.y += e * Math.min(1, dt * 9); w.q.home = { x: o.position.x, z: o.position.z, ry: o.rotation.y }; }
    if (l < 0.06) { w.pts.shift(); if (!w.pts.length) { w.gone = true; w.q.pose = {}; w.then(); } }
}
const goTo = (rt, q, pts, v = 2.3) => new Promise(res => walk(rt, q, pts, v, res));
/** "Next, please." One face, from the bench to the door. */
export async function next(rt) {
    const d = rt.data, r = d.r, tell = l => rt.say(FACES.who.name, l, { emoji: "🩺", color: FACES.pal[2], person: rt.byId.boss }); if (!(r.wait || []).length) return tell(FACES.empty);
    d.busy = true; let q = null, got = null;
    try {
        const b = d.bench.find(x => String(x.w) === String(r.wait[0])); if (!b) { r.wait.shift(); return; } d.now = b.w; d.last = d.clay = null; const c = b.c, K = STORY[c.kind], talk = (l, o = {}) => rt.say(c.name, l, Object.assign({ emoji: "🙂", color: "#6D4C41", person: q.p }, o)); q = b.q;
        // from the bench to the chair, the lens going there with them
        const L = rt.lulu; rt.walkTo(CH.x - 0.62, CH.z - 0.55, 2); await goTo(rt, q, [[2.6, -1.2], [CH.x + 0.1, CH.z - 0.8]]); if (rt.disposed) return;
        Object.assign(q.p.obj.position, { x: CH.x, y: CH.y, z: CH.z }); q.p.obj.rotation.y = Math.PI; q.home = { x: CH.x, z: CH.z, ry: Math.PI }; q.pose = { sit: true }; tone(130, 0.12, "sine", 0.12, 90);
        const fine = c.kind === "half" ? rt.person("fine", "npcMan", { x: CH.x + 1.25, z: CH.z - 0.75, ry: -1.9 }, { name: "Dr. Fine", colors: { Top: "#FAFAFA", Bottom: "#37474F", Hair: "#BDBDBD" }, collide: false }) : null;
        if (c.kind === "half") { q.clay.set(c.start); await talk(K.in[0]); await rt.say("Dr. Fine", K.in[1], { emoji: "👨‍⚕️", color: "#1565C0", person: fine.p }); await rt.say("Dr. Fine", K.ask, { emoji: "👨‍⚕️", color: "#1565C0", person: fine.p }); }
        else if (K) { for (const l of K.in) await talk(l); await talk(K.ask); } else await talk(c.fix ? ({ drop: "Doctor! Catch it! …Put it back up. And this time use the GOOD clay.", bad: "You said you'd fix it. Here I am. Here IT is." }[c.mood] || "A little touch-up. You know. Like a car.") : c.want.say);
        if (rt.disposed) return; if (fine) fine.p.obj.visible = false;
        const G = R.T.greed[r.greed], O = { rows: G.rows, start: c.start }; d.nowRows = G.rows;
        if (c.kind === "half") { Object.assign(O, { card: false, only: ["earL", "browL", "cheekL"], target: c.target }); O.judge = f => C.close(f, c.start, c.target); }
        if (c.kind === "hide") { O.target = c.base; O.judge = f => Math.max(0, Math.min(1, C.apart(f, c.base) / 0.62)); }
        if (c.kind === "famous") { const p = Object.assign({}, c, { colors: Object.assign({}, c.colors, K.wear) }); O.photo = p; }
        got = await shape(rt, c, q, q.clay, O); if (rt.disposed) return; d.last = C.pack(got.f);
        if (got.quit) { got.off(); return; }
        // the mirror: a breath, and then it is whoever it is
        r.wait.shift(); r.stock = r.wait.length; const v = R.verdict(got.q), row = keep(c, got.f, G.rows, r.greed, got.q);
        const P = c.fix ? { pay: 0, clay: G.clay, v } : R.done(r, got.q); if (c.fix) { r.till = Math.max(0, r.till - G.clay); r.anger = Math.max(0, r.anger - (v === "good" || v === "wow" ? 8 : 2)); r.heat = Math.max(0, r.heat - (v === "good" || v === "wow" ? 3 : 0)); r.served++; }
        if (K && P.pay) { const more = Math.round(P.pay * (c.pay - 1)); r.till += more; r.gross += more; P.pay += more; }
        if (v === "bad" || v === "awful") { (r.back = r.back || []).push(row[0]); if (r.back.length > 6) r.back.shift(); }
        if (K) S.st[c.kind] = { q: row[7], id: row[0], ask: c.kind === "hide" ? 1 : 0 }; saveSoon(); log("face", { kind: c.kind, q: row[7], pay: P.pay }); emit("stat", { id: "drFaces", n: 1 }); if (got.q >= R.T.good) emit("stat", { id: "drGood", n: 1 }); emit("drlulu:face", { q: got.q, kind: c.kind || "", name: c.name, v, fix: !!c.fix });
        await rt.wait(0.55); if (rt.disposed) return; const up = v === "wow" || v === "good";
        tone(up ? 660 : v === "ok" ? 440 : 220, 0.12, up ? "triangle" : "sawtooth", 0.09); if (up) { tone(880, 0.2, "triangle", 0.09, 0, 0.1); rt.burst({ x: CH.x, y: 1.7, z: CH.z - 0.2 }, ["#FFD54F", "#80CBC4", "#F8BBD0"], v === "wow" ? 26 : 14, 2, 0.05); }
        q.pose = up ? { sit: true, cheer: true } : { sit: true }; if (!up && q.p.act) q.p.act(v === "ok" ? "shrug" : "facepalm", 1.6);
        if (L.act) L.act(up ? "clap" : "flinch"); const line = K ? (got.q >= (c.kind === "hide" ? 0.7 : 0.8) ? K.good : K.bad) : got.pulls < 3 && v !== "good" && v !== "wow" ? pick(CHAIR.half) : pick(CHAIR[v]);
        rt.bubble(line, got.mouth, Math.max(3, line.length / 17), { hold: true }); await rt.wait(Math.max(2.6, line.length / 21)); if (rt.disposed) return;
        if (P.pay) H.toast(`+${fmt(P.pay)} 💰 in the till`, "gold"); else if (!c.fix) H.toast("They're not paying for THAT", "red");
        got.off(); if (fine) { fine.p.obj.visible = true; const ok = got.q >= 0.8; await rt.say("Dr. Fine", ok ? K.good : K.bad, { emoji: "👨‍⚕️", color: "#1565C0", person: fine.p }); r.heat = Math.max(0, Math.min(100, r.heat + (ok ? -25 : 12))); goTo(rt, fine, [[0.4, -1.6], [0, -3.4]]).then(() => take(rt, fine)); }
        // up, and out into the street with it
        d.now = null; const who = q; q = null; d.bench = d.bench.filter(x => x !== b); d.key = (r.wait || []).join(); who.p.obj.position.set(CH.x + 0.1, 0, CH.z - 0.75); goTo(rt, who, [[-0.6, -1.7], [0, -3.4]], up ? 1.9 : 1.4).then(() => take(rt, who)); for (const w of d.bench) if (w.q.p.act) w.q.p.act(up ? "clap" : "flinch");
        if (!K && (S.n < 4 || v === "awful" || v === "wow") && !rt.disposed) await tell(pick(TEIG[v]));
        if (ctx.react && ctx.react.did) try { ctx.react.did("drlulu:" + (up ? "good" : "bad"), up ? { kind: 1 } : { wild: 1 }, ["gold"], up ? undefined : "street"); } catch (e) { /* */ }
    } finally { d.busy = false; d.now = null; rt.lulu.hand = null; if (q && got && got.quit && !rt.disposed) { const b = d.bench.find(x => x.q === q); if (b) { goTo(rt, q, [[2.6, -1.2], [3.3, SEAT(b.i).z]]).then(() => { const s = SEAT(b.i); q.p.obj.position.set(s.x, 0, s.z); q.p.obj.rotation.y = s.ry; q.home = s; q.pose = { sit: true }; }); q.clay.set(b.c.start || b.c.base); } } }
}
/** 🖼️ The two men with Mr. Fleck's photograph. (front.js hands her the conversation: c = who stands there, ask / tell its helpers) */
async function looking(id, c, { ask, tell }) {
    const r = ES.runs.faces, h = S.st.hide || {}, hid = (h.q | 0) >= 70, i = await ask(c, "So? You see a lot of faces. This one been in?", ["Never saw him", "He's sitting on the bench", hid ? "He looked just like YOU" : "What do you want from him?", "‹ One second"]); if (i < 0 || i > 2) return;
    r.visit = null; h.ask = 3; S.st.hide = h; saveSoon();
    if (i === 1) { h.told = 1; r.till += 60; r.anger = Math.min(100, r.anger + 9); await tell(c, hid ? "On the bench? THAT man? That's not him, lady. That man's got nothing to worry about. …Here's sixty for trying." : "There he is! Zalman! ZALMAN! Look at him go. Thank you, Doctor. Here's sixty. He'll be washing our cars till he's ninety."); }
    else if (hid) await tell(c, i === 2 ? "Like ME? …Now that you say it. Moishe. Look at me. Where were you on Tuesday?" : "Yeah. Didn't think so. Ask that fella on the bench, Moishe. …He says he never saw him either. Nice man. Nice chin.");
    else { r.heat = Math.min(100, r.heat + 5); await tell(c, "Uh huh. And who's the fella on your bench with a newspaper upside down and Zalman's EARS? …We'll wait outside."); }
    const row = byId(h.id); if (row && (i === 1 || !hid)) { S.faces.splice(S.faces.indexOf(row), 1); saveSoon(); }
    if (row) try { const p = person(row); ctx.gone?.add?.({ id: "drlulu:fleck", name: p.name, key: p.key, colors: p.colors, why: "owed six people money and a ladder", by: "drlulu" }); } catch (e) { /* nobody keeps that list */ }
}

ctx.drlulu = {
    get on() { return live() && SWITCH.faces !== false; },
    wear: (p, f, o = {}) => wear(p, typeof f === "string" ? C.unpack(f) : f, o), make: C.make, pack: C.pack, unpack: C.unpack,
    faces: () => out().map(person),
    debug: { S, R, C, SEEN, FACES, STORY, CH, DBG, person, byId, guest, next, shape, photograph, headWorld, keep, out, wear, walkers: null },
};
