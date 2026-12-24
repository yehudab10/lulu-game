// features/missing/fall.js — 📷 THINGS THAT FALL THROUGH, and 🧳 THE NAME IN THE PAPER.
// THE SUITCASE LADY: from step 3 the Shmooze has a name for "whoever is behind it". It landed on Gittel, who sells suitcases on Avenue J, and nobody buys one any more. Lulu can open them in front of everybody
// (three, one at a time, and whatever is in there has to be explained), say it was her, or let it be. She stands there for everybody; what Lulu did about it is her own.
// THE PHOTOGRAPH: Monday to Thursday Heshy from Avenue J is on vacation on the Tayelet, taking pictures. If somebody of HERS is behind the corn cart, they're in the background. She can stand in the way: he counts, he
// presses, and what's in the picture is what the lens saw (rules.js › seen, the same as the eyes on the avenue).
import * as THREE from "three";
import { on, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { Kit, disposeObj } from "../decor/props.js";
import { PL, toWorld } from "../town/plan.js";
import { N3 } from "./data.js";
import { ctx, emit, saveSoon, R, S, F, fill, note, oops, live, out, inTown, me, free, dist, at, next, shared, bubble, town, who, wday } from "./state.js";
import { Somebody } from "./street.js";

export const X = { g: null, bags: null, h: null, cam: null, busy: false, mode: "", t: 0, shots: 0, bad: 0, n: 0, sayT: 4, err: "", hour: null };
const o_ = (w, a) => ({ emoji: w.emoji, color: w.color, person: a && a.p });
const run = fn => { if (X.busy) return; X.busy = true; Promise.resolve().then(fn).catch(e => { X.err = X.err || String((e && e.stack) || e).slice(0, 400); oops("fall", e); }).finally(() => { X.busy = false; }); };

// ── the suitcase lady ──
const G = N3.gittel, week = () => who().w, named = () => out() && town() >= 3, cleared = () => S.bag && S.bag.w === week();
function bags() { const k = new Kit(), C = ["#8D4E2A", "#1565C0", "#C62828"]; C.forEach((c, i) => { const x = (i - 1) * 0.85, h = 0.62 - i * 0.06; k.box(0.62, h, 0.26, c, x, h / 2 + 0.03, 0, { ry: (i - 1) * 0.12 }); for (const s of [-0.18, 0.18]) k.box(0.05, h + 0.02, 0.28, "#EFD9A7", x + s, h / 2 + 0.03, 0, { ry: (i - 1) * 0.12 }); k.torus(0.08, 0.018, "#3E2723", x, h + 0.06, 0, {}, Math.PI, 10); }); return k.build("Missing_suitcases"); }
async function gittel() {
    const g = X.g, T = t => say(G.name, fill(t, who()), o_(G, g)); if (cleared()) return void await T(next("git", N3.after[S.bag.how] || N3.after.open)); if (await T(N3.ask[0]) < 0) return; const i = await choose(G.name, N3.ask[1], N3.opts, o_(G, g)); if (i < 0) return;
    if (i === 2) { await T(N3.let); return; } if (i === 1) { await T(N3.me); R.suspect(S, "lulu", 3); S.bag = { w: week(), how: "me" }; saveSoon(); note("bag", { how: "me" }); emit("missing:named", { how: "me" }); return; }
    let good = 0; for (let k = 0; k < 3; k++) { if (g) g.act("open"); const b = N3.bags[k], flip = (week() + k) % 2, L_ = flip ? b.a.slice().reverse() : b.a, j = await choose("Everybody", b.t, L_, { emoji: "👥", color: "#5E35B1" }); if (j < 0) return; const ok = L_[j] === b.a[0]; if (ok) good++; await say("Everybody", ok ? b.yes : b.no, { emoji: "👥", color: "#5E35B1" }); }
    const won = good >= 2; note("bag", { good }); if (won) { S.bag = { w: week(), how: "open" }; R.calm(S, "", 1); R.suspect(S, "lulu", -1); if (g) g.act("clap"); } saveSoon(); emit("missing:named", { how: won ? "open" : "worse" }); await T(won ? N3.won : N3.lost);
}

// ── the photograph ──
const H_ = N3.heshy, CORN = () => (ctx.gone && ctx.gone.place ? ctx.gone.place("tlv-corn") : null);
const tlv = () => !!(ctx.town && ctx.town.active && !ctx.town.transitioning && ctx.town.id === "telaviv");
const ilOut = () => { try { const h = X.hour != null ? X.hour : ctx.il.ilHour(); return !(F.holy != null ? F.holy : ctx.il.shabbosIL()) && h >= 9 && h < 20; } catch (e) { return false; } };
const there = () => live() && tlv() && ilOut() && R.lookDay(wday()) && !!CORN();
const spot = () => { const c = CORN(), d = 6.4, x = c.x + Math.sin(c.h) * d, z = c.z + Math.cos(c.h) * d, w = toWorld(x, z, {}); return { x: w.x, z: w.z, h: c.h + Math.PI + PL.ROT }; };
const behind = () => { try { return ctx.gone.at("tlv-corn")[0] || null; } catch (e) { return null; } };
const cart = () => { const c = CORN(), w = toWorld(c.x, c.z, {}); return { x: w.x, z: w.z }; };
function lens() { const p = spot(), g = new THREE.BufferGeometry(), n = 10, half = 0.42, v = [0, 0, 0], ix = []; for (let k = 0; k <= n; k++) { const q = -half + 2 * half * k / n; v.push(Math.sin(q), 0, Math.cos(q)); } for (let k = 1; k <= n; k++) ix.push(0, k, k + 1); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#4FC3F7", transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); m.position.set(p.x, 0.2, p.z); m.scale.setScalar(7.4); m.rotation.y = p.h; m.renderOrder = 3; m.name = "Missing_lens"; ctx.scene.add(m); return m; }
function unlens() { if (X.cam) { X.cam.removeFromParent(); X.cam.geometry.dispose(); X.cam.material.dispose(); X.cam = null; } X.mode = ""; }
/** What the lens sees now: "them" (whoever is behind the cart) · "her" (Lulu in the way) · "sea". */
export function frame() { const p = X.cam && X.cam.position, m = me(); if (!p || !m) return "sea"; const eye = { x: p.x, z: p.z, h: X.cam.rotation.y, r: 8.5, half: 0.42 }, c = cart(); return R.seen(eye, c, m) ? "them" : R.seen(eye, c) ? "her" : "sea"; }
async function heshy() {
    const e = behind(), T = t => say(H_.name, fill(t, e || who()), o_(H_, X.h)); if (!e) return void await T(next("hesh0", N3.sea)); if (S.photo && S.photo.id === e.id) return void await T(next("hesh1", S.photo.how === "clean" ? N3.clean2 : N3.seen2));
    if (await T(N3.photo) < 0) return; const i = await choose(H_.name, N3.photoQ, N3.photoO, o_(H_, X.h)); if (i !== 0) { if (i === 1) await T(N3.photoNo); return; } X.cam = lens(); X.mode = "shoot"; X.t = -1.2; X.shots = X.bad = X.n = 0; bubble(ctx.foot.obj, fill(N3.hint, e), 5, true); note("photo", { st: "go" });
}
function shooting(dt) {
    const p = X.cam, h = X.h; if (!p || !h || !h.p || !there() || dist(me(), p.position) > 24) { unlens(); return; } X.t += dt; const base = spot().h, aim = Math.sin((X.shots + Math.max(0, X.t) / 3.4) * 2.3) * 0.34; p.rotation.y = base + aim; h.p.obj.rotation.y = p.rotation.y; const fr = frame(); p.material.color.set(fr === "them" ? "#FF7043" : "#4FC3F7");
    const n = Math.min(3, Math.floor(Math.max(0, X.t) / 0.9) + 1); if (X.t > 0 && n !== X.n && X.t < 2.7) { X.n = n; h.say(["One…", "Two…", "Say HERRING!"][n - 1], 0.9); } if (X.t < 3.1) return;
    X.t = -1.4; X.n = 0; X.shots++; if (fr === "them") X.bad++; h.act("point"); note("click", { fr }); h.say(N3.click[fr], 2); if (X.shots >= 3) { X.mode = "end"; run(developed); }
}
async function developed() {
    const e = behind(), bad = X.bad, T = t => say(H_.name, fill(t, e || who()), o_(H_, X.h)); unlens(); if (!e) return; if (!bad) { S.photo = { id: e.id, how: "clean" }; saveSoon(); emit("missing:photo", { how: "clean" }); await T(N3.clean); return; }
    if (await T(N3.found) < 0) return; const i = await choose(H_.name, N3.foundQ, N3.foundO.map(t => fill(t, e)), o_(H_, X.h)); let how = "seen"; if (i === 0) { how = bad >= 2 ? "seen" : "smudge"; await T(how === "smudge" ? N3.smudge : N3.smudgeNo); } else if (i === 1) { how = "swap"; await T(N3.swap); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("bow"); }
    S.photo = { id: e.id, how }; if (how === "seen") { R.clue(S, N3.clue, { w: 2, about: e.id, on: i === 2 ? "lulu" : "", by: "missing" }); if (i !== 0) await T(N3.home); } saveSoon(); note("developed", { how, bad }); emit("missing:photo", { how });
}

// ── there while she's near ──
let t0 = 0; const FAR = 60;
function stand() {
    if (X.busy) return; const m = me(), a = m && inTown() && named() && dist(m, at(N3.at)) < FAR, b = m && there() && dist(m, spot()) < FAR;
    if (a) { if (!X.g) { X.g = new Somebody(G, () => at(N3.at)); const w = at({ x: N3.at.x + 0.1, z: N3.at.z - 0.95, h: N3.at.h }); X.bags = bags(); X.bags.position.set(w.x, 0.03, w.z); X.bags.rotation.y = w.h; ctx.scene.add(X.bags); } X.g.up(); } else if (X.g && (!m || !inTown() || dist(m, X.g.pos || at(N3.at)) > 20)) offG();
    if (b) { if (!X.h) X.h = new Somebody(H_, spot, { turn: false, built: p => { const k = new Kit(); k.box(0.2, 0.13, 0.08, "#263238", 0, 0, 0); k.cyl(0.045, 0.05, 0.08, "#90A4AE", 0, 0, 0.07, { rx: Math.PI / 2 }); const c = k.build("Missing_camera"); c.position.set(0, 1.3, 0.3); p.obj.add(c); } }); X.h.up(); } else if (X.h && !X.mode) { X.h.down(); X.h = null; }
}
function offG() { if (X.g) X.g.down(); X.g = null; if (X.bags) { X.bags.removeFromParent(); disposeObj(X.bags); X.bags = null; } }
export function clear() { offG(); unlens(); if (X.h) X.h.down(); X.h = null; X.busy = false; }
hook("prerender", dt => { dt = Math.min(0.1, dt || 0.016); try { if ((t0 -= dt) <= 0) { t0 = 0.4; stand(); } if (X.g) X.g.tick(dt); if (X.h) X.h.tick(dt); if (X.mode === "shoot" && !ctx.dialogOpen && !ctx.paused) shooting(dt); if ((X.sayT -= dt) <= 0) { X.sayT = 3; const m = me(); if (m && free() && !X.busy && !X.mode) { if (X.g && X.g.p && dist(m, X.g.pos) < 8) { X.g.say(shared("gitS", cleared() ? N3.sold : N3.say)); X.sayT = 15; } else if (X.h && X.h.p && dist(m, X.h.pos) < 8) { X.h.say(shared("hesS", N3.hSay)); X.sayT = 14; } } } } catch (e) { oops("fall", e); } });
on("town:leave", clear); on("title", clear);
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return; const sp = (id, pos, label, act) => ctx.foot.addSpot({ id: "missing:" + id, r: 2.2, first: true, short: "TALK", pos: () => { try { return !X.busy && !X.mode && free() ? pos() : null; } catch (e) { return null; } }, label, act() { run(act); return true; } });
    sp("gittel", () => (X.g && named() ? X.g.pos : null), () => N3.label.gittel, gittel); sp("heshy", () => (X.h ? X.h.pos : null), () => N3.label.heshy, heshy); Object.assign(ctx.missing.debug, { X, fall: { frame, clear, spot, cart } });
});
