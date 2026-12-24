// features/ilstreet/shops.js — 🚪 THE DOORS (words: shoplines.js · rooms: rooms.js · the things to do: games.js): three in Jerusalem,
// three in Tel Aviv, on the emptiest streets. Five are shopfronts set into the ground floor of the houses that already stand there
// (a frame, a lit window with something in it, an awning, a sign in both languages); one is a sign that has hung over Yaffo since the
// town was built and never had a door behind it (OPTICS · see you soon). A front is one merged mesh + its sign. Shut by Israel's
// clock and on Shabbos; a second person's favorite is still the same room.
import * as THREE from "three";
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { Parts, mats, drop } from "../jerusalem/geo.js";
import { PL, toWorld } from "../town/plan.js";
import { signTex } from "../ilhotel/outside.js";
import { SWITCH } from "./data.js";
import { SHOPS, HOME } from "./shoplines.js";
import { dress, roomsDebug } from "./rooms.js";
import { AUTO } from "./games.js";
import { SS } from "./shopsave.js";

export const SH2 = { sites: [], group: null, own: [], near: null, homeT: 0, queue: [], qT: 0 };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const hour = () => { try { return ctx.il.ilHour(); } catch (e) { return 12; } }, holy = () => { try { return !!ctx.il.shabbosIL(); } catch (e) { return false; } };
export const openNow = id => !holy() && hour() >= SHOPS[id].hours[0] && hour() < SHOPS[id].hours[1];
const clock = h => { const m = Math.round((h % 1) * 60), q = Math.floor(h); return `${((q + 11) % 12) + 1}${m ? ":" + String(m).padStart(2, "0") : ""} ${q < 12 ? "am" : "pm"}`; };

