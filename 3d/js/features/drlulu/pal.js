// features/drlulu/pal.js — 👯 A FRIEND IN THE CHAIR (DARK.md › friends can join, by asking). The doctor asks from 👯 › Missions; whoever says yes comes to the clinic (the same door for everybody), sits
// down, picks the picture, and may sneeze whenever it's funniest. All see the same face change under the same hands. She keeps it for a while (mine.js), or asks for the wet towel. No coins on either side: friends don't pay.
// A second friend may come too: the other half of the face is hers (the right ear, eyebrow and cheek), both pairs of hands in the same clay.
//   d.x.dlo = [the friend's uid, 0 waiting | 1 shaping | 2 done, the face's 20 letters, eyebrow rows, how close 0–100]     the doctor's
//   d.x.dlg = [the doctor's uid, picture 0–13 | −1 not yet, sneezes so far]                                                 the one in the chair
//   d.x.dlh = [the doctor's uid, 0 here | 1 her hands are in it, her half as 20 letters]                                     the other pair of hands
// Whoever stays gets a way to finish: a friend who's gone leaves the doctor her clay; a doctor who's gone lets the friend get up.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { addShared } from "../together/rooms.js";
import { tone, noise } from "../interiors/fx.js";
import { shared } from "../../core/save.js";
import { S as ES, live, pick } from "../evil/state.js";
import { CUR, ROOM } from "../evil/room.js";
import { blank, make, pack, unpack, N, ZONES } from "./clay.js";
import * as R from "./rules.js";
import { WANTS } from "./people.js";
import { FACES, PAL } from "./words.js";
import { wear } from "./face.js";
import { shape, CH } from "./chair.js";
import { spawnPerson } from "../../core/people.js";
import { personKey } from "../party/remote.js";
import { mine } from "./mine.js";
import { taken } from "./bench.js";
import { S } from "./index.js";

const RE = /^[0-9a-zA-Z]{20}$/;
/** by: whose clinic she's been asked to (her friend's uid) · friend: who said yes to HER · until: ms */
export const J = { by: "", friend: "", other: "", role: "", until: 0, mine: null, busy: false, sit: null };
const LIFE = 15 * 60000, P = () => ctx.party, me = () => (P() ? P().uid : ""), roam = () => !!(ctx.group && ctx.group.roaming);
const name = u => { try { return P().displayName(u); } catch (e) { return "your friend"; } };
const x = u => { try { const p = P().peer(u); return p && P().fresh(p, 8000) && P().members().includes(u) ? p.x || null : null; } catch (e) { return null; } };
const asked = () => (J.until > Date.now() && roam() ? J : null);
const last = {};
const putO = v => { const s = JSON.stringify(v); if (last.o === s) return; last.o = s; try { P().setX("dlo", v); } catch (e) { /* left */ } };
const putH = v => { const s = JSON.stringify(v); if (last.h === s) return; last.h = s; try { P().setX("dlh", v); } catch (e) { /* left */ } };
const putG = v => { const s = JSON.stringify(v); if (last.g === s) return; last.g = s; try { P().setX("dlg", v); } catch (e) { /* left */ } };
// the clinic is one room with two doors into it: her own copy and a friend's visit are the same instance
addShared(ROOM, () => (CUR.id === "faces" && roam() ? "clinic:" + (CUR.visit ? CUR.visit.uid : me()) : null));
on("interior:leave", e => { if (e && e.id === ROOM) { CUR.visit = null; J.sit = null; if (roam()) { putG(null); putO(null); putH(null); } J.busy = false; } });

