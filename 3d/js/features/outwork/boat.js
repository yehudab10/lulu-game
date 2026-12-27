// features/outwork/boat.js — 🛥️ HER SHIP, FOR A PARTY: Mr. Knotkin knows some people. She steers it herself, the trip it always is (yacht/sail.js), and the decks are full of them:
// somebody goes green in every sharp turn, they want the horn for the picture, slower for the soup, a dance, and at the green lady a man goes down on one knee: hold it still.
// They pay the fuel and her work; what she runs into is her own bill, as ever. Cost: nine guests in two merged meshes that sway, one real person; gone when the ship is tied up.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { say, choose } from "../../core/dialog.js";
import { Parts, person as figure } from "../coney/kit.js";
import { Kit, disposeObj } from "../decor/props.js";
import { how } from "../coneypark/kit.js";
import { addPiece, put, B } from "../yacht/berth.js";
import { BK } from "../yacht/broker.js";
import { SL, cast } from "../yacht/sail.js";
import { HOW } from "../yacht/sea.js";
import { HELM, Y } from "../yacht/decks.js";
import { KEEP, WHO } from "../yacht/data.js";
import { gone } from "../yacht/people.js";
import { splash } from "../yacht/sound.js";
import { tone } from "../interiors/fx.js";
import { BOAT } from "./data.js";
import * as R from "./rules.js";
import { open, worth, tired, paid, pick, other, fail, log, T } from "./state.js";

/** The party on board: P (which) · q marks · ask: what they want now. */
export const PT = { on: null, g: null, sway: [], host: null };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const bigger = () => 1 + T.size * (ctx.yacht.tier || 0);

// ── Mr. Knotkin's row ──
BK.longer.unshift(p => {
    if (!open() || ctx.yacht.crewGone || ctx.yacht.towed) return null; const W = WHO.knotkin, o = { emoji: W.emoji, color: W.color, person: p };
    return { label: BOAT.row, act: async () => {
        await say(W.name, PT.met ? tired("boat") || BOAT.again : BOAT.hello[0], o); PT.met = 1; const P = other("boat", BOAT.parties);
        const i = await choose(W.name, `${P.pitch} ${BOAT.ask(Math.round(worth("boat") * bigger()))}`, [P.name, BOAT.no], o); if (i !== 0) return false; go(P); return true;
    } };
});
export function go(P) { PT.next = P; dissolve(() => put(HELM.u - 1.6, 0.2, HELM.y, Math.PI / 2)); setTimeout(() => { if (PT.next === P && !cast()) PT.next = null; }, 500); }

