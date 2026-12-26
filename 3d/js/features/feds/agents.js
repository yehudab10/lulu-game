// features/feds/agents.js — 📏🥪 LYNE AND DOTT on foot: they walk up to her in the street (or she walks up to their car), read her what they have, and ask what she
// would like to do about it (golden rule 13: a menu). Give it back · somebody else · a lawyer · feed Dott · walk off. She can leave in the middle of a sentence.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { WITNESSES } from "../law/court.js";
import { LAWYER_TIERS } from "../law/data.js";
import { lawyerFee, chargeCoins, levyCoins } from "../law/rules.js";
import { LYNE, DOTT, OL, VISIT as V, STATES, FOOD, CAR } from "./data.js";
import * as R from "./rules.js";
import { S, hello, walking, herPos, looks, lulu, pick, note, roll, saveSoon, emit, wallet, letter, hunted } from "./state.js";
import { G, unpark } from "./graycar.js";

export const A = { two: null, busy: false, bye: 0, wait: 0, sayT: 0, asked: false, tries: 0 };
export const body = who => { const p = spawnPerson(who.model, { colors: who.colors, role: "clerk" }); p.obj.name = "feds" + who.name.split(" ")[1]; return p; };
WITNESSES.feds_lyne = () => body(LYNE); WITNESSES.feds_dott = () => body(DOTT);
const O = who => { const m = A.two && A.two.find(q => q.who === who); return Object.assign({ emoji: who.emoji, color: who.color }, m ? { person: m.p } : { noPerson: true }); };
export const total = () => (wallet.coins | 0) + (ctx.bank && ctx.bank.balance ? ctx.bank.balance | 0 : 0);
const hot = () => { try { return ctx.rob ? ctx.rob.hot | 0 : 0; } catch (e) { return 0; } };
/** Something in her bag Dott would eat → its id | null */
export const snack = () => { try { const b = ctx.houseitems && ctx.houseitems.bag || []; const x = b.find(i => FOOD.includes(i.id || i)); return x ? x.id || x : null; } catch (e) { return null; } };
export const stage = how => { saveSoon(); emit("feds:stage", { stage: S.stage, how }); note("stage", { stage: S.stage, how }); };
export function closeFile(how) { R.close(S, how); unpark(); stage(how); }

/** The talk. own = she came to them. Every answer that costs something is asked once and said plainly. → how it ended */
export async function visit(own = false) {
    if (A.busy || ctx.dialogOpen || !S.stage) return ""; A.busy = true; const id = S.closed;
    const still = r => r >= 0 && S.closed === id && !hunted(), L = async (who, t, act) => { const m = A.two && A.two.find(q => q.who === who); if (m && act) m.p.act(act); return still(await say(who.name, t, O(who))); };
    const off = () => { A.busy = false; if (S.closed !== id || !S.stage) return "gone"; R.refused(S, roll); A.bye = 0.01; stage("walked"); if (ctx.foot && A.two) { ctx.foot.say(A.two[1].p.obj, OL.walk, 2.6); setTimeout(() => { if (A.two && ctx.foot) ctx.foot.say(A.two[0].p.obj, OL.walkL, 2.4); }, 2200); } return "walked"; };
    try {
        S.known |= 1; S.spot = S.spot || looks(); emit("feds:visit", { own });
        if (!await L(LYNE, own ? OL.hiOwn : OL.hi.replace("{hi}", hello()), own ? "write" : "nod")) return off(); if (!await L(DOTT, OL.hi2, "wave")) return off();
        const F = S.facts.slice(-3); if (!await L(LYNE, OL.knows(S.facts.length), "open")) return off();
        for (const f of F.slice(-2)) if (f.from && !await L(LYNE, OL.item(f, STATES[f.from], STATES[f.to]), "point")) return off();
        let fed = false, law = false;
        for (;;) {
            const n = R.price(S, own, total() + hot()), rows = [];
            if (n >= 100) rows.push(["give", OL.give(n)]); if (!A.tries) rows.push(["blame", OL.blame]); if (!law) rows.push(["lawyer", OL.lawyer]); if (!fed && snack()) rows.push(["food", OL.food]); rows.push(["no", OL.no]);
            const i = await choose(LYNE.name, OL.menu, rows.map(r => r[1]), O(LYNE)), k = rows[i] && rows[i][0]; if (!still(i) || !k) return off();
            if (k === "give") { pay(n); R.close(S, "paid"); saveSoon(); await L(LYNE, OL.paid, "write"); await L(DOTT, OL.paid2, "wave"); unpark(); stage("paid"); A.bye = 0.01; emit("feds:deal", { how: "paid", n }); return "paid"; }
            if (k === "blame") {
                A.tries++; const now = looks(), al = ctx.weave && ctx.weave.alias ? ctx.weave.alias() : null; if (al && !await L(DOTT, al.say, "look")) return off(); const ok = roll() < R.blameP(S, R.changed(S, now.look, now.car)) + (al ? al.p : 0), shut = R.blamed(S, ok);
                if (ok) { await L(DOTT, OL.blameOk, "look"); await L(LYNE, OL.blameOk2, "give"); if (S.closed !== id) return "gone"; if (shut) closeFile("blame"); else { S.stage = 2; S.next = S.t + R.RT.rest; stage("blame"); } A.bye = 0.01; emit("feds:deal", { how: "blame", ok }); return "blame"; }
                if (!await L(LYNE, OL.blameNo, "no") || !await L(DOTT, OL.blameNo2, "nod")) return off(); saveSoon(); continue;
            }
            if (k === "lawyer") {
                const T = LAWYER_TIERS.map(tr => ({ tr, fee: lawyerFee(tr, 2) })).filter(x => wallet.coins >= x.fee), j = await choose(LYNE.name, OL.lawAsk, T.map(x => `${x.tr.name} · ${x.fee} 💰`).concat([OL.lawNo]), O(LYNE)); if (!still(j)) return off(); if (j >= T.length) continue;
                law = true; chargeCoins(T[j].fee); const shut = R.lawyered(S, T[j].tr.mitig); saveSoon(); if (!await L(LYNE, shut ? OL.lawOk : OL.lawLess, shut ? "sigh" : "write")) return shut ? (closeFile("lawyer"), A.bye = 0.01, "lawyer") : off(); if (shut) { closeFile("lawyer"); A.bye = 0.01; emit("feds:deal", { how: "lawyer" }); return "lawyer"; } continue;
            }
            if (k === "food") { fed = true; const id2 = snack(); if (id2 && ctx.houseitems.take(id2)) { S.tip = 1; S.sure = Math.max(0, S.sure - R.RT.kugel); saveSoon(); if (!await L(DOTT, OL.ate, "eat") || !await L(LYNE, OL.ateL, "look")) return off(); } continue; }
            await L(LYNE, OL.noAns, "no"); await L(DOTT, OL.noAns2, "shrug"); if (S.closed !== id) return "gone"; R.refused(S, roll); A.bye = 0.01; stage("no"); return "no";
        }
    } finally { A.busy = false; }
}
/** Hot money goes first, then her pocket and the bank. Never below 0, never a debt. */
function pay(n) { let left = n; const h = Math.min(left, hot()); if (h > 0 && ctx.rob.giveUp) left -= ctx.rob.giveUp(h); if (left > 0) levyCoins(left); note("paid", { n }); }

