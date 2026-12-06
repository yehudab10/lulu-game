// features/ilhotel/view.js — 🪟 WHAT HER WINDOW LOOKS AT (ci/ilhotel). An interior is its own scene, so the city isn't
// there: the view is built INTO the room's scene, beyond the glass, sized for that window — and MEASURED (viewMix: a grid
// of rays through the lens → the share of walls / city / sea / sky / room / void), upright and sideways, like the cabin's
// window and the TKA's planes.
//   "walls"  the Old City from the King Dovid: the crenellated walls with their towers, the citadel + the Tower of David's
//            minaret, domes and roofs inside, cypresses + olives in the valley below; at night the walls are floodlit gold
//   "sea"    the seafront tower's balcony: the beach + the promenade's palms below, the sea to the horizon, the sun going
//            into it (the sky faces west); at night a dark sea, a moon path
// Unlit (MeshBasic, vertex colours) and merged: 3–4 draw calls. Built once a room; the night flips which meshes show.
import * as THREE from "three";
import { Parts } from "../jerusalem/geo.js";

const tag = (m, v) => { m.userData.view = v; return m; };
function basic(own, color = "#FFFFFF") { return own(new THREE.MeshBasicMaterial({ vertexColors: true, color, fog: false, toneMapped: false })); }   // (untoned: the stone stays stone, not a pale wash)
/** A vertical gradient plane (the sky): top → mid → bottom colours. */
function skyPlane(own, w, h, cols, x, y, z) {
    const g = new THREE.PlaneGeometry(w, h, 1, 8), c = new THREE.Color(), p = g.attributes.position, n = p.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
        const t = (p.getY(i) + h / 2) / h, k = t * (cols.length - 1), a = Math.floor(Math.min(cols.length - 2, k)), f = k - a;
        c.set(cols[a]).lerp(new THREE.Color(cols[a + 1]), f);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.translate(x, y, z);
    return new THREE.Mesh(own(g), basic(own));
}
function meshOf(P, own, mat) {
    const g = new THREE.Group();
    P.build(g, { solid: mat });
    const m = g.children[0];
    if (m) { g.remove(m); own(m.geometry); m.castShadow = false; m.receiveShadow = false; }
    return m;
}

/** Build the view for `kind` beyond a window whose glass is at z = zGlass (the room's back wall; the view is −z of it).
 *  → { group, setNight(on), kind, cam: { pos, at } (the window shot: where the lens stands + looks) } */
