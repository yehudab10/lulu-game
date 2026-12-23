// features/dinner — 🍽️ WHAT THERE IS (מה שיש): the restaurant to sit down in, in Jerusalem (Ben Yehuda, ci/polish-away, roadmap 92). Here:
// its front on the street (stone arches, lamps, a vine, a sign), the ✋ door, the pin. Inside + the dinner: room.js · the food on the tables:
// food.js · every word and price: data.js. Shut on Shabbos + Yom Tov by Israel's clock (somebody's grandmother cooks here), open otherwise at
// any hour. Events: dinner:done { dish, table, clean, washed, tip, smile }; stat dinnersOut. `?dinner=0` turns it off.
import * as THREE from "three";
import { ctx, on, hook, setState } from "../../core/ctx.js";
import { toWorld } from "../town/plan.js";
import { addPiece, solid } from "../jerusalem/index.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { signTex } from "../ilhotel/outside.js";
import { Patches } from "../town/spill.js";
import { ROOM, NAME, HE, FRONT as F, L } from "./data.js";
import { D, S, archWall, today, dinner, TABLES } from "./room.js";

const OFF = typeof location !== "undefined" && new URLSearchParams(location.search).get("dinner") === "0";
const pick = a => a[Math.floor(Math.random() * a.length)];
const W = { door: null, glow: null };
/** Shabbos in Jerusalem, or Yom Tov. */
export function shut() { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return D.force.shut != null ? D.force.shut : !!(ctx.il && ctx.il.shabbosIL()) || !!(d && d.yomtov); }

