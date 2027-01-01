// features/pets/store/front.js — KVETCH & FETCH FROM THE SIDEWALK (ci/petstore). The storefront that was papered COMING
// SOON (features/storefronts: `reserved: "petstore"`, one per town) is the pet store once the pets switch is on:
//   • its ✋ walks her in (the store's hours — storefronts/hours.js: closed → the door rattles + one line)
//   • a painted sign board over the door (the ear-in-a-bubble mark + the name) in front of the old paper sign
//   • TWO BAY WINDOWS you can see into from the sidewalk — puppies tumbling in the left one, a lit fish tank and a kitten
//     watching it in the right one. They MOVE, and they are where the world clock says (animals.js › wander / swim): two
//     players on the same sidewalk see the same puppy in the same corner. After dark the shop's lamps are off and the
//     tank is what glows.
//   • a water bowl by the door, and the store's place on the 📱 Map (ctx.pins; found by walking past, like every shop)
// Cheap: the woodwork is ONE merged mesh, the sign + both painted back walls ONE canvas, the glass one quad pair; the
// animals are built and moved only while the camera is within TUNE.near of the door.
import { soon } from "../../../core/soon.js";
import * as THREE from "three";
import { ctx, on, emit, setState } from "../../../core/ctx.js";
import { models } from "../../../models.js";
import { openAt, nextOpen } from "../../storefronts/hours.js";
import { TUNE, L, SIGN, LOOK, FRONTS } from "./data.js";
import { make, speciesById, looksOf, clockNow, wander, swim, h01 } from "./animals.js";
import { drawMark } from "./art.js";

export const ROOM_ID = "petstore";
export const FS = { town: null, f: null, g: null, tex: null, animals: [], live: () => false, force: null, log: [], backMat: null, night: 0 };
const say = t => { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, t, 3.4); };
export const shopOpen = () => (FS.force != null ? FS.force : openAt(TUNE.hours));
export const pinId = town => "petstore:" + town;

/** The front in the town she's in (or null). */
export function frontHere() {
    const SF = ctx.storefronts;
    if (!SF || !SF.debug || !ctx.town || !ctx.town.active) return null;
    return SF.debug.F.list.find(f => f.st && f.st.reserved === "petstore" && f.door) || null;
}
export function claimTown() {
    const id = ctx.town && ctx.town.active ? ctx.town.id : null;
    if (!FS.live()) { if (FS.town) drop(); return; }
    if (id === FS.town && FS.f) return;
    drop();
    FS.town = id;
    const f = frontHere(), SF = ctx.storefronts;
    if (!f || !SF || !SF.claim) return;
    FS.f = f;
    SF.claim(f.id, {
        get label() { return shopOpen() ? L.label.open : L.label.closed.replace("{when}", nextOpen(TUNE.hours) || "back soon"); },
        get walkIn() { return shopOpen() ? { id: ROOM_ID } : null; },      // (open: walked straight into, like any shop)
        enter: () => enter(f),
    });
    look(f);
    if (f.dlx != null && ctx.pins && ctx.pins.add) {
        try { ctx.pins.add({ id: pinId(id), name: "Kvetch & Fetch", icon: "🐾", cat: "shops", town: id, local: [+f.dlx.toFixed(1), +f.dlz.toFixed(1)], sub: L.pin, hidden: () => !FS.live() }); } catch (e) { /* no pins */ }
    }
    FS.log.push({ ev: "claim", town: id, front: f.id });
}
export function drop() {
    if (FS.f && ctx.storefronts && ctx.storefronts.release) ctx.storefronts.release(FS.f.id);
    if (FS.g) {
        FS.g.removeFromParent();
        for (const a of FS.animals) if (a.a && a.a.dispose) a.a.dispose();
        FS.g.traverse(o => { if (o.userData.petstoreOwn) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); } });
        FS.g = null;
    }
    FS.animals = []; FS.backMat = null; FS.glass = null; FS.glassAdd = null;
    FS.f = null; FS.town = null;
}