export function buildView(rt, kind, zGlass) {
    const own = x => (rt.own ? rt.own(x) : x), group = new THREE.Group();
    group.name = "ILView";
    const z0 = zGlass - 1;
    let day = [], night = [];
    if (kind === "sea") {
        const Y = -40;                                     // (the 14th floor)
        const skyD = tag(skyPlane(own, 1800, 700, ["#F3B36A", "#F7C98B", "#AFCFE8", "#7FB2DE", "#5C97D1"], 0, Y + 300, z0 - 420), "sky");
        const skyN = tag(skyPlane(own, 1800, 700, ["#2A2F55", "#1B2147", "#121838", "#0B1030", "#070A22"], 0, Y + 300, z0 - 420), "sky");
        const S = new Parts();
        S.box(1400, 0.2, 380, 0, Y, z0 - 230, "#2D7FB0");                                 // the sea
        for (let i = 0; i < 18; i++) S.box(60 + (i * 37) % 90, 0.05, 0.6, -300 + (i * 131) % 600, Y + 0.12, z0 - 70 - i * 18, "#BFE3F2");   // the swell
        S.box(1400, 0.3, 4, 0, Y + 0.1, z0 - 42, "#E8F4F8");                              // the foam line
        const sea = tag(meshOf(S, own, basic(own)), "sea");
        const N = new Parts();
        N.box(1400, 0.2, 380, 0, Y, z0 - 230, "#1A3550");
        for (let i = 0; i < 12; i++) N.box(4 + i * 0.8, 0.06, 2.2, (i % 3 - 1) * 1.5, Y + 0.12, z0 - 80 - i * 22, "#E8E2C4");    // the moon's path
        const seaN = tag(meshOf(N, own, basic(own)), "sea");
        const B = new Parts();
        B.box(1400, 0.4, 40, 0, Y + 0.2, z0 - 20, "#EAD7A8");                              // the sand
        B.box(1400, 0.5, 6, 0, Y + 0.3, z0 - 2, "#D8D2C4");                                // the promenade
        for (let x = -120; x <= 120; x += 12) { B.cyl(0.25, 0.35, 8, x, Y + 4.4, z0 - 4, "#8D6E63", 5); B.sphere(2.2, x, Y + 8.6, z0 - 4, "#4E8A3A", { sy: 0.5, seg: 6 }); }
        for (let x = -100; x <= 100; x += 7) { B.cone(1.6, 0.6, x, Y + 2.3, z0 - 22 - (x * 7 % 9), ["#E53935", "#FDD835", "#1E88E5", "#FFFFFF"][((x / 7) | 0) & 3], 8); B.cyl(0.05, 0.05, 2, x, Y + 1.2, z0 - 22 - (x * 7 % 9), "#ECEFF1", 4); }
        const beach = tag(meshOf(B, own, basic(own)), "beach");
        const sun = tag(new THREE.Mesh(own(new THREE.CircleGeometry(16, 24)), own(new THREE.MeshBasicMaterial({ color: "#FFE08A", fog: false }))), "sky");
        sun.position.set(30, Y + 22, z0 - 400);
        const moon = tag(new THREE.Mesh(own(new THREE.CircleGeometry(9, 20)), own(new THREE.MeshBasicMaterial({ color: "#F4EFD8", fog: false }))), "sky");
        moon.position.set(-10, Y + 70, z0 - 400);
        const beachN = beach.clone(); beachN.material = basic(own, "#5A6A88");
        group.add(skyD, skyN, sea, seaN, beach, beachN, sun, moon);
        day = [skyD, sea, beach, sun]; night = [skyN, seaN, beachN, moon];
        const cam = { pos: new THREE.Vector3(0, 1.6, zGlass - 1.0), at: new THREE.Vector3(0, -16, zGlass - 90) };
        return finish(group, day, night, "sea", cam);
    }
    // ── the walls of the Old City ──
    const Y = -9, ZW = z0 - 34;                             // (the room is high up; the walls stand across the valley)
    const skyD = tag(skyPlane(own, 1600, 640, ["#EAD9B8", "#D9E6EE", "#A9CBE6", "#86B6DF"], 0, Y + 260, z0 - 300), "sky");
    const skyN = tag(skyPlane(own, 1600, 640, ["#3A3450", "#1F2348", "#121838", "#090C26"], 0, Y + 260, z0 - 300), "sky");
    const Wp = new Parts(), STONE = ["#E2CFA8", "#D9C39A", "#E8D6B2", "#D3BC92"];
    const wallTop = Y + 13;
    for (let x = -120; x < 120; x += 6) {
        const i = ((x + 120) / 6) | 0, hgt = 13 - (i % 3) * 0.2;
        Wp.box(6.05, hgt, 3, x + 3, Y + hgt / 2, ZW, STONE[i % 4]);
        for (let k = 0; k < 3; k++) Wp.box(1.1, 1.2, 1.2, x + 0.9 + k * 2.1, Y + hgt + 0.6, ZW + 0.9, STONE[(i + k + 1) % 4]);
        Wp.box(6.05, 0.35, 0.3, x + 3, Y + 3.2, ZW + 1.6, "#CDB48A");
        if (i % 2) Wp.box(0.5, 1.6, 0.2, x + 3, Y + hgt - 3, ZW + 1.55, "#4A3B2C");      // an arrow slit
        Wp.box(6.05, 1.4, 0.2, x + 3, Y + 0.7, ZW + 1.55, "#B79F76");                // the old courses at the foot
    }
    for (const x of [-96, -66, -38, 22, 50, 80, 110]) { Wp.box(9, 17, 7, x, Y + 8.5, ZW + 1.5, STONE[(x >>> 2) % 4]); for (let k = 0; k < 4; k++) Wp.box(1.2, 1.3, 1.3, x - 3.4 + k * 2.27, Y + 17.65, ZW + 4.6, STONE[k % 4]); for (const y of [7, 12]) Wp.box(0.6, 1.9, 0.2, x, Y + y, ZW + 5.1, "#4A3B2C"); Wp.box(9.1, 0.4, 0.3, x, Y + 15.6, ZW + 5.05, "#BFA77C"); }
    // Jaffa Gate's tower + the gate's arch (dark), the citadel's mass + the Tower of David's minaret beside it
    Wp.box(14, 19, 10, -8, Y + 9.5, ZW + 2.5, "#D6BF93"); Wp.box(4.4, 6.5, 0.4, -8, Y + 3.3, ZW + 7.6, "#3B2F25");
    Wp.box(26, 21, 18, -30, Y + 10.5, ZW - 4, "#DCC49A");
    Wp.cyl(2.6, 2.9, 30, -36, Y + 15, ZW + 2, "#E4D2AE", 12); Wp.cyl(3.4, 3.4, 0.9, -36, Y + 26.5, ZW + 2, "#CDB48A", 12);
    Wp.cyl(2.0, 2.2, 4.5, -36, Y + 29.5, ZW + 2, "#E4D2AE", 12); Wp.cone(2.3, 3.4, -36, Y + 33.4, ZW + 2, "#B8A27A", 12);
    const wallsMat = basic(own), walls = tag(meshOf(Wp, own, wallsMat), "walls");
    const wallsN = walls.clone(); wallsN.material = basic(own, "#FFC46E");          // (floodlit gold at night)
    // inside the walls: roofs + domes (the Hurva's white one), a few bell-less towers of stone; the valley below with olives
    const C = new Parts();
    for (let i = 0; i < 26; i++) { const x = -110 + i * 8.6 + (i * 37 % 5), h = 6 + (i * 13 % 7); C.box(7, h, 8, x, Y + h / 2 + 8, ZW - 14 - (i * 7 % 12), STONE[i % 4]); }
    C.sphere(6, 14, Y + 22, ZW - 22, "#F4EFE6", { sy: 0.8, seg: 12 }); C.box(10, 6, 10, 14, Y + 17, ZW - 22, "#E6D6B6");
    C.sphere(4, 64, Y + 18, ZW - 30, "#9E9E9E", { sy: 0.7, seg: 10 });
    C.box(700, 0.5, 40, 0, Y, z0 - 18, "#B9A57A");                                 // the valley floor
    C.box(700, 0.3, 5, 0, Y + 0.3, ZW + 12, "#6E6A64");                            // the road along the walls
    for (let i = 0; i < 70; i++) { const x = -110 + (i * 53 % 220), z = z0 - 5 - (i * 17 % 24); if (i % 3) C.sphere(1.4 + (i % 3) * 0.3, x, Y + 1.6, z, "#7C8F5A", { seg: 6 }); else C.cone(0.9, 6, x, Y + 3, z, "#3F5F38", 7); }
    for (let i = 0; i < 12; i++) C.box(9, 4 + (i % 4), 7, -100 + i * 18, Y + 2, z0 - 3 - (i % 2) * 4, STONE[(i + 1) % 4]);    // the roofs just below her window
    const city = tag(meshOf(C, own, basic(own)), "city");
    const cityN = city.clone(); cityN.material = basic(own, "#6B6A8A");
    // the lit windows of the city at night (little warm dots)
    const L = new Parts();
    for (let i = 0; i < 60; i++) L.box(0.9, 0.7, 0.1, -110 + (i * 29 % 220), Y + 9 + (i * 11 % 9), ZW - 9.8 - (i * 5 % 10), "#FFD27A");
    const lights = tag(meshOf(L, own, basic(own)), "city");
    const moon = tag(new THREE.Mesh(own(new THREE.CircleGeometry(5, 20)), own(new THREE.MeshBasicMaterial({ color: "#F4EFD8", fog: false }))), "sky");
    moon.position.set(40, Y + 75, z0 - 290);
    group.add(skyD, skyN, walls, wallsN, city, cityN, lights, moon);
    day = [skyD, walls, city]; night = [skyN, wallsN, cityN, lights, moon];
    const cam = { pos: new THREE.Vector3(0.9, 1.7, zGlass - 0.22), at: new THREE.Vector3(2, Y + 11, ZW), atUp: new THREE.Vector3(2, Y + 7, ZW) };   // (just past the glass, beside the mullion, over the rail)
    return finish(group, day, night, "walls", cam);
}
function finish(group, day, night, kind, cam) {
    const V = { group, kind, cam, night: null,
        setNight(on) { on = !!on; if (V.night === on) return; V.night = on; for (const m of day) m.visible = !on; for (const m of night) m.visible = on; } };
    V.setNight(false);
    return V;
}

