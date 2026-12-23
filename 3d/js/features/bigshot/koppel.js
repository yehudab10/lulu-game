// features/bigshot/koppel.js — 🗂️ MR. KOPPEL, by the bank's door with a folding sign: people for people. She says who she wants, he whistles, the man
// comes over and shows what he can do, and she takes him or she doesn't. No list, no card. Home on Shabbos / Yom Tov (only his sign is there).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { TUNE, PEOPLE, ORDER, KOPPEL as K, TRY, HIRE, UNPAID, GONE } from "./data.js";
import { S, live, holy, crew, hire, drop, note, pick, fmt, herPos, opts, wallet, saveSoon, abroad } from "./state.js";
import * as R from "./rules.js";
import { C, say as sayAs, figOf } from "./crew.js";

export const KP = { at: null, town: "", p: null, sign: null, guy: null, t: 0, hailT: 0, busy: false, tried: {} };
const TOWNS = new Set(["midwood", "lakewood", "manhattan"]);
const free = (x, z) => { try { return !ctx.unstuck || ctx.unstuck.normal(x, z, "foot") === null; } catch (e) { return true; } };
/** Beside the bank's door, on the sidewalk, where nothing else stands. */
function find() {
    const T = ctx.town; if (!T || !T.active || !TOWNS.has(T.id) || !T.spot) return null;
    const b = T.spot("bank") || T.spot("exchange"); if (!b || b.nx == null) return null;
    for (const u of [7.4, -7.4, 9, -9, 11, -11, 5.6, -5.6, 13, -13]) for (const n of [1.1, 1.8, 0.6]) {
        const x = b.x + b.ux * u + b.nx * n, z = b.z + b.uz * u + b.nz * n;
        if (free(x, z) && free(x + b.ux * 1.2, z + b.uz * 1.2) && free(x + b.nx * 1.5, z + b.nz * 1.5)) return { x, z, nx: b.nx, nz: b.nz, ux: b.ux, uz: b.uz };
    }
    return null;
}
let signM = null;
function board() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 320; const g = c.getContext("2d");
    g.fillStyle = "#4A148C"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#FFD54F"; g.lineWidth = 7; g.strokeRect(12, 12, 232, 296); g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#FFD54F"; g.font = "900 46px Georgia, serif"; g.fillText(K.sign[0], 128, 62); g.fillText(K.sign[1], 128, 112); g.fillStyle = "#FFFFFF"; g.font = "italic 25px Georgia, serif"; g.fillText(K.sign[2], 128, 154);
    // (four little men in a row, and one bigger one in front)
    for (const [x, y, s, col] of [[62, 214, 1, "#CE93D8"], [106, 214, 1, "#CE93D8"], [150, 214, 1, "#CE93D8"], [194, 214, 1, "#CE93D8"], [128, 236, 1.5, "#FFD54F"]]) { g.fillStyle = col; g.beginPath(); g.arc(x, y - 14 * s, 9 * s, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 14 * s, y + 34 * s); g.quadraticCurveTo(x, y - 16 * s, x + 14 * s, y + 34 * s); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 });
}
function build() {
    const A = KP.at, g = KP.sign = new THREE.Group(); g.name = "KoppelSign"; if (!signM) signM = board();
    const wood = new THREE.MeshStandardMaterial({ color: "#5D4037", roughness: 0.8 }), pl = new THREE.PlaneGeometry(0.86, 1.08), bk = new THREE.BoxGeometry(0.94, 1.2, 0.03);
    for (const s of [1, -1]) { const h = new THREE.Group(); h.rotation.x = -0.2; const b = new THREE.Mesh(bk, wood), f = new THREE.Mesh(pl, signM); b.position.y = 0.6; f.position.set(0, 0.62, 0.02); h.add(b, f); h.position.z = 0.24; const w = new THREE.Group(); w.rotation.y = s > 0 ? 0 : Math.PI; w.add(h); g.add(w); }
    g.position.set(A.x + A.ux * 1.15, 0.02, A.z + A.uz * 1.15); g.rotation.y = Math.atan2(A.nx, A.nz) + 0.55; g.userData.own = [wood, pl, bk]; ctx.scene.add(g);
    if (holy()) return;
    KP.p = spawnPerson(K.look.key, { colors: K.look.colors, role: "clerk" }); KP.p.obj.position.set(A.x, 0.02, A.z); KP.p.obj.rotation.y = Math.atan2(A.nx, A.nz); ctx.scene.add(KP.p.obj);
}
export function clearStand() {
    if (KP.sign) { KP.sign.removeFromParent(); for (const o of KP.sign.userData.own) o.dispose(); KP.sign = null; }
    if (KP.p) { KP.p.obj.removeFromParent(); KP.p = null; } send(); KP.at = null; KP.town = "";
}
function send() { if (KP.guy) { KP.guy.obj.removeFromParent(); KP.guy = null; } }