/** ✋ at the door: in (open) or the door rattles (closed). */
export function enter(f) {
    if (!FS.live()) return false;
    if (!shopOpen()) { say(`"${L.shut}" — ${nextOpen(TUNE.hours) || "back soon"}`); if (ctx.doors && f.door) ctx.doors.rattle(f.door.x, f.door.z); return true; }
    const reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!reg) return false;
    const dr = f.door, n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {});
    const ref = { id: "petstore:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 });
    emit("petstore:enter", { front: f.id, town: FS.town });
    if (ctx.pins && ctx.pins.discover) { try { ctx.pins.discover(pinId(FS.town)); } catch (e) { /* */ } }
    if (ctx.earn && ctx.earn.first) { try { ctx.earn.first("petstore", "Your first visit to Kvetch & Fetch"); } catch (e) { /* */ } }
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); };
    return reg.enter({ exit, door: ROOM_ID, from: "foot" });
}

// ── the picture: ONE canvas — the sign board (top), the two painted back walls (below) ──
const TW = 1024, TH = 768, SIGN_H = 168, CELL = { w: 448, h: 352, y: 192 }, DOOR = { x: 928, y: 192, w: 96, h: 352 };
function texture(town) {
    if (FS.tex && FS.tex.userData.town === town) return FS.tex;
    if (FS.tex) FS.tex.dispose();
    const cv = document.createElement("canvas"); cv.width = TW; cv.height = TH;
    const g = cv.getContext("2d");
    // the sign board: teal, a cream rule, the mark, the name, the town's own second line
    g.fillStyle = LOOK.teal; g.fillRect(0, 0, TW, SIGN_H);
    g.fillStyle = LOOK.teal2; g.fillRect(0, SIGN_H - 14, TW, 14);
    g.strokeStyle = LOOK.cream; g.lineWidth = 5; g.strokeRect(10, 10, TW - 20, SIGN_H - 34);
    drawMark(g, 118, 76, 104);
    g.fillStyle = LOOK.cream; g.textAlign = "left"; g.textBaseline = "middle";
    g.font = "700 84px Fredoka, Arial, sans-serif"; g.fillText(SIGN[0], 196, 66);
    g.font = "600 30px Fredoka, Arial, sans-serif"; g.fillStyle = "#BFEDE6"; g.fillText((FRONTS[town] || {}).sub || SIGN[1], 200, 124);
    // the back walls (what's behind the animals): warm wall, a shelf of bags + tins, a hanging lamp's pool of light
    for (let k = 0; k < 2; k++) {
        const x0 = k * (CELL.w + 16), y0 = CELL.y, w = CELL.w, h = CELL.h;
        const wall = g.createLinearGradient(0, y0, 0, y0 + h); wall.addColorStop(0, "#FFE9C4"); wall.addColorStop(1, "#F2C98F");
        g.fillStyle = wall; g.fillRect(x0, y0, w, h);
        const lamp = g.createRadialGradient(x0 + w / 2, y0 + 30, 10, x0 + w / 2, y0 + 30, 260); lamp.addColorStop(0, "rgba(255,255,255,.75)"); lamp.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = lamp; g.fillRect(x0, y0, w, h);
        // two shelves of goods
        for (const sy of [84]) {
            g.fillStyle = LOOK.wood2; g.fillRect(x0 + 18, y0 + sy, w - 36, 9);
            for (let i = 0; i < 9; i++) {
                const bx = x0 + 28 + i * ((w - 56) / 9), bw = (w - 56) / 9 - 8, bh = 40 + ((i * 37 + sy + k * 13) % 26);
                g.fillStyle = ["#FF7A59", "#1E8A8A", "#F4C542", "#7E57C2", "#8BC34A", "#FF9E80"][(i + k * 2 + (sy > 100 ? 3 : 0)) % 6];
                g.beginPath(); g.roundRect(bx, y0 + sy - bh, bw, bh, 5); g.fill();
                g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(bx + bw / 2, y0 + sy - bh * 0.55, bw * 0.24, 0, 7); g.fill();
            }
        }
        // a skirting board
        g.fillStyle = LOOK.teal2; g.fillRect(x0, y0 + h - 26, w, 26);
        // the hanging lamp
        g.strokeStyle = "#5D4A3A"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + 20); g.stroke();
        g.fillStyle = LOOK.coral; g.beginPath(); g.moveTo(x0 + w / 2 - 34, y0 + 44); g.lineTo(x0 + w / 2 + 34, y0 + 44); g.lineTo(x0 + w / 2 + 14, y0 + 18); g.lineTo(x0 + w / 2 - 14, y0 + 18); g.fill();
    }
    // the door: a glass door in a cream frame — the shop's warm inside behind it, the mark on the glass, a brass pull
    { const x0 = DOOR.x, y0 = DOOR.y, w = DOOR.w, h = DOOR.h;
      g.fillStyle = LOOK.cream; g.fillRect(x0, y0, w, h);
      const gl = g.createLinearGradient(0, y0, 0, y0 + h); gl.addColorStop(0, "#FFE9C4"); gl.addColorStop(0.75, "#E9B877"); gl.addColorStop(1, "#B98A55");
      g.fillStyle = gl; g.beginPath(); g.roundRect(x0 + 14, y0 + 14, w - 28, h - 58, 10); g.fill();
      g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(x0 + 78, y0 + 14); g.lineTo(x0 + 112, y0 + 14); g.lineTo(x0 + 40, y0 + h - 44); g.lineTo(x0 + 14, y0 + h - 44); g.lineTo(x0 + 14, y0 + h - 90); g.fill();
      drawMark(g, x0 + w / 2, y0 + 92, 64);
      g.fillStyle = LOOK.teal; g.fillRect(x0 + 14, y0 + h - 40, w - 28, 28);          // the kick plate
      g.fillStyle = "#D9A441"; g.beginPath(); g.roundRect(x0 + w - 34, y0 + h * 0.42, 9, 58, 4); g.fill(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.userData.town = town;
    return (FS.tex = tex);
}

// ── a tiny mesh builder: coloured boxes merged into ONE geometry ──
function Merge() {
    const pos = [], nor = [], col = [], c = new THREE.Color();
    return {
        box(hex, x0, x1, y0, y1, z0, z1) {
            const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed();
            g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
            this.add(g, hex);
        },
        add(g, hex) {
            const P = g.attributes.position, N = g.attributes.normal;
            c.set(hex);
            for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r, c.g, c.b); }
            g.dispose();
        },
        mesh(mat) {
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
            g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
            g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
            const m = new THREE.Mesh(g, mat); m.userData.petstoreOwn = true;
            return m;
        },
        tris: () => pos.length / 9,
    };
}
export { Merge };

