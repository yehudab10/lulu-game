// features/drlulu/pal.js — 👯 A FRIEND IN THE CHAIR (DARK.md › friends can join, by asking). The doctor asks from 👯 › Missions; whoever says yes comes to the clinic (the same door for everybody), sits
// down, picks the picture, and may sneeze whenever it's funniest. Both see the same face change under the same hands. It washes off. No coins on either side: friends don't pay.
//   d.x.dlo = [the friend's uid, 0 waiting | 1 shaping | 2 done, the face's 20 letters, eyebrow rows, how close 0–100]     the doctor's
//   d.x.dlg = [the doctor's uid, picture 0–13 | −1 not yet, sneezes so far]                                                 the friend's
// Whoever stays gets a way to finish: a friend who's gone leaves the doctor her clay; a doctor who's gone lets the friend get up.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { addShared } from "../together/rooms.js";
import { tone, noise } from "../interiors/fx.js";
import { S as ES, live, pick } from "../evil/state.js";
import { CUR, ROOM } from "../evil/room.js";
import { blank, make, pack, unpack, close, N } from "./clay.js";
import * as R from "./rules.js";
import { WANTS } from "./people.js";
import { FACES, PAL } from "./words.js";
import { wear } from "./face.js";
import { shape, CH } from "./chair.js";
import { S } from "./index.js";

/** by: whose clinic she's been asked to (her friend's uid) · friend: who said yes to HER · until: ms */
export const J = { by: "", friend: "", until: 0, mine: null, busy: false, sit: null };
const LIFE = 15 * 60000, P = () => ctx.party, me = () => (P() ? P().uid : ""), roam = () => !!(ctx.group && ctx.group.roaming);
const name = u => { try { return P().displayName(u); } catch (e) { return "your friend"; } };
const x = u => { try { const p = P().peer(u); return p && P().fresh(p, 8000) && P().members().includes(u) ? p.x || null : null; } catch (e) { return null; } };
const asked = () => (J.until > Date.now() && roam() ? J : null);
const last = {};
const putO = v => { const s = JSON.stringify(v); if (last.o === s) return; last.o = s; try { P().setX("dlo", v); } catch (e) { /* left */ } };
const putG = v => { const s = JSON.stringify(v); if (last.g === s) return; last.g = s; try { P().setX("dlg", v); } catch (e) { /* left */ } };
// the clinic is one room with two doors into it: her own copy and a friend's visit are the same instance
addShared(ROOM, () => (CUR.id === "faces" && roam() ? "clinic:" + (CUR.visit ? CUR.visit.uid : me()) : null));
on("interior:exit", e => { if (e && e.id === ROOM) { CUR.visit = null; J.sit = null; if (roam()) putG(null); if (roam()) putO(null); J.busy = false; } });