/** Where a shop stands in this town (local): { x, z, nx, nz, door: {x, z} } — a painted one: the sign the town drew. */
function siteOf(id) {
    const S = SHOPS[id]; if (S.at) return Object.assign({ id }, S.at, { door: { x: S.at.x + S.at.nx * 1.0 - S.at.nz * -1.25, z: S.at.z + S.at.nz * 1.0 + S.at.nx * -1.25 } });
    const T = ctx.town && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T, p = ((T && T.painted) || []).filter(q => q.lines.some(l => l.startsWith(S.painted))).sort((a, b) => Math.hypot(a.x - S.pick.x, a.z - S.pick.z) - Math.hypot(b.x - S.pick.x, b.z - S.pick.z))[0]; if (!p) return null;
    const rx = -p.nz, rz = p.nx; void rx; void rz; return { id, x: p.x, z: p.z, nx: p.nx, nz: p.nz, painted: true, door: { x: p.x + p.nx * 0.95 + p.nz * 2.95, z: p.z + p.nz * 0.95 - p.nx * 2.95 } };
}
/** One front: r = to the right as you look at it, n = out of the wall. */
function front(P, q, S) {
    const C = S.pal, rx = q.nz, rz = -q.nx, at = (r, n) => [q.x + r * rx + n * q.nx, q.z + r * rz + n * q.nz], b = (w, h, d, r, y, n, c, o) => { const [x, z] = at(r, n); P.box(Math.abs(rx) > 0.5 ? w : d, h, Math.abs(rx) > 0.5 ? d : w, x, y, z, c, o); };
    if (q.painted) { const [x, z] = at(-2.95, 0.12); void x; void z; b(1.3, 0.05, 0.9, -2.95, 0.04, 0.5, "#8D3B2E"); b(0.5, 0.72, 0.05, -1.95, 0.4, 0.75, "#F7F1E3"); b(0.4, 0.05, 0.05, -1.95, 0.55, 0.78, "#1F2D63"); b(0.3, 0.05, 0.05, -1.95, 0.42, 0.78, "#1F2D63"); return; }
    b(5.0, 3.62, 0.22, 0, 1.81, 0.02, C.trim); b(5.2, 0.12, 0.34, 0, 0.06, 0.1, "#6F6B65"); b(5.3, 0.16, 0.42, 0, 3.66, 0.1, C.awn);
    // the window: a lit back, a sill, what's in it; the door beside it, ajar
    b(2.9, 1.75, 0.04, 0.75, 1.55, 0.14, "#FFE7B8", { look: "glow" }); b(3.0, 0.1, 0.4, 0.75, 0.62, 0.25, "#EDE6D6"); for (const r of [-0.72, 0.75, 2.22]) b(0.08, 1.8, 0.1, r, 1.55, 0.17, "#F7F1E3"); b(3.0, 0.08, 0.1, 0.75, 2.45, 0.17, "#F7F1E3");
    b(1.25, 2.5, 0.05, -1.55, 1.25, 0.14, "#2B1D14"); b(1.0, 2.3, 0.05, -1.78, 1.2, 0.42, C.awn, { ry: 0.0 }); b(0.5, 1.1, 0.06, -1.78, 1.6, 0.43, "#CDE6EE"); b(0.06, 0.14, 0.08, -1.36, 1.15, 0.48, "#F1C232"); b(1.3, 0.04, 0.8, -1.55, 0.04, 0.65, C.fg === "#FFFFFF" ? C.trim : C.awn);
    for (let k = 0; k < 9; k++) { const [x, z] = at(-2.2 + k * 0.55, 0.75), g = new THREE.BoxGeometry(Math.abs(rx) > 0.5 ? 0.55 : 1.25, 0.05, Math.abs(rx) > 0.5 ? 1.25 : 0.55); if (Math.abs(rx) > 0.5) g.rotateX(q.nz * 0.3); else g.rotateZ(-q.nx * 0.3); g.translate(x, 2.56, z); P.add(g, k % 2 ? "#FFFDF5" : C.awn); }
    const T = { hummus: () => { for (let k = 0; k < 5; k++) { const [x, z] = at(-0.3 + k * 0.5, 0.3); const g = new THREE.CylinderGeometry(0.21, 0.16, 0.06, 16); if (Math.abs(rx) > 0.5) g.rotateX(q.nz * 1.2); else g.rotateZ(-q.nx * 1.2); g.translate(x, 0.95 + (k % 2) * 0.62, z); P.add(g, k % 2 ? "#3E7CB1" : "#E3C98F"); } }, zipper: () => { for (let k = 0; k < 4; k++) { b(0.42, 1.0, 0.14, -0.35 + k * 0.72, 1.35, 0.27, ["#1F5E8C", "#EF6C00", "#455A64", "#8D3B2E"][k]); b(0.03, 0.96, 0.16, -0.35 + k * 0.72, 1.35, 0.27, "#E8EAED"); } },
        socket: () => { for (let k = 0; k < 3; k++) { const [x, z] = at(-0.2 + k * 0.85, 0.3); P.cyl(0.12, 0.09, 0.2, x, 0.78, z, "#FFFFFF", 12); P.sphere(0.2, x, 1.05, z, "#5E9E45", { seg: 7 }); } }, buttons: () => { for (let k = 0; k < 15; k++) { const [x, z] = at(-0.45 + (k % 5) * 0.6, 0.27), g = new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16); if (Math.abs(rx) > 0.5) g.rotateX(Math.PI / 2); else g.rotateZ(Math.PI / 2); g.translate(x, 1.0 + Math.floor(k / 5) * 0.5, z); P.add(g, ["#C2185B", "#1F5E8C", "#F9A825", "#2E7D32", "#EF6C00", "#FFFFFF"][(k * 5) % 6]); } },
        plants: () => { for (let k = 0; k < 6; k++) { const [x, z] = at(-0.4 + k * 0.46, 0.28 + (k % 2) * 0.06); P.cyl(0.13, 0.1, 0.22, x, 0.78, z, ["#C1693C", "#ECEFF1", "#4FA3B8"][k % 3], 10); P.sphere(0.21, x, 1.12 + (k % 3) * 0.1, z, ["#4E8A3A", "#7CB342", "#8BC34A"][k % 3], { sy: 1.3, seg: 7 }); } for (const r of [2.9, 3.4]) { const [x, z] = at(r, 0.6); P.cyl(0.28, 0.22, 0.42, x, 0.21, z, "#C1693C", 12); P.sphere(0.5, x, 0.95, z, "#5E9E45", { sy: 1.1, seg: 8 }); } } }[q.id]; if (T) T();
}
function build(town) {
    clear(); if (!SWITCH.shops) return; const P = new Parts(), g = new THREE.Group(); g.name = "IlShops"; g.position.set(PL.ORIGIN.x, 0, PL.ORIGIN.z); g.rotation.y = PL.ROT;
    for (const [id, S] of Object.entries(SHOPS)) {
        if (S.town !== town) continue; const q = siteOf(id); if (!q) { console.warn("[ilstreet] no wall for", id); continue; } SH2.sites.push(q); front(P, q, S); const w = toWorld(q.door.x, q.door.z, {}); q.w = { x: w.x, z: w.z };
        if (!q.painted) { const t = signTex([S.he, S.en], 4.7, 0.62, { bg: S.pal.sign, fg: [S.pal.fg], font: 96, sizes: [1, 0.62] }), m = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 0.62), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.12 })); m.position.set(q.x + q.nx * 0.18, 3.22, q.z + q.nz * 0.18); m.rotation.y = Math.atan2(q.nx, q.nz); m.name = "IlShop_sign"; g.add(m); SH2.own.push(t, m.material); q.sign = m; }
    }
    P.build(g, mats(), { cell: 60 }); ctx.scene.add(g); g.updateMatrixWorld(true); SH2.group = g;
}
function clear() { if (SH2.group) drop(SH2.group); for (const o of SH2.own) o.dispose(); SH2.own = []; SH2.group = null; SH2.sites = []; SH2.near = null; }
on("town:enter", e => { if (e && (e.town === "jerusalem" || e.town === "telaviv")) build(e.town); if (e && e.town === "midwood" && SS.home.length) SH2.homeT = 9; });
on("town:leave", clear);