/** The bay windows' measures, in the front's own frame: x → her right as she faces the shop, y up, z out of the wall. */
const DOORW = 0.62;
export const BAY = { off: 2.62, hw: 1.42, d: 0.86, sill: 0.56, top: 2.46, deck: 0.98 };      // (deck: the display platform the animals stand on — at a passer-by's eye)
const TANK = { x0: -1.2, x1: 0.3, y0: BAY.deck + 0.02, y1: BAY.deck + 0.98, z0: 0.16, z1: 0.66 };
const AREA_L = { x0: -0.85, x1: 0.85, z0: 0.36, z1: 0.52 }, AREA_CAT = { x0: 0.7, x1: 1.1, z0: 0.34, z1: 0.56 };

function look(f) {
    if (FS.g || !ctx.scene) return;
    const town = FS.town, fa = f.facade || { x: f.door.x - f.nx * 2.6, z: f.door.z - f.nz * 2.6 };
    const G = new THREE.Group(); G.name = "petstoreFront";
    G.position.set(fa.x, 0, fa.z); G.rotation.y = Math.atan2(f.nx, f.nz);
    const low = ctx.gfx && ctx.gfx.tier === "low";
    // where the old sign hangs (the model's anchor) — the board goes in front of it
    let signY = 3.05;
    try { const A = models[f.key] && models[f.key].userData.townAnchors; if (A && A.Anchor_sign) signY = A.Anchor_sign.y; } catch (e) { /* */ }
    const wide = f.key === "town_shop" ? 10.4 : 8.8;

    // ── the woodwork: ONE mesh ──
    const M = Merge();
    M.box(LOOK.teal2, -wide / 2 - 0.06, wide / 2 + 0.06, signY - 0.72, signY + 0.72, 0.02, 0.1);     // the board's frame
    for (const s of [-1, 1]) {
        const cx = s * BAY.off, x0 = cx - BAY.hw, x1 = cx + BAY.hw;
        M.box(LOOK.teal, x0 - 0.06, x1 + 0.06, 0, BAY.sill - 0.06, 0, BAY.d + 0.04);                 // the plinth
        M.box(LOOK.cream, x0 - 0.1, x1 + 0.1, BAY.sill - 0.06, BAY.sill, 0, BAY.d + 0.08);           // its cap
        M.box(LOOK.wood2, x0, x1, BAY.sill, BAY.deck - 0.03, 0.02, BAY.d - 0.07);                    // the display platform…
        M.box("#E9D3A8", x0, x1, BAY.deck - 0.03, BAY.deck, 0.02, BAY.d - 0.05);                     // …topped with wood shavings
        for (const px of [x0, x1]) M.box(LOOK.teal, px - 0.05, px + 0.05, BAY.sill, BAY.top, BAY.d - 0.06, BAY.d + 0.04);   // corner posts
        for (const px of [x0, x1]) M.box(LOOK.cream, px - 0.03, px + 0.03, BAY.sill, BAY.top, 0, BAY.d - 0.06);             // side panels
        M.box(LOOK.teal, x0 - 0.1, x1 + 0.1, BAY.top, BAY.top + 0.12, 0, BAY.d + 0.08);              // the lintel
        M.box(LOOK.coral, x0 - 0.14, x1 + 0.14, BAY.top + 0.12, BAY.top + 0.2, 0, BAY.d + 0.14);     // a little roof
    }
    // the left window's things: a bed, a ball, a chew bone
    { const cx = -BAY.off;
      M.box("#7E57C2", cx + 0.72, cx + 1.3, BAY.deck, BAY.deck + 0.07, 0.08, 0.3); M.box("#B39DDB", cx + 0.78, cx + 1.24, BAY.deck + 0.07, BAY.deck + 0.1, 0.11, 0.27);
      const ball = new THREE.SphereGeometry(0.07, 10, 8).toNonIndexed(); ball.translate(cx - 1.15, BAY.deck + 0.07, 0.62); M.add(ball, "#E53935"); }
    // the right window's things: the tank's stand + gravel + two plants, a cushion for the kitten
    { const cx = BAY.off;
      M.box("#D7C9A8", cx + TANK.x0, cx + TANK.x1, TANK.y0, TANK.y0 + 0.05, TANK.z0, TANK.z1);
      M.box("#3E2F25", cx + TANK.x0 - 0.02, cx + TANK.x1 + 0.02, TANK.y1, TANK.y1 + 0.04, TANK.z0 - 0.02, TANK.z1 + 0.02);      // the lid
      for (const [px, h] of [[-0.9, 0.44], [-0.3, 0.3], [0.16, 0.52]]) { const c = new THREE.ConeGeometry(0.05, h, 5).toNonIndexed(); c.translate(cx + px, TANK.y0 + 0.05 + h / 2, 0.26); M.add(c, "#2E9E5B"); }
      M.box(LOOK.coral, cx + 0.58, cx + 1.24, BAY.deck, BAY.deck + 0.05, 0.22, 0.7); }
    // the door's frame + its step
    M.box(LOOK.teal, -DOORW - 0.1, -DOORW, 0, BAY.top + 0.1, 0, 0.12); M.box(LOOK.teal, DOORW, DOORW + 0.1, 0, BAY.top + 0.1, 0, 0.12);
    M.box(LOOK.teal, -DOORW - 0.1, DOORW + 0.1, BAY.top, BAY.top + 0.12, 0, 0.12);
    M.box("#B7B0A4", -DOORW - 0.14, DOORW + 0.14, 0, 0.1, 0, 0.4);
    // the water bowl by the door (a mat, a steel bowl)
    M.box(LOOK.teal2, 0.62, 1.14, 0.02, 0.035, 0.5, 0.98);
    { const b = new THREE.CylinderGeometry(0.17, 0.13, 0.09, 14).toNonIndexed(); b.translate(0.88, 0.08, 0.74); M.add(b, "#C9D2D6"); }
    const wood = M.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
    wood.name = "petstoreWood"; wood.castShadow = false; wood.receiveShadow = true;
    G.add(wood);
    FS.tris = M.tris();

    // ── the painted parts: the sign + both back walls (ONE mesh, unlit — the shop's own light) ──
    const pos = [], uv = [], idx = [];
    const quad = (x0, x1, y0, y1, z, u0, v0, u1, v1) => {
        const b = pos.length / 3;
        pos.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z);
        uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    const V = y => 1 - y / TH;
    const geoS = new THREE.BufferGeometry(), geoB = new THREE.BufferGeometry();
    quad(-wide / 2, wide / 2, signY - 0.66, signY + 0.66, 0.105, 0, V(SIGN_H), 1, V(0));
    geoS.setAttribute("position", new THREE.Float32BufferAttribute(pos.slice(), 3)); geoS.setAttribute("uv", new THREE.Float32BufferAttribute(uv.slice(), 2)); geoS.setIndex(idx.slice());
    pos.length = uv.length = idx.length = 0;
    [-1, 1].forEach((s, k) => {
        const cx = s * BAY.off, u0 = k * (CELL.w + 16) / TW, u1 = u0 + CELL.w / TW;
        quad(cx - BAY.hw, cx + BAY.hw, BAY.deck, BAY.top, 0.045, u0, V(CELL.y + CELL.h), u1, V(CELL.y));
    });
    quad(-DOORW, DOORW, 0.1, BAY.top, 0.06, DOOR.x / TW, V(DOOR.y + DOOR.h), (DOOR.x + DOOR.w) / TW, V(DOOR.y));
    geoB.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geoB.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geoB.setIndex(idx);
    const tex = texture(town);
    const sign = new THREE.Mesh(geoS, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); sign.userData.petstoreOwn = true; sign.name = "petstoreSign";
    FS.backMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const back = new THREE.Mesh(geoB, FS.backMat); back.userData.petstoreOwn = true; back.name = "petstoreBack";
    G.add(sign, back);

    // ── the water: the tank (it glows — unlit) + the bowl ──
    const water = new THREE.Group();
    const wm = new THREE.MeshBasicMaterial({ color: "#39C6E0", transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
    const tank = new THREE.Mesh(new THREE.BoxGeometry(TANK.x1 - TANK.x0, TANK.y1 - TANK.y0 - 0.05, TANK.z1 - TANK.z0), wm);
    tank.position.set(BAY.off + (TANK.x0 + TANK.x1) / 2, (TANK.y0 + 0.05 + TANK.y1) / 2, (TANK.z0 + TANK.z1) / 2); tank.userData.petstoreOwn = true; tank.renderOrder = 3;
    const bowl = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), new THREE.MeshBasicMaterial({ color: "#7FD6EA", toneMapped: false }));
    bowl.rotation.x = -Math.PI / 2; bowl.position.set(0.88, 0.118, 0.74); bowl.userData.petstoreOwn = true;
    water.add(tank, bowl); G.add(water);
    // ── the glass (not on the lowest level: one see-through quad pair) ──
    if (!low) {
        const gp = [], gi = [];
        for (const s of [-1, 1]) { const cx = s * BAY.off, b = gp.length / 3; gp.push(cx - BAY.hw, BAY.sill, BAY.d, cx + BAY.hw, BAY.sill, BAY.d, cx + BAY.hw, BAY.top, BAY.d, cx - BAY.hw, BAY.top, BAY.d); gi.push(b, b + 1, b + 2, b, b + 2, b + 3); }
        const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3)); gg.setIndex(gi);
        const glass = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: LOOK.glass, transparent: true, opacity: 0.13, depthWrite: false }));
        FS.glass = glass.material;
        glass.userData.petstoreOwn = true; glass.renderOrder = 4; glass.name = "petstoreGlass";
        G.add(glass);
    }

    // ── the animals (built the first time the camera is near) ──
    FS.animals = [];
    FS.pending = { town };
    G.frustumCulled = false;
    ctx.scene.add(G);
    FS.g = G;
}

