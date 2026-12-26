// features/roadster/evening.js — 🥂 THE LAUNCH EVENING, at Tushla after dark, for people with too much money ("the last one ever", every other day). A young man with a list at the
// edge of the lot (too much = 2,500 · "I'm with the kugel"), Reb Zev on a box, and then somebody from the audience has to drive it over five kugel carts: she does, by hand.
// Then he sells it, standing up. The others bid by how she landed: the better she flew, the dearer it is. It pays nothing.
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { hourNow } from "../../core/daytime.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { canvasTex } from "../../world.js";
import { choose, say as dlg } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { local, sayAt } from "../world/places.js";
import { holyNow } from "../storefronts/hours.js";
import { tone, sfx } from "../interiors/fx.js";
import { buyExtra } from "../garage/buy.js";
import { inv } from "../garage/data.js";
import { ZEV } from "../dealers/data.js";
import { forecourt } from "../dealers/deliver.js";
import { ID, SWITCH } from "./data.js";
import { EVE, RIVALS, ZL, within } from "./places-data.js";
import { carts, kugel } from "./field.js";
import { give, mine } from "./get.js";
import { today } from "./papers.js";
import { W } from "./law.js";

let S = null; const ZEVP = { id: "zev", key: "npcMan", colors: { Top: "#1B1D22", Bottom: "#20242B", Hair: "#3B2A20" } }, LIST = { id: "list", key: "npcMan", colors: { Top: "#F2F2F2", Bottom: "#22262D", Hair: "#5A4030" } };
const GUESTS = [{ x: -3.9, z: 13.4, c: ["#B23A48", "#2B2B33", "#1C1410"], k: "npcWoman" }, { x: 3.4, z: 13.6, c: ["#2F4858", "#1B2430", "#6B5B4B"], k: "npcMan" }, { x: 5.2, z: 12.6, c: ["#C9A227", "#3A2E16", "#C9B08A"], k: "npcWoman" }];
export const V = { sp: null, g: null, who: new Map(), in: false, busy: false, show: null, row: null, grade: "", posted: 0, boo: 0, force: { hour: null, roll: null, limits: null } };
const hour = () => (V.force.hour != null ? V.force.hour : hourNow());
/** Let in tonight, and nothing used of it yet: good until the drive (or the sale) begins, also after a reload or the title. */
const onList = () => !!S.list && S.list === today();
/** Is there one tonight? */
export const tonight = () => SWITCH.on && !!S && !holyNow() && ["cruise", "party"].includes((ctx.G && ctx.G.mode) || "") && (V.in || (within(hour(), EVE.from, EVE.to) && (onList() || !S.eve || today() - S.eve >= EVE.every)));
const E = () => { try { return ctx.dealers.debug.ev.E; } catch (e) { return null; } };
const io = id => ({ emoji: id === "list" ? ZL.door.emoji : ZEV.emoji, person: (V.who.get(id) || {}).p });

