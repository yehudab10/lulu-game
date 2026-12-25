// features/computer/raidscene.js — 📦 THE KNOCK (roadmap 93 d): played in her own house, in the morning. Two agents she knows from the flower van, one crate, one sheet of labels.
// She opens the door (or asks for her lawyer, or shuts it in their faces); Feinkuchen finds the toaster; Brack carries the computer off the desk and holds out a hand for the phone; Ima has soup.
// Nothing is taken before "carry it out" (one step: the crate, the bill, the save together); a reload before it = they knock again, after it = it is done.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { ensureModels } from "../../models.js";
import { wallet } from "../../core/save.js";
import { FISHEL, RUTHIE } from "../phonestore/bureau.js";
import { LAWYER_TIERS } from "../law/data.js";
import { chargeCoins, levyCoins, lawyerFee } from "../law/rules.js";
import { standUp } from "../usables/index.js";
import { tone } from "../interiors/fx.js";
import { ui } from "../../core/uisfx.js";
import { pick, fadeObj } from "../interiors/engine.js";
import { crate, label } from "./model.js";
import { TOASTER } from "./raidrooms.js";
import { RW } from "./raidwords.js";
import { P, E, live, quiet, tell, carryOff, redesk, shutOut } from "./raid.js";

const FACE = { emoji: "🕴️", color: "#546E7A" }, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rap = () => { for (let i = 0; i < 3; i++) tone(150, 0.09, "square", 0.09, 90, i * 0.17); };
/** Somebody walks along these points. → when there */
const stroll = (rt, q, pts, sp = 1.75) => new Promise(done => { let i = 0; q.step = (p, dt) => {
    const o = p.obj, t = pts[i]; if (!t || rt.disposed) { q.step = null; q.pose = {}; return done(); }
    const dx = t[0] - o.position.x, dz = t[1] - o.position.z, l = Math.hypot(dx, dz), st = sp * dt; if (l <= st + 0.02) { o.position.x = t[0]; o.position.z = t[1]; i++; return; }
    o.position.x += dx / l * st; o.position.z += dz / l * st; const h = Math.atan2(dx, dz), d = ((h - o.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; o.rotation.y += d * Math.min(1, dt * 9); q.pose = { walk: sp };
}; });
const turn = (q, x, z) => { q.p.obj.rotation.y = Math.atan2(x - q.p.obj.position.x, z - q.p.obj.position.z); };
/** The way through the house, room by room (its doorways, and round the furniture): the points between two x's. */
function ways(rt, home, din) {
    const V = rt.data.V || {}, cx = V.cx || [], N = home ? [[-5.7, 0.35], [-3.1, 1.0], [-2.1, 1.6], [din.x, 1.55], [3.1, 0.8], [5.6, 0.4]] : [[din.x, 1.45]].concat(cx.slice(1).map((x, i) => [(x + cx[i]) / 2, 0.6])); N.sort((a, b) => a[0] - b[0]);
    return (x0, x1) => { const lo = Math.min(x0, x1) + 0.25, hi = Math.max(x0, x1) - 0.25, L = N.filter(p => p[0] > lo && p[0] < hi); return x0 < x1 ? L : L.reverse(); };
}
/** What Feinkuchen finds: Ima's toaster; in a home of her own the fridge (it hums). at: where he stands · p, ry, w: where the label goes */
function thing(rt, home, din) {
    if (home) return { at: [-7.25, -1.6], p: TOASTER, w: 0.24 }; const c = rt.cols.find(x => /^Fridge/.test(x.id)), f = c ? { x: (c.x0 + c.x1) / 2, z: c.z1 } : null;
    return f ? { at: [f.x + 0.45, f.z + 0.75], p: [f.x, 1.35, f.z + 0.012], w: 0.4 } : { at: [din.x - 0.9, 1.2], p: [din.x, 1.5, 2.7], ry: Math.PI, w: 0.4 };
}

/** The picture is told from close by, not from behind Lulu: a fixed look at what is happening, coming in a hair. side: from the left (−1) or the right (1); up: how far beside it the lens points on an upright phone, where the picture is narrow. Upright the lens is wider, and the box with the words never covers it. */
function shot(rt, x, y, z, side = 1, up = 0, back = 1.95) {
    rt.clearFades(); for (const q of rt.people) if (q.p.obj.userData.fadedNow || q.camA < 1) { q.camA = 1; fadeObj(q.p.obj, 1); } const s = z > 0 ? -1 : 1, B = rt.bounds || {}, cl = (v, a, b) => Math.max(a == null ? -99 : a, Math.min(b == null ? 99 : b, v)), p0 = V3(cl(x + side * 1.45, B.x0 + 0.1, B.x1 - 0.1), 1.72, z + s * back), at = V3(x, y, z); let t = 0;
    rt.camFn = (r2, dt) => { t += dt || 0; const cam = r2.set.camera, k = 1 - 0.1 * Math.min(1, t / 5), port = cam.aspect < 1, fov = port ? 68 : 54; cam.position.set(at.x + (p0.x - at.x) * k, p0.y, at.z + (p0.z - at.z) * k); if (port) { cam.position.x += (p0.x - at.x) * 0.24; cam.position.z += (p0.z - at.z) * 0.24; } cam.lookAt(at.x + (port ? up : 0), at.y - (port ? 0.42 : 0.16), at.z); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } return true; };
}
const lens = (rt, x, y, z) => { rt.camFn = null; rt.orbiting = false; rt.focusAt = V3(x, y, z); };

export async function scene(rt, D) {
    const home = rt.def.id === "luluHome", ok = () => !rt.disposed && !rt.leaving && ctx.state === "interior" && live(), L = rt.lulu.obj, door = rt.spots.door || { x: 0, z: 2 }, din = { x: door.x, z: Math.min(door.z, 2.1) };
    const go = ways(rt, home, din), desk = { x: D.stand[0], z: D.stand[1] }, Q = {}; let lab = null, note = null, box = null, done = false; tell("knock", { place: D.P.id });
    const say = (who, t, o = {}) => (ok() ? rt.say(who === "f" ? RW.fishel : who === "r" ? RW.ruthie : who === "ima" ? "Ima" : "Lulu", t, Object.assign({}, FACE, { person: who === "f" ? Q.f : who === "r" ? Q.r : who === "ima" ? rt.byId.ima : rt.lulu }, who === "ima" ? { emoji: "👩", color: "#D81B60" } : who === "l" ? { color: "#E91E63" } : null, o)) : Promise.resolve(-1));
    const look = (x, y, z) => lens(rt, x, y, z), jump = (q, p) => { q.p.obj.position.set(p[0], 0, p[1]); };
    rt.busy = true; rt.lock = true;
    try {
        if (rt.data.sitting) standUp(rt, { stay: true }); rap(); rt.bubble("*KNOCK KNOCK KNOCK*", V3(door.x, 1.9, door.z + 0.5), 2.2, { hold: true }); L.rotation.y = Math.atan2(door.x - L.position.x, door.z - L.position.z);
        await Promise.all([ensureModels(["npcMan", "npcWoman"]).catch(() => {}), rt.wait(1.5)]); if (!ok() || quiet()) return;
        { const s = Math.sign(L.position.x - din.x) || -1, to = [din.x + s * 1.35, 1.15]; for (const p of go(L.position.x, to[0]).concat([to])) { await rt.walkTo(p[0], p[1], 4); if (!ok()) return; } L.rotation.y = Math.atan2(din.x - L.position.x, din.z - L.position.z); }
        ui("doorIn"); for (const [k, m, c, dx] of [["f", "npcMan", FISHEL, -0.45], ["r", "npcWoman", RUTHIE, 0.45]]) { Q[k] = rt.person("raid_" + k, m, { x: din.x + dx, z: din.z, ry: Math.PI }, { name: k === "f" ? RW.fishel : RW.ruthie, colors: c, collide: false, faceLulu: true }); const q = Q[k]; q.post = (p, dt) => { if (q.step) q.step(p, dt); if (q.carry) q.carry(); }; }
        box = crate(rt); box.position.set(0, 0.86, 0.42); Q.r.p.obj.add(box); Q.r.carry = () => { const l = Q.r.p.limbs; for (const a of ["Arm_L", "Arm_R"]) if (l[a]) l[a].rotation.x = -1.25; };
        look(din.x, 1.25, din.z); rap();
        // she decides at the door
        let cut = 0.25, skill = 0; const i = await rt.choose(RW.fishel, RW.knock, RW.door, Object.assign({ person: Q.f }, FACE)); if (i < 0 || !ok()) return;
        if (i === 2) { await say("f", RW.shut); if (!ok()) return; shutOut(rt); return; }
        if (i === 1) {
            const n = 3 + E.size(P) / 5, T = LAWYER_TIERS.map(t => ({ t, fee: Math.max(12, lawyerFee(t, n)) })).filter(x => wallet.coins >= x.fee);
            if (!T.length) await say("f", RW.broke); else { const j = await rt.choose(RW.fishel, RW.lawyerAsk, T.map(x => `🤵 ${x.t.name} · ${RW.tag(x.fee, Math.round(E.ET.lawyer * x.t.mitig * 100))}`).concat([RW.never]), Object.assign({ person: Q.f }, FACE)); if (j < 0 || !ok()) return; if (T[j]) { chargeCoins(T[j].fee); skill = T[j].t.mitig; cut = 0.25 + skill * 0.25; await rt.say(T[j].t.name, pick(T[j].t.says), { emoji: "🤵", color: T[j].t.accent || "#455A64", noPerson: true }); } } if (!ok()) return;
        }
        const f = E.find(P, { lawyer: skill, cut: ctx.weave && ctx.weave.hidden ? ctx.weave.hidden() : 0 }), notes = P.items.slice().sort((a, b) => E.weigh(P, b) - E.weigh(P, a)).slice(0, 2).map(x => x.what);
        const first = ctx.weave && ctx.weave.knock ? ctx.weave.knock() : ""; if (first) { await say("f", first); if (!ok()) return; }
        await say("f", RW.file(notes)); if (!ok()) return; if (f.told) { await say("r", RW.told); if (!ok()) return; }
        // Feinkuchen and the toaster (in another house: whatever stands there with a cord)
        const T = thing(rt, home, din), at = q => q.p.obj.position; const inF = go(din.x, T.at[0]).concat(home ? [[-5.9, -0.7]] : [], [T.at]), inR = go(din.x, desk.x); await Promise.race([Promise.all([stroll(rt, Q.f, inF, 2.3), stroll(rt, Q.r, inR, 1.8)]), rt.wait(1.5)]); if (!ok()) return;
        shot(rt, T.p[0] + 0.25, 1.15, T.p[2] + 0.35, -1, 0.14); if (home && at(Q.f).x > -3.3) jump(Q.f, [-3.3, 0.95]); await stroll(rt, Q.f, home ? [[-5.6, 0.2], [-6.2, -1.1], T.at] : [T.at], 2.3); if (!ok()) return;
        turn(Q.f, T.p[0], T.p[2]); lab = label(rt, ["ELECTRONICS"], T.w, T.w * 0.36); lab.position.set(...T.p); lab.rotation.y = T.ry || 0; rt.add(lab); tone(900, 0.05, "square", 0.08, 500); Q.f.p.act("wave"); await say("f", RW.label); if (!ok()) return;
        if (home && rt.byId.ima) { await say("ima", RW.imaToaster); if (!ok()) return; }
        // Brack at the desk
        const px = D.P.at ? D.P.at[0] : D.P.x, pz = D.P.at ? D.P.at[2] : D.P.z; shot(rt, (px + desk.x) / 2, 1.15, (pz + desk.z) / 2, 1, -0.32); if (home && at(Q.r).x < 4.6) jump(Q.r, [4.6, 0.6]); await stroll(rt, Q.r, [[desk.x, desk.z + 0.35 * Math.sign(-pz || 1)]], 1.5); if (!ok()) return; turn(Q.r, px, pz);
        const gone = !rt.data.computer || P.held; if (gone) { await say("r", RW.emptyDesk); await say("l", RW.whereLulu); await say("f", RW.whereAnd); }
        else { const babka = P.decoy === "babka"; await say("r", P.decoy ? (f.fooled ? (babka ? RW.foolBabka : RW.foolWarm) : babka ? RW.babka1 : RW.cold1) : pick([RW.onIt, RW.heavy])); }
        if (!ok()) return; if (!gone && ctx.weave && ctx.weave.hidden && ctx.weave.hidden() > 0) { await say("r", RW.thin); if (!ok()) return; }
        // carried out: the computer into the crate, the case, the bill, the save — one step
        // (the case is as big as what she HAS: with a ship at the pier and forty coins in her purse she paid seven. What her purse and the bank can't cover goes on Mr. Zeitlin's statement)
        const bank = ctx.bank && ctx.bank.balance ? ctx.bank.balance | 0 : 0, own = (ctx.roadster && ctx.roadster.mine ? [{ name: "a car that says it isn't a car", paid: 0 }] : []).concat(ctx.bank && ctx.bank.things ? ctx.bank.things() : []), cars = ctx.bank && ctx.bank.worth ? ctx.bank.worth().cars : 0, tab = !!(ctx.highlife && ctx.highlife.on && ctx.highlife.tab), bill = E.fine(f.bill, (wallet.coins | 0) + bank + (tab ? cars + own.reduce((a, x) => a + x.paid, 0) : 0), cut), paid = bill > 0 ? levyCoins(bill) : 0, later = tab ? bill - paid : 0; if (later > 0) ctx.highlife.tab(RW.tabLine, later); done = true; carryOff(f, paid);
        if (!gone && D.g) { box.attach(D.g); D.g.position.set(0, 0.1, 0); D.g.rotation.set(0, 0, 0); if (D.lid) D.lid.rotation.x = D.shut; tone(260, 0.12, "triangle", 0.1, 170); Q.r.p.act("nod"); await rt.wait(0.8); if (!ok()) return; }
        note = label(rt, ["PROPERTY OF", "THE BUREAU"], 0.3, 0.17); note.rotation.x = -Math.PI / 2; note.position.set(px, (D.P.at ? D.P.at[1] : 0.76) + 0.012, pz + 0.02); if (!P.held && f.took) rt.add(note);
        if (home && rt.byId.ima) { rt.bubble(RW.imaSoup, rt.byId.ima.p.obj, 3.6, { hold: true }); }
        // the phone
        const s = Math.sign(din.x - L.position.x) || 1, back = go(at(Q.r).x, L.position.x).concat([[L.position.x + s * 0.95, L.position.z + 0.35]]); shot(rt, L.position.x + s * 0.5, 1.2, L.position.z + 0.15, 0, 0, 2.5); await Promise.all([stroll(rt, Q.r, back, 2), stroll(rt, Q.f, (home ? [[-5.9, -0.9]] : []).concat(go(at(Q.f).x, din.x), [[din.x + s * 0.3, din.z]]), 2.6)]); if (!ok()) return; turn(Q.r, L.position.x, L.position.z); turn(Q.f, L.position.x, L.position.z);
        const k = await rt.choose(RW.ruthie, RW.phone, RW.phoneOpts, Object.assign({ person: Q.r }, FACE)); if (!ok()) return;
        if (k === 1) { for (let n = 0; n < 6; n++) tone(n % 2 ? 1180 : 880, 0.09, "square", 0.05, 0, n * 0.12); rt.bubble(RW.ring, L, 2.4, { hold: true }); await rt.wait(1.2); await say("ima", home ? RW.imaCall : RW.imaCallOut); if (!ok()) return; }
        if (own.length && f.bill.id !== "none") { await say("f", RW.own(own[0].name, own[1] && own[1].name)); if (!ok()) return; } await say("f", RW.bill(paid, f.bill.id === "none", later)); if (!ok()) return; await say("r", RW.drawer); if (!ok()) return;
        const to = f.fed && ctx.fedprison && ctx.fedprison.on ? "fed" : f.bill.stay ? "stay" : ""; await say("f", to === "fed" ? RW.fed : to ? RW.stay : RW.bye); if (!ok()) return;
        if (to) { rt.lock = rt.busy = false; if (to === "fed" ? !ctx.fedprison.sentence(["WIRE FRAUD"]) : !(ctx.law && ctx.law.serveFed && ctx.law.serveFed(f.bill.stay))) await say("f", RW.bye); else return; }
        look(din.x, 1.1, din.z); await Promise.all([stroll(rt, Q.r, [[din.x + 0.3, din.z + 0.3]], 1.9), stroll(rt, Q.f, [[din.x - 0.3, din.z + 0.3]], 1.6)]); ui("doorOut");
    } finally {
        if (!rt.disposed) { rt.focusAt = null; if (rt.camFn) { rt.camFn = null; rt.orbiting = false; } rt.lock = false; rt.busy = false; for (const q of [Q.f, Q.r]) if (q) { q.p.obj.removeFromParent(); rt.people = rt.people.filter(x => x !== q); delete rt.byId[q.id]; } if (lab && !done) lab.removeFromParent(); if (note) note.removeFromParent(); if (done) redesk(); }
    }
}
