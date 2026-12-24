// features/computer/raidrooms.js — 📦 THE EVIDENCE ROOM at both precincts (roadmap 93 d; the owner, 2026-12-23: no clock, "actual ways for her to get it back"): a wire cage, a counter and Clerk
// Zuckerbrot, there while something of hers is in it. The way that ALWAYS works and costs nothing is played: the form in triplicate (three questions) → the stamp, on a little table across the
// room (three good ones; a crooked one costs nothing but his opinion) → the shelf (the first box is never hers). It remembers how far she was. Beside it: cookies for the clerk (coins; the
// sergeant may see them), or walking out with the crate when he turns to the shelf (one press; seen = law's own chase, and the crate stays). And the toaster's label in Ima's kitchen; Ima asks.
import * as THREE from "three";
import { on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { saveSoon, wallet } from "../../core/save.js";
import { ensureModels } from "../../models.js";
import { current, fadeObj } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { textPlane } from "../../core/sets.js";
import { P, E, live, giveBack, RT, runOut } from "./raid.js";
import { RW } from "./raidwords.js";
import { label, crate } from "./model.js";

export const CAGE = { x: 1.0, z: 3.95 }, STAMP = { x: -6.35, z: 3.75 }, TOASTER = [-7.75, 1.0, -2.575];
const L = RW.ev, still = rt => !rt.disposed && !rt.leaving && !!P.box, clerk = rt => rt.byId.evclerk, opts = rt => ({ emoji: "📦", color: "#546E7A", person: clerk(rt) }), step = n => { if (P.box) { P.box.step = n; saveSoon(); } };
/** A still picture close by (as in the scene): from p, looking at a; upright a little wider. eyes: it is what SHE sees (she isn't in it). */
function look(rt, p, a, eyes = false) { rt.clearFades(); for (const q of rt.people) if (q.p.obj.userData.fadedNow || q.camA < 1) { q.camA = 1; fadeObj(q.p.obj, 1); } rt.lulu.obj.visible = !eyes; rt.camFn = r => { const c = r.set.camera, up = c.aspect < 1, f = up ? 74 : 50; c.position.set(p[0], p[1], p[2]); c.lookAt(a[0], a[1] - (up ? 0.3 : 0.12), a[2]); if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } return true; }; }
const unlook = rt => { rt.lulu.obj.visible = true; if (rt.camFn) { rt.camFn = null; rt.orbiting = false; } };