// ── what stands there: his box, two poles with a line between them, bulbs, a strip of red ──
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
function build(sp) {
    drop(); V.sp = sp; if (onList()) V.in = true; const g = V.g = new THREE.Group(); g.name = "Luft_evening"; g.position.set(sp.x, 0, sp.z); g.rotation.y = sp.rot; const add = (geo, m) => { const q = new THREE.Mesh(geo, m); g.add(q); return q; }, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
    add(box(1.7, 0.55, 1.2, -8.2, 0.37, 12.2), M("#C8963C")); add(box(2, 0.03, 9, 0, 0.12, 12.4), M("#A3232F")); const post = M("#5B6168"); for (const x of [-9, 9]) add(box(0.12, 5.2, 0.12, x, 2.6, 16.6), post);
    const t = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = "#14171C"; c.fillRect(0, 0, w, h); c.fillStyle = "#F6F2E6"; c.font = "700 62px Fredoka, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("THE LAST LAUNCH EVENING EVER (again)", w / 2, h / 2 + 3, w - 40); }, false), s = add(new THREE.PlaneGeometry(9.6, 1.2), readBoth(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))); s.position.set(0, 4.5, 16.6);
    const n = 34, I = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial(), n), m4 = new THREE.Matrix4(), col = new THREE.Color(); for (let i = 0; i < n; i++) { const a = i % 2 ? 1 : -1, k = Math.floor(i / 2) / 16; m4.makeTranslation(a < 0 ? -9 + k * 9 : k * 9, 5.1 - Math.sin((a < 0 ? k : k) * Math.PI) * 0.45, 16.6 - k * 0.001); I.setMatrixAt(i, m4); I.setColorAt(i, col.set(["#FFE08A", "#FF9F7A", "#9FE0FF"][i % 3])); } I.frustumCulled = false; g.add(I); ctx.scene.add(g);
    const put = (id, key, colors, x, z, ry, y = 0.13) => { const go = () => { if (V.g !== g) return; const p = spawnPerson(key, { colors: Array.isArray(colors) ? { Top: colors[0], Bottom: colors[1], Hair: colors[2] } : colors }), w = local(sp, x, z, {}); p.obj.position.set(w.x, y, w.z); p.obj.rotation.y = sp.rot + ry; ctx.scene.add(p.obj); V.who.set(id, { p, x, z, ry, t: Math.random() * 9 }); }; models[key] ? go() : ensureModels([key]).then(go).catch(() => {}); };
    put("zev", ZEVP.key, ZEVP.colors, -8.2, 12.2, 1.35, 0.65); put("list", LIST.key, LIST.colors, 9.6, 14.6, 0.4); RIVALS.forEach((r, i) => put(r.id, r.key, r.colors, -2.6 + i * 2.3, 11.6 + (i % 2) * 0.8, -1.3)); if (!(ctx.gfx && ctx.gfx.tier === "low")) GUESTS.forEach((q, i) => put("g" + i, q.k, q.c, q.x, q.z, -1.4));
}
function drop() { if (V.g) { V.g.removeFromParent(); V.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); if (o.isInstancedMesh) o.dispose(); } }); } for (const q of V.who.values()) q.p.obj.removeFromParent(); V.who.clear(); Object.assign(V, { g: null, sp: null }); }
hook("hud", dt => {
    const e = E(), sp = e && e.at, want = sp && tonight(); if (!want) { if (V.g && !V.busy && !V.show) { drop(); V.in = false; } return; } if (V.sp !== sp && !V.show) build(sp); if (ctx.paused || !V.g) return;
    if (V.posted !== today() && !V.in) { V.posted = today(); H.toast(`📱 ${ZEV.name}: “${ZL.post}”`, "", { key: "zev" }); }
    const me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car.pos, look = V.show ? ctx.car.pos : null; for (const [id, q] of V.who) { const o = q.p.obj; if (look) q.p.face(look.x, look.z, dt, 3); else if ((id === "zev" || id === "list") && Math.hypot(me.x - o.position.x, me.z - o.position.z) < 12) q.p.face(me.x, me.z, dt, 3); q.t += dt; q.p.update(dt, { talk: V.busy && id === V.talker, cheer: V.clapT > ctx.time && id !== "hat", wave: id === "zev" && !V.in && Math.sin(q.t * 0.7) > 0.3, point: id === "zev" && !!V.show }); }
    show(dt);
});

// ── the door, the speech ──
function letIn() { V.in = true; S.list = S.eve = today(); saveSoon(); }
async function doorman() {
    if (V.busy || V.in) return; V.busy = true; V.talker = "list"; let p = EVE.ticket; const D = ZL.door, o = io("list");
    try {
        let hi = D.hi(p), tried = false; for (;;) {
            const R = [["pay", D.pay(p)], tried ? null : ["kugel", D.kugel], ["no", D.no]].filter(Boolean), i = await choose(D.who, hi, R.map(r => r[1]), o); if (i == null || i < 0 || R[i][0] === "no") return;
            if (R[i][0] === "kugel") { tried = true; if ((V.force.roll != null ? V.force.roll : Math.random()) < EVE.kugel) { letIn(); await dlg(D.who, D.kugelOk, o); break; } p = EVE.more; hi = D.kugelNo(p); continue; }
            if (!buyExtra("evening", "ticket", p).ok) { await dlg(D.who, D.poor, o); return; } S.spent = (S.spent || 0) + p; letIn(); await dlg(D.who, D.ok, o); break;
        }
        emit("roadster:evening", { phase: "in" });
    } finally { V.busy = false; V.talker = ""; }
}
async function zev() {
    if (V.busy || V.show || !V.in) return; V.busy = true; V.talker = "zev"; const o = io("zev");
    try {
        for (const t of ZL.speech) if (await dlg(ZEV.name, t, o) === -1) return; clap(2.5); const i = await choose(ZEV.name, ZL.ask, [ZL.yes, ZL.no], o); if (i == null || i < 0) return;
        if (i === 0) { await dlg(ZEV.name, ZL.car, o); V.busy = false; if (start()) return; }
        await dlg(ZEV.name, ZL.nobody, o); V.grade = Math.random() < 0.5 ? "ok" : "hard"; await dlg(ZEV.name, ZL.robot, o); await sale();
    } finally { V.busy = false; V.talker = ""; }
}
const clap = s => { V.clapT = ctx.time + s; try { (sfx.cheer || sfx.clap || (() => {}))(); } catch (e) { /* quiet */ } };

