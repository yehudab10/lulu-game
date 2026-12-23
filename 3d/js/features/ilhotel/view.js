// features/ilhotel/view.js — 🪟 WHAT HER WINDOW LOOKS AT (ci/ilhotel). An interior is its own scene, so the city isn't
// there: the view is built INTO the room's scene, beyond the glass, sized for that window — and MEASURED (viewMix: a grid
// of rays through the lens → the share of walls / city / sea / sky / room / void), upright and sideways, like the cabin's
// window and the TKA's planes.
//   "walls"  the Old City from the King Dovid, a panorama across the valley (olives, cypresses, a road): the long crenellated
//            wall on its hill running off to the right, its towers, the gate + the citadel's round tower as the silhouette,
//            the stone roofs + two plain domes above it, sky in the top third; shade + haze baked into the colours; at night
//            the walls floodlit from below (warm at the foot, fading up), lit windows, stars + the moon
//   "sea"    the seafront tower's balcony: the beach + the promenade's palms below, the sea to the horizon, the sun going
//            into it (the sky faces west); at night a dark sea, a moon path
// Unlit (MeshBasic, vertex colours, untoned) and merged: a few draw calls. Built once a room; the night flips which show.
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
        const skyD = tag(skyPlane(own, 1800, 700, ["#E6F1F5", "#CFE6F2", "#A9D3EE", "#83BDE6", "#629FD9"], 0, Y + 300, z0 - 420), "sky");
        const skyN = tag(skyPlane(own, 1800, 700, ["#2A2F55", "#1B2147", "#121838", "#0B1030", "#070A22"], 0, Y + 300, z0 - 420), "sky");
        const S = new Parts();
        // (from the balcony down: the promenade + its palms, the sand + umbrellas, the foam, the sea to the horizon)
        S.box(1400, 0.2, 358, 0, Y, z0 - 241, "#2D7FB0");                                 // the sea
        for (let i = 0; i < 18; i++) S.box(60 + (i * 37) % 90, 0.05, 0.6, -300 + (i * 131) % 600, Y + 0.12, z0 - 70 - i * 18, "#BFE3F2");   // the swell
        S.box(1400, 0.3, 4, 0, Y + 0.1, z0 - 63, "#E8F4F8");                              // the foam line
        const sea = tag(meshOf(S, own, basic(own)), "sea");
        const N = new Parts();
        N.box(1400, 0.2, 358, 0, Y, z0 - 241, "#1A3550");
        for (let i = 0; i < 12; i++) N.box(4 + i * 0.8, 0.06, 2.2, (i % 3 - 1) * 1.5, Y + 0.12, z0 - 80 - i * 22, "#E8E2C4");    // the moon's path
        const seaN = tag(meshOf(N, own, basic(own)), "sea");
        const B = new Parts();
        B.box(1400, 0.4, 46, 0, Y + 0.2, z0 - 39, "#EAD7A8");                              // the sand
        B.box(1400, 0.5, 14, 0, Y + 0.3, z0 - 9, "#D8D2C4");                               // the promenade (the Tayelet)
        for (let x = -120; x <= 120; x += 12) { B.cyl(0.25, 0.35, 8, x, Y + 4.4, z0 - 12, "#8D6E63", 5); B.sphere(2.2, x, Y + 8.6, z0 - 12, "#4E8A3A", { sy: 0.5, seg: 6 }); }
        for (let x = -100; x <= 100; x += 7) { const z = z0 - 40 - ((x * 7 % 9) + 9) % 9 * 1.4; B.cone(1.6, 0.6, x, Y + 2.3, z, ["#E53935", "#FDD835", "#1E88E5", "#FFFFFF"][((x / 7) | 0) & 3], 8); B.cyl(0.05, 0.05, 2, x, Y + 1.2, z, "#ECEFF1", 4); }
        const beach = tag(meshOf(B, own, basic(own)), "beach");
        const sun = tag(new THREE.Mesh(own(new THREE.CircleGeometry(14, 24)), own(new THREE.MeshBasicMaterial({ color: "#FFF4C2", fog: false }))), "sky");
        sun.position.set(60, Y + 250, z0 - 400);   // (noon: high overhead, out of the shot — the sunset has its own)
        const moon = tag(new THREE.Mesh(own(new THREE.CircleGeometry(9, 20)), own(new THREE.MeshBasicMaterial({ color: "#F4EFD8", fog: false }))), "sky");
        moon.position.set(-10, Y + 70, z0 - 400);
        const beachN = beach.clone(); beachN.material = basic(own, "#5A6A88");
        // the SUNSET (the city faces west: the sun goes into the water in front of her) — an orange-to-violet sky, the sun
        // half under the horizon (the sea hides its lower half), its path in gold across the water, the sand gone pink
        const skyK = tag(skyPlane(own, 1800, 700, ["#FF8A3D", "#F98A5A", "#D9708A", "#8A5C9E", "#3E4A8A"], 0, Y + 300, z0 - 420), "sky");
        const K = new Parts();
        K.box(1400, 0.2, 358, 0, Y, z0 - 241, "#3B5E8A");
        for (let i = 0; i < 34; i++) K.box(4 + i * 0.9, 0.06, 2.2, 30 * (70 + i * 10) / 400 + (i % 3 - 1) * 1.5, Y + 0.12, z0 - 70 - i * 10, i % 2 ? "#FFB347" : "#FF8F3D");   // the sun's path
        K.box(1400, 0.3, 4, 0, Y + 0.1, z0 - 63, "#F6D9C4");                              // the foam line, pink
        const seaK = tag(meshOf(K, own, basic(own)), "sea");
        const beachK = beach.clone(); beachK.material = basic(own, "#F0B990");
        const sunK = tag(new THREE.Mesh(own(new THREE.CircleGeometry(22, 28)), own(new THREE.MeshBasicMaterial({ color: "#FF7A2F", fog: false }))), "sky");
        sunK.position.set(30, Y + 5, z0 - 400);
        group.add(skyD, skyN, sea, seaN, beach, beachN, sun, moon, skyK, seaK, beachK, sunK);
        day = [skyD, sea, beach, sun]; night = [skyN, seaN, beachN, moon];
        const cam = { pos: new THREE.Vector3(0, 1.6, zGlass - 1.0), at: new THREE.Vector3(0, -27.6, zGlass - 90) };
        return finish(group, day, night, "sea", cam, [skyK, seaK, beachK, sunK]);
    }
    // ── the walls of the Old City: a panorama ACROSS the valley (the owner's look pass) ──
    // The room is high on the west side; below her the valley (olives, cypresses, a road), then the hill with the long
    // crenellated wall running off to the right, the gate's tower + the citadel's tall round tower as the one silhouette,
    // and above the wall the jumble of stone roofs, two plain domes and a few cypresses; sky in the top third.
    const Y = -22, YB = -12, WH = 12;                       // the valley floor · the wall's foot (on its hill) · its height
    const CAM = new THREE.Vector3(0, 1.7, zGlass - 1.2);        // (just outside, past the rail: nothing of the room in the picture)
    // (everything inside the camera's far plane, 500 m: the sky at 430)
    const skyD = tag(skyPlane(own, 2200, 760, ["#E4E8E6", "#CFE0EA", "#A6C8E6", "#7DB0DE", "#5B96D2"], 0, 240, z0 - 430), "sky");
    const skyN = tag(skyPlane(own, 2200, 760, ["#33406E", "#1E2A5A", "#121C46", "#0A1236", "#060B26"], 0, 240, z0 - 430), "sky");
    const STONE = ["#E3CFA4", "#D8C195", "#E9D7B0", "#D1B98C"];
    // the wall's line (x, z), receding to the right
    const LINE = [[-200, -86], [-95, -78], [-30, -76], [30, -80], [95, -96], [170, -128], [260, -175]];
    const Wp = new Parts();
    const seg = (a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; fn({ L, ux, uz, nx: -uz, nz: ux, ry: Math.atan2(-uz, ux), cx: (a[0] + b[0]) / 2, cz: (a[1] + b[1]) / 2, a }); };
    for (let i = 0; i + 1 < LINE.length; i++) seg(LINE[i], LINE[i + 1], S => {
        const { L, ux, uz, nx, nz, ry, cx, cz, a } = S;
        Wp.box(L + 0.4, WH, 3, cx, YB + WH / 2, cz, STONE[i % 4], { ry });                                       // the wall
        Wp.box(L + 0.4, 2.2, 3.6, cx + nx * 0.2, YB + 1.1, cz + nz * 0.2, "#BEA57A", { ry });                    // the old batter at its foot
        for (let k = 1; k <= 6; k++) Wp.box(L + 0.4, 0.12, 0.12, cx + nx * 1.52, YB + 2.2 + k * 1.55, cz + nz * 1.52, "#B59B70", { ry });   // the courses
        for (let s = 1.1; s < L - 0.6; s += 2.3) {                                                                 // merlons (the gaps show sky)
            const x = a[0] + ux * s, z = a[1] + uz * s, j = (s * 7 | 0) % 4;
            Wp.box(1.3, 1.35, 1.3, x + nx * 0.85, YB + WH + 0.67, z + nz * 0.85, STONE[j], { ry });
        }
        for (let s = 3; s < L - 2; s += 7.5) {                                                                    // arrow slits
            const x = a[0] + ux * s, z = a[1] + uz * s;
            Wp.box(0.45, 1.5, 0.2, x + nx * 1.56, YB + WH - 2.6, z + nz * 1.56, "#3E3226", { ry });
        }
    });
    // towers along the wall (square, a little proud of it), each with its merlons + two slits
    for (const [p, w, h] of [[0.12, 8, 16], [0.3, 8, 15.5], [0.62, 8, 16.5], [0.78, 9, 16], [0.9, 8, 15]]) {
        const f = p * (LINE.length - 1), i = Math.min(LINE.length - 2, f | 0), t = f - i, A = LINE[i], B = LINE[i + 1];
        const x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t;
        seg(A, B, S => {
            Wp.box(w, h, 7, x + S.nx * 1.5, YB + h / 2, z + S.nz * 1.5, STONE[(i + 2) % 4], { ry: S.ry });
            for (let k = 0; k < 4; k++) { const o = -w / 2 + 0.75 + k * (w - 1.5) / 3; Wp.box(1.2, 1.35, 1.2, x + S.ux * o + S.nx * 4.4, YB + h + 0.67, z + S.uz * o + S.nz * 4.4, STONE[k % 4], { ry: S.ry }); }
            for (const y of [h * 0.45, h * 0.75]) Wp.box(0.5, 1.7, 0.2, x + S.nx * 5.06, YB + y, z + S.nz * 5.06, "#3E3226", { ry: S.ry });
            Wp.box(w + 0.1, 0.35, 0.3, x + S.nx * 5.05, YB + h - 1.4, z + S.nz * 5.05, "#C3AA7E", { ry: S.ry });
        });
    }
    // the gate: a big tower astride the wall with its dark arch; the citadel's mass beside it + its tall round tower
    Wp.box(15, 20, 11, -15, YB + 10, -78, "#DCC59A"); Wp.box(5, 7.5, 0.4, -15, YB + 3.75, -72.3, "#2E241B");
    for (let k = 0; k < 5; k++) Wp.box(1.3, 1.4, 1.3, -21.5 + k * 3.25, YB + 20.7, -73, STONE[k % 4]);
    Wp.box(30, 18, 22, -45, YB + 9, -93, "#D5BD90");
    for (let k = 0; k < 9; k++) Wp.box(1.4, 1.4, 1.4, -59 + k * 3.5, YB + 18.7, -82.5, STONE[k % 4]);
    Wp.cyl(3.0, 3.4, 34, -33, YB + 17, -87, "#E6D4AE", 14);                                 // the round tower
    Wp.cyl(4.0, 4.0, 1.1, -33, YB + 31, -87, "#C8B086", 14); Wp.cyl(2.3, 2.6, 5, -33, YB + 35.5, -87, "#E6D4AE", 14);
    Wp.cone(2.6, 4.2, -33, YB + 40.1, -87, "#B9A27A", 14);
    for (const y of [10, 16, 22]) Wp.box(0.6, 1.8, 0.3, -33, YB + y, -83.6, "#3E3226");
    // the hill under the wall: a slope up from the valley + the road at its foot
    const Hp = new Parts();
    const FIELD = ["#A99A70", "#9DA06C", "#B2A47A", "#8F9A63", "#A8A27A"];
    for (let i = 0; i < 24; i++) for (let j = 0; j < 4; j++) Hp.box(25, 0.6, 15, -300 + i * 25 + 12.5, Y - 0.3 - (i + j) % 2 * 0.02, z0 - 7.5 - j * 15, FIELD[(i * 3 + j * 7) % 5]);   // the valley's fields + terraces
    // (wide ground in 30 m tiles: the haze is baked per vertex, and one 900 m box would haze all of it)
    for (let x = -450; x < 450; x += 30) {
        Hp.box(30, 0.6, 380, x + 15, Y - 0.35, z0 - 250, "#A99A70");                         // (beyond, to the far plane)
        Hp.box(30, 0.6, 32, x + 15, (Y + YB) / 2 - 0.3, -62, ((x / 30) & 1) ? "#B4A378" : "#AD9F72", { rx: Math.atan2(YB - Y, 32) });   // the slope up to the wall
        for (let k = 0; k < 6; k++) Hp.box(30, 0.6, 60, x + 15, YB - 0.3, -100 - k * 60, "#B4A378");   // the hilltop behind (under the city)
        Hp.box(30, 0.25, 4.5, x + 15, Y + 0.15, -40, "#6F6B66");                             // the valley road
    }
    for (let x = -300; x < 300; x += 9) Hp.box(3.6, 0.3, 0.2, x, Y + 0.31, -40, "#E8E2D0");   // its dashes
    for (let i = 0; i < 90; i++) {                                                         // olives + cypresses in the valley and up the slope
        const x = -160 + (i * 53 % 330), z = z0 - 6 - (i * 23 % 70), y = z < -46 ? Y + (YB - Y) * Math.min(1, (-46 - z) / 32) : Y;
        if (i % 4) Hp.sphere(1.7 + (i % 3) * 0.4, x, y + 1.8, z, ["#7C8F5A", "#71864F", "#869966"][i % 3], { seg: 6, sy: 0.8 });
        else Hp.cone(1.1, 8, x, y + 4, z, "#2F4E2C", 7);
    }
    for (let i = 0; i < 9; i++) Hp.box(10, 5 + (i % 3) * 2, 8, -150 + i * 38, Y + 2.5, -22 - (i % 2) * 6, STONE[(i + 1) % 4]);   // a few low houses in the valley
    // inside the walls: the jumble of stone roofs rising up the hill, two plain domes, cypresses
    const Cp = new Parts();
    for (let i = 0; i < 70; i++) {
        const x = -170 + (i * 37 % 400), z = -98 - (i * 29 % 110), rise = Math.min(14, (-98 - z) * 0.12), h = 5 + (i * 13 % 6);
        Cp.box(9 + (i % 3) * 3, h, 9 + (i % 4) * 2, x, YB + 3 + rise + h / 2, z, STONE[i % 4], { ry: (i % 5) * 0.08 });
        if (i % 3 === 0) Cp.box(2.2, 0.9, 1.4, x + 1.5, YB + 3 + rise + h + 0.45, z, "#BFC5C9");        // a water tank on the roof
    }
    Cp.sphere(7, 18, YB + 26, -150, "#ECE7DD", { sy: 0.85, seg: 14 }); Cp.cyl(6.4, 6.4, 6, 18, YB + 21, -150, "#E2D3B3", 14);
    Cp.sphere(5, 88, YB + 23, -175, "#9EA3A6", { sy: 0.8, seg: 12 }); Cp.cyl(4.6, 4.6, 5, 88, YB + 19, -175, "#D8C79F", 12);
    for (const [x, z] of [[-20, -118], [40, -132], [62, -140], [120, -160], [-120, -110]]) Cp.cone(1.4, 10, x, YB + 13, z, "#2F4E2C", 7);
    // shade + haze baked into the vertex colours (the materials are unlit): faces toward the sun lit, the rest in shade,
    // farther things paler (the air); night: the walls floodlit from below — warm at the foot, fading up into the dark
    const LIT = new THREE.Vector3(0.35, 0.72, 0.6).normalize(), HAZE = new THREE.Color("#D9E2E6");
    const wallsD = tag(meshOf(Wp, own, basic(own)), "walls"), hill = tag(meshOf(Hp, own, basic(own)), "valley"), cityD = tag(meshOf(Cp, own, basic(own)), "city");
    const wallsN = night_(wallsD, own, (c, y) => { const t = Math.min(1, Math.max(0, (y - YB) / (WH + 8))); const k = 1.15 - 0.85 * t; c.multiply(new THREE.Color(1.0, 0.72, 0.42)).multiplyScalar(k); });
    const hillN = night_(hill, own, c => c.multiply(new THREE.Color(0.16, 0.17, 0.25)));
    const cityN = night_(cityD, own, (c, y) => c.multiply(new THREE.Color(0.22, 0.22, 0.32)).multiplyScalar(1 + 0.4 * Math.max(0, 1 - (y - YB) / 30)));
    for (const m of [wallsD, hill, cityD]) shade(m.geometry, LIT, CAM, HAZE);
    // the lit windows of the city at night (warm dots on the roofs' faces)
    const Lp = new Parts();
    for (let i = 0; i < 90; i++) { const x = -160 + (i * 41 % 380), z = -96 - (i * 31 % 100), rise = Math.min(14, (-96 - z) * 0.12); Lp.box(0.9, 0.8, 0.1, x, YB + 6 + rise + (i % 4) * 1.4, z + 5, i % 5 ? "#FFD27A" : "#FFF1C8"); }
    for (let i = 0; i < 26; i++) Lp.box(0.5, 0.5, 0.5, -200 + i * 17, Y + 0.6, -40, "#FFC46E");          // the valley road's lamps
    const lights = tag(meshOf(Lp, own, basic(own)), "city");
    // stars + the moon
    const sp = [], N = 160;
    for (let i = 0; i < N; i++) { const a = (Math.sin(i * 12.9898) * 43758.5453) % 1, b = (Math.sin(i * 78.233) * 12345.678) % 1; sp.push(a * 700, 60 + Math.abs(b) * 340, z0 - 425); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const stars = tag(new THREE.Points(own(sg), own(new THREE.PointsMaterial({ color: "#FFFFFF", size: 2, sizeAttenuation: false, fog: false, toneMapped: false }))), "sky");
    stars.raycast = () => { };                                                             // (the measure sees the sky behind)
    const moon = tag(new THREE.Mesh(own(new THREE.CircleGeometry(13, 24)), own(new THREE.MeshBasicMaterial({ color: "#F6F0D8", fog: false, toneMapped: false }))), "sky");
    moon.position.set(110, 130, z0 - 420);
    const glow = tag(new THREE.Mesh(own(new THREE.CircleGeometry(30, 24)), own(new THREE.MeshBasicMaterial({ color: "#3A4A86", transparent: true, opacity: 0.5, fog: false, toneMapped: false, depthWrite: false }))), "sky");
    glow.position.set(110, 130, z0 - 422); glow.raycast = () => { };
    group.add(skyD, skyN, wallsD, wallsN, hill, hillN, cityD, cityN, lights, stars, moon, glow);
    day = [skyD, wallsD, hill, cityD]; night = [skyN, wallsN, hillN, cityN, lights, stars, moon, glow];
    const cam = { pos: CAM, at: new THREE.Vector3(-14, 0, zGlass - 100), atUp: new THREE.Vector3(-20, 4, zGlass - 100) };
    return finish(group, day, night, "walls", cam);
}
/** Bake light + air into a merged geometry's vertex colours: faces toward `lit` bright, others in shade; far = hazier. */
function shade(g, lit, cam, haze) {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, C = new THREE.Color(), N = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
        N.set(n.getX(i), n.getY(i), n.getZ(i));
        const k = 0.58 + 0.5 * Math.max(0, N.dot(lit));
        const d = Math.hypot(p.getX(i) - cam.x, p.getY(i) - cam.y, p.getZ(i) - cam.z), f = Math.min(0.5, Math.max(0, (d - 70) / 500));
        C.setRGB(c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k).lerp(haze, f);
        c.setXYZ(i, C.r, C.g, C.b);
    }
    c.needsUpdate = true;
}
/** A night copy of mesh m: its own geometry, colours through fn(colour, y). */
function night_(m, own, fn) {
    const g = own(m.geometry.clone()), p = g.attributes.position, c = g.attributes.color, C = new THREE.Color();
    for (let i = 0; i < p.count; i++) { C.setRGB(c.getX(i), c.getY(i), c.getZ(i)); fn(C, p.getY(i)); c.setXYZ(i, C.r, C.g, C.b); }
    const o = new THREE.Mesh(g, m.material); o.userData.view = m.userData.view; o.matrixAutoUpdate = false; o.matrix.copy(m.matrix);
    return o;
}
/** → the view: setPhase("day" | "dusk" | "night") (a view without a dusk set shows its day), setNight(on). */
function finish(group, day, night, kind, cam, dusk = null) {
    const V = { group, kind, cam, night: null, phase: null,
        setPhase(p) {
            if (p === "dusk" && !dusk) p = "day";
            if (V.phase === p) return;
            V.phase = p; V.night = p === "night";
            for (const m of day) m.visible = p === "day"; for (const m of night) m.visible = p === "night"; if (dusk) for (const m of dusk) m.visible = p === "dusk";
        },
        setNight(on) { V.setPhase(on ? "night" : "day"); } };
    V.setPhase("day");
    return V;
}

/** Tests: what's on screen through `cam` in room rt's scene — a grid of rays → the share of each `view` tag (walls / city /
 *  sea / beach / sky / balcony), "room" (anything of the room's own), "void" (nothing). She is looked through: what's behind her counts. */
const RC = new THREE.Raycaster(), NDC = new THREE.Vector2();
export function viewMix(rt, cam, cols = 18, rows = 32) {
    const out = { walls: 0, city: 0, valley: 0, sea: 0, beach: 0, sky: 0, room: 0, void: 0 }, sc = rt.set.scene;
    cam.updateMatrixWorld();
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        NDC.set((i + 0.5) / cols * 2 - 1, (j + 0.5) / rows * 2 - 1);
        RC.setFromCamera(NDC, cam);
        const hit = RC.intersectObjects(sc.children, true).find(h => {
            for (let o = h.object; o; o = o.parent) if (!o.visible || o.userData.view === "her") return false;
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
