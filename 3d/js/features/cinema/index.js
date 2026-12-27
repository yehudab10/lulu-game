// ─────────────────────────────────────────────────────────────────────────
//  features/cinema — 🎬 THE DENT (roadmap 86, ci/cinema; the plan with the owner's words: 3d/docs/next/ci-cinema.md). A small old movie theater on Avenue L at the corner of
//  Coney Island Avenue: three films made in the game's own engine, on the world's clock, a room full of people with opinions, and one man who runs all of it.
//
//  data.js switch, prices, words · clock.js what's showing · film.js the film engine · screen.js the picture + the old projector · score.js the sound · films/ the pictures ·
//  house.js the room · room.js what happens in it · seat.js her seat · model.js + place.js the building on the street
//
//  ctx.cinema = { on, now() → showing(), next(), enter(), title(id), debug }
// ─────────────────────────────────────────────────────────────────────────
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { ctx, on, hook, setState } from "../../core/ctx.js";
import { holyNow } from "../storefronts/hours.js";
import { words } from "../broadway/kit.js";
import { SWITCH, ROOM, L } from "./data.js";
import * as C from "./clock.js";
import * as Room from "./room.js";
import { reel, FILMS } from "./films/index.js";
import * as After from "./after.js";
import { rung, poster } from "./star.js";
import { S } from "./state.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina"), F = { shut: null }, shut = () => (F.shut != null ? F.shut : holyNow());
export const cinemaOn = () => SWITCH.on && !dina();
const spot = () => (cinemaOn() && ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot("dent") : null);
const door = () => { const s = spot(); if (!s) return null; const d = s.door || s; const nx = s.nx || 0, nz = s.nz || 0; return { x: d.x, z: d.z, ux: s.ux != null ? s.ux : nz, uz: s.uz != null ? s.uz : -nx, nx, nz }; };          // (ux, uz = along the front: without them foot.js has no doorway to offer the ✋ across, only a point)
function enter(from = "foot") { const I = ctx.interiors[ROOM]; if (!I || dina() || shut()) return false; if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(ROOM, null); return true; } I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: ROOM, from }); return true; }
on("boot", () => {
    if (ctx.foot && ctx.foot.addSpot) { const s = { r: 2.6, door: true, room: ROOM, short: "ENTER", pos: door, label: () => (shut() ? "🔒 The Dent — closed" : L.door), act: () => { if (shut()) { const o = ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu; if (o && ctx.foot.say) ctx.foot.say(o.obj, "The marquee says: " + L.shut, 3); return; } enter(); } }; Object.defineProperty(s, "walkIn", { get: () => (cinemaOn() && !shut() ? { id: ROOM } : null) }); ctx.foot.addSpot(s); }
    if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "tool", id: "dent", order: 62, visible: () => cinemaOn() && Room.S.nights > 0, row: () => { const q = C.nextStart(); return { icon: "🎬", color: "#96202E", title: "The Dent", sub: shut() ? restWord("Closed for Shabbos") : `${reel(q.film).title} · in ${q.inS < 75 ? "a minute" : Math.round(q.inS / 60) + " min"}` }; } });
});
// ── the marquee: tonight's title in the letters they've got (one is always missing) ──
const MQ = { m: null, key: "", town: null };
const short = (s, n) => { const k = [...s].map((c, i) => (/[A-Z]/.test(c) ? i : -1)).filter(i => i > 0), i = k[(n * 7 + 3) % k.length]; return s.slice(0, i) + " " + s.slice(i + 1); };
function marquee() {
    const s = spot(); if (!s) { if (MQ.m) { MQ.m.removeFromParent(); MQ.m.geometry.dispose(); MQ.m.material.map.dispose(); MQ.m.material.dispose(); MQ.m = null; MQ.key = ""; } return; }
    if (!MQ.m) { const c = document.createElement("canvas"); c.width = 1024; c.height = 140; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; MQ.m = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 1.42), new THREE.MeshBasicMaterial({ map: t })); const h = Math.atan2(s.nx, s.nz), sx = Math.cos(h), sz = -Math.sin(h), f = 9.69; MQ.m.position.set(s.cx + s.nx * f - sx * 0.6, 4.36, s.cz + s.nz * f - sz * 0.6); MQ.m.rotation.y = h; ctx.scene.add(MQ.m); }
    const o = C.showing(), sh = shut(), key = sh ? "holy" : o.film + o.n + rung(o.film) + (S.mended | 0); if (key === MQ.key) return; MQ.key = key; const c = MQ.m.material.map.image, g = c.getContext("2d"); g.fillStyle = "#FFF6DC"; g.fillRect(0, 0, 1024, 140); g.fillStyle = "rgba(150,110,60,.35)"; for (const y of [46, 93]) g.fillRect(0, y, 1024, 2); words(g, sh ? "GONE HOME FOR SHABBOS" : (S.mended === 1 ? reel(o.film).bulbs || "MOVIE" : short(reel(o.film).bulbs || "MOVIE", o.n)), 512, 52, 900, 74, "#A3202E"); words(g, sh ? "THE FILM KEEPS" : rung(o.film) > 2 ? "WITH LULU · SHE'S ON THE POSTER" : S.mended === 1 ? "ALL THE LETTERS · THANK LULU" : "FIVE SHOWS A DAY · POPCORN FROM TODAY", 512, 115, 880, 34, "#1B1020"); MQ.m.material.map.needsUpdate = true;
}
let tm = 0; hook("hud", dt => { try { After.outside(dt || 0.016, door(), !shut()); } catch (e) { if (!After.debug.O.err) { After.debug.O.err = String(e); console.error("[cinema] outside", e); } } if ((tm -= dt || 0.016) > 0) return; tm = 1; try { marquee(); if (S.poster) poster(); } catch (e) { console.error("[cinema] marquee", e); } });
ctx.cinema = { get on() { return cinemaOn(); }, now: () => C.showing(), next: () => C.nextStart(), picture: After.picture, pictureNo: After.pictureNo, title: id => (FILMS[id] ? reel(id).title : null), enter, debug: { SWITCH, F, C, Room, After, MQ, reel, spot, door, get B() { return Room.R.rt && Room.R.rt.data.dent; }, err: () => Room.R.err, /** Hold a showing at second t of film id (jam: where it jams); null = let it run. */ at(film, t, o = {}) { C.force.s = film ? Object.assign({ film, s: C.showing().start + t, n: o.n || 0 }, o.jam != null ? { jam: o.jam } : {}) : null; }, slot(film, s, o = {}) { C.force.s = Object.assign({ film, s, n: 0 }, o); } } };