/** ✋ holds her still while they talk; the conversation camera (core/talkcam.js) does the picture. */
export async function hold(at, fn) {
    if (C.busy || !ctx.foot || !ctx.foot.script) return false;
    const sc = { done: false, move: null }; C.busy = sc;
    try { ctx.foot.clearSay(at.obj); } catch (e) { /* no bubble up */ }
    const ok = ctx.foot.script({ update(dt, P, F) { if (F.lulu) { const o = at.obj.position; F.lulu.face(o.x, o.z, dt, 8); F.lulu.update(dt, { walk: 0 }); } return !sc.done; }, abort() { sc.done = true; } });
    try { if (ok) await fn(sc); } catch (e) { console.error("[bigshot] talk", e); } finally { sc.done = true; C.busy = null; }
    return ok;
}
const op = () => ({ emoji: K.emoji, color: K.color, person: KP.p });

async function talk() {
    if (!KP.p || KP.busy) return;
    KP.busy = true;
    await hold(KP.p, async sc => {
        const mine = crew(), out = ORDER.filter(id => !S.crew[id]);
        const rows = out.map(id => [K.row(Object.assign({ id }, PEOPLE[id]), fmt(R.signOn(id))), id]);
        if (!out.length) await say(K.name, K.none, op());
        const labels = rows.map(r => r[0]).concat(mine.length ? [K.let] : []).concat([K.bye]);
        const i = await choose(K.name, S.hello ? K.again : K.hello, labels, op()); S.hello = 1; saveSoon();
        if (sc.done || i < 0 || i === labels.length - 1) return;
        if (i === rows.length) { await letGo(sc); return; }
        await audition(rows[i][1], sc);
    });
    KP.busy = false; send();
}
/** He whistles; the man walks up from behind the sign; what can you do? */
async function audition(id, sc) {
    const P = PEOPLE[id], T = TRY[id], A = KP.at, n = R.signOn(id);
    KP.p.act("wave", 1.1); await say(K.name, K.whistle, op());
    send(); const g = KP.guy = spawnPerson(P.look.key, { colors: P.look.colors, scale: P.look.scale }); g.id = id; g.to = { x: A.x - A.ux * 1.25 + A.nx * 0.35, z: A.z - A.uz * 1.25 + A.nz * 0.35 };
    g.obj.position.set(A.x - A.ux * 4.6 + A.nx * 0.2, 0.02, A.z - A.uz * 4.6 + A.nz * 0.2); g.obj.rotation.y = Math.atan2(A.ux, A.uz); ctx.scene.add(g.obj);
    const until = performance.now() + 4000; while (!sc.done && g.moving !== false && performance.now() < until) await new Promise(r => setTimeout(r, 60));
    const o = opts(id, g); g.act(T.act, 1.3);
    const i = await choose(P.name, T.hi, T.a.map(a => a[0]), o); if (sc.done) return;
    g.act(id === "feitel" ? "laugh" : "nod", 1.2); await say(id === "nobody" && i === 1 ? K.name : P.name, T.a[i === 1 ? 1 : 0][1], id === "nobody" && i === 1 ? op() : o);
    const k = await choose(K.name, K.wage(PEOPLE[id].wage), [HIRE.yes(fmt(n)), HIRE.no], op()); if (sc.done || k !== 0) { note("no", { id }); return; }
    if (wallet.coins < n) { await say(K.name, K.broke, op()); return; }
    if (!hire(id)) return;
    C.from = { x: g.obj.position.x, z: g.obj.position.z }; C.fromOne = id;
    await say(P.name, HIRE.in[id], o);
}
async function letGo(sc) {
    const L = crew(), i = await choose(K.name, K.who, L.map(id => `${PEOPLE[id].emoji} ${PEOPLE[id].short}`).concat([K.bye]), op());
    if (sc.done || i < 0 || i >= L.length) return;
    const f = figOf(L[i]); await say(PEOPLE[L[i]].name, GONE.fired[L[i]], opts(L[i], f && f.p));
    drop(L[i], "fired"); await say(K.name, K.fired(PEOPLE[L[i]]), op());
}