/** Is somebody (uid) in the clinic `inst` with her? */
const inside = u => { const q = x(u), a = q && Array.isArray(q.in) ? q.in : null; return !!a && a[0] === ROOM && a[1] === "clinic:" + (CUR.visit ? CUR.visit.uid : me()); };
/** At the clinic's door without a key: a friend who asked her lets her in. */
FACES.knock = () => { const q = asked(); if (!q || !q.by) return false; const o = x(q.by); if (!o) return false; ctx.evil.debug.front.enter("faces", { uid: q.by, greed: Array.isArray(o.dlo) && o.dlo[3] ? Math.min(5, o.dlo[3] + 1) : 2 }); return true; };
const stand = p => ({ key: "npcWoman", name: "", colors: { Hair: p && p.hc ? p.hc : "#8B5A2B", Top: "#4FC3F7", Bottom: "#283593" }, base: blank(), seed: 0, kind: "pal", sneeze: 0 });
const myLook = () => ({ hc: (() => { try { return JSON.parse(localStorage.getItem("luluSaveV2") || "{}").luluHair; } catch (e) { return ""; } })() });
const looks = u => { const p = P() && P().peer(u); return { hc: p && /^#[0-9a-f]{6}$/i.test(p.hc || "") ? p.hc : "" }; };
const goal = i => make(WANTS[Math.max(0, Math.min(WANTS.length - 1, i | 0))].f, blank());
function chair(rt, c) { const q = rt.person("pal", c.key, { x: CH.x, z: CH.z, ry: Math.PI, y: CH.y }, { name: c.name, colors: c.colors, pose: { sit: true }, faceLulu: false, collide: false }); q.clay = wear(q.p, blank(), { colors: c.colors, template: models[c.key] }); return q; }
const unchair = (rt, q) => { q.clay.drop(); q.p.obj.removeFromParent(); const i = rt.people.indexOf(q); if (i >= 0) rt.people.splice(i, 1); delete rt.byId.pal; };

// ── the doctor's side ──
/** The friend who's sitting in HER chair right now, with a picture picked: uid | "" */
export function waiting() { if (!asked() || !J.friend || CUR.visit) return ""; const q = x(J.friend), g = q && q.dlg; return Array.isArray(g) && g[0] === me() && g[1] >= 0 && inside(J.friend) ? J.friend : ""; }
export async function doctor(rt) {
    const u = waiting(); if (!u || J.busy) return; J.busy = true; const d = rt.data, r = d.r, g = () => { const q = x(u); return q && Array.isArray(q.dlg) && q.dlg[0] === me() ? q.dlg : null; }, w = WANTS[g()[1] % WANTS.length], c = Object.assign(stand(looks(u)), { name: name(u), want: w }); c.target = goal(g()[1]);
    const rows = R.T.greed[r.greed].rows; d.busy = true; const q = chair(rt, c); let n0 = g()[2] | 0, gone = false, got = null;
    try {
        putO([u, 1, pack(blank()), rows, 0]); await rt.say(c.name, w.say, { emoji: "🙂", color: "#00897B", person: q.p });
        J.tick = () => { const s = d.clay; if (!s || s.over) return; const y = g(); if (!y) { if (!gone) { gone = true; rt.bubble(PAL.left, rt.lulu.obj, 3, { hold: true }); } } else if ((y[2] | 0) !== n0) { n0 = y[2] | 0; if (!s.ah) s.sneeze = 0.01; if (!s.pulls) s.pulls = 1; } putO([u, 1, pack(s.f), rows, 0]); };
        d.clay = null; got = await shape(rt, c, q, q.clay, { rows }); J.tick = null; if (rt.disposed || got.quit) return;
        const k = Math.round(got.q * 100); putO([u, 2, pack(got.f), rows, k]); S.pals = (S.pals | 0) + 1; emit("stat", { id: "drPals", n: 1 }); const line = pick(PAL[got.q >= R.T.good ? "good" : "bad"]); tone(got.q >= R.T.good ? 880 : 220, 0.2, "triangle", 0.09); rt.bubble(line, got.mouth, 3.4, { hold: true }); await rt.wait(3.2); if (rt.disposed) return; await wash(rt, q);
    } finally { J.tick = null; J.busy = false; d.busy = false; if (got && got.off) got.off(); if (!rt.disposed) unchair(rt, q); if (roam()) putO([u, 0, pack(blank()), rows, 0]); emit("drlulu:pal", { with: u, q: got ? got.q : 0, role: "doctor" }); }
}
/** The wet towel: and it's her own face again. */
async function wash(rt, q) { const f = q.clay.f.slice(); noise(0.5, 0.08, 1800); rt.burst({ x: CH.x, y: 1.35, z: CH.z - 0.25 }, ["#B3E5FC", "#E1F5FE", "#FFFFFF"], 26, 2, 0.05); for (let i = 1; i <= 8 && !rt.disposed; i++) { q.clay.set(f.map(v => v * (1 - i / 8)), 1); await rt.wait(0.05); } if (!rt.disposed) await rt.wait(0.5); }

// ── the friend's side ──
export function visitorRoom(rt) {
    const v = rt.data.visit; putG([v.uid, -1, 0]); rt.hot({ id: "palChair", x: CH.x + 0.2, z: CH.z - 0.95, r: 1.05, enabled: () => !J.sit, label: "Sit in the chair", action: q => sit(q, v.uid) });
}
export async function sit(rt, uid) {
    const v0 = Math.floor(Math.random() * WANTS.length), three = [0, 1, 2].map(i => (v0 + i * 5) % WANTS.length), i = await rt.choose(FACES.who.name, PAL.pick, three.map(k => WANTS[k].cap).concat("‹ Not yet"), { emoji: "🩺", color: FACES.pal[2], person: rt.byId.boss }); if (i < 0 || i > 2 || rt.disposed) return;
    const w = three[i], c = Object.assign(stand(myLook()), { name: "you", want: WANTS[w] }); c.target = goal(w); const q = chair(rt, c), L = rt.lulu.obj, was = [L.position.x, L.position.z, L.rotation.y], B = rt.bounds; let n = 0, seen = false, end = 0, k = 0, shown = blank(), cool = 0; const D = () => { const y = x(uid); return y && Array.isArray(y.dlo) && y.dlo[0] === me() ? y.dlo : null; };
    J.sit = q; putG([uid, w, 0]); L.visible = false; rt.bounds = { x0: -90, x1: 90, z0: -90, z1: 90 }; L.position.set(80, 0, 80); const cam = rt.set.camera, fov0 = cam.fov, lens = (r, dt) => { const asp = innerWidth / innerHeight, tall = asp < 0.9, e = 1 - Math.exp(-dt * 4.5), T = Math.tan(19 * Math.PI / 180), dd = Math.min(3.3, (tall ? 1.0 : 1.12 * asp) / asp / 2 / T); cam.position.x += (CH.x - cam.position.x) * e; cam.position.y += (1.42 - cam.position.y) * e; cam.position.z += (CH.z - dd - cam.position.z) * e; r.camLook.x += (CH.x - r.camLook.x) * e; r.camLook.y += (1.3 - r.camLook.y) * e; r.camLook.z += (CH.z - r.camLook.z) * e; cam.lookAt(r.camLook); cam.fov += (38 - cam.fov) * e; cam.updateProjectionMatrix(); return true; };
    rt.camFn = lens; rt.staged = true; if (ctx.G) ctx.G.hint = PAL.wait;
    await rt.runMode({ up: "GET UP", prompt: () => (seen && !end ? "Sneeze!" : ""), update(r, dt, inp) {
        const o = D(); cool -= dt; q.p.obj.rotation.y = Math.PI; q.p.gaze = null; q.p.idleOn = false; if (o && o[1] === 1) { if (!seen) { seen = true; if (ctx.G && ctx.G.hint === PAL.wait) ctx.G.hint = ""; } } if (o && o[1] >= 1 && /^[0-9a-zA-Z]{20}$/.test(o[2])) { const f = unpack(o[2]); let m = 0; for (let j = 0; j < N; j++) { const e = (f[j] - shown[j]) * Math.min(1, dt * 9); shown[j] += e; m += Math.abs(e); } if (m > 0.002) q.clay.set(shown, Math.max(1, Math.min(4, o[3] | 0))); }
        if (o && o[1] === 2 && !end) { end = 0.001; k = o[4] | 0; tone(k >= 80 ? 880 : 220, 0.2, "triangle", 0.09); r.bubble(pick(PAL[k >= 80 ? "good" : "bad"]), q.p.obj, 3.2, { hold: true }); }
        if (seen && !end && inp.interact && cool <= 0) { cool = 4; n++; putG([uid, w, n]); r.bubble("Ah… CHOO!", q.p.obj, 1.4, { hold: true }); noise(0.25, 0.18, 1500); }
        if (seen && !end && (!o || o[1] === 0 || !inside(uid))) { J.lost = (J.lost || 0) + dt; if (J.lost > 4) { J.lost = 0; H.toast(PAL.doctorLeft, ""); return true; } } else J.lost = 0;
        if (!seen && !x(uid)) { J.lost = (J.lost || 0) + dt; if (J.lost > 4) { H.toast(PAL.doctorLeft, ""); return true; } }
        if (end) return (end += dt) > 3.4; return inp.back;
    } });
    J.sit = null; if (ctx.G && ctx.G.hint === PAL.wait) ctx.G.hint = ""; if (roam()) putG([uid, -1, n]); if (rt.disposed) return; if (end) await wash(rt, q); unchair(rt, q); rt.staged = false; if (rt.camFn === lens) rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); rt.bounds = B; L.position.set(was[0], 0, was[1]); L.rotation.y = was[2]; L.visible = true; emit("drlulu:pal", { with: uid, q: k / 100, role: "patient" });
}
hook("hud", () => { if (J.tick) try { J.tick(); } catch (e) { J.tick = null; console.error("[drlulu] pal", e); } });

// ── asking ──
const why = () => (!live() ? "Not here." : !roam() ? "You can only do this with friends." : !ES.runs.faces ? "You need the clinic first. Mr. Gesheft has the key." : J.busy ? "Somebody's in the chair." : "");
export function start({ members, me: m, by }) {
    J.until = Date.now() + LIFE; if (by === m) { J.by = ""; J.friend = members.find(u => u !== m) || ""; H.toast(PAL.yes(name(J.friend)), "gold"); }
    else { J.by = by; J.friend = ""; H.toast(PAL.come(name(by)), "gold"); } try { ctx.pins.ping("midwood:clinic", { from: "friend" }); } catch (e) { /* no map */ }
}
let reg = false; const register = () => { if (reg || !ctx.group || !ctx.group.invitable) return; reg = ctx.group.invitable({ id: "drlulu.chair", icon: "🩺", title: "Sit in my chair", blurb: "Your friend picks a face, you make it. It washes off.", max: 2, canStart: why, start }); }; register(); on("boot", register);
ctx.drlulu.debug.pal = { J, visitorRoom, waiting, doctor, sit, start, why, inside };
