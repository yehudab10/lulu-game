// features/feds/marshals.js — 🥣 MARSHAL DOOLEY AND DEPUTY PYM: for whoever broke out of 18½ or let papers lie on file for half an hour of play. No chase, no lights: they know
// where she eats. She walks into the pizza shop and he is at the end of the counter with her slice. Talk (go with him: a short stay and all her papers in the bin · get his
// check · "is that the last one?" · walk out) or turn round. After two slips there are two of them and one stands by the door: walk out then and Pym runs, on foot, for real.
// At Ima's table he only eats. A new look and he shows her her own photo. Four slips and his doctor makes him stop.
import { ctx, on, emit } from "../../core/ctx.js";
import { shared } from "../../core/save.js";
import { ensureModels, models } from "../../models.js";
import { current } from "../interiors/engine.js";
import { placeNear } from "../goodfor/index.js";
import { WITNESSES } from "../law/court.js";
import { Kit } from "../decor/props.js";
import { DOOLEY, PYM, PLACES, FTA, MAR as L } from "./data.js";
import * as R from "./rules.js";
import { S, FORCE, live, working, looks, note, roll, saveSoon, letter, wallet, pick } from "./state.js";
import { body } from "./agents.js";
import { OFFICES } from "./board.js";

if (!S.marsh || typeof S.marsh !== "object") S.marsh = R.blankM(); else S.marsh = R.saneM(S.marsh);
const M = S.marsh, known = id => !!PLACES[id] && !PLACES[id].home;
export const X = { rt: null, who: null, pym: null, id: "", busy: false, talked: false, run: false, force: null };
WITNESSES.feds_dooley = () => body(DOOLEY);
const papers = () => { try { return ctx.law ? ctx.law.warrants.length : 0; } catch (e) { return 0; } };
/** Where he'll be next, the way he'd say it. */
export const next = (but = "") => { const f = R.favorites(M, known).filter(k => k !== but); return PLACES[f[0] || (but === "shopsPizza" ? "shopsBakery" : "shopsPizza")].word; };
const close = how => { R.closeM(M, how); saveSoon(); note("marshal", { how }); emit("feds:marshal", { phase: how }); };
/** Once a second of play (lineoffice.js › second). */
export function marshalTick(sec) {
    const ev = R.rollM(M, sec * FORCE.fast, { warrants: papers(), quiet: X.busy }, roll);
    if (ev === "skipped") { note("marshal", { how: "skipped" }); saveSoon(); }
    if (ev === "sign") { letter("IMA", M.why === "skipped" ? L.skipped : L.ima, "👩", "#8E24AA"); note("marshal", { how: "sign" }); saveSoon(); emit("feds:marshal", { phase: "sign", why: M.why }); ensureModels(["npcMan", "npcWoman"]).catch(() => {}); }
    if (ev === "clean") { letter(DOOLEY.name, L.clean, DOOLEY.emoji, DOOLEY.color); saveSoon(); emit("feds:marshal", { phase: "clean" }); }
}
// ── he's already there ──
function plate(p, col) { const k = new Kit(); k.cyl(0.15, 0.11, 0.025, "#FAFAFA", 0, 0, 0, {}, 16); k.box(0.13, 0.05, 0.1, col, 0, 0.035, 0); const o = k.build("feds_plate"), a = p.limbs && p.limbs.Arm_L; if (a) { o.position.set(0, -0.52, 0.12); a.add(o); } return o; }
/** This is between grown-ups: whoever is a child in the room isn't there today. */
function noKids(rt) { for (const o of rt.people) if (/kid|child|boy|girl/i.test(`${o.p.key || ""} ${o.id} ${o.name}`)) { o.p.obj.visible = false; o.collide = false; o.gone = true; } }
async function sit(id) {
    const P = PLACES[id], rt = current(); if (!P || !rt || rt.def.id !== id) return; if (!P.home) noKids(rt); await ensureModels(["npcMan", "npcWoman"]); if (rt.disposed || current() !== rt || !models.npcMan || X.who) return;
    const ima = P.home && rt.byId && rt.byId.ima, door = rt.spots.door || { x: 0, z: 0 }, b = rt.bounds || { x0: -4, x1: 4, z0: -4, z1: 4 };
    // (at Ima's: by the stove. Anywhere else: ahead of her as she walks in, a step to the side, where the first look falls, and away from whoever is in line: this is between grown-ups)
    const me = rt.lulu && rt.lulu.obj ? rt.lulu.obj.position : door; let at = ima ? placeNear(rt, { x: ima.home.x + 0.9, z: ima.home.z + 1.2 }) : null;
    if (!ima) for (const [dx, dz] of [[-1.5, -2.6], [1.5, -2.6], [-1.9, -3.4], [1.9, -3.4], [-1.2, -2], [1.2, -2], [-2.6, -2.4], [2.6, -2.4], [-3.4, -1.7], [-3.2, -3.4], [-4.3, -2.2], [3.4, -1.7], [-4.6, -3.6], [-3.4, -1]]) { const x = me.x + dx, z = me.z + dz; if (x < b.x0 + 0.5 || x > b.x1 - 0.5 || z < b.z0 + 0.5) continue; const q = placeNear(rt, { x, z }); if (q && q.z < me.z - 0.7 && Math.abs(q.x - me.x) > 0.8 && rt.people.every(o => Math.hypot(o.p.obj.position.x - q.x, o.p.obj.position.z - q.z) > 1.5)) { at = q; break; } }
    if (!at) at = { x: door.x + ((b.x0 + b.x1) / 2 > door.x ? 1.7 : -1.7), z: Math.max(b.z0 + 1.6, door.z - 3.3) };
    const ry = Math.atan2(door.x - at.x, door.z - at.z); X.rt = rt; X.id = id; X.talked = false; X.who = rt.person("fedsDooley", "npcMan", { x: at.x, z: at.z, ry }, { name: DOOLEY.name, colors: DOOLEY.colors, role: "clerk", collide: true, post: p => { if (!X.busy && !p.action && Math.random() < 0.01) p.act("eat"); } }); plate(X.who.p, P.col);
    const two = !P.home && M.slips >= R.MT.two; if (two) { const q = placeNear(rt, { x: door.x + (at.x > door.x ? -1.1 : 1.1), z: door.z - 0.5 }) || { x: door.x - 1, z: door.z - 0.6 }; X.pym = rt.person("fedsPym", "npcWoman", { x: q.x, z: q.z, ry: Math.PI }, { name: PYM.name, colors: PYM.colors, role: "guard" }); }
    const stand = { x: at.x + Math.sin(ry) * 0.95, z: at.z + Math.cos(ry) * 0.95 }; rt.hot({ id: "fedsDooley", x: stand.x, z: stand.z, r: 1.25, who: "fedsDooley", label: () => L.ask, enabled: () => !X.busy && !X.talked, action: r2 => talk(r2, P) });
    note("dooley", { id, two }); emit("feds:marshal", { phase: "there", id, two }); const s = L.see[Math.min(M.met, L.see.length - 1)]; setTimeout(() => { if (X.rt === rt && !rt.disposed && !X.busy) rt.bubble(s(P), X.who.p.obj, 3.4); }, 1300);
}
async function talk(rt, P) {
    if (X.busy) return; X.busy = true; const O = { emoji: DOOLEY.emoji, color: DOOLEY.color, person: X.who }, p = X.who.p, now = looks().look, D = async (t, act) => { if (act) p.act(act); return (await rt.say(DOOLEY.name, t, O)) >= 0 && !rt.disposed; };
    try {
        if (M.seen && now && M.seen.look && now !== M.seen.look && !P.home) { M.seen.look = now; await D(L.stranger, "show"); await rt.say("Lulu", L.strangerL, {}); await D(L.stranger2, "sigh"); X.talked = true; M.next = M.t + R.MT.gap * 2; saveSoon(); note("stranger"); emit("feds:marshal", { phase: "stranger" }); return; }
        const first = !M.met; M.met++; M.seen = { look: now }; saveSoon();
        if (!await D(first ? L.hi(P) : L.hi2, first ? "place" : "nod")) return;
        if (P.home) { await D(L.home, "no"); await D(L.home2(next()), "eat"); if (rt.byId.ima) await rt.say("IMA", L.homeIma, { person: rt.byId.ima, emoji: "👩", color: "#8E24AA" }); X.talked = true; M.next = M.t + 60; saveSoon(); return; }
        if (X.pym && !await D(L.plates, "point")) return;
        for (;;) {
            const rows = [["go", L.go]]; if (wallet.coins >= R.MT.check) rows.push(["check", L.check(R.MT.check)]); if (M.looks < 2) rows.push(["look", L.look]); rows.push(["out", L.out]);
            const i = await rt.choose(DOOLEY.name, L.menu, rows.map(r => r[1]), O), k = rows[i] && rows[i][0]; if (!k || rt.disposed) return;
            if (k === "go") { await D(L.goYes, "thanks"); return go(); }
            if (k === "check") { if (!wallet.spend(R.MT.check)) continue; free(true); await D(L.checkYes, "clap"); return; }          // (paid = off his hook, before he talks)
            if (k === "look") { const ok = roll() < R.lookP(M); M.looks++; saveSoon(); if (ok) { await D(L.lookYes, "look"); free(); return; } if (!await D(L.lookNo, "show")) return; continue; }
            if (X.pym) { await D(L.outDoor, "shrug"); X.talked = true; return; }          // (she can try the door: Pym runs)
            await D(L.outYes(next(X.id)), "wave"); free(); return;
        }
    } finally { X.busy = false; }
}
/** She is off his hook for now. */
function free(dessert = false) { X.talked = true; X.free = true; const t = R.slipped(M, dessert); saveSoon(); note("slip", { n: M.slips, t }); emit("feds:marshal", { phase: "slip", n: M.slips }); if (t) letter(DOOLEY.name, L.tired, DOOLEY.emoji, DOOLEY.color); }
/** She goes with him: a short federal stay, and every paper on file goes with it. */
function go() {
    // (a booking like any other: what the bank, the shops and the jeweler can still trace goes back first, and only then is the paper gone)
    const ch = ctx.law ? ctx.law.warrants : []; if (ch.length) emit("law:booked", { charges: ch, by: "marshal" });
    close("went"); shared.update(s => { s.wanted = []; }); emit("law:cleared", { by: "marshal" }); X.talked = X.free = true; try { if (ctx.law && ctx.law.serveFed && ctx.law.serveFed(R.MT.stay)) return; } catch (e) { console.error("[feds] marshal", e); } }
