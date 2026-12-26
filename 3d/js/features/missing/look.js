// features/missing/look.js — 🥯 THE LOOKALIKE. A doormat man from Cleveland comes to town for one bagel, with the face of somebody who's gone. (A careful player hears it first: "My cousin
// saw him in Cleveland. Buying socks.") Four ways out: walk him to the bakery past everybody's eyes · hire him to BE the man, and whisper · shout "it's him!" · leave him to it.
// Played on Avenue J itself. The eyes are light on the pavement; she can wait, go round, or stand in it herself so nobody sees who's behind her.
import * as THREE from "three";
import { on, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { Kit, disposeObj } from "../decor/props.js";
import { dress } from "../gone/carts.js";
import { PL } from "../town/plan.js";
import { AT, K, LOOK, TUNE } from "./data.js";
import { ctx, emit, wallet, saveSoon, R, S, fill, note, oops, live, out, inTown, me, free, dist, at, next, bubble, roll, shared, town, who, wday } from "./state.js";
import { Somebody } from "./street.js";
import "./index.js";

/** who stands along the sidewalk and looks: x, z, the way they look (0 = the street), how far they turn. */
const EYES = [[38, 237.1, 0.15], [44.2, 239.2, Math.PI], [50.4, 237.1, -0.2], [57.2, 239.2, Math.PI]], GOAL = { x: AT.door.x - 2.2, z: 238.2 };
const FACES = [{ name: "A neighbor", emoji: "🧐", color: "#5E35B1", key: "npcWoman", colors: { Top: "#5E35B1", Bottom: "#263238", Hair: "#6D4C41" }, wear: ["specs"] }, { name: "A man with a list", emoji: "🧔", color: "#00695C", key: "npcMan", colors: { Top: "#00695C", Bottom: "#212121", Hair: "#424242" }, wear: ["cap"] }, { name: "Mrs. Teitelbaum", emoji: "👵", color: "#AD1457", key: "npcWoman", colors: { Top: "#AD1457", Bottom: "#37474F", Hair: "#CFCFCF" }, wear: [["flower", "#FFE082"]] }, { name: "The ladder man", emoji: "🪜", color: "#EF6C00", key: "npcMan", colors: { Top: "#EF6C00", Bottom: "#3E2723", Hair: "#9E9E9E" }, wear: ["braces"] }];
export const Q = { him: null, crowd: [], eyes: [], mode: "", busy: false, wrong: 0, wear: 2, sayT: 3, ladders: null, t: 0, err: "" };
const f = () => S.look && S.look.of, F_ = (t, x) => fill(t, f(), S.look ? S.look.m : "", x), st = () => (S.look ? S.look.st : "");

// ── this week's man: the same for everybody (rules.js › whoIs, lookDay); what happens between him and HER is S.look ──
const here = () => live() && town() > 0 && R.lookDay(wday());
export function turn() {
    const f_ = who(), l = S.look; if (l && l.week === f_.w) return; if (l && l.st === "stuck") { R.out(S, "ruined"); S.news = { how: "ruined", of: l.of, d: S.day }; S.ends.push("ruined"); saveSoon(); note("end", { how: "ruined" }); emit("missing:look", { phase: "end", how: "ruined" }); }          // (she left him with the ladders all week)
    if (!here()) { if (l) { S.look = null; saveSoon(); } return; } const L_ = f_.lady ? LOOK.f : LOOK.m; S.look = { st: "in", week: f_.w, of: { id: f_.id, name: f_.name, lady: f_.lady, key: f_.key, colors: f_.colors, t: f_.t }, m: L_[((f_.w % 3) + 3) % 3], d: S.day }; saveSoon(); emit("missing:look", { phase: "in", how: "" });
}
function ends(how, stays = "") { R.out(S, how); S.news = { how, of: S.look.of, d: S.day }; S.look.how = how; S.look.st = stays || how; R.settle(S, false); S.ends.push(how); while (S.ends.length > 12) S.ends.shift(); saveSoon(); note("end", { how }); emit("missing:look", { phase: "end", how }); emit("stat", { id: "missingLook", n: 1 }); }

// ── who stands there ──
const himWho = () => ({ name: S.look.m, emoji: S.look.of.lady ? "🙎‍♀️" : "🙎‍♂️", color: "#3949AB", key: S.look.of.key || (S.look.of.lady ? "npcWoman" : "npcMan"), colors: Object.keys(S.look.of.colors || {}).length ? S.look.of.colors : null });
const spotLocal = (dx, dz, h) => () => at({ x: AT.look.x + dx, z: AT.look.z + dz, h });
function ladders(n) { if (Q.ladders) { Q.ladders.removeFromParent(); disposeObj(Q.ladders); Q.ladders = null; } if (!n) return; const k = new Kit(); for (let i = 0; i < n; i++) { const x = i * 0.34, c = ["#B0855A", "#90A4AE", "#EF9A3C", "#B0855A"][i % 4]; for (const s of [-0.19, 0.19]) k.box(0.05, 2.3, 0.05, c, x + s, 1.12, -0.2 + i * 0.05, { rx: -0.2 }); for (let j = 0; j < 6; j++) k.box(0.36, 0.035, 0.04, c, x, 0.25 + j * 0.34, 0.02 - j * 0.069 + i * 0.05, { rx: -0.2 }); } const w = at({ x: AT.look.x - 2.2, z: 237.15 }); Q.ladders = k.build("Missing_ladders"); Q.ladders.position.set(w.x, 0.03, w.z); Q.ladders.rotation.y = w.h; ctx.scene.add(Q.ladders); }
function gather() {
    if (!Q.him) { Q.him = new Somebody(himWho(), spotLocal(0, 0, 0.2)); Q.st = st(); if (st() === "stuck") ladders(4); } Q.him.up();
    if (st() === "in" && !Q.crowd.length) Q.crowd = [[FACES[0], -1.15, 0.35, 1.2], [FACES[3], 1.15, 0.2, -1.2]].map(([w, x, z, h]) => new Somebody(w, spotLocal(x, z, h), { turn: false })); for (const c of Q.crowd) c.up();
}
const drop = L_ => { for (const a of L_) a.down(); L_.length = 0; };
function unEyes() { for (const e of Q.eyes) { e.a.down(); if (e.fan) { e.fan.removeFromParent(); e.fan.geometry.dispose(); e.fan.material.dispose(); } } Q.eyes.length = 0; }
export function clear() { if (Q.him) Q.him.down(); Q.him = null; drop(Q.crowd); unEyes(); ladders(0); Q.mode = ""; Q.wrong = 0; Q.wear = 2; chip(""); }
let CH = null;
function chip(t) { if (!t) { if (CH) { CH.textContent = ""; CH.classList.add("hidden"); } return; } if (!CH || !CH.isConnected) { CH = document.createElement("div"); CH.className = "day-chip"; H.hudSlot("left").appendChild(CH); } CH.classList.remove("hidden"); if (CH.textContent !== t) CH.textContent = t; H.objective(CH, { prio: H.OBJ.errand + 1, id: "missing", icon: "🥯", badge: false, label: t, at: () => at(GOAL) }); }

// ── walking him to his bagel ──
function eyesUp() {
    const r = Q.wear === 0 ? 5.4 : Q.wear === 1 ? 3.3 : 4.3, half = 0.5; EYES.forEach(([x, z, h], i) => {
        const a = new Somebody(FACES[i], () => at({ x, z, h }), { turn: false }); a.up(); const g = new THREE.BufferGeometry(), n = 14, v = [0, 0, 0], ix = []; for (let k = 0; k <= n; k++) { const q = -half + 2 * half * k / n; v.push(Math.sin(q), 0, Math.cos(q)); } for (let k = 1; k <= n; k++) ix.push(0, k, k + 1); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix);
        const fan = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#FFB300", transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })), w = at({ x, z, h }); fan.renderOrder = 3; fan.scale.setScalar(r); fan.position.set(w.x, 0.19, w.z); fan.name = "Missing_eyes"; ctx.scene.add(fan); Q.eyes.push({ a, fan, x: w.x, z: w.z, h0: w.h, h: w.h, r, half, m: 0, off: false, i });
    });
}
async function start() { const i = await choose(S.look.m, F_(K.wearQ), [f().lady ? "Very big sunglasses" : K.wear[0], K.wear[1], K.wear[2]], { emoji: himWho().emoji, color: "#3949AB", person: Q.him && Q.him.p }); if (!Q.him || !Q.him.p) return; Q.wear = i < 0 ? 2 : i; if (Q.wear < 2) dress(Q.him.p, [Q.wear ? "straw" : f().lady ? "shades" : "mustache"]); await tell(Q.wear === 0 && f().lady ? "*sunglasses* How's that? …Why is everybody looking MORE?" : K.wearA[Q.wear]); if (!Q.him) return; Q.mode = "walk"; Q.wrong = 0; drop(Q.crowd); eyesUp(); Q.him.walk = { to: () => me() || Q.him.pos, stop: 1.15, speed: 4.4 }; chip(F_(K.goal)); bubble(ctx.foot.obj, F_(K.hint), 6, true); note("walk", { wear: Q.wear }); try { if (ctx.mp && ctx.mp.event && ctx.mp.connected) ctx.mp.event("mswalk", {}); } catch (e) { /* nobody near */ } }
const tell = t => say(S.look.m, F_(t), { emoji: himWho().emoji, color: "#3949AB", person: Q.him && Q.him.p });
function looking(dt) {
    const h = Q.him && Q.him.pos, m = me(); if (!h || !m) return; Q.t += dt; let far = dist(h, m) > 14;
    for (const e of Q.eyes) {
        if (e.off) { e.fan.visible = false; continue; } e.h = e.h0 + Math.sin(Q.t * 0.75 + e.i * 1.9) * 0.95; e.fan.rotation.y = e.h; if (e.a.p) e.a.p.obj.rotation.y = e.h; const s = R.seen(e, h, m); e.m = Math.max(0, Math.min(1, e.m + (s ? dt / 0.65 : -dt * 0.8))); e.fan.material.color.set(e.m > 0.05 ? "#FF5722" : "#FFB300"); e.fan.material.opacity = 0.55 + e.m * 0.25;
        if (e.m >= 1) { caught(e); return; }
    }
    if (dist(h, at(GOAL)) < 2.6 && dist(m, at(GOAL)) < 3.6) return void run(arrived); if (far) { Q.away = (Q.away || 0) + dt; if (Q.away > 6) { note("lost"); clear(); } } else Q.away = 0;
}
const caught = e => run(async () => {
    e.m = 0; e.off = true; const w = FACES[e.i], o = { emoji: w.emoji, color: w.color, person: e.a.p }; e.a.act("point"); if (Q.wear === 0 && !f().lady && !Q.must) { Q.must = 1; await say(w.name, F_(K.must), o); } const k = [0, 1, 2].map((_, i) => (i + e.i + Q.wrong) % 3), i = await choose(w.name, F_(K.caught[e.i % K.caught.length]), k.map(j => F_(K.saveQ[j])), o), j = i < 0 ? 1 : k[i]; await say(w.name, F_(K.saveA[j]), o); note("caught", { ok: j === 0 });
    if (j && Q.him) { Q.wrong++; e.a.walk = { to: () => (Q.him && Q.him.pos) || e.a.pos, stop: 1.2 + e.i * 0.35, speed: 4 }; if (Q.wrong >= 2) { Q.him.walk = null; await tell(K.mob[0]); await tell(K.mob[1]); ends("mobbed"); clear(); } }
});
async function arrived() { Q.mode = "end"; chip(""); if (Q.him) Q.him.walk = null; await say("The bakery", F_(K.door[0]), { emoji: "🥯", color: "#8D6E63" }); if (Q.him) Q.him.act("eat"); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("clap"); await tell(K.door[1]); await tell(K.door[2]); ends("helped"); clear(); }

