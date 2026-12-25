// features/oneinch/friends.js — 👯 ONE KEEPS WATCH AT THE WINDOW (DARK.md › Friends can JOIN). She asks from inside the house (ctx.group.invitable); a friend who said yes stands by the
// big window that doesn't close. In it: him, asleep or not quite. When he turns over she whistles, and he thinks it's a bird. A whistle for nothing is a bird too many.
//   hers:   d.x.oi = [the door, how close he is to noticing 0…100, 0 asleep · 1 up · 2 he has seen her, what stands where: "l0:10,k8:-7" (room, thing, tenths of an inch)]
//   theirs: d.x.ow = [her uid, whistles so far]              No relay change; the watcher's own story isn't touched, and nobody is paid.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { board } from "../works/parts.js";
import { FRI, THINGS } from "./data.js";
import { S, live, onFoot, herSay, VIEW, INCH } from "./state.js";
import { I } from "./inside.js";
import { at } from "./street.js";

export const G = { watch: null, n: 0, sent: "", t: 0, got: new Map(), w: null, st: "", cool: 0, asked: false };
const party = () => { try { return !!(ctx.party && ctx.party.active); } catch (e) { return false; } };
const peer = uid => { const p = ctx.party.peer(uid); return p && p.x && ctx.party.fresh(p, 8000) ? p.x : null; };
const RM = { living: "l", kitchen: "k", dining: "d", kids: "i" }, MR = Object.fromEntries(Object.entries(RM).map(([a, b]) => [b, a])), TH = Object.keys(THINGS);
/** Every inch in the house as one short text, and back. */
export const pack = at_ => Object.entries(at_).map(([k, n]) => { const [r, t] = k.split(":"); return RM[r] && TH.includes(t) && Math.round(n * 10) ? `${RM[r]}${TH.indexOf(t)}:${Math.round(n * 10)}` : ""; }).filter(Boolean).slice(0, 14).join(",");
export const unpack = s => { const o = {}; if (typeof s !== "string" || s.length > 120) return o; for (const q of s.split(",")) { const m = /^([lkdi])(\d{1,2}):(-?\d{1,2})$/.exec(q); if (m && TH[+m[2]] && Math.abs(+m[3]) <= 40) o[`${MR[m[1]]}:${TH[+m[2]]}`] = +m[3] / 10; } return o; };
export const decode = a => (Array.isArray(a) && a.length === 4 && typeof a[0] === "string" && /^midwood:-?\d{1,4}:-?\d{1,4}$/.test(a[0]) && Number.isInteger(a[1]) && a[1] >= 0 && a[1] <= 100 && [0, 1, 2].includes(a[2]) ? { id: a[0], m: a[1] / 100, st: a[2], at: unpack(a[3]) } : null);
const visit = () => { const rt = current(), V = rt && rt.data.V; return rt && rt.ready && !rt.disposed && V && V.home && V.home.key === S.id && V.home.oneinch && V.mode !== "guest" ? { rt, V } : null; };
/** The house is about to be built: is a friend in there already? Then everything stands where SHE left it. */
hook("homesVisit", V => { VIEW.uid = null; VIEW.at = null; if (!party() || !live() || !V.home || V.home.key !== S.id) return; for (const uid of ctx.party.members()) { if (uid === ctx.party.uid) continue; const o = decode((peer(uid) || {}).oi); if (o && o.id === S.id) { VIEW.uid = uid; VIEW.at = o.at; return; } } });
on("interior:leave", e => { if (e && e.id === "home") { VIEW.uid = null; VIEW.at = null; } });
/** …and it goes on moving while I watch. */
function follow() { const o = decode((peer(VIEW.uid) || {}).oi); if (!o || o.id !== S.id) return; VIEW.at = o.at; for (const q of I.P) { const n = o.at[q.key] || 0; if (Math.abs(n - q.n) < 0.05) continue; const d = (n - q.n) * INCH; q.n = n; q.p.o.position[q.ax] += d; q.p[q.ax] += d; q.col[q.ax + "0"] += d; q.col[q.ax + "1"] += d; } }
const canStart = () => (!live() ? "Not today." : !visit() || S.end ? "Ask from inside his house. Quietly." : "");
on("boot", () => { try { ctx.group.invitable({ id: "oneinch.watch", icon: "🪟", title: "Keep watch at the window", blurb: "A friend's in there moving a couch one inch. If he turns over, whistle.", max: 2, canStart, start({ me, by }) { if (me === by || !live()) return; G.watch = { uid: by, name: ctx.party.displayName(by) || "Your friend", since: performance.now(), met: 0 }; G.n = 0; herSay(FRI.go.replace("{who}", G.watch.name), 4); } }); } catch (e) { /* no friends */ } });

