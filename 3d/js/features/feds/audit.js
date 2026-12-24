// features/feds/audit.js — 🪑 REVENUE & REGRET, with a table: coins came in that nobody asked about (Gelt Street's crooked side, washed money, a terrible shop). They never follow,
// never knock. They unfold a table, four chairs and an adding machine on the sidewalk in front of her house, and wait. She sits down: Ziffer reads a line out ONCE, in words, and she
// picks the paper with the same day and the same sum. Right = a tenth of it, wrong = nearly half, "I don't have one" = honest, in between. Never comes down = an estimate, and a judge.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { levyCoins } from "../law/rules.js";
import { Kit } from "../decor/props.js";
import { CRUMP, TALLY, ZIFF, UNEX, BOOK, DAYS, SHOPS, AUD as L } from "./data.js";
import * as R from "./rules.js";
import { S, FORCE, live, working, walking, herPos, note, roll, pick, saveSoon, letter, hello } from "./state.js";
import { body, total } from "./agents.js";
import { OFFICES } from "./board.js";

S.audit = R.saneA(S.audit);
const A = S.audit;
export const Q = { set: null, busy: false, sayT: 4, last: null, rot: 0 };
const home = () => { try { return ctx.town && ctx.town.active && ctx.town.id === "midwood" && ctx.town.spot ? ctx.town.spot("luluHome") : null; } catch (e) { return null; } };
export function came(k, n) { if (!live()) return; const ev = R.coins(A, k, n, roll); saveSoon(); if (ev) { note("audit", { how: "open", n: R.owed(A) }); emit("feds:audit", { phase: "open" }); } }
export function auditTick(sec) {
    const ev = R.rollA(A, sec * FORCE.fast, { quiet: Q.busy });
    if (ev) { saveSoon(); note("audit", { how: ev }); emit("feds:audit", { phase: ev }); }
    if (ev === "table") { letter(ZIFF.name, L.letter, ZIFF.emoji, ZIFF.color); letter("IMA", L.ima, "👩", "#8E24AA"); }
    if (ev === "nudge") letter(ZIFF.name, L.wait, ZIFF.emoji, ZIFF.color);
    if (ev === "estimate") { letter(ZIFF.name, L.est, ZIFF.emoji, ZIFF.color); try { ctx.law.addWarrant([UNEX]); } catch (e) { /* no law */ } fold(); }
    const h = A.stage === 2 && working() ? home() : null; if (h) set(h); else if (Q.set && !Q.busy) fold();
}
/** The table and its people, on the sidewalk beside her front walk. */
function set(h) {
    if (Q.set || !models.npcMan || !models.npcWoman) { if (!Q.set) ensureModels(["npcMan", "npcWoman"]).catch(() => {}); return; }
    const p = herPos(); if (!p || Math.hypot(p.x - h.x, p.z - h.z) > 90) return;
    const nx = h.nx || 0, nz = h.nz || 0, d0 = h.door || h, ux = nz, uz = -nx, yaw = Math.atan2(nx, nz), clear = (x, z) => { try { return !ctx.foot.debug.camSolid(x, z); } catch (e) { return true; } };
    let at = null; for (const out of [5.5, 6.5, 4.5, 7.5, 3.5]) { for (const s of [3.4, -3.4, 5, -5, 7, -7]) { const x = d0.x + nx * out + ux * s, z = d0.z + nz * out + uz * s; if ([[0, 0], [1.6, 0], [-1.6, 0], [0, 1.2], [0, -1.2]].every(([a, b]) => clear(x + ux * a + nx * b, z + uz * a + nz * b))) { at = { x, z }; break; } } if (at) break; } if (!at) at = { x: d0.x + nx * 5 + ux * 3.4, z: d0.z + nz * 5 + uz * 3.4 };
    const G = new THREE.Group(); G.name = "fedsAudit"; G.position.set(at.x, 0.12, at.z); G.rotation.y = yaw; const k = new Kit(), steel = "#90A4AE";
    k.box(2.3, 0.06, 0.85, "#CFC4AE", 0, 0.76, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.025, 0.025, 0.76, steel, sx * 1.02, 0.38, sz * 0.32, { rz: sx * 0.05 }, 6);
    const chair = (x, z, back) => { k.box(0.44, 0.04, 0.42, "#6D7B86", x, 0.45, z); k.box(0.44, 0.34, 0.03, "#6D7B86", x, 0.8, z + back * 0.2); for (const sx of [-0.18, 0.18]) for (const sz of [-0.16, 0.16]) k.cyl(0.014, 0.014, 0.45, steel, x + sx, 0.22, z + sz, {}, 5); };
    chair(-0.7, -0.75, -1); chair(0.05, -0.75, -1); chair(0.8, -0.75, -1); chair(0.05, 0.85, 1);
    // the boxes, the adding machine and the strip of paper that goes on and on
    for (const [x, y, z, c, r] of [[1.75, 0.22, -0.2, "#B98E5C", 0.1], [1.72, 0.66, -0.22, "#C79C69", -0.14], [1.8, 0.22, 0.42, "#AF8350", 0.3], [-1.75, 0.22, 0.05, "#C79C69", -0.2]]) { k.box(0.56, 0.42, 0.44, c, x, y, z, { ry: r }); k.box(0.58, 0.05, 0.46, "#EFE3CE", x, y + 0.2, z, { ry: r }); }
    k.box(0.36, 0.13, 0.3, "#455A64", -0.7, 0.86, -0.05); k.box(0.3, 0.05, 0.16, "#ECEFF1", -0.7, 0.94, 0.02); for (let i = 0; i < 9; i++) k.box(0.05, 0.02, 0.035, i % 4 ? "#FFF8E1" : "#E53935", -0.77 + (i % 3) * 0.07, 0.975, -0.02 + Math.floor(i / 3) * 0.045);
    let x = -0.7, z = 0.2, a = 0; k.box(0.12, 0.005, 0.42, "#FFFDF4", x, 0.796, 0.24); k.box(0.12, 0.72, 0.005, "#FFFDF4", x, 0.43, 0.45); z = 0.5; for (let i = 0; i < 26; i++) { a = Math.sin(i * 0.7) * 0.5; k.box(0.12, 0.005, 0.17, "#FFFDF4", x, 0.012 + 0.002 * (i % 3), z, { ry: a }); x += Math.sin(a) * 0.15 - 0.03; z += Math.cos(a) * 0.15 * (i < 9 ? 1 : 0.25); x -= i < 9 ? 0 : 0.11; }
    for (const [px, pz, c] of [[0.2, 0.08, "#FFFDF4"], [0.38, -0.1, "#FFF9C4"], [0.62, 0.1, "#FFFDF4"]]) k.box(0.2, 0.012, 0.27, c, px, 0.8, pz, { ry: px * 2 }); k.cyl(0.05, 0.045, 0.1, "#8D6E63", 0.95, 0.84, 0.05, {}, 10);
    k.box(0.7, 0.34, 0.03, "#37424A", 0, 0.52, 0.435); G.add(k.build("feds_table", { shadow: true }));
    const c = document.createElement("canvas"); c.width = 512; c.height = 240; const g = c.getContext("2d"); g.fillStyle = "#37424A"; g.fillRect(0, 0, 512, 240); g.fillStyle = "#FFF3D6"; g.textAlign = "center"; g.font = "700 62px Fredoka, Arial"; g.fillText("REVENUE", 256, 84); g.fillText("& REGRET", 256, 152); g.font = "italic 500 32px Fredoka, Arial"; g.fillText("please sit. it squeaks.", 256, 208);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.32), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); sg.position.set(0, 0.52, 0.453); G.add(sg);
    ctx.scene.add(G); G.updateMatrixWorld(true);
    const ppl = [[ZIFF, 0.05], [TALLY, -0.7], [CRUMP, 0.8]].map(([who, lx]) => { const q = who === ZIFF ? spawnPerson("npcMan", { colors: { Top: "#4E5B66", Bottom: "#37424A", Hair: "#3E3A36", Kippah: "#3E3A36" }, role: "clerk" }) : body(who), w = new THREE.Vector3(lx, 0, -0.72).applyMatrix4(G.matrixWorld); q.obj.position.set(w.x, 0.12, w.z); q.obj.rotation.y = yaw; ctx.scene.add(q.obj); return { who, p: q }; }), seat = new THREE.Vector3(0.05, 0, 1.25).applyMatrix4(G.matrixWorld);
    Q.set = { G, tex, sg, ppl, seat, x: at.x, z: at.z }; note("table"); emit("feds:audit", { phase: "table" });
}
export function fold() { const s = Q.set; if (!s) return; Q.set = null; s.G.removeFromParent(); s.G.traverse(o => { if (o.isMesh && o.userData.ownGeometry) o.geometry.dispose(); }); s.sg.geometry.dispose(); s.sg.material.dispose(); s.tex.dispose(); for (const m of s.ppl) m.p.obj.removeFromParent(); }
export function auditFrame(dt) {
    const s = Q.set; if (!s) return; const f = walking() ? herPos() : null, d = f ? Math.hypot(f.x - s.x, f.z - s.z) : 1e9; if (d > 60) return;
    for (const m of s.ppl) { if (d < 9) m.p.lookAt(f.x, f.z, 1, true); if (m.who === TALLY && !m.p.action && Math.random() < 0.012) m.p.act("write"); m.p.update(dt, { sit: true }); }
    if (!Q.busy && d < 11 && (Q.sayT -= dt) <= 0 && !ctx.dialogOpen && ctx.foot) { Q.sayT = 12 + Math.random() * 8; ctx.foot.say(pick(s.ppl).p.obj, pick(L.asides), 3, { y: 1.6 }); }
}
/** The sit-down. */
export async function audit() {
    if (Q.busy || !Q.set || ctx.dialogOpen) return ""; Q.busy = true; const s = Q.set, id = A.closed, O = who => { const m = s.ppl.find(q => q.who === who); return { emoji: who.emoji, color: who.color, person: m && m.p }; }, ok = v => v >= 0 && Q.set === s && A.closed === id, Z = async (t, act) => { if (act) s.ppl[0].p.act(act); return ok(await say(ZIFF.name, t, O(ZIFF))); };
    try {
        if (!await Z(`${hello()}. ${L.hi}`, "nod") || !ok(await say(CRUMP.name, L.hi2, O(CRUMP)))) return ""; const lines = R.linesOf(A); if (!await Z(L.how(lines.length), "open")) return "";
        const i = await choose(ZIFF.name, L.menu, [L.begin, L.later], O(ZIFF)); if (!ok(i) || i === 1) { if (i === 1) await Z(L.leave, "shrug"); return "later"; }
        const got = []; for (const l of lines) {
            const x = R.papers(l.n, DAYS.length, SHOPS.length, roll); Q.last = x; const W = R.words(l.n), what = pick(BOOK[l.k] || BOOK.crook); if (!await Z(L.entry(DAYS[x.day], W[0].toUpperCase() + W.slice(1), what), "write")) return "";
            const j = await choose(TALLY.name, "*clack.* Your paper, please.", x.papers.map(p => `${SHOPS[p.shop]}, ${DAYS[p.day]}, ${p.n.toLocaleString("en-US")}`).concat([L.none]), O(TALLY)); if (!ok(j)) return "";
            const a = j === 3 ? "none" : x.papers[j].ok ? "right" : "wrong"; got.push(a); if (!await Z(a === "none" ? L.empty : pick(L[a]), a === "right" ? "clap" : a === "wrong" ? "sigh" : "nod")) return "";
        }
        const n = R.bill(A, got), has = total(), all = got.every(a => a === "right"); s.ppl[1].p.act("write"); if (!ok(await say(TALLY.name, L.sum(n.toLocaleString("en-US")), O(TALLY)))) return ""; const paid = levyCoins(Math.min(n, has)); R.closeA(A, "paid"); saveSoon(); note("audited", { got, n, paid }); emit("feds:audit", { phase: "paid", n: paid, right: got.filter(a => a === "right").length, of: got.length });
        s.ppl[0].p.act("thanks"); await say(ZIFF.name, has < n ? L.short : all ? L.allRight : L.done, O(ZIFF)); setTimeout(fold, 6000); return "paid";
    } catch (e) { console.error("[feds] audit", e); return ""; } finally { Q.busy = false; }
}
// ── coins without a paper ──
on("finance:crook", e => { if (e && !e.caught && e.paid > 0) came("crook", e.paid); });
on("finance:bonus", e => { if (e && e.from === "boiler" && e.n > 0) came("boiler", e.n); });
on("rob:wash", e => { if (e && e.back > 0) came("wash", e.back); });
on("evil:end", e => { if (e && (e.how === "sold" || e.how === "closed") && e.gross > 0) came("evil", e.gross); });
on("town:leave", fold); on("run:start", () => { fold(); Q.busy = false; }); on("title", fold);
on("boot", () => {
    try { if (ctx.fedprison && ctx.fedprison.tag) ctx.fedprison.tag(UNEX); if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(L.court); } catch (e) { console.warn("[feds] audit", e); }
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.4, short: "SIT", pos: () => (Q.set && !Q.busy && A.stage === 2 && walking() ? { x: Q.set.seat.x, z: Q.set.seat.z } : null), label: () => L.ask, act: () => { audit(); } });
});
OFFICES.push({ id: "audit", on: () => A.stage === 2, icon: "🪑", title: L.row.title, sub: () => L.row.sub, html: () => `<div class="lp-note"><b>Revenue &amp; Regret</b><br>${L.row.page}</div>` });
export const auditDebug = { A, Q, audit, came, fold, tick: auditTick };