// ── being him ──
async function hire() {
    // (S.look.paid: he has her coins. Cut off in the middle — the police, the title — she doesn't pay him again)
    if (!S.look.paid) { if (wallet.coins < TUNE.hire) return void await tell(K.broke); wallet.spend(TUNE.hire); S.look.paid = 1; H.toast(`−${TUNE.hire} 💰`, "red", { key: "missing" }); saveSoon(); } await tell(K.hire[0]); await tell(K.hire[1]); await say("Lulu", F_(K.like[f().t]), { emoji: "🤫", color: "#E91E63", other: Q.him && Q.him.p }); await tell(K.ready); drop(Q.crowd); Q.mode = "act"; if (!Q.him) return; bubble(Q.him.p, K.coming, 2, true); let good = 0;
    for (let i = 0; i < 4; i++) {
        const w = FACES[i], a = new Somebody(w, spotLocal(7 - i % 2 * 14, 0.6, 0), { turn: false }); Q.crowd.push(a); a.up(); a.walk = { to: () => (Q.him && Q.him.pos) || a.pos, stop: 1.35, speed: 3.4, then: () => { a.turn = false; } }; for (let k = 0; k < 60 && a.walk && a.p; k++) await new Promise(r => setTimeout(r, 60)); if (!Q.him) return;
        const q = K.qs[i], o = { emoji: w.emoji, color: w.color, person: a.p }, tr = f().t, other = R.TRAITS.find(x => x !== tr), A = [q.a[tr], q.a[other], q.bad], k = [0, 1, 2].map((_, j) => (j + i * 2 + 1 + (R.hash(f().id) % 3)) % 3); a.act("point"); if (await say(w.name, F_(q.q), o) < 0) return void stop(good);
        const c = await choose(S.look.m, K.whisper, k.map(j => A[j]), { emoji: "🤫", color: "#3949AB", person: Q.him && Q.him.p }), ok = c >= 0 && k[c] === 0; if (Q.him && c >= 0) Q.him.act(ok ? "point" : "thanks"); if (c >= 0) await say(S.look.m, `${A[k[c]].replace(/[.!?]*$/, m => m || ".")}`, { emoji: himWho().emoji, color: "#3949AB", person: Q.him && Q.him.p }); if (ok) good++; await say(w.name, F_(ok ? K.yes[i % 3] : K.no[i % 3]), o); if (!Q.him) return; a.act(ok ? "clap" : "shrug");
        a.walk = { to: spotLocal(ok ? -2.4 - i * 0.5 : 9, 1.2)(), speed: 2, then: () => { } };
    }
    const won = good >= 3; note("acted", { good }); await tell(won ? K.won : K.lost); ends(won ? "hired" : "exposed", won ? "stays" : ""); clear();
}
const stop = good => { note("acted", { good, stop: 1 }); clear(); };

