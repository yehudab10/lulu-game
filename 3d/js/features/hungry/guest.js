// features/hungry/guest.js — 🥂 THE OTHER SIDE OF THE GLASS. She has paid for a place upstairs: six people below, a lady in pearls beside her, and one
// useless thing she may send down (whoever is liked upstairs isn't liked at the table). Then somebody new sits down at the back. She eats her potatoes,
// or tells, or says she could do it better: then it's HER evening, her lever, by the potato, and every one more is remembered by more people.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { SFX } from "../broadway/sound.js";
import { snd } from "../ruckus/sound.js";
import { Bag } from "../broadway/kit.js";
import { G as L, HO, CAST2 } from "./data.js";
import * as R from "./rules.js";
import { RM, seatOf, moveUp } from "./room.js";
import { alive, sitAt, send } from "./people.js";
import { vanish } from "./vanish.js";
import { S, settleUp, heat, note } from "./state.js";

const Y = 2.45, GZ = RM.glass, HER = { x: 1.66, z: GZ + 0.36 }, fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)), pick = a => a[Math.floor(Math.random() * a.length)], row = id => CAST2.find(c => c.id === id);
/** Down through the glass · the two of them from outside, with the whole dinner behind them. */
const down = (r, tall) => (tall ? { eye: [0.75, Y + 2.0, GZ + 0.8], look: [0.05, 0.75, 4.4], fov: 60 } : { eye: [0.75, Y + 1.75, GZ + 0.85], look: [0.25, 0.8, 4.6], fov: 50 }), beside = (r, tall) => (tall ? { eye: [2.1, Y + 1.75, GZ - 3.5], look: [2.16, Y + 1.05, GZ + 0.6], fov: 60 } : { eye: [2.1, Y + 1.6, GZ - 2.7], look: [2.2, Y + 1.12, GZ + 0.6], fov: 44 });