// ── on board ──
const TOPS = ["#E53935", "#1E88E5", "#43A047", "#FB8C00", "#8E24AA", "#00ACC1", "#F06292", "#FDD835", "#5C6BC0"];
/** Where they stand: the deck by the pool, the table upstairs, the roof before the wheel (what she sees past the glass). [u, v, y, h] */
const SPOTS = [[7.0, -0.9, Y.main, 0.4], [8.4, 0.5, Y.main, -2.2], [15.0, -2.2, Y.main, 1.2], [15.4, 1.6, Y.main, 2.6], [22.0, -0.4, Y.upper, 1.0], [23.6, -1.7, Y.upper, -1.3], [37.4, -3.2, Y.fly, -1.2], [38.6, 3.0, Y.fly, -1.9], [40.2, 3.2, Y.fly, -1.5]];
const HOST = [38.4, -1.7, Y.fly], COUPLE = [40.4, 0.2, Y.fly];
function board(P) {
    const g = PT.g = new THREE.Group(); g.name = "Outwork_party"; B.ship.add(g); PT.sway = [];
    SPOTS.forEach(([u, v, y, h], i) => { if (i % 3 === 0) { PT.cur = new Parts(); PT.grp = new THREE.Group(); PT.grp.position.set(u, y, v); PT.sway.push(PT.grp); } figure(PT.cur, u - PT.grp.position.x, v - PT.grp.position.z, h, { y: y - PT.grp.position.y, top: TOPS[(i * 4 + P.id.length) % 9], bottom: i % 2 ? "#37474F" : "#4E342E", hair: ["#4E342E", "#CFD8DC", "#212121"][i % 3], skirt: i % 2 === 1, seed: i + 3 }); if (i % 3 === 2) { PT.cur.build(PT.grp, B.M); g.add(PT.grp); } });
    // balloons on the rail, a table with the soup on it
    { const K = new Parts(); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, u = 6 + Math.floor(i / 2) * 1.9, y = (u < 17 ? Y.main : Y.upper) + 1.9 + (i % 3) * 0.16; K.sphere(0.24, u, y, s * (u < 17 ? 6.0 : 4.8), TOPS[i % 9], { look: "shiny", seg: 8 }); K.box(0.012, 0.9, 0.012, u, y - 0.65, s * (u < 17 ? 6.0 : 4.8), "#ECEFF1"); } K.box(1.5, 0.05, 0.7, 14.9, Y.main + 0.8, -0.3, "#FFFFFF"); for (const s of [-1, 1]) K.box(0.06, 0.8, 0.6, 14.9 + s * 0.65, Y.main + 0.4, -0.3, "#8D6E63"); K.cyl(0.24, 0.2, 0.26, 14.9, Y.main + 0.95, -0.3, "#90A4AE", 12, { look: "shiny" }); K.cyl(0.2, 0.2, 0.02, 14.9, Y.main + 1.08, -0.3, "#F9A825", 12); K.build(g, B.M); }
    const W = P.host; PT.host = null; ensureModels([W.key, "npcMan", "npcWoman"]).then(() => {
        if (PT.g !== g) return; const stand = (key, colors, [u, v, y], h) => { const p = spawnPerson(key, { colors, role: "clerk" }); p.obj.position.set(u, y, v); p.obj.rotation.y = h; g.add(p.obj); return p; };
        PT.host = stand(W.key, W.colors, HOST, -Math.PI / 2); PT.him = stand("npcMan", { Top: "#212121", Bottom: "#212121", Hair: "#5D4037" }, COUPLE, Math.PI / 2); PT.she = stand("npcWoman", { Top: "#AD1457", Bottom: "#AD1457", Hair: "#3E2723" }, [COUPLE[0] + 1.1, COUPLE[1], COUPLE[2]], -Math.PI / 2);
    }).catch(e => fail("guests", e));
}
/** For a moment the lens is down there with them: the man and his answer, the deck that dances. The ship keeps its course by itself for as long. */
const _c = new THREE.Vector3(), _l = new THREE.Vector3();
function closer(q, secs, at = "couple") { q.shot = secs; q.shotAt = at; q.st = 0; SL.shot = (cam, dt) => {
    if (PT.on !== q || !B.ship || (q.shot -= dt) < 0) { SL.shot = null; if (ctx.cam.blend) ctx.cam.blend(0.6); return false; } q.st += dt; const up = cam.aspect < 1, s = q.st * 0.12;
    if (q.shotAt === "couple") { _c.set(COUPLE[0] + (up ? 1.6 : 1.9) - s, Y.fly + 1.8, (up ? 6.0 : 4.6) - s); _l.set(COUPLE[0] + 0.3, Y.fly + 1.05, COUPLE[1] - 0.2); } else { _c.set(21.5 - s, Y.main + 5.2, up ? 8.5 : 6.6); _l.set(13.2, Y.main + 1, 0); } B.ship.updateMatrixWorld(true); B.ship.localToWorld(_c); B.ship.localToWorld(_l); cam.position.copy(_c); cam.up.set(0, 1, 0); cam.lookAt(_l); const f = up ? 70 : 46; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } return true;
}; }
/** Down on one knee, as it's done: one knee on the deck and its foot behind, the other foot flat in front. (A townsperson's leg is one piece: his own two are put away for as long.) k: 0 … 1 */
function kneel(p, k, ring) {
    const L = p.limbs || {}; if (!L.Leg_L || !L.Leg_R) return;
    if (!p.knee) { p.obj.updateMatrixWorld(true); const v = p.obj.worldToLocal(L.Leg_L.getWorldPosition(new THREE.Vector3())), H = v.y, x = Math.max(0.08, Math.abs(v.x)), h = H / 2, n = new Kit(), c = "#212121", s = "#0E0E0E";
        n.box(0.15, h + 0.1, 0.17, c, -x, h / 2 + 0.09, 0); n.box(0.14, 0.14, h + 0.02, c, -x, 0.08, -h / 2); n.box(0.13, 0.2, 0.09, s, -x, 0.1, -h - 0.06);
        n.box(0.15, 0.16, h + 0.06, c, x, h + 0.04, h / 2); n.box(0.14, h, 0.15, c, x, h / 2 + 0.04, h); n.box(0.15, 0.09, 0.27, s, x, 0.045, h + 0.07); const g = n.build("Knee"); p.obj.add(g); p.knee = { g, drop: h - 0.08 };
        const r = new Kit(); r.torus(0.035, 0.009, "#FFC107", 0, 0, 0, { m: "shiny" }); r.ball(0.018, "#E1F5FE", 0, 0.045, 0, { m: "glow" }, 6); p.knee.ring = r.build("Ring"); p.knee.ring.position.set(0, -0.5, 0.07); if (L.Arm_R) L.Arm_R.add(p.knee.ring); }
    const q = p.knee, down = k > 0.45; p.obj.position.y = COUPLE[2] - q.drop * k; q.g.position.y = q.drop * k; q.g.visible = down; L.Leg_L.visible = L.Leg_R.visible = !down; q.ring.visible = down && ring; if (L.Arm_R && k > 0) L.Arm_R.rotation.x += (-1.45 - L.Arm_R.rotation.x) * k;
}
function ashore() { SL.shot = null; if (PT.him && PT.him.knee) { disposeObj(PT.him.knee.g); disposeObj(PT.him.knee.ring); PT.him.knee = null; } for (const k of ["host", "him", "she"]) { gone(PT[k]); PT[k] = null; } if (PT.g) { PT.g.removeFromParent(); PT.g.traverse(m => { if (m.geometry && !m.userData.shared) m.geometry.dispose(); }); PT.g = null; } PT.sway = []; PT.on = PT.said = null; how(""); }