// ── "it's him!", and what comes of it ──
async function told() { const c = Q.crowd[1] || Q.crowd[0]; for (const a of Q.crowd) a.act("clap"); await tell(K.told[0]); await say(FACES[3].name, F_(K.told[1]), { emoji: FACES[3].emoji, color: FACES[3].color, person: c && c.p }); ends("told", "stuck"); drop(Q.crowd); ladders(4); Q.st = "stuck"; }
async function stuck() {
    await tell(K.stuck[0]); const i = await choose(S.look.m, F_(K.stuck[1]), K.stuckOpts.map(t => F_(t, { c: TUNE.stay })), { emoji: himWho().emoji, color: "#3949AB", person: Q.him && Q.him.p }); if (i < 0) return;
    if (i === 0) { await say("Everybody", F_(K.truth[0]), { emoji: "👥", color: "#5E35B1" }); if (Q.him) Q.him.act("eat"); await tell(K.truth[1]); ends("truth"); clear(); } else if (i === 1) { if (wallet.coins < TUNE.stay) return void await tell(K.broke); wallet.spend(TUNE.stay); H.toast(`−${TUNE.stay} 💰`, "red", { key: "missing" }); ends("paid", "stays"); await tell(K.stay); clear(); } else { await tell(K.ruin); ends("ruined"); clear(); }
}
async function talk() {
    const af = K.after[st()]; if (af) return void await tell(next("af" + st(), af));
    if (st() === "stays") return void await tell(next("happy", K.happy)); if (st() === "stuck") return stuck(); if (st() !== "in") return;
    if (!S.look.met) { S.look.met = 1; saveSoon(); for (const t of K.ask) if (await tell(t) < 0) return; } const i = await choose(S.look.m, "One bagel. That's all. What do I DO?", K.opts.map(t => F_(S.look.paid ? t.replace(" ({c} 💰)", "") : t, { c: TUNE.hire })), { emoji: himWho().emoji, color: "#3949AB", person: Q.him && Q.him.p }); note("chose", { i });
    if (i === 0) await start(); else if (i === 1) await hire(); else if (i === 2) await told(); else if (i === 3) await tell(K.later);
}
const run = fn => { if (Q.busy) return; Q.busy = true; Promise.resolve().then(fn).catch(e => { Q.err = Q.err || String((e && e.stack) || e).slice(0, 500); oops("look", e); clear(); }).finally(() => { Q.busy = false; }); };