on("interior:enter", e => {
    X.rt = X.who = X.pym = null; X.id = ""; X.free = X.run = false; if (!e || !PLACES[e.id] || !live()) return; const home = !!PLACES[e.id].home; if (!home) { R.habit(M, e.id); saveSoon(); }
    const go2 = X.force != null ? X.force : R.there(M, e.id, home, roll); if (!M.stage || !go2 || !working() || (ctx.law && ctx.law.chasing)) return; sit(e.id).catch(err => console.error("[feds] marshal", err));
});
on("interior:exit", () => {
    const was = X.who, pym = X.pym, left = X.free, home = X.id && PLACES[X.id] && PLACES[X.id].home; X.rt = X.who = X.pym = null; X.busy = false; if (!was || left || home || M.stage !== 2) return;
    if (!pym) { free(); return; }          // (she turned round and left: he has half a slice to finish)
    // Pym was at the door: she runs
    X.run = true; let n = 0; const t = setInterval(() => { if (++n > 40 || !X.run) return clearInterval(t); if (ctx.state !== "footRun" || !ctx.foot || !ctx.foot.pos || (ctx.foot.phase && ctx.foot.phase !== "walk")) return; clearInterval(t); X.run = false;
        const f = ctx.foot.pos, h = ctx.foot.facing || 0; if (ctx.foot.startChase({ x: f.x - Math.sin(h) * 7, z: f.z - Math.cos(h) * 7 }, { charges: [M.why === "escaped" ? "ESCAPE FROM CUSTODY" : FTA, FTA].filter((c, i, a) => a.indexOf(c) === i) })) { M.next = M.t + R.MT.gap; M.slips++; saveSoon(); note("pym"); emit("feds:marshal", { phase: "run" }); if (ctx.foot.chaser) ctx.foot.say(ctx.foot.chaser, L.run, 2.8, { edge: true }); } }, 100);
});
on("law:release", e => { if (!live() || !e) return; if (e.how === "escape") { if (R.hunt(M, "escaped", roll)) { saveSoon(); note("marshal", { how: "escaped" }); } } });
on("law:arrest", () => { if (M.stage) close("caught"); });
on("boot", () => {
    try { if (ctx.fedprison && ctx.fedprison.tag) ctx.fedprison.tag(FTA); if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(L.court); } catch (e) { console.warn("[feds] marshal", e); }
});
OFFICES.push({ id: "marshal", on: () => M.stage === 2, icon: DOOLEY.emoji, title: L.row.title, sub: () => L.row.sub[M.met ? 1 : 0], html: () => `<div class="lp-note"><b>${DOOLEY.name}</b><br>${L.row.page}</div><p class="lp-fine">${L.row.tip} ${L.row.next(next())}</p>` });
export const marshalDebug = { M, X, next, sit, go, tick: marshalTick, pick };