on("yacht:cast", ({ own }) => { const P = PT.next; PT.next = null; if (PT.g) ashore(); if (!P || !own || !B.ship) return; try { board(P); } catch (e) { fail("board", e); } PT.on = { P, t: 0, gate: 0, ask: null, green: 0, q: { horn: 0, soup: 0, kneel: 0, dance: 0 }, said: {}, sayT: 5.5, hits: 0, horns: 0 }; log("cast", { id: P.id }); });
on("yacht:hit", () => { const q = PT.on; if (q) { q.hits++; q.green = Math.min(1, q.green + 0.22); q.sayT = 0; sick(q); if (q.ask && q.ask.id === "kneel") end(q, false); } });
on("yacht:horn", () => { const q = PT.on; if (!q) return; if (q.ask && q.ask.id === "horn") end(q, true); });

/** One of them says something, and the captain lets them. */
function speak(who, t, s = 3.6) { const p = who && who.obj ? who.obj : PT.sway[who | 0]; if (!p) return; try { if (PT.said && PT.said !== p) ctx.foot.clearSay(PT.said); PT.said = p; ctx.foot.say(p, t, s, who && who.obj ? { own: true } : { own: true, y: 2.1 }); } catch (e) { /* */ } SL.sayT = Math.max(SL.sayT, s + 0.6); if (PT.on) PT.on.sayT = s + 1.4; }
const sick = q => { q.sayT = 6; q.lastSick = pick(BOAT.sick.filter(x => x !== q.lastSick)); speak(Math.floor(Math.random() * 3), q.lastSick, 3.2); };
/** They want something: what it is, how long she has, how it's going. */
const ASKS = {
    horn: { secs: 13, line: () => pick(BOAT.horn), how: BOAT.how.horn, ok: BOAT.hornOk, no: BOAT.hornNo },
    soup: { secs: 17, need: 6, line: () => pick(BOAT.slow), how: BOAT.how.soup, good: K => K.v < HOW[K.tier].v * 0.72, ok: BOAT.slowOk, no: BOAT.slowNo },
    kneel: { secs: 20, need: 4.5, line: () => BOAT.kneel[0], how: BOAT.how.kneel, good: K => Math.abs(K.rud) < 0.3, back: 0.6, ok: BOAT.yes, no: BOAT.sea },
    dance: { secs: 18, need: 4, line: () => pick(BOAT.dance), how: BOAT.how.dance, ok: BOAT.danceOk, no: BOAT.danceNo },
};
const WHEN = ["", "horn", "soup", "", "kneel", "", "dance", "", ""];          // (by the gate she has just passed)
function start(q, id) { const A = ASKS[id]; q.ask = { id, t: 0, k: 0, side: 0 }; speak(id === "kneel" ? PT.host : PT.host || 0, A.line(), 4.2); how(A.how); log("ask", { id }); }
function end(q, ok) {
    const id = q.ask.id, A = ASKS[id]; q.ask = null; q.q[id] = ok ? 1 : 0; how(""); tone(ok ? 880 : 220, 0.14, "triangle", 0.08); if (ok) tone(1175, 0.2, "triangle", 0.07, 0, 0.12); setTimeout(() => { if (PT.on === q) speak(id === "kneel" ? PT.him || 0 : PT.host || 0, pick(ok ? A.ok : A.no), 4.4);  if (PT.on === q && id === "kneel") { closer(q, 4.6); if (!ok) splash(0.9); } if (PT.on === q && id === "dance" && ok) closer(q, 3, "deck"); }, id === "horn" ? 2600 : 500); log("asked", { id, ok });
    if (id === "kneel") q.knelt = ok ? 2 : 3;
}
addPiece("outwork", () => ({ tick(dt, t) {
    const q = PT.on, K = SL.K; if (!q) return; if (!SL.on) return; q.t += dt; q.sayT -= dt;
    // they move with it, and against it
    const lean = K.turnRate * 1.6; PT.sway.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.6 + i * 2) * 0.03 + lean * 0.35; g.position.y = SPOTS[i * 3][2] + (q.ask && q.ask.id === "dance" ? Math.abs(Math.sin(t * 5 + i)) * 0.12 : Math.abs(Math.sin(t * 1.9 + i)) * 0.02); });
    const kn = q.ask && q.ask.id === "kneel"; for (const [p, pose] of [[PT.host, { talk: q.sayT > 1.4, wave: q.ask && !kn }], [PT.him, {}], [PT.she, { cheer: q.knelt === 2 }]]) if (p) p.update(dt, pose);
    if (PT.him) { const to = kn || q.knelt === 2 ? 1 : 0; q.kn = (q.kn || 0) + (to - (q.kn || 0)) * Math.min(1, dt * 6); if (q.kn > 0.01 || PT.him.knee) kneel(PT.him, q.kn < 0.01 ? 0 : q.kn, kn); }
    if (SL.phase !== "sail") return;
    if (!q.said.hi && q.t > 5.5) { q.said.hi = 1; speak(PT.host, q.P.hi, 4.6); }
    // the stomachs: hard over and holding it there (not in the dance: that's what it's for)
    const hard = Math.max(0, Math.abs(K.rud) - 0.62) * (K.v / HOW[K.tier].v); if (!(q.ask && q.ask.id === "dance")) q.green = cl(q.green + hard * dt * 0.09 - (hard ? 0 : dt * 0.012)); if (hard > 0.2 && q.sayT <= 0 && !q.ask && q.green > 0.12) sick(q); else if (q.green < 0.05 && q.wasGreen && q.sayT <= 0 && !q.ask) { q.wasGreen = 0; speak(1, BOAT.better[0], 3); } if (q.green > 0.25) q.wasGreen = 1;
    if (K.gate > q.gate) { q.gate = K.gate; q.due = WHEN[K.gate] || ""; q.dueT = 3.4; }
    if (q.due && !q.ask && (q.dueT -= dt) < 0) { start(q, q.due); q.due = ""; }
    const a = q.ask; if (!a) return; const A = ASKS[a.id]; a.t += dt;
    if (A.good) { const ok = A.good(K); a.k = Math.max(0, a.k + (ok ? dt : -dt * (A.back || 0.3))); if (a.k >= A.need) return end(q, true); }
    if (a.id === "dance") { const s = K.rud > 0.42 ? 1 : K.rud < -0.42 ? -1 : 0; if (s && s !== a.side) { a.side = s; a.k++; tone(392 * (s > 0 ? 1 : 1.335), 0.12, "triangle", 0.07); if (a.k >= A.need) return end(q, true); } }
    if (a.t > A.secs) end(q, false);
} }));
/** How the party went, 0…1. */
export const mark = (q, K) => { const far = cl(K.through / 8), d = q.q; return cl(0.1 + far * 0.25 + d.horn * 0.13 + d.soup * 0.16 + d.kneel * 0.22 + d.dance * 0.14 - q.green * 0.25 - Math.min(0.3, q.hits * 0.07)) * (K.whole ? 1 : 0.35 + 0.65 * cl(K.gate / 8)); };
on("yacht:trip", r => {
    const q = PT.on; if (!q) return; const K = { through: r.through, gate: q.gate, whole: r.whole }, m = mark(q, K), P = q.P, tier = r.tier; const w = R.word(m);
    PT.last = { m, q: q.q, green: q.green, hits: q.hits }; PT.on = null; SL.shot = null; how(""); const host = PT.host;
    setTimeout(async () => { try { const o = { emoji: P.host.emoji, color: "#AD1457", person: host }; await say(P.host.name, pick(BOAT.end[w]), o); paid("boat", m, { cost: KEEP.fuel[tier], times: bigger() }); } catch (e) { fail("end", e); } if (!PT.on) ashore(); }, 1200);
});
on("coney:gone", () => { PT.next = null; ashore(); });