// ── over the carts, by her own hands ──
/** The road is "closed" for a minute (nobody was asked): the row stands in it, she starts 150 m back. */
export function start() {
    const sp = V.sp, w = ctx.world.highway; if (!sp || !ctx.foot || !ctx.foot.active || V.show) return false; S.list = 0; saveSoon(); const s0 = sp.s, a = w.point(s0 - EVE.run, 3.4, {}), run = { x: a.x, z: a.z, h: a.h }, orig = ctx.car.skinKey, T = ctx.traffic;
    V.show = { s0, orig, t: 0, hits: 0, up: false, done: false, traffic: T.config.enabled, ends: 0 }; W.show = true; const at = EVE.carts.map(u => { const p = w.point(s0 + u, 3.4, {}); return { x: p.x, z: p.z, h: p.h + Math.PI / 2, cols: [] }; }), row = V.row = carts(at); ctx.scene.add(row.mesh);
    EVE.carts.forEach((u, i) => { const ch = ctx.world.activeChunks().find(c => s0 + u >= c.s0 && s0 + u < (c.s1 != null ? c.s1 : c.s0 + 200)); if (ch) for (const q of [-0.9, 0.9]) { const p = w.point(s0 + u, 3.4 + q, {}); at[i].cols.push(Object.assign(ch.addCollider({ x: p.x, z: p.z, r: 0.9, kind: "prop", top: 2.35, luft: "cart", i, row, onHit: () => false }), { ch })); } });
    const swap = () => { T.config.enabled = false; if (T.clear) T.clear(); if (ctx.law && ctx.law.hold) ctx.law.hold(70); ctx.car.setSkin(ID); ctx.foot.drive({ own: true, x: run.x, z: run.z, h: run.h, how: "testDrive" }); if (ctx.car.showDriver) ctx.car.showDriver(true); if (ctx.roadster) ctx.roadster.debug.fly.F.T.air = 1; H.toast(ZL.chip.join(": "), "gold", { key: "roadster" }); };
    if (ctx.dissolve && !ctx.skipping) ctx.dissolve(swap); else swap(); emit("roadster:evening", { phase: "drive" }); return true;
}
function chip(html) { const s = V.show; if (!html) { if (V.chip) V.chip.remove(); V.chip = null; return; } if (!V.chip) { V.chip = document.createElement("div"); V.chip.className = "day-chip"; H.hudSlot("left").appendChild(V.chip); H.objective(V.chip, { prio: H.OBJ.timed, id: "lufteve", icon: "🛸" }); } if (V.chip.dataset.t !== html) { V.chip.dataset.t = html; V.chip.innerHTML = html; } }
/** Everything back where it was. */
function pack() { const s = V.show; if (!s) return; chip(""); if (V.row) { for (const a of V.row.at) for (const c of a.cols) { const i = c.ch.colliders.indexOf(c); if (i >= 0) c.ch.colliders.splice(i, 1); } V.row.drop(); V.row = null; } ctx.traffic.config.enabled = s.traffic; W.show = false; if (ctx.car.skinKey === ID && s.orig !== ID) ctx.car.setSkin(s.orig || inv.selectedSkin || "pink"); V.show = null; }
function show(dt) {
    const s = V.show; if (!s || ctx.state !== "playing" || s.done) return; s.t += dt; const u = ctx.car.s - s.s0; V.row.tick(dt); chip(`<span class="ok">${ZL.chip[0]}</span><small>${u < EVE.carts[0] ? `${Math.max(0, Math.round(EVE.carts[0] - u))} m` : "down, nicely"}</small>`);
    const J = ctx.play.jump; if (s.t > 14 && u < -EVE.run + 12 && !s.late) { s.late = true; H.toast(`${ZEV.emoji} ${ZEV.name}: “${ZL.late}”`, "", { key: "zev" }); }
    if (u > EVE.carts[4] + 4 && !J.air) { s.ends += dt; if (s.ends > 0.35 || s.g) over(s.hits ? "kugel" : s.g || "hard"); } else if (s.t > 45 || u < -EVE.run - 60 || Math.abs(ctx.car.d) > 40) over("bad");
}
on("roadster:land", e => { const s = V.show; if (s && e) s.g = e.g === "lost" ? "bad" : e.g; });
on("crash", e => { const s = V.show, c = e && e.collider; if (!s || !c || c.luft !== "cart" || !c.row) return; if (c.row.tip(c.i, ctx.car.vx, ctx.car.vz)) { s.hits++; kugel(c.x, c.z); } });
function over(g) {
    const s = V.show; if (!s || s.done) return; s.done = true; V.grade = g === "kugel" ? "bad" : g; S.eveBest = V.grade; clap(4); emit("roadster:evening", { phase: "over", g, hits: s.hits }); const sp = V.sp, wait = ctx.skipping ? 0 : 1300;
    setTimeout(() => {
        if (!V.show) return; const back = () => { pack(); if (ctx.foot.active) ctx.foot.end("dealer"); const w = forecourt(sp, 3), c = ctx.car, n = w && ctx.world.highway.nearest(w.x, w.z, sp.s, {}); if (w) { c.place(w.x, w.z, w.h); if (n) { c.s = n.s; c.d = n.d; } c.vx = c.vz = c.vF = 0; } ctx.G.hearts = Math.max(ctx.G.hearts, Math.min(ctx.G.maxHearts || 3, 2)); H.setHearts(ctx.G.hearts, ctx.G.maxHearts); if (ctx.world.prebuild) ctx.world.prebuild(sp.s); if (ctx.traffic.clear) ctx.traffic.clear(); ctx.foot.start("droveOff", { noIntro: true, drivable: true, line: "" }); const F = ctx.foot.debug.F, q = local(sp, -6.1, 13.7, {}); if (F) { F.pos.x = q.x; F.pos.z = q.z; } if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); setTimeout(() => after(g), 700); };
        if (ctx.dissolve && !ctx.skipping) ctx.dissolve(back); else back();
    }, wait);
}
async function after(g) { if (V.busy) return; V.busy = true; V.talker = "zev"; try { await dlg(ZEV.name, ZL.after[g] || ZL.after.ok, io("zev")); await sale(); } catch (e) { console.error("[roadster] evening", e); } finally { V.busy = false; V.talker = ""; } }