function cage(rt) {
    const g = new THREE.Group(), K = new Kit(), B = new Kit(), x0 = CAGE.x, z0 = CAGE.z, V = rt.data.evidence = { boxes: [], g };
    K.box(1.9, 0.95, 0.42, "#546E7A", 0, 0.475, 0).box(2.0, 0.05, 0.5, "#37474F", 0, 0.975, 0); for (let i = 0; i < 10; i++) B.box(0.018, 1.15, 0.018, "#90A4AE", -0.945 + i * 0.21, 1.58, -0.18); B.box(1.92, 0.03, 0.03, "#78909C", 0, 2.14, -0.18);
    for (const y of [1.02, 1.62]) K.box(2.0, 0.04, 0.36, "#8D6040", 0, y, -0.88); for (const x of [-1, 1]) K.box(0.05, 1.7, 0.36, "#6D4C33", x, 0.85, -0.88);
    const s = textPlane(["EVIDENCE"], { w: 1.2, h: 0.24, bg: "#FFF59D", fg: "#B71C1C", font: 84 }); rt.own(s.material, s.material.map); s.position.set(0, 2.32, -0.15); V.bars = B.build("EvidenceBars"); g.add(K.build("EvidenceCage"), V.bars, s);
    L.boxes.forEach((b, i) => { const k = new Kit(), c = new THREE.Group(), w = [0.4, 0.46, 0.42, 0.38, 0.5, 0.36][i], h = [0.3, 0.26, 0.3, 0.34, 0.36, 0.3][i]; k.box(w, h, 0.28, ["#C79A6A", "#B58457", "#D7AE7C", "#BF9263", "#A97C50", "#CDA374"][i], 0, h / 2, 0).box(0.06, h + 0.002, 0.282, "#EAD7B5", 0, h / 2, 0); if (i === 5) k.box(w * 0.7, 0.09, 0.004, "#C62828", 0, h * 0.55, 0.142); if (i === 3) k.box(0.02, h * 0.7, 0.02, "#263238", w / 2 + 0.01, h * 0.35, 0.08); c.add(k.build("EvidenceBox")); c.position.set(-0.66 + (i % 3) * 0.66, i < 3 ? 1.64 : 1.04, -0.86); g.add(c); V.boxes.push({ c, h, y: c.position.y }); });
    g.position.set(x0, 0, z0); g.rotation.y = Math.PI; rt.add(g); rt.cols.push({ id: "evidence", x0: x0 - 1.05, x1: x0 + 1.05, z0: z0 - 0.3, z1: z0 + 1.2, on: true });          // (against the front wall, across from the desk)
    ensureModels(["npcMan"]).then(() => { if (rt.disposed || !P.box) return; rt.person("evclerk", "npcMan", { x: x0 - 0.55, z: z0 + 0.45, ry: Math.PI }, { name: L.who, colors: { Top: "#8D9DB6", Bottom: "#37474F" }, collide: false }); }).catch(() => {});
    V.hot = rt.hot({ id: "evidence", x: x0, z: z0 - 0.95, r: 1.25, who: "evclerk", label: () => L.hot[P.box ? P.box.step : 0], enabled: () => !!P.box, action: r => counter(r) });
    // the stamp's own little table
    const T = new THREE.Group(), k = new Kit(); k.box(0.8, 0.04, 0.5, "#A9784F", 0, 0.78, 0); for (const x of [-0.35, 0.35]) for (const z of [-0.2, 0.2]) k.box(0.04, 0.76, 0.04, "#8D6040", x, 0.38, z); k.box(0.16, 0.03, 0.12, "#1B5E20", 0.29, 0.815, -0.14); const paper = textPlane(["FORM 14-B"], { w: 0.46, h: 0.3, bg: "#FFFDF4", fg: "#546E7A", font: 62 }); rt.own(paper.material, paper.material.map); paper.rotation.x = -Math.PI / 2; paper.rotation.z = Math.PI; paper.position.set(-0.04, 0.803, 0.04);
    const S = new Kit(); S.box(0.1, 0.03, 0.08, "#B71C1C", 0, 0.015, 0).cyl(0.018, 0.026, 0.12, "#5D4037", 0, 0.09, 0); V.stamp = S.build("Stamp"); V.stamp.position.set(0.29, 0.83, -0.14); T.add(k.build("StampTable"), paper, V.stamp); T.position.set(STAMP.x, 0, STAMP.z); rt.add(T); V.table = T; V.paper = paper; rt.cols.push({ id: "stampTable", x0: STAMP.x - 0.42, x1: STAMP.x + 0.42, z0: STAMP.z - 0.28, z1: STAMP.z + 0.3, on: true });
    rt.hot({ id: "evstamp", x: STAMP.x, z: STAMP.z - 0.75, r: 1.1, label: L.stampHot, enabled: () => !!P.box && P.box.step === 1, action: r => stamps(r) });
}
/** At the counter: he ASKS (golden rule 13). The first row is the one that always works. */
export async function counter(rt) {
    if (!still(rt)) return; const n = E.clerkPrice(P), s = P.box.step, i = await rt.choose(L.who, L.hi[P.raids % L.hi.length], [[L.sign, L.again, L.shelf][s], L.look(n), L.grab, L.no], opts(rt)); if (!still(rt)) return;
    if (i === 0) return s === 0 ? form(rt) : s === 1 ? rt.say(L.who, L.toStamp, opts(rt)) : shelf(rt); if (i === 1) return cookies(rt, n); if (i === 2) return grab(rt);
}
async function form(rt) {
    await rt.say(L.who, L.form, opts(rt)); for (const [q, A, R] of L.q) { if (!still(rt)) return; const i = await rt.choose(L.who, q, A, opts(rt)); if (i < 0 || !still(rt)) return; for (let k = 0; k < 3; k++) tone(700 + k * 40, 0.03, "square", 0.03, 500, k * 0.09); await rt.say(L.who, R[i], opts(rt)); }
    if (!still(rt)) return; step(1); await rt.say(L.who, L.toStamp, opts(rt));
}
/** The stamp swings over the form; a press brings it down. Three good ones, or eight of any kind. */
export async function stamps(rt) {
    const V = rt.data.evidence, S = V.stamp, at = new THREE.Vector3(STAMP.x, 1.1, STAMP.z); let good = 0, all = 0, t = 0, down = 0, hit = null; const home = S.position.clone(), marks = [];
    look(rt, [STAMP.x + 0.25, 1.62, STAMP.z - 0.95], [STAMP.x, 0.86, STAMP.z], true);
    await rt.runMode({ tap: true, prompt: L.stampAt, start() { S.rotation.set(0, 0, 0); }, update(r, dt, I) {
        t += dt; const x = -0.04 + Math.sin(t * (2.1 + good * 0.35)) * 0.27; if (down > 0) { down -= dt; S.position.y = 0.815 + Math.max(0, 0.2 - down) * 0.9; if (down <= 0) { S.position.y = 1; if (good >= 3 || all >= 8) return true; } return false; } S.position.set(x, 1, 0.04);
        if ((I.interact || I.confirm) && t > 0.3) { all++; const ok = Math.abs(x + 0.04) < 0.115; if (ok) good++; hit = ok; down = 0.42; S.position.y = 0.815; tone(ok ? 130 : 95, 0.12, "square", 0.12, 60); const K = new Kit(); K.cyl(0.04, 0.04, 0.002, ok ? "#C62828" : "#E57373", 0, 0, 0, { seg: 14 }); const m = K.build("StampMark"); m.position.set(ok ? -0.17 + (good - 1) * 0.13 : x, 0.806 + all * 0.0004, ok ? 0.08 : 0.04 + (all % 3) * 0.05); V.table.add(m); marks.push(m); r.bubble(ok ? L.good[good - 1] : L.bad[all % L.bad.length], at, 1.4); } return false;
    } });
    unlook(rt); S.position.copy(home); if (!still(rt)) return; if (good < 3 && !(all >= 8)) return; step(2); H.toast(good < 3 ? L.enough : L.stamped, "gold", { key: "evstamp" }); return hit;
}
/** The shelf: six boxes, one of them warm. The first she opens is never hers. */
export async function shelf(rt) {
    const V = rt.data.evidence, ME = 2, open = new Set(); let tries = 0; const c = clerk(rt), was = c && c.p.obj.position.clone(); V.bars.visible = false; if (c) c.p.obj.position.set(CAGE.x + 0.9, 0, CAGE.z + 0.35); look(rt, [CAGE.x, 1.72, CAGE.z - (rt.set.camera.aspect < 1 ? 1.95 : 1.15)], [CAGE.x, rt.set.camera.aspect < 1 ? 1.05 : 1.42, CAGE.z + 0.88], true);          // (upright a step back: the boxes at both ends were half out of the picture)
    try { while (still(rt)) {
        const T = L.boxes.map((b, i) => i).filter(i => !open.has(i)).slice(0, 6), show = tries ? T : T.slice(0, 4), i = await rt.choose(L.who, L.shelfAsk[Math.min(tries, L.shelfAsk.length - 1)], show.map(k => L.boxes[k][0]), opts(rt)); if (i < 0 || !still(rt)) return; let k = show[i]; tries++;
        // (she guessed right at once: he hands her the one beside it. It's that kind of a shelf.)
        if (tries === 1 && k === ME) k = 3; const b = V.boxes[k]; await slide(rt, b.c, 0.34); tone(k === ME ? 520 : 200, 0.12, "triangle", 0.09, k === ME ? 780 : 150);
        if (k !== ME) { open.add(k); await rt.say(L.who, L.boxes[k][1], opts(rt)); if (rt.disposed) return; await slide(rt, b.c, -0.34); continue; }
        await rt.say("Lulu", L.mine, { person: rt.lulu, color: "#E91E63" }); if (!still(rt)) return; await rt.say(L.who, L.done, opts(rt)); if (still(rt)) got(rt, "signed"); return;
    } } finally { if (!rt.disposed) { V.bars.visible = true; if (c) c.p.obj.position.copy(was); unlook(rt); } }
}
/** One thing slides toward her (or back), eased, in the room's own time. */
const slide = (rt, o, d) => new Promise(done => { const z = o.position.z; let t = 0; const f = () => { if (rt.disposed) return done(); t = Math.min(1, t + 0.09); o.position.z = z + d * (1 - (1 - t) * (1 - t)); if (t < 1) rt.timers.push({ once: true, t: 0.03, gate: false, fn: f }); else done(); }; f(); });
async function cookies(rt, n) {
    if (!wallet.spend(n)) return rt.say(L.who, L.poor, opts(rt)); const r = E.clerk(P); saveSoon(); if (r.ok) { for (const t of L.looked) { await rt.say(L.who, t, opts(rt)); if (rt.disposed) return; } return got(rt, "clerk"); }
    tone(180, 0.2, "sawtooth", 0.05, 120); for (const t of L.caught) { await rt.say(L.who, t, opts(rt)); if (!still(rt)) return; } runOut(rt, L.cookieCharge);
}
/** He turns to the shelf now and then. One press: his back is turned → it is under her arm; he is looking → so is the policeman. And at the door somebody may still look up. */
export async function grab(rt) {
    const c = clerk(rt); let t = 0, res = ""; look(rt, [CAGE.x + 1.5, 1.7, CAGE.z - 2.3], [CAGE.x - 0.1, 1.15, CAGE.z + 0.3]); H.toast(L.grabHint, "", { key: "evgrab" });
    await rt.runMode({ tap: true, up: "LEAVE IT", prompt: L.grabAt, update(r, dt, I) { t += dt; const k = (t % 3.1) / 3.1, back = k > 0.45 && k < 0.8; if (c) { const h = back ? 0 : Math.PI, o = c.p.obj; o.rotation.y += (h - o.rotation.y) * Math.min(1, dt * 12); } if (I.back) return true; if ((I.interact || I.confirm) && t > 0.5) { res = back ? "got" : "seen"; return true; } return t > 45; } });
    unlook(rt); if (c) c.p.obj.rotation.y = Math.PI; if (!res || !still(rt)) return;
    if (res === "got") {
        const box = crate(rt); box.scale.setScalar(0.6); box.position.set(0, 0.95, 0.34); rt.lulu.obj.add(box); rt.bubble(L.got, rt.lulu.obj, 3, { hold: true }); const d = rt.spots.door; await rt.walkTo(3.4, 2.3, 3); if (still(rt)) await rt.walkTo(d.x - 1.6, 2.5, 3); if (!still(rt)) { box.removeFromParent(); return; }
        if (E.dice(P) < E.WAYS.grab) { E.add(P, { what: L.grabNote, weight: 2, by: "raid" }); giveBack("grab"); tone(523, 0.1, "triangle", 0.08, 784); return void rt.leave(); } box.removeFromParent(); saveSoon();
    }
    const who = rt.byId.deskcop; tone(180, 0.2, "sawtooth", 0.06, 120); rt.bubble(res === "got" ? L.seen[1] : L.seen[0], (res === "got" && who ? who : c || rt.lulu).p ? (res === "got" && who ? who : c).p.obj : rt.lulu.obj, 2.4, { hold: true }); await rt.wait(1.1); if (still(rt)) runOut(rt, L.grabCharge);
}
function got(rt, how) { if (!giveBack(how) || rt.disposed) return; tone(523, 0.1, "triangle", 0.08, 784); rt.burst({ x: CAGE.x, y: 1.4, z: CAGE.z - 0.5 }, ["#FFD54F", "#FFFFFF", "#90CAF9"], 18, 2, 0.05); }

on("interior:enter", () => { try {
    const rt = current(); if (!rt || !live()) return; const ima = (t, s = 5) => rt.timers.push({ once: true, t: s, gate: false, fn: () => { const m = rt.byId.ima; if (!rt.disposed && m && !RT.busy) rt.bubble(t, m.p.obj, 5, { hold: true }); } });
    if (rt.def.id === "police" && P.box) cage(rt); if (rt.def.id !== "luluHome" || !P.raids) return;
    if (P.t - P.last < 4 * E.DAY) { const l = label(rt, ["ELECTRONICS"], 0.2, 0.07); l.position.set(...TOASTER); rt.add(l); if (!P.told && rt.byId.ima) { P.told = 1; saveSoon(); return ima(RW.after.ima[P.raids % RW.after.ima.length]); } }
    // (Ima asks if she has been there: another day, three times at most, then she doesn't mix in)
    if (P.box && rt.byId.ima && P.asks < RW.imaAsk.length && P.t - P.askAt > E.DAY) { ima(RW.imaAsk[P.asks]); P.asks++; P.askAt = P.t; saveSoon(); }
} catch (e) { console.error("[raid] room", e); } });
export const roomsDebug = { CAGE, STAMP, counter, form, stamps, shelf, grab, cookies };