// ── ✋ the nearest door, and what the street sees when it's shut ──
function near() {
    if (!SH2.sites.length || dina() || ctx.state !== "footRun" || !ctx.foot || !ctx.foot.pos || (ctx.law && (ctx.law.chasing || ctx.law.fugitive))) return null; const p = ctx.foot.pos; let best = null, bd = 9; for (const q of SH2.sites) { const e = Math.hypot(p.x - q.w.x, p.z - q.w.z); if (e < bd) { bd = e; best = q; } } SH2.near = best; return best;
}
export function enter(id) {
    const I = ctx.interiors && ctx.interiors.ilShop; if (!I || !SHOPS[id]) return false; dress(id); ctx.foot && ctx.foot.active && emit("stat", { id: "footInteriors", n: 1 }); emit("ilstreet:door", { id }); if (ctx.earn && ctx.earn.first) try { ctx.earn.first("ilshop:" + id, "A new door in Israel"); } catch (e) { /* no firsts */ } const q = SH2.sites.find(x => x.id === id);
    return I.enter({ from: "foot", door: "ilShop", exit() {          // (out of the same door, a step onto its pavement, facing the street)
        setState("footRun", { resume: "interior" }); const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; if (!F || !q || !q.w) return; const w = toWorld(q.door.x + q.nx * 0.5, q.door.z + q.nz * 0.5, {}), o = toWorld(q.door.x + q.nx * 2, q.door.z + q.nz * 2, {}), h = Math.atan2(o.x - w.x, o.z - w.z);
        F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(0, 0, 0); if (F.lulu) { F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = h; } if (ctx.foot.faceClear) ctx.foot.faceClear(F.pos, h + 1.1);
    } });
}
const spot = {
    r: 1.9, short: "GO IN", pos() { const q = near(); return q ? q.w : null; },
    label: () => { const q = SH2.near; if (!q) return ""; const S = SHOPS[q.id], n = S.en.split(" · ")[0]; return openNow(q.id) ? `GO INTO ${n}` : holy() ? `${n} · SHABBAT SHALOM` : `${n} · opens ${clock(S.hours[0])}`; },
    act: () => { const q = SH2.near; if (!q) return; if (openNow(q.id)) enter(q.id); else if (ctx.foot.say) ctx.foot.say(ctx.foot.obj, holy() ? "Shut. Everybody's at somebody's table." : `Shut. ${clock(SHOPS[q.id].hours[0])}. Okay.`, 2.6); },
};
on("boot", () => {
    if (!SWITCH.shops) return; if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); if (!ctx.pins || !ctx.pins.add) return;
    const good = { hummus: "🥣 wipe the plate clean → 🍽️ Fed", zipper: "🧥 three zippers to save → 😎 Charm", optics: "👓 an eye test with opinions → 🕶️ Low profile", socket: "🔌 keep the table with the socket → ☕ Coffee", buttons: "🔘 find the missing button → 😎 Charm", plants: "🪴 water four personalities → 😎 Charm" };
    for (const [id, S] of Object.entries(SHOPS)) { const p = "ilshop:" + id; if (ctx.pins.get(p)) continue; const at = S.at ? [S.at.x + S.at.nx * 2, S.at.z + S.at.nz * 2] : [S.pick.x + (S.pick.x > 0 ? -2 : 2), S.pick.z]; ctx.pins.add({ id: p, name: S.en.split(" · ")[0].replace(/\w\S*/g, w => w[0] + w.slice(1).toLowerCase()), icon: S.icon, cat: "shops", town: S.town, local: at, essential: true, hidden: () => !(ctx.town && ctx.town.active && ctx.town.id === S.town) || dina() }); if (ctx.pins.good) ctx.pins.good(p, good[id]); }
});
// ── 🎁 what came home with her: the person who gets it says so ──
hook("hud", dt => {
    dt = dt || 1 / 60; for (const q of SH2.sites) if (q.sign) q.sign.material.emissiveIntensity = 0.12 + ((ctx.atmos && +ctx.atmos.night) || 0) * (openNow(q.id) ? 0.6 : 0.1);
    if (SH2.homeT > 0 && (SH2.homeT -= dt) <= 0) { for (const id of SS.home.splice(0)) { SS.given[id] = 1; SH2.queue.push(HOME[id]); } saveSoon(); SH2.qT = 0; }
    if (SH2.queue.length && !ctx.dialogOpen && (SH2.qT -= dt) <= 0) { SH2.qT = 5; const m = SH2.queue.shift(); try { ctx.phone.text(Object.assign({ need: true, dur: 5, thread: "ilhome" }, m)); } catch (e) { /* no phone */ } emit("ilstreet:home", { from: m.from }); }
});
export const shopsDebug = { SH2, SS, SHOPS, enter, spot, openNow, build, AUTO, rooms: roomsDebug };