let t0 = 0;
function stand() {
    if (Q.busy) { if (Q.mode === "act" && /^law/.test(ctx.state)) clear(); return; }          // (arrested in the middle: no neighbor asks about his ladder over the handcuffs)
    if (Q.mode === "walk") { if (!inTown() || !out() || !me()) clear(); return; } turn(); const m = inTown() && out() && me(), on_ = m && !!S.look && dist(m, at(AT.look)) < TUNE.far;
    if (on_) { if (Q.him && (Q.st !== st() || Q.week !== S.look.week)) clear(); Q.week = S.look.week; gather(); } else if (Q.him && (!m || !S.look || dist(m, Q.him.pos || at(AT.look)) > 20)) clear();
}
hook("prerender", dt => {
    dt = Math.min(0.1, dt || 0.016); try {
        if ((t0 -= dt) <= 0) { t0 = 0.4; stand(); } if (Q.him) Q.him.tick(dt); for (const c of Q.crowd) c.tick(dt); for (const e of Q.eyes) e.a.tick(dt); if (Q.mode === "walk" && !Q.busy && !ctx.dialogOpen && !ctx.paused) looking(dt);
        if (Q.him && Q.him.p && !Q.busy && !Q.mode && st() === "in" && (Q.sayT -= dt) <= 0 && me() && dist(me(), Q.him.pos) < 13 && free()) { Q.sayT = 4.2; Q.k = ((Q.k | 0) + 1) % 2; const a = Q.k ? Q.crowd[Math.floor(roll() * Q.crowd.length)] : Q.him; if (a && a.p) { a.act(Q.k ? "point" : "shrug"); bubble(a.p, F_(shared(Q.k ? "lkC" : "lkH", Q.k ? K.crowd : K.him, 4)), 3.4); } }
    } catch (e) { oops("look", e); }
});
/** A friend (or a stranger) near me is walking him past everybody: one line, over their head. */
on("mp:event", e => { try { if (!e || e.k !== "mswalk" || !live() || !me()) return; if (Q.sawAt && ctx.time - Q.sawAt < 60) return; Q.sawAt = ctx.time; const p = e.peer || {}, n = String(p.name || "Somebody").slice(0, 24); note("friendwalk", { n }); if (!ctx.dialogOpen) bubble(ctx.foot.obj, K.seen.replace("{p}", n), 4); } catch (x) { oops("friend", x); } });
on("town:leave", () => { clear(); Q.busy = false; }); on("title", () => { clear(); Q.busy = false; });
on("boot", () => {
    if (ctx.addActivity) ctx.addActivity("missinglook", () => Q.mode === "walk" || Q.mode === "act"); if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ id: "missing:look", r: 2.6, first: true, short: "TALK", pos: () => (Q.him && Q.him.p && !Q.busy && !Q.mode && free() ? Q.him.pos : null), label: () => (S.look ? F_((st() === "in" && !S.look.met) || /^(stays|stuck)$/.test(st()) ? K.label : K.label2) : ""), act() { run(talk); return true; } });
    Object.assign(ctx.missing.debug, { Q, look: { turn, clear, talk, EYES, GOAL, AT, rot: () => PL.ROT } });
});
