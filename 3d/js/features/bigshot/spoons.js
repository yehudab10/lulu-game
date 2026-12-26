// features/bigshot/spoons.js — 🥄 THEY WEREN'T PAID, AND THEY TOOK THE SILVERWARE. Ima finds one fork in the drawer; the next time she's on the avenue one of
// them is there behind a folding table, selling her mother's spoons. Four ways it can end. (index.js decides who goes and when.)
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { TUNE, PEOPLE, UNPAID as U } from "./data.js";
import { S, live, holy, note, fmt, herPos, opts, pay, react, saveSoon } from "./state.js";
import * as R from "./rules.js";
import { C } from "./crew.js";
import { hold } from "./koppel.js";

export const SP = { p: null, table: null, at: null, t: 0, said: 0 };
export function ima(msg) { try { ctx.phone.text({ from: "💜 Ima", emoji: "💜", color: "#7E57C2", msg, thread: "ima", title: "Ima", need: true, dur: 5 }); } catch (e) { /* no phone */ } }
export function took(who) { if (S.spoons) return; S.spoons = { who, back: R.wages([who]) * TUNE.sign, said: false }; saveSoon(); setTimeout(() => ima(U.ima), 9000); }
const free = (x, z) => { try { return !ctx.unstuck || ctx.unstuck.normal(x, z, "foot") === null; } catch (e) { return true; } };
/** On the bank's sidewalk, well away from Mr. Koppel. */
function place() {
    const T = ctx.town, b = T && T.active && T.spot && T.spot("bank"); if (!b || b.nx == null) return null;
    for (const u of [-16, 18, -20, 22, -24, 26, 14, -13]) for (const n of [1.2, 1.9]) { const x = b.x + b.ux * u + b.nx * n, z = b.z + b.uz * u + b.nz * n; if (free(x, z) && free(x + b.nx * 0.8, z + b.nz * 0.8) && !(C.koppel && Math.hypot(x - C.koppel.x, z - C.koppel.z) < 7)) return { x, z, nx: b.nx, nz: b.nz, ux: b.ux, uz: b.uz }; }
    return null;
}
const M = { wood: null };
function build() {
    const A = SP.at, id = S.spoons.who, k = PEOPLE[id].look, tint = (g, hex) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g.toNonIndexed(); };
    const L = [tint(new THREE.BoxGeometry(1.7, 0.05, 0.75).translate(0, 0.78, 0), "#3B2A6B"), tint(new THREE.BoxGeometry(1.72, 0.26, 0.77).translate(0, 0.66, 0), "#C2185B")];
    for (const x of [-0.75, 0.75]) for (const z of [-0.3, 0.3]) L.push(tint(new THREE.CylinderGeometry(0.02, 0.02, 0.76, 6).translate(x, 0.38, z), "#9E9E9E"));
    for (let i = 0; i < 15; i++) { const x = -0.7 + (i % 5) * 0.35, z = -0.22 + Math.floor(i / 5) * 0.22, c = "#F2F6F8"; L.push(tint(new THREE.BoxGeometry(0.018, 0.012, 0.13).translate(x, 0.812, z), c), tint(i % 3 === 1 ? new THREE.BoxGeometry(0.05, 0.012, 0.06).translate(x, 0.814, z + 0.08) : new THREE.SphereGeometry(0.032, 8, 5).scale(1, 0.35, 1.4).translate(x, 0.814, z + 0.08), c)); }
    if (!M.wood) M.wood = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 });
    const g = new THREE.Mesh(mergeGeometries(L), M.wood); g.position.set(A.x + A.nx * 0.55, 0.02, A.z + A.nz * 0.55); g.rotation.y = Math.atan2(A.nx, A.nz); ctx.scene.add(g); SP.table = g;
    SP.p = spawnPerson(k.key, { colors: k.colors, scale: k.scale }); SP.p.obj.position.set(A.x - A.nx * 0.35, 0.02, A.z - A.nz * 0.35); SP.p.obj.rotation.y = Math.atan2(A.nx, A.nz); ctx.scene.add(SP.p.obj); SP.said = 0;
}
export function clearSpoons() { if (SP.p) SP.p.obj.removeFromParent(); if (SP.table) { SP.table.removeFromParent(); SP.table.geometry.dispose(); } SP.p = SP.table = SP.at = null; }
async function talk() {
    const s = S.spoons; if (!s || !SP.p) return; const P = PEOPLE[s.who], o = opts(s.who, SP.p);
    await hold(SP.p, async sc => {
        await say(P.name, U.found, o); if (sc.done) return;
        const v = { n: fmt(TUNE.spoons), w: fmt(s.back) }, i = await choose(P.name, U.ask(TUNE.spoons), U.a.map(a => a[0].replace(/\{(\w)\}/g, (m, k) => v[k])).concat(["‹ Not now"]), o);
        if (sc.done || i < 0 || i >= U.a.length) return;
        const [, line, x] = U.a[i];
        const due = s.paid === i ? 0 : x.cost ? TUNE.spoons : x.wages ? s.back : 0;          // (paid, and cut off before the end: not twice)
        if (due && !pay(due)) { await say(P.name, "I can see your pocket from here. It's all right. I'm here till six.", o); return; }
        if (due) { s.paid = i; saveSoon(); } SP.p.act(i === 3 ? "panic" : "nod", 1.2); await say(P.name, line, o);
        if (x.end === "back" && !S.crew[s.who]) { S.crew[s.who] = Object.assign(R.blank(S.played), { done: (S.ex[s.who] || []).filter(q => q !== "sold"), mood: 3 }); delete S.ex[s.who]; C.from = { x: SP.at.x, z: SP.at.z }; emit("bigshot:hire", { id: s.who, name: P.short, n: 1, back: true }); }
        react("spoons:" + x.end, x.react); S.spoons = null; saveSoon(); note("spoons", { end: x.end }); emit("bigshot:spoons", { end: x.end, name: P.short });
        setTimeout(() => ima(U.imaBack[x.end]), 5000);
    });
    if (!S.spoons) { const p = SP.p, t = SP.table; SP.p = SP.table = SP.at = null; setTimeout(() => { if (p) p.obj.removeFromParent(); if (t) { t.removeFromParent(); t.geometry.dispose(); } }, 400); }
}
hook("tick", dt => {
    if (ctx.paused || (!S.spoons && !SP.p)) return;
    const h = herPos();
    if (SP.p) { const d = h ? Math.hypot(h.x - SP.at.x, h.z - SP.at.z) : 99; if (d < 8 && h) SP.p.face(h.x, h.z, dt, 4); SP.p.update(dt, { walk: 0, wave: d > 3 && d < 12 && !C.busy, talk: C.busy && ctx.dialogOpen }); if (d < 10 && !SP.said && !C.busy) { SP.said = 1; ctx.foot.say(SP.p.obj, "Spoons! Heirloom spoons! They're somebody's heirloom!", 3.6, { own: true }); } if (d > 90) clearSpoons(); }
    if ((SP.t -= dt) > 0) return; SP.t = 0.8;
    if (SP.p || !S.spoons || !live() || holy() || !h || !models.npcMan || !(ctx.town && ctx.town.active && /midwood|lakewood/.test(ctx.town.id))) return;
    const b = ctx.town.spot("bank"); if (!b || Math.hypot(b.x - h.x, b.z - h.z) > 75) return;
    SP.at = place(); if (SP.at) build();
});
export const spot = { r: 2.5, short: "TALK", pos() { return SP.p && !C.busy && herPos() ? { x: SP.at.x + SP.at.nx * 0.6, z: SP.at.z + SP.at.nz * 0.6 } : null; }, label: () => `💬 ${S.spoons ? PEOPLE[S.spoons.who].short : ""}`, act: talk };
on("town:leave", clearSpoons); on("run:start", clearSpoons); on("title", clearSpoons);
export { talk };