async function scene(X) {
    const { rt, B } = X, T = B.T; X.film.pad = 6; B.bibbed = false; await X.cut(() => {
        T.length(moveUp(alive(B))); for (const id of alive(B)) { T.chair(id); T.place(id, true); T.soup(id, 0.7); T.candle(id, true); sitAt(B, id); } T.chair("lulu", { s: 0 }); T.place("lulu", false); T.candle("lulu", false, false); T.over(3.2); T.mood(0.95); T.near = 1; T.gala.intensity = 26; B.swain.p.obj.position.set(2.6, 0, 7.4); B.swain.p.obj.rotation.y = -2.4;
        rt.lock = true; rt.luluPose = null; rt.lulu.obj.rotation.y = Math.PI + 0.25; rt.lulu.obj.position.set(HER.x, Y, HER.z); rt.def.luluPost = r => { if (B.phase === "up") r.lulu.obj.position.set(HER.x, Y, HER.z); }; B.phase = "up"; if (!B.lady) { const w = B.lady = rt.person("hg:pearls", "npcWoman", { x: HER.x + 1.16, z: HER.z + 0.05, ry: Math.PI - 0.5 }, { name: L.van.name, colors: { Top: "#4A148C", Bottom: "#4A148C", Hair: "#EDEAE4" }, y: Y, collide: false, faceLulu: false }); const b = new Bag(); for (let i = 0; i < 12; i++) b.ball("#FFF8EA", Math.sin(i * 0.5236) * 0.125, 1.33 - Math.cos(i * 0.5236) * 0.03, 0.03 + Math.cos(i * 0.5236) * 0.13, 0.024, { seg: 7 }); (w.p.limbs.Body || w.p.obj).add(b.mesh(T.own)); }
        X.film.shot(beside, { inS: 0.01, hard: true, rate: 2 });
    });
}
/** She turns to one of them down there. stop: words for "nobody". → id | null */
async function choose(X, prompt, stop, want) {
    const { rt, B } = X, T = B.T, O = alive(B).sort((a, b) => seatOf(b).x - seatOf(a).x || seatOf(a).z - seatOf(b).z); let k = 0, mv = 0, done = false, out = null, tapped = null; const cone = new THREE.Mesh(T.own(new THREE.ConeGeometry(0.6, 5.4, 20, 1, true)), T.own(new THREE.MeshBasicMaterial({ color: "#FFE9B0", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))), V = new THREE.Vector3(); cone.position.y = 2.7; rt.add(cone); X.film.shot(down, { rate: 3 }); const tap = e => { if (!(e.target && e.target.closest && e.target.closest("button, #dialog"))) tapped = { x: e.clientX, y: e.clientY }; }; document.addEventListener("pointerdown", tap, true);
    await X.mode({ up: stop || "LEAVE", finger: true, id: "hgDown", prompt: () => fill(prompt, { who: row(O[k]).short }), update(r, dt, In) {
        if (ctx.dialogOpen) { tapped = null; return false; } if (In.back) { if (stop) { done = true; return true; } rt.askLeave(); return false; } mv -= dt; if (Math.abs(input.moveX) > 0.4) { if (mv <= 0) { mv = 0.24; k = (k + Math.sign(input.moveX) + O.length) % O.length; tone(520, 0.04, "triangle", 0.05); } } else mv = Math.min(mv, 0.02); let go = In.interact || In.confirm;
        if (tapped) { let best = null, bs = 90; O.forEach((id, i) => { const p = B.Q.get(id).p.obj.position; V.set(p.x, 1.0, p.z).project(rt.set.camera); const d = Math.hypot((V.x + 1) / 2 * innerWidth - tapped.x, (1 - V.y) / 2 * innerHeight - tapped.y); if (d < bs) { bs = d; best = i; } }); if (best != null) { go = best === k; k = best; } tapped = null; } if (want !== undefined) { if (want === null && stop) { done = true; return true; } k = Math.max(0, O.indexOf(want)); go = true; }
        const p = B.Q.get(O[k]).p.obj.position; cone.position.x += (p.x - cone.position.x) * Math.min(1, dt * 12); cone.position.z += (p.z - cone.position.z) * Math.min(1, dt * 12); if (go) { out = O[k]; done = true; } return done;
    }, stop() { document.removeEventListener("pointerdown", tap, true); } }); cone.removeFromParent(); X.ok(); return out;
}
/** One of them goes, seen from close by; then there's one more at the back up here. */
async function goes(X, id, how) {
    const { rt, B } = X, T = B.T, q = B.Q.get(id), c = q.c; T.look = 0; await vanish(rt, B, q, how, { film: X.film, wait: s => X.wait(s), seated: true, line: c.out, fast: B.fast }); X.ok(); X.S.gone.push({ id, how, at: X.S.step }); saveSoon(); T.place(id, false); T.candle(id, false, false); T.chair(id, { s: 0 }); T.behind(c); emit("hungry:gone", { id, how, name: c.name, side: X.S.side }); X.film.shot(beside, { hard: true });
    T.length(moveUp(alive(B))); for (const i of alive(B)) { T.chair(i); T.place(i, true); T.soup(i, 0.7); T.candle(i, true); sitAt(B, i); }
}
const pearls = (X, t) => X.say(L.van.name, t, { emoji: L.van.emoji, color: L.van.color, person: X.B.lady });

export async function guest(X, K) {
    const { rt, B } = X, T = B.T, S0 = X.S; await scene(X); const envy = S0.envy || (S0.envy = R.moods(alive(B), S0.seed)); if (!S0.gone.length) { for (const l of L.sit) await pearls(X, l); X.lulu(L.lulu, 3); await X.wait(2.4); await pearls(X, L.van2); }
    X.film.shot(down, { rate: 2 }); await X.house(L.rule);
    for (let n = S0.gone.length; n < 2; n++) {
        await X.house(L.send); const t = B.test || {}, i = t.thing != null ? t.thing : await X.choose("Lulu", "One thing, on a very small tray.", L.things, { emoji: "🛎️", color: "#E91E63" }), key = L.keys[Math.max(0, i)], to = await choose(X, L.pick, null, t.to), q = B.Q.get(to), c = q.c;
        // (it comes down on a string)
        const g = new THREE.Group(), b = new Bag(); b.cyl("#E3E8EC", 0, 0, 0, 0.17, 0.015, { seg: 18 }).cyl("#C9A24A", 0, 1.6, 0, 0.004, 3.2, { seg: 5 }); if (key === "umbrella") b.cyl("#D81B60", 0, 0.3, 0, 0.2, 0.12, { r2: 0.01, seg: 12 }).cyl("#4E342E", 0, 0.15, 0, 0.01, 0.3, { seg: 6 }); else if (key === "sock") b.box("#7E57C2", -0.03, 0.03, 0.02, 0.2, -0.03, 0.03).box("#7E57C2", -0.03, 0.03, 0.02, 0.08, 0.03, 0.12); else if (key === "salt") b.cyl("#FFFFFF", 0, 0.08, 0, 0.035, 0.14, { seg: 10 }).ball("#CFD8DC", 0, 0.16, 0, 0.034, { seg: 8 }); else b.cyl("#FDFBF5", 0, 0.05, 0, 0.09, 0.08, { r2: 0.13, seg: 16 }).cyl("#E08A2E", 0, 0.088, 0, 0.12, 0.006, { seg: 16 }); g.add(b.mesh(T.own)); const p = T.bowlPos(to); g.position.set(p.x, 5.6, p.z); rt.add(g); X.tw(g.position, { y: p.y + 0.05 }, 1.7, "inOut"); snd("bell"); X.film.shot(K.seeThem(B, q), { rate: 3 }); await X.wait(1.9); q.p.act("look"); X.bub(to, L.got[key], 3); await X.wait(2.4); envy[to] = (envy[to] || 0) + R.GIFTS[key]; saveSoon(); emit("hungry:gift", { to, thing: key }); note("gift", { to, key }); const o = alive(B).find(i2 => i2 !== to); if (key !== "soup") X.bub(o, L.envy[n % 2], 2.4); await X.wait(1.6); g.removeFromParent();
        const v = R.votes({ alive: alive(B), players: [], envy, seed: S0.seed + n }); for (const id of alive(B)) { const z = B.Q.get(id), w = B.Q.get(v.by[id]).p.obj.position, a = z.p.obj; a.rotation.y = z.ry = Math.atan2(w.x - a.position.x, w.z - a.position.z); z.p.act("point"); } X.film.shot(down, { hard: true }); noise(0.18, 0.2, 1500); await X.wait(1.4); await X.house(fill(L.chose, { n: `${v.n[v.out]}`, who: row(v.out).name })); await X.house(fill(HO.say, { who: row(v.out).name })); await goes(X, v.out, R.wayOf(v.out, S0.gone.map(g2 => g2.how))); if (n === 0) await pearls(X, L.clap);
    }
    // ── somebody sits down at the back ──
    const last = T.eaters.filter(e => e.late).pop(), c = row(S0.gone[S0.gone.length - 1].id), at = new THREE.Vector3(last.x, last.y + 1.62, last.z); X.film.shot((r, tall) => ({ eye: [last.x + 0.4, Y + 2.3, GZ + 0.5], look: [last.x, Y + 1.3, last.z], fov: tall ? 58 : 46 }), { hard: true }); rt.bubble(L.next.replace(/^\*[^*]*\* /, ""), at, 3.4, { hold: true }); await X.wait(3.2); await X.say("Lulu", fill(L.see, { who: c.name }), { emoji: "👀", color: "#E91E63" }); rt.bubble(L.seen, at, 3.4, { hold: true }); await X.wait(2.8); X.film.shot(beside, { hard: true });
    const i = B.test && B.test.does != null ? B.test.does : await X.choose("Lulu", L.what, L.whatOpts, { emoji: "🥔", color: "#E91E63" });
    if (i === 1) { await X.say("Lulu", L.tell[0], { emoji: "📣", color: "#E91E63" }); await pearls(X, L.tell[1]); settleUp("told"); }
    else if (i === 2) { SFX.clank(); for (const l of L.better) await X.say("Mr. Overby", l, { emoji: "🦆", color: "#6D4C41", noPerson: true }); S.host = S.host || { heat: 0, day: S.played, n: 0 }; saveSoon(); emit("hungry:chair", {}); settleUp("guest"); }
    else { X.lulu(L.eat, 3); await X.wait(2.6); settleUp("guest"); }
    B.phase = "end"; rt.def.luluPost = null; rt.leave(); return null;
}

// ── 🎩 her evening ──
export async function host(X, K) {
    const { rt, B } = X, T = B.T, S0 = X.S; await scene(X); X.film.shot(beside, { hard: true }); await X.say("Lulu", HO.open, { emoji: "🎙️", color: "#E91E63" }); const want = B.test && B.test.excuse; let n = S0.gone.length;
    while (!S0.over && n < R.HOST.max && alive(B).length > 1) {
        const id = await choose(X, HO.pick, n ? HO.stop : HO.stop, want ? (n < want.length ? want[n] : null) : undefined); if (!id) break; const left = R.WAYS.filter(w => !S0.gone.some(g => g.how === w) && w !== "carpet"), three = R.dice(S0.seed + n * 77), W = left.map(w => [w, three()]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]), j = want ? 0 : await X.choose("Lulu", HO.ways, W.map(w => HO.wayName[w]), { emoji: "🕹️", color: "#E91E63" }); await X.house(fill(HO.say, { who: row(id).name })); SFX.clank(); await goes(X, id, W[Math.max(0, j)]); n++; H.toast(fill(HO.paid, { n: R.HOST.cut }), "gold"); tone(988, 0.1, "square", 0.05); await pearls(X, HO.more[(n - 1) % HO.more.length]);
    }
    // (how it ends is settled once: shut the app on the last lines and come back, and it's the same end, and the takings aren't paid again)
    const o = S0.over || (S0.over = R.hosted(n, heat(), B.test && B.test.dice != null ? B.test.dice : Math.random())); note("hosted", Object.assign({ n }, o));
    // (the takings are in her hand before the knock; what the law takes, it takes from her pocket as far as it goes)
    if (n && !S0.took) { S0.took = 1; wallet.add(o.take); } saveSoon();
    if (o.raid) { T.look = 1; tone(70, 0.4, "square", 0.2, 50); snd("thud"); await X.wait(0.6); snd("thud"); X.film.shot((r, tall) => ({ eye: [0.8, 1.7, -7.4], look: [0, 1.35, -13.9], fov: tall ? 60 : 48 }), { hard: true }); await X.wait(0.8); await X.say("A knock", HO.raid[0], { emoji: "🚪", color: "#37474F", noPerson: true });
        const men = [["#33495E", -0.55], ["#8D6E63", 0.6]].map(([c, x], j) => { const q = rt.person("hg:law" + j, j ? "npcWoman" : "npcMan", { x, z: -14.3, ry: 0 }, { name: "An inspector", colors: { Top: c, Bottom: "#263238", Hair: j ? "#3B2314" : "#8D8D8D" }, collide: false, faceLulu: false }), b = new Bag(); b.slab("#FFF8E1", 0, -0.47, 0.13, 0.22, 0.02, 0.28); (q.p.limbs.Arm_L || q.p.obj).add(b.mesh(T.own)); return q; }), k = { v: 0 }; X.tw(k, { v: 1 }, 0.5, "out", () => T.doors(k.v)); SFX.creak(); await Promise.all(men.map((q, j) => send(B, q, [[j ? 0.6 : -0.55, -10.6]], 2.4))); X.ok();
        // (and then everybody does what they've been taught)
        await X.cut(() => { men.forEach((q, j) => { const o = q.p.obj; B.move = B.move.filter(m => m.q !== q); q.stunt = false; o.position.set(j ? 0.33 : -0.33, 0, -0.9); o.rotation.y = 0; }); X.film.shot((r, tall) => (tall ? { eye: [0, 3.5, -5.0], look: [0.3, 1.9, 6], fov: 60 } : { eye: [0, 3.1, -3.9], look: [0.4, 1.95, 6], fov: 50 }), { inS: 0.01, hard: true }); }); await X.wait(0.6); noise(0.18, 0.25, 1500); tone(196, 0.5, "sawtooth", 0.08, 190); for (const id of alive(B)) { const z = B.Q.get(id), a = z.p.obj, y = Math.atan2(HER.x - a.position.x, HER.z - a.position.z); z.ry = a.rotation.y = y; z.pose = { point: true }; a.position.x += Math.sign(a.position.x) * 0.35; T.chair(id, { x: a.position.x + Math.sign(a.position.x) * 0.5, z: a.position.z }); } await X.wait(1.4); men[0].p.act("write"); men[1].p.act("look"); await X.say("An inspector", HO.raid[1], { emoji: "📋", color: "#37474F", person: men[0] }); X.film.shot(beside, { hard: true }); X.lulu(HO.raidLulu, 3); await X.wait(2.4); const t = S0.fined ? 0 : Math.min(wallet.coins, o.pay); if (t > 0) { wallet.spend(t); H.toast(`−${t.toLocaleString("en-US")} 💰`, "red"); } S0.fined = 1; saveSoon(); await pearls(X, HO.raidEnd); settleUp("raided", { take: 0 }); }
    else { const sw = { emoji: "🍽️", color: "#37474F", noPerson: true }; await X.say("Mr. Swain", n ? fill(HO.after[0], { n: o.take.toLocaleString("en-US") }) : HO.none, sw); if (n) await X.say("Mr. Swain", HO.after[1], sw); settleUp("hosted", { heat: o.heat, take: o.take }); }
    B.phase = "end"; rt.def.luluPost = null; rt.leave(); return null;
}
