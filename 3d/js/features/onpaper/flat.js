// features/onpaper/flat.js — 🗝️ HER FLAT in the Almost Tower (ci/il-sea): on the sixth floor, where the bird was. Her own bed in Tel Aviv through
// features/ilhotel's ONE stays engine (telaviv's `beds` row, owner "onpaper"): free, Rested, her next run abroad starts here. What she let
// pass on the site is in the walls: the door leans, the switch is in the shower, a ball goes home by itself.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { defineInterior } from "../interiors/engine.js";
import { kit } from "../abroad/kit.js";
import * as ST from "../ilhotel/stays.js";
import { choose } from "../../core/dialog.js";
import { FLAT, ASK, BUYER } from "./data.js";
import { S, G, live, pick, moveIn, ACTS, MORE, say, dentist } from "./index.js";
import * as SITE from "./site.js";

const R = { X0: -4.4, X1: 4.4, Z0: -3.2, Z1: 3.2, H: 2.85 }, ROOM = "onpaperFlat";
const place = () => ST.PL_.byId["telaviv:onpaper"] || null;
if (ctx.ilhotel && ctx.ilhotel.own) ctx.ilhotel.own("onpaper", { room: ROOM, on: () => live() && !!S.home, info: { name: FLAT.name, he: FLAT.he, emoji: FLAT.emoji, good: FLAT.good } });