/** How he hears it: a bird, if there was a reason for one. → did it help */
export function bird(v) {
    const r = v.V.res.find(q => q.kind === "dad"); if (!r) return false; [1760, 2093, 1568].forEach((f, i) => tone(f, 0.13, "sine", 0.05, f * 1.12, i * 0.15)); if (r.state === "alarm" || r.state === "calling") return false;
    if (r.meter > 0.2) { r.meter = Math.max(0, r.meter - 0.5); if (r.state === "suspicious" && r.meter <= 0.05) r.state = "routine"; v.rt.bubble(FRI.bird[G.n % FRI.bird.length], r.p.obj, 2.2); return true; } r.meter = Math.min(0.85, r.meter + 0.22); v.rt.bubble(FRI.birds, r.p.obj, 2.2); return false;
}
export function whistle() { if (!G.watch || G.cool > 0) return false; G.cool = 1.6; G.n++; G.t = 0; [1760, 2093, 1568].forEach((f, i) => tone(f, 0.13, "sine", 0.08, f * 1.12, i * 0.15)); if (ctx.foot && ctx.foot.person) ctx.foot.person.act("whisper"); herSay(FRI.whistle, 1.4); return true; }
const recOf = id => { try { return ctx.realestate.home(id); } catch (e) { return null; } }, theirs = () => (G.watch ? decode((peer(G.watch.uid) || {}).oi) : null);
/** The window, from outside: him in it. */
const WIN = { x: -2.1, z: 0.3 };
function draw(st) { return (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#F7C774"); s.addColorStop(1, "#C98A3E"); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = "#4A2E1E"; g.fillRect(w * 0.08, h * 0.66, w * 0.84, h * 0.2); g.fillRect(w * 0.06, h * 0.52, w * 0.1, h * 0.36); g.fillRect(w * 0.84, h * 0.52, w * 0.1, h * 0.36); g.fillStyle = "#1E1410"; const head = (x, y) => { g.beginPath(); g.arc(w * x, h * y, h * 0.1, 0, 7); g.fill(); }; if (st === 0) { head(0.22, 0.58); g.fillRect(w * 0.28, h * 0.55, w * 0.5, h * 0.13); } else if (st === 1) { head(0.3, 0.42); g.beginPath(); g.moveTo(w * 0.28, h * 0.5); g.lineTo(w * 0.42, h * 0.52); g.lineTo(w * 0.8, h * 0.68); g.lineTo(w * 0.3, h * 0.68); g.fill(); } else { head(0.45, 0.26); g.fillRect(w * 0.37, h * 0.36, w * 0.16, h * 0.44); } g.fillStyle = "#3A2A22"; g.fillRect(w / 2 - 4, 0, 8, h); g.fillRect(0, h * 0.42, w, 6); g.lineWidth = 14; g.strokeStyle = "#F3EBDD"; g.strokeRect(0, 0, w, h); g.font = `800 ${h * 0.16}px Fredoka, Arial`; g.textAlign = "center"; g.fillStyle = st ? "#B71C1C" : "#3949AB"; g.fillText(["z z z", "?", "!"][st], w * 0.8, h * 0.24); }; }
function window_(r, st) { const k = r ? r.id + st + Math.round(r.ap.x) : ""; if (k === G.st) return; G.st = k; if (G.w) { G.w.removeFromParent(); G.w.geometry.dispose(); G.w.material.map.dispose(); G.w.material.dispose(); G.w = null; } if (!r) return; const B = G.w = board(1.6, 1.18, 320, draw(st)), q = at(r, WIN.x, WIN.z); B.position.set(q.x, 1.5, q.z); B.rotation.y = Math.atan2(r.nx, r.nz); B.material.emissiveIntensity = 0.65; B.name = "HisWindow"; ctx.scene.add(B); }
const spot = { r: 3.4, first: true, short: "WHISTLE", pos: () => { const o = theirs(), r = o && onFoot() && recOf(o.id); if (!r || !r.ap || G.cool > 0) return null; const q = at(r, WIN.x, WIN.z + 1.3), p = ctx.foot.pos; return Math.hypot(p.x - q.x, p.z - q.z) < 3.4 ? q : null; }, label: () => { const o = theirs(); return !o ? null : o.st === 2 ? "😱 HE SEES HER!" : o.m > 0.2 ? "🐦 HE'S TURNING OVER · WHISTLE" : "🪟 HE'S ASLEEP"; }, act: () => { whistle(); } };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
function done(line) { G.watch = null; window_(null, 0); if (line) herSay(line, 3.4); }

hook("hud", dt => {
    dt = dt || 0.03; G.cool -= dt; if ((G.t -= dt) > 0) return; G.t = 0.2; if (!party()) { if (G.watch) done(""); G.sent = ""; G.got.clear(); return; }
    const v = live() ? visit() : null, r = v && v.V.res.find(q => q.kind === "dad"), a = v && r && !VIEW.uid ? [S.id, Math.round(Math.max(0, Math.min(1, r.meter)) * 100), v.V.spotted ? 2 : r.sleep ? 0 : 1, pack(S.at)] : null, b = G.watch ? [G.watch.uid, G.n] : null, k = JSON.stringify([a, b]); if (k !== G.sent) { G.sent = k; try { ctx.party.setX("oi", a); ctx.party.setX("ow", b); } catch (e) { /* not connected */ } }
    if (VIEW.uid && v) follow(); else if (v) for (const uid of ctx.party.members()) { if (uid === ctx.party.uid) continue; const w = (peer(uid) || {}).ow; if (!Array.isArray(w) || w[0] !== ctx.party.uid || !Number.isInteger(w[1])) continue; const was = G.got.get(uid); G.got.set(uid, w[1]); if (was != null && w[1] > was) bird(v); else if (was == null) v.rt.bubble(FRI.there.replace("{who}", ctx.party.displayName(uid) || "Somebody"), v.rt.lulu.obj, 3); } else G.got.clear();
    if (!G.watch) return; const o = theirs(); if (!o) { if (G.watch.met && performance.now() - G.watch.met > 5000) done(FRI.out); else if (!G.watch.met && performance.now() - G.watch.since > 60000) done(""); return; }
    G.watch.met = performance.now(); const h = onFoot() ? recOf(o.id) : null; window_(h && h.ap ? h : null, o.st === 2 ? 2 : o.m > 0.2 ? 1 : o.st === 1 ? 2 : 0);
}); void noise; void THREE;