function buildFront(group) {
    const g = new THREE.Group(), P = new Parts(), G = new Parts(), own = []; g.position.set(F.x, 0, F.z); g.rotation.y = F.ry; group.add(g);
    const put = (geo, x, y, z, hex) => { geo.translate(x, y, z); P.add(geo, hex); }, glow = (w, h, x, y, z, c) => G.box(w, h, 0.04, x, y, z, c);
    // the wall: three arches cut out of one slab of stone, its sides, a cornice, a step
    put(archWall(F.w, F.h, [[0, 0, 0.95, 2.05], [-3.1, 0.85, 1.05, 2.05], [3.1, 0.85, 1.05, 2.05]], 0.5), 0, 0, -0.5, "#E9DCC0");
    for (const s of [-1, 1]) P.box(0.3, F.h, F.d, s * (F.w / 2 - 0.15), F.h / 2, -F.d / 2, "#DCCBA8");
    P.box(F.w + 0.3, 0.22, F.d + 0.2, 0, F.h + 0.02, -F.d / 2 + 0.05, "#F3EBDD"); P.box(F.w, 0.5, 0.1, 0, 0.25, 0.03, "#CDBB95"); P.box(2.4, 0.1, 0.5, 0, 0.05, 0.2, "#D8C6A2");
    for (const [x, r, y] of [[0, 0.95, 2.05], [-3.1, 1.05, 2.05], [3.1, 1.05, 2.05]]) P.arch(x, 0, 0, r + 0.12, y, 0.16, 0.24, "#F7EFDD", 11);
    for (const x of [-3.1, 3.1]) { P.box(2.5, 0.12, 0.5, x, 0.82, 0.02, "#F3EBDD"); P.box(0.07, 2.2, 0.06, x, 1.95, -0.32, "#1A6E78"); P.box(2.1, 0.07, 0.06, x, 2.05, -0.32, "#1A6E78"); glow(2.2, 2.4, x, 2.0, -0.42, "#F7C774"); 
        // (people at the tables behind the glass, a lamp over them)
        for (const [u, c] of [[-0.55, "#6B4A34"], [0.5, "#54372A"]]) { P.sphere(0.17, x + u, 1.62, -0.36, c, { sy: 1.1 }); P.box(0.5, 0.5, 0.05, x + u, 1.2, -0.37, c); } P.box(1.5, 0.05, 0.06, x, 1.12, -0.33, "#4E3420"); P.cone(0.22, 0.2, x, 2.55, -0.33, "#8A4F26", 10); }
    // the doors: teal, one leaf open on the light
    glow(1.9, 2.95, 0, 1.5, -0.44, "#FFDC9A"); P.box(0.9, 2.05, 0.07, -0.49, 1.03, -0.3, "#1A6E78"); for (const y of [0.55, 1.45]) P.box(0.62, 0.7, 0.03, -0.49, y, -0.25, "#2F8D97"); P.box(0.07, 2.05, 0.85, 0.93, 1.03, 0.1, "#1A6E78"); P.sphere(0.05, -0.12, 1.05, -0.22, "#C9A227"); P.box(1.95, 0.1, 0.12, 0, 2.1, -0.28, "#17606A");
    // two lamps, a bougainvillea that has taken over the left side, a pot of olives, the board: MENU: NO
    for (const x of [-1.55, 1.55]) { P.box(0.05, 0.05, 0.35, x, 2.72, 0.16, "#3A2E25"); P.box(0.24, 0.05, 0.24, x, 2.64, 0.32, "#3A2E25"); G.box(0.17, 0.3, 0.17, x, 2.45, 0.32, "#FFD98A"); P.box(0.22, 0.04, 0.22, x, 2.28, 0.32, "#3A2E25"); }
    for (let i = 0; i < 30; i++) { const u = i / 29, a = i * 2.4; P.sphere(0.2 + (i % 4) * 0.05, -F.w / 2 + 0.35 + Math.max(0, u - 0.55) * 7.2 + Math.cos(a) * 0.22, 0.6 + Math.min(1, u * 1.7) * 3.2 + Math.sin(a) * 0.2, 0.12, i % 3 ? "#C2267A" : i % 2 ? "#4F7A3A" : "#D94A94", { sy: 0.8, seg: 6 }); }
    P.cyl(0.05, 0.07, 3.0, -F.w / 2 + 0.3, 1.5, 0.1, "#6B4E31", 6); P.cyl(0.34, 0.26, 0.5, 4.3, 0.25, 0.45, "#B5623A", 12); P.cyl(0.04, 0.05, 0.7, 4.3, 0.8, 0.45, "#7A6650", 6); P.sphere(0.45, 4.3, 1.35, 0.45, "#7C8C5A", { sy: 0.9 });
    const mt = mats(), glowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FFC870"), emissiveIntensity: 0.2 }); own.push(glowMat); W.glow = glowMat;
    P.build(g, mt); G.build(g, { solid: glowMat });
    const board = (lines, w, h, x, y, z, o, rx = 0) => { const t = signTex(lines, w, h, o), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.22, side: 2 })); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); own.push(t, m.geometry, m.material); };
    board([HE, NAME.toUpperCase()], 5.4, 1.2, 0.4, 4.22, 0.04, { bg: "#1A6E78", fg: ["#FFF6DF", "#FFE2A0"], font: 130, sizes: [1, 0.8], border: "#F3EBDD" });
    board(["MENU:", "NO."], 0.75, 1.0, 1.75, 0.55, 0.62, { bg: "#26332B", fg: ["#FFF6DF", "#FFD54F"], font: 330, sizes: [0.9, 1.1], border: "#8D5A33" }, -0.16);
    const lit = new Patches(); lit.front({ x: F.x, z: F.z + 0.1, nx: 0, nz: 1, ux: 1, uz: 0, w: 7.5, d: 4.2, k: 1 }); W.spill = lit.build(group, { y: 0.085 });
    for (let x = -4.4; x <= 4.4; x += 1.1) if (Math.abs(x) > 1) solid(F.x + x, F.z - 0.75, 0.75, "wall"); solid(F.x, F.z - 1.3, 0.9, "wall");
    W.door = toWorld(F.x, F.z + 0.35, {}); const o = toWorld(F.x, F.z + 1.35, {}), n = toWorld(F.x, F.z + 2.35, {}); W.out = { x: o.x, z: o.z, h: Math.atan2(n.x - o.x, n.z - o.z) };
    return { tick() { const n1 = (ctx.atmos && ctx.atmos.night) || 0, open = !shut(); glowMat.emissiveIntensity = open ? 0.15 + n1 * 0.75 : 0; if (W.spill && W.spill.visible != null) W.spill.visible = open && n1 > 0.15; }, dispose() { W.door = null; W.glow = W.spill = null; for (const x of own) x.dispose(); } };
}
function toStreet() {
    setState("footRun", { resume: "interior" });
    const f = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, o = W.out; if (!f || !o) return;
    f.pos.set(o.x, 0, o.z); if (f.vel) f.vel.set(0, 0, 0); if (f.lulu) { f.lulu.obj.position.set(o.x, 0, o.z); f.lulu.obj.rotation.y = o.h; }
    const look = o.h + 1.2; f.h = o.h; f.camYaw = look; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = look; if (ctx.cam.snap) ctx.cam.snap(); ctx.cam.free.yaw = look; } W.outT = (ctx.time || 0) + 5;
}
export function enter() {
    if (shut()) { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, pick(L.shutSay), 3.6); return true; }
    const I = ctx.interiors && ctx.interiors[ROOM]; return I ? I.enter({ from: "foot", door: ROOM, exit: toStreet }) : false;
}
if (!OFF) {
    addPiece("dinner", buildFront);
    on("boot", () => {
        if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.4, get door() { return !shut(); }, short: "GO IN", get walkIn() { return shut() || (ctx.time || 0) < (W.outT || 0) ? null : { id: ROOM, n: 0.3 }; },
            pos: () => { const h = ctx.foot && ctx.foot.pos; if (!W.door || !h || Math.hypot(h.x - W.door.x, h.z - W.door.z) > 4.2 || (ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return null; return { x: W.door.x, z: W.door.z, nx: Math.sin(W.out.h), nz: Math.cos(W.out.h), ux: Math.cos(W.out.h), uz: -Math.sin(W.out.h), len: 1.6 }; },
            label: () => (shut() ? L.shut : L.door), act: enter });
        const inJ = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
        if (ctx.pins && ctx.pins.add) { ctx.pins.add({ id: "jlm:dinner", name: "What There Is", icon: "🍽️", cat: "town", town: "jerusalem", local: [F.x, F.z + 2], essential: true, hidden: () => !inJ() }); if (ctx.pins.good) ctx.pins.good("jlm:dinner", "🍽️ a whole dinner at a table: no menu, you get what there is → Fed for an hour"); }
    });
    hook("hud", () => { const p = W.door && ctx.foot && ctx.foot.active && ctx.foot.pos; if (p && Math.hypot(p.x - W.door.x, p.z - W.door.z) < 16) { const I = ctx.interiors[ROOM]; if (I && I.warm) I.warm(); } });
}
ctx.dinner = { get shut() { return shut(); }, get today() { return today().id; }, enter, debug: { W, D, S, dinner, TABLES, front: F } };