/** Is somebody (uid) in the clinic `inst` with her? */
const inside = u => { const q = x(u), a = q && Array.isArray(q.in) ? q.in : null; return !!a && a[0] === ROOM && a[1] === "clinic:" + (CUR.visit ? CUR.visit.uid : me()); };
/** At the clinic's door without a key: a friend who asked her lets her in. */
FACES.knock = () => { const q = asked(); if (!q || !q.by) return false; const o = x(q.by); if (!o) return false; ctx.evil.debug.front.enter("faces", { uid: q.by, greed: Array.isArray(o.dlo) && o.dlo[3] ? Math.min(5, o.dlo[3] + 1) : 2 }); return true; };
/** The friend herself, the way she is dressed: sat down in the chair on every screen (her own Lulu steps out of the picture meanwhile). u: whose, "" = me */
const MINE_ = ZONES.filter(z => !["earR", "browR", "cheekR"].includes(z)), HALF = ["earR", "browR", "cheekR"], IDX = [4, 5, 8, 9, 14, 15];
function look(u) {
    let key = "luluPerson", o = {}; if (u) { const p = P().peer(u) || {}; key = personKey(p.hs); o = { colors: /^#[0-9a-f]{6}$/i.test(p.hc || "") ? { Hair: p.hc } : null, outfit: p.x && p.x.ot && ctx.clothes ? ctx.clothes.decode(String(p.x.ot).slice(0, 160)) : false }; } else { const sv = shared.get(); key = personKey(sv.luluHairStyle); o = { colors: sv.luluHair ? { Hair: sv.luluHair } : null, outfit: ctx.clothes ? ctx.clothes.current() : false }; }
    return { key, name: u ? name(u) : "you", base: blank(), seed: 0, kind: "pal", sneeze: 0, spawn: () => spawnPerson(key, Object.assign({ exact: true }, o)) };
}
const goal = i => make(WANTS[Math.max(0, Math.min(WANTS.length - 1, i | 0))].f, blank());
function chair(rt, c) {
    const p = c.spawn(), q = { id: "pal", p, pose: { sit: true }, home: { x: CH.x, z: CH.z, ry: Math.PI }, collide: false, r: 0.3, faceLulu: false, post: null, name: c.name }; p.obj.position.set(CH.x, CH.y, CH.z); p.obj.rotation.y = Math.PI; p.obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); rt.set.add(p.obj); rt.people.push(q); rt.byId.pal = q; p.update(0.016, { sit: true });
    q.clay = wear(p, blank()) || { f: blank(), set() { }, drop() { }, p, frame: { r: 0.19, y: 1.55, x: 0, z: 0 } }; return q;
}
const unchair = (rt, q) => { q.clay.drop(); q.p.obj.removeFromParent(); const i = rt.people.indexOf(q); if (i >= 0) rt.people.splice(i, 1); if (rt.byId.pal === q) delete rt.byId.pal; };

// ── the doctor's side ──
/** The friend who's sitting in HER chair right now, with a picture picked: uid | "" */
export function waiting() { if (!asked() || !J.friend || CUR.visit) return ""; const q = x(J.friend), g = q && q.dlg; return Array.isArray(g) && g[0] === me() && g[1] >= 0 && inside(J.friend) ? J.friend : ""; }
export async function doctor(rt) {
    const u = waiting(); if (!u || J.busy) return; J.busy = true; const d = rt.data, r = d.r, g = () => { const q = x(u); return q && Array.isArray(q.dlg) && q.dlg[0] === me() ? q.dlg : null; }, w = WANTS[g()[1] % WANTS.length], c = Object.assign(look(u), { want: w }), helping = () => { const h = J.other && x(J.other), a = h && h.dlh; return Array.isArray(a) && a[0] === me() && a[1] === 1 && RE.test(a[2]) && inside(J.other) ? a[2] : null; }; c.target = goal(g()[1]);
    const rows = R.T.greed[r.greed].rows; d.busy = true; const q = chair(rt, c); let n0 = g()[2] | 0, gone = false, heard = performance.now(), got = null;       // (a line that blinks isn't a friend who left: the other two wait as long)
    try {
        putO([u, 1, pack(blank()), rows, 0]); await rt.say(c.name, w.say, { emoji: "🙂", color: "#00897B", person: q.p });
        J.tick = () => { const s = d.clay; if (!s || s.over) return; const y = g(); if (y) heard = performance.now(); if (!y) { if (!gone && performance.now() - heard > 4000) { gone = true; rt.bubble(PAL.left, rt.lulu.obj, 3, { hold: true }); } } else if ((y[2] | 0) !== n0) { n0 = y[2] | 0; if (!s.ah) s.sneeze = 0.01; if (!s.pulls) s.pulls = 1; } const h = helping(); if (h) { const f2 = unpack(h); for (const j of IDX) if (Math.abs(s.f[j] - f2[j]) > 0.001) { s.f[j] = f2[j]; s.dirty = true; } s.zones = MINE_; if (s.pulls < 1) s.pulls = 1; } else s.zones = ZONES; putO([u, 1, pack(s.f), rows, 0]); };
        d.clay = null; got = await shape(rt, c, q, q.clay, { rows }); J.tick = null; if (rt.disposed || got.quit) return;
        const k = Math.round(got.q * 100); putO([u, 2, pack(got.f), rows, k]); S.pals = (S.pals | 0) + 1; emit("stat", { id: "drPals", n: 1 }); const line = pick(PAL[got.q >= R.T.good ? "good" : "bad"]); tone(got.q >= R.T.good ? 880 : 220, 0.2, "triangle", 0.09); rt.bubble(line, got.mouth, 3.4, { hold: true }); await rt.wait(3.2); if (rt.disposed) return;
    } finally { J.tick = null; J.busy = false; d.busy = false; if (got && got.off) got.off(); if (!rt.disposed) unchair(rt, q); if (roam()) putO([u, 0, pack(blank()), rows, 0]); emit("drlulu:pal", { with: u, q: got ? got.q : 0, role: "doctor" }); }
}
// ── the friend's side ──
export function visitorRoom(rt) {
    const v = rt.data.visit; if (J.role === "hands") { putH([v.uid, 0, pack(blank())]); rt.hot({ id: "palHands", x: CH.x + 1.0, z: CH.z - 0.75, r: 1.2, enabled: () => !J.sit && !J.busy && ready(v.uid), label: "Do the other half", action: q => half(q, v.uid) }); return; } putG([v.uid, -1, 0]); rt.hot({ id: "palChair", x: CH.x + 0.2, z: CH.z - 0.95, r: 1.05, enabled: () => !J.sit && !taken(rt), label: "Sit in the chair", action: q => sit(q, v.uid) });
}
export async function sit(rt, uid) {
    const v0 = Math.floor(Math.random() * WANTS.length), three = [0, 1, 2].map(i => (v0 + i * 5) % WANTS.length), i = await rt.choose(FACES.who.name, PAL.pick, three.map(k => WANTS[k].cap).concat("‹ Not yet"), { emoji: "🩺", color: FACES.pal[2], person: rt.byId.boss }); if (i < 0 || i > 2 || rt.disposed) return;
    const w = three[i], c = Object.assign(look(""), { want: WANTS[w] }); c.target = goal(w); const q = chair(rt, c), L = rt.lulu.obj, was = [L.position.x, L.position.z, L.rotation.y], B = rt.bounds; let n = 0, seen = false, end = 0, k = 0, shown = blank(), cool = 0; const D = () => { const y = x(uid); return y && Array.isArray(y.dlo) && y.dlo[0] === me() ? y.dlo : null; };
    J.sit = q; putG([uid, w, 0]); L.visible = false; rt.bounds = { x0: -90, x1: 90, z0: -90, z1: 90 }; L.position.set(80, 0, 80); const cam = rt.set.camera, fov0 = cam.fov, lens = (r, dt) => { const asp = innerWidth / innerHeight, tall = asp < 0.9, e = 1 - Math.exp(-dt * 4.5), T = Math.tan(19 * Math.PI / 180), dd = Math.min(3.3, (tall ? 1.0 : 1.12 * asp) / asp / 2 / T); cam.position.x += (CH.x - cam.position.x) * e; cam.position.y += (1.42 - cam.position.y) * e; cam.position.z += (CH.z - dd - cam.position.z) * e; r.camLook.x += (CH.x - r.camLook.x) * e; r.camLook.y += (1.3 - r.camLook.y) * e; r.camLook.z += (CH.z - r.camLook.z) * e; cam.lookAt(r.camLook); cam.fov += (38 - cam.fov) * e; cam.updateProjectionMatrix(); return true; };
    rt.camFn = lens; rt.staged = true; H.roomSignHide(); if (ctx.G) ctx.G.hint = PAL.wait;
    await rt.runMode({ up: "GET UP", prompt: () => (seen && !end ? "Sneeze!" : ""), update(r, dt, inp) {
        const o = D(); cool -= dt; q.p.obj.rotation.y = Math.PI; q.p.gaze = null; q.p.idleOn = false; if (o && o[1] === 1) { if (!seen) { seen = true; if (ctx.G && ctx.G.hint === PAL.wait) ctx.G.hint = ""; } } if (o && o[1] >= 1 && /^[0-9a-zA-Z]{20}$/.test(o[2])) { const f = unpack(o[2]); let m = 0; for (let j = 0; j < N; j++) { const e = (f[j] - shown[j]) * Math.min(1, dt * 9); shown[j] += e; m += Math.abs(e); } if (m > 0.002) q.clay.set(shown, Math.max(1, Math.min(4, o[3] | 0))); }
        if (o && o[1] === 2 && !end) { end = 0.001; k = o[4] | 0; tone(k >= 80 ? 880 : 220, 0.2, "triangle", 0.09); r.bubble(pick(PAL[k >= 80 ? "good" : "bad"]), q.p.obj, 3.2, { hold: true }); }
        if (seen && !end && inp.interact && cool <= 0) { cool = 4; n++; putG([uid, w, n]); r.bubble("Ah… CHOO!", q.p.obj, 1.4, { hold: true }); noise(0.25, 0.18, 1500); }
        if (seen && !end && (!o || o[1] === 0 || !inside(uid))) { J.lost = (J.lost || 0) + dt; if (J.lost > 4) { J.lost = 0; H.toast(PAL.doctorLeft, ""); return true; } } else J.lost = 0;
        if (!seen && !x(uid)) { J.lost = (J.lost || 0) + dt; if (J.lost > 4) { H.toast(PAL.doctorLeft, ""); return true; } }
        if (end) return (end += dt) > 3.4; return inp.back;
    } });
    J.sit = null; if (ctx.G && ctx.G.hint === PAL.wait) ctx.G.hint = ""; if (roam()) putG([uid, -1, n]); if (rt.disposed) return; const got = pack(shown), rows = Math.max(1, Math.min(4, (D() || [])[3] | 0 || 1)); unchair(rt, q); rt.staged = false; if (rt.camFn === lens) rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); rt.bounds = B; L.position.set(was[0], 0, was[1]); L.rotation.y = was[2]; L.visible = true; emit("drlulu:pal", { with: uid, q: k / 100, role: "patient" });
    // (hers for a while, if she likes it)
    if (end) { const i = await rt.choose(FACES.who.name, PAL.keep, [PAL.yesKeep, PAL.towel], { emoji: "🩺", color: FACES.pal[2], person: rt.byId.boss }); if (rt.disposed) return; if (i === 1) { noise(0.5, 0.08, 1800); rt.burst({ x: L.position.x, y: 1.4, z: L.position.z }, ["#B3E5FC", "#E1F5FE", "#FFFFFF"], 26, 2, 0.05); } else mine(got, { rows }); }
}
// ── the other pair of hands ──
const ready = uid => { const q = x(uid), o = q && q.dlo; return Array.isArray(o) && o[1] === 1 && RE.test(o[2]); };
export async function half(rt, uid) {
    const o0 = x(uid).dlo, u = o0[0], g = x(u) && x(u).dlg, w = WANTS[(Array.isArray(g) ? Math.max(0, g[1]) : 0) % WANTS.length], c = Object.assign(look(u), { want: w }); c.target = goal(Array.isArray(g) ? g[1] : 0); J.busy = true; const q = chair(rt, c), d = rt.data; let lost = 0, t0 = performance.now(), got = null; d.clay = null;
    try {
        J.tick = () => { const s = d.clay, t = performance.now(), dt = Math.min(0.2, (t - t0) / 1000); t0 = t; if (!s) return; const y = x(uid), o = y && Array.isArray(y.dlo) && y.dlo[0] === u && RE.test(y.dlo[2]) ? y.dlo : null; if (!o || o[1] !== 1) { if ((o && o[1] === 2) || (lost += dt) > 4) { s.finish = 2; s.pulls = Math.max(1, s.pulls); } return; } lost = 0; const f = unpack(o[2]); for (let j = 0; j < N; j++) if (!IDX.includes(j) && s.f[j] !== f[j]) { s.f[j] = f[j]; s.dirty = true; } putH([uid, 1, pack(s.f)]); };
        got = await shape(rt, c, q, q.clay, { rows: o0[3] | 0 || 1, start: unpack(o0[2]), only: HALF, side: 1, quiet: true, hint: PAL.half }); J.tick = null; if (!rt.disposed && !got.quit) { rt.bubble(PAL.halfDone, rt.lulu.obj, 2.6, { hold: true }); await rt.wait(2.2); }
    } finally { J.tick = null; J.busy = false; if (roam()) putH([uid, 0, pack(blank())]); if (got && got.off) got.off(); if (!rt.disposed) unchair(rt, q); emit("drlulu:pal", { with: uid, q: got ? got.q || 0 : 0, role: "hands" }); }
}
hook("hud", () => { if (J.tick) try { J.tick(); } catch (e) { J.tick = null; console.error("[drlulu] pal", e); } });