/** Tests: what's on screen through `cam` in room rt's scene — a grid of rays → the share of each `view` tag (walls / city /
 *  sea / beach / sky), "room" (anything of the room's own), "void" (nothing). */
const RC = new THREE.Raycaster(), NDC = new THREE.Vector2();
export function viewMix(rt, cam, cols = 18, rows = 32) {
    const out = { walls: 0, city: 0, sea: 0, beach: 0, sky: 0, room: 0, void: 0 }, sc = rt.set.scene;
    cam.updateMatrixWorld();
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        NDC.set((i + 0.5) / cols * 2 - 1, (j + 0.5) / rows * 2 - 1);
        RC.setFromCamera(NDC, cam);
        const hit = RC.intersectObjects(sc.children, true).find(h => {
            for (let o = h.object; o; o = o.parent) if (!o.visible) return false;
            const mt = h.object.material;
            return !!mt && !(mt.transparent && mt.opacity < 0.5) && !h.object.isSprite;
        });
        let v = "void";
        if (hit) { v = "room"; for (let o = hit.object; o; o = o.parent) if (o.userData.view) { v = o.userData.view; break; } }
        out[v] = (out[v] || 0) + 1;
    }
    const n = cols * rows;
    for (const k in out) out[k] = Math.round(out[k] / n * 1000) / 1000;
    return out;
}