// ── walking up to her ──
const solid = (x, z) => { try { return ctx.foot.debug.camSolid(x, z); } catch (e) { return false; } };
/** 🎥 A phone held upright: over her shoulder at the TWO of them (the pair shot framed one and cut the other in half). */
const FROM = new THREE.Vector3(), LOOK = new THREE.Vector3();
function twoShot() {
    const f = herPos(), was = A.shotF; if (!A.busy || !A.two || !f || !ctx.dialogOpen || innerWidth >= innerHeight) return null;
    const mx = (A.two[0].x + A.two[1].x) / 2, mz = (A.two[0].z + A.two[1].z) / 2, d = Math.hypot(mx - f.x, mz - f.z); if (d < 0.6 || d > 6) return null;
    const ux = (mx - f.x) / d, uz = (mz - f.z) / d; FROM.set(f.x - ux * 2.3 + uz * 0.95, 2.15, f.z - uz * 2.3 - ux * 0.95); LOOK.set(mx - ux * 0.3, 0.75, mz - uz * 0.3); A.shotF = ctx.frames; if (!was || ctx.frames - was > 20) ctx.cam.snap();      // (a cut: the glide showed an empty road through their first line)
    return { from: FROM, look: LOOK, fov: 52, rate: 6 };
}
export function dropTwo() { for (const m of A.two || []) m.p.obj.removeFromParent(); A.two = null; A.bye = 0; }
function place(at, h) { A.two = [LYNE, DOTT].map((who, i) => { const p = body(who), x = at.x + Math.cos(h) * (i ? -0.5 : 0.5), z = at.z - Math.sin(h) * (i ? -0.5 : 0.5); p.obj.position.set(x, 0.05, z); p.obj.rotation.y = h; ctx.scene.add(p.obj); return { who, p, x, z }; }); A.trail = []; A.sayT = 1; A.t = 0; }
/** From their parked car if it is near, else from behind her, out of the houses. → bool */
export function sendTwo() {
    if (A.two || !models.npcMan || !models.npcWoman) { ensureModels(["npcMan", "npcWoman"]).catch(() => {}); return false; }
    const f = herPos(), h = ctx.foot.facing || 0, cand = [];
    if (G.kerb) cand.push({ x: G.kerb.x + Math.cos(G.kerb.h) * 1.7, z: G.kerb.z - Math.sin(G.kerb.h) * 1.7, d: 1 });
    for (const [d, a] of [[V.from, 0], [13, 0.4], [13, -0.4], [10, 0.7], [10, -0.7], [8, 0]]) cand.push({ x: f.x - Math.sin(h + a) * d, z: f.z - Math.cos(h + a) * d });
    for (const c of cand) { let bad = solid(c.x, c.z); for (let q = 0.1; q < 1 && !bad; q += 0.1) bad = solid(f.x + (c.x - f.x) * q, f.z + (c.z - f.z) * q); if (!bad) { place(c, Math.atan2(f.x - c.x, f.z - c.z)); note("walkup"); return true; } }
    return false;
}
/** Round their own parked car, not through it. */
function round(m) {
    const k = G.kerb; if (!k) return; const c = Math.cos(k.h), s = Math.sin(k.h), dx = m.x - k.x, dz = m.z - k.z, side = dx * c - dz * s, along = dx * s + dz * c;
    if (Math.abs(side) < 1.35 && Math.abs(along) < 2.6) { const e = (Math.sign(side) || 1) * 1.35 - side; m.x += c * e; m.z -= s * e; }
}
export function agentsTick(dt) {
    if (!A.two) return;
    const f = walking() ? herPos() : null; if (!f) { if (!ctx.dialogOpen) dropTwo(); return; }
    A.t += dt; let near = 1e9;
    const last = A.trail[A.trail.length - 1]; if (!last || Math.hypot(last.x - f.x, last.z - f.z) > 0.8) A.trail.push({ x: f.x, z: f.z }); if (A.trail.length > 90) A.trail.shift();
    if (A.bye) A.bye += dt;
    A.two.forEach((m, i) => {
        const d = Math.hypot(f.x - m.x, f.z - m.z); near = Math.min(near, d); let v = 0, h = null;
        if (A.bye) { h = A.byeH == null ? (A.byeH = Math.atan2(m.x - f.x, m.z - f.z)) : A.byeH; if (solid(m.x + Math.sin(h) * 1.2, m.z + Math.cos(h) * 1.2)) A.byeH = h += dt * 2; v = 1.5; }
        else if (!A.busy && d > V.gap + i * 0.5) { const q = d < 7 || A.trail.length < 2 ? f : A.trail[0]; h = Math.atan2(q.x - m.x, q.z - m.z); v = d > 12 ? 3.4 : 1.7; if (q !== f && Math.hypot(q.x - m.x, q.z - m.z) < 1.2) A.trail.shift(); }
        if (v) { const o = A.two[1 - i], s = Math.hypot(o.x - m.x, o.z - m.z), k = s < 0.8 && s > 0.01 ? (m.x - o.x) * Math.cos(h) - (m.z - o.z) * Math.sin(h) > 0 ? 0.6 : -0.6 : 0; m.x += (Math.sin(h) * v + Math.cos(h) * k) * dt; m.z += (Math.cos(h) * v - Math.sin(h) * k) * dt; }
        round(m); m.p.obj.position.set(m.x, 0.05, m.z); if (v) m.p.obj.rotation.y += Math.atan2(Math.sin(h - m.p.obj.rotation.y), Math.cos(h - m.p.obj.rotation.y)) * Math.min(1, dt * 8); else m.p.face(f.x, f.z, dt, 5);
        m.p.update(dt, { walk: v });
    });
    if (A.bye) { if (near > V.bye || A.bye > 24) { A.byeH = null; dropTwo(); } return; }
    if ((A.sayT -= dt) <= 0 && near < 11 && !ctx.dialogOpen && ctx.foot) { A.sayT = 15; ctx.foot.say(A.two[0].p.obj, pick(OL.walkup), 3.2); A.two[0].p.act("wave"); }
    // she won't stand still for them: they write that down, and plan something
    if (!A.busy && (A.t > V.give || near > 60)) { R.refused(S, roll); stage("ignored"); if (near > 60) dropTwo(); else A.bye = 0.01; }
}
on("run:start", () => { dropTwo(); A.busy = false; A.tries = 0; }); on("title", dropTwo); on("town:leave", dropTwo);
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 3.4, short: "TALK", pos: () => (A.two && !A.busy && !A.bye && walking() ? { x: A.two[0].x, z: A.two[0].z } : null), label: () => OL.ask, act: () => { visit(false); } });
    ctx.foot.addSpot({ r: 3.2, short: "TALK", pos: () => (G.kerb && !A.two && !A.busy && S.stage >= 2 && walking() ? { x: G.kerb.x + Math.cos(G.kerb.h) * 1.5, z: G.kerb.z - Math.sin(G.kerb.h) * 1.5 } : null), label: () => OL.window,
        act: async () => { if (!models.npcMan || !models.npcWoman) await ensureModels(["npcMan", "npcWoman"]).catch(() => {}); if (!G.kerb || !walking()) return; if (!A.two) { const k = G.kerb, f = herPos(), s = Math.sign((f.x - k.x) * Math.cos(k.h) - (f.z - k.z) * Math.sin(k.h)) || 1; place({ x: k.x + Math.cos(k.h) * 1.7 * s, z: k.z - Math.sin(k.h) * 1.7 * s }, k.h); } visit(true); } });
    if (ctx.foot.addFrame) ctx.foot.addFrame(twoShot);
    try { if (ctx.mp && ctx.mp.showMine) ctx.mp.showMine("feds_two", { model: "npcWoman", colors: LYNE.colors, source: () => (A.two ? A.two.map(m => ({ x: m.x, z: m.z, h: m.p.obj.rotation.y })) : []) }); } catch (e) { /* alone */ }
});
export { letter };