// ── asking ──
const why = () => (!live() ? "Not here." : !roam() ? "You can only do this with friends." : !ES.runs.faces ? "You need the clinic first. Mr. Gesheft has the key." : J.busy ? "Somebody's in the chair." : "");
export function start({ members, me: m, by }) {
    const L = members.filter(u => u !== by); J.until = Date.now() + LIFE; J.friend = J.other = ""; if (by === m) { J.by = ""; J.role = "doctor"; J.friend = L[0] || ""; J.other = L[1] || ""; H.toast(PAL.yes(L.map(name).join(" and ")), "gold"); }
    else { J.by = by; J.role = L[0] === m ? "chair" : "hands"; H.toast(PAL[J.role === "chair" ? "come" : "help"](name(by)), "gold"); } try { ctx.pins.ping("midwood:clinic", { from: "friend" }); } catch (e) { /* no map */ }
}
let reg = false; const register = () => { if (reg || !ctx.group || !ctx.group.invitable) return; reg = ctx.group.invitable({ id: "drlulu.chair", icon: "🩺", title: "Sit in my chair", blurb: "A friend picks a face, you make it. A second friend can do the other half.", max: 3, canStart: why, start }); }; register(); on("boot", register);
ctx.drlulu.debug.pal = { J, visitorRoom, waiting, doctor, sit, half, start, why, inside };