// ── sold, standing up ──
/** What the three will go to, by how she landed. */
export const limits = (g, rnd = Math.random) => { const [a, b] = EVE.limit[g] || EVE.limit.ok; return RIVALS.map(() => Math.round((a + rnd() * (b - a)) / 1000) * 1000); };
async function sale() {
    const z = ZEV.name, o = io("zev"); if (mine()) { await dlg(z, ZL.again, o); clap(3); V.in = false; S.list = 0; return; } if (wallet.coins < EVE.start) { await dlg(z, ZL.poor(EVE.start), o); return done("poor"); }
    await dlg(z, ZL.sale, o); const g = V.grade || "ok", L = V.force.limits ? V.force.limits.slice() : limits(g); let p = EVE.start, me = false, told = false, line = ZL.open(p), who = -1; const alive = L.map(() => true);
    for (;;) {
        // (somebody else answers: whoever has the most left, or anybody who still can)
        if (!me) { const c = L.map((l, i) => i).filter(i => alive[i] && L[i] >= p && i !== who); if (who < 0) { who = c.length ? pick(c) : 0; line = ZL.now(p, RIVALS[who].name, pick(RIVALS[who].bid)); } }
        const R = [["up", ZL.up(p + EVE.step)], ["high", ZL.high(p + EVE.jump)], told ? null : ["tell", ZL.tell], ["let", ZL.let]].filter(Boolean), i = await choose(z, line, R.map(r => r[1]), o); if (i == null || i < 0 || R[i][0] === "let") { await dlg(z, ZL.lost(RIVALS[Math.max(0, who)].name), o); return done("let"); }
        if (R[i][0] === "tell") { told = true; const t = ZL.told[g] || ZL.told.ok; for (let k = 0; k < L.length; k++) L[k] = Math.round(L[k] * (EVE.talk[g] || 1)); V.talker = ""; line = `“${t[0]}” ${t[1]}`; continue; }
        const bid = p + (R[i][0] === "up" ? EVE.step : EVE.jump); if (wallet.coins < bid) { line = ZL.short; continue; } if (R[i][0] === "high") for (let k = 0; k < L.length; k++) L[k] = Math.round(L[k] * 0.965);
        p = bid; tone(660, 0.12, "triangle", 0.08); const c = L.map((l, k) => k).filter(k => alive[k] && L[k] >= p + EVE.step), gone = L.map((l, k) => k).filter(k => alive[k] && L[k] < p + EVE.step); for (const k of gone) alive[k] = false;
        if (!c.length) { await dlg(z, gone.length ? `${RIVALS[gone[gone.length - 1]].out} ${ZL.going[0]}` : ZL.going[0], o); await dlg(z, ZL.going[1], o); if (!buyExtra("evening", ID, p).ok) { line = ZL.short; p -= EVE.step; who = pick([0, 1, 2]); continue; } return sold(p, g); }
        who = pick(c); p += EVE.step; line = ZL.now(p, RIVALS[who].name, L[who] - p < 12000 ? RIVALS[who].near : pick(RIVALS[who].bid)) + (gone.length ? ` ${RIVALS[gone[0]].out}` : "");
    }
}
async function sold(p, g) { S.spent = (S.spent || 0) + p; S.eveAt = p; if (g === "bad" || g === "hard") { S.nuts = Array(10).fill(0); for (const i of g === "bad" ? [1, 4, 7] : [6]) S.nuts[i] = 1; } give("evening", V.sp, "Tushla Motors"); clap(5); [392, 523, 659, 784].forEach((f, k) => tone(f, 0.24, "triangle", 0.09, 0, k * 0.09)); await dlg(ZEV.name, ZL.going[2], io("zev")); done("sold", p); }
function done(how, p = 0) { V.in = false; S.list = 0; S.eve = today(); saveSoon(); if (how === "let" && !S.hat) { S.hat = 1; H.toast(`🎩 ${ZL.hat}`, "", { key: "roadster" }); } emit("roadster:evening", { phase: how, p }); }

const abort = () => { if (V.show) pack(); V.in = V.busy = false; drop(); }; on("run:start", abort); on("title", abort); on("town:enter", abort); on("state", ({ to }) => { if (V.show && !V.show.done && !["playing", "footRun", "paused"].includes(to)) { const s = V.show; pack(); V.in = false; emit("roadster:evening", { phase: "abort", s: !!s }); } });
export function initEvening(save) {
    S = save; if (!ctx.foot || !ctx.foot.addSpot) return; const at = id => { const q = V.who.get(id); return q && ctx.state === "footRun" && !V.busy && !V.show && !H.screenOpen() ? q.p.obj.position : null; }, spot = (id, ok, r, label, act) => ctx.foot.addSpot({ r, short: "TALK", pos: () => { const p = ok() && at(id); return p ? { x: p.x, z: p.z } : null; }, label: () => label, act: () => { act().catch(e => console.error("[roadster] evening", e)); } });
    spot("list", () => !V.in, 2.6, ZL.spot, doorman); spot("zev", () => V.in, 3, ZL.spotIn, zev);
}
export const eveningDebug = { V, S: () => S, doorman, zev, start, over, sale, limits, tonight, pack, drop, build };