defineInterior({
    id: ROOM, name: FLAT.name, short: "your flat", emoji: "🗝️", title: "THE ALMOST TOWER · 6", tagline: "", model: "homesKit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#A9D8EE",
    ceil: R.H, cam: { dist: 5.2, height: 2.9, lookY: 1.0, clampX: 3, open: { z1: 3 } }, walkSpeed: 2.6, noWalkOut: true, sharedLife: false,
    bounds: { x0: R.X0 + 0.4, x1: R.X1 - 0.4, z0: R.Z0 + 0.4, z1: R.Z1 - 0.4 }, build, tick,
});
function seaView(night) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 288; const g = c.getContext("2d"), s = g.createLinearGradient(0, 0, 0, 200); (night ? ["#0B1440", "#2A3C78"] : ["#5DB7E8", "#E9F6FA"]).forEach((q, i) => s.addColorStop(i, q)); g.fillStyle = s; g.fillRect(0, 0, 512, 288);
    g.fillStyle = night ? "#16305A" : "#2C8FB8"; g.fillRect(376, 150, 60, 50); g.fillStyle = night ? "#FFE9A8" : "#FFFFFF"; g.fillRect(396, 158, 12, 2);          // (the sea: this wide. If you lean)
    let u = 5; const r = () => (u = (u * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 12; i++) { const x = i * 46 - 20, h = 70 + r() * 90; if (x > 340 && x < 420) continue; g.fillStyle = night ? "#28345E" : ["#F6F4EE", "#EDEAE0", "#F4EFE3"][i % 3]; g.fillRect(x, 288 - h, 52, h); for (let y = 288 - h + 10; y < 280; y += 20) for (let k = 0; k < 3; k++) { g.fillStyle = night ? (r() < 0.45 ? "#FFD77A" : "#1A2348") : "#8FBCCB"; g.fillRect(x + 6 + k * 15, y, 9, 11); } g.fillStyle = "#B0BEC5"; g.fillRect(x + 8, 288 - h - 8, 16, 8); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function build(rt) {
    const d = rt.data, K = kit(rt), set = rt.set, { X0, X1, Z0, Z1, H } = R, home = S.home || { flaws: 0 }, bad = home.flaws | 0, night = ((ctx.atmos && ctx.atmos.night) || 0) > 0.5, B = (w, h, dd, x, y, z, c, ry = 0) => K.box(w, h, dd, c, x, y, z, ry);
    d.P = rt.opts.place || place(); rt.root.visible = false; rt.cols.length = 0; set.hemi.color.set("#FFFFFF"); set.hemi.groundColor.set("#A79C8C"); set.hemi.intensity = night ? 1.15 : 1.7; rt.pointLight("flat", "#FFE0B0", 3, 11, 1.3, true);
    // floor tiles, white walls, the balcony's glass door (x 0.4 … 3.2)
    B(X1 - X0, 0.08, Z1 - Z0, 0, -0.04, 0, "#E8E2D6"); for (let x = X0 + 0.6; x < X1; x += 1.1) for (let z = Z0 + 0.6; z < Z1; z += 1.1) if ((Math.round((x - X0) / 1.1) + Math.round((z - Z0) / 1.1)) % 2) B(1.08, 0.012, 1.08, x, 0.006, z, "#DCD4C4");
    B(4.8, H, 0.2, X0 + 2.4, H / 2, Z0 - 0.1, "#FBFAF6"); B(1.2, H, 0.2, X1 - 0.6, H / 2, Z0 - 0.1, "#FBFAF6"); B(2.8, 0.45, 0.2, 1.8, H - 0.22, Z0 - 0.1, "#FBFAF6"); B(0.2, H, Z1 - Z0, X0 - 0.1, H / 2, 0, "#F6F3EC"); B(0.2, H, Z1 - Z0, X1 + 0.1, H / 2, 0, "#F6F3EC"); B(X1 - X0, 0.35, 0.2, 0, 0.17, Z1 + 0.1, "#F6F3EC"); B(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.4, 0, H + 0.1, 0, "#FFFFFF");
    const vm = rt.own(new THREE.MeshBasicMaterial({ map: rt.own(seaView(night)) })), v = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(5.4, 3.0)), vm); v.position.set(1.8, 1.35, Z0 - 1.6); rt.add(v);
    B(2.8, 0.05, 1.3, 1.8, 0.0, Z0 - 0.7, "#E0D8C8"); B(2.9, 0.06, 0.06, 1.8, 0.98, Z0 - 1.3, "#FF6FB5"); for (let i = 0; i < 9; i++) B(0.04, 0.95, 0.04, 0.45 + i * 0.34, 0.49, Z0 - 1.3, "#FFFFFF"); for (const x of [0.42, 1.8, 3.18]) B(0.07, 2.4, 0.08, x, 1.2, Z0 - 0.04, "#CFD8DC");
    // her bed, a shelf, a crate for a table; the kitchen corner; the plastic is still on the sofa
    B(1.7, 0.4, 2.2, -3.1, 0.2, -1.9, "#8D6E63"); B(1.62, 0.2, 2.1, -3.1, 0.5, -1.9, "#FFFFFF"); B(1.66, 0.12, 1.4, -3.1, 0.6, -1.5, "#FF80AB"); B(0.62, 0.16, 0.4, -3.45, 0.68, -2.7, "#FFFFFF"); B(0.62, 0.16, 0.4, -2.75, 0.68, -2.7, "#FFF3F8"); B(1.75, 0.95, 0.1, -3.1, 0.6, Z0 + 0.06, "#6D4C41"); K.col("bed", X0, -2.2, Z0, -0.75);
    B(0.55, 0.45, 0.45, -1.8, 0.23, -2.75, "#C9A27A"); K.cyl(0.09, 0.3, "#FFECB3", -1.8, 0.62, -2.75); K.col("crate", -2.1, -1.5, Z0, -2.5);
    B(0.62, 0.88, 2.6, X1 - 0.3, 0.44, 0.4, "#ECEFF1"); B(0.66, 0.06, 2.7, X1 - 0.31, 0.91, 0.4, "#B08968"); B(0.36, 0.7, 2.4, X1 - 0.18, 1.95, 0.4, "#80CBC4"); B(0.4, 0.04, 0.5, X1 - 0.32, 0.94, -0.2, "#90A4AE"); K.cyl(0.025, 0.3, "#B0BEC5", X1 - 0.18, 1.08, -0.2, 6); B(0.2, 0.03, 0.03, X1 - 0.27, 1.23, -0.2, "#B0BEC5"); B(0.66, 1.75, 0.66, X1 - 0.34, 0.87, 2.2, "#FFFFFF"); B(0.02, 0.3, 0.2, X1 - 0.68, 1.3, 2.1, "#FFD54F"); K.col("kitchen", X1 - 0.68, X1, -0.95, 2.55);
    B(1.9, 0.42, 0.85, 0.2, 0.22, 0.4, "#B3E5FC"); B(1.9, 0.5, 0.2, 0.2, 0.62, 0.78, "#B3E5FC"); for (const s of [-0.95, 0.95]) B(0.18, 0.3, 0.85, 0.2 + s, 0.52, 0.4, "#9ED7F2"); K.col("sofa", -0.85, 1.25, -0.05, 0.9);
    B(2.6, 0.015, 1.7, 0.2, 0.014, -1.0, "#F48FB1"); B(0.7, 0.5, 0.05, -4.32, 1.6, 1.0, "#5D4037", Math.PI / 2); B(0.6, 0.4, 0.06, -4.31, 1.6, 1.0, "#4FC3F7", Math.PI / 2);          // (on the wall: the poster, framed)
    for (const [x, h] of [[3.7, 0.9], [-1.0, 0.7]]) { K.cyl(0.18, 0.3, "#D7826A", x, 0.15, Z0 + 0.4); for (let i = 0; i < 5; i++) B(0.09, h, 0.05, x + Math.cos(i * 1.3) * 0.11, 0.3 + h / 2, Z0 + 0.4 + Math.sin(i * 1.3) * 0.11, i % 2 ? "#4E8F3A" : "#66A84C", i); }
    // the shower's corner and the front door: straight, unless
    B(1.1, 2.2, 0.06, -3.8, 1.1, 1.9, "#CFE8EF"); B(0.9, 0.08, 1.1, -3.9, 0.05, 2.5, "#FFFFFF"); if (bad >= 2) { B(0.12, 0.18, 0.04, -3.8, 1.35, 1.95, "#FFFDE7"); B(0.04, 0.07, 0.05, -3.8, 1.37, 1.96, "#E53935"); } K.col("shower", X0, -3.25, 1.75, Z1);
    const dr = B(0.95, 2.1, 0.08, -1.6, 1.05, Z1 + 0.02, "#FF6FB5"); if (bad >= 1) { dr.rotation.z = 0.07; dr.updateMatrix(); } dr.visible = false;
    if (bad >= 3) { d.ball = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.13, 12, 9)), rt.own(new THREE.MeshStandardMaterial({ color: "#FF7043", roughness: 0.5 }))); d.ball.position.set(-1.2, 0.13, 1.6); rt.add(d.ball); }
    K.bake(); d.wakeAt = { x: -1.75, z: -1.2, ry: 0 };
    const wake = !!rt.opts.wake; if (wake) { d.morning = true; rt.lulu.obj.position.set(d.wakeAt.x, 0, d.wakeAt.z); rt.lulu.obj.rotation.y = 0; } else { rt.lulu.obj.position.set(-1.6, 0, Z1 - 0.8); rt.lulu.obj.rotation.y = Math.PI * 0.9; }
    rt.hot({ id: "opBed", x: -1.8, z: -1.5, r: 1.1, label: () => (d.morning ? "🛏️ Make the bed" : "😴 Sleep in your own bed"), action: sleep });
    rt.hot({ id: "opView", x: 1.8, z: Z0 + 0.8, r: 1.1, label: "🌊 Lean for the sea", action: r => { d.lean = 2.6; r.bubble(pick(FLAT.view), r.lulu.obj, 3.4); } });
    rt.hot({ id: "opWall", x: -3.0, z: 0.6, r: 1.0, label: bad ? "🤨 Have a look at that" : "✊ Knock on the wall", action: r => r.bubble(bad ? FLAT.flaws[(d.w = (d.w || 0) + 1) % Math.min(3, bad)] : FLAT.none[0], r.lulu.obj, 3.6) });
    rt.hot({ id: "opDoor", x: -1.6, z: Z1 - 0.35, r: 0.9, label: "🚪 Go down", action: r => r.leave() });
    rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(wake ? FLAT.morning : FLAT.arrive), rt.lulu.obj, 3); } });
    emit("onpaper:flat", { wake });
}
function tick(rt, dt) { const d = rt.data; if (d.ball) { d.bt = (d.bt || 0) + dt; const u = (d.bt % 16) / 16, k = u < 0.5 ? Math.min(1, u * 4) : 1 - Math.min(1, (u - 0.5) * 4); d.ball.position.x = -1.2 + k * k * 4.2; d.ball.rotation.z = -d.ball.position.x / 0.13; } if (d.lean > 0) { d.lean -= dt; rt.lulu.obj.rotation.z = -0.38 * Math.sin(Math.min(1, d.lean / 0.5, (2.6 - d.lean) / 0.5) * Math.PI / 2); if (d.lean <= 0) rt.lulu.obj.rotation.z = 0; } }
async function sleep(rt) {
    const d = rt.data, P = d.P || place(); if (d.morning) return rt.bubble("Up. The sixth-floor kind of up.", rt.lulu.obj, 2.4); if (!P) return; rt.busy = true;
    try {
        if (!ST.stayAt(P)) { if (ST.stays.current()) { const i = await choose("Lulu", `There's a bed waiting at ${(ST.stayPlace() || {}).name || "a hotel"}. Or this one. MINE.`, ["Sleep here", "Never mind"], { emoji: "🗝️" }); if (i !== 0 || rt.disposed) return; ST.endStay("flat"); } if (!ST.book(P, "room", { price: 0, why: "onpaper" }).ok) return; }
        rt.bubble(pick(FLAT.sleep), rt.lulu.obj, 2.4); await rt.wait(1.4); if (rt.disposed) return; try { if (ctx.atmos && ctx.atmos.sleepTill) ctx.atmos.sleepTill(7.6); } catch (e) { /* */ }
        dissolve(() => { rt.lulu.obj.position.set(d.wakeAt.x, 0, d.wakeAt.z); rt.lulu.obj.rotation.y = 0; rt.updateCamera(0, true); }, { ms: 900 }); d.morning = true; ST.slept(P); rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(FLAT.morning), rt.lulu.obj, 3); } });
    } finally { rt.busy = false; }
}
/** In at the building's door (the first time she says so: it's hers now). */
export async function goIn() {
    if (!S.home) { const p = S.p; if (!p || !p.done || !p.mine) return false; const i = await choose("Lulu", "I could sell it. Or I could go UP. If I sleep there, it's mine, and I'm not selling my own bed.", ["🗝️ Move in", `🦷 ${BUYER.who.split(",")[0]} is waiting`, ASK.no], { emoji: "🗝️" }); if (i === 1) return dentist(); if (i !== 0) return false; moveIn(); SITE.drop(); SITE.build(null, S.home); if (ctx.ilhotel && ctx.ilhotel.debug && ctx.town.def) ctx.ilhotel.debug.build(ctx.town.def); }
    const P = place() || (ctx.ilhotel && ctx.ilhotel.places("telaviv"), place()), I = ctx.interiors[ROOM]; if (!P || !I) return false;
    return I.enter({ from: "foot", place: P, exit: ST.toStreet(P) });
}
MORE.push(L => { const p = S.p; if (!S.home && !(p && p.done && p.mine)) return null; const [x, z] = SITE.AT.door; return { k: "door", x, z: z + 1.0, r: 2 }; });
ACTS.door = { label: () => (S.home ? "🗝️ UP TO MY FLAT" : "🗝️ MY KEYS"), act: () => { if (G.busy) return; G.busy = true; Promise.resolve(goIn()).catch(e => console.error("[onpaper] door", e)).finally(() => { G.busy = false; }); } };
on("town:enter", () => { const I = ctx.interiors[ROOM]; if (S.home && I && I.warm && ctx.town.id === "telaviv") { /* (warmed by ilhotel's own way in) */ } });
void say;
export const flatDebug = { ROOM, place, goIn };