hook("tick", dt => {
    if (ctx.paused) return;
    if (KP.p) {
        const h = herPos(), o = KP.p.obj.position, d = h ? Math.hypot(h.x - o.x, h.z - o.z) : 99;
        if (d < 9) KP.p.face(h.x, h.z, dt, 5);
        KP.p.update(dt, { walk: 0, wave: !KP.busy && d > 3.5 && d < 11 && KP.hailT > 34, talk: KP.busy && ctx.dialogOpen });
        if ((KP.hailT -= dt) <= 0 && d < 8.5 && d > 2 && !KP.busy && !ctx.dialogOpen) { KP.hailT = 40; ctx.foot.say(KP.p.obj, pick(crew().length ? K.hail.has : wallet.coins >= 3000 ? K.hail.rich : K.hail.poor), 3.6, { own: !S.hello }); }
    }
    const g = KP.guy;
    if (g) { const o = g.obj.position, dx = g.to.x - o.x, dz = g.to.z - o.z, d = Math.hypot(dx, dz); g.moving = d > 0.12; if (g.moving) { const v = Math.min(1.9, d * 3 + 0.3); o.x += dx / d * v * dt; o.z += dz / d * v * dt; g.face(g.to.x, g.to.z, dt, 9); g.update(dt, { walk: v }); } else { const h = herPos(); if (h) g.face(h.x, h.z, dt, 6); g.update(dt, { walk: 0, talk: ctx.dialogOpen }); } }
    if ((KP.t -= dt) > 0) return; KP.t = 0.5;
    const on_ = live() && ctx.town && ctx.town.active && TOWNS.has(ctx.town.id) && !abroad(), h = herPos();
    if (!on_) { if (KP.at) clearStand(); return; }
    if (!h) { if (KP.sign && ctx.state === "playing") { const p = ctx.car.pos; if (Math.hypot(p.x - KP.at.x, p.z - KP.at.z) > 90) clearStand(); } return; }
    if (!KP.at || KP.town !== ctx.town.id) { const b = ctx.town.spot && (ctx.town.spot("bank") || ctx.town.spot("exchange")); if (!b || Math.hypot(b.x - h.x, b.z - h.z) > 70) return; clearStand(); KP.at = find(); KP.town = ctx.town.id; if (!KP.at) { KP.t = 6; return; } }
    const d = Math.hypot(h.x - KP.at.x, h.z - KP.at.z);
    if (KP.sign && d > 95) { clearStand(); return; }
    if (!KP.sign && d < 65) { if (!models.npcMan) { ensureModels(["npcMan"]).catch(() => null); return; } build(); }
});
export const spot = { r: 2.3, short: "TALK", pos() { return KP.p && !KP.busy && !C.busy && herPos() ? KP.at : null; }, label: () => K.label, act: talk };
on("town:leave", clearStand); on("run:start", clearStand); on("title", clearStand);
export { talk };