/** Who's in the windows today: the same for every player (seeded by the town + the world's day). */
function cast(town) {
    const day = Math.floor(clockNow() / 86400), out = [];
    const pickLook = (sp, key) => { const lk = looksOf(sp); return lk[Math.floor(h01(key, day) * lk.length) % lk.length].id; };
    const dog = speciesById("dog"), cat = speciesById("cat"), fish = speciesById("goldfish");
    // (one puppy of each look, in an order that changes with the day)
    if (dog) for (let i = 0; i < 3; i++) { const lk = looksOf(dog); out.push({ kind: "pup", sp: dog.id, look: lk[(i + day) % lk.length].id, key: town + ":pup" + i }); }
    if (cat) out.push({ kind: "cat", sp: cat.id, look: pickLook(cat, town + ":kit"), key: town + ":kit" });
    if (fish) for (let i = 0; i < 4; i++) out.push({ kind: "fish", sp: fish.id, look: pickLook(fish, town + ":fish" + i), key: town + ":fish" + i });
    return out;
}
function populate() {
    const G = FS.g;
    if (!G || !FS.pending) return;
    for (const c of cast(FS.pending.town)) {
        // (the pet system's own sizes — the dog in the window is the dog she takes home; the fish are the tank's big ones)
        const a = make(c.sp, c.look, { scale: c.kind === "fish" ? 2.4 + h01(c.key, 2) * 1.2 : 1 });
        G.add(a.obj);
        FS.animals.push(Object.assign(c, { a }));
    }
    FS.pending = null;
}
const _w = {};
/** Every frame while a front stands: move the window animals (near only), dim the shop's lamps after hours. */
export function tick(dt) {
    const G = FS.g;
    if (!G || !ctx.camera) return;
    const cam = ctx.camera.position, near = Math.hypot(cam.x - G.position.x, cam.z - G.position.z) < TUNE.near;
    for (const c of FS.animals) c.a.obj.visible = near;
    // (the lamps: on while the shop is open, off after — the tank keeps glowing)
    const want = shopOpen() ? 1 : 0.34;
    FS.night += (want - FS.night) * Math.min(1, (dt || 0.016) * 2);
    if (FS.backMat) FS.backMat.color.setScalar(FS.night);
    // (after dark the lamps inside light the animals: the glass adds their warm light — a window you can read from across
    //  the street; shut, only the tank's glow is left)
    if (FS.glass) {
        const dark = ctx.atmos && typeof ctx.atmos.night === "number" ? Math.min(1, Math.max(0, (ctx.atmos.night - 0.2) / 0.5)) : 0, lit = dark * (FS.night > 0.7 ? 1 : 0.25);
        const add = lit > 0.05;
        if (FS.glassAdd !== add) { FS.glassAdd = add; FS.glass.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; FS.glass.color.set(add ? "#FFB060" : LOOK.glass); FS.glass.needsUpdate = true; }
        FS.glass.opacity = add ? 0.3 * lit : 0.13;
    }
    if (!near) return;
    if (FS.pending) populate();
    const T = clockNow();
    for (const c of FS.animals) {
        const o = c.a.obj;
        if (c.kind === "fish") {
            swim(c.key, T, TANK, _w);
            o.position.set(BAY.off + _w.x, _w.y, _w.z); o.rotation.y = _w.h + (1 - _w.turn) * 0.9 * Math.sign(_w.h);
            c.a.update(dt, { gait: "swim" });
        } else if (c.kind === "cat") {
            wander(c.key, T, AREA_CAT, { leg: 9, rest: 0.8 }, _w);
            o.position.set(BAY.off + _w.x, BAY.deck + 0.05, _w.z);
            // (the kitten watches the fish: resting, she faces the tank)
            o.rotation.y = _w.rest >= 0 ? -Math.PI / 2 + Math.sin(T * 0.6) * 0.25 : _w.h;
            c.a.update(dt, { gait: "sit" });
        } else {
            wander(c.key, T, AREA_L, { leg: 2.6, rest: 0.34 }, _w);
            o.position.set(-BAY.off + _w.x, BAY.deck, _w.z);
            // (in a window they parade: mostly side-on to the street, a turn of the head toward the glass)
            const side = Math.sign(Math.sin(_w.h) || 1);
            o.rotation.y = _w.rest >= 0 ? side * (1.25 - 0.7 * Math.min(1, _w.rest * 3)) : side * 1.25;
            // (a rest is a tumble, a sit or a play-bow — which, from the leg's own dice)
            const r = h01(c.key, _w.leg + 99);
            c.a.update(dt, { gait: r < 0.35 ? "roll" : r < 0.6 ? "play" : r < 0.8 ? "sniff" : "sit", n: _w.leg, wag: 0.7 });
        }
    }
}

on("town:enter", e => { FS.town = null; if (e && e.later) soon("petshop", claimTown); else claimTown(); });
on("town:built", () => { FS.town = null; claimTown(); });
on("town:leave", () => drop());
on("title", () => drop());
